import fs from 'node:fs';
import path from 'node:path';

export const STIRLING_BASE_URL = (process.env.STIRLING_URL || 'http://127.0.0.1:8080').replace(/\/+$/, '');

export async function checkStirlingStatus() {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1800);
    try {
      const res = await fetch(`${STIRLING_BASE_URL}/api/v1/info/status`, {
        method: 'GET',
        signal: controller.signal,
      });
      if (!res.ok) return { ok: false, version: null };
      const data = await res.json();
      return {
        ok: data?.status === 'UP',
        version: data?.version ? String(data.version) : null,
      };
    } finally {
      clearTimeout(timer);
    }
  } catch {
    return { ok: false, version: null };
  }
}

/**
 * Forward a multipart/form-data request to Stirling-PDF v3.5.0 REST API.
 * @param {string} apiPath e.g. '/api/v1/misc/compress-pdf'
 * @param {Record<string, string>} fields
 * @param {Array<{ fieldName: string, fileName: string, mimeType: string, buffer: Buffer }>} files
 * @param {number} timeoutMs
 */
export async function callStirlingMultipart(apiPath, fields = {}, files = [], timeoutMs = 60_000) {
  const form = new FormData();
  for (const [k, v] of Object.entries(fields)) {
    if (v !== undefined && v !== null) {
      form.append(k, String(v));
    }
  }
  for (const f of files) {
    const blob = new Blob([f.buffer], { type: f.mimeType || 'application/octet-stream' });
    form.append(f.fieldName || 'fileInput', blob, f.fileName || 'input.pdf');
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${STIRLING_BASE_URL}${apiPath}`, {
      method: 'POST',
      body: form,
      signal: controller.signal,
    });
    if (!res.ok) {
      let errText = `Stirling-PDF HTTP ${res.status}`;
      try {
        const body = await res.text();
        if (body) errText = body.slice(0, 240);
      } catch {}
      return { ok: false, status: res.status, contentType: '', buffer: null, error: errText };
    }
    const ab = await res.arrayBuffer();
    const buf = Buffer.from(ab);
    return {
      ok: buf.length > 0,
      status: res.status,
      contentType: res.headers.get('content-type') || 'application/pdf',
      buffer: buf,
      error: '',
    };
  } catch (err) {
    return {
      ok: false,
      status: 0,
      contentType: '',
      buffer: null,
      error: err instanceof Error ? err.message : 'Stirling-PDF request failed',
    };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Run Stirling-PDF's PDFBox/JPDFium lossless-grade optimizer (level 2) on a PDF file on disk.
 * Keeps original file if Stirling is offline or if output is not smaller.
 */
export async function optimizePdfWithStirling(pdfPath, optimizeLevel = 2) {
  try {
    const origBuf = await fs.promises.readFile(pdfPath);
    if (origBuf.length === 0) return false;
    const res = await callStirlingMultipart(
      '/api/v1/misc/compress-pdf',
      { optimizeLevel: String(optimizeLevel) },
      [
        {
          fieldName: 'fileInput',
          fileName: path.basename(pdfPath),
          mimeType: 'application/pdf',
          buffer: origBuf,
        },
      ],
      45_000
    );
    if (res.ok && res.buffer && res.buffer.length > 0 && res.buffer.length < origBuf.length) {
      await fs.promises.writeFile(pdfPath, res.buffer);
      return true;
    }
    return false;
  } catch {
    return false;
  }
}
