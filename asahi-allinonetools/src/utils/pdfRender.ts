import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.min.js?url';
import { createWorker, OEM } from 'tesseract.js';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

export interface RenderedPdfPage {
  pageNumber: number;
  dataUrl: string;
  width: number;
  height: number;
  widthPt: number;
  heightPt: number;
}

export interface ExtractedPdfTextItem {
  str: string;
  x: number;
  y: number;
  fontSize: number;
  width?: number;
}

export interface ExtractedPdfPageText {
  pageNumber: number;
  text: string;
  items: ExtractedPdfTextItem[];
  widthPt: number;
  heightPt: number;
  usedOcr?: boolean;
}

const WINANSI_MAP: Record<string, string> = {
  '\u2018': "'",
  '\u2019': "'",
  '\u201A': ',',
  '\u201B': "'",
  '\u201C': '"',
  '\u201D': '"',
  '\u201E': '"',
  '\u2013': '-',
  '\u2014': '-',
  '\u2015': '-',
  '\u2212': '-',
  '\u2026': '...',
  '\u2022': '-',
  '\u25CF': '-',
  '\u25CB': 'o',
  '\u25AA': '-',
  '\u25B8': '>',
  '\u2192': '->',
  '\u2190': '<-',
  '\u2194': '<->',
  '\u21D2': '=>',
  '\u2264': '<=',
  '\u2265': '>=',
  '\u2260': '!=',
  '\u2248': '~=',
  '\u2713': '[OK]',
  '\u2714': '[OK]',
  '\u2717': '[X]',
  '\u2718': '[X]',
  '\u00A0': ' ',
  '\u2002': ' ',
  '\u2003': ' ',
  '\u2009': ' ',
  '\u200A': ' ',
  '\u200B': '',
  '\uFEFF': '',
};

/**
 * Sanitizes arbitrary text into WinAnsi / Latin-1 safe characters so pdf-lib
 * StandardFonts (Helvetica, TimesRoman, Courier) never throw encoding errors.
 */
export function sanitizeWinAnsi(text: string): string {
  if (!text) return '';
  let out = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n').replace(/\t/g, '  ');
  out = out.replace(
    /[\u2018\u2019\u201A\u201B\u201C\u201D\u201E\u2013\u2014\u2015\u2212\u2026\u2022\u25CF\u25CB\u25AA\u25B8\u2192\u2190\u2194\u21D2\u2264\u2265\u2260\u2248\u2713\u2714\u2717\u2718\u00A0\u2002\u2003\u2009\u200A\u200B\uFEFF]/g,
    (ch) => WINANSI_MAP[ch] ?? ' '
  );
  // Strip or fold any characters outside newline + printable ASCII + Latin-1 (0xA0-0xFF)
  out = out.replace(/[^\x0A\x20-\x7E\xA0-\xFF]/g, (ch) => {
    const normalized = ch.normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
    return /^[\x20-\x7E\xA0-\xFF]+$/.test(normalized) ? normalized : '';
  });
  return out;
}

/**
 * Strips XML 1.0 disallowed control characters and unpaired UTF-16 surrogates
 * so generated OOXML (.docx, .xlsx, .pptx) archives always open cleanly in Office.
 */
export function sanitizeXmlText(text: string): string {
  if (!text) return '';
  let out = '';
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    if (
      code === 0x09 ||
      code === 0x0a ||
      code === 0x0d ||
      (code >= 0x20 && code <= 0xd7ff) ||
      (code >= 0xe000 && code <= 0xfffd)
    ) {
      out += text[i];
    } else if (code >= 0xd800 && code <= 0xdbff && i + 1 < text.length) {
      const next = text.charCodeAt(i + 1);
      if (next >= 0xdc00 && next <= 0xdfff) {
        out += text[i] + text[i + 1];
        i++;
      }
    }
  }
  return out;
}

function cloneToUint8Array(bytes: ArrayBuffer | Uint8Array): Uint8Array {
  if (bytes instanceof Uint8Array) {
    return new Uint8Array(bytes);
  }
  return new Uint8Array(bytes.slice(0));
}

