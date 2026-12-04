import { PDFDocument, degrees } from 'pdf-lib';
import JSZip from 'jszip';
import type { ToolExecutionInput, ToolExecutionResult, PageConfigItem } from '@/types/tools';
import {
  parsePageRanges,
  renderAllPdfPages,
  renderPdfBytesPreviewImages,
  sanitizeWinAnsi,
} from '@/utils/pdfRender';

const A4_WIDTH_PT = 595.28;
const A4_HEIGHT_PT = 841.89;

export function stripExtension(fileName: string): string {
  const cleaned = fileName.replace(/\.[^.]+$/, '');
  return cleaned || 'document';
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function uint8ToBlob(bytes: Uint8Array, mimeType: string): Blob {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return new Blob([copy.buffer], { type: mimeType });
}

export function dataUrlToUint8Array(dataUrl: string): Uint8Array {
  const commaIdx = dataUrl.indexOf(',');
  const base64 = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl;
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function parsePageNumberList(rangeStr: string, maxPage: number): number[] {
  const trimmed = (rangeStr || '').trim();
  if (!trimmed || maxPage <= 0) return [];
  const groups = parsePageRanges(trimmed, maxPage);
  const result: number[] = [];
  const seen = new Set<number>();
  for (const g of groups) {
    for (const p of g) {
      if (!seen.has(p)) {
        seen.add(p);
        result.push(p);
      }
    }
  }
  return result;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to decode image for canvas processing.'));
    img.src = src;
  });
}

async function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error(`Failed to read file "${file.name}".`));
    reader.readAsDataURL(file);
  });
}

interface EnhancedScanImage {
  bytes: Uint8Array;
  isPng: boolean;
  previewDataUrl: string;
  width: number;
  height: number;
}

async function enhanceScanImage(
  sourceDataUrl: string,
  filterMode: string
): Promise<EnhancedScanImage> {
  const img = await loadImage(sourceDataUrl);
  const maxDim = 2200;
  let targetW = img.naturalWidth || img.width || 1240;
  let targetH = img.naturalHeight || img.height || 1754;
  if (Math.max(targetW, targetH) > maxDim) {
    const ratio = maxDim / Math.max(targetW, targetH);
    targetW = Math.max(1, Math.round(targetW * ratio));
    targetH = Math.max(1, Math.round(targetH * ratio));
  }

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('HTML5 Canvas 2D context is unavailable.');
  }

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, targetW, targetH);
  ctx.drawImage(img, 0, 0, targetW, targetH);

  const imageData = ctx.getImageData(0, 0, targetW, targetH);
  const data = imageData.data;

  if (filterMode === 'bw-threshold') {
    let lumSum = 0;
    const pixelCount = targetW * targetH;
    for (let i = 0; i < data.length; i += 4) {
      lumSum += 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    }
    const avgLum = lumSum / Math.max(1, pixelCount);
    const threshold = Math.max(105, Math.min(195, avgLum * 0.88));

    for (let i = 0; i < data.length; i += 4) {
      const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      const v = lum >= threshold ? 255 : 0;
      data[i] = v;
      data[i + 1] = v;
      data[i + 2] = v;
      data[i + 3] = 255;
    }
  } else if (filterMode === 'grayscale-contrast') {
    for (let i = 0; i < data.length; i += 4) {
      const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      let boosted = (lum - 128) * 1.38 + 136;
      if (boosted > 228) boosted = 255;
      const v = Math.max(0, Math.min(255, Math.round(boosted)));
      data[i] = v;
      data[i + 1] = v;
      data[i + 2] = v;
      data[i + 3] = 255;
    }
  } else {
    // 'color-enhanced'
    for (let i = 0; i < data.length; i += 4) {
      for (let c = 0; c < 3; c++) {
        const boosted = (data[i + c] - 128) * 1.18 + 134;
        data[i + c] = Math.max(0, Math.min(255, Math.round(boosted)));
      }
      data[i + 3] = 255;
    }
  }

  ctx.putImageData(imageData, 0, 0);
  const isPng = filterMode === 'bw-threshold';
  const outputMime = isPng ? 'image/png' : 'image/jpeg';
  const outUrl = isPng ? canvas.toDataURL('image/png') : canvas.toDataURL('image/jpeg', 0.9);
  return {
    bytes: dataUrlToUint8Array(outUrl),
    isPng,
    previewDataUrl: outUrl,
    width: targetW,
    height: targetH,
  };
}

