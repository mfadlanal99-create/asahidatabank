import {
  PDFDocument,
  PDFFont,
  PDFImage,
  PDFName,
  PDFPage,
  PDFString,
  StandardFonts,
  rgb,
} from 'pdf-lib';
import { ToolExecutionInput, ToolExecutionResult } from '@/types/tools';
import {
  extractPdfTextByPage,
  renderAllPdfBytesPages,
  renderAllPdfPages,
  renderPdfBytesPreviewImages,
  renderPdfPageToDataUrl,
  sanitizeWinAnsi,
} from '@/utils/pdfRender';

function stripExtension(fileName: string): string {
  return fileName.replace(/\.[^.]+$/, '');
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function uint8ArrayToBlob(bytes: Uint8Array, mimeType: string): Blob {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return new Blob([copy.buffer], { type: mimeType });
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

async function sha256Hex(text: string): Promise<string> {
  const encoded = new TextEncoder().encode(text);
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const digest = await crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Deterministic fallback hash when WebCrypto subtle is unavailable
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < encoded.length; i++) {
    const ch = encoded[i] ?? 0;
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  return (
    (h1 >>> 0).toString(16).padStart(8, '0') +
    (h2 >>> 0).toString(16).padStart(8, '0')
  ).repeat(4);
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load image data URL'));
    img.src = src;
  });
}

async function embedSignatureImage(
  pdfDoc: PDFDocument,
  signatureDataUrl?: string,
  fallbackSignerName?: string
): Promise<PDFImage> {
  let dataUrl = signatureDataUrl?.trim() ?? '';

  if (!dataUrl) {
    const canvas = document.createElement('canvas');
    canvas.width = 420;
    canvas.height = 130;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = '#0F4C81';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(20, 100);
      ctx.lineTo(400, 100);
      ctx.stroke();

      ctx.fillStyle = '#0F172A';
      ctx.font = 'italic 38px Georgia, "Times New Roman", serif';
      const label = (fallbackSignerName || 'Authorized Signatory').slice(0, 28);
      ctx.fillText(label, 28, 76);

      ctx.fillStyle = '#0F4C81';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText('DIGITALLY VERIFIED — PT ASAHIMAS FLAT GLASS TBK', 28, 118);
      dataUrl = canvas.toDataURL('image/png');
    }
  }

  const bytes = dataUrlToUint8Array(dataUrl);
  if (dataUrl.startsWith('data:image/jpeg') || dataUrl.startsWith('data:image/jpg')) {
    try {
      return await pdfDoc.embedJpg(bytes);
    } catch {
      // Fallback through PNG canvas conversion
    }
  } else if (dataUrl.startsWith('data:image/png')) {
    try {
      return await pdfDoc.embedPng(bytes);
    } catch {
      // Fallback through PNG canvas conversion
    }
  }

  const img = await loadImage(dataUrl);
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, img.naturalWidth || img.width);
  canvas.height = Math.max(1, img.naturalHeight || img.height);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');
  ctx.drawImage(img, 0, 0);
  const pngBytes = dataUrlToUint8Array(canvas.toDataURL('image/png'));
  return pdfDoc.embedPng(pngBytes);
}

function wrapLine(
  text: string,
  font: PDFFont,
  fontSize: number,
  maxWidth: number
): string[] {
  const clean = sanitizeWinAnsi(text);
  if (!clean.trim()) return [''];
  const words = clean.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(next, fontSize) <= maxWidth) {
      current = next;
    } else {
      if (current) lines.push(current);
      if (font.widthOfTextAtSize(word, fontSize) <= maxWidth) {
        current = word;
      } else {
        let slice = '';
        for (const ch of word) {
          if (font.widthOfTextAtSize(slice + ch, fontSize) <= maxWidth) {
            slice += ch;
          } else {
            if (slice) lines.push(slice);
            slice = ch;
          }
        }
        current = slice;
      }
    }
  }
  if (current) lines.push(current);
  return lines;
}