export async function loadPdfJsDocument(
  pdfBytes: ArrayBuffer | Uint8Array,
  password?: string
) {
  const dataCopy = cloneToUint8Array(pdfBytes);
  const baseOrigin =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : '';
  const basePath = (import.meta.env.BASE_URL || '/').replace(/\/$/, '');
  const assetPrefix = `${baseOrigin}${basePath}`;
  const loadingTask = pdfjsLib.getDocument({
    data: dataCopy,
    cMapUrl: `${assetPrefix}/pdfjs/cmaps/`,
    cMapPacked: true,
    standardFontDataUrl: `${assetPrefix}/pdfjs/standard_fonts/`,
    password: password || undefined,
  });
  return loadingTask.promise;
}

export async function renderPdfPageToDataUrl(
  pdfBytes: ArrayBuffer | Uint8Array,
  pageNumber: number,
  scale = 1.5,
  format: 'image/jpeg' | 'image/png' = 'image/jpeg',
  quality = 0.85,
  password?: string
): Promise<{ dataUrl: string; width: number; height: number; widthPt: number; heightPt: number }> {
  const pdf = await loadPdfJsDocument(pdfBytes, password);

  try {
    const safePage = Math.max(1, Math.min(pageNumber, pdf.numPages));
    const page = await pdf.getPage(safePage);
    const baseViewport = page.getViewport({ scale: 1 });
    const viewport = page.getViewport({ scale });

    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.floor(viewport.width));
    canvas.height = Math.max(1, Math.floor(viewport.height));

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Failed to acquire 2D canvas context for PDF rendering.');
    }

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    await page.render({ canvasContext: ctx, viewport }).promise;
    const dataUrl =
      format === 'image/png'
        ? canvas.toDataURL('image/png')
        : canvas.toDataURL('image/jpeg', quality);

    return {
      dataUrl,
      width: canvas.width,
      height: canvas.height,
      widthPt: baseViewport.width,
      heightPt: baseViewport.height,
    };
  } finally {
    await pdf.destroy();
  }
}

export async function renderAllPdfPages(
  file: File,
  maxPages?: number,
  scale = 1.0,
  format: 'image/jpeg' | 'image/png' = 'image/jpeg',
  quality = 0.86,
  password?: string
): Promise<RenderedPdfPage[]> {
  const buffer = await file.arrayBuffer();
  return renderAllPdfBytesPages(buffer, maxPages, scale, format, quality, password);
}

export async function renderAllPdfBytesPages(
  pdfBytes: ArrayBuffer | Uint8Array,
  maxPages?: number,
  scale = 1.0,
  format: 'image/jpeg' | 'image/png' = 'image/jpeg',
  quality = 0.86,
  password?: string
): Promise<RenderedPdfPage[]> {
  const pdf = await loadPdfJsDocument(pdfBytes, password);

  try {
    const count = maxPages ? Math.min(pdf.numPages, maxPages) : pdf.numPages;
    const results: RenderedPdfPage[] = [];

    for (let pageNum = 1; pageNum <= count; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const baseViewport = page.getViewport({ scale: 1 });
      const viewport = page.getViewport({ scale });
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.floor(viewport.width));
      canvas.height = Math.max(1, Math.floor(viewport.height));

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        throw new Error('Failed to acquire 2D canvas context for PDF rendering.');
      }

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvasContext: ctx, viewport }).promise;

      const dataUrl =
        format === 'image/png'
          ? canvas.toDataURL('image/png')
          : canvas.toDataURL('image/jpeg', quality);

      results.push({
        pageNumber: pageNum,
        dataUrl,
        width: canvas.width,
        height: canvas.height,
        widthPt: baseViewport.width,
        heightPt: baseViewport.height,
      });
    }

    return results;
  } finally {
    await pdf.destroy();
  }
}

export async function renderPdfBytesPreviewImages(
  pdfBytes: Uint8Array | ArrayBuffer,
  maxPages = 4,
  scale = 1.05
): Promise<string[]> {
  try {
    const pages = await renderAllPdfBytesPages(pdfBytes, maxPages, scale, 'image/jpeg', 0.84);
    return pages.map((p) => p.dataUrl);
  } catch {
    return [];
  }
}

