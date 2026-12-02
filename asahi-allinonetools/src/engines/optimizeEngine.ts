import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import type { ToolExecutionInput, ToolExecutionResult } from '@/types/tools';
import {
  extractPdfTextWithOcrFallback,
  renderAllPdfPages,
  renderPdfBytesPreviewImages,
  renderPdfPageToDataUrl,
  sanitizeWinAnsi,
} from '@/utils/pdfRender';
import {
  dataUrlToUint8Array,
  formatBytes,
  stripExtension,
  uint8ToBlob,
} from './organizeEngine';

interface PageImageStats {
  meanLuminance: number;
  contrastStdDev: number;
  inkPercent: number;
  lineBands: number;
}

function loadImageFromDataUrl(dataUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to decode rendered PDF page image.'));
    img.src = dataUrl;
  });
}

async function analyzeRenderedPageStats(dataUrl: string): Promise<PageImageStats> {
  try {
    const img = await loadImageFromDataUrl(dataUrl);
    const w = Math.min(img.naturalWidth || img.width || 800, 900);
    const h = Math.max(1, Math.round(((img.naturalHeight || img.height || 1100) * w) / Math.max(1, img.naturalWidth || img.width || 800)));

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return { meanLuminance: 240, contrastStdDev: 20, inkPercent: 0, lineBands: 0 };
    }
    ctx.drawImage(img, 0, 0, w, h);
    const { data } = ctx.getImageData(0, 0, w, h);
    const totalPixels = w * h;

    let lumSum = 0;
    let inkPixels = 0;
    const rowDarkCounts = new Uint32Array(h);

    for (let y = 0; y < h; y++) {
      let rowDark = 0;
      const rowOffset = y * w * 4;
      for (let x = 0; x < w; x++) {
        const idx = rowOffset + x * 4;
        const lum = 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
        lumSum += lum;
        if (lum < 165) {
          inkPixels++;
          rowDark++;
        }
      }
      rowDarkCounts[y] = rowDark;
    }

    const meanLuminance = lumSum / Math.max(1, totalPixels);
    let sqDiffSum = 0;
    for (let i = 0; i < data.length; i += 4) {
      const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      const diff = lum - meanLuminance;
      sqDiffSum += diff * diff;
    }
    const contrastStdDev = Math.sqrt(sqDiffSum / Math.max(1, totalPixels));

    let lineBands = 0;
    let inBand = false;
    const minRowDark = Math.max(2, Math.floor(w * 0.012));
    for (let y = 0; y < h; y++) {
      const active = rowDarkCounts[y] >= minRowDark;
      if (active && !inBand) {
        lineBands++;
        inBand = true;
      } else if (!active && inBand) {
        inBand = false;
      }
    }

    return {
      meanLuminance,
      contrastStdDev,
      inkPercent: (inkPixels / Math.max(1, totalPixels)) * 100,
      lineBands,
    };
  } catch {
    return { meanLuminance: 235, contrastStdDev: 18, inkPercent: 0, lineBands: 0 };
  }
}

