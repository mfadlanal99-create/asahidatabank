import {
  PDFCheckBox,
  PDFDocument,
  PDFDropdown,
  PDFRadioGroup,
  PDFTextField,
  StandardFonts,
  degrees,
  rgb,
} from 'pdf-lib';
import type { AnnotationItem, ToolExecutionInput, ToolExecutionResult } from '@/types/tools';
import {
  hexToRgb01,
  renderPdfBytesPreviewImages,
  sanitizeWinAnsi,
} from '@/utils/pdfRender';
import {
  dataUrlToUint8Array,
  formatBytes,
  parsePageNumberList,
  stripExtension,
  uint8ToBlob,
} from './organizeEngine';

function toPdfRgb(hex: string | undefined, fallback: { r: number; g: number; b: number }) {
  const { r, g, b } = hex ? hexToRgb01(hex) : fallback;
  return rgb(r, g, b);
}

async function handleRotatePdf(input: ToolExecutionInput): Promise<ToolExecutionResult> {
  const { files, options, pageConfigs, onProgress } = input;
  const file = files[0];
  if (!file) throw new Error('Please upload a PDF file to rotate.');

  onProgress?.(20, 'Loading PDF pages...');
  const bytes = await file.arrayBuffer();
  const pdfDoc = await PDFDocument.load(bytes, { ignoreEncryption: true });
  const pages = pdfDoc.getPages();
  const totalPages = pages.length;
  if (totalPages === 0) throw new Error('The uploaded PDF has 0 pages.');

  const hasPerPageRotations = Boolean(pageConfigs && pageConfigs.some((c) => (c.rotation || 0) !== 0));
  let rotatedCount = 0;

  if (hasPerPageRotations && pageConfigs) {
    onProgress?.(55, 'Applying per-page rotations...');
    for (const cfg of pageConfigs) {
      const idx = cfg.originalPageNumber - 1;
      if (idx >= 0 && idx < totalPages && cfg.rotation) {
        const page = pages[idx];
        const orig = page.getRotation().angle || 0;
        const net = (((orig + cfg.rotation) % 360) + 360) % 360;
        page.setRotation(degrees(net));
        rotatedCount++;
      }
    }
  } else {
    const angle = Number(options.rotationAngle || 90);
    const rangeStr = String(options.pageRange || '').trim();
    const targetPages =
      !rangeStr || rangeStr.toLowerCase() === 'all'
        ? Array.from({ length: totalPages }, (_, i) => i + 1)
        : parsePageNumberList(rangeStr, totalPages);

    if (targetPages.length === 0) {
      throw new Error(`No valid page numbers found in "${rangeStr}" (document has ${totalPages} pages).`);
    }

    // Primary path: Stirling-PDF native rotation when rotating all pages
    if (targetPages.length === totalPages) {
      try {
        onProgress?.(45, `Rotating all ${totalPages} page(s) by ${angle}° via Stirling-PDF engine...`);
        const resp = await fetch(`/api/rotate-pdf?angle=${encodeURIComponent(String(angle))}`, {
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
            fileName: `${stripExtension(file.name)}_rotated.pdf`,
            mimeType: 'application/pdf',
            originalSizeBytes: file.size,
            outputSizeBytes: blob.size,
            pageCount: totalPages,
            previewImages,
            summaryText: `Rotated all ${totalPages} page(s) by ${angle}° via Stirling-PDF native engine.`,
            metrics: [
              { label: 'Engine', value: 'Stirling-PDF v3.5' },
              { label: 'Pages Rotated', value: String(totalPages) },
              { label: 'Output Size', value: formatBytes(blob.size) },
            ],
          };
        }
      } catch {
        // Offline fallback to pdf-lib
      }
    }

    onProgress?.(55, `Rotating ${targetPages.length} page(s) by ${angle} degrees...`);
    for (const pNum of targetPages) {
      const page = pages[pNum - 1];
      const orig = page.getRotation().angle || 0;
      const net = (((orig + angle) % 360) + 360) % 360;
      page.setRotation(degrees(net));
      rotatedCount++;
    }
  }

  onProgress?.(90, 'Saving rotated PDF...');
  const outBytes = await pdfDoc.save({ useObjectStreams: true });
  const blob = uint8ToBlob(outBytes, 'application/pdf');
  const previewImages = await renderPdfBytesPreviewImages(outBytes, 4);
  const baseName = stripExtension(file.name);

  return {
    blob,
    fileName: `${baseName}_rotated.pdf`,
    mimeType: 'application/pdf',
    originalSizeBytes: file.size,
    outputSizeBytes: blob.size,
    pageCount: totalPages,
    previewImages,
    summaryText: `Rotated ${rotatedCount} of ${totalPages} page(s).`,
    metrics: [
      { label: 'Total Pages', value: String(totalPages) },
      { label: 'Pages Rotated', value: String(rotatedCount) },
      { label: 'Output Size', value: formatBytes(blob.size) },
    ],
  };
}