function buildReadingOrderLines(items: ExtractedPdfTextItem[]): string[] {
  if (items.length === 0) return [];
  const sorted = [...items].sort((a, b) => {
    const yDiff = b.y - a.y;
    if (Math.abs(yDiff) > Math.max(a.fontSize, b.fontSize) * 0.45) {
      return yDiff;
    }
    return a.x - b.x;
  });

  const lines: string[] = [];
  let currentLine: string[] = [];
  let lastY: number | null = null;
  let lastFont = 10;

  for (const item of sorted) {
    if (lastY === null || Math.abs(item.y - lastY) <= Math.max(item.fontSize, lastFont) * 0.55) {
      currentLine.push(item.str);
    } else {
      if (currentLine.length > 0) {
        lines.push(currentLine.join(' ').replace(/\s+/g, ' ').trim());
      }
      currentLine = [item.str];
    }
    lastY = item.y;
    lastFont = item.fontSize;
  }
  if (currentLine.length > 0) {
    lines.push(currentLine.join(' ').replace(/\s+/g, ' ').trim());
  }

  return lines.filter(Boolean);
}

export async function extractPdfTextByPage(file: File): Promise<ExtractedPdfPageText[]> {
  const buffer = await file.arrayBuffer();
  const pdf = await loadPdfJsDocument(buffer);

  try {
    const pages: ExtractedPdfPageText[] = [];

    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const baseViewport = page.getViewport({ scale: 1 });
      const textContent = await page.getTextContent();
      const items: ExtractedPdfTextItem[] = [];

      for (const rawItem of textContent.items) {
        if ('str' in rawItem && typeof rawItem.str === 'string') {
          const str = sanitizeXmlText(rawItem.str);
          if (!str.trim()) continue;
          const t = rawItem.transform || [12, 0, 0, 12, 0, 0];
          const fontSize = Math.hypot(t[0] || 0, t[1] || 0) || Math.abs(rawItem.height || 10) || 10;
          items.push({
            str,
            x: t[4] ?? 0,
            y: t[5] ?? 0,
            fontSize: Math.round(fontSize * 10) / 10,
            width: typeof rawItem.width === 'number' ? rawItem.width : undefined,
          });
        }
      }

      // Extract filled AcroForm widget values & text annotations as well
      try {
        const annots = await page.getAnnotations();
        for (const ann of annots) {
          const rect = Array.isArray(ann.rect) ? ann.rect : [42, 42, 200, 62];
          let valText = '';

          if (ann.subtype === 'Widget') {
            if (ann.fieldType === 'Btn') {
              const checked =
                ann.fieldValue &&
                ann.fieldValue !== 'Off' &&
                ann.fieldValue !== 'No' &&
                ann.fieldValue !== false;
              if (ann.checkBox || ann.radioButton) {
                valText = checked ? '[Checked]' : '[Unchecked]';
              }
            } else if (Array.isArray(ann.fieldValue)) {
              valText = ann.fieldValue.join(', ');
            } else if (typeof ann.fieldValue === 'string') {
              valText = ann.fieldValue;
            }
          } else if (typeof ann.contents === 'string' && ann.contents.trim()) {
            valText = ann.contents;
          } else if (ann.contentsObj && typeof ann.contentsObj.str === 'string') {
            valText = ann.contentsObj.str;
          }

          const cleanVal = sanitizeXmlText(valText).trim();
          if (cleanVal) {
            const boxH = Math.abs((rect[3] ?? 60) - (rect[1] ?? 40));
            const estFs = Math.max(9, Math.min(12, Math.round(boxH * 0.55)));
            items.push({
              str: cleanVal,
              x: Number(rect[0] ?? 42),
              y: Number(rect[1] ?? 42) + 4,
              fontSize: estFs,
            });
          }
        }
      } catch {
        // Ignore non-standard annotations
      }

      const lines = buildReadingOrderLines(items);
      pages.push({
        pageNumber: pageNum,
        text: lines.join('\n'),
        items,
        widthPt: baseViewport.width,
        heightPt: baseViewport.height,
        usedOcr: false,
      });
    }

    return pages;
  } finally {
    await pdf.destroy();
  }
}

export interface OcrFallbackOptions {
  language?: string;
  forceOcr?: boolean;
  onPageProgress?: (pageNumber: number, totalPages: number, message: string) => void;
}

function resolveTesseractLang(lang?: string): string {
  const norm = (lang || 'en').toLowerCase().trim();
  if (norm === 'id' || norm === 'ind') return 'eng+ind';
  if (norm === 'ja' || norm === 'jpn') return 'eng+jpn';
  if (norm.includes('+')) return norm;
  return 'eng';
}

