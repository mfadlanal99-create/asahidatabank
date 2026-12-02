import {
  PDFDocument,
  PDFFont,
  PDFImage,
  PDFName,
  PDFPage,
  StandardFonts,
  rgb,
} from 'pdf-lib';
import JSZip from 'jszip';
import * as XLSX from 'xlsx';
import PptxGenJS from 'pptxgenjs';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  ImageRun,
  Packer,
  PageBreak,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';
import { ToolExecutionInput, ToolExecutionResult } from '@/types/tools';
import {
  extractPdfTextByPage,
  extractPdfTextWithOcrFallback,
  getPdfPageCount,
  renderAllPdfPages,
  renderPdfBytesPreviewImages,
  sanitizeWinAnsi,
  sanitizeXmlText,
} from '@/utils/pdfRender';

interface DocBlock {
  kind: 'h1' | 'h2' | 'h3' | 'p' | 'li' | 'table-row' | 'hr' | 'image';
  text: string;
  cells?: string[];
  isHeaderRow?: boolean;
  imageDataUrl?: string;
}

interface PdfLine {
  y: number;
  text: string;
  maxFontSize: number;
  avgFontSize: number;
  items: { str: string; x: number; y: number; fontSize: number }[];
}

function stripExtension(fileName: string): string {
  return fileName.replace(/\.[^.]+$/, '');
}

function totalFileSize(files: File[]): number {
  return files.reduce((sum, f) => sum + f.size, 0);
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function dataUrlToUint8Array(dataUrl: string): Uint8Array {
  const parts = dataUrl.split(',');
  const base64 = parts[1] ?? '';
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function uint8ArrayToBlob(bytes: Uint8Array, mimeType: string): Blob {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return new Blob([copy.buffer], { type: mimeType });
}

function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error(`Unable to decode image file: ${file.name}`));
    };
    img.src = url;
  });
}

function loadImageFromDataUrl(dataUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to decode rendered image data URL'));
    img.src = dataUrl;
  });
}

async function rasterizeImageToBytes(
  img: HTMLImageElement,
  targetMime: 'image/jpeg' | 'image/png',
  quality = 0.92,
  fillWhite = true
): Promise<{ bytes: Uint8Array; width: number; height: number }> {
  const width = Math.max(1, img.naturalWidth || img.width);
  const height = Math.max(1, img.naturalHeight || img.height);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context is not available in this browser');
  }
  if (fillWhite && targetMime === 'image/jpeg') {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);
  }
  ctx.drawImage(img, 0, 0, width, height);
  const dataUrl = canvas.toDataURL(targetMime, quality);
  return {
    bytes: dataUrlToUint8Array(dataUrl),
    width,
    height,
  };
}

async function reencodeDataUrl(
  dataUrl: string,
  targetMime: 'image/jpeg' | 'image/png',
  quality = 0.92
): Promise<string> {
  const img = await loadImageFromDataUrl(dataUrl);
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, img.naturalWidth || img.width);
  canvas.height = Math.max(1, img.naturalHeight || img.height);
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable');
  }
  if (targetMime === 'image/jpeg') {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.drawImage(img, 0, 0);
  return canvas.toDataURL(targetMime, quality);
}

async function embedImageInPdf(
  pdfDoc: PDFDocument,
  file: File
): Promise<{ embedded: PDFImage; width: number; height: number }> {
  const rawBytes = new Uint8Array(await file.arrayBuffer());
  const lower = file.name.toLowerCase();
  const isJpeg = file.type === 'image/jpeg' || lower.endsWith('.jpg') || lower.endsWith('.jpeg');
  const isPng = file.type === 'image/png' || lower.endsWith('.png');

  if (isJpeg) {
    try {
      const embedded = await pdfDoc.embedJpg(rawBytes);
      return { embedded, width: embedded.width, height: embedded.height };
    } catch {
      // Fallback through canvas normalization for exotic JPEG subformats (e.g. CMYK)
    }
  } else if (isPng) {
    try {
      const embedded = await pdfDoc.embedPng(rawBytes);
      return { embedded, width: embedded.width, height: embedded.height };
    } catch {
      // Fallback through canvas normalization
    }
  }

  const img = await loadImageFromFile(file);
  const { bytes } = await rasterizeImageToBytes(img, 'image/png', 0.95, false);
  const embedded = await pdfDoc.embedPng(bytes);
  return { embedded, width: embedded.width, height: embedded.height };
}

async function embedDataUrlInPdf(
  pdfDoc: PDFDocument,
  dataUrl: string
): Promise<PDFImage | null> {
  try {
    const trimmed = dataUrl.trim();
    if (trimmed.startsWith('data:image/jpeg') || trimmed.startsWith('data:image/jpg')) {
      try {
        return await pdfDoc.embedJpg(dataUrlToUint8Array(trimmed));
      } catch {
        // Fallback via canvas
      }
    }
    if (trimmed.startsWith('data:image/png')) {
      try {
        return await pdfDoc.embedPng(dataUrlToUint8Array(trimmed));
      } catch {
        // Fallback via canvas
      }
    }
    const img = await loadImageFromDataUrl(trimmed);
    const { bytes } = await rasterizeImageToBytes(img, 'image/png', 0.92, false);
    return await pdfDoc.embedPng(bytes);
  } catch {
    return null;
  }
}

function wrapTextToWidth(
  text: string,
  font: PDFFont,
  fontSize: number,
  maxWidth: number
): string[] {
  const clean = sanitizeWinAnsi(text).replace(/\r\n/g, '\n');
  const paragraphs = clean.split('\n');
  const result: string[] = [];

  for (const para of paragraphs) {
    const trimmed = para.trim();
    if (!trimmed) {
      result.push('');
      continue;
    }

    const words = trimmed.split(/\s+/);
    let currentLine = '';

    for (const word of words) {
      const candidate = currentLine ? `${currentLine} ${word}` : word;
      if (font.widthOfTextAtSize(candidate, fontSize) <= maxWidth) {
        currentLine = candidate;
      } else {
        if (currentLine) {
          result.push(currentLine);
          currentLine = '';
        }
        if (font.widthOfTextAtSize(word, fontSize) <= maxWidth) {
          currentLine = word;
        } else {
          let slice = '';
          for (const ch of word) {
            if (font.widthOfTextAtSize(slice + ch, fontSize) <= maxWidth) {
              slice += ch;
            } else {
              if (slice) result.push(slice);
              slice = ch;
            }
          }
          currentLine = slice;
        }
      }
    }

    if (currentLine) {
      result.push(currentLine);
    }
  }

  return result.length > 0 ? result : [''];
}

function parseHtmlToBlocks(html: string): DocBlock[] {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  const blocks: DocBlock[] = [];
  const root = doc.body ?? doc.documentElement;
  if (!root) return blocks;

  const pushTextBlock = (kind: DocBlock['kind'], text: string) => {
    const normalized = text.replace(/\s+/g, ' ').trim();
    if (normalized) {
      blocks.push({ kind, text: normalized });
    }
  };

  const pushEmbeddedImages = (el: HTMLElement) => {
    const imgs = Array.from(el.querySelectorAll('img'));
    for (const imgEl of imgs) {
      const src = (imgEl.getAttribute('src') ?? '').trim();
      if (src.startsWith('data:image/')) {
        blocks.push({
          kind: 'image',
          text: imgEl.getAttribute('alt') || 'Embedded Document Image',
          imageDataUrl: src,
        });
      }
    }
  };

  const walk = (node: Node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const txt = (node.textContent ?? '').replace(/\s+/g, ' ').trim();
      if (txt) {
        blocks.push({ kind: 'p', text: txt });
      }
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;

    const el = node as HTMLElement;
    const tag = el.tagName.toLowerCase();

    if (tag === 'script' || tag === 'style' || tag === 'noscript') return;

    if (tag === 'img') {
      const src = (el.getAttribute('src') ?? '').trim();
      if (src.startsWith('data:image/')) {
        blocks.push({
          kind: 'image',
          text: el.getAttribute('alt') || 'Embedded Image',
          imageDataUrl: src,
        });
      }
      return;
    }

    if (tag === 'h1') {
      pushTextBlock('h1', el.textContent ?? '');
      pushEmbeddedImages(el);
      return;
    }
    if (tag === 'h2') {
      pushTextBlock('h2', el.textContent ?? '');
      pushEmbeddedImages(el);
      return;
    }
    if (tag === 'h3' || tag === 'h4' || tag === 'h5' || tag === 'h6') {
      pushTextBlock('h3', el.textContent ?? '');
      pushEmbeddedImages(el);
      return;
    }
    if (tag === 'hr') {
      blocks.push({ kind: 'hr', text: '' });
      return;
    }
    if (tag === 'li') {
      pushTextBlock('li', el.textContent ?? '');
      pushEmbeddedImages(el);
      return;
    }
    if (tag === 'tr') {
      const cellEls = Array.from(el.querySelectorAll(':scope > th, :scope > td'));
      if (cellEls.length > 0) {
        const cells = cellEls.map((c) => (c.textContent ?? '').replace(/\s+/g, ' ').trim());
        const isHeaderRow = cellEls.some((c) => c.tagName.toLowerCase() === 'th');
        blocks.push({
          kind: 'table-row',
          text: cells.join(' | '),
          cells,
          isHeaderRow,
        });
      }
      return;
    }
    if (tag === 'p' || tag === 'blockquote' || tag === 'pre') {
      if (tag === 'pre') {
        const rawLines = (el.textContent ?? '').split('\n');
        for (const l of rawLines) {
          if (l.trim()) blocks.push({ kind: 'p', text: l.trimEnd() });
        }
      } else {
        pushTextBlock('p', el.textContent ?? '');
        pushEmbeddedImages(el);
      }
      return;
    }

    const hasBlockChild = Array.from(el.children).some((child) =>
      [
        'h1',
        'h2',
        'h3',
        'h4',
        'h5',
        'h6',
        'p',
        'div',
        'section',
        'article',
        'header',
        'footer',
        'main',
        'ul',
        'ol',
        'li',
        'table',
        'thead',
        'tbody',
        'tr',
        'blockquote',
        'pre',
        'hr',
        'img',
      ].includes(child.tagName.toLowerCase())
    );

    if (!hasBlockChild && (tag === 'div' || tag === 'section' || tag === 'article')) {
      pushTextBlock('p', el.textContent ?? '');
      return;
    }

    for (const child of Array.from(node.childNodes)) {
      walk(child);
    }
  };

  walk(root);
  return blocks;
}

interface StructuredPdfOptions {
  pageSize?: string;
  baseFontSize?: number;
  includeHeaderFooter?: boolean;
}