async function handleMergePdf(input: ToolExecutionInput): Promise<ToolExecutionResult> {
  const { files, options, onProgress } = input;
  if (!files || files.length === 0) {
    throw new Error('Please upload at least one PDF file to merge.');
  }

  const totalInputBytes = files.reduce((acc, f) => acc + f.size, 0);
  const baseName = stripExtension(files[0].name);

  // Primary path: Native PyMuPDF merge (preserves outlines/bookmarks, forms, deduplicates fonts)
  try {
    onProgress?.(20, `Bundling ${files.length} PDF file(s) for native PyMuPDF merge...`);
    const bundleZip = new JSZip();
    for (let i = 0; i < files.length; i++) {
      const f = files[i]!;
      const padded = String(i + 1).padStart(4, '0');
      bundleZip.file(`${padded}_${stripExtension(f.name)}.pdf`, await f.arrayBuffer());
    }
    const zipBytes = await bundleZip.generateAsync({ type: 'uint8array', compression: 'STORE' });
    onProgress?.(55, 'Merging PDFs natively via PyMuPDF C++ engine...');
    const resp = await fetch('/api/merge-pdf', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/octet-stream',
        'X-File-Ext': '.zip',
      },
      body: zipBytes as unknown as BodyInit,
    });
    if (resp.ok) {
      const outBytes = new Uint8Array(await resp.arrayBuffer());
      const blob = uint8ToBlob(outBytes, 'application/pdf');
      const outDoc = await PDFDocument.load(outBytes, { ignoreEncryption: true });
      const pageCount = outDoc.getPageCount();
      const previewImages = await renderPdfBytesPreviewImages(outBytes, 4);
      onProgress?.(100, 'Done');
      return {
        blob,
        fileName: `${baseName}_merged.pdf`,
        mimeType: 'application/pdf',
        originalSizeBytes: totalInputBytes,
        outputSizeBytes: blob.size,
        pageCount,
        previewImages,
        summaryText: `Merged ${files.length} PDF file(s) into a single ${pageCount}-page document via native PyMuPDF engine (bookmarks & forms preserved, fonts deduplicated).`,
        metrics: [
          { label: 'Engine', value: 'PyMuPDF Native C++' },
          { label: 'Source Files', value: String(files.length) },
          { label: 'Total Pages', value: String(pageCount) },
          { label: 'Output Size', value: formatBytes(blob.size) },
        ],
      };
    }
  } catch {
    // Offline fallback to client-side pdf-lib
  }

  const mergedDoc = await PDFDocument.create();
  mergedDoc.setProducer('Asahimas All in One Tools');
  mergedDoc.setCreator('PT Asahimas Flat Glass Tbk');
  if (options.addPageBookmarks !== false) {
    mergedDoc.setTitle(sanitizeWinAnsi(`${stripExtension(files[0].name)} - Merged Document`));
  }

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    onProgress?.(Math.round(((i + 0.2) / files.length) * 85), `Merging ${file.name} (${i + 1}/${files.length})...`);
    const bytes = await file.arrayBuffer();
    const srcDoc = await PDFDocument.load(bytes, { ignoreEncryption: true });
    const indices = srcDoc.getPageIndices();
    if (indices.length > 0) {
      const copied = await mergedDoc.copyPages(srcDoc, indices);
      for (const page of copied) {
        mergedDoc.addPage(page);
      }
    }
  }

  if (mergedDoc.getPageCount() === 0) {
    throw new Error('The uploaded PDF files contain no pages to merge.');
  }

  onProgress?.(92, 'Finalizing merged PDF...');
  const outBytes = await mergedDoc.save({ useObjectStreams: true });
  const blob = uint8ToBlob(outBytes, 'application/pdf');
  const previewImages = await renderPdfBytesPreviewImages(outBytes, 4);
  const pageCount = mergedDoc.getPageCount();

  return {
    blob,
    fileName: `${baseName}_merged.pdf`,
    mimeType: 'application/pdf',
    originalSizeBytes: totalInputBytes,
    outputSizeBytes: blob.size,
    pageCount,
    previewImages,
    summaryText: `Merged ${files.length} PDF file(s) into a single ${pageCount}-page document.`,
    metrics: [
      { label: 'Source Files', value: String(files.length) },
      { label: 'Total Pages', value: String(pageCount) },
      { label: 'Output Size', value: formatBytes(blob.size) },
    ],
  };
}