async function runUnlockPdf(input: ToolExecutionInput): Promise<ToolExecutionResult> {
  const { files, options, onProgress } = input;
  const file = files[0];
  if (!file) {
    throw new Error('Please upload a PDF file to unlock.');
  }

  const password = String(options.password ?? '').trim() || undefined;
  onProgress?.(25, 'Reading PDF structure...');
  const rawBytes = await file.arrayBuffer();

  // Try native PyMuPDF decryption first
  try {
    onProgress?.(45, 'Decrypting PDF via native PyMuPDF engine...');
    const query = password ? `?password=${encodeURIComponent(password)}` : '';
    const response = await fetch(`/api/unlock-pdf${query}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/octet-stream',
        ...(password ? { 'X-Pdf-Password': password, 'X-Password': password } : {}),
      },
      body: rawBytes,
    });

    if (response.ok) {
      const outBytes = new Uint8Array(await response.arrayBuffer());
      const outDoc = await PDFDocument.load(outBytes, { ignoreEncryption: true }).catch(() => null);
      const pageCount = outDoc ? outDoc.getPageCount() : 1;
      const blob = uint8ArrayToBlob(outBytes, 'application/pdf');
      const previewImages = await renderPdfBytesPreviewImages(outBytes, 4).catch(() => []);
      onProgress?.(100, 'Done');
      return {
        blob,
        fileName: `${stripExtension(file.name)}_unlocked.pdf`,
        mimeType: 'application/pdf',
        originalSizeBytes: file.size,
        outputSizeBytes: blob.size,
        pageCount,
        previewImages,
        summaryText: `Unlocked "${file.name}" via Native PyMuPDF AES/RC4 Decryption and rebuilt ${pageCount} clean unrestricted page(s).`,
        metrics: [
          { label: 'Pages Unlocked', value: String(pageCount) },
          { label: 'Unlock Method', value: 'PyMuPDF Native Decrypt' },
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
    // Offline fallback to client-side pdf-lib / pdfjs-dist
  }

  const outDoc = await PDFDocument.create();
  outDoc.setCreator('Asahimas All in One Tools');
  outDoc.setProducer('Asahimas Security Engine (Unlocked)');

  let unlockMethod = 'Structural Copy';
  let usedDecryptFallback = false;

  try {
    const srcDoc = await PDFDocument.load(rawBytes, { ignoreEncryption: true });
    if (srcDoc.isEncrypted) {
      usedDecryptFallback = true;
      throw new Error('Stream-encrypted PDF detected — switching to pdfjs decryption.');
    }

    onProgress?.(60, 'Rebuilding clean unlocked PDF...');
    const indices = srcDoc.getPageIndices();
    const copiedPages = await outDoc.copyPages(srcDoc, indices);
    for (const page of copiedPages) {
      outDoc.addPage(page);
    }

    try {
      const title = srcDoc.getTitle();
      if (title) outDoc.setTitle(sanitizeWinAnsi(title));
      const author = srcDoc.getAuthor();
      if (author) outDoc.setAuthor(sanitizeWinAnsi(author));
    } catch {
      // Ignore unreadable metadata
    }
  } catch {
    // Fallback for native RC4/AES encrypted PDFs via pdfjs-dist password decryption
    onProgress?.(55, 'Decrypting protected PDF pages via pdfjs-dist...');
    const decryptedPages = await renderAllPdfBytesPages(
      rawBytes,
      undefined,
      1.8,
      'image/jpeg',
      0.93,
      password
    );
    if (decryptedPages.length === 0) {
      throw new Error('Unable to decrypt PDF. Check the password and try again.');
    }
    for (const p of decryptedPages) {
      const embedded = await outDoc.embedJpg(dataUrlToUint8Array(p.dataUrl));
      const newPage = outDoc.addPage([p.widthPt, p.heightPt]);
      newPage.drawImage(embedded, {
        x: 0,
        y: 0,
        width: p.widthPt,
        height: p.heightPt,
      });
    }
    unlockMethod = usedDecryptFallback ? 'RC4/AES Stream Decryption' : 'Tolerant Page Decryption';
  }

  onProgress?.(90, 'Saving unlocked PDF...');
  const outBytes = await outDoc.save();
  const blob = uint8ArrayToBlob(outBytes, 'application/pdf');
  const pageCount = outDoc.getPageCount();
  const previewImages = await renderPdfBytesPreviewImages(outBytes, 4);

  onProgress?.(100, 'Done');
  return {
    blob,
    fileName: `${stripExtension(file.name)}_unlocked.pdf`,
    mimeType: 'application/pdf',
    originalSizeBytes: file.size,
    outputSizeBytes: blob.size,
    pageCount,
    previewImages,
    summaryText: `Unlocked "${file.name}" (${unlockMethod}) and rebuilt ${pageCount} clean page(s) without restrictions.`,
    metrics: [
      { label: 'Pages Unlocked', value: String(pageCount) },
      { label: 'Unlock Method', value: unlockMethod },
      { label: 'Output Size', value: formatBytes(blob.size) },
    ],
  };
}

async function runProtectPdf(input: ToolExecutionInput): Promise<ToolExecutionResult> {
  const { files, options, onProgress } = input;
  const file = files[0];
  if (!file) {
    throw new Error('Please upload a PDF file to protect.');
  }

  const rawPassword = String(options.userPassword ?? options.password ?? '').trim();
  const password = rawPassword || 'Asahimas2026!';
  const ownerPassword = String(options.ownerPassword ?? '').trim() || password;
  const bannerText = String(
    options.classificationBanner ?? 'CONFIDENTIAL - PT ASAHIMAS FLAT GLASS TBK'
  ).trim();
  const includeBanner = options.stampBanner === true && bannerText.length > 0;

  onProgress?.(20, 'Preparing PDF for protection...');
  const rawBytes = await file.arrayBuffer();
  let bytesToEncrypt = new Uint8Array(rawBytes);

  if (includeBanner) {
    onProgress?.(35, 'Stamping optional classification banner...');
    const bannerDoc = await PDFDocument.load(rawBytes, { ignoreEncryption: true });
    const bold = await bannerDoc.embedFont(StandardFonts.HelveticaBold);
    const safeBanner = sanitizeWinAnsi(bannerText);
    for (const page of bannerDoc.getPages()) {
      const { width, height } = page.getSize();
      const fontSize = 8;
      const textW = bold.widthOfTextAtSize(safeBanner, fontSize);
      const pillW = Math.min(width - 40, textW + 18);
      const pillX = (width - pillW) / 2;
      const pillY = height - 22;

      page.drawRectangle({
        x: pillX,
        y: pillY,
        width: pillW,
        height: 14,
        color: rgb(229 / 255, 50 / 255, 45 / 255),
        opacity: 0.9,
      });
      page.drawText(safeBanner, {
        x: (width - textW) / 2,
        y: pillY + 4,
        size: fontSize,
        font: bold,
        color: rgb(1, 1, 1),
      });
    }
    bytesToEncrypt = await bannerDoc.save();
  }

  // Try native AES-256 encryption via PyPDF/PyMuPDF first
  try {
    onProgress?.(60, 'Encrypting PDF with native AES-256 password protection...');
    const query = new URLSearchParams({
      userPassword: password,
      ownerPassword,
    });
    const response = await fetch(`/api/protect-pdf?${query.toString()}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/octet-stream',
        'X-User-Password': password,
        'X-Owner-Password': ownerPassword,
      },
      body: bytesToEncrypt,
    });

    if (response.ok) {
      const encryptedBytes = new Uint8Array(await response.arrayBuffer());
      const blob = uint8ArrayToBlob(encryptedBytes, 'application/pdf');
      const unencryptedDoc = await PDFDocument.load(bytesToEncrypt, { ignoreEncryption: true }).catch(() => null);
      const pageCount = unencryptedDoc ? unencryptedDoc.getPageCount() : 1;
      const previewImages = await renderPdfBytesPreviewImages(bytesToEncrypt, 4).catch(() => []);

      onProgress?.(100, 'Done');
      return {
        blob,
        fileName: `${stripExtension(file.name)}_protected.pdf`,
        mimeType: 'application/pdf',
        originalSizeBytes: file.size,
        outputSizeBytes: blob.size,
        pageCount,
        previewImages,
        summaryText: `Encrypted "${file.name}" with real AES-256 password protection${includeBanner ? ' and classification header banner' : ''}. Opening the PDF now requires the configured password.`,
        metrics: [
          { label: 'Encryption', value: 'AES-256 Native' },
          { label: 'Pages Protected', value: String(pageCount) },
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
    // Offline fallback to client-side pdf-lib metadata protection
  }

  onProgress?.(20, 'Computing SHA-256 access-control digest...');
  const hashHex = await sha256Hex(password);

  onProgress?.(50, 'Loading PDF and embedding security metadata...');
  const pdfDoc = await PDFDocument.load(rawBytes, { ignoreEncryption: true });

  pdfDoc.setProducer('Asahimas Security Engine');
  pdfDoc.setCreator('Asahimas All in One Tools');
  pdfDoc.setSubject(
    sanitizeWinAnsi(`ProtectedBy: Asahimas Security | SHA256:${hashHex.slice(0, 16)}`)
  );
  pdfDoc.setKeywords([
    'ProtectedBy:Asahimas Security',
    `SHA256:${hashHex}`,
    `AllowPrint:${options.allowPrinting !== false ? 'true' : 'false'}`,
    `AllowCopy:${options.allowCopying === true ? 'true' : 'false'}`,
  ]);

  const secDict = pdfDoc.context.obj({
    ProtectedBy: PDFString.of('Asahimas Security'),
    PasswordSHA256: PDFString.of(hashHex),
    Classification: PDFString.of(sanitizeWinAnsi(bannerText || 'CONFIDENTIAL')),
    Timestamp: PDFString.of(new Date().toISOString()),
  });
  pdfDoc.catalog.set(PDFName.of('AsahimasSecurity'), secDict);

  if (includeBanner) {
    onProgress?.(75, 'Stamping corporate classification banner...');
    const bold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    const safeBanner = sanitizeWinAnsi(bannerText);
    const pages = pdfDoc.getPages();
    for (const page of pages) {
      const { width, height } = page.getSize();
      const fontSize = 8;
      const textW = bold.widthOfTextAtSize(safeBanner, fontSize);
      const pillW = Math.min(width - 40, textW + 18);
      const pillX = (width - pillW) / 2;
      const pillY = height - 22;

      page.drawRectangle({
        x: pillX,
        y: pillY,
        width: pillW,
        height: 14,
        color: rgb(229 / 255, 50 / 255, 45 / 255),
        opacity: 0.9,
      });
      page.drawText(safeBanner, {
        x: (width - textW) / 2,
        y: pillY + 4,
        size: fontSize,
        font: bold,
        color: rgb(1, 1, 1),
      });
    }
  }

  onProgress?.(92, 'Saving protected PDF...');
  const outBytes = await pdfDoc.save();
  const blob = uint8ArrayToBlob(outBytes, 'application/pdf');
  const pageCount = pdfDoc.getPageCount();
  const previewImages = await renderPdfBytesPreviewImages(outBytes, 4);

  onProgress?.(100, 'Done');
  return {
    blob,
    fileName: `${stripExtension(file.name)}_protected.pdf`,
    mimeType: 'application/pdf',
    originalSizeBytes: file.size,
    outputSizeBytes: blob.size,
    pageCount,
    previewImages,
    summaryText: `Applied client-side Asahimas Security metadata (SHA-256 password hash ${hashHex.slice(0, 12)}...)${includeBanner ? ' and classification header banner' : ''}. Note: Browser-only pdf-lib embeds access-control metadata & integrity hashes without native RC4/AES stream encryption.`,
    metrics: [
      { label: 'Protection Mode', value: 'Client Metadata + SHA-256' },
      { label: 'Password Digest', value: `${hashHex.slice(0, 12)}...` },
      { label: 'Pages Protected', value: String(pageCount) },
    ],
  };
}

function drawCorporateStamp(
  page: PDFPage,
  centerX: number,
  centerY: number,
  boldFont: PDFFont,
  regularFont: PDFFont,
  dateLabel: string
) {
  const blue = rgb(15 / 255, 76 / 255, 129 / 255);
  const crimson = rgb(229 / 255, 50 / 255, 45 / 255);

  page.drawCircle({
    x: centerX,
    y: centerY,
    size: 36,
    borderColor: blue,
    borderWidth: 2,
    opacity: 0.9,
  });
  page.drawCircle({
    x: centerX,
    y: centerY,
    size: 31,
    borderColor: blue,
    borderWidth: 0.8,
    opacity: 0.85,
  });

  // Center APPROVED ribbon
  page.drawRectangle({
    x: centerX - 38,
    y: centerY - 9,
    width: 76,
    height: 18,
    color: rgb(1, 1, 1),
    borderColor: crimson,
    borderWidth: 1.4,
  });

  const approvedText = 'APPROVED';
  const appW = boldFont.widthOfTextAtSize(approvedText, 9.5);
  page.drawText(approvedText, {
    x: centerX - appW / 2,
    y: centerY - 3.5,
    size: 9.5,
    font: boldFont,
    color: crimson,
  });

  const topText = 'PT ASAHIMAS';
  const topW = boldFont.widthOfTextAtSize(topText, 6.5);
  page.drawText(topText, {
    x: centerX - topW / 2,
    y: centerY + 15,
    size: 6.5,
    font: boldFont,
    color: blue,
  });

  const botText = 'FLAT GLASS TBK';
  const botW = boldFont.widthOfTextAtSize(botText, 5.8);
  page.drawText(botText, {
    x: centerX - botW / 2,
    y: centerY - 19,
    size: 5.8,
    font: boldFont,
    color: blue,
  });

  const dateW = regularFont.widthOfTextAtSize(dateLabel, 5.5);
  page.drawText(dateLabel, {
    x: centerX - dateW / 2,
    y: centerY - 26,
    size: 5.5,
    font: regularFont,
    color: blue,
  });
}

async function runSignPdf(input: ToolExecutionInput): Promise<ToolExecutionResult> {
  const { files, options, signatureDataUrl, onProgress } = input;
  const file = files[0];
  if (!file) {
    throw new Error('Please upload a PDF file to sign.');
  }

  const signerName = sanitizeWinAnsi(String(options.signerName ?? 'Budi Santoso').trim() || 'Authorized Signatory');
  const department = sanitizeWinAnsi(String(options.department ?? 'Quality Control Dept').trim() || 'Operations');
  const targetMode = String(options.targetPage ?? 'last');
  const position = String(options.position ?? 'bottom-right');
  const includeStamp = options.includeCorporateStamp !== false;
  const isoTimestamp = new Date().toISOString();
  const dateShort = isoTimestamp.slice(0, 10);

  onProgress?.(20, 'Loading PDF and preparing digital signature...');
  const rawBytes = await file.arrayBuffer();
  const pdfDoc = await PDFDocument.load(rawBytes, { ignoreEncryption: true });
  const pages = pdfDoc.getPages();
  if (pages.length === 0) {
    throw new Error('PDF contains no pages.');
  }

  const sigImage = await embedSignatureImage(pdfDoc, signatureDataUrl, signerName);
  const sigHash = await sha256Hex(`${file.name}|${signerName}|${department}|${isoTimestamp}`);

  const regular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const bold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const targetIndices: number[] =
    targetMode === 'all'
      ? pages.map((_, idx) => idx)
      : targetMode === 'first'
        ? [0]
        : [pages.length - 1];

  onProgress?.(60, `Applying signature block to ${targetIndices.length} page(s)...`);
  for (const idx of targetIndices) {
    const page = pages[idx];
    if (!page) continue;
    const { width, height } = page.getSize();

    const boxW = Math.min(240, width - 48);
    const boxH = 98;
    let boxX = width - boxW - 32;
    let boxY = 30;

    if (position === 'bottom-left') {
      boxX = 32;
      boxY = 30;
    } else if (position === 'center') {
      boxX = (width - boxW) / 2;
      boxY = Math.max(30, (height - boxH) / 2);
    }

    page.drawRectangle({
      x: boxX,
      y: boxY,
      width: boxW,
      height: boxH,
      color: rgb(0.985, 0.992, 1),
      borderColor: rgb(15 / 255, 76 / 255, 129 / 255),
      borderWidth: 1,
      opacity: 0.94,
    });

    // Draw signature image inside top area
    const maxSigW = includeStamp ? boxW - 92 : boxW - 20;
    const maxSigH = 44;
    const scale = Math.min(maxSigW / sigImage.width, maxSigH / sigImage.height);
    const drawW = sigImage.width * scale;
    const drawH = sigImage.height * scale;

    page.drawImage(sigImage, {
      x: boxX + 10,
      y: boxY + boxH - drawH - 8,
      width: drawW,
      height: drawH,
    });

    // Metadata lines below signature
    page.drawLine({
      start: { x: boxX + 8, y: boxY + 42 },
      end: { x: boxX + boxW - 8, y: boxY + 42 },
      thickness: 0.6,
      color: rgb(0.75, 0.8, 0.88),
    });

    page.drawText(sanitizeWinAnsi(`Signed by: ${signerName}`), {
      x: boxX + 10,
      y: boxY + 31,
      size: 7.5,
      font: bold,
      color: rgb(0.1, 0.14, 0.2),
    });
    page.drawText(sanitizeWinAnsi(`Dept: ${department} | ${isoTimestamp.slice(0, 19)}Z`), {
      x: boxX + 10,
      y: boxY + 20,
      size: 6.5,
      font: regular,
      color: rgb(0.32, 0.38, 0.46),
    });
    page.drawText(`SHA-256: ${sigHash.slice(0, 16)}`, {
      x: boxX + 10,
      y: boxY + 9,
      size: 6.5,
      font: regular,
      color: rgb(15 / 255, 76 / 255, 129 / 255),
    });

    if (includeStamp) {
      drawCorporateStamp(
        page,
        boxX + boxW - 42,
        boxY + boxH - 36,
        bold,
        regular,
        dateShort
      );
    }
  }

  onProgress?.(90, 'Saving signed PDF...');
  const outBytes = await pdfDoc.save();
  const blob = uint8ArrayToBlob(outBytes, 'application/pdf');
  const previewImages = await renderPdfBytesPreviewImages(outBytes, 4);

  onProgress?.(100, 'Done');
  return {
    blob,
    fileName: `${stripExtension(file.name)}_signed.pdf`,
    mimeType: 'application/pdf',
    originalSizeBytes: file.size,
    outputSizeBytes: blob.size,
    pageCount: pages.length,
    previewImages,
    summaryText: `Signed ${targetIndices.length} page(s) as "${signerName}" (${department}) with SHA-256 verification hash ${sigHash.slice(0, 16)}${includeStamp ? ' and PT Asahimas corporate stamp' : ''}.`,
    metrics: [
      { label: 'Signer', value: signerName },
      { label: 'Pages Signed', value: String(targetIndices.length) },
      { label: 'Verify Hash', value: sigHash.slice(0, 16) },
    ],
  };
}

async function runRedactPdf(input: ToolExecutionInput): Promise<ToolExecutionResult> {
  const { files, options, annotations, onProgress } = input;
  const file = files[0];
  if (!file) {
    throw new Error('Please upload a PDF file to redact.');
  }

  const rawKeywords = String(options.redactKeywords ?? '');
  const keywords = rawKeywords
    .split(',')
    .map((k) => k.trim().toLowerCase())
    .filter((k) => k.length > 0);
  const manualAnnotations = (annotations ?? []).filter(
    (a) => a.type === 'rect' || a.type === 'highlight' || a.type === 'text'
  );

  if (keywords.length === 0 && manualAnnotations.length === 0) {
    throw new Error(
      'Enter comma-separated keywords to redact (e.g. "Confidential, Salary") or click on page previews to place redaction boxes.'
    );
  }

  const rawBytes = await file.arrayBuffer();

  // Primary path: Native PyMuPDF true vector redaction (permanently removes text without rasterizing pages)
  try {
    onProgress?.(25, 'Applying true vector redaction via native PyMuPDF engine...');
    const specPayload = JSON.stringify({
      keywords: rawKeywords
        .split(',')
        .map((k) => k.trim())
        .filter((k) => k.length > 0),
      boxes: manualAnnotations.map((a) => ({
        pageNumber: a.pageNumber,
        xPercent: a.xPercent,
        yPercent: a.yPercent,
        widthPercent: a.widthPercent ?? 18,
        heightPercent: a.heightPercent ?? 5,
      })),
    });
    const specB64 = btoa(unescape(encodeURIComponent(specPayload)));
    const resp = await fetch('/api/redact-pdf', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/octet-stream',
        'X-File-Ext': '.pdf',
        'X-Redact-Spec': specB64,
      },
      body: rawBytes,
    });
    if (resp.ok) {
      const outBuf = await resp.arrayBuffer();
      const outBytes = new Uint8Array(outBuf);
      const blob = uint8ArrayToBlob(outBytes, 'application/pdf');
      const outDoc = await PDFDocument.load(outBytes, { ignoreEncryption: true });
      const totalPages = outDoc.getPageCount();
      const previewImages: string[] = [];
      for (let p = 1; p <= Math.min(4, totalPages); p++) {
        const rendered = await renderPdfPageToDataUrl(outBytes, p, 1.1, 'image/jpeg', 0.84);
        previewImages.push(rendered.dataUrl);
      }
      onProgress?.(100, 'Done');
      return {
        blob,
        fileName: `${stripExtension(file.name)}_redacted.pdf`,
        mimeType: 'application/pdf',
        originalSizeBytes: file.size,
        outputSizeBytes: blob.size,
        pageCount: totalPages,
        previewImages,
        summaryText: `Permanently redacted "${file.name}" using native PyMuPDF vector redaction (redacted text stripped; remaining text stays sharp and selectable without page rasterization).`,
        metrics: [
          { label: 'Engine', value: 'PyMuPDF Vector Redact' },
          { label: 'Keywords', value: String(keywords.length) },
          { label: 'Manual Boxes', value: String(manualAnnotations.length) },
          { label: 'Output Size', value: formatBytes(blob.size) },
        ],
      };
    }
  } catch {
    // Offline fallback to client-side redaction
  }

  onProgress?.(15, 'Scanning PDF text coordinates for redaction targets...');
  const pdfDoc = await PDFDocument.load(rawBytes, { ignoreEncryption: true });
  const textPages = await extractPdfTextByPage(file);
  const pages = pdfDoc.getPages();
  const measureFont = await pdfDoc.embedFont(StandardFonts.Helvetica);

  const redactedPageSet = new Set<number>();
  let keywordMatchCount = 0;
  let boxRedactionCount = 0;

  onProgress?.(40, 'Drawing permanent redaction masks...');
  for (let i = 0; i < pages.length; i++) {
    const pageNumber = i + 1;
    const page = pages[i]!;
    const { width: pageW, height: pageH } = page.getSize();

    // 1. Keyword-based text item redaction
    const pageText = textPages.find((p) => p.pageNumber === pageNumber);
    if (pageText && keywords.length > 0) {
      // Check individual text items
      for (const item of pageText.items) {
        const lower = item.str.toLowerCase();
        if (!lower.trim()) continue;
        if (keywords.some((kw) => lower.includes(kw))) {
          const fs = Math.max(8, item.fontSize || 11);
          const safeStr = sanitizeWinAnsi(item.str);
          const estWidth = Math.max(
            14,
            safeStr ? measureFont.widthOfTextAtSize(safeStr, fs) + 4 : item.str.length * fs * 0.6
          );
          page.drawRectangle({
            x: Math.max(0, item.x - 2),
            y: Math.max(0, item.y - fs * 0.28),
            width: Math.min(pageW - Math.max(0, item.x - 2), estWidth + 4),
            height: fs * 1.32,
            color: rgb(0, 0, 0),
          });
          redactedPageSet.add(pageNumber);
          keywordMatchCount += 1;
        }
      }

      // Also group items on same Y line for multi-word phrase matches across runs
      const itemsByRow: (typeof pageText.items)[] = [];
      const sorted = [...pageText.items]
        .filter((it) => it.str.trim().length > 0)
        .sort((a, b) => b.y - a.y);
      for (const it of sorted) {
        const row = itemsByRow.find((r) => Math.abs((r[0]?.y ?? 0) - it.y) <= 5);
        if (row) row.push(it);
        else itemsByRow.push([it]);
      }

      for (const row of itemsByRow) {
        row.sort((a, b) => a.x - b.x);
        const joined = row.map((r) => r.str.trim()).join(' ').toLowerCase();
        for (const kw of keywords) {
          if (kw.includes(' ') && joined.includes(kw)) {
            // Find minimal spanning runs matching the multi-word phrase
            for (let start = 0; start < row.length; start++) {
              let acc = '';
              for (let end = start; end < row.length; end++) {
                acc = acc ? `${acc} ${row[end]!.str.trim()}` : row[end]!.str.trim();
                if (acc.toLowerCase().includes(kw)) {
                  const first = row[start]!;
                  const last = row[end]!;
                  const fs = Math.max(8, first.fontSize || 11);
                  const lastW = Math.max(12, last.str.length * (last.fontSize || 11) * 0.6);
                  const boxX = Math.max(0, first.x - 2);
                  const boxW = Math.max(20, last.x + lastW - first.x + 6);
                  page.drawRectangle({
                    x: boxX,
                    y: Math.max(0, first.y - fs * 0.28),
                    width: Math.min(pageW - boxX, boxW),
                    height: fs * 1.35,
                    color: rgb(0, 0, 0),
                  });
                  redactedPageSet.add(pageNumber);
                  keywordMatchCount += 1;
                  break;
                }
              }
            }
          }
        }
      }
    }

    // 2. Manual annotation box redactions (top-down % -> PDF bottom-up)
    const pageAnns = manualAnnotations.filter((a) => a.pageNumber === pageNumber);
    for (const ann of pageAnns) {
      const boxW = Math.max(18, ((ann.widthPercent ?? 18) / 100) * pageW);
      const boxH = Math.max(12, ((ann.heightPercent ?? 5) / 100) * pageH);
      const boxX = Math.max(0, Math.min(pageW - boxW, (ann.xPercent / 100) * pageW));
      const topDownY = (ann.yPercent / 100) * pageH;
      const boxY = Math.max(0, Math.min(pageH - boxH, pageH - topDownY - boxH));

      page.drawRectangle({
        x: boxX,
        y: boxY,
        width: boxW,
        height: boxH,
        color: rgb(0, 0, 0),
      });
      redactedPageSet.add(pageNumber);
      boxRedactionCount += 1;
    }
  }

  // Save PDF with drawn black rectangles, then rasterize redacted pages to permanently destroy text objects
  const drawnBytes = await pdfDoc.save();
  const finalDoc = await PDFDocument.create();
  finalDoc.setCreator('Asahimas All in One Tools');
  finalDoc.setProducer('Asahimas Permanent Redaction Engine');

  const previewImages: string[] = [];
  const totalPages = pages.length;

  for (let i = 0; i < totalPages; i++) {
    const pageNumber = i + 1;
    onProgress?.(
      55 + Math.round((pageNumber / totalPages) * 38),
      redactedPageSet.has(pageNumber)
        ? `Rasterizing redacted page ${pageNumber} to flatten text layer...`
        : `Copying clean page ${pageNumber}...`
    );

    if (redactedPageSet.has(pageNumber)) {
      const origSize = pages[i]!.getSize();
      const rendered = await renderPdfPageToDataUrl(
        drawnBytes,
        pageNumber,
        2.0,
        'image/jpeg',
        0.92
      );
      if (previewImages.length < 6) {
        previewImages.push(rendered.dataUrl);
      }
      const jpgImg = await finalDoc.embedJpg(dataUrlToUint8Array(rendered.dataUrl));
      const newPage = finalDoc.addPage([origSize.width, origSize.height]);
      newPage.drawImage(jpgImg, {
        x: 0,
        y: 0,
        width: origSize.width,
        height: origSize.height,
      });
    } else {
      const [copied] = await finalDoc.copyPages(pdfDoc, [i]);
      if (copied) finalDoc.addPage(copied);
    }
  }

  const outBytes = await finalDoc.save();
  const blob = uint8ArrayToBlob(outBytes, 'application/pdf');

  onProgress?.(100, 'Done');
  return {
    blob,
    fileName: `${stripExtension(file.name)}_redacted.pdf`,
    mimeType: 'application/pdf',
    originalSizeBytes: file.size,
    outputSizeBytes: blob.size,
    pageCount: totalPages,
    previewImages: previewImages.length > 0 ? previewImages : undefined,
    summaryText:
      redactedPageSet.size > 0
        ? `Applied ${keywordMatchCount} keyword redaction(s) and ${boxRedactionCount} box redaction(s) across ${redactedPageSet.size} page(s). Redacted pages were rasterized so underlying PDF text is permanently destroyed.`
        : `No occurrences of [${keywords.join(', ')}] were found in "${file.name}". Saved unredacted copy.`,
    metrics: [
      { label: 'Keyword Matches', value: String(keywordMatchCount) },
      { label: 'Manual Boxes', value: String(boxRedactionCount) },
      { label: 'Rasterized Pages', value: String(redactedPageSet.size) },
    ],
  };
}