async function renderStructuredBlocksToPdf(
  blocks: DocBlock[],
  headerTitle: string,
  sourceName: string,
  pdfOpts: StructuredPdfOptions = {}
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  const pdfDoc = await PDFDocument.create();
  pdfDoc.setTitle(sanitizeWinAnsi(headerTitle));
  pdfDoc.setCreator('Asahimas All in One Tools');
  pdfDoc.setProducer('Asahimas Convert Engine');

  const regular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const bold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const isLetter = String(pdfOpts.pageSize ?? 'A4') === 'Letter';
  const pageWidth = isLetter ? 612 : 595.28;
  const pageHeight = isLetter ? 792 : 841.89;
  const includeHeaderFooter = pdfOpts.includeHeaderFooter !== false;
  const baseBodySize = Math.max(8, Math.min(16, Number(pdfOpts.baseFontSize ?? 10.5)));
  const marginX = 48;
  const topY = includeHeaderFooter ? pageHeight - 62 : pageHeight - 44;
  const bottomY = includeHeaderFooter ? 50 : 36;
  const maxWidth = pageWidth - marginX * 2;

  const pages: PDFPage[] = [];

  const addNewPage = (): { page: PDFPage; y: number } => {
    const page = pdfDoc.addPage([pageWidth, pageHeight]);
    pages.push(page);

    if (includeHeaderFooter) {
      page.drawRectangle({
        x: 0,
        y: pageHeight - 36,
        width: pageWidth,
        height: 36,
        color: rgb(15 / 255, 76 / 255, 129 / 255),
      });
      page.drawRectangle({
        x: 0,
        y: pageHeight - 39,
        width: pageWidth,
        height: 3,
        color: rgb(229 / 255, 50 / 255, 45 / 255),
      });
      page.drawText(sanitizeWinAnsi(headerTitle), {
        x: marginX,
        y: pageHeight - 23,
        size: 10,
        font: bold,
        color: rgb(1, 1, 1),
      });
    }

    return { page, y: topY };
  };

  let { page, y } = addNewPage();

  const ensureSpace = (needed: number) => {
    if (y - needed < bottomY) {
      const next = addNewPage();
      page = next.page;
      y = next.y;
    }
  };

  for (const block of blocks) {
    if (block.kind === 'hr') {
      ensureSpace(16);
      y -= 4;
      page.drawLine({
        start: { x: marginX, y },
        end: { x: pageWidth - marginX, y },
        thickness: 0.75,
        color: rgb(0.8, 0.83, 0.88),
      });
      y -= 12;
      continue;
    }

    if (block.kind === 'image' && block.imageDataUrl) {
      const embedded = await embedDataUrlInPdf(pdfDoc, block.imageDataUrl);
      if (embedded) {
        const maxImgH = Math.min(340, topY - bottomY - 24);
        const scale = Math.min(maxWidth / embedded.width, maxImgH / embedded.height, 1);
        const drawW = Math.max(24, embedded.width * scale);
        const drawH = Math.max(24, embedded.height * scale);
        ensureSpace(drawH + 14);
        page.drawImage(embedded, {
          x: marginX + (maxWidth - drawW) / 2,
          y: y - drawH,
          width: drawW,
          height: drawH,
        });
        y -= drawH + 12;
      }
      continue;
    }

    if (block.kind === 'table-row' && block.cells && block.cells.length > 0) {
      const cols = block.cells.length;
      const colW = maxWidth / cols;
      const fontSize = 9;
      const font = block.isHeaderRow ? bold : regular;
      const cellWrapped = block.cells.map((cell) =>
        wrapTextToWidth(cell, font, fontSize, Math.max(30, colW - 8))
      );
      const maxLines = Math.max(1, ...cellWrapped.map((l) => l.length));
      const rowHeight = maxLines * 12 + 8;

      ensureSpace(rowHeight + 4);

      page.drawRectangle({
        x: marginX,
        y: y - rowHeight,
        width: maxWidth,
        height: rowHeight,
        color: block.isHeaderRow ? rgb(0.92, 0.95, 0.98) : rgb(0.99, 0.99, 1),
        borderColor: rgb(0.82, 0.85, 0.9),
        borderWidth: 0.6,
      });

      for (let c = 0; c < cols; c++) {
        const cellX = marginX + c * colW;
        if (c > 0) {
          page.drawLine({
            start: { x: cellX, y },
            end: { x: cellX, y: y - rowHeight },
            thickness: 0.5,
            color: rgb(0.84, 0.87, 0.91),
          });
        }
        const lines = cellWrapped[c] ?? [];
        lines.forEach((line, idx) => {
          page.drawText(sanitizeWinAnsi(line), {
            x: cellX + 4,
            y: y - 12 - idx * 12,
            size: fontSize,
            font,
            color: block.isHeaderRow
              ? rgb(15 / 255, 76 / 255, 129 / 255)
              : rgb(0.15, 0.18, 0.22),
          });
        });
      }
      y -= rowHeight;
      continue;
    }

    let font = regular;
    let fontSize = baseBodySize;
    let lineHeight = Math.round(baseBodySize * 1.43);
    let indent = 0;
    let spaceBefore = 2;
    let spaceAfter = 6;
    let textColor = rgb(0.14, 0.16, 0.2);
    let prefix = '';

    if (block.kind === 'h1') {
      font = bold;
      fontSize = Math.round(baseBodySize * 1.6);
      lineHeight = Math.round(fontSize * 1.3);
      spaceBefore = 8;
      spaceAfter = 8;
      textColor = rgb(15 / 255, 76 / 255, 129 / 255);
    } else if (block.kind === 'h2') {
      font = bold;
      fontSize = Math.round(baseBodySize * 1.28);
      lineHeight = Math.round(fontSize * 1.33);
      spaceBefore = 6;
      spaceAfter = 6;
      textColor = rgb(0.12, 0.22, 0.36);
    } else if (block.kind === 'h3') {
      font = bold;
      fontSize = Math.round(baseBodySize * 1.1);
      lineHeight = Math.round(fontSize * 1.36);
      spaceBefore = 4;
      spaceAfter = 4;
      textColor = rgb(0.18, 0.24, 0.32);
    } else if (block.kind === 'li') {
      indent = 14;
      prefix = '- ';
      spaceAfter = 4;
    }

    const lines = wrapTextToWidth(`${prefix}${block.text}`, font, fontSize, maxWidth - indent);
    y -= spaceBefore;

    for (let i = 0; i < lines.length; i++) {
      ensureSpace(lineHeight);
      const line = lines[i] ?? '';
      if (line) {
        page.drawText(sanitizeWinAnsi(line), {
          x: marginX + indent,
          y: y - fontSize,
          size: fontSize,
          font,
          color: textColor,
        });
      }
      y -= lineHeight;
    }

    if (block.kind === 'h1') {
      page.drawLine({
        start: { x: marginX, y: y + 2 },
        end: { x: pageWidth - marginX, y: y + 2 },
        thickness: 1,
        color: rgb(229 / 255, 50 / 255, 45 / 255),
      });
    }

    y -= spaceAfter;
  }

  const totalPages = pages.length;
  if (includeHeaderFooter) {
    pages.forEach((p, idx) => {
      p.drawLine({
        start: { x: marginX, y: 36 },
        end: { x: pageWidth - marginX, y: 36 },
        thickness: 0.5,
        color: rgb(0.84, 0.86, 0.9),
      });
      p.drawText(sanitizeWinAnsi(`PT Asahimas Flat Glass Tbk | ${sourceName}`), {
        x: marginX,
        y: 22,
        size: 8.5,
        font: regular,
        color: rgb(0.45, 0.48, 0.54),
      });
      const pageLabel = `Page ${idx + 1} of ${totalPages}`;
      const labelW = regular.widthOfTextAtSize(pageLabel, 8.5);
      p.drawText(pageLabel, {
        x: pageWidth - marginX - labelW,
        y: 22,
        size: 8.5,
        font: regular,
        color: rgb(0.45, 0.48, 0.54),
      });
    });
  }

  const bytes = await pdfDoc.save();
  return { bytes, pageCount: totalPages };
}

function decodeXmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, dec: string) => String.fromCharCode(Number(dec)));
}

function extractSlideParagraphs(xmlText: string): string[] {
  const paragraphs: string[] = [];
  try {
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(xmlText, 'application/xml');
    const pElements = Array.from(xmlDoc.getElementsByTagNameNS('*', 'p'));
    const targets =
      pElements.length > 0 ? pElements : Array.from(xmlDoc.getElementsByTagName('a:p'));

    for (const pEl of targets) {
      const tByNs = Array.from(pEl.getElementsByTagNameNS('*', 't'));
      const tNodes = tByNs.length > 0 ? tByNs : Array.from(pEl.getElementsByTagName('a:t'));
      const line = tNodes
        .map((node) => node.textContent ?? '')
        .join('')
        .replace(/\s+/g, ' ')
        .trim();
      if (line) {
        paragraphs.push(line);
      }
    }
  } catch {
    // Fallback to regex parsing below
  }

  if (paragraphs.length === 0) {
    const matches = xmlText.matchAll(/<a:t[^>]*>([\s\S]*?)<\/a:t>/g);
    for (const m of matches) {
      const decoded = decodeXmlEntities(m[1] ?? '').replace(/\s+/g, ' ').trim();
      if (decoded) paragraphs.push(decoded);
    }
  }

  return paragraphs;
}

async function extractSlideMediaImages(
  zip: JSZip,
  slideIndex: number
): Promise<{ bytes: Uint8Array; ext: string }[]> {
  const relsPath = `ppt/slides/_rels/slide${slideIndex}.xml.rels`;
  const relsXml = await zip.file(relsPath)?.async('text');
  if (!relsXml) return [];

  const mediaPaths: string[] = [];
  const matches = relsXml.matchAll(/Target="([^"]*media\/[^"]+)"/gi);
  for (const m of matches) {
    const rawTarget = (m[1] ?? '').replace(/\\/g, '/');
    const normalized = rawTarget.startsWith('../')
      ? `ppt/${rawTarget.slice(3)}`
      : rawTarget.startsWith('/')
        ? rawTarget.slice(1)
        : rawTarget.startsWith('ppt/')
          ? rawTarget
          : `ppt/slides/${rawTarget}`;
    if (!mediaPaths.includes(normalized)) {
      mediaPaths.push(normalized);
    }
  }

  const results: { bytes: Uint8Array; ext: string }[] = [];
  for (const mp of mediaPaths) {
    const file = zip.file(mp);
    if (!file) continue;
    const ext = mp.split('.').pop()?.toLowerCase() ?? '';
    if (!['png', 'jpg', 'jpeg', 'webp', 'bmp', 'gif'].includes(ext)) continue;
    const bytes = await file.async('uint8array');
    results.push({ bytes, ext });
  }
  return results;
}

function groupPageItemsIntoLines(
  items: { str: string; x: number; y: number; fontSize: number }[],
  yTolerance = 5
): PdfLine[] {
  const nonEmpty = items.filter((item) => item.str.trim().length > 0);
  if (nonEmpty.length === 0) return [];

  const sortedByY = [...nonEmpty].sort((a, b) => b.y - a.y);

  const clusters: { ySum: number; count: number; anchorY: number; items: typeof nonEmpty }[] = [];
  for (const item of sortedByY) {
    const tol = Math.max(yTolerance, item.fontSize * 0.45);
    const existing = clusters.find((c) => Math.abs(c.anchorY - item.y) <= tol);
    if (existing) {
      existing.items.push(item);
      existing.ySum += item.y;
      existing.count += 1;
      existing.anchorY = existing.ySum / existing.count;
    } else {
      clusters.push({
        ySum: item.y,
        count: 1,
        anchorY: item.y,
        items: [item],
      });
    }
  }

  clusters.sort((a, b) => b.anchorY - a.anchorY);

  return clusters.map((cluster) => {
    const rowItems = [...cluster.items].sort((a, b) => a.x - b.x);
    let combined = '';
    for (let i = 0; i < rowItems.length; i++) {
      const curr = rowItems[i]!;
      const text = curr.str.trim();
      if (!text) continue;
      if (!combined) {
        combined = text;
      } else {
        const prev = rowItems[i - 1]!;
        const gap = curr.x - prev.x;
        combined += gap > Math.max(2, curr.fontSize * 0.2) ? ` ${text}` : text;
      }
    }
    const maxFontSize = Math.max(...rowItems.map((r) => r.fontSize || 11));
    const avgFontSize =
      rowItems.reduce((sum, r) => sum + (r.fontSize || 11), 0) / rowItems.length;

    return {
      y: cluster.anchorY,
      text: sanitizeXmlText(combined.replace(/\s+/g, ' ').trim()),
      maxFontSize,
      avgFontSize,
      items: rowItems,
    };
  });
}