async function handleSplitPdf(input: ToolExecutionInput): Promise<ToolExecutionResult> {
  const { files, options, onProgress } = input;
  const file = files[0];
  if (!file) throw new Error('Please upload a PDF file to split.');

  onProgress?.(15, 'Loading PDF structure...');
  const bytes = await file.arrayBuffer();
  const srcDoc = await PDFDocument.load(bytes, { ignoreEncryption: true });
  const totalPages = srcDoc.getPageCount();
  if (totalPages === 0) throw new Error('The uploaded PDF has 0 pages.');

  const baseName = stripExtension(file.name);
  const mode = String(options.mode || 'ranges');
  let pageGroups: number[][] = [];

  if (mode === 'all-pages') {
    for (let p = 1; p <= totalPages; p++) {
      pageGroups.push([p]);
    }
  } else if (mode === 'fixed-step') {
    const step = Math.max(1, Math.floor(Number(options.stepSize) || 1));
    for (let start = 1; start <= totalPages; start += step) {
      const group: number[] = [];
      for (let p = start; p < start + step && p <= totalPages; p++) {
        group.push(p);
      }
      if (group.length > 0) pageGroups.push(group);
    }
  } else {
    const rangesInput = String(options.ranges ?? '').trim();
    if (!rangesInput) {
      throw new Error(`Please enter page ranges within 1-${totalPages}. Example: "1-2, 3".`);
    }
    pageGroups = parsePageRanges(rangesInput, totalPages);
    if (pageGroups.length === 0) {
      throw new Error(`No valid page ranges found within 1-${totalPages}. Example: "1-2, 3".`);
    }
  }

  // Single PDF output only when mode === 'ranges' and exactly 1 range group
  if (mode === 'ranges' && pageGroups.length === 1) {
    onProgress?.(60, 'Extracting requested page range...');
    const outDoc = await PDFDocument.create();
    const indices = pageGroups[0].map((p) => p - 1);
    const copied = await outDoc.copyPages(srcDoc, indices);
    copied.forEach((p) => outDoc.addPage(p));

    const outBytes = await outDoc.save({ useObjectStreams: true });
    const blob = uint8ToBlob(outBytes, 'application/pdf');
    return {
      blob,
      fileName: `${baseName}_split.pdf`,
      mimeType: 'application/pdf',
      originalSizeBytes: file.size,
      outputSizeBytes: blob.size,
      pageCount: outDoc.getPageCount(),
      summaryText: `Extracted ${outDoc.getPageCount()} page(s) from ${totalPages}-page source PDF.`,
      metrics: [
        { label: 'Source Pages', value: String(totalPages) },
        { label: 'Output Pages', value: String(outDoc.getPageCount()) },
        { label: 'Output Size', value: formatBytes(blob.size) },
      ],
    };
  }

  const zip = new JSZip();
  for (let i = 0; i < pageGroups.length; i++) {
    const group = pageGroups[i];
    onProgress?.(
      15 + Math.round(((i + 1) / pageGroups.length) * 70),
      `Building split PDF ${i + 1} of ${pageGroups.length}...`
    );
    const partDoc = await PDFDocument.create();
    const copied = await partDoc.copyPages(
      srcDoc,
      group.map((p) => p - 1)
    );
    copied.forEach((p) => partDoc.addPage(p));
    const partBytes = await partDoc.save({ useObjectStreams: true });

    const label =
      mode === 'all-pages'
        ? `${baseName}_page_${String(group[0]).padStart(3, '0')}.pdf`
        : `${baseName}_part_${i + 1}_p${group[0]}${group.length > 1 ? `-${group[group.length - 1]}` : ''}.pdf`;
    zip.file(label, partBytes);
  }

  onProgress?.(92, 'Compressing ZIP archive...');
  const zipBlob = await zip.generateAsync({ type: 'blob' });
  return {
    blob: zipBlob,
    fileName: `${baseName}_split.zip`,
    mimeType: 'application/zip',
    originalSizeBytes: file.size,
    outputSizeBytes: zipBlob.size,
    pageCount: totalPages,
    summaryText: `Split ${totalPages}-page PDF into ${pageGroups.length} separate PDF files packaged as ZIP.`,
    metrics: [
      { label: 'Source Pages', value: String(totalPages) },
      { label: 'Output Parts', value: String(pageGroups.length) },
      { label: 'ZIP Size', value: formatBytes(zipBlob.size) },
    ],
  };
}