async function handlePageNumbers(input: ToolExecutionInput): Promise<ToolExecutionResult> {
  const { files, options, onProgress } = input;
  const file = files[0];
  if (!file) throw new Error('Please upload a PDF file.');

  onProgress?.(20, 'Loading PDF for page numbering...');
  const bytes = await file.arrayBuffer();
  const pdfDoc = await PDFDocument.load(bytes, { ignoreEncryption: true });
  const pages = pdfDoc.getPages();
  const totalPages = pages.length;
  if (totalPages === 0) throw new Error('The uploaded PDF has 0 pages.');

  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const position = String(options.position || 'bottom-center');
  const format = String(options.format || 'Page {n} of {total}');
  const startNumber = Math.floor(Number(options.startNumber ?? 1));
  const fontSize = Math.max(6, Math.min(48, Number(options.fontSize ?? 11)));
  const marginPt = Math.max(8, Math.min(120, Number(options.marginPt ?? 24)));
  const textColor = toPdfRgb(options.color, { r: 0.12, g: 0.16, b: 0.23 });

  // Primary path: Stirling-PDF native page numbering (maps 9-grid position 1..9)
  try {
    const posMap: Record<string, string> = {
      'top-left': '1',
      'top-center': '2',
      'top-right': '3',
      'bottom-left': '7',
      'bottom-center': '8',
      'bottom-right': '9',
    };
    const stPos = posMap[position] || '8';
    const customText = format.replace(/\{n\}/g, '{n}').replace(/\{total\}/g, '{total}');
    const q = new URLSearchParams({
      position: stPos,
      startingNumber: String(startNumber),
      fontSize: String(fontSize),
      customText,
    });
    onProgress?.(45, 'Adding page numbers via Stirling-PDF native engine...');
    const resp = await fetch(`/api/page-numbers?${q.toString()}`, {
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
        fileName: `${stripExtension(file.name)}_numbered.pdf`,
        mimeType: 'application/pdf',
        originalSizeBytes: file.size,
        outputSizeBytes: blob.size,
        pageCount: totalPages,
        previewImages,
        summaryText: `Added page numbers to ${totalPages} page(s) (${position}) via Stirling-PDF native engine.`,
        metrics: [
          { label: 'Engine', value: 'Stirling-PDF v3.5' },
          { label: 'Pages Numbered', value: String(totalPages) },
          { label: 'Output Size', value: formatBytes(blob.size) },
        ],
      };
    }
  } catch {
    // Offline fallback to pdf-lib
  }

  for (let i = 0; i < totalPages; i++) {
    onProgress?.(25 + Math.round(((i + 1) / totalPages) * 65), `Numbering page ${i + 1}/${totalPages}...`);
    const page = pages[i];
    const { width, height } = page.getSize();
    const displayNum = startNumber + i;
    const rawLabel = format
      .replace(/\{n\}/gi, String(displayNum))
      .replace(/\{total\}/gi, String(totalPages));
    const safeLabel = sanitizeWinAnsi(rawLabel);
    const textWidth = font.widthOfTextAtSize(safeLabel, fontSize);

    let x = (width - textWidth) / 2;
    if (position.endsWith('-left')) {
      x = marginPt;
    } else if (position.endsWith('-right')) {
      x = Math.max(marginPt, width - marginPt - textWidth);
    }

    let y = marginPt;
    if (position.startsWith('top-')) {
      y = Math.max(marginPt, height - marginPt - fontSize);
    }

    page.drawText(safeLabel, {
      x,
      y,
      size: fontSize,
      font,
      color: textColor,
    });
  }

  onProgress?.(94, 'Saving numbered PDF...');
  const outBytes = await pdfDoc.save({ useObjectStreams: true });
  const blob = uint8ToBlob(outBytes, 'application/pdf');
  const previewImages = await renderPdfBytesPreviewImages(outBytes, 4);
  const baseName = stripExtension(file.name);

  return {
    blob,
    fileName: `${baseName}_numbered.pdf`,
    mimeType: 'application/pdf',
    originalSizeBytes: file.size,
    outputSizeBytes: blob.size,
    pageCount: totalPages,
    previewImages,
    summaryText: `Added page numbers (${position}, starting at ${startNumber}) across ${totalPages} page(s).`,
    metrics: [
      { label: 'Pages Numbered', value: String(totalPages) },
      { label: 'Position', value: position },
      { label: 'Output Size', value: formatBytes(blob.size) },
    ],
  };
}