function enhanceCanvasForOcr(canvas: HTMLCanvasElement): HTMLCanvasElement {
  const out = document.createElement('canvas');
  out.width = canvas.width;
  out.height = canvas.height;
  const ctx = out.getContext('2d');
  if (!ctx) return canvas;
  ctx.drawImage(canvas, 0, 0);
  const imgData = ctx.getImageData(0, 0, out.width, out.height);
  const d = imgData.data;
  for (let i = 0; i < d.length; i += 4) {
    const lum = 0.299 * d[i]! + 0.587 * d[i + 1]! + 0.114 * d[i + 2]!;
    let boosted = (lum - 135) * 1.32 + 140;
    if (boosted > 235) boosted = 255;
    if (boosted < 15) boosted = 0;
    const v = Math.max(0, Math.min(255, Math.round(boosted)));
    d[i] = v;
    d[i + 1] = v;
    d[i + 2] = v;
    d[i + 3] = 255;
  }
  ctx.putImageData(imgData, 0, 0);
  return out;
}

async function createLocalTesseractWorker(lang: string) {
  const baseOrigin =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : '';
  const basePath = (import.meta.env.BASE_URL || '/').replace(/\/$/, '');
  const assetPrefix = `${baseOrigin}${basePath}`;
  const tessLang = resolveTesseractLang(lang);
  const workerOpts = {
    workerPath: `${assetPrefix}/tesseract/worker.min.js`,
    corePath: `${assetPrefix}/tesseract`,
    langPath: `${assetPrefix}/tesseract/lang`,
    workerBlobURL: false,
    gzip: true,
  };

  try {
    return await createWorker(tessLang, OEM.LSTM_ONLY, workerOpts);
  } catch {
    // Fallback to English traineddata if composite lang fails
    return await createWorker('eng', OEM.LSTM_ONLY, workerOpts);
  }
}

/**
 * Extracts text per PDF page, automatically running local Tesseract LSTM OCR
 * on any scanned / image-only pages (or all pages when `forceOcr: true`).
 */
export async function extractPdfTextWithOcrFallback(
  file: File,
  options: OcrFallbackOptions = {}
): Promise<{ pages: ExtractedPdfPageText[]; ocrUsedPages: number[] }> {
  const basePages = await extractPdfTextByPage(file);
  const forceOcr = Boolean(options.forceOcr);

  const pagesNeedingOcr = basePages.filter(
    (p) => forceOcr || p.text.replace(/\s+/g, '').length < 18
  );

  if (pagesNeedingOcr.length === 0) {
    return { pages: basePages, ocrUsedPages: [] };
  }

  const ocrUsedPages: number[] = [];
  const pdfBuffer = await file.arrayBuffer();
  const pdfDoc = await loadPdfJsDocument(pdfBuffer);
  let worker: Awaited<ReturnType<typeof createLocalTesseractWorker>> | null = null;

  try {
    options.onPageProgress?.(0, pagesNeedingOcr.length, 'Initializing local Tesseract OCR engine...');
    worker = await createLocalTesseractWorker(options.language || 'en');

    const ocrScale = 2.0;

    for (let idx = 0; idx < pagesNeedingOcr.length; idx++) {
      const target = pagesNeedingOcr[idx]!;
      options.onPageProgress?.(
        idx + 1,
        pagesNeedingOcr.length,
        `Running OCR on scanned page ${target.pageNumber} (${idx + 1}/${pagesNeedingOcr.length})...`
      );

      const page = await pdfDoc.getPage(target.pageNumber);
      const baseVp = page.getViewport({ scale: 1 });
      const vp = page.getViewport({ scale: ocrScale });

      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.floor(vp.width));
      canvas.height = Math.max(1, Math.floor(vp.height));
      const ctx = canvas.getContext('2d');
      if (!ctx) continue;

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvasContext: ctx, viewport: vp }).promise;

      const enhanced = enhanceCanvasForOcr(canvas);
      const ocrRes = await worker.recognize(enhanced);
      const ocrWords = ocrRes?.data?.words ?? [];

      const ocrItems: ExtractedPdfTextItem[] = [];
      for (const w of ocrWords) {
        const cleanWord = sanitizeXmlText(w.text || '').trim();
        if (!cleanWord) continue;
        const x0 = (w.bbox?.x0 ?? 0) / ocrScale;
        const x1 = (w.bbox?.x1 ?? x0 + 20) / ocrScale;
        const y0 = (w.bbox?.y0 ?? 0) / ocrScale;
        const y1 = (w.bbox?.y1 ?? y0 + 12) / ocrScale;
        const boxH = Math.max(7, y1 - y0);
        ocrItems.push({
          str: cleanWord,
          x: Math.max(0, x0),
          y: Math.max(2, baseVp.height - y1),
          fontSize: Math.round(Math.min(48, boxH * 0.85) * 10) / 10,
          width: Math.max(4, x1 - x0),
        });
      }

      const rawText = sanitizeXmlText(ocrRes?.data?.text || '').trim();
      const lines = buildReadingOrderLines(ocrItems);
      const combinedText = lines.length > 0 ? lines.join('\n') : rawText;

      if (combinedText || ocrItems.length > 0) {
        target.items = ocrItems;
        target.text = combinedText;
        target.usedOcr = true;
        ocrUsedPages.push(target.pageNumber);
      }
    }

    return { pages: basePages, ocrUsedPages };
  } catch {
    // Return native text if OCR initialization fails in non-DOM/restricted environment
    return { pages: basePages, ocrUsedPages };
  } finally {
    if (worker) {
      try {
        await worker.terminate();
      } catch {
        // ignore termination cleanup error
      }
    }
    await pdfDoc.destroy();
  }
}

