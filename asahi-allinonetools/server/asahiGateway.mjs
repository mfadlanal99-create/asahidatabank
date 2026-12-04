import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFile, spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  resolveCustomLogoSvg,
  rewriteBundleJs,
  rewriteIndexHtml,
  rewriteManifestJson,
  rewriteTranslationToml,
} from './asahiBrandAssets.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, '..');
const STIRLING_DIR = path.join(PROJECT_ROOT, 'stirling-runtime');
const STIRLING_JAR = path.join(STIRLING_DIR, 'Stirling-PDF.jar');
const STIRLING_JAVA = path.join(STIRLING_DIR, 'jre', 'bin', 'java.exe');
const PDF_NATIVE_OPS_PATH = path.join(__dirname, 'pdf_native_ops.py');

const GATEWAY_PORT = Number(process.env.PORT || 5190);
const STIRLING_PORT = Number(process.env.STIRLING_INTERNAL_PORT || 8085);
const STIRLING_ORIGIN = `http://127.0.0.1:${STIRLING_PORT}`;

let stirlingChild = null;

async function isStirlingUp() {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1500);
    try {
      const r = await fetch(`${STIRLING_ORIGIN}/api/v1/info/status`, { signal: controller.signal });
      if (!r.ok) return false;
      const d = await r.json();
      return d?.status === 'UP';
    } finally {
      clearTimeout(timer);
    }
  } catch {
    return false;
  }
}

async function ensureStirlingRunning() {
  if (await isStirlingUp()) {
    console.log(`[Asahi Engine] Connected to Stirling runtime on ${STIRLING_ORIGIN}`);
    return;
  }

  if (!fs.existsSync(STIRLING_JAR)) {
    throw new Error(`Missing Stirling runtime JAR at ${STIRLING_JAR}`);
  }
  const javaBin = fs.existsSync(STIRLING_JAVA) ? STIRLING_JAVA : 'java';

  console.log(`[Asahi Engine] Starting Asahi All In One Tools PDF core on port ${STIRLING_PORT}...`);
  stirlingChild = spawn(javaBin, ['-jar', STIRLING_JAR], {
    cwd: STIRLING_DIR,
    windowsHide: true,
    stdio: ['ignore', 'pipe', 'pipe'],
    env: {
      ...process.env,
      SERVER_PORT: String(STIRLING_PORT),
      DOCKER_ENABLE_SECURITY: 'false',
      SECURITY_ENABLELOGIN: 'false',
      UI_APPNAMENAVBAR: 'Asahi All In One Tools',
      SYSTEM_SETUPCOMPLETED: 'true',
      SYSTEM_ENABLEANALYTICS: 'false',
      SYSTEM_ENABLEDESKTOPINSTALLSLIDE: 'false',
      SYSTEM_ENABLEEASTEREGGS: 'false',
      SYSTEM_ENABLEFEEDBACK: 'false',
      SYSTEM_SHOWUPDATE: 'false',
      SYSTEM_CUSTOMHTMLFILES: 'true',
    },
  });

  stirlingChild.stdout?.on('data', () => {});
  stirlingChild.stderr?.on('data', (chunk) => {
    const msg = chunk.toString().trim();
    if (msg.includes('ERROR')) console.error('[Asahi Core]', msg);
  });

  for (let i = 0; i < 45; i++) {
    if (await isStirlingUp()) {
      console.log(`[Asahi Engine] Core engine UP on ${STIRLING_ORIGIN}`);
      return;
    }
    await new Promise((r) => setTimeout(r, 1000));
  }
  throw new Error('Timed out waiting for Asahi PDF core engine to start.');
}

