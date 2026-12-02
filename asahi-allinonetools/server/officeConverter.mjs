import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { convertHtmlToPdf, findBrowserExecutable } from './html_to_pdf.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WORD_SCRIPT_PATH = path.join(__dirname, 'word_to_pdf.ps1');
const PDF_TO_WORD_SCRIPT_PATH = path.join(__dirname, 'pdf_to_word.ps1');
const EXCEL_SCRIPT_PATH = path.join(__dirname, 'excel_to_pdf.ps1');
const POWERPOINT_SCRIPT_PATH = path.join(__dirname, 'powerpoint_to_pdf.ps1');
const PDF_NATIVE_OPS_PATH = path.join(__dirname, 'pdf_native_ops.py');

const DOCX_MIME = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
const PDF_MIME = 'application/pdf';

// Separate COM serialization queues per Office application so Word, Excel, and PowerPoint
// can run concurrently with each other without contending on their own templates/instances.
const comQueues = {
  word: Promise.resolve(),
  excel: Promise.resolve(),
  powerpoint: Promise.resolve(),
};

function runSerialized(appKey, fn) {
  const next = comQueues[appKey].then(fn, fn);
  comQueues[appKey] = next.catch(() => {});
  return next;
}

function execPowerShell(scriptPath, args, label = 'Office COM', timeoutMs = 120_000) {
  return new Promise((resolve, reject) => {
    execFile(
      'powershell.exe',
      ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-STA', '-File', scriptPath, ...args],
      { timeout: timeoutMs, windowsHide: true, maxBuffer: 10 * 1024 * 1024 },
      (err, stdout, stderr) => {
        if (err) {
          const detail = (stderr || stdout || err.message || '').trim();
          reject(new Error(`${label} failed: ${detail}`));
          return;
        }
        resolve({ stdout, stderr });
      }
    );
  });
}

function execPythonOps(args, timeoutMs = 120_000) {
  const pythonBin = process.env.PYTHON_BIN || 'python';
  return new Promise((resolve, reject) => {
    execFile(
      pythonBin,
      [PDF_NATIVE_OPS_PATH, ...args],
      { timeout: timeoutMs, windowsHide: true, maxBuffer: 10 * 1024 * 1024 },
      (err, stdout, stderr) => {
        if (err) {
          const detail = (stderr || stdout || err.message || '').trim();
          const wrapped = new Error(detail || 'Native PDF operation failed.');
          wrapped.exitCode = typeof err.code === 'number' ? err.code : 1;
          reject(wrapped);
          return;
        }
        resolve({ stdout, stderr });
      }
    );
  });
}

function streamRequestToFile(req, destPath) {
  return new Promise((resolve, reject) => {
    const out = fs.createWriteStream(destPath);
    let total = 0;
    req.on('data', (chunk) => {
      total += chunk.length;
    });
    req.on('error', (err) => {
      out.destroy();
      reject(err);
    });
    out.on('error', reject);
    out.on('finish', () => resolve(total));
    req.pipe(out);
  });
}

function sanitizeExt(rawExt, allowedExts, fallbackExt) {
  const cleaned = String(rawExt || fallbackExt)
    .toLowerCase()
    .replace(/[^.a-z0-9]/g, '');
  const withDot = cleaned.startsWith('.') ? cleaned : `.${cleaned}`;
  return allowedExts.includes(withDot) ? withDot : fallbackExt;
}

function sendJson(res, statusCode, payload) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(payload));
}

function registerPostFileConverter(middlewares, route, options) {
  const {
    prefix,
    allowedInExts,
    defaultInExt,
    outExt,
    outMime,
    emptyError,
    defaultError,
    handler,
  } = options;

  middlewares.use(route, async (req, res, next) => {
    if (req.method !== 'POST') {
      next();
      return;
    }

    const reqUrl = new URL(req.url || '/', 'http://localhost');
    const inExt = sanitizeExt(req.headers['x-file-ext'], allowedInExts, defaultInExt);
    const id = crypto.randomUUID();
    const tmpDir = os.tmpdir();
    const inputPath = path.join(tmpDir, `${prefix}_${id}_in${inExt}`);
    const outputPath = path.join(tmpDir, `${prefix}_${id}_out${outExt}`);

    try {
      const byteLen = await streamRequestToFile(req, inputPath);
      if (byteLen === 0) {
        sendJson(res, 400, { error: emptyError });
        return;
      }

      await handler({ req, reqUrl, inputPath, outputPath });

      const outBuffer = await fs.promises.readFile(outputPath);
      res.statusCode = 200;
      res.setHeader('Content-Type', outMime);
      res.setHeader('Content-Length', String(outBuffer.length));
      res.end(outBuffer);
    } catch (err) {
      const status = err && err.statusCode ? err.statusCode : 500;
      sendJson(res, status, {
        error: err instanceof Error ? err.message : defaultError,
      });
    } finally {
      fs.promises.unlink(inputPath).catch(() => {});
      fs.promises.unlink(outputPath).catch(() => {});
    }
  });
}