export async function getPdfPageCount(file: File, password?: string): Promise<number> {
  const buffer = await file.arrayBuffer();
  const pdf = await loadPdfJsDocument(buffer, password);

  try {
    return pdf.numPages;
  } finally {
    await pdf.destroy();
  }
}

/**
 * Reliable browser download helper that enforces MIME type and defers URL revocation
 * so large generated Office/PDF/ZIP files never get truncated or blocked.
 */
export function downloadResultBlob(blob: Blob, fileName: string, mimeType?: string): void {
  const resolvedType = blob.type || mimeType || 'application/octet-stream';
  const typedBlob = blob.type === resolvedType ? blob : new Blob([blob], { type: resolvedType });
  const url = URL.createObjectURL(typedBlob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.rel = 'noopener';
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  setTimeout(() => {
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, 60_000);
}

/**
 * Parses a range expression such as "1-2, 4, 6-8" into arrays of 1-based page numbers.
 */
export function parsePageRanges(rangeStr: string, maxPage: number): number[][] {
  if (maxPage <= 0) return [];
  const trimmed = (rangeStr || '').trim();
  if (!trimmed || trimmed.toLowerCase() === 'all') {
    return [Array.from({ length: maxPage }, (_, idx) => idx + 1)];
  }

  const groups: number[][] = [];
  const parts = trimmed.split(/[,;]+/).map((p) => p.trim()).filter(Boolean);

  for (const part of parts) {
    const rangeMatch = /^(\d+)\s*-\s*(\d+)$/.exec(part);
    if (rangeMatch) {
      const a = Math.max(1, Math.min(maxPage, parseInt(rangeMatch[1], 10)));
      const b = Math.max(1, Math.min(maxPage, parseInt(rangeMatch[2], 10)));
      const start = Math.min(a, b);
      const end = Math.max(a, b);
      const pages: number[] = [];
      for (let p = start; p <= end; p++) {
        pages.push(p);
      }
      if (pages.length > 0) groups.push(pages);
      continue;
    }

    const singleMatch = /^(\d+)$/.exec(part);
    if (singleMatch) {
      const p = parseInt(singleMatch[1], 10);
      if (p >= 1 && p <= maxPage) {
        groups.push([p]);
      }
    }
  }

  return groups;
}

/**
 * Converts #RGB or #RRGGBB hex strings into normalized 0..1 RGB components for pdf-lib.
 */
export function hexToRgb01(hex: string): { r: number; g: number; b: number } {
  const clean = (hex || '').replace('#', '').trim();
  if (/^[0-9a-fA-F]{3}$/.test(clean)) {
    const r = parseInt(clean[0] + clean[0], 16) / 255;
    const g = parseInt(clean[1] + clean[1], 16) / 255;
    const b = parseInt(clean[2] + clean[2], 16) / 255;
    return { r, g, b };
  }
  if (/^[0-9a-fA-F]{6}$/.test(clean)) {
    const r = parseInt(clean.slice(0, 2), 16) / 255;
    const g = parseInt(clean.slice(2, 4), 16) / 255;
    const b = parseInt(clean.slice(4, 6), 16) / 255;
    return { r, g, b };
  }
  return { r: 0.1, g: 0.15, b: 0.25 };
}