function splitLineIntoTableCells(
  items: { str: string; x: number; y: number; fontSize: number; width?: number }[]
): string[] {
  const sorted = [...items].sort((a, b) => a.x - b.x);
  const cells: string[] = [];
  let current = '';

  for (let i = 0; i < sorted.length; i++) {
    const it = sorted[i]!;
    const txt = sanitizeXmlText(it.str.trim());
    if (!txt) continue;
    if (!current) {
      current = txt;
    } else {
      const prev = sorted[i - 1]!;
      const prevEstWidth =
        prev.width && prev.width > 0
          ? prev.width
          : prev.str.length * (prev.fontSize || 10) * 0.52;
      const prevEnd = prev.x + prevEstWidth;
      const gap = it.x - prevEnd;
      if (gap > Math.max(22, (it.fontSize || 10) * 2.0)) {
        cells.push(current);
        current = txt;
      } else {
        current += ` ${txt}`;
      }
    }
  }
  if (current) cells.push(current);
  return cells;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

async function runJpgToPdf(input: ToolExecutionInput): Promise<ToolExecutionResult> {
  const { files, options, onProgress } = input;
  if (files.length === 0) {
    throw new Error('Please upload at least one image file (JPG, PNG, WEBP, BMP).');
  }

  onProgress?.(10, 'Initializing PDF document...');
  const pdfDoc = await PDFDocument.create();
  pdfDoc.setCreator('Asahimas All in One Tools');
  pdfDoc.setProducer('Asahimas Convert Engine');

  const orientation = String(options.orientation ?? 'auto');
  const pageSize = String(options.pageSize ?? 'A4');
  const margin = Math.max(0, Number(options.margin ?? 20));

  for (let i = 0; i < files.length; i++) {
    const file = files[i]!;
    onProgress?.(
      15 + Math.round(((i + 1) / files.length) * 70),
      `Embedding image ${i + 1} of ${files.length}: ${file.name}`
    );

    const { embedded, width, height } = await embedImageInPdf(pdfDoc, file);

    let pageW = 595.28;
    let pageH = 841.89;

    if (pageSize === 'fit') {
      const maxDim = 1440;
      const scale = Math.max(width, height) > maxDim ? maxDim / Math.max(width, height) : 1;
      pageW = width * scale + margin * 2;
      pageH = height * scale + margin * 2;
    } else {
      const baseDims = pageSize === 'Letter' ? [612, 792] : [595.28, 841.89];
      const isLandscape =
        orientation === 'landscape' || (orientation === 'auto' && width > height);
      pageW = isLandscape ? baseDims[1]! : baseDims[0]!;
      pageH = isLandscape ? baseDims[0]! : baseDims[1]!;
    }

    const page = pdfDoc.addPage([pageW, pageH]);
    const availW = Math.max(20, pageW - margin * 2);
    const availH = Math.max(20, pageH - margin * 2);
    const fitScale = Math.min(availW / width, availH / height);
    const drawW = width * fitScale;
    const drawH = height * fitScale;

    page.drawImage(embedded, {
      x: (pageW - drawW) / 2,
      y: (pageH - drawH) / 2,
      width: drawW,
      height: drawH,
    });
  }

  onProgress?.(92, 'Saving PDF...');
  const pdfBytes = await pdfDoc.save();
  const blob = uint8ArrayToBlob(pdfBytes, 'application/pdf');
  const previewImages = await renderPdfBytesPreviewImages(pdfBytes, 4);
  const fileName =
    files.length === 1
      ? `${stripExtension(files[0]!.name)}.pdf`
      : 'Asahimas_Images_to_PDF.pdf';

  onProgress?.(100, 'Done');
  return {
    blob,
    fileName,
    mimeType: 'application/pdf',
    originalSizeBytes: totalFileSize(files),
    outputSizeBytes: blob.size,
    pageCount: files.length,
    previewImages,
    summaryText: `Converted ${files.length} image(s) into a ${files.length}-page PDF (${pageSize}, ${orientation}).`,
    metrics: [
      { label: 'Input Images', value: String(files.length) },
      { label: 'PDF Pages', value: String(files.length) },
      { label: 'Output Size', value: formatBytes(blob.size) },
    ],
  };
}

async function convertSingleWordFileViaNativeApi(
  file: File,
  optimizeFor: string,
  pdfa: boolean
): Promise<{ pdfBytes: Uint8Array; pageCount: number; previewImages: string[]; previewText: string }> {
  const extMatch = /\.([a-z0-9]+)$/i.exec(file.name);
  const fileExt = extMatch ? `.${extMatch[1]!.toLowerCase()}` : '.docx';
  const rawBuffer = await file.arrayBuffer();

  const query = new URLSearchParams({
    optimizeFor,
    pdfa: pdfa ? 'true' : 'false',
  });

  const response = await fetch(`/api/word-to-pdf?${query.toString()}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/octet-stream',
      'X-File-Ext': fileExt,
    },
    body: rawBuffer,
  });

  if (!response.ok) {
    let errDetail = `HTTP ${response.status}`;
    try {
      const errJson = (await response.json()) as { error?: string };
      if (errJson?.error) errDetail = errJson.error;
    } catch {
      // ignore JSON parse failure
    }
    throw new Error(errDetail);
  }

  const pdfArrayBuffer = await response.arrayBuffer();
  const pdfBytes = new Uint8Array(pdfArrayBuffer);
  const pdfFileObj = new File([uint8ArrayToBlob(pdfBytes, 'application/pdf')], `${stripExtension(file.name)}.pdf`, {
    type: 'application/pdf',
  });

  const [pageCount, previewImages, extractedPages] = await Promise.all([
    getPdfPageCount(pdfFileObj).catch(() => 1),
    renderPdfBytesPreviewImages(pdfBytes, 4, 1.2),
    extractPdfTextByPage(pdfFileObj).catch(() => []),
  ]);

  const previewText = extractedPages
    .map((p) => p.text)
    .join('\n\n')
    .trim();

  return { pdfBytes, pageCount, previewImages, previewText };
}

async function runWordToPdf(input: ToolExecutionInput): Promise<ToolExecutionResult> {
  const { files, options, onProgress } = input;
  if (!files || files.length === 0) {
    throw new Error('Please upload at least one Word (.docx or .doc) document.');
  }

  const optimizeFor = String(options.optimizeFor ?? 'print') === 'screen' ? 'screen' : 'print';
  const pdfa = Boolean(options.pdfa);

  if (files.length === 1) {
    const file = files[0]!;
    onProgress?.(20, `Converting "${file.name}" via native Microsoft Word engine...`);
    const { pdfBytes, pageCount, previewImages, previewText } =
      await convertSingleWordFileViaNativeApi(file, optimizeFor, pdfa);

    const blob = uint8ArrayToBlob(pdfBytes, 'application/pdf');
    onProgress?.(100, 'Done');
    return {
      blob,
      fileName: `${stripExtension(file.name)}.pdf`,
      mimeType: 'application/pdf',
      originalSizeBytes: file.size,
      outputSizeBytes: blob.size,
      pageCount,
      previewImages,
      previewText: previewText.slice(0, 2500) || undefined,
      summaryText: `Converted "${file.name}" to a ${pageCount}-page native vector PDF via Microsoft Word (${optimizeFor === 'screen' ? 'Minimum Size' : 'Standard Quality'}${pdfa ? ', PDF/A-1b' : ''}).`,
      metrics: [
        { label: 'Engine', value: 'Microsoft Word Native' },
        { label: 'Output PDF', value: formatBytes(blob.size) },
        { label: 'Pages', value: String(pageCount) },
      ],
    };
  }

  // Batch multiple Word files -> ZIP archive of native PDFs (matching iLovePDF)
  const zip = new JSZip();
  let totalPages = 0;
  const allPreviewImages: string[] = [];
  const usedNames = new Set<string>();

  for (let i = 0; i < files.length; i++) {
    const file = files[i]!;
    onProgress?.(
      10 + Math.round(((i + 0.5) / files.length) * 78),
      `Converting (${i + 1}/${files.length}): ${file.name}...`
    );
    const { pdfBytes, pageCount, previewImages } = await convertSingleWordFileViaNativeApi(
      file,
      optimizeFor,
      pdfa
    );
    totalPages += pageCount;
    if (allPreviewImages.length < 6 && previewImages[0]) {
      allPreviewImages.push(previewImages[0]);
    }

    let outName = `${stripExtension(file.name)}.pdf`;
    let suffix = 2;
    while (usedNames.has(outName.toLowerCase())) {
      outName = `${stripExtension(file.name)}_${suffix++}.pdf`;
    }
    usedNames.add(outName.toLowerCase());
    zip.file(outName, pdfBytes);
  }

  onProgress?.(94, 'Packaging converted PDFs into ZIP...');
  const zipBlob = await zip.generateAsync({ type: 'blob' });
  onProgress?.(100, 'Done');
  return {
    blob: zipBlob,
    fileName: 'Asahimas_Word_to_PDF.zip',
    mimeType: 'application/zip',
    originalSizeBytes: totalFileSize(files),
    outputSizeBytes: zipBlob.size,
    pageCount: totalPages,
    previewImages: allPreviewImages,
    summaryText: `Converted ${files.length} Word documents (${totalPages} total pages) into native vector PDFs packaged as ZIP.`,
    metrics: [
      { label: 'Files Converted', value: String(files.length) },
      { label: 'Total PDF Pages', value: String(totalPages) },
      { label: 'ZIP Size', value: formatBytes(zipBlob.size) },
    ],
  };
}

class NativeEndpointUnavailableError extends Error {}

async function convertSingleFileToPdfViaEndpoint(
  endpoint: string,
  file: File,
  defaultExt: string,
  queryParams?: Record<string, string>
): Promise<{ pdfBytes: Uint8Array; pageCount: number; previewImages: string[]; previewText: string }> {
  const extMatch = /\.([a-z0-9]+)$/i.exec(file.name);
  const fileExt = extMatch ? `.${extMatch[1]!.toLowerCase()}` : defaultExt;
  const rawBuffer = await file.arrayBuffer();
  const qs = queryParams ? `?${new URLSearchParams(queryParams).toString()}` : '';

  let response: Response;
  try {
    response = await fetch(`${endpoint}${qs}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/octet-stream',
        'X-File-Ext': fileExt,
      },
      body: rawBuffer,
    });
  } catch {
    throw new NativeEndpointUnavailableError(`${endpoint} unreachable`);
  }

  if ([404, 501, 502, 503, 504].includes(response.status)) {
    throw new NativeEndpointUnavailableError(`${endpoint} returned HTTP ${response.status}`);
  }

  if (!response.ok) {
    let errDetail = `HTTP ${response.status}`;
    try {
      const errJson = (await response.json()) as { error?: string };
      if (errJson?.error) errDetail = errJson.error;
    } catch {
      // ignore
    }
    throw new Error(errDetail);
  }

  const pdfBytes = new Uint8Array(await response.arrayBuffer());
  const pdfFileObj = new File([uint8ArrayToBlob(pdfBytes, 'application/pdf')], `${stripExtension(file.name)}.pdf`, {
    type: 'application/pdf',
  });

  const [pageCount, previewImages, extractedPages] = await Promise.all([
    getPdfPageCount(pdfFileObj).catch(() => 1),
    renderPdfBytesPreviewImages(pdfBytes, 4, 1.2).catch(() => []),
    extractPdfTextByPage(pdfFileObj).catch(() => []),
  ]);

  const previewText = extractedPages
    .map((p) => p.text)
    .join('\n\n')
    .trim();

  return { pdfBytes, pageCount, previewImages, previewText };
}