async function handleWatermarkPdf(input: ToolExecutionInput): Promise<ToolExecutionResult> {
  const { files, options, onProgress } = input;
  const file = files[0];
  if (!file) throw new Error('Please upload a PDF file to watermark.');

  onProgress?.(20, 'Loading PDF for watermarking...');
  const bytes = await file.arrayBuffer();
  const pdfDoc = await PDFDocument.load(bytes, { ignoreEncryption: true });
  const pages = pdfDoc.getPages();
  const totalPages = pages.length;
  if (totalPages === 0) throw new Error('The uploaded PDF has 0 pages.');

  const font = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const text = sanitizeWinAnsi(String(options.watermarkText || 'ASAHIMAS CONFIDENTIAL'));
  if (!text.trim()) {
    throw new Error('Watermark text cannot be empty.');
  }

  let opacity = Number(options.opacity ?? 0.25);
  if (opacity > 1 && opacity <= 100) opacity = opacity / 100;
  opacity = Math.max(0.05, Math.min(1, opacity));

  const rotation = Number(options.rotation ?? -35);
  const fontSize = Math.max(10, Math.min(140, Number(options.fontSize ?? 42)));
  const watermarkColor = toPdfRgb(options.color, { r: 0.9, g: 0.2, b: 0.18 });
  const layout = String(options.layout || 'center');

  // Primary path: Stirling-PDF native watermark engine
  try {
    const q = new URLSearchParams({
      text,
      fontSize: String(fontSize),
      opacity: String(opacity),
      rotation: String(rotation),
      widthSpacer: layout === 'mosaic-tile' ? '60' : '500',
      heightSpacer: layout === 'mosaic-tile' ? '60' : '500',
    });
    onProgress?.(45, 'Applying watermark via Stirling-PDF native engine...');
    const resp = await fetch(`/api/watermark-pdf?${q.toString()}`, {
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
        fileName: `${stripExtension(file.name)}_watermarked.pdf`,
        mimeType: 'application/pdf',
        originalSizeBytes: file.size,
        outputSizeBytes: blob.size,
        pageCount: totalPages,
        previewImages,
        summaryText: `Stamped "${text}" (${layout}, opacity ${(opacity * 100).toFixed(0)}%) on ${totalPages} page(s) via Stirling-PDF native engine.`,
        metrics: [
          { label: 'Engine', value: 'Stirling-PDF v3.5' },
          { label: 'Pages Stamped', value: String(totalPages) },
          { label: 'Output Size', value: formatBytes(blob.size) },
        ],
      };
    }
  } catch {
    // Offline fallback to pdf-lib
  }

  for (let i = 0; i < totalPages; i++) {
    onProgress?.(25 + Math.round(((i + 1) / totalPages) * 65), `Stamping watermark on page ${i + 1}/${totalPages}...`);
    const page = pages[i];
    const { width, height } = page.getSize();

    if (layout === 'mosaic-tile') {
      const tileSize = Math.max(12, Math.round(fontSize * 0.6));
      const tileWidth = font.widthOfTextAtSize(text, tileSize);
      const stepX = Math.max(tileWidth + 56, width / 2.6);
      const stepY = Math.max(110, height / 3.5);
      const rad = (rotation * Math.PI) / 180;

      for (let cy = stepY * 0.45; cy < height; cy += stepY) {
        for (let cx = stepX * 0.35; cx < width + 40; cx += stepX) {
          const x = cx - (tileWidth / 2) * Math.cos(rad) + (tileSize / 3) * Math.sin(rad);
          const y = cy - (tileWidth / 2) * Math.sin(rad) - (tileSize / 3) * Math.cos(rad);
          page.drawText(text, {
            x,
            y,
            size: tileSize,
            font,
            color: watermarkColor,
            opacity,
            rotate: degrees(rotation),
          });
        }
      }
    } else if (layout === 'top-right') {
      const cornerSize = Math.min(fontSize, 24);
      const textW = font.widthOfTextAtSize(text, cornerSize);
      page.drawText(text, {
        x: Math.max(20, width - textW - 28),
        y: Math.max(20, height - cornerSize - 28),
        size: cornerSize,
        font,
        color: watermarkColor,
        opacity,
      });
    } else if (layout === 'bottom-right') {
      const cornerSize = Math.min(fontSize, 24);
      const textW = font.widthOfTextAtSize(text, cornerSize);
      page.drawText(text, {
        x: Math.max(20, width - textW - 28),
        y: 28,
        size: cornerSize,
        font,
        color: watermarkColor,
        opacity,
      });
    } else {
      // 'center'
      const textW = font.widthOfTextAtSize(text, fontSize);
      const rad = (rotation * Math.PI) / 180;
      const cx = width / 2;
      const cy = height / 2;
      const x = cx - (textW / 2) * Math.cos(rad) + (fontSize / 3) * Math.sin(rad);
      const y = cy - (textW / 2) * Math.sin(rad) - (fontSize / 3) * Math.cos(rad);
      page.drawText(text, {
        x,
        y,
        size: fontSize,
        font,
        color: watermarkColor,
        opacity,
        rotate: degrees(rotation),
      });
    }
  }

  onProgress?.(94, 'Saving watermarked PDF...');
  const outBytes = await pdfDoc.save({ useObjectStreams: true });
  const blob = uint8ToBlob(outBytes, 'application/pdf');
  const previewImages = await renderPdfBytesPreviewImages(outBytes, 4);
  const baseName = stripExtension(file.name);

  return {
    blob,
    fileName: `${baseName}_watermarked.pdf`,
    mimeType: 'application/pdf',
    originalSizeBytes: file.size,
    outputSizeBytes: blob.size,
    pageCount: totalPages,
    previewImages,
    summaryText: `Stamped "${text}" (${layout}, opacity ${(opacity * 100).toFixed(0)}%) on ${totalPages} page(s).`,
    metrics: [
      { label: 'Pages Stamped', value: String(totalPages) },
      { label: 'Layout', value: layout },
      { label: 'Opacity', value: `${Math.round(opacity * 100)}%` },
    ],
  };
}