async function handleRemovePages(input: ToolExecutionInput): Promise<ToolExecutionResult> {
  const { files, options, pageConfigs, onProgress } = input;
  const file = files[0];
  if (!file) throw new Error('Please upload a PDF file.');

  onProgress?.(20, 'Reading PDF pages...');
  const bytes = await file.arrayBuffer();
  const srcDoc = await PDFDocument.load(bytes, { ignoreEncryption: true });
  const totalPages = srcDoc.getPageCount();

  const removeSet = new Set<number>();
  if (pageConfigs && pageConfigs.length > 0) {
    for (const cfg of pageConfigs) {
      if (cfg.deleted && cfg.originalPageNumber >= 1 && cfg.originalPageNumber <= totalPages) {
        removeSet.add(cfg.originalPageNumber);
      }
    }
  }

  if (totalPages <= 1 && removeSet.size === 0) {
    throw new Error('This PDF only has 1 page. At least 1 page must remain in a PDF document.');
  }

  // Only fall back to text option if no pages were visually marked for deletion
  if (removeSet.size === 0 && options.pagesToRemove && String(options.pagesToRemove).trim()) {
    const parsed = parsePageNumberList(String(options.pagesToRemove), totalPages);
    for (const p of parsed) {
      removeSet.add(p);
    }
  }

  if (removeSet.size === 0) {
    throw new Error(
      `No valid pages marked for removal within 1-${totalPages}. Click pages in the grid or enter page numbers (e.g. "2" or "2, 4-5").`
    );
  }

  const keepIndices: number[] = [];
  for (let p = 1; p <= totalPages; p++) {
    if (!removeSet.has(p)) {
      keepIndices.push(p - 1);
    }
  }

  if (keepIndices.length === 0) {
    throw new Error('Cannot remove all pages from the PDF. At least one page must remain.');
  }

  // Primary path: Stirling-PDF native remove-pages engine
  try {
    const pageNumbers = Array.from(removeSet)
      .sort((a, b) => a - b)
      .join(',');
    onProgress?.(45, `Removing ${removeSet.size} page(s) via Stirling-PDF native engine...`);
    const resp = await fetch(`/api/remove-pages?pageNumbers=${encodeURIComponent(pageNumbers)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/octet-stream', 'X-File-Ext': '.pdf' },
      body: bytes,
    });
    if (resp.ok) {
      const outBytes = new Uint8Array(await resp.arrayBuffer());
      const blob = uint8ToBlob(outBytes, 'application/pdf');
      const previewImages = await renderPdfBytesPreviewImages(outBytes, 4);
      onProgress?.(100, 'Done');
      return {
        blob,
        fileName: `${stripExtension(file.name)}_pages_removed.pdf`,
        mimeType: 'application/pdf',
        originalSizeBytes: file.size,
        outputSizeBytes: blob.size,
        pageCount: keepIndices.length,
        previewImages,
        summaryText: `Removed ${removeSet.size} page(s) via Stirling-PDF native engine (${keepIndices.length} page(s) remaining).`,
        metrics: [
          { label: 'Engine', value: 'Stirling-PDF v3.5' },
          { label: 'Removed Pages', value: String(removeSet.size) },
          { label: 'Remaining Pages', value: String(keepIndices.length) },
        ],
      };
    }
  } catch {
    // Offline fallback to pdf-lib
  }

  onProgress?.(65, `Removing ${removeSet.size} page(s)...`);
  const outDoc = await PDFDocument.create();
  const copied = await outDoc.copyPages(srcDoc, keepIndices);
  copied.forEach((p) => outDoc.addPage(p));

  const outBytes = await outDoc.save({ useObjectStreams: true });
  const blob = uint8ToBlob(outBytes, 'application/pdf');
  const previewImages = await renderPdfBytesPreviewImages(outBytes, 4);
  const baseName = stripExtension(file.name);

  return {
    blob,
    fileName: `${baseName}_removed.pdf`,
    mimeType: 'application/pdf',
    originalSizeBytes: file.size,
    outputSizeBytes: blob.size,
    pageCount: keepIndices.length,
    previewImages,
    summaryText: `Removed ${removeSet.size} page(s); ${keepIndices.length} of ${totalPages} pages retained.`,
    metrics: [
      { label: 'Original Pages', value: String(totalPages) },
      { label: 'Removed', value: String(removeSet.size) },
      { label: 'Remaining', value: String(keepIndices.length) },
    ],
  };
}

async function handleExtractPages(input: ToolExecutionInput): Promise<ToolExecutionResult> {
  const { files, options, pageConfigs, onProgress } = input;
  const file = files[0];
  if (!file) throw new Error('Please upload a PDF file.');

  onProgress?.(20, 'Inspecting PDF pages...');
  const bytes = await file.arrayBuffer();
  const srcDoc = await PDFDocument.load(bytes, { ignoreEncryption: true });
  const totalPages = srcDoc.getPageCount();

  let selectedPages: number[] = [];
  if (pageConfigs && pageConfigs.length > 0) {
    selectedPages = pageConfigs
      .filter((c) => c.selected && c.originalPageNumber >= 1 && c.originalPageNumber <= totalPages)
      .map((c) => c.originalPageNumber);
  }

  if (selectedPages.length === 0 && options.pagesToExtract) {
    selectedPages = parsePageNumberList(String(options.pagesToExtract), totalPages);
  }

  if (selectedPages.length === 0) {
    throw new Error('Please select pages or enter page numbers to extract (e.g. "1, 3").');
  }

  const baseName = stripExtension(file.name);
  const asZip = Boolean(options.asZip);

  if (asZip) {
    const zip = new JSZip();
    for (let i = 0; i < selectedPages.length; i++) {
      const pNum = selectedPages[i];
      onProgress?.(
        25 + Math.round(((i + 1) / selectedPages.length) * 60),
        `Extracting page ${pNum}...`
      );
      const singleDoc = await PDFDocument.create();
      const [copied] = await singleDoc.copyPages(srcDoc, [pNum - 1]);
      singleDoc.addPage(copied);
      const singleBytes = await singleDoc.save({ useObjectStreams: true });
      zip.file(`${baseName}_page_${String(pNum).padStart(3, '0')}.pdf`, singleBytes);
    }

    onProgress?.(92, 'Packaging ZIP...');
    const zipBlob = await zip.generateAsync({ type: 'blob' });
    return {
      blob: zipBlob,
      fileName: `${baseName}_extracted.zip`,
      mimeType: 'application/zip',
      originalSizeBytes: file.size,
      outputSizeBytes: zipBlob.size,
      pageCount: selectedPages.length,
      summaryText: `Extracted ${selectedPages.length} page(s) into individual PDFs inside ZIP archive.`,
      metrics: [
        { label: 'Source Pages', value: String(totalPages) },
        { label: 'Extracted PDFs', value: String(selectedPages.length) },
        { label: 'ZIP Size', value: formatBytes(zipBlob.size) },
      ],
    };
  }

  onProgress?.(65, `Extracting ${selectedPages.length} page(s)...`);
  const outDoc = await PDFDocument.create();
  const copied = await outDoc.copyPages(
    srcDoc,
    selectedPages.map((p) => p - 1)
  );
  copied.forEach((p) => outDoc.addPage(p));

  const outBytes = await outDoc.save({ useObjectStreams: true });
  const blob = uint8ToBlob(outBytes, 'application/pdf');
  const previewImages = await renderPdfBytesPreviewImages(outBytes, 4);
  return {
    blob,
    fileName: `${baseName}_extracted.pdf`,
    mimeType: 'application/pdf',
    originalSizeBytes: file.size,
    outputSizeBytes: blob.size,
    pageCount: selectedPages.length,
    previewImages,
    summaryText: `Extracted ${selectedPages.length} page(s) (${selectedPages.join(', ')}) into a new PDF.`,
    metrics: [
      { label: 'Source Pages', value: String(totalPages) },
      { label: 'Extracted Pages', value: String(selectedPages.length) },
      { label: 'Output Size', value: formatBytes(blob.size) },
    ],
  };
}

async function handleOrganizePdf(input: ToolExecutionInput): Promise<ToolExecutionResult> {
  const { files, options, pageConfigs, onProgress } = input;
  const file = files[0];
  if (!file) throw new Error('Please upload a PDF file.');

  onProgress?.(20, 'Loading PDF for reorganization...');
  const bytes = await file.arrayBuffer();
  const srcDoc = await PDFDocument.load(bytes, { ignoreEncryption: true });
  const totalPages = srcDoc.getPageCount();

  let activeItems: PageConfigItem[];
  if (pageConfigs && pageConfigs.length > 0) {
    activeItems = pageConfigs.filter(
      (c) => !c.deleted && c.originalPageNumber >= 1 && c.originalPageNumber <= totalPages
    );
  } else {
    activeItems = Array.from({ length: totalPages }, (_, idx) => ({
      originalPageNumber: idx + 1,
      rotation: 0,
    }));
  }

  if (options.reverseOrder) {
    activeItems = [...activeItems].reverse();
  }

  if (activeItems.length === 0) {
    throw new Error('Cannot remove all pages during organization. At least one page must remain.');
  }

  const insertBlankAfter = Math.max(0, Math.floor(Number(options.insertBlankAfterPage) || 0));
  const outDoc = await PDFDocument.create();
  let blankInserted = 0;

  for (let i = 0; i < activeItems.length; i++) {
    const item = activeItems[i];
    onProgress?.(
      25 + Math.round(((i + 1) / activeItems.length) * 65),
      `Arranging page ${i + 1} of ${activeItems.length}...`
    );
    const [copied] = await outDoc.copyPages(srcDoc, [item.originalPageNumber - 1]);
    const origRotation = copied.getRotation().angle || 0;
    const netAngle = (((origRotation + (item.rotation || 0)) % 360) + 360) % 360;
    copied.setRotation(degrees(netAngle));
    outDoc.addPage(copied);

    if (insertBlankAfter > 0 && i + 1 === insertBlankAfter) {
      outDoc.addPage([A4_WIDTH_PT, A4_HEIGHT_PT]);
      blankInserted++;
    }
  }

  onProgress?.(94, 'Saving organized PDF...');
  const outBytes = await outDoc.save({ useObjectStreams: true });
  const blob = uint8ToBlob(outBytes, 'application/pdf');
  const previewImages = await renderPdfBytesPreviewImages(outBytes, 4);
  const baseName = stripExtension(file.name);
  const outPageCount = outDoc.getPageCount();

  return {
    blob,
    fileName: `${baseName}_organized.pdf`,
    mimeType: 'application/pdf',
    originalSizeBytes: file.size,
    outputSizeBytes: blob.size,
    pageCount: outPageCount,
    previewImages,
    summaryText: `Organized ${outPageCount} page(s)${blankInserted ? ` (inserted ${blankInserted} blank A4 page)` : ''}.`,
    metrics: [
      { label: 'Source Pages', value: String(totalPages) },
      { label: 'Output Pages', value: String(outPageCount) },
      { label: 'Output Size', value: formatBytes(blob.size) },
    ],
  };
}

async function handleScanToPdf(input: ToolExecutionInput): Promise<ToolExecutionResult> {
  const { files, options, onProgress } = input;
  if (!files || files.length === 0) {
    throw new Error('Please upload or capture at least one image or scanned PDF.');
  }

  const filterMode = String(options.filterMode || 'bw-threshold');
  const margin = Math.max(0, Math.min(72, Number(options.margin ?? 24)));
  const totalInputBytes = files.reduce((acc, f) => acc + f.size, 0);

  const sourceImages: { dataUrl: string; label: string }[] = [];
  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (isPdf) {
      onProgress?.(10 + Math.round((i / files.length) * 25), `Rasterizing PDF pages from ${file.name}...`);
      const pages = await renderAllPdfPages(file, 100, 2.0);
      for (const p of pages) {
        sourceImages.push({ dataUrl: p.dataUrl, label: `${file.name} p.${p.pageNumber}` });
      }
    } else {
      const dataUrl = await fileToDataUrl(file);
      sourceImages.push({ dataUrl, label: file.name });
    }
  }

  if (sourceImages.length === 0) {
    throw new Error('No pages or images found to enhance.');
  }

  const outDoc = await PDFDocument.create();
  outDoc.setProducer('Asahimas Scan-to-PDF Engine');
  outDoc.setCreator('PT Asahimas Flat Glass Tbk');
  const previewImages: string[] = [];

  for (let i = 0; i < sourceImages.length; i++) {
    const src = sourceImages[i];
    onProgress?.(
      35 + Math.round(((i + 0.5) / sourceImages.length) * 55),
      `Enhancing scan (${filterMode}) for ${src.label}...`
    );
    const enhanced = await enhanceScanImage(src.dataUrl, filterMode);
    if (previewImages.length < 6) {
      previewImages.push(enhanced.previewDataUrl);
    }

    const embedded = enhanced.isPng
      ? await outDoc.embedPng(enhanced.bytes)
      : await outDoc.embedJpg(enhanced.bytes);

    const page = outDoc.addPage([A4_WIDTH_PT, A4_HEIGHT_PT]);
    const maxW = A4_WIDTH_PT - margin * 2;
    const maxH = A4_HEIGHT_PT - margin * 2;
    const scale = Math.min(maxW / embedded.width, maxH / embedded.height);
    const drawW = embedded.width * scale;
    const drawH = embedded.height * scale;
    const x = (A4_WIDTH_PT - drawW) / 2;
    const y = (A4_HEIGHT_PT - drawH) / 2;

    page.drawImage(embedded, { x, y, width: drawW, height: drawH });
  }

  onProgress?.(94, 'Compiling scanned PDF...');
  const outBytes = await outDoc.save({ useObjectStreams: true });
  const blob = uint8ToBlob(outBytes, 'application/pdf');
  const baseName = stripExtension(files[0].name);

  return {
    blob,
    fileName: `${baseName}_scanned.pdf`,
    mimeType: 'application/pdf',
    originalSizeBytes: totalInputBytes,
    outputSizeBytes: blob.size,
    pageCount: outDoc.getPageCount(),
    previewImages,
    summaryText: `Enhanced ${outDoc.getPageCount()} scan page(s) using "${filterMode}" filter onto A4 PDF.`,
    metrics: [
      { label: 'Scanned Pages', value: String(outDoc.getPageCount()) },
      { label: 'Filter Mode', value: filterMode },
      { label: 'Output Size', value: formatBytes(blob.size) },
    ],
  };
}

export async function runOrganizeTool(input: ToolExecutionInput): Promise<ToolExecutionResult> {
  switch (input.toolId) {
    case 'merge-pdf':
      return handleMergePdf(input);
    case 'split-pdf':
      return handleSplitPdf(input);
    case 'remove-pages':
      return handleRemovePages(input);
    case 'extract-pages':
      return handleExtractPages(input);
    case 'organize-pdf':
      return handleOrganizePdf(input);
    case 'scan-to-pdf':
      return handleScanToPdf(input);
    default:
      throw new Error(`Unsupported organize toolId: ${input.toolId}`);
  }
}