async function runOfficeBatchOrSingleViaNativeEndpoint(
  files: File[],
  endpoint: string,
  defaultExt: string,
  engineLabel: string,
  zipFileName: string,
  queryParams: Record<string, string>,
  onProgress?: (percent: number, statusText: string) => void
): Promise<ToolExecutionResult> {
  if (files.length === 1) {
    const file = files[0]!;
    onProgress?.(20, `Converting "${file.name}" via ${engineLabel}...`);
    const { pdfBytes, pageCount, previewImages, previewText } = await convertSingleFileToPdfViaEndpoint(
      endpoint,
      file,
      defaultExt,
      queryParams
    );
    const blob = uint8ArrayToBlob(pdfBytes, 'application/pdf');
    onProgress?.(100, 'Done');
    return {
      blob,
      fileName: `${stripExtension(file.name)}.pdf`,
      mimeType: 'application/pdf',
      originalSizeBytes: file.size,
      outputSizeBytes: blob.size,
      pageCount,
      previewImages,
      previewText: previewText.slice(0, 2500) || undefined,
      summaryText: `Converted "${file.name}" to a ${pageCount}-page native vector PDF via ${engineLabel}.`,
      metrics: [
        { label: 'Engine', value: engineLabel },
        { label: 'Output PDF', value: formatBytes(blob.size) },
        { label: 'Pages', value: String(pageCount) },
      ],
    };
  }

  const zip = new JSZip();
  let totalPages = 0;
  const allPreviewImages: string[] = [];
  const usedNames = new Set<string>();

  for (let i = 0; i < files.length; i++) {
    const file = files[i]!;
    onProgress?.(
      10 + Math.round(((i + 0.5) / files.length) * 78),
      `Converting (${i + 1}/${files.length}): ${file.name}...`
    );
    const { pdfBytes, pageCount, previewImages } = await convertSingleFileToPdfViaEndpoint(
      endpoint,
      file,
      defaultExt,
      queryParams
    );
    totalPages += pageCount;
    if (allPreviewImages.length < 6 && previewImages[0]) {
      allPreviewImages.push(previewImages[0]);
    }

    let outName = `${stripExtension(file.name)}.pdf`;
    let suffix = 2;
    while (usedNames.has(outName.toLowerCase())) {
      outName = `${stripExtension(file.name)}_${suffix++}.pdf`;
    }
    usedNames.add(outName.toLowerCase());
    zip.file(outName, pdfBytes);
  }

  onProgress?.(94, 'Packaging converted PDFs into ZIP...');
  const zipBlob = await zip.generateAsync({ type: 'blob' });
  onProgress?.(100, 'Done');
  return {
    blob: zipBlob,
    fileName: zipFileName,
    mimeType: 'application/zip',
    originalSizeBytes: totalFileSize(files),
    outputSizeBytes: zipBlob.size,
    pageCount: totalPages,
    previewImages: allPreviewImages,
    summaryText: `Converted ${files.length} files (${totalPages} total pages) into native vector PDFs via ${engineLabel}, packaged as ZIP.`,
    metrics: [
      { label: 'Files Converted', value: String(files.length) },
      { label: 'Total PDF Pages', value: String(totalPages) },
      { label: 'ZIP Size', value: formatBytes(zipBlob.size) },
    ],
  };
}

async function runPowerpointToPdf(input: ToolExecutionInput): Promise<ToolExecutionResult> {
  const { files, options, onProgress } = input;
  if (!files || files.length === 0) {
    throw new Error('Please upload at least one PowerPoint (.pptx or .ppt) presentation.');
  }
  const includeSlideNumbers = options.includeSlideNumbers !== false;

  try {
    return await runOfficeBatchOrSingleViaNativeEndpoint(
      files,
      '/api/powerpoint-to-pdf',
      '.pptx',
      'Microsoft PowerPoint Native',
      'Asahimas_PowerPoint_to_PDF.zip',
      { includeSlideNumbers: includeSlideNumbers ? 'true' : 'false' },
      onProgress
    );
  } catch (err) {
    if (!(err instanceof NativeEndpointUnavailableError)) {
      throw err;
    }
    // Offline fallback to client-side pdf-lib
  }

  const file = files[0]!;

  onProgress?.(15, `Unpacking presentation: ${file.name}`);
  const zip = await JSZip.loadAsync(await file.arrayBuffer());

  const slideEntries: { index: number; path: string }[] = [];
  zip.forEach((relativePath) => {
    const match = relativePath.match(/^ppt\/slides\/slide(\d+)\.xml$/i);
    if (match && match[1]) {
      slideEntries.push({ index: Number(match[1]), path: relativePath });
    }
  });
  slideEntries.sort((a, b) => a.index - b.index);

  if (slideEntries.length === 0) {
    throw new Error(
      'No slides found inside PPTX archive (expected ppt/slides/slide1.xml). Legacy binary .ppt is not supported.'
    );
  }

  const pdfDoc = await PDFDocument.create();
  pdfDoc.setTitle(sanitizeWinAnsi(stripExtension(file.name)));
  pdfDoc.setCreator('Asahimas All in One Tools');
  pdfDoc.setProducer('Asahimas PowerPoint to PDF Engine');

  const regular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const bold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const slideW = 842;
  const slideH = 474;
  const marginX = 52;
  const textMaxW = slideW - marginX * 2;
  let totalPdfPages = 0;
  const previewChunks: string[] = [];

  for (let i = 0; i < slideEntries.length; i++) {
    const entry = slideEntries[i]!;
    onProgress?.(
      20 + Math.round(((i + 1) / slideEntries.length) * 65),
      `Rendering slide ${i + 1} of ${slideEntries.length}...`
    );

    const xmlContent = await zip.file(entry.path)?.async('text');
    const paragraphs = xmlContent ? extractSlideParagraphs(xmlContent) : [];
    const slideImages = await extractSlideMediaImages(zip, entry.index);

    const slideTitle = paragraphs[0] ?? `Slide ${entry.index}`;
    const bodyItems = paragraphs.slice(1);
    previewChunks.push(
      `--- Slide ${entry.index} ---\n${paragraphs.join('\n')}${
        slideImages.length > 0 ? `\n[${slideImages.length} embedded slide image(s)]` : ''
      }`
    );

    const createSlidePage = (contSuffix = ''): PDFPage => {
      totalPdfPages += 1;
      const p = pdfDoc.addPage([slideW, slideH]);

      p.drawRectangle({ x: 0, y: 0, width: slideW, height: slideH, color: rgb(0.985, 0.99, 1) });
      p.drawRectangle({
        x: 0,
        y: slideH - 64,
        width: slideW,
        height: 64,
        color: rgb(15 / 255, 76 / 255, 129 / 255),
      });
      p.drawRectangle({
        x: 0,
        y: slideH - 68,
        width: slideW,
        height: 4,
        color: rgb(229 / 255, 50 / 255, 45 / 255),
      });

      const titleLines = wrapTextToWidth(`${slideTitle}${contSuffix}`, bold, 20, textMaxW);
      p.drawText(sanitizeWinAnsi(titleLines[0] ?? `Slide ${entry.index}`), {
        x: marginX,
        y: slideH - 41,
        size: 20,
        font: bold,
        color: rgb(1, 1, 1),
      });

      p.drawLine({
        start: { x: marginX, y: 36 },
        end: { x: slideW - marginX, y: 36 },
        thickness: 0.75,
        color: rgb(0.84, 0.87, 0.91),
      });
      p.drawText(sanitizeWinAnsi(`PT Asahimas Flat Glass Tbk | ${file.name}`), {
        x: marginX,
        y: 18,
        size: 9,
        font: regular,
        color: rgb(0.42, 0.46, 0.52),
      });
      if (includeSlideNumbers) {
        const badge = `Slide ${i + 1} / ${slideEntries.length}`;
        const badgeW = bold.widthOfTextAtSize(badge, 9.5);
        p.drawText(badge, {
          x: slideW - marginX - badgeW,
          y: 18,
          size: 9.5,
          font: bold,
          color: rgb(15 / 255, 76 / 255, 129 / 255),
        });
      }

      return p;
    };

    // Embed slide visual media when present
    if (slideImages.length > 0 && paragraphs.length === 0) {
      // Visual-only slide (e.g., from PDF to PowerPoint): draw full slide image cleanly
      totalPdfPages += 1;
      const p = pdfDoc.addPage([slideW, slideH]);
      const media = slideImages[0]!;
      const mime = media.ext === 'png' ? 'image/png' : 'image/jpeg';
      const dataUrl = `data:${mime};base64,${btoa(
        Array.from(media.bytes, (b) => String.fromCharCode(b)).join('')
      )}`;
      const embedded = await embedDataUrlInPdf(pdfDoc, dataUrl);
      if (embedded) {
        const scale = Math.min(slideW / embedded.width, slideH / embedded.height);
        const w = embedded.width * scale;
        const h = embedded.height * scale;
        p.drawImage(embedded, {
          x: (slideW - w) / 2,
          y: (slideH - h) / 2,
          width: w,
          height: h,
        });
      }
      continue;
    }

    let page = createSlidePage();
    let y = slideH - 102;
    const hasSideImage = slideImages.length > 0;
    const bodyMaxW = hasSideImage ? textMaxW * 0.54 : textMaxW - 22;

    if (hasSideImage) {
      const media = slideImages[0]!;
      const mime = media.ext === 'png' ? 'image/png' : 'image/jpeg';
      let binary = '';
      for (let k = 0; k < media.bytes.length; k++) {
        binary += String.fromCharCode(media.bytes[k]!);
      }
      const embedded = await embedDataUrlInPdf(pdfDoc, `data:${mime};base64,${btoa(binary)}`);
      if (embedded) {
        const imgBoxW = textMaxW * 0.4;
        const imgBoxH = slideH - 140;
        const scale = Math.min(imgBoxW / embedded.width, imgBoxH / embedded.height);
        const w = embedded.width * scale;
        const h = embedded.height * scale;
        page.drawImage(embedded, {
          x: slideW - marginX - w,
          y: 54 + (imgBoxH - h) / 2,
          width: w,
          height: h,
        });
      }
    }

    if (bodyItems.length === 0 && !hasSideImage) {
      page.drawText('(Slide title only)', {
        x: marginX,
        y: slideH / 2,
        size: 13,
        font: regular,
        color: rgb(0.55, 0.58, 0.63),
      });
      continue;
    }

    for (const item of bodyItems) {
      const wrapped = wrapTextToWidth(item, regular, 14, bodyMaxW);
      for (let lineIdx = 0; lineIdx < wrapped.length; lineIdx++) {
        if (y < 58) {
          page = createSlidePage(' (cont.)');
          y = slideH - 102;
        }
        if (lineIdx === 0) {
          page.drawCircle({
            x: marginX + 6,
            y: y + 4,
            size: 3,
            color: rgb(229 / 255, 50 / 255, 45 / 255),
          });
        }
        page.drawText(sanitizeWinAnsi(wrapped[lineIdx] ?? ''), {
          x: marginX + 20,
          y,
          size: 14,
          font: regular,
          color: rgb(0.14, 0.17, 0.22),
        });
        y -= 21;
      }
      y -= 6;
    }
  }

  onProgress?.(92, 'Finalizing 16:9 PDF...');
  const pdfBytes = await pdfDoc.save();
  const blob = uint8ArrayToBlob(pdfBytes, 'application/pdf');
  const previewImages = await renderPdfBytesPreviewImages(pdfBytes, 6);

  onProgress?.(100, 'Done');
  return {
    blob,
    fileName: `${stripExtension(file.name)}.pdf`,
    mimeType: 'application/pdf',
    originalSizeBytes: file.size,
    outputSizeBytes: blob.size,
    pageCount: totalPdfPages,
    previewImages,
    previewText: previewChunks.join('\n\n').slice(0, 2500),
    summaryText: `Converted ${slideEntries.length} PowerPoint slide(s) into a ${totalPdfPages}-page 16:9 widescreen PDF.`,
    metrics: [
      { label: 'Slides Converted', value: String(slideEntries.length) },
      { label: 'PDF Pages', value: String(totalPdfPages) },
      { label: 'Output Size', value: formatBytes(blob.size) },
    ],
  };
}