async function handleCropPdf(input: ToolExecutionInput): Promise<ToolExecutionResult> {
  const { files, options, onProgress } = input;
  const file = files[0];
  if (!file) throw new Error('Please upload a PDF file to crop.');

  const top = Math.max(0, Number(options.topMargin ?? 0));
  const bottom = Math.max(0, Number(options.bottomMargin ?? 0));
  const left = Math.max(0, Number(options.leftMargin ?? 0));
  const right = Math.max(0, Number(options.rightMargin ?? 0));

  const bytes = await file.arrayBuffer();

  // Primary path: Native PyMuPDF cropbox (preserves bookmarks, forms, and vector streams)
  try {
    onProgress?.(30, 'Cropping PDF margins natively via PyMuPDF engine...');
    const specB64 = btoa(JSON.stringify({ top, bottom, left, right, pages: [] }));
    const resp = await fetch('/api/crop-pdf', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/octet-stream',
        'X-File-Ext': '.pdf',
        'X-Crop-Spec': specB64,
      },
      body: bytes,
    });
    if (resp.ok) {
      const outBytes = new Uint8Array(await resp.arrayBuffer());
      const blob = uint8ToBlob(outBytes, 'application/pdf');
      const outDoc = await PDFDocument.load(outBytes, { ignoreEncryption: true });
      const totalPages = outDoc.getPageCount();
      const previewImages = await renderPdfBytesPreviewImages(outBytes, 4);
      onProgress?.(100, 'Done');
      return {
        blob,
        fileName: `${stripExtension(file.name)}_cropped.pdf`,
        mimeType: 'application/pdf',
        originalSizeBytes: file.size,
        outputSizeBytes: blob.size,
        pageCount: totalPages,
        previewImages,
        summaryText: `Cropped ${totalPages} page(s) (T:${top}pt B:${bottom}pt L:${left}pt R:${right}pt) via native PyMuPDF engine.`,
        metrics: [
          { label: 'Engine', value: 'PyMuPDF Native C++' },
          { label: 'Pages Cropped', value: String(totalPages) },
          { label: 'Output Size', value: formatBytes(blob.size) },
        ],
      };
    }
  } catch {
    // Offline fallback to client-side pdf-lib
  }

  onProgress?.(20, 'Loading PDF dimensions...');
  const pdfDoc = await PDFDocument.load(bytes, { ignoreEncryption: true });
  const pages = pdfDoc.getPages();
  const totalPages = pages.length;
  if (totalPages === 0) throw new Error('The uploaded PDF has 0 pages.');

  let finalDims = '';
  for (let i = 0; i < totalPages; i++) {
    onProgress?.(25 + Math.round(((i + 1) / totalPages) * 65), `Cropping page ${i + 1}/${totalPages}...`);
    const page = pages[i];
    const box = page.getMediaBox();
    const newX = box.x + left;
    const newY = box.y + bottom;
    const newW = box.width - left - right;
    const newH = box.height - top - bottom;

    if (newW <= 10 || newH <= 10) {
      throw new Error(
        `Crop margins (${left}+${right} horizontal, ${top}+${bottom} vertical pt) exceed page ${i + 1} dimensions (${Math.round(box.width)}x${Math.round(box.height)} pt). Remaining width and height must be positive.`
      );
    }

    page.setCropBox(newX, newY, newW, newH);
    page.setMediaBox(newX, newY, newW, newH);
    if (i === 0) {
      finalDims = `${Math.round(newW)} x ${Math.round(newH)} pt`;
    }
  }

  onProgress?.(94, 'Saving cropped PDF...');
  const outBytes = await pdfDoc.save({ useObjectStreams: true });
  const blob = uint8ToBlob(outBytes, 'application/pdf');
  const previewImages = await renderPdfBytesPreviewImages(outBytes, 4);
  const baseName = stripExtension(file.name);

  return {
    blob,
    fileName: `${baseName}_cropped.pdf`,
    mimeType: 'application/pdf',
    originalSizeBytes: file.size,
    outputSizeBytes: blob.size,
    pageCount: totalPages,
    previewImages,
    summaryText: `Cropped ${totalPages} page(s) by T:${top}pt B:${bottom}pt L:${left}pt R:${right}pt (page 1 size: ${finalDims}).`,
    metrics: [
      { label: 'Pages Cropped', value: String(totalPages) },
      { label: 'New Size (P1)', value: finalDims },
      { label: 'Output Size', value: formatBytes(blob.size) },
    ],
  };
}