function checkPythonDeps() {
  const pythonBin = process.env.PYTHON_BIN || 'python';
  return new Promise((resolve) => {
    execFile(
      pythonBin,
      ['-c', 'import fitz, pypdf; print("ok")'],
      { timeout: 10_000, windowsHide: true },
      (err) => {
        resolve(!err);
      }
    );
  });
}

async function optimizePdfInPlace(pdfPath, mode = 'screen') {
  const optPath = `${pdfPath}.opt.pdf`;
  try {
    await execPythonOps(['optimize', pdfPath, optPath, mode]);
    const [origStat, optStat] = await Promise.all([
      fs.promises.stat(pdfPath),
      fs.promises.stat(optPath),
    ]);
    if (optStat.size > 0 && optStat.size < origStat.size) {
      await fs.promises.rename(optPath, pdfPath);
    }
  } catch {
    // Keep original Office/Chrome PDF if optional post-optimization fails
  } finally {
    fs.promises.unlink(optPath).catch(() => {});
  }
}

export function attachOfficeConverterMiddleware(middlewares) {
  // GET /api/health
  middlewares.use('/api/health', async (req, res, next) => {
    if (req.method !== 'GET') {
      next();
      return;
    }

    const officeRoot = 'C:\\Program Files\\Microsoft Office\\root\\Office16';
    const wordExe = fs.existsSync(path.join(officeRoot, 'WINWORD.EXE'));
    const excelExe = fs.existsSync(path.join(officeRoot, 'EXCEL.EXE'));
    const pptExe = fs.existsSync(path.join(officeRoot, 'POWERPNT.EXE'));
    const browserExe = findBrowserExecutable();
    const pythonPdfReady = await checkPythonDeps();

    sendJson(res, 200, {
      ok: true,
      engines: {
        word: wordExe,
        excel: excelExe,
        powerpoint: pptExe,
        browser: browserExe ? path.basename(browserExe) : null,
        pymupdf: pythonPdfReady,
        pypdf: pythonPdfReady,
      },
      endpoints: [
        '/api/health',
        '/api/word-to-pdf',
        '/api/pdf-to-word',
        '/api/excel-to-pdf',
        '/api/powerpoint-to-pdf',
        '/api/html-to-pdf',
        '/api/compress-pdf',
        '/api/optimize-pdf',
        '/api/repair-pdf',
        '/api/protect-pdf',
        '/api/unlock-pdf',
        '/api/redact-pdf',
        '/api/pdf-to-excel',
        '/api/pdf-to-powerpoint',
        '/api/pdf-to-jpg',
        '/api/merge-pdf',
        '/api/crop-pdf',
      ],
    });
  });

  // POST /api/word-to-pdf
  registerPostFileConverter(middlewares, '/api/word-to-pdf', {
    prefix: 'amfg_w2p',
    allowedInExts: ['.docx', '.doc', '.rtf', '.odt'],
    defaultInExt: '.docx',
    outExt: '.pdf',
    outMime: PDF_MIME,
    emptyError: 'Uploaded Word file is empty.',
    defaultError: 'Word to PDF conversion failed.',
    handler: async ({ reqUrl, inputPath, outputPath }) => {
      const optimizeFor = reqUrl.searchParams.get('optimizeFor') === 'screen' ? '1' : '0';
      const pdfa = reqUrl.searchParams.get('pdfa') === 'true' ? '1' : '0';
      await runSerialized('word', () =>
        execPowerShell(
          WORD_SCRIPT_PATH,
          ['-InputPath', inputPath, '-OutputPath', outputPath, '-OptimizeFor', optimizeFor, '-UsePdfA', pdfa],
          'Microsoft Word conversion'
        )
      );
      if (pdfa !== '1') {
        await optimizePdfInPlace(outputPath, 'lossless');
      }
    },
  });

  // POST /api/pdf-to-word
  registerPostFileConverter(middlewares, '/api/pdf-to-word', {
    prefix: 'amfg_p2w',
    allowedInExts: ['.pdf'],
    defaultInExt: '.pdf',
    outExt: '.docx',
    outMime: DOCX_MIME,
    emptyError: 'Uploaded PDF file is empty.',
    defaultError: 'PDF to Word conversion failed.',
    handler: async ({ inputPath, outputPath }) => {
      await runSerialized('word', () =>
        execPowerShell(
          PDF_TO_WORD_SCRIPT_PATH,
          ['-InputPath', inputPath, '-OutputPath', outputPath],
          'Microsoft Word PDF Reflow'
        )
      );
    },
  });

  // POST /api/excel-to-pdf
  registerPostFileConverter(middlewares, '/api/excel-to-pdf', {
    prefix: 'amfg_e2p',
    allowedInExts: ['.xlsx', '.xls', '.xlsm', '.csv'],
    defaultInExt: '.xlsx',
    outExt: '.pdf',
    outMime: PDF_MIME,
    emptyError: 'Uploaded Excel file is empty.',
    defaultError: 'Excel to PDF conversion failed.',
    handler: async ({ reqUrl, inputPath, outputPath }) => {
      const qualityParam = reqUrl.searchParams.get('quality') || reqUrl.searchParams.get('optimizeFor');
      const quality = qualityParam === 'minimum' || qualityParam === 'screen' ? '1' : '0';
      await runSerialized('excel', () =>
        execPowerShell(
          EXCEL_SCRIPT_PATH,
          ['-InputPath', inputPath, '-OutputPath', outputPath, '-Quality', quality],
          'Microsoft Excel conversion'
        )
      );
      await optimizePdfInPlace(outputPath, 'lossless');
    },
  });

  // POST /api/powerpoint-to-pdf
  registerPostFileConverter(middlewares, '/api/powerpoint-to-pdf', {
    prefix: 'amfg_ppt2p',
    allowedInExts: ['.pptx', '.ppt', '.ppsx'],
    defaultInExt: '.pptx',
    outExt: '.pdf',
    outMime: PDF_MIME,
    emptyError: 'Uploaded PowerPoint file is empty.',
    defaultError: 'PowerPoint to PDF conversion failed.',
    handler: async ({ inputPath, outputPath }) => {
      await runSerialized('powerpoint', () =>
        execPowerShell(
          POWERPOINT_SCRIPT_PATH,
          ['-InputPath', inputPath, '-OutputPath', outputPath],
          'Microsoft PowerPoint conversion'
        )
      );
      await optimizePdfInPlace(outputPath, 'lossless');
    },
  });

  // POST /api/html-to-pdf
  registerPostFileConverter(middlewares, '/api/html-to-pdf', {
    prefix: 'amfg_h2p',
    allowedInExts: ['.html', '.htm'],
    defaultInExt: '.html',
    outExt: '.pdf',
    outMime: PDF_MIME,
    emptyError: 'Uploaded HTML content is empty.',
    defaultError: 'HTML to PDF conversion failed.',
    handler: async ({ inputPath, outputPath }) => {
      await convertHtmlToPdf(inputPath, outputPath);
      await optimizePdfInPlace(outputPath, 'lossless');
    },
  });

  // POST /api/compress-pdf
  registerPostFileConverter(middlewares, '/api/compress-pdf', {
    prefix: 'amfg_cmp',
    allowedInExts: ['.pdf'],
    defaultInExt: '.pdf',
    outExt: '.pdf',
    outMime: PDF_MIME,
    emptyError: 'Uploaded PDF file is empty.',
    defaultError: 'PDF compression failed.',
    handler: async ({ reqUrl, inputPath, outputPath }) => {
      const level = reqUrl.searchParams.get('level') || 'recommended';
      await execPythonOps(['compress', inputPath, outputPath, level]);
    },
  });

  // POST /api/optimize-pdf (lossless stream/font deduplication for merged/split/edited PDFs)
  registerPostFileConverter(middlewares, '/api/optimize-pdf', {
    prefix: 'amfg_opt',
    allowedInExts: ['.pdf'],
    defaultInExt: '.pdf',
    outExt: '.pdf',
    outMime: PDF_MIME,
    emptyError: 'Uploaded PDF file is empty.',
    defaultError: 'PDF optimization failed.',
    handler: async ({ reqUrl, inputPath, outputPath }) => {
      const mode = reqUrl.searchParams.get('mode') || 'lossless';
      await execPythonOps(['optimize', inputPath, outputPath, mode]);
    },
  });

  // POST /api/redact-pdf (true vector redaction via PyMuPDF without rasterizing pages)
  registerPostFileConverter(middlewares, '/api/redact-pdf', {
    prefix: 'amfg_red',
    allowedInExts: ['.pdf'],
    defaultInExt: '.pdf',
    outExt: '.pdf',
    outMime: PDF_MIME,
    emptyError: 'Uploaded PDF file is empty.',
    defaultError: 'PDF redaction failed.',
    handler: async ({ req, inputPath, outputPath }) => {
      const rawSpecHeader = String(req.headers['x-redact-spec'] || '');
      let specJson = '{"keywords":[],"boxes":[]}';
      if (rawSpecHeader) {
        specJson = Buffer.from(rawSpecHeader, 'base64').toString('utf8');
      }
      const specPath = `${inputPath}.redact.json`;
      await fs.promises.writeFile(specPath, specJson, 'utf8');
      try {
        await execPythonOps(['redact', inputPath, outputPath, specPath]);
      } finally {
        fs.promises.unlink(specPath).catch(() => {});
      }
    },
  });

  // POST /api/pdf-to-excel (native PyMuPDF table detection + openpyxl)
  registerPostFileConverter(middlewares, '/api/pdf-to-excel', {
    prefix: 'amfg_p2x',
    allowedInExts: ['.pdf'],
    defaultInExt: '.pdf',
    outExt: '.xlsx',
    outMime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    emptyError: 'Uploaded PDF file is empty.',
    defaultError: 'PDF to Excel conversion failed.',
    handler: async ({ reqUrl, inputPath, outputPath }) => {
      const oneSheet = reqUrl.searchParams.get('oneSheet') === 'true' ? 'true' : 'false';
      await execPythonOps(['pdf-to-excel', inputPath, outputPath, oneSheet]);
    },
  });

  // POST /api/pdf-to-powerpoint (native PyMuPDF editable text boxes & images + python-pptx)
  registerPostFileConverter(middlewares, '/api/pdf-to-powerpoint', {
    prefix: 'amfg_p2ppt',
    allowedInExts: ['.pdf'],
    defaultInExt: '.pdf',
    outExt: '.pptx',
    outMime: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    emptyError: 'Uploaded PDF file is empty.',
    defaultError: 'PDF to PowerPoint conversion failed.',
    handler: async ({ inputPath, outputPath }) => {
      await execPythonOps(['pdf-to-pptx', inputPath, outputPath]);
    },
  });

  // POST /api/pdf-to-jpg (native MuPDF C++ high-DPI renderer — single image or ZIP for multi-page)
  middlewares.use('/api/pdf-to-jpg', async (req, res, next) => {
    if (req.method !== 'POST') {
      next();
      return;
    }
    const reqUrl = new URL(req.url || '/', 'http://localhost');
    const dpi = String(Math.max(72, Math.min(350, Number(reqUrl.searchParams.get('dpi') || 180))));
    const fmt = reqUrl.searchParams.get('format') === 'png' ? 'png' : 'jpg';
    const id = crypto.randomUUID();
    const tmpDir = os.tmpdir();
    const inputPath = path.join(tmpDir, `amfg_p2j_${id}_in.pdf`);
    const outputPath = path.join(tmpDir, `amfg_p2j_${id}_out.bin`);
    try {
      const byteLen = await streamRequestToFile(req, inputPath);
      if (byteLen === 0) {
        sendJson(res, 400, { error: 'Uploaded PDF file is empty.' });
        return;
      }
      await execPythonOps(['pdf-to-jpg', inputPath, outputPath, dpi, fmt]);
      const outBuf = await fs.promises.readFile(outputPath);
      const isZip = outBuf.length >= 2 && outBuf[0] === 0x50 && outBuf[1] === 0x4b;
      const mime = isZip
        ? 'application/zip'
        : fmt === 'png'
          ? 'image/png'
          : 'image/jpeg';
      res.statusCode = 200;
      res.setHeader('Content-Type', mime);
      res.setHeader('X-Output-Is-Zip', isZip ? 'true' : 'false');
      res.setHeader('Content-Length', String(outBuf.length));
      res.end(outBuf);
    } catch (err) {
      sendJson(res, 500, {
        error: err instanceof Error ? err.message : 'PDF to Image conversion failed.',
      });
    } finally {
      fs.promises.unlink(inputPath).catch(() => {});
      fs.promises.unlink(outputPath).catch(() => {});
    }
  });

  // POST /api/merge-pdf (native PyMuPDF merge — preserves bookmarks, forms, deduplicates fonts)
  registerPostFileConverter(middlewares, '/api/merge-pdf', {
    prefix: 'amfg_mrg',
    allowedInExts: ['.zip'],
    defaultInExt: '.zip',
    outExt: '.pdf',
    outMime: PDF_MIME,
    emptyError: 'Uploaded PDF bundle is empty.',
    defaultError: 'PDF merge failed.',
    handler: async ({ inputPath, outputPath }) => {
      await execPythonOps(['merge', inputPath, outputPath]);
    },
  });

  // POST /api/crop-pdf (native PyMuPDF cropbox — preserves bookmarks, forms, vector streams)
  registerPostFileConverter(middlewares, '/api/crop-pdf', {
    prefix: 'amfg_crp',
    allowedInExts: ['.pdf'],
    defaultInExt: '.pdf',
    outExt: '.pdf',
    outMime: PDF_MIME,
    emptyError: 'Uploaded PDF file is empty.',
    defaultError: 'PDF crop failed.',
    handler: async ({ req, inputPath, outputPath }) => {
      const rawSpec = String(req.headers['x-crop-spec'] || '');
      const specJson = rawSpec
        ? Buffer.from(rawSpec, 'base64').toString('utf8')
        : '{"top":0,"bottom":0,"left":0,"right":0,"pages":[]}';
      const specPath = `${inputPath}.crop.json`;
      await fs.promises.writeFile(specPath, specJson, 'utf8');
      try {
        await execPythonOps(['crop', inputPath, outputPath, specPath]);
      } finally {
        fs.promises.unlink(specPath).catch(() => {});
      }
    },
  });

  // POST /api/repair-pdf
  registerPostFileConverter(middlewares, '/api/repair-pdf', {
    prefix: 'amfg_rep',
    allowedInExts: ['.pdf'],
    defaultInExt: '.pdf',
    outExt: '.pdf',
    outMime: PDF_MIME,
    emptyError: 'Uploaded PDF file is empty.',
    defaultError: 'PDF repair failed.',
    handler: async ({ inputPath, outputPath }) => {
      await execPythonOps(['repair', inputPath, outputPath]);
    },
  });

  // POST /api/protect-pdf
  registerPostFileConverter(middlewares, '/api/protect-pdf', {
    prefix: 'amfg_prot',
    allowedInExts: ['.pdf'],
    defaultInExt: '.pdf',
    outExt: '.pdf',
    outMime: PDF_MIME,
    emptyError: 'Uploaded PDF file is empty.',
    defaultError: 'PDF protection failed.',
    handler: async ({ req, reqUrl, inputPath, outputPath }) => {
      const userPassword = String(
        req.headers['x-user-password'] ??
          req.headers['userpassword'] ??
          reqUrl.searchParams.get('userPassword') ??
          ''
      );
      const ownerPassword = String(
        req.headers['x-owner-password'] ??
          req.headers['ownerpassword'] ??
          reqUrl.searchParams.get('ownerPassword') ??
          ''
      );

      if (!userPassword) {
        const err = new Error('Missing userPassword for PDF encryption.');
        err.statusCode = 400;
        throw err;
      }

      const args = ['protect', inputPath, outputPath, userPassword];
      if (ownerPassword) {
        args.push(ownerPassword);
      }
      await execPythonOps(args);
    },
  });

  // POST /api/unlock-pdf
  registerPostFileConverter(middlewares, '/api/unlock-pdf', {
    prefix: 'amfg_unlk',
    allowedInExts: ['.pdf'],
    defaultInExt: '.pdf',
    outExt: '.pdf',
    outMime: PDF_MIME,
    emptyError: 'Uploaded PDF file is empty.',
    defaultError: 'PDF unlock failed.',
    handler: async ({ req, reqUrl, inputPath, outputPath }) => {
      const password = String(
        req.headers['x-pdf-password'] ??
          req.headers['x-password'] ??
          req.headers['password'] ??
          reqUrl.searchParams.get('password') ??
          ''
      );

      try {
        await execPythonOps(['unlock', inputPath, outputPath, password]);
      } catch (err) {
        if (err && err.exitCode === 2) {
          err.statusCode = 400;
        }
        throw err;
      }
    },
  });
}