async function runExcelToPdf(input: ToolExecutionInput): Promise<ToolExecutionResult> {
  const { files, options, onProgress } = input;
  if (!files || files.length === 0) {
    throw new Error('Please upload at least one Excel (.xlsx, .xls) or CSV file.');
  }

  const orientation = options.orientation === 'portrait' ? 'portrait' : 'landscape';
  const fitToPage = options.fitToPage !== false;

  try {
    return await runOfficeBatchOrSingleViaNativeEndpoint(
      files,
      '/api/excel-to-pdf',
      '.xlsx',
      'Microsoft Excel Native',
      'Asahimas_Excel_to_PDF.zip',
      { orientation, fitToPage: fitToPage ? 'true' : 'false' },
      onProgress
    );
  } catch (err) {
    if (!(err instanceof NativeEndpointUnavailableError)) {
      throw err;
    }
    // Offline fallback to client-side jsPDF
  }

  const file = files[0]!;

  onProgress?.(15, `Parsing spreadsheet: ${file.name}`);
  const buffer = await file.arrayBuffer();
  const wb = XLSX.read(buffer, { type: 'array' });

  if (wb.SheetNames.length === 0) {
    throw new Error('Spreadsheet contains no worksheets.');
  }

  const format = options.pageSize === 'Letter' ? 'letter' : 'a4';
  const doc = new jsPDF({ orientation, unit: 'pt', format });

  let totalRows = 0;
  const previewRows: string[] = [];

  for (let s = 0; s < wb.SheetNames.length; s++) {
    const sheetName = wb.SheetNames[s]!;
    const sheet = wb.Sheets[sheetName];
    if (!sheet) continue;

    onProgress?.(
      20 + Math.round(((s + 1) / wb.SheetNames.length) * 65),
      `Rendering worksheet: ${sheetName}`
    );

    if (s > 0) doc.addPage();

    const rawRows = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1, defval: '' });
    let lastNonEmpty = rawRows.length - 1;
    while (
      lastNonEmpty >= 0 &&
      (rawRows[lastNonEmpty] ?? []).every((cell) => String(cell ?? '').trim() === '')
    ) {
      lastNonEmpty--;
    }
    const cleanRows = rawRows.slice(0, lastNonEmpty + 1);
    const maxCols = Math.max(1, ...cleanRows.map((r) => r.length));

    const normalizedRows = cleanRows.map((row) => {
      const padded: string[] = [];
      for (let c = 0; c < maxCols; c++) {
        padded.push(sanitizeWinAnsi(String(row[c] ?? '')));
      }
      return padded;
    });

    totalRows += normalizedRows.length;
    previewRows.push(
      `[Sheet: ${sheetName}]\n` +
        normalizedRows
          .slice(0, 12)
          .map((r) => r.join(' | '))
          .join('\n')
    );

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(15, 76, 129);
    doc.text(
      sanitizeWinAnsi(`PT Asahimas Flat Glass Tbk — ${file.name} (${sheetName})`),
      36,
      34
    );

    if (normalizedRows.length === 0) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(100, 110, 125);
      doc.text('(Empty worksheet)', 36, 58);
      continue;
    }

    const head = normalizedRows.length > 1 ? [normalizedRows[0]!] : undefined;
    const body = normalizedRows.length > 1 ? normalizedRows.slice(1) : normalizedRows;

    autoTable(doc, {
      startY: 48,
      head,
      body,
      theme: 'grid',
      tableWidth: options.fitToPage === false ? 'wrap' : 'auto',
      margin: { left: 36, right: 36, top: 48, bottom: 36 },
      styles: {
        font: 'helvetica',
        fontSize: maxCols > 8 ? 7 : 8.5,
        cellPadding: 4,
        overflow: 'linebreak',
        textColor: [30, 41, 59],
      },
      headStyles: {
        fillColor: [15, 76, 129],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
      },
      alternateRowStyles: {
        fillColor: [244, 247, 251],
      },
    });
  }

  onProgress?.(92, 'Exporting PDF table...');
  const arrayBuf = doc.output('arraybuffer');
  const blob = new Blob([arrayBuf], { type: 'application/pdf' });
  const pageCount = doc.getNumberOfPages();
  const previewImages = await renderPdfBytesPreviewImages(arrayBuf, 4);

  onProgress?.(100, 'Done');
  return {
    blob,
    fileName: `${stripExtension(file.name)}.pdf`,
    mimeType: 'application/pdf',
    originalSizeBytes: file.size,
    outputSizeBytes: blob.size,
    pageCount,
    previewImages,
    previewText: previewRows.join('\n\n').slice(0, 2500),
    summaryText: `Converted ${wb.SheetNames.length} worksheet(s) (${totalRows} rows) into a ${pageCount}-page ${orientation} PDF.`,
    metrics: [
      { label: 'Worksheets', value: String(wb.SheetNames.length) },
      { label: 'Total Rows', value: String(totalRows) },
      { label: 'PDF Pages', value: String(pageCount) },
    ],
  };
}

async function runHtmlToPdf(input: ToolExecutionInput): Promise<ToolExecutionResult> {
  const { files, options, onProgress } = input;
  const file = files[0];
  let htmlContent = String(options.htmlContent ?? '').trim();
  let sourceName = 'inline-document.html';
  let originalSize = new Blob([htmlContent]).size;

  if (file) {
    sourceName = file.name;
    originalSize = file.size;
    const fileText = await file.text();
    if (fileText.trim()) {
      htmlContent = fileText;
    }
  }

  if (!htmlContent) {
    throw new Error('Please upload an HTML file or paste HTML content in the options panel.');
  }

  const pageSize = String(options.pageSize ?? 'A4');

  // Try headless Chrome/Edge native HTML rendering first
  try {
    onProgress?.(30, 'Rendering HTML with CSS via headless Chrome/Edge...');
    const response = await fetch(`/api/html-to-pdf?pageSize=${encodeURIComponent(pageSize)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'text/html; charset=utf-8' },
      body: htmlContent,
    });

    if (response.ok) {
      const pdfBytes = new Uint8Array(await response.arrayBuffer());
      const outName = file ? `${stripExtension(file.name)}.pdf` : 'Asahimas_HTML_Document.pdf';
      const pdfFileObj = new File([uint8ArrayToBlob(pdfBytes, 'application/pdf')], outName, {
        type: 'application/pdf',
      });
      const [pageCount, previewImages, extractedPages] = await Promise.all([
        getPdfPageCount(pdfFileObj).catch(() => 1),
        renderPdfBytesPreviewImages(pdfBytes, 4, 1.2).catch(() => []),
        extractPdfTextByPage(pdfFileObj).catch(() => []),
      ]);
      const blob = uint8ArrayToBlob(pdfBytes, 'application/pdf');
      const previewText = extractedPages
        .map((p) => p.text)
        .join('\n\n')
        .trim()
        .slice(0, 2000);

      onProgress?.(100, 'Done');
      return {
        blob,
        fileName: outName,
        mimeType: 'application/pdf',
        originalSizeBytes: originalSize,
        outputSizeBytes: blob.size,
        pageCount,
        previewImages,
        previewText: previewText || undefined,
        summaryText: `Rendered HTML document into a ${pageCount}-page vector PDF via Headless Chrome/Edge (${pageSize}).`,
        metrics: [
          { label: 'Engine', value: 'Headless Chrome/Edge' },
          { label: 'PDF Pages', value: String(pageCount) },
          { label: 'Output Size', value: formatBytes(blob.size) },
        ],
      };
    }

    if (![404, 501, 502, 503, 504].includes(response.status)) {
      let errDetail = `HTTP ${response.status}`;
      try {
        const errJson = (await response.json()) as { error?: string };
        if (errJson?.error) errDetail = errJson.error;
      } catch {
        // ignore
      }
      throw new Error(errDetail);
    }
  } catch (err) {
    if (err instanceof Error && !err.message.includes('fetch') && !err.message.includes('NetworkError')) {
      throw err;
    }
    // Offline fallback to client-side renderStructuredBlocksToPdf
  }

  onProgress?.(30, 'Parsing HTML DOM structure...');
  let blocks = parseHtmlToBlocks(htmlContent);
  if (blocks.length === 0) {
    const plain = htmlContent.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    blocks = [{ kind: 'p', text: plain || '(Empty HTML document)' }];
  }

  onProgress?.(70, 'Rendering styled PDF...');
  const { bytes, pageCount } = await renderStructuredBlocksToPdf(
    blocks,
    'PT Asahimas Flat Glass Tbk — HTML to PDF',
    sourceName,
    { pageSize }
  );
  const blob = uint8ArrayToBlob(bytes, 'application/pdf');
  const previewImages = await renderPdfBytesPreviewImages(bytes, 4);

  onProgress?.(100, 'Done');
  return {
    blob,
    fileName: file ? `${stripExtension(file.name)}.pdf` : 'Asahimas_HTML_Document.pdf',
    mimeType: 'application/pdf',
    originalSizeBytes: originalSize,
    outputSizeBytes: blob.size,
    pageCount,
    previewImages,
    previewText: blocks
      .map((b) => b.text)
      .join('\n')
      .slice(0, 2000),
    summaryText: `Rendered ${blocks.length} HTML elements into a ${pageCount}-page formatted PDF.`,
    metrics: [
      { label: 'DOM Blocks', value: String(blocks.length) },
      { label: 'PDF Pages', value: String(pageCount) },
      { label: 'Output Size', value: formatBytes(blob.size) },
    ],
  };
}

async function runPdfToJpg(input: ToolExecutionInput): Promise<ToolExecutionResult> {
  const { files, options, onProgress } = input;
  const file = files[0];
  if (!file) {
    throw new Error('Please upload a PDF file.');
  }

  const qualityMode = String(options.qualityMode ?? 'normal');
  const scale = qualityMode === 'high' ? 2.5 : 1.5;
  const dpi = qualityMode === 'high' ? 250 : 160;
  const targetFormat: 'image/jpeg' | 'image/png' =
    options.format === 'png' || options.imageFormat === 'png' ? 'image/png' : 'image/jpeg';
  const ext = targetFormat === 'image/png' ? 'png' : 'jpg';
  const jpegQuality = qualityMode === 'high' ? 0.94 : 0.86;
  const base = stripExtension(file.name);

  // Primary path: Native MuPDF C++ high-DPI renderer (exact fonts, gradients, transparency)
  try {
    onProgress?.(25, `Rendering "${file.name}" at ${dpi} DPI via native MuPDF C++ engine...`);
    const rawBuffer = await file.arrayBuffer();
    const response = await fetch(`/api/pdf-to-jpg?dpi=${dpi}&format=${ext}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/octet-stream',
        'X-File-Ext': '.pdf',
      },
      body: rawBuffer,
    });
    if (response.ok) {
      const outBuf = await response.arrayBuffer();
      const outBytes = new Uint8Array(outBuf);
      const isZip = response.headers.get('X-Output-Is-Zip') === 'true';
      const pageCount = await getPdfPageCount(file).catch(() => (isZip ? 2 : 1));
      const previewImages = await renderPdfBytesPreviewImages(new Uint8Array(rawBuffer), 4, 1.1).catch(() => []);
      onProgress?.(100, 'Done');
      if (!isZip) {
        const blob = uint8ArrayToBlob(outBytes, targetFormat);
        return {
          blob,
          fileName: `${base}_page_1.${ext}`,
          mimeType: targetFormat,
          originalSizeBytes: file.size,
          outputSizeBytes: blob.size,
          pageCount: 1,
          previewImages,
          summaryText: `Exported 1 PDF page as crisp ${ext.toUpperCase()} (${dpi} DPI via native MuPDF C++ renderer).`,
          metrics: [
            { label: 'Engine', value: 'MuPDF Native C++' },
            { label: 'DPI', value: String(dpi) },
            { label: 'Output Size', value: formatBytes(blob.size) },
          ],
        };
      }
      const zipBlob = uint8ArrayToBlob(outBytes, 'application/zip');
      return {
        blob: zipBlob,
        fileName: `${base}_images.zip`,
        mimeType: 'application/zip',
        originalSizeBytes: file.size,
        outputSizeBytes: zipBlob.size,
        pageCount,
        previewImages,
        summaryText: `Converted ${pageCount} PDF pages into crisp ${dpi} DPI ${ext.toUpperCase()} images via native MuPDF C++ renderer.`,
        metrics: [
          { label: 'Engine', value: 'MuPDF Native C++' },
          { label: 'Pages Exported', value: String(pageCount) },
          { label: 'ZIP Size', value: formatBytes(zipBlob.size) },
        ],
      };
    }
  } catch {
    // Offline fallback to client-side pdfjs-dist canvas
  }

  onProgress?.(15, 'Rendering PDF pages to high-resolution images...');
  const rendered = await renderAllPdfPages(file, undefined, scale, targetFormat, jpegQuality);
  if (rendered.length === 0) {
    throw new Error('Could not render any pages from the uploaded PDF.');
  }

  const outputDataUrls: string[] = [];
  for (let i = 0; i < rendered.length; i++) {
    const page = rendered[i]!;
    onProgress?.(
      25 + Math.round(((i + 1) / rendered.length) * 55),
      `Encoding page ${page.pageNumber} of ${rendered.length} (${ext.toUpperCase()})...`
    );
    const expectedPrefix = `data:${targetFormat}`;
    const url = page.dataUrl.startsWith(expectedPrefix)
      ? page.dataUrl
      : await reencodeDataUrl(page.dataUrl, targetFormat, jpegQuality);
    outputDataUrls.push(url);
  }

  if (outputDataUrls.length === 1) {
    const bytes = dataUrlToUint8Array(outputDataUrls[0]!);
    const blob = uint8ArrayToBlob(bytes, targetFormat);
    onProgress?.(100, 'Done');
    return {
      blob,
      fileName: `${base}_page_1.${ext}`,
      mimeType: targetFormat,
      originalSizeBytes: file.size,
      outputSizeBytes: blob.size,
      pageCount: 1,
      previewImages: outputDataUrls,
      summaryText: `Exported 1 PDF page as ${ext.toUpperCase()} (${rendered[0]?.width ?? 0}x${rendered[0]?.height ?? 0}px).`,
      metrics: [
        { label: 'Pages Exported', value: '1' },
        { label: 'Resolution', value: `${rendered[0]?.width ?? 0}x${rendered[0]?.height ?? 0}px` },
        { label: 'Output Size', value: formatBytes(blob.size) },
      ],
    };
  }

  onProgress?.(88, 'Bundling page images into ZIP archive...');
  const zip = new JSZip();
  outputDataUrls.forEach((url, idx) => {
    const padded = String(idx + 1).padStart(3, '0');
    zip.file(`${base}_page_${padded}.${ext}`, dataUrlToUint8Array(url));
  });
  const zipBlob = await zip.generateAsync({ type: 'blob' });

  onProgress?.(100, 'Done');
  return {
    blob: zipBlob,
    fileName: `${base}_images.zip`,
    mimeType: 'application/zip',
    originalSizeBytes: file.size,
    outputSizeBytes: zipBlob.size,
    pageCount: outputDataUrls.length,
    previewImages: outputDataUrls,
    summaryText: `Converted ${outputDataUrls.length} PDF pages into ${ext.toUpperCase()} images packaged in a ZIP archive.`,
    metrics: [
      { label: 'Pages Exported', value: String(outputDataUrls.length) },
      { label: 'Quality Mode', value: qualityMode === 'high' ? 'High (2.5x)' : 'Standard (1.5x)' },
      { label: 'ZIP Size', value: formatBytes(zipBlob.size) },
    ],
  };
}