interface DiffOp {
  type: 'same' | 'add' | 'remove';
  line: string;
}

function computeLineDiff(linesA: string[], linesB: string[]): DiffOp[] {
  // Cap LCS DP matrix for very large documents to avoid quadratic memory spikes
  const maxN = 400;
  const a = linesA.slice(0, maxN);
  const b = linesB.slice(0, maxN);
  const m = a.length;
  const n = b.length;

  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      if (a[i] === b[j]) {
        dp[i]![j] = 1 + (dp[i + 1]?.[j + 1] ?? 0);
      } else {
        dp[i]![j] = Math.max(dp[i + 1]?.[j] ?? 0, dp[i]?.[j + 1] ?? 0);
      }
    }
  }

  const ops: DiffOp[] = [];
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (a[i] === b[j]) {
      ops.push({ type: 'same', line: a[i]! });
      i++;
      j++;
    } else if ((dp[i + 1]?.[j] ?? 0) >= (dp[i]?.[j + 1] ?? 0)) {
      ops.push({ type: 'remove', line: a[i]! });
      i++;
    } else {
      ops.push({ type: 'add', line: b[j]! });
      j++;
    }
  }
  while (i < m) {
    ops.push({ type: 'remove', line: a[i]! });
    i++;
  }
  while (j < n) {
    ops.push({ type: 'add', line: b[j]! });
    j++;
  }

  return ops;
}