async function drawAnnotationOnPage(
  pdfDoc: PDFDocument,
  ann: AnnotationItem,
  helvetica: Awaited<ReturnType<PDFDocument['embedFont']>>,
  helveticaBold: Awaited<ReturnType<PDFDocument['embedFont']>>,
  fallbackSignatureUrl?: string
): Promise<boolean> {
  const pages = pdfDoc.getPages();
  const pageIdx = ann.pageNumber - 1;
  if (pageIdx < 0 || pageIdx >= pages.length) return false;

  const page = pages[pageIdx];
  const { width, height } = page.getSize();
  const x = (Math.max(0, Math.min(100, ann.xPercent)) / 100) * width;
  const yTop = height - (Math.max(0, Math.min(100, ann.yPercent)) / 100) * height;
  const boxW = ((ann.widthPercent ?? 22) / 100) * width;
  const boxH = ((ann.heightPercent ?? 6) / 100) * height;

  if (ann.type === 'text') {
    const safeText = sanitizeWinAnsi(ann.text || '');
    if (!safeText.trim()) return false;
    const fontSize = Math.max(7, Math.min(72, ann.fontSize ?? 13));
    const annColor = toPdfRgb(ann.color, { r: 0.06, g: 0.3, b: 0.51 });
    page.drawText(safeText, {
      x: Math.min(x, width - 12),
      y: Math.max(8, yTop - fontSize),
      size: fontSize,
      font: helveticaBold,
      color: annColor,
    });
    return true;
  }

  if (ann.type === 'rect') {
    const annColor = toPdfRgb(ann.color, { r: 0.9, g: 0.2, b: 0.18 });
    page.drawRectangle({
      x,
      y: Math.max(2, yTop - boxH),
      width: Math.max(8, boxW),
      height: Math.max(8, boxH),
      borderColor: annColor,
      borderWidth: 2,
      color: annColor,
      opacity: 0.08,
      borderOpacity: 0.95,
    });
    return true;
  }

  if (ann.type === 'highlight') {
    const annColor = toPdfRgb(ann.color, { r: 0.98, g: 0.8, b: 0.08 });
    page.drawRectangle({
      x,
      y: Math.max(2, yTop - boxH),
      width: Math.max(8, boxW),
      height: Math.max(8, boxH),
      color: annColor,
      opacity: 0.36,
    });
    return true;
  }

  if (ann.type === 'signature') {
    const dataUrl = ann.imageDataUrl || fallbackSignatureUrl;
    if (!dataUrl) return false;
    const imgBytes = dataUrlToUint8Array(dataUrl);
    const isPng = dataUrl.toLowerCase().includes('image/png');
    const embedded = isPng ? await pdfDoc.embedPng(imgBytes) : await pdfDoc.embedJpg(imgBytes);
    page.drawImage(embedded, {
      x,
      y: Math.max(2, yTop - boxH),
      width: Math.max(24, boxW),
      height: Math.max(16, boxH),
    });
    return true;
  }

  return false;
}