function buildWordTableFromRows(rows: string[][]): Table {
  const colCount = Math.max(1, ...rows.map((r) => r.length));
  const colPct = Math.floor(100 / colCount);

  const tableRows = rows.map((cells, rIdx) => {
    const padded = [...cells];
    while (padded.length < colCount) padded.push('');
    const isHeader = rIdx === 0;

    return new TableRow({
      children: padded.map((cellText) => {
        const cleanCell = sanitizeXmlText(cellText);
        return new TableCell({
          width: { size: colPct, type: WidthType.PERCENTAGE },
          shading: isHeader
            ? { type: ShadingType.CLEAR, color: 'auto', fill: '0F4C81' }
            : rIdx % 2 === 1
              ? { type: ShadingType.CLEAR, color: 'auto', fill: 'F4F7FB' }
              : undefined,
          margins: { top: 80, bottom: 80, left: 110, right: 110 },
          borders: {
            top: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' },
            bottom: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' },
            left: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' },
            right: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' },
          },
          children: [
            new Paragraph({
              children: [
                new TextRun({
                  text: cleanCell,
                  bold: isHeader,
                  color: isHeader ? 'FFFFFF' : '1E293B',
                  size: 20,
                }),
              ],
            }),
          ],
        });
      }),
    });
  });

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: tableRows,
  });
}

async function runPdfToWord(input: ToolExecutionInput): Promise<ToolExecutionResult> {
  const { files, options, onProgress } = input;
  const file = files[0];
  if (!file) {
    throw new Error('Please upload a PDF file.');
  }

  // Try native Microsoft Word PDF Reflow first (editable DOCX preserving layout, tables & embedded images)
  try {
    onProgress?.(25, `Converting "${file.name}" via native Microsoft Word PDF Reflow...`);
    const rawBuffer = await file.arrayBuffer();
    const response = await fetch('/api/pdf-to-word', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/octet-stream',
        'X-File-Ext': '.pdf',
      },
      body: rawBuffer,
    });

    if (response.ok) {
      const docxBytes = new Uint8Array(await response.arrayBuffer());
      const docxMime = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
      const blob = uint8ArrayToBlob(docxBytes, docxMime);
      const [pageCount, previewImages, extractedPages] = await Promise.all([
        getPdfPageCount(file).catch(() => 1),
        renderPdfBytesPreviewImages(new Uint8Array(rawBuffer), 4, 1.2).catch(() => []),
        extractPdfTextByPage(file).catch(() => []),
      ]);
      const previewText = extractedPages
        .map((p) => p.text)
        .join('\n\n')
        .trim()
        .slice(0, 2000);

      onProgress?.(100, 'Done');
      return {
        blob,
        fileName: `${stripExtension(file.name)}.docx`,
        mimeType: docxMime,
        originalSizeBytes: file.size,
        outputSizeBytes: blob.size,
        pageCount,
        previewImages,
        previewText: previewText || undefined,
        summaryText: `Converted "${file.name}" (${pageCount} pages) into an editable Word (.docx) document via Microsoft Word Native PDF Reflow.`,
        metrics: [
          { label: 'Engine', value: 'Microsoft Word PDF Reflow' },
          { label: 'Output DOCX', value: formatBytes(blob.size) },
          { label: 'Source Pages', value: String(pageCount) },
        ],
      };
    }

    if (![404, 501, 502, 503, 504].includes(response.status)) {
      let errDetail = `HTTP ${response.status}`;
      try {
        const errJson = (await response.json()) as { error?: string };
        if (errJson?.error) errDetail = errJson.error;
      } catch {
        // ignore
      }
      throw new Error(errDetail);
    }
  } catch (err) {
    if (err instanceof Error && !err.message.includes('fetch') && !err.message.includes('NetworkError')) {
      throw err;
    }
    // Offline fallback to client-side docx builder
  }

  const preserveHeadings = options.preserveHeadings !== false;
  const insertPageBreaks = options.pageBreaks !== false;
  const conversionMode = String(options.conversionMode ?? 'hybrid'); // 'hybrid' | 'editable' | 'visual'
  const ocrLanguage = String(options.ocrLanguage ?? 'en');

  onProgress?.(10, 'Rendering high-resolution PDF pages for Word fidelity...');
  const renderedPages = await renderAllPdfPages(file, undefined, 1.6, 'image/png', 0.94);
  if (renderedPages.length === 0) {
    throw new Error('No pages could be read from the uploaded PDF.');
  }

  let pages = [] as Awaited<ReturnType<typeof extractPdfTextWithOcrFallback>>['pages'];
  let ocrUsedPages: number[] = [];

  if (conversionMode !== 'visual') {
    onProgress?.(30, 'Extracting text, tables, forms & running auto-OCR if scanned...');
    const extracted = await extractPdfTextWithOcrFallback(file, {
      language: ocrLanguage,
      onPageProgress: (cur, tot, msg) => {
        onProgress?.(30 + Math.round((cur / Math.max(1, tot)) * 30), msg);
      },
    });
    pages = extracted.pages;
    ocrUsedPages = extracted.ocrUsedPages;
  } else {
    pages = renderedPages.map((rp) => ({
      pageNumber: rp.pageNumber,
      text: '',
      items: [],
      widthPt: rp.widthPt,
      heightPt: rp.heightPt,
    }));
  }

  const allItems = pages.flatMap((p) => p.items);
  const avgFontSize =
    allItems.length > 0
      ? allItems.reduce((sum, it) => sum + (it.fontSize || 11), 0) / allItems.length
      : 11;

  const docChildren: (Paragraph | Table)[] = [];
  const previewLines: string[] = [];
  let tableCount = 0;
  let paragraphCount = 0;
  let embeddedVisualCount = 0;

  onProgress?.(72, 'Building editable Word paragraphs, tables & page visuals...');

  pages.forEach((page, pageIdx) => {
    const rendered = renderedPages.find((rp) => rp.pageNumber === page.pageNumber);
    const lines = groupPageItemsIntoLines(page.items, 4.5);
    const hasRichText = page.text.replace(/\s+/g, '').length >= 20;

    // 1. Visual Snapshot mode or Fallback for non-text pages
    if (conversionMode === 'visual' || (!hasRichText && rendered)) {
      if (rendered) {
        const pngBytes = dataUrlToUint8Array(rendered.dataUrl);
        const maxDispW = 590;
        const maxDispH = 820;
        const scale = Math.min(maxDispW / rendered.width, maxDispH / rendered.height);
        const dispW = Math.max(120, Math.round(rendered.width * scale));
        const dispH = Math.max(120, Math.round(rendered.height * scale));

        docChildren.push(
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new ImageRun({
                data: pngBytes,
                transformation: { width: dispW, height: dispH },
              }),
            ],
            spacing: { after: 120 },
          })
        );
        embeddedVisualCount++;
        if (hasRichText) {
          previewLines.push(page.text.trim());
        } else {
          previewLines.push(`[Page ${page.pageNumber}: Embedded full-page visual snapshot]`);
        }
      }
    }

    // 2. Editable structured text, headings, bullets, and Word tables
    if (conversionMode !== 'visual') {
      if (lines.length === 0 && page.text.trim()) {
        const cleanTxt = sanitizeXmlText(page.text.trim());
        docChildren.push(
          new Paragraph({
            children: [new TextRun({ text: cleanTxt, size: 22 })],
            spacing: { after: 140 },
          })
        );
        paragraphCount++;
        previewLines.push(cleanTxt);
      } else if (lines.length > 0) {
        let i = 0;
        while (i < lines.length) {
          const line = lines[i]!;
          if (!line.text) {
            i++;
            continue;
          }

          // Detect consecutive multi-column aligned rows to reconstruct native Word Table
          const cellsCurr = splitLineIntoTableCells(line.items);
          if (
            cellsCurr.length >= 2 &&
            i + 1 < lines.length &&
            splitLineIntoTableCells(lines[i + 1]!.items).length >= 2
          ) {
            const tableRows: string[][] = [cellsCurr];
            previewLines.push(cellsCurr.join(' | '));
            let j = i + 1;
            while (j < lines.length) {
              const nextCells = splitLineIntoTableCells(lines[j]!.items);
              if (nextCells.length >= 2) {
                tableRows.push(nextCells);
                previewLines.push(nextCells.join(' | '));
                j++;
              } else {
                break;
              }
            }
            docChildren.push(buildWordTableFromRows(tableRows));
            docChildren.push(new Paragraph({ text: '', spacing: { after: 100 } }));
            tableCount++;
            i = j;
            continue;
          }

          const cleanText = sanitizeXmlText(line.text);
          previewLines.push(cleanText);

          if (
            preserveHeadings &&
            line.maxFontSize >= avgFontSize * 1.32 &&
            line.maxFontSize > avgFontSize + 2 &&
            cleanText.length < 140
          ) {
            docChildren.push(
              new Paragraph({
                children: [new TextRun({ text: cleanText, bold: true, size: 30, color: '0F4C81' })],
                heading: HeadingLevel.HEADING_1,
                spacing: { before: 180, after: 100 },
              })
            );
            paragraphCount++;
          } else if (
            preserveHeadings &&
            line.maxFontSize >= avgFontSize * 1.15 &&
            line.maxFontSize > avgFontSize + 1.2 &&
            cleanText.length < 160
          ) {
            docChildren.push(
              new Paragraph({
                children: [new TextRun({ text: cleanText, bold: true, size: 26, color: '1E3A5F' })],
                heading: HeadingLevel.HEADING_2,
                spacing: { before: 140, after: 80 },
              })
            );
            paragraphCount++;
          } else if (/^([•●▪◦\-*]|\d+[.)])\s+/.test(cleanText)) {
            const cleaned = cleanText.replace(/^[•●▪◦\-*]\s+/, '');
            docChildren.push(
              new Paragraph({
                children: [new TextRun({ text: cleaned, size: 22 })],
                bullet: /^([•●▪◦\-*])\s+/.test(cleanText) ? { level: 0 } : undefined,
                spacing: { after: 80 },
              })
            );
            paragraphCount++;
          } else {
            docChildren.push(
              new Paragraph({
                children: [new TextRun({ text: cleanText, size: 22 })],
                spacing: { after: 110 },
              })
            );
            paragraphCount++;
          }

          i++;
        }
      }

      // In Hybrid mode, also attach a clean visual reference of the page below editable text
      if (conversionMode === 'hybrid' && hasRichText && rendered) {
        const pngBytes = dataUrlToUint8Array(rendered.dataUrl);
        const maxDispW = 540;
        const maxDispH = 720;
        const scale = Math.min(maxDispW / rendered.width, maxDispH / rendered.height);
        const dispW = Math.max(120, Math.round(rendered.width * scale));
        const dispH = Math.max(120, Math.round(rendered.height * scale));

        docChildren.push(
          new Paragraph({
            children: [
              new TextRun({
                text: `Page ${page.pageNumber} — Original Layout Snapshot`,
                italics: true,
                size: 18,
                color: '64748B',
              }),
            ],
            spacing: { before: 160, after: 60 },
          })
        );
        docChildren.push(
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new ImageRun({
                data: pngBytes,
                transformation: { width: dispW, height: dispH },
              }),
            ],
            spacing: { after: 120 },
          })
        );
        embeddedVisualCount++;
      }
    }

    if (insertPageBreaks && pageIdx < pages.length - 1) {
      docChildren.push(new Paragraph({ children: [new PageBreak()] }));
    }
  });

  if (docChildren.length === 0) {
    docChildren.push(
      new Paragraph({
        children: [new TextRun({ text: `Converted document: ${file.name}`, size: 22 })],
      })
    );
  }

  onProgress?.(90, 'Packing Word (.docx) document archive...');
  const doc = new Document({
    creator: 'Asahimas All in One Tools',
    title: sanitizeXmlText(stripExtension(file.name)),
    description: 'Converted from PDF by Asahimas PDF to Word Engine',
    sections: [{ children: docChildren }],
  });

  const rawDocxBlob = await Packer.toBlob(doc);
  const docxBytes = new Uint8Array(await rawDocxBlob.arrayBuffer());
  const docxMime = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  const blob = uint8ArrayToBlob(docxBytes, docxMime);

  onProgress?.(100, 'Done');
  return {
    blob,
    fileName: `${stripExtension(file.name)}.docx`,
    mimeType: docxMime,
    originalSizeBytes: file.size,
    outputSizeBytes: blob.size,
    pageCount: pages.length,
    previewImages: renderedPages.slice(0, 6).map((p) => p.dataUrl),
    previewText: previewLines.join('\n').slice(0, 3500),
    summaryText: `Converted ${pages.length}-page PDF into Microsoft Word (.docx) [${conversionMode} mode: ${paragraphCount} paragraphs, ${tableCount} tables, ${embeddedVisualCount} page visuals${ocrUsedPages.length > 0 ? `, OCR applied on ${ocrUsedPages.length} scanned page(s)` : ''}].`,
    metrics: [
      { label: 'Source Pages', value: String(pages.length) },
      { label: 'Tables & Blocks', value: `${tableCount} tbl / ${paragraphCount} para` },
      { label: 'DOCX Size', value: formatBytes(blob.size) },
    ],
  };
}