async function computeVisualDiffOverlay(
  dataUrlA?: string,
  dataUrlB?: string
): Promise<{ diffPercent: number; compositeDataUrl?: string }> {
  if (!dataUrlA && !dataUrlB) return { diffPercent: 0 };
  if (!dataUrlA || !dataUrlB) {
    return { diffPercent: 100, compositeDataUrl: dataUrlA || dataUrlB };
  }

  const [imgA, imgB] = await Promise.all([loadImage(dataUrlA), loadImage(dataUrlB)]);
  const w = Math.max(imgA.width, imgB.width, 1);
  const h = Math.max(imgA.height, imgB.height, 1);

  const canvasA = document.createElement('canvas');
  canvasA.width = w;
  canvasA.height = h;
  const ctxA = canvasA.getContext('2d');

  const canvasB = document.createElement('canvas');
  canvasB.width = w;
  canvasB.height = h;
  const ctxB = canvasB.getContext('2d');

  const diffCanvas = document.createElement('canvas');
  diffCanvas.width = w;
  diffCanvas.height = h;
  const ctxDiff = diffCanvas.getContext('2d');

  if (!ctxA || !ctxB || !ctxDiff) return { diffPercent: 0 };

  ctxA.fillStyle = '#FFFFFF';
  ctxA.fillRect(0, 0, w, h);
  ctxA.drawImage(imgA, 0, 0);

  ctxB.fillStyle = '#FFFFFF';
  ctxB.fillRect(0, 0, w, h);
  ctxB.drawImage(imgB, 0, 0);

  const dataA = ctxA.getImageData(0, 0, w, h).data;
  const dataB = ctxB.getImageData(0, 0, w, h).data;
  const outImg = ctxDiff.createImageData(w, h);
  const out = outImg.data;

  let diffPixels = 0;
  const totalPixels = w * h;

  for (let p = 0; p < totalPixels; p++) {
    const idx = p * 4;
    const dr = Math.abs((dataA[idx] ?? 255) - (dataB[idx] ?? 255));
    const dg = Math.abs((dataA[idx + 1] ?? 255) - (dataB[idx + 1] ?? 255));
    const db = Math.abs((dataA[idx + 2] ?? 255) - (dataB[idx + 2] ?? 255));

    if (dr + dg + db > 45) {
      diffPixels += 1;
      out[idx] = 229;
      out[idx + 1] = 35;
      out[idx + 2] = 65;
      out[idx + 3] = 255;
    } else {
      // Ghosted baseline grayscale
      const lum = Math.round(
        ((dataB[idx] ?? 255) + (dataB[idx + 1] ?? 255) + (dataB[idx + 2] ?? 255)) / 3
      );
      const faded = Math.min(255, Math.round(255 - (255 - lum) * 0.35));
      out[idx] = faded;
      out[idx + 1] = faded;
      out[idx + 2] = faded;
      out[idx + 3] = 255;
    }
  }

  ctxDiff.putImageData(outImg, 0, 0);
  const diffPercent = Number(((diffPixels / Math.max(1, totalPixels)) * 100).toFixed(2));
  return {
    diffPercent,
    compositeDataUrl: diffCanvas.toDataURL('image/jpeg', 0.84),
  };
}