async function handleEditPdf(input: ToolExecutionInput): Promise<ToolExecutionResult> {
  const { files, options, annotations, signatureDataUrl, onProgress } = input;
  const file = files[0];
  if (!file) throw new Error('Please upload a PDF file to edit.');

  onProgress?.(20, 'Loading PDF for annotation & editing...');
  const bytes = await file.arrayBuffer();
  const pdfDoc = await PDFDocument.load(bytes, { ignoreEncryption: true });
  const pages = pdfDoc.getPages();
  const totalPages = pages.length;
  if (totalPages === 0) throw new Error('The uploaded PDF has 0 pages.');

  const helvetica = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const helveticaBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  let appliedCount = 0;

  if (annotations && annotations.length > 0) {
    for (let i = 0; i < annotations.length; i++) {
      onProgress?.(
        25 + Math.round(((i + 1) / annotations.length) * 45),
        `Applying annotation ${i + 1}/${annotations.length}...`
      );
      const ok = await drawAnnotationOnPage(pdfDoc, annotations[i], helvetica, helveticaBold, signatureDataUrl);
      if (ok) appliedCount++;
    }
  }

  const headerText = sanitizeWinAnsi(String(options.headerText || '').trim());
  const footerText = sanitizeWinAnsi(String(options.footerText || '').trim());
  const annotationText = sanitizeWinAnsi(String(options.annotationText || '').trim());

  if (headerText || footerText) {
    onProgress?.(75, 'Applying header/footer text...');
    for (const page of pages) {
      const { width, height } = page.getSize();
      if (headerText) {
        const w = helvetica.widthOfTextAtSize(headerText, 9.5);
        page.drawText(headerText, {
          x: Math.max(24, (width - w) / 2),
          y: height - 22,
          size: 9.5,
          font: helvetica,
          color: rgb(0.28, 0.34, 0.41),
        });
        appliedCount++;
      }
      if (footerText) {
        const w = helvetica.widthOfTextAtSize(footerText, 9.5);
        page.drawText(footerText, {
          x: Math.max(24, (width - w) / 2),
          y: 16,
          size: 9.5,
          font: helvetica,
          color: rgb(0.28, 0.34, 0.41),
        });
        appliedCount++;
      }
    }
  }

  if (annotationText && (!annotations || annotations.length === 0)) {
    const targetPageNum = Math.max(1, Math.min(totalPages, Number(options.targetPage || 1)));
    const targetPage = pages[targetPageNum - 1];
    const { width, height } = targetPage.getSize();
    const noteSize = Math.max(8, Math.min(36, Number(options.fontSize ?? 12)));
    const noteColor = toPdfRgb(options.color, { r: 0.9, g: 0.2, b: 0.18 });
    const noteW = Math.min(280, width - 72);
    const noteH = Math.max(34, noteSize + 22);
    const noteX = 36;
    const noteY = height - 86;

    targetPage.drawRectangle({
      x: noteX,
      y: noteY,
      width: noteW,
      height: noteH,
      color: rgb(0.99, 0.97, 0.88),
      borderColor: noteColor,
      borderWidth: 1.5,
    });
    targetPage.drawText(annotationText.slice(0, 72), {
      x: noteX + 10,
      y: noteY + Math.round((noteH - noteSize) / 2) + 2,
      size: noteSize,
      font: helveticaBold,
      color: noteColor,
    });
    appliedCount++;
  }

  onProgress?.(94, 'Saving edited PDF...');
  const outBytes = await pdfDoc.save({ useObjectStreams: true });
  const blob = uint8ToBlob(outBytes, 'application/pdf');
  const previewImages = await renderPdfBytesPreviewImages(outBytes, 4);
  const baseName = stripExtension(file.name);

  return {
    blob,
    fileName: `${baseName}_edited.pdf`,
    mimeType: 'application/pdf',
    originalSizeBytes: file.size,
    outputSizeBytes: blob.size,
    pageCount: totalPages,
    previewImages,
    summaryText: `Applied ${appliedCount} edit/annotation element(s) across ${totalPages}-page PDF.`,
    metrics: [
      { label: 'Total Pages', value: String(totalPages) },
      { label: 'Edits Applied', value: String(appliedCount) },
      { label: 'Output Size', value: formatBytes(blob.size) },
    ],
  };
}