async function runPdfToPowerpoint(input: ToolExecutionInput): Promise<ToolExecutionResult> {
  const { files, options, onProgress } = input;
  const file = files[0];
  if (!file) {
    throw new Error('Please upload a PDF file.');
  }
  const extractNotes = options.extractNotes !== false;

  // Primary path: Native PyMuPDF + python-pptx editable slides (text boxes + movable images, compact size)
  try {
    onProgress?.(25, `Converting "${file.name}" to editable PowerPoint (.pptx) via native engine...`);
    const rawBuffer = await file.arrayBuffer();
    const response = await fetch('/api/pdf-to-powerpoint', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/octet-stream',
        'X-File-Ext': '.pdf',
      },
      body: rawBuffer,
    });
    if (response.ok) {
      const pptxBytes = new Uint8Array(await response.arrayBuffer());
      const pptxMime = 'application/vnd.openxmlformats-officedocument.presentationml.presentation';
      const blob = uint8ArrayToBlob(pptxBytes, pptxMime);
      const [pageCount, previewImages] = await Promise.all([
        getPdfPageCount(file).catch(() => 1),
        renderPdfBytesPreviewImages(new Uint8Array(rawBuffer), 4, 1.1).catch(() => []),
      ]);
      onProgress?.(100, 'Done');
      return {
        blob,
        fileName: `${stripExtension(file.name)}.pptx`,
        mimeType: pptxMime,
        originalSizeBytes: file.size,
        outputSizeBytes: blob.size,
        pageCount,
        previewImages,
        summaryText: `Converted "${file.name}" (${pageCount} slide(s)) into an editable PowerPoint (.pptx) deck with native text boxes and movable images.`,
        metrics: [
          { label: 'Engine', value: 'PyMuPDF + python-pptx' },
          { label: 'Slides Created', value: String(pageCount) },
          { label: 'PPTX Size', value: formatBytes(blob.size) },
        ],
      };
    }
  } catch {
    // Offline fallback to client-side PptxGenJS
  }

  onProgress?.(15, 'Rendering PDF pages for slide decks...');
  const renderedPages = await renderAllPdfPages(file, undefined, 1.8, 'image/jpeg', 0.9);
  onProgress?.(45, 'Extracting text & running auto-OCR for speaker notes...');
  const { pages: textPages } = await extractPdfTextWithOcrFallback(file, {
    onPageProgress: (c, t, m) => onProgress?.(45 + Math.round((c / Math.max(1, t)) * 25), m),
  });

  const PptxCtor = ((PptxGenJS as unknown as { default?: typeof PptxGenJS }).default ??
    PptxGenJS) as typeof PptxGenJS;
  const pptx = new PptxCtor();
  pptx.layout = 'LAYOUT_16x9';
  pptx.title = sanitizeXmlText(stripExtension(file.name));
  pptx.author = 'PT Asahimas Flat Glass Tbk';

  const slideW = 10;
  const slideH = 5.625;

  onProgress?.(78, 'Assembling 16:9 PowerPoint slides...');
  for (const page of renderedPages) {
    const slide = pptx.addSlide();
    slide.background = { color: 'F8FAFC' };

    const aspect = page.width / Math.max(1, page.height);
    const slideAspect = slideW / slideH;

    let imgW = slideW;
    let imgH = slideH;
    if (aspect > slideAspect) {
      imgW = slideW;
      imgH = slideW / aspect;
    } else {
      imgH = slideH;
      imgW = slideH * aspect;
    }

    slide.addImage({
      data: page.dataUrl,
      x: (slideW - imgW) / 2,
      y: (slideH - imgH) / 2,
      w: imgW,
      h: imgH,
    });

    if (extractNotes) {
      const pageText =
        textPages.find((t) => t.pageNumber === page.pageNumber)?.text ??
        `Slide ${page.pageNumber}`;
      slide.addNotes(sanitizeXmlText(pageText) || `Slide ${page.pageNumber}`);
    }
  }

  onProgress?.(92, 'Exporting .pptx file...');
  const pptxMime = 'application/vnd.openxmlformats-officedocument.presentationml.presentation';
  const output = await pptx.write({ outputType: 'uint8array' });
  const blob = uint8ArrayToBlob(
    output instanceof Uint8Array ? output : new Uint8Array(output as ArrayBuffer),
    pptxMime
  );

  onProgress?.(100, 'Done');
  return {
    blob,
    fileName: `${stripExtension(file.name)}.pptx`,
    mimeType: pptxMime,
    originalSizeBytes: file.size,
    outputSizeBytes: blob.size,
    pageCount: renderedPages.length,
    previewImages: renderedPages.map((p) => p.dataUrl),
    previewText: textPages
      .map((t) => `--- Slide ${t.pageNumber} Notes ---\n${t.text}`)
      .join('\n\n')
      .slice(0, 2500),
    summaryText: `Generated ${renderedPages.length}-slide 16:9 PowerPoint (.pptx) with embedded page visuals and speaker notes.`,
    metrics: [
      { label: 'Slides Created', value: String(renderedPages.length) },
      { label: 'Aspect Ratio', value: '16:9 Widescreen' },
      { label: 'PPTX Size', value: formatBytes(blob.size) },
    ],
  };
}

function clusterColumnPositions(xs: number[], tolerance = 18): number[] {
  if (xs.length === 0) return [0];
  const sorted = [...xs].sort((a, b) => a - b);
  const cols: { sum: number; count: number; center: number }[] = [];

  for (const x of sorted) {
    const match = cols.find((c) => Math.abs(c.center - x) <= tolerance);
    if (match) {
      match.sum += x;
      match.count += 1;
      match.center = match.sum / match.count;
    } else {
      cols.push({ sum: x, count: 1, center: x });
    }
  }

  return cols.map((c) => c.center).sort((a, b) => a - b);
}

function parseExcelCellValue(raw: string): string | number {
  const trimmed = sanitizeXmlText(raw.trim());
  if (/^-?\d+(\.\d+)?$/.test(trimmed)) {
    const num = Number(trimmed);
    if (Number.isFinite(num)) return num;
  }
  return trimmed;
}