function readRequestBuffer(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

function execPythonOps(args) {
  const pythonBin = process.env.PYTHON_BIN || 'python';
  return new Promise((resolve, reject) => {
    execFile(
      pythonBin,
      [PDF_NATIVE_OPS_PATH, ...args],
      { timeout: 120_000, maxBuffer: 10 * 1024 * 1024, windowsHide: true },
      (err, stdout, stderr) => {
        if (err) {
          const detail = (stderr || stdout || err.message || '').trim();
          reject(new Error(detail || 'Python PDF operation failed.'));
          return;
        }
        resolve(stdout);
      }
    );
  });
}

async function extractFirstMultipartFile(rawBody, contentType) {
  const req = new Request('http://localhost/upload', {
    method: 'POST',
    headers: { 'Content-Type': contentType },
    body: rawBody,
  });
  const form = await req.formData();
  for (const val of form.values()) {
    if (val && typeof val === 'object' && typeof val.arrayBuffer === 'function') {
      return Buffer.from(await val.arrayBuffer());
    }
  }
  return null;
}

async function handleNativeRepairFallback(req, res) {
  const rawBody = await readRequestBuffer(req);
  const ct = req.headers['content-type'] || '';
  let pdfBuf = rawBody;
  if (ct.includes('multipart/form-data')) {
    const extracted = await extractFirstMultipartFile(rawBody, ct);
    if (!extracted || extracted.length === 0) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'No PDF file found in upload.' }));
      return;
    }
    pdfBuf = extracted;
  }

  const id = crypto.randomUUID();
  const inPath = path.join(os.tmpdir(), `asahi_rep_${id}_in.pdf`);
  const outPath = path.join(os.tmpdir(), `asahi_rep_${id}_out.pdf`);
  try {
    await fs.promises.writeFile(inPath, pdfBuf);
    await execPythonOps(['repair', inPath, outPath]);
    const outBuf = await fs.promises.readFile(outPath);
    res.writeHead(200, {
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'attachment; filename="repaired.pdf"',
      'Content-Length': String(outBuf.length),
    });
    res.end(outBuf);
  } finally {
    fs.promises.unlink(inPath).catch(() => {});
    fs.promises.unlink(outPath).catch(() => {});
  }
}

async function handlePdfToXlsxFallback(rawBody, contentType, res) {
  const pdfBuf = contentType.includes('multipart/form-data')
    ? await extractFirstMultipartFile(rawBody, contentType)
    : rawBody;
  if (!pdfBuf || pdfBuf.length === 0) {
    res.writeHead(400, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'No PDF file found in upload.' }));
    return;
  }

  const id = crypto.randomUUID();
  const inPath = path.join(os.tmpdir(), `asahi_x2x_${id}_in.pdf`);
  const outPath = path.join(os.tmpdir(), `asahi_x2x_${id}_out.xlsx`);
  try {
    await fs.promises.writeFile(inPath, pdfBuf);
    await execPythonOps(['pdf-to-excel', inPath, outPath, 'false']);
    const outBuf = await fs.promises.readFile(outPath);
    res.writeHead(200, {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': 'attachment; filename="extracted_tables.xlsx"',
      'Content-Length': String(outBuf.length),
    });
    res.end(outBuf);
  } finally {
    fs.promises.unlink(inPath).catch(() => {});
    fs.promises.unlink(outPath).catch(() => {});
  }
}

function shouldTransformTextResponse(pathname) {
  return (
    pathname === '/' ||
    pathname.endsWith('.html') ||
    pathname.endsWith('.toml') ||
    pathname === '/manifest.json' ||
    pathname === '/site.webmanifest' ||
    /^\/assets\/index-[^/]+\.js$/i.test(pathname) ||
    pathname === '/api/v1/config/app-config' ||
    pathname === '/api/v1/config/endpoints-availability' ||
    pathname === '/api/v1/ui-data/footer-info'
  );
}