async function handlePdfForms(input: ToolExecutionInput): Promise<ToolExecutionResult> {
  const { files, options, onProgress } = input;
  const file = files[0];
  if (!file) throw new Error('Please upload a PDF file.');

  onProgress?.(20, 'Inspecting AcroForm fields...');
  const bytes = await file.arrayBuffer();
  const pdfDoc = await PDFDocument.load(bytes, { ignoreEncryption: true });
  const pages = pdfDoc.getPages();
  if (pages.length === 0) throw new Error('The uploaded PDF has 0 pages.');

  const form = pdfDoc.getForm();
  const initialFields = form.getFields();
  const initialNames = initialFields.map((f) => `${f.getName()} (${f.constructor.name})`);

  const helvetica = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const helveticaBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const hasField = (name: string): boolean => {
    try {
      form.getField(name);
      return true;
    } catch {
      return false;
    }
  };

  const missingTemplateFields = ['inspectorName', 'department', 'inspectionDate', 'qcPassed', 'notes'].some(
    (n) => !hasField(n)
  );
  const shouldAddTemplate =
    (Boolean(options.addTemplateFields) && missingTemplateFields) || initialFields.length === 0;
  const createdNames: string[] = [];

  if (shouldAddTemplate) {
    onProgress?.(40, 'Adding Asahimas QC Approval AcroForm fields...');
    const page1 = pages[0];
    const { width } = page1.getSize();
    const boxX = 36;
    const boxY = 38;
    const boxW = Math.min(520, width - 72);
    const boxH = 196;

    page1.drawRectangle({
      x: boxX,
      y: boxY,
      width: boxW,
      height: boxH,
      color: rgb(0.97, 0.98, 0.99),
      borderColor: rgb(0.06, 0.3, 0.51),
      borderWidth: 1.5,
    });

    page1.drawRectangle({
      x: boxX,
      y: boxY + boxH - 26,
      width: boxW,
      height: 26,
      color: rgb(0.06, 0.3, 0.51),
    });

    page1.drawText(sanitizeWinAnsi('PT ASAHIMAS FLAT GLASS TBK - QC APPROVAL FORM'), {
      x: boxX + 10,
      y: boxY + boxH - 18,
      size: 10,
      font: helveticaBold,
      color: rgb(1, 1, 1),
    });

    const drawFieldLabel = (label: string, y: number) => {
      page1.drawText(sanitizeWinAnsi(label), {
        x: boxX + 12,
        y,
        size: 9,
        font: helveticaBold,
        color: rgb(0.15, 0.2, 0.28),
      });
    };

    if (!hasField('inspectorName')) {
      drawFieldLabel('Inspector Name:', boxY + 144);
      const f = form.createTextField('inspectorName');
      f.addToPage(page1, { x: boxX + 115, y: boxY + 138, width: boxW - 130, height: 18 });
      createdNames.push('inspectorName');
    }

    if (!hasField('department')) {
      drawFieldLabel('Department:', boxY + 118);
      const f = form.createTextField('department');
      f.addToPage(page1, { x: boxX + 115, y: boxY + 112, width: 180, height: 18 });
      createdNames.push('department');
    }

    if (!hasField('inspectionDate')) {
      page1.drawText(sanitizeWinAnsi('Date:'), {
        x: boxX + 310,
        y: boxY + 118,
        size: 9,
        font: helveticaBold,
        color: rgb(0.15, 0.2, 0.28),
      });
      const f = form.createTextField('inspectionDate');
      f.addToPage(page1, { x: boxX + 345, y: boxY + 112, width: boxW - 360, height: 18 });
      createdNames.push('inspectionDate');
    }

    if (!hasField('qcPassed')) {
      drawFieldLabel('QC Passed:', boxY + 92);
      const cb = form.createCheckBox('qcPassed');
      cb.addToPage(page1, { x: boxX + 115, y: boxY + 88, width: 15, height: 15 });
      createdNames.push('qcPassed');
    }

    if (!hasField('notes')) {
      drawFieldLabel('Inspection Notes:', boxY + 66);
      const f = form.createTextField('notes');
      f.enableMultiline();
      f.addToPage(page1, { x: boxX + 115, y: boxY + 14, width: boxW - 130, height: 64 });
      createdNames.push('notes');
    }
  }

  onProgress?.(68, 'Filling form values...');
  const valueMap: Record<string, string> = {
    inspectorname: sanitizeWinAnsi(String(options.inspectorName ?? '')),
    inspector: sanitizeWinAnsi(String(options.inspectorName ?? '')),
    department: sanitizeWinAnsi(String(options.department ?? '')),
    dept: sanitizeWinAnsi(String(options.department ?? '')),
    inspectiondate: sanitizeWinAnsi(
      String(options.inspectionDate ?? (shouldAddTemplate ? new Date().toISOString().slice(0, 10) : ''))
    ),
    date: sanitizeWinAnsi(String(options.inspectionDate ?? '')),
    notes: sanitizeWinAnsi(String(options.notes ?? '')),
    remarks: sanitizeWinAnsi(String(options.notes ?? '')),
  };

  const qcPassedVal = options.qcPassed;
  const filledFields: string[] = [];
  const allFields = form.getFields();

  for (const field of allFields) {
    const rawName = field.getName();
    const norm = rawName.toLowerCase().replace(/[^a-z0-9]/g, '');
    const customDynVal = options[`field_${rawName}`];

    if (field instanceof PDFTextField) {
      const val =
        customDynVal !== undefined
          ? sanitizeWinAnsi(String(customDynVal))
          : valueMap[norm];
      if (val !== undefined && val !== '') {
        field.setText(val);
        filledFields.push(`${rawName}="${val}"`);
      }
    } else if (field instanceof PDFCheckBox) {
      if (customDynVal !== undefined) {
        if (customDynVal === true || customDynVal === 'true') {
          field.check();
          filledFields.push(`${rawName}=CHECKED`);
        } else {
          field.uncheck();
          filledFields.push(`${rawName}=UNCHECKED`);
        }
      } else if (norm === 'qcpassed' || norm === 'approved' || norm === 'passed' || allFields.length <= 6) {
        if (qcPassedVal === true || qcPassedVal === 'true') {
          field.check();
          filledFields.push(`${rawName}=CHECKED`);
        } else if (qcPassedVal === false || qcPassedVal === 'false') {
          field.uncheck();
          filledFields.push(`${rawName}=UNCHECKED`);
        }
      }
    } else if (field instanceof PDFDropdown && typeof customDynVal === 'string' && customDynVal) {
      try {
        field.select(customDynVal);
        filledFields.push(`${rawName}="${customDynVal}"`);
      } catch {
        // ignore invalid option
      }
    } else if (field instanceof PDFRadioGroup && typeof customDynVal === 'string' && customDynVal) {
      try {
        field.select(customDynVal);
        filledFields.push(`${rawName}="${customDynVal}"`);
      } catch {
        // ignore invalid option
      }
    }
  }

  try {
    form.updateFieldAppearances(helvetica);
  } catch {
    // Some third-party PDF form widgets have non-standard appearance streams; ignore cleanly
  }

  const flatten = Boolean(options.flatten);
  if (flatten) {
    onProgress?.(85, 'Flattening AcroForm fields...');
    form.flatten();
  }

  onProgress?.(94, 'Saving PDF form...');
  const outBytes = await pdfDoc.save({ useObjectStreams: true });
  const blob = uint8ToBlob(outBytes, 'application/pdf');
  const previewImages = await renderPdfBytesPreviewImages(outBytes, 4);
  const baseName = stripExtension(file.name);

  const reportLines = [
    `AcroForm Inspection Report: ${file.name}`,
    `Initially Detected Fields (${initialNames.length}): ${initialNames.length ? initialNames.join(', ') : 'None'}`,
    `Template Fields Created (${createdNames.length}): ${createdNames.length ? createdNames.join(', ') : 'None'}`,
    `Fields Filled (${filledFields.length}): ${filledFields.length ? filledFields.join(', ') : 'None'}`,
    `Form State: ${flatten ? 'Flattened (read-only)' : 'Editable AcroForm'}`,
  ];

  return {
    blob,
    fileName: `${baseName}_form.pdf`,
    mimeType: 'application/pdf',
    originalSizeBytes: file.size,
    outputSizeBytes: blob.size,
    pageCount: pages.length,
    previewImages,
    summaryText: `${allFields.length} field(s) processed (${filledFields.length} filled, ${flatten ? 'flattened' : 'editable'}).`,
    previewText: reportLines.join('\n'),
    metrics: [
      { label: 'Total Fields', value: String(allFields.length) },
      { label: 'Fields Filled', value: String(filledFields.length) },
      { label: 'State', value: flatten ? 'Flattened' : 'Editable' },
    ],
  };
}