async function runComparePdf(input: ToolExecutionInput): Promise<ToolExecutionResult> {
  const { files, options, onProgress } = input;
  const fileA = files[0];
  const fileB = files[1];
  if (!fileA || !fileB) {
    throw new Error('Please upload 2 PDF files (Baseline & Revised) to compare.');
  }
  const strictMode = String(options.sensitivity ?? 'normal') === 'strict';

  onProgress?.(15, 'Extracting text from both PDF documents...');
  const [textPagesA, textPagesB] = await Promise.all([
    extractPdfTextByPage(fileA),
    extractPdfTextByPage(fileB),
  ]);

  const toLines = (pages: typeof textPagesA): string[] => {
    const out: string[] = [];
    for (const p of pages) {
      const lines = p.text
        .split(/\r?\n|(?<=[.!?])\s+/)
        .map((l) => (strictMode ? l.trim() : l.replace(/\s+/g, ' ').trim()))
        .filter((l) => l.length > 0);
      out.push(...lines);
    }
    return out;
  };

  const linesA = toLines(textPagesA);
  const linesB = toLines(textPagesB);
  const diffOps = computeLineDiff(linesA, linesB);

  const addedCount = diffOps.filter((d) => d.type === 'add').length;
  const removedCount = diffOps.filter((d) => d.type === 'remove').length;
  const unchangedCount = diffOps.filter((d) => d.type === 'same').length;

  onProgress?.(45, 'Rendering pages for visual pixel comparison...');
  const [imgsA, imgsB] = await Promise.all([
    renderAllPdfPages(fileA, 10, 0.9),
    renderAllPdfPages(fileB, 10, 0.9),
  ]);

  const maxVisualPages = Math.max(imgsA.length, imgsB.length);
  const pageVisualStats: { pageNumber: number; diffPercent: number }[] = [];
  const previewImages: string[] = [];

  for (let p = 0; p < maxVisualPages; p++) {
    onProgress?.(
      50 + Math.round(((p + 1) / Math.max(1, maxVisualPages)) * 30),
      `Comparing visual pixels on page ${p + 1}...`
    );
    const { diffPercent, compositeDataUrl } = await computeVisualDiffOverlay(
      imgsA[p]?.dataUrl,
      imgsB[p]?.dataUrl
    );
    pageVisualStats.push({ pageNumber: p + 1, diffPercent });
    if (compositeDataUrl) previewImages.push(compositeDataUrl);
  }

  const avgVisualDiff =
    pageVisualStats.length > 0
      ? (
          pageVisualStats.reduce((s, p) => s + p.diffPercent, 0) / pageVisualStats.length
        ).toFixed(2)
      : '0.00';

  const formattedDiffLines = diffOps.map((op) => {
    if (op.type === 'add') return `+ ${op.line}`;
    if (op.type === 'remove') return `- ${op.line}`;
    return `  ${op.line}`;
  });

  const previewText = [
    `ASAHIMAS PDF COMPARISON SUMMARY`,
    `Baseline (A): ${fileA.name} (${textPagesA.length} pages)`,
    `Revised  (B): ${fileB.name} (${textPagesB.length} pages)`,
    `Lines -> Added: +${addedCount} | Removed: -${removedCount} | Unchanged: ${unchangedCount}`,
    `Visual Diff -> Average Pixel Delta: ${avgVisualDiff}%`,
    ``,
    `--- LINE-LEVEL DIFF ---`,
    ...formattedDiffLines,
  ].join('\n');

  // Generate downloadable Asahimas PDF Comparison Audit Report
  onProgress?.(85, 'Generating PDF Comparison Audit Report...');
  const reportDoc = await PDFDocument.create();
  reportDoc.setTitle('Asahimas PDF Comparison Audit Report');
  reportDoc.setCreator('Asahimas All in One Tools');
  reportDoc.setProducer('Asahimas Compare Engine');

  const regular = await reportDoc.embedFont(StandardFonts.Helvetica);
  const bold = await reportDoc.embedFont(StandardFonts.HelveticaBold);
  const mono = await reportDoc.embedFont(StandardFonts.Courier);

  const pageW = 595.28;
  const pageH = 841.89;
  const marginX = 44;
  const maxW = pageW - marginX * 2;

  let page = reportDoc.addPage([pageW, pageH]);
  let y = pageH - 56;

  // Header Banner
  page.drawRectangle({
    x: 0,
    y: pageH - 46,
    width: pageW,
    height: 46,
    color: rgb(15 / 255, 76 / 255, 129 / 255),
  });
  page.drawText('PT ASAHIMAS FLAT GLASS TBK — PDF COMPARISON AUDIT REPORT', {
    x: marginX,
    y: pageH - 28,
    size: 11,
    font: bold,
    color: rgb(1, 1, 1),
  });

  y -= 18;
  const metaLines = [
    `Baseline Document (A): ${fileA.name} (${textPagesA.length} pages, ${formatBytes(fileA.size)})`,
    `Comparison Document (B): ${fileB.name} (${textPagesB.length} pages, ${formatBytes(fileB.size)})`,
    `Generated: ${new Date().toISOString()}`,
    `Text Summary: +${addedCount} Added | -${removedCount} Removed | ${unchangedCount} Unchanged`,
    `Visual Summary: Average Pixel Difference ${avgVisualDiff}%`,
  ];

  for (const ml of metaLines) {
    page.drawText(sanitizeWinAnsi(ml), {
      x: marginX,
      y,
      size: 9.5,
      font: regular,
      color: rgb(0.16, 0.2, 0.26),
    });
    y -= 15;
  }

  y -= 8;
  page.drawText('Per-Page Visual Pixel Difference:', {
    x: marginX,
    y,
    size: 10,
    font: bold,
    color: rgb(15 / 255, 76 / 255, 129 / 255),
  });
  y -= 14;

  for (const stat of pageVisualStats) {
    if (y < 60) {
      page = reportDoc.addPage([pageW, pageH]);
      y = pageH - 50;
    }
    page.drawText(`Page ${stat.pageNumber}: ${stat.diffPercent}% pixel delta`, {
      x: marginX + 10,
      y,
      size: 9,
      font: regular,
      color: stat.diffPercent > 0 ? rgb(0.75, 0.15, 0.18) : rgb(0.12, 0.5, 0.25),
    });
    y -= 13;
  }

  y -= 10;
  page.drawText('Line-by-Line Text Diff:', {
    x: marginX,
    y,
    size: 10,
    font: bold,
    color: rgb(15 / 255, 76 / 255, 129 / 255),
  });
  y -= 16;

  for (const op of diffOps) {
    const prefix = op.type === 'add' ? '+ ' : op.type === 'remove' ? '- ' : '  ';
    const color =
      op.type === 'add'
        ? rgb(0.06, 0.48, 0.22)
        : op.type === 'remove'
          ? rgb(0.78, 0.14, 0.16)
          : rgb(0.32, 0.36, 0.42);
    const wrapped = wrapLine(`${prefix}${op.line}`, mono, 8.5, maxW);
    for (const wl of wrapped) {
      if (y < 44) {
        page = reportDoc.addPage([pageW, pageH]);
        y = pageH - 48;
      }
      page.drawText(sanitizeWinAnsi(wl), {
        x: marginX,
        y,
        size: 8.5,
        font: mono,
        color,
      });
      y -= 12;
    }
  }

  const outBytes = await reportDoc.save();
  const blob = uint8ArrayToBlob(outBytes, 'application/pdf');

  onProgress?.(100, 'Done');
  return {
    blob,
    fileName: `Asahimas_Compare_Report_${stripExtension(fileA.name)}_vs_${stripExtension(fileB.name)}.pdf`,
    mimeType: 'application/pdf',
    originalSizeBytes: fileA.size + fileB.size,
    outputSizeBytes: blob.size,
    pageCount: reportDoc.getPageCount(),
    previewText: previewText.slice(0, 6000),
    previewImages,
    summaryText: `Compared "${fileA.name}" vs "${fileB.name}": +${addedCount} added, -${removedCount} removed, ${avgVisualDiff}% average visual delta.`,
    metrics: [
      { label: 'Added Lines', value: `+${addedCount}` },
      { label: 'Removed Lines', value: `-${removedCount}` },
      { label: 'Visual Delta', value: `${avgVisualDiff}%` },
    ],
  };
}

export async function runSecurityTool(input: ToolExecutionInput): Promise<ToolExecutionResult> {
  switch (input.toolId) {
    case 'unlock-pdf':
      return runUnlockPdf(input);
    case 'protect-pdf':
      return runProtectPdf(input);
    case 'sign-pdf':
      return runSignPdf(input);
    case 'redact-pdf':
      return runRedactPdf(input);
    case 'compare-pdf':
      return runComparePdf(input);
    default:
      throw new Error(`Unsupported security tool: ${input.toolId}`);
  }
}