function autoFitSheetColumns(ws: XLSX.WorkSheet, rows: (string | number)[][]) {
  const colWidths: number[] = [];
  for (const row of rows) {
    row.forEach((cell, idx) => {
      const len = String(cell ?? '').length;
      colWidths[idx] = Math.max(colWidths[idx] ?? 10, Math.min(48, len + 3));
    });
  }
  ws['!cols'] = colWidths.map((wch) => ({ wch }));
}

async function runPdfToExcel(input: ToolExecutionInput): Promise<ToolExecutionResult> {
  const { files, options, onProgress } = input;
  const file = files[0];
  if (!file) {
    throw new Error('Please upload a PDF file.');
  }
  const yTolerance = Math.max(2, Math.min(24, Number(options.yTolerance ?? 6)));
  const oneSheet = Boolean(options.mergeAllPages || options.sheetMode === 'single');

  // Primary path: Native PyMuPDF table detection + openpyxl workbook
  try {
    onProgress?.(25, `Detecting tables in "${file.name}" via native PyMuPDF + openpyxl engine...`);
    const rawBuffer = await file.arrayBuffer();
    const response = await fetch(`/api/pdf-to-excel?oneSheet=${oneSheet ? 'true' : 'false'}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/octet-stream',
        'X-File-Ext': '.pdf',
      },
      body: rawBuffer,
    });
    if (response.ok) {
      const xlsxBytes = new Uint8Array(await response.arrayBuffer());
      const xlsxMime = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
      const blob = uint8ArrayToBlob(xlsxBytes, xlsxMime);
      const pageCount = await getPdfPageCount(file).catch(() => 1);
      onProgress?.(100, 'Done');
      return {
        blob,
        fileName: `${stripExtension(file.name)}.xlsx`,
        mimeType: xlsxMime,
        originalSizeBytes: file.size,
        outputSizeBytes: blob.size,
        pageCount,
        summaryText: `Extracted structured tables from "${file.name}" (${pageCount} page(s)) into Excel (.xlsx) via native PyMuPDF table detection.`,
        metrics: [
          { label: 'Engine', value: 'PyMuPDF + openpyxl' },
          { label: 'Pages Scanned', value: String(pageCount) },
          { label: 'XLSX Size', value: formatBytes(blob.size) },
        ],
      };
    }
  } catch {
    // Offline fallback to client-side SheetJS
  }

  onProgress?.(20, 'Extracting positioned PDF items & running auto-OCR if scanned...');
  const { pages, ocrUsedPages } = await extractPdfTextWithOcrFallback(file, {
    onPageProgress: (c, t, m) => onProgress?.(20 + Math.round((c / Math.max(1, t)) * 35), m),
  });

  const wb = XLSX.utils.book_new();
  let totalRows = 0;
  const previewChunks: string[] = [];
  const combinedRows: (string | number)[][] = [];
  const perPageSheets: { name: string; rows: (string | number)[][] }[] = [];

  onProgress?.(60, 'Clustering X/Y coordinates into table rows & columns...');
  for (const page of pages) {
    const nonEmpty = page.items.filter((it) => it.str.trim().length > 0);
    const sheetName = `Page_${page.pageNumber}`.slice(0, 31);

    if (nonEmpty.length === 0) {
      const fallbackRow = [
        sanitizeXmlText(page.text.trim()) || `No extractable text found on Page ${page.pageNumber}`,
      ];
      perPageSheets.push({ name: sheetName, rows: [fallbackRow] });
      combinedRows.push([`--- ${sheetName} ---`], fallbackRow);
      continue;
    }

    const lines = groupPageItemsIntoLines(nonEmpty, yTolerance);
    const colCenters = clusterColumnPositions(
      nonEmpty.map((i) => i.x),
      20
    );

    const rows: (string | number)[][] = lines.map((line) => {
      const rowCells: string[] = new Array(colCenters.length).fill('');
      for (const item of line.items) {
        const text = sanitizeXmlText(item.str.trim());
        if (!text) continue;
        let bestCol = 0;
        let bestDist = Infinity;
        for (let c = 0; c < colCenters.length; c++) {
          const dist = Math.abs(colCenters[c]! - item.x);
          if (dist < bestDist) {
            bestDist = dist;
            bestCol = c;
          }
        }
        rowCells[bestCol] = rowCells[bestCol] ? `${rowCells[bestCol]} ${text}` : text;
      }

      let lastNonEmpty = rowCells.length - 1;
      while (lastNonEmpty >= 0 && rowCells[lastNonEmpty] === '') {
        lastNonEmpty--;
      }
      return rowCells.slice(0, Math.max(1, lastNonEmpty + 1)).map(parseExcelCellValue);
    });

    totalRows += rows.length;
    previewChunks.push(
      `--- ${sheetName} ---\n` +
        rows
          .slice(0, 12)
          .map((r) => r.join(' | '))
          .join('\n')
    );

    combinedRows.push([`--- ${sheetName} ---`], ...rows, []);
    perPageSheets.push({ name: sheetName, rows });
  }

  if (combinedRows.length > 0) {
    const wsCombined = XLSX.utils.aoa_to_sheet(combinedRows);
    autoFitSheetColumns(wsCombined, combinedRows);
    XLSX.utils.book_append_sheet(wb, wsCombined, 'All_Pages');
  }

  for (const ps of perPageSheets) {
    const ws = XLSX.utils.aoa_to_sheet(ps.rows);
    autoFitSheetColumns(ws, ps.rows);
    XLSX.utils.book_append_sheet(wb, ws, ps.name);
  }

  onProgress?.(88, 'Writing Excel (.xlsx) workbook...');
  const xlsxArray = XLSX.write(wb, { bookType: 'xlsx', type: 'array' }) as ArrayBuffer;
  const xlsxMime = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  const blob = new Blob([xlsxArray], { type: xlsxMime });

  onProgress?.(100, 'Done');
  return {
    blob,
    fileName: `${stripExtension(file.name)}.xlsx`,
    mimeType: xlsxMime,
    originalSizeBytes: file.size,
    outputSizeBytes: blob.size,
    pageCount: pages.length,
    previewText: previewChunks.join('\n\n').slice(0, 3000),
    summaryText: `Extracted ${totalRows} tabular rows across ${pages.length} worksheet(s) (+ combined All_Pages sheet)${ocrUsedPages.length > 0 ? ` with OCR on ${ocrUsedPages.length} scanned page(s)` : ''}.`,
    metrics: [
      { label: 'Worksheets', value: String(wb.SheetNames.length) },
      { label: 'Rows Extracted', value: String(totalRows) },
      { label: 'XLSX Size', value: formatBytes(blob.size) },
    ],
  };
}

async function runPdfToPdfA(input: ToolExecutionInput): Promise<ToolExecutionResult> {
  const { files, options, onProgress } = input;
  const file = files[0];
  if (!file) {
    throw new Error('Please upload a PDF file.');
  }

  onProgress?.(20, 'Loading PDF for archival compliance...');
  const rawBytes = await file.arrayBuffer();
  const pdfDoc = await PDFDocument.load(rawBytes, { ignoreEncryption: true });

  const now = new Date();
  const isoNow = now.toISOString();
  const conformance = String(options.conformanceLevel ?? 'PDF/A-1b');
  const part = conformance.includes('2') ? '2' : '1';
  const title = sanitizeWinAnsi(
    String(options.documentTitle ?? options.title ?? stripExtension(file.name))
  );
  const author = sanitizeWinAnsi(String(options.author ?? 'PT Asahimas Flat Glass Tbk'));

  pdfDoc.setTitle(title);
  pdfDoc.setAuthor(author);
  pdfDoc.setCreator('Asahimas All in One Tools');
  pdfDoc.setProducer('Asahimas PDF/A Archiver');
  pdfDoc.setCreationDate(now);
  pdfDoc.setModificationDate(now);

  onProgress?.(60, `Injecting ISO 19005-${part} ${conformance} XMP metadata stream...`);
  const xmpXml = `<?xpacket begin="\uFEFF" id="W5M0MpCehiHzreSzNTczkc9d"?>
<x:xmpmeta xmlns:x="adobe:ns:meta/">
  <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
    <rdf:Description rdf:about=""
      xmlns:pdfaid="http://www.aiim.org/pdfa/ns/id/"
      xmlns:dc="http://purl.org/dc/elements/1.1/"
      xmlns:pdf="http://ns.adobe.com/pdf/1.3/"
      xmlns:xmp="http://ns.adobe.com/xap/1.0/">
      <pdfaid:part>${part}</pdfaid:part>
      <pdfaid:conformance>B</pdfaid:conformance>
      <dc:format>application/pdf</dc:format>
      <dc:title>
        <rdf:Alt>
          <rdf:li xml:lang="x-default">${escapeXml(title)}</rdf:li>
        </rdf:Alt>
      </dc:title>
      <dc:creator>
        <rdf:Seq>
          <rdf:li>${escapeXml(author)}</rdf:li>
        </rdf:Seq>
      </dc:creator>
      <pdf:Producer>Asahimas PDF/A Archiver</pdf:Producer>
      <xmp:CreatorTool>Asahimas All in One Tools</xmp:CreatorTool>
      <xmp:CreateDate>${isoNow}</xmp:CreateDate>
      <xmp:ModifyDate>${isoNow}</xmp:ModifyDate>
    </rdf:Description>
  </rdf:RDF>
</x:xmpmeta>
<?xpacket end="w"?>`;

  const xmpBytes = new TextEncoder().encode(xmpXml);
  const metadataStream = pdfDoc.context.stream(xmpBytes, {
    Type: PDFName.of('Metadata'),
    Subtype: PDFName.of('XML'),
    Length: xmpBytes.length,
  });
  const metadataRef = pdfDoc.context.register(metadataStream);
  pdfDoc.catalog.set(PDFName.of('Metadata'), metadataRef);

  onProgress?.(88, `Saving archival ${conformance} document...`);
  const outBytes = await pdfDoc.save({ useObjectStreams: part === '2' });
  const blob = uint8ArrayToBlob(outBytes, 'application/pdf');
  const pageCount = pdfDoc.getPageCount();
  const previewImages = await renderPdfBytesPreviewImages(outBytes, 4);

  onProgress?.(100, 'Done');
  return {
    blob,
    fileName: `${stripExtension(file.name)}_PDFA.pdf`,
    mimeType: 'application/pdf',
    originalSizeBytes: file.size,
    outputSizeBytes: blob.size,
    pageCount,
    previewImages,
    summaryText: `Archived "${file.name}" with ISO 19005-${part} ${conformance} XMP metadata (pdfaid:part=${part}, conformance=B).`,
    metrics: [
      { label: 'Standard', value: conformance },
      { label: 'Pages', value: String(pageCount) },
      { label: 'Output Size', value: formatBytes(blob.size) },
    ],
  };
}

export async function runConvertTool(input: ToolExecutionInput): Promise<ToolExecutionResult> {
  switch (input.toolId) {
    case 'jpg-to-pdf':
      return runJpgToPdf(input);
    case 'word-to-pdf':
      return runWordToPdf(input);
    case 'powerpoint-to-pdf':
      return runPowerpointToPdf(input);
    case 'excel-to-pdf':
      return runExcelToPdf(input);
    case 'html-to-pdf':
      return runHtmlToPdf(input);
    case 'pdf-to-jpg':
      return runPdfToJpg(input);
    case 'pdf-to-word':
      return runPdfToWord(input);
    case 'pdf-to-powerpoint':
      return runPdfToPowerpoint(input);
    case 'pdf-to-excel':
      return runPdfToExcel(input);
    case 'pdf-to-pdfa':
      return runPdfToPdfA(input);
    default:
      throw new Error(`Unsupported conversion tool: ${input.toolId}`);
  }
}