export interface InspectedFormField {
  name: string;
  kind: 'text' | 'checkbox' | 'dropdown';
  value: string | boolean;
  options?: string[];
}

export async function inspectPdfFormFields(file: File): Promise<InspectedFormField[]> {
  try {
    const bytes = await file.arrayBuffer();
    const pdfDoc = await PDFDocument.load(bytes, { ignoreEncryption: true });
    const form = pdfDoc.getForm();
    const fields = form.getFields();
    const out: InspectedFormField[] = [];
    for (const f of fields) {
      const name = f.getName();
      if (f instanceof PDFTextField) {
        out.push({ name, kind: 'text', value: f.getText() ?? '' });
      } else if (f instanceof PDFCheckBox) {
        out.push({ name, kind: 'checkbox', value: f.isChecked() });
      } else if (f instanceof PDFDropdown) {
        const selected = f.getSelected();
        out.push({
          name,
          kind: 'dropdown',
          value: selected[0] ?? '',
          options: f.getOptions(),
        });
      }
    }
    return out;
  } catch {
    return [];
  }
}

export async function runEditTool(input: ToolExecutionInput): Promise<ToolExecutionResult> {
  switch (input.toolId) {
    case 'rotate-pdf':
      return handleRotatePdf(input);
    case 'page-numbers':
      return handlePageNumbers(input);
    case 'watermark-pdf':
      return handleWatermarkPdf(input);
    case 'crop-pdf':
      return handleCropPdf(input);
    case 'edit-pdf':
      return handleEditPdf(input);
    case 'pdf-forms':
      return handlePdfForms(input);
    default:
      throw new Error(`Unsupported edit toolId: ${input.toolId}`);
  }
}