async function handleCompressPdf(input: ToolExecutionInput): Promise<ToolExecutionResult> {
  const { files, options, onProgress } = input;
  const file = files[0];
  if (!file) throw new Error('Please upload a PDF file to compress.');

  const level = String(options.compressionLevel || 'recommended') as
    | 'extreme'
    | 'recommended'
    | 'low';

  onProgress?.(10, 'Analyzing PDF streams and metadata...');
  const originalBytes = await file.arrayBuffer();

  // Try native PyMuPDF vector-preserving compression first
  try {
    onProgress?.(30, `Compressing "${file.name}" via native vector-preserving engine (${level})...`);
    const response = await fetch(`/api/compress-pdf?level=${encodeURIComponent(level)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/octet-stream' },
      body: originalBytes,
    });

    if (response.ok) {
      const outBytes = new Uint8Array(await response.arrayBuffer());
      const outDoc = await PDFDocument.load(outBytes, { ignoreEncryption: true }).catch(() => null);
      const pageCount = outDoc ? outDoc.getPageCount() : 1;
      const blob = uint8ToBlob(outBytes, 'application/pdf');
      const previewImages = await renderPdfBytesPreviewImages(outBytes, 4).catch(() => []);
      const savedBytes = file.size - blob.size;
      const savedPercent = file.size > 0 ? (savedBytes / file.size) * 100 : 0;
      const savedDisplay =
        savedPercent >= 0
          ? `${savedPercent.toFixed(1)}%`
          : `0.0% (+${formatBytes(Math.abs(savedBytes))})`;

      onProgress?.(100, 'Done');
      return {
        blob,
        fileName: `${stripExtension(file.name)}_compressed.pdf`,
        mimeType: 'application/pdf',
        originalSizeBytes: file.size,
        outputSizeBytes: blob.size,
        pageCount,
        previewImages,
        summaryText: `Native PyMuPDF Vector-Preserving Compression (${level}). Before: ${formatBytes(file.size)} -> After: ${formatBytes(blob.size)} (${savedDisplay} saved). Selectable text and vector paths preserved.`,
        metrics: [
          { label: 'Before Size', value: formatBytes(file.size) },
          { label: 'After Size', value: formatBytes(blob.size) },
          { label: 'Space Saved %', value: savedDisplay },
          { label: 'Engine', value: `PyMuPDF (${level.toUpperCase()})` },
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
    // Offline fallback to client-side pdf-lib
  }

  const presetMap: Record<'extreme' | 'recommended' | 'low', { scale: number; quality: number; label: string }> = {
    extreme: { scale: 1.0, quality: 0.45, label: 'Extreme (1.0x / Q45)' },
    recommended: { scale: 1.35, quality: 0.68, label: 'Recommended (1.35x / Q68)' },
    low: { scale: 1.75, quality: 0.85, label: 'Low / Lossless Stream (1.75x / Q85)' },
  };
  const preset = presetMap[level] || presetMap.recommended;

  const srcDoc = await PDFDocument.load(originalBytes, {
    ignoreEncryption: true,
    updateMetadata: false,
  });
  const pageCount = srcDoc.getPageCount();
  if (pageCount === 0) throw new Error('Uploaded PDF has 0 pages.');

  // Candidate 1: Lossless object-stream optimization + metadata stripping
  onProgress?.(25, 'Running lossless object-stream optimization...');
  const cleanDoc = await PDFDocument.create();
  const copied = await cleanDoc.copyPages(srcDoc, srcDoc.getPageIndices());
  copied.forEach((p) => cleanDoc.addPage(p));
  cleanDoc.setProducer('Asahimas PDF Optimizer');
  cleanDoc.setCreator('');
  cleanDoc.setAuthor('');
  cleanDoc.setSubject('');
  cleanDoc.setKeywords([]);
  const strippedCopiedBytes = await cleanDoc.save({
    useObjectStreams: true,
    objectsPerTick: 100,
  });

  // Candidate 2: Direct metadata strip + object-stream resave
  srcDoc.setProducer('Asahimas PDF Optimizer');
  srcDoc.setCreator('');
  srcDoc.setAuthor('');
  srcDoc.setSubject('');
  srcDoc.setKeywords([]);
  const directResavedBytes = await srcDoc.save({
    useObjectStreams: true,
    objectsPerTick: 100,
  });

  const losslessBytes =
    strippedCopiedBytes.byteLength <= directResavedBytes.byteLength
      ? strippedCopiedBytes
      : directResavedBytes;

  // Candidate 3: Rasterized JPEG re-encoding at selected quality/scale
  const reencodedDoc = await PDFDocument.create();
  reencodedDoc.setProducer('Asahimas PDF Optimizer');

  for (let p = 1; p <= pageCount; p++) {
    onProgress?.(
      35 + Math.round((p / pageCount) * 52),
      `Re-encoding page ${p}/${pageCount} (${preset.label})...`
    );
    const origSize = srcDoc.getPage(p - 1).getSize();
    const rendered = await renderPdfPageToDataUrl(
      originalBytes,
      p,
      preset.scale,
      'image/jpeg',
      preset.quality
    );
    const jpgBytes = dataUrlToUint8Array(rendered.dataUrl);
    const embedded = await reencodedDoc.embedJpg(jpgBytes);
    const pageW = origSize.width > 0 ? origSize.width : rendered.width / preset.scale;
    const pageH = origSize.height > 0 ? origSize.height : rendered.height / preset.scale;
    const outPage = reencodedDoc.addPage([pageW, pageH]);
    outPage.drawImage(embedded, { x: 0, y: 0, width: pageW, height: pageH });
  }

  onProgress?.(92, 'Comparing candidate sizes...');
  const reencodedBytes = await reencodedDoc.save({
    useObjectStreams: true,
    objectsPerTick: 100,
  });

  let finalBytes: Uint8Array;
  let methodUsed: string;

  if (level === 'low') {
    if (reencodedBytes.byteLength < losslessBytes.byteLength && reencodedBytes.byteLength < file.size) {
      finalBytes = reencodedBytes;
      methodUsed = `Image Re-encode (${preset.label})`;
    } else {
      finalBytes = losslessBytes;
      methodUsed = 'Lossless Object-Stream & Metadata Strip';
    }
  } else {
    if (reencodedBytes.byteLength <= losslessBytes.byteLength) {
      finalBytes = reencodedBytes;
      methodUsed = `JPEG Re-encode (${preset.label})`;
    } else {
      finalBytes = losslessBytes;
      methodUsed = 'Object-Stream Optimization (smaller than rasterize)';
    }
  }

  const blob = uint8ToBlob(finalBytes, 'application/pdf');
  const previewImages = await renderPdfBytesPreviewImages(finalBytes, 4);
  const savedBytes = file.size - blob.size;
  const savedPercent = file.size > 0 ? (savedBytes / file.size) * 100 : 0;
  const savedDisplay =
    savedPercent >= 0
      ? `${savedPercent.toFixed(1)}%`
      : `0.0% (+${formatBytes(Math.abs(savedBytes))})`;

  const baseName = stripExtension(file.name);
  return {
    blob,
    fileName: `${baseName}_compressed.pdf`,
    mimeType: 'application/pdf',
    originalSizeBytes: file.size,
    outputSizeBytes: blob.size,
    pageCount,
    previewImages,
    summaryText: `${methodUsed}. Before: ${formatBytes(file.size)} -> After: ${formatBytes(blob.size)} (${savedDisplay} saved).`,
    metrics: [
      { label: 'Before Size', value: formatBytes(file.size) },
      { label: 'After Size', value: formatBytes(blob.size) },
      { label: 'Space Saved %', value: savedDisplay },
      { label: 'Method', value: level.toUpperCase() },
    ],
  };
}

async function handleRepairPdf(input: ToolExecutionInput): Promise<ToolExecutionResult> {
  const { files, onProgress } = input;
  const file = files[0];
  if (!file) throw new Error('Please upload a PDF file to repair.');

  const originalBytes = await file.arrayBuffer();
  const diagnostics: string[] = [];
  diagnostics.push(`File: ${file.name} (${formatBytes(file.size)})`);

  onProgress?.(15, 'Inspecting PDF header & XRef table...');
  const forceRaster = String(input.options.recoveryMode || 'auto') === 'raster-fallback';

  if (!forceRaster) {
    try {
      onProgress?.(35, `Repairing "${file.name}" via native PyMuPDF XRef & stream engine...`);
      const response = await fetch('/api/repair-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/octet-stream' },
        body: originalBytes,
      });

      if (response.ok) {
        const repairedBytes = new Uint8Array(await response.arrayBuffer());
        const outDoc = await PDFDocument.load(repairedBytes, { ignoreEncryption: true }).catch(() => null);
        const pageCount = outDoc ? outDoc.getPageCount() : 1;
        const blob = uint8ToBlob(repairedBytes, 'application/pdf');
        const previewImages = await renderPdfBytesPreviewImages(repairedBytes, 4).catch(() => []);
        onProgress?.(100, 'Done');
        return {
          blob,
          fileName: `${stripExtension(file.name)}_repaired.pdf`,
          mimeType: 'application/pdf',
          originalSizeBytes: file.size,
          outputSizeBytes: blob.size,
          pageCount,
          previewImages,
          summaryText: `Repaired ${pageCount} page(s) via Native PyMuPDF XRef & Stream Repair (${formatBytes(blob.size)}).`,
          previewText: `File: ${file.name} (${formatBytes(file.size)})\nNative PyMuPDF XRef/stream repair succeeded: ${pageCount} page(s) rebuilt (${formatBytes(blob.size)}).`,
          metrics: [
            { label: 'Original Size', value: formatBytes(file.size) },
            { label: 'Repaired Size', value: formatBytes(blob.size) },
            { label: 'Pages Recovered', value: String(pageCount) },
            { label: 'Mode', value: 'PyMuPDF Native Repair' },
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
      // Offline fallback to client-side pdf-lib / pdfjs-dist
    }
  }

  const cleanDoc = await PDFDocument.create();
  cleanDoc.setProducer('Asahimas PDF Repair Engine');
  cleanDoc.setCreator('PT Asahimas Flat Glass Tbk');

  let structuralPages = 0;
  let rasterRecoveredPages = 0;
  let totalExpectedPages = 0;
  let recoveryMode = forceRaster ? 'Visual Page Reconstruction' : 'Structural XRef Rebuild';
  const previewImages: string[] = [];

  let pdfLibLoaded = false;
  if (!forceRaster) {
    try {
      const srcDoc = await PDFDocument.load(originalBytes, {
        ignoreEncryption: true,
        updateMetadata: false,
        throwOnInvalidObject: false,
      });
      totalExpectedPages = srcDoc.getPageCount();
      pdfLibLoaded = totalExpectedPages > 0;
      diagnostics.push(`pdf-lib load succeeded: detected ${totalExpectedPages} page(s).`);

      for (let i = 0; i < totalExpectedPages; i++) {
        onProgress?.(
          25 + Math.round(((i + 1) / totalExpectedPages) * 55),
          `Validating & rebuilding page ${i + 1}/${totalExpectedPages}...`
        );
        try {
          const [copied] = await cleanDoc.copyPages(srcDoc, [i]);
          cleanDoc.addPage(copied);
          structuralPages++;
          diagnostics.push(`Page ${i + 1}: Copied intact via structural tree.`);
        } catch (pageErr) {
          const errMsg = pageErr instanceof Error ? pageErr.message : String(pageErr);
          diagnostics.push(`Page ${i + 1}: Structural copy failed (${errMsg}); attempting pdfjs-dist raster recovery...`);
          const rendered = await renderPdfPageToDataUrl(originalBytes, i + 1, 1.8, 'image/jpeg', 0.92);
          if (previewImages.length < 4) previewImages.push(rendered.dataUrl);
          const jpgBytes = dataUrlToUint8Array(rendered.dataUrl);
          const embedded = await cleanDoc.embedJpg(jpgBytes);
          const page = cleanDoc.addPage([rendered.width / 1.8, rendered.height / 1.8]);
          page.drawImage(embedded, {
            x: 0,
            y: 0,
            width: rendered.width / 1.8,
            height: rendered.height / 1.8,
          });
          rasterRecoveredPages++;
          diagnostics.push(`Page ${i + 1}: Recovered via pdfjs-dist raster reconstruction.`);
        }
      }
      if (rasterRecoveredPages > 0) {
        recoveryMode = 'Hybrid Structural + Raster Recovery';
      }
    } catch (loadErr) {
      const errMsg = loadErr instanceof Error ? loadErr.message : String(loadErr);
      diagnostics.push(`pdf-lib structural parse failed: ${errMsg}`);
      diagnostics.push('Switching to pdfjs-dist tolerant page-by-page stream recovery...');
      recoveryMode = 'pdfjs-dist Tolerant Reconstruction';
    }
  } else {
    diagnostics.push('Forced visual page reconstruction mode requested via options.');
  }

  if (!pdfLibLoaded || cleanDoc.getPageCount() === 0) {
    try {
      const pages = await renderAllPdfPages(file, 200, 1.8);
      for (const p of pages) {
        onProgress?.(
          45 + Math.round((p.pageNumber / Math.max(1, pages.length)) * 45),
          `Recovering page ${p.pageNumber} via pdfjs-dist...`
        );
        if (previewImages.length < 4) previewImages.push(p.dataUrl);
        const embedded = await cleanDoc.embedJpg(dataUrlToUint8Array(p.dataUrl));
        const w = p.width / 1.8;
        const h = p.height / 1.8;
        const page = cleanDoc.addPage([w, h]);
        page.drawImage(embedded, { x: 0, y: 0, width: w, height: h });
        rasterRecoveredPages++;
        diagnostics.push(`Page ${p.pageNumber}: Reconstructed from tolerant render stream (${Math.round(w)}x${Math.round(h)} pt).`);
      }
    } catch (allErr) {
      const msg = allErr instanceof Error ? allErr.message : String(allErr);
      diagnostics.push(`Bulk render failed (${msg}); probing individual page indices...`);
      let consecutiveFailures = 0;
      for (let p = 1; p <= 100; p++) {
        try {
          const rendered = await renderPdfPageToDataUrl(originalBytes, p, 1.8, 'image/jpeg', 0.92);
          consecutiveFailures = 0;
          if (previewImages.length < 4) previewImages.push(rendered.dataUrl);
          const embedded = await cleanDoc.embedJpg(dataUrlToUint8Array(rendered.dataUrl));
          const w = rendered.width / 1.8;
          const h = rendered.height / 1.8;
          const page = cleanDoc.addPage([w, h]);
          page.drawImage(embedded, { x: 0, y: 0, width: w, height: h });
          rasterRecoveredPages++;
          diagnostics.push(`Page ${p}: Recovered individually.`);
        } catch {
          consecutiveFailures++;
          if (consecutiveFailures >= 2 || (rasterRecoveredPages > 0 && consecutiveFailures >= 1)) {
            break;
          }
        }
      }
    }
  }

  const finalPageCount = cleanDoc.getPageCount();
  if (finalPageCount === 0) {
    throw new Error(
      `Unable to repair "${file.name}": no valid PDF header or recoverable page streams found.\n${diagnostics.join('\n')}`
    );
  }

  if (previewImages.length === 0) {
    try {
      const firstPreview = await renderPdfPageToDataUrl(originalBytes, 1, 1.0, 'image/jpeg', 0.8);
      previewImages.push(firstPreview.dataUrl);
    } catch {
      // Optional preview only
    }
  }

  onProgress?.(92, 'Writing clean XRef & trailer...');
  const repairedBytes = await cleanDoc.save({ useObjectStreams: true });
  const blob = uint8ToBlob(repairedBytes, 'application/pdf');
  const baseName = stripExtension(file.name);

  diagnostics.push(`Rebuild complete: ${finalPageCount} page(s), clean XRef table written (${formatBytes(blob.size)}).`);

  return {
    blob,
    fileName: `${baseName}_repaired.pdf`,
    mimeType: 'application/pdf',
    originalSizeBytes: file.size,
    outputSizeBytes: blob.size,
    pageCount: finalPageCount,
    previewImages,
    summaryText: `Repaired ${finalPageCount} page(s) via ${recoveryMode} (${structuralPages} structural, ${rasterRecoveredPages} raster-recovered).`,
    previewText: diagnostics.join('\n'),
    metrics: [
      { label: 'Original Size', value: formatBytes(file.size) },
      { label: 'Repaired Size', value: formatBytes(blob.size) },
      { label: 'Pages Recovered', value: String(finalPageCount) },
      { label: 'Mode', value: recoveryMode },
    ],
  };
}

async function handleOcrPdf(input: ToolExecutionInput): Promise<ToolExecutionResult> {
  const { files, options, onProgress } = input;
  const file = files[0];
  if (!file) throw new Error('Please upload a PDF file for OCR processing.');

  const ocrLanguage = String(options.language || options.ocrLanguage || 'en');
  const originalBytes = await file.arrayBuffer();

  onProgress?.(10, 'Scanning text streams & running local Tesseract OCR where needed...');
  const { pages: extractedPages, ocrUsedPages } = await extractPdfTextWithOcrFallback(file, {
    language: ocrLanguage,
    forceOcr: Boolean(options.forceOcr),
    onPageProgress: (cur, tot, msg) => {
      onProgress?.(10 + Math.round((cur / Math.max(1, tot)) * 30), msg);
    },
  });

  onProgress?.(45, 'Preserving original vector PDF pages & overlaying invisible OCR layer...');
  const outDoc = await PDFDocument.load(originalBytes, { ignoreEncryption: true });
  outDoc.setProducer('Asahimas OCR Searchable PDF Engine');
  outDoc.setCreator('PT Asahimas Flat Glass Tbk');
  outDoc.setSubject(`OCR Searchable PDF (${ocrLanguage})`);
  const helvetica = await outDoc.embedFont(StandardFonts.Helvetica);

  const pages = outDoc.getPages();
  if (pages.length === 0) {
    throw new Error('Could not read any pages from the uploaded PDF.');
  }

  const previewTextBlocks: string[] = [];
  let embeddedTextPages = 0;
  let scannedFallbackPages = 0;
  let totalWords = 0;

  for (let i = 0; i < pages.length; i++) {
    const outPage = pages[i]!;
    const pNum = i + 1;
    onProgress?.(
      45 + Math.round(((i + 1) / pages.length) * 42),
      `Indexing page ${pNum}/${pages.length}...`
    );

    const { width: pageW, height: pageH } = outPage.getSize();
    const ext = extractedPages.find((ep) => ep.pageNumber === pNum);
    const hasRecognizedText = Boolean(ext && ext.items.length > 0 && ext.text.trim().length > 0);

    if (hasRecognizedText && ext) {
      if (ext.usedOcr) {
        scannedFallbackPages++;
        // Overlay invisible searchable text directly on the original scanned page (zero re-rasterization bloat)
        for (const item of ext.items) {
          const cleanStr = sanitizeWinAnsi(item.str).trim();
          if (!cleanStr) continue;
          const size = Math.max(4, Math.min(72, item.fontSize || 10));
          const x = Math.max(0, Math.min(pageW - 4, item.x));
          const y = Math.max(2, Math.min(pageH - size, item.y));
          outPage.drawText(cleanStr, {
            x,
            y,
            size,
            font: helvetica,
            color: rgb(0, 0, 0),
            opacity: 0.01,
          });
        }
      } else {
        // Native vector text already exists on this page — keep 100% untouched!
        embeddedTextPages++;
      }
      const words = ext.text.trim().split(/\s+/).filter(Boolean);
      totalWords += words.length;
      const label = ext.usedOcr
        ? `=== Page ${pNum} (Tesseract LSTM OCR Recognized) ===`
        : `=== Page ${pNum} (Native Vector Text Preserved) ===`;
      previewTextBlocks.push(`${label}\n${ext.text.trim()}`);
    } else {
      scannedFallbackPages++;
      previewTextBlocks.push(`=== Page ${pNum} (Graphic / Blank Scan — Original Preserved) ===`);
    }
  }

  onProgress?.(92, 'Saving compact searchable PDF...');
  const outBytes = await outDoc.save({ useObjectStreams: true });
  const blob = uint8ToBlob(outBytes, 'application/pdf');
  const previewImages = await renderPdfBytesPreviewImages(outBytes, 4);
  const baseName = stripExtension(file.name);

  return {
    blob,
    fileName: `${baseName}_ocr.pdf`,
    mimeType: 'application/pdf',
    originalSizeBytes: file.size,
    outputSizeBytes: blob.size,
    pageCount: pages.length,
    previewText: previewTextBlocks.join('\n\n'),
    previewImages,
    summaryText: `OCR processed ${pages.length} page(s) (${embeddedTextPages} native vector preserved, ${ocrUsedPages.length} Tesseract OCR scanned) without page rasterization (${totalWords} words).`,
    metrics: [
      { label: 'Pages Processed', value: String(pages.length) },
      { label: 'Vector Preserved', value: String(embeddedTextPages) },
      { label: 'OCR Scanned', value: String(scannedFallbackPages) },
      { label: 'Words Indexed', value: String(totalWords) },
    ],
  };
}

export async function runOptimizeTool(input: ToolExecutionInput): Promise<ToolExecutionResult> {
  switch (input.toolId) {
    case 'compress-pdf':
      return handleCompressPdf(input);
    case 'repair-pdf':
      return handleRepairPdf(input);
    case 'ocr-pdf':
      return handleOcrPdf(input);
    default:
      throw new Error(`Unsupported optimize toolId: ${input.toolId}`);
  }
}
