import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFile } from 'node:child_process';
import { pathToFileURL, fileURLToPath } from 'node:url';

const BROWSER_CANDIDATES = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
];

export function findBrowserExecutable() {
  for (const candidate of BROWSER_CANDIDATES) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }
  return null;
}

export function convertHtmlToPdf(inputPath, outputPath, timeoutMs = 60_000) {
  return new Promise((resolve, reject) => {
    const browserExe = findBrowserExecutable();
    if (!browserExe) {
      reject(new Error('Neither Google Chrome nor Microsoft Edge was found on this machine.'));
      return;
    }

    const absIn = path.resolve(inputPath);
    const absOut = path.resolve(outputPath);
    const fileUrl = pathToFileURL(absIn).href;
    const userDataDir = path.join(os.tmpdir(), `amfg_chrome_${crypto.randomUUID()}`);

    const args = [
      '--headless=new',
      '--disable-gpu',
      '--no-sandbox',
      '--no-pdf-header-footer',
      `--user-data-dir=${userDataDir}`,
      `--print-to-pdf=${absOut}`,
      fileUrl,
    ];

    execFile(
      browserExe,
      args,
      { timeout: timeoutMs, windowsHide: true, maxBuffer: 10 * 1024 * 1024 },
      async (err, stdout, stderr) => {
        fs.promises.rm(userDataDir, { recursive: true, force: true }).catch(() => {});
        if (err) {
          const detail = (stderr || stdout || err.message || '').trim();
          reject(new Error(`Headless browser PDF render failed: ${detail}`));
          return;
        }
        if (!fs.existsSync(absOut)) {
          reject(new Error('Headless browser completed without producing output PDF.'));
          return;
        }
        resolve({ browser: path.basename(browserExe), outputPath: absOut });
      }
    );
  });
}

// CLI entrypoint: node html_to_pdf.mjs <in.html> <out.pdf>
const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isDirectRun) {
  const [inFile, outFile] = process.argv.slice(2);
  if (!inFile || !outFile) {
    console.error('Usage: node html_to_pdf.mjs <in.html> <out.pdf>');
    process.exit(1);
  }
  convertHtmlToPdf(inFile, outFile)
    .then((res) => {
      console.log(`Rendered via ${res.browser}: ${res.outputPath}`);
    })
    .catch((err) => {
      console.error(err.message);
      process.exit(1);
    });
}