const server = http.createServer(async (req, res) => {
  const urlObj = new URL(req.url || '/', `http://localhost:${GATEWAY_PORT}`);
  const pathname = urlObj.pathname;

  try {
    // 1. Serve custom Asahi All In One Tools SVG logos & favicon
    if (req.method === 'GET') {
      const svg = resolveCustomLogoSvg(pathname);
      if (svg) {
        res.writeHead(200, {
          'Content-Type': 'image/svg+xml; charset=utf-8',
          'Cache-Control': 'public, max-age=300',
        });
        res.end(svg);
        return;
      }
    }

    // 2. Native PyMuPDF fallback for endpoints missing Ghostscript on Windows
    if (req.method === 'POST' && pathname === '/api/v1/misc/repair') {
      await handleNativeRepairFallback(req, res);
      return;
    }

    // 3. Proxy everything cleanly to local Stirling-PDF core on 127.0.0.1:8085
    const method = req.method || 'GET';
    const hasBody = method !== 'GET' && method !== 'HEAD';
    const reqBody = hasBody ? await readRequestBuffer(req) : undefined;
    const reqCt = req.headers['content-type'] || '';

    const forwardHeaders = {};
    for (const [k, v] of Object.entries(req.headers)) {
      const lower = k.toLowerCase();
      if (
        lower === 'host' ||
        lower === 'connection' ||
        lower === 'content-length' ||
        lower === 'accept-encoding'
      ) {
        continue;
      }
      if (typeof v === 'string') forwardHeaders[k] = v;
    }
    // Ask upstream for uncompressed payloads when we might rewrite text/JSON
    forwardHeaders['accept-encoding'] = shouldTransformTextResponse(pathname)
      ? 'identity'
      : req.headers['accept-encoding'] || 'identity';
    forwardHeaders['host'] = `127.0.0.1:${STIRLING_PORT}`;

    const upstream = await fetch(`${STIRLING_ORIGIN}${urlObj.pathname}${urlObj.search}`, {
      method,
      headers: forwardHeaders,
      body: reqBody,
      redirect: 'manual',
    });

    // If Stirling's pdf/xlsx returns 204 (e.g., borderless text tables), transparently run PyMuPDF table fallback
    if (
      method === 'POST' &&
      pathname === '/api/v1/convert/pdf/xlsx' &&
      (upstream.status === 204 || upstream.status >= 400)
    ) {
      await handlePdfToXlsxFallback(reqBody, reqCt, res);
      return;
    }

    const outHeaders = {};
    upstream.headers.forEach((value, key) => {
      const lower = key.toLowerCase();
      if (
        lower === 'transfer-encoding' ||
        lower === 'connection' ||
        lower === 'content-length' ||
        lower === 'content-encoding'
      ) {
        return;
      }
      outHeaders[key] = value;
    });

    const buf = Buffer.from(await upstream.arrayBuffer());

    if (shouldTransformTextResponse(pathname) && upstream.status === 200) {
      let text = buf.toString('utf8');

      if (pathname === '/' || pathname.endsWith('.html')) {
        text = rewriteIndexHtml(text);
      } else if (pathname === '/manifest.json' || pathname === '/site.webmanifest') {
        text = rewriteManifestJson(text);
      } else if (pathname.endsWith('.toml')) {
        text = rewriteTranslationToml(text);
      } else if (/^\/assets\/index-[^/]+\.js$/i.test(pathname)) {
        text = rewriteBundleJs(text);
      } else if (pathname === '/api/v1/config/app-config') {
        try {
          const cfg = JSON.parse(text);
          cfg.appNameNavbar = 'Asahi All In One Tools';
          cfg.enableLogin = false;
          cfg.setupCompleted = true;
          cfg.enableDesktopInstallSlide = false;
          cfg.enableAnalytics = false;
          cfg.enableFeedback = false;
          cfg.enableEasterEggs = false;
          cfg.shouldShowUpdate = false;
          cfg.privacyPolicy = '';
          cfg.termsAndConditions = '';
          text = JSON.stringify(cfg);
        } catch {}
      } else if (pathname === '/api/v1/ui-data/footer-info') {
        try {
          const f = JSON.parse(text);
          f.privacyPolicy = '';
          f.termsAndConditions = '';
          text = JSON.stringify(f);
        } catch {}
      } else if (pathname === '/api/v1/config/endpoints-availability') {
        try {
          const ep = JSON.parse(text);
          if (ep.repair) ep.repair = { enabled: true, reason: null };
          text = JSON.stringify(ep);
        } catch {}
      }

      const outBuf = Buffer.from(text, 'utf8');
      outHeaders['content-length'] = String(outBuf.length);
      res.writeHead(upstream.status, outHeaders);
      res.end(outBuf);
      return;
    }

    outHeaders['content-length'] = String(buf.length);
    res.writeHead(upstream.status, outHeaders);
    res.end(buf);
  } catch (err) {
    res.writeHead(502, { 'Content-Type': 'application/json' });
    res.end(
      JSON.stringify({
        error: err instanceof Error ? err.message : 'Asahi All In One Tools gateway error.',
      })
    );
  }
});

function shutdown() {
  if (stirlingChild && !stirlingChild.killed) {
    try {
      stirlingChild.kill();
    } catch {}
  }
  process.exit(0);
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

await ensureStirlingRunning();

server.listen(GATEWAY_PORT, '::', () => {
  console.log(`\n  Asahi All In One Tools ready at:`);
  console.log(`  ➜  Local:   http://localhost:${GATEWAY_PORT}/`);
  console.log(`  ➜  © Created by M. Fadlan Alamsyah - 2026\n`);
});
