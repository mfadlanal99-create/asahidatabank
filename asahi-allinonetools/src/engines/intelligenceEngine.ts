import { PDFDocument, PDFFont, StandardFonts, rgb } from 'pdf-lib';
import JSZip from 'jszip';
import QRCode from 'qrcode';
import { ToolExecutionInput, ToolExecutionResult } from '@/types/tools';
import {
  extractPdfTextWithOcrFallback,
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

function totalFileSize(files: File[]): number {
  return files.reduce((sum, f) => sum + f.size, 0);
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
      reject(new Error(`Unable to decode image: ${file.name}`));
    };
    img.src = url;
  });
}

function wrapTextToWidth(
  text: string,
  font: PDFFont,
  fontSize: number,
  maxWidth: number
): string[] {
  const clean = sanitizeWinAnsi(text).replace(/\r\n/g, '\n');
  const out: string[] = [];
  for (const para of clean.split('\n')) {
    const trimmed = para.trim();
    if (!trimmed) {
      out.push('');
      continue;
    }
    const words = trimmed.split(/\s+/);
    let current = '';
    for (const w of words) {
      const candidate = current ? `${current} ${w}` : w;
      if (font.widthOfTextAtSize(candidate, fontSize) <= maxWidth) {
        current = candidate;
      } else {
        if (current) out.push(current);
        if (font.widthOfTextAtSize(w, fontSize) <= maxWidth) {
          current = w;
        } else {
          let slice = '';
          for (const ch of w) {
            if (font.widthOfTextAtSize(slice + ch, fontSize) <= maxWidth) {
              slice += ch;
            } else {
              if (slice) out.push(slice);
              slice = ch;
            }
          }
          current = slice;
        }
      }
    }
    if (current) out.push(current);
  }
  return out.length > 0 ? out : [''];
}

// ---------- AI SUMMARIZER ----------

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'that', 'this', 'with', 'from', 'are', 'was', 'were', 'been', 'have', 'has',
  'had', 'not', 'but', 'can', 'will', 'would', 'should', 'could', 'into', 'than', 'then', 'when',
  'where', 'which', 'what', 'who', 'whom', 'why', 'how', 'all', 'any', 'both', 'each', 'more',
  'most', 'other', 'some', 'such', 'only', 'own', 'same', 'too', 'very', 'just', 'about', 'above',
  'after', 'again', 'against', 'between', 'below', 'during', 'before', 'under', 'over', 'through',
  'its', 'their', 'there', 'they', 'them', 'these', 'those', 'our', 'your', 'you', 'his', 'her',
  'she', 'him', 'out', 'off', 'use', 'used', 'using', 'also', 'may', 'one', 'two', 'per', 'page',
  // Indonesian stop words
  'dan', 'yang', 'untuk', 'dari', 'pada', 'dengan', 'adalah', 'itu', 'ini', 'atau', 'dalam',
  'akan', 'juga', 'oleh', 'sebagai', 'ke', 'di', 'tidak', 'telah', 'dapat', 'bahwa', 'agar',
  'karena', 'jika', 'namun', 'serta', 'bagi', 'sudah', 'masih', 'lebih', 'sangat', 'harus',
]);

async function runAiSummarizer(input: ToolExecutionInput): Promise<ToolExecutionResult> {
  const { files, options, onProgress } = input;
  const file = files[0];
  if (!file) {
    throw new Error('Please upload a PDF file to summarize.');
  }

  onProgress?.(20, 'Extracting document text (with auto-OCR for scanned pages)...');
  const { pages } = await extractPdfTextWithOcrFallback(file, {
    onPageProgress: (c, t, m) => onProgress?.(20 + Math.round((c / Math.max(1, t)) * 25), m),
  });
  const fullText = pages.map((p) => p.text).join('\n').trim();

  if (!fullText) {
    throw new Error(
      'No readable text could be extracted from this PDF (even after OCR).'
    );
  }

  onProgress?.(50, 'Scoring sentences & extracting domain keywords...');
  const words = fullText
    .toLowerCase()
    .replace(/[^a-z0-9\u00C0-\u024F\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STOP_WORDS.has(w) && !/^\d+$/.test(w));

  const totalWordCount = fullText.split(/\s+/).filter(Boolean).length;
  const charCount = fullText.length;
  const readingMinutes = Math.max(1, Math.ceil(totalWordCount / 200));

  const tf = new Map<string, number>();
  for (const w of words) {
    tf.set(w, (tf.get(w) ?? 0) + 1);
  }

  const topKeywords = Array.from(tf.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([word]) => word);

  // Split into clean sentences
  const rawSentences = fullText
    .replace(/\s+/g, ' ')
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 28 && s.length <= 420 && /[a-zA-Z]/.test(s));

  const lengthMode = String(options.summaryLength ?? 'medium');
  const targetCount = lengthMode === 'short' ? 4 : lengthMode === 'detailed' ? 12 : 7;

  const scored = rawSentences.map((sentence, idx) => {
    const tokens = sentence
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, ' ')
      .split(/\s+/)
      .filter((t) => t.length >= 3 && !STOP_WORDS.has(t));
    const tfScore = tokens.reduce((sum, t) => sum + (tf.get(t) ?? 0), 0);
    const normScore = tfScore / Math.max(4, Math.sqrt(tokens.length));
    const positionBoost = idx < 3 ? 1.25 : idx > rawSentences.length - 3 ? 1.08 : 1.0;
    const numericBoost = /\d+%|\d+\.\d+/.test(sentence) ? 1.15 : 1.0;
    return {
      idx,
      sentence,
      score: normScore * positionBoost * numericBoost,
    };
  });

  const selected: typeof scored = [];
  for (const candidate of [...scored].sort((a, b) => b.score - a.score)) {
    if (selected.length >= targetCount) break;
    const normCand = candidate.sentence.toLowerCase().slice(0, 40);
    const isDuplicate = selected.some((s) => s.sentence.toLowerCase().slice(0, 40) === normCand);
    if (!isDuplicate) {
      selected.push(candidate);
    }
  }
  selected.sort((a, b) => a.idx - b.idx);

  const bulletPoints =
    selected.length > 0
      ? selected.map((s) => s.sentence)
      : [fullText.slice(0, 320) + (fullText.length > 320 ? '...' : '')];

  const previewLines = [
    `ASAHIMAS EXECUTIVE DOCUMENT SUMMARY`,
    `Source: ${file.name}`,
    `Pages: ${pages.length} | Words: ${totalWordCount} | Characters: ${charCount} | Est. Read Time: ${readingMinutes} min`,
    ``,
    `TOP KEYWORDS`,
    topKeywords.length > 0 ? topKeywords.join(', ') : '(none detected)',
    ``,
    `KEY FINDINGS (${lengthMode.toUpperCase()})`,
    ...bulletPoints.map((b, i) => `${i + 1}. ${b}`),
  ];
  const previewText = previewLines.join('\n');

  const outputFormat = String(options.outputFormat ?? 'pdf').toLowerCase();
  onProgress?.(80, `Building ${outputFormat === 'md' ? 'Markdown' : 'PDF'} Executive Brief...`);

  if (outputFormat === 'md' || outputFormat === 'markdown') {
    const mdContent = [
      `# Asahimas Executive Summary Brief`,
      ``,
      `- **Source File:** ${file.name}`,
      `- **Pages:** ${pages.length}`,
      `- **Words:** ${totalWordCount} (~${readingMinutes} min read)`,
      `- **Top Keywords:** ${topKeywords.map((k) => `\`${k}\``).join(', ')}`,
      ``,
      `## Key Summary Findings (${lengthMode})`,
      ``,
      ...bulletPoints.map((b) => `- ${b}`),
      ``,
      `---`,
      `*Generated locally by Asahimas All in One Tools — Zero Data Leaves Your Browser*`,
    ].join('\n');

    const blob = new Blob([mdContent], { type: 'text/markdown;charset=utf-8' });
    onProgress?.(100, 'Done');
    return {
      blob,
      fileName: `${stripExtension(file.name)}_summary.md`,
      mimeType: 'text/markdown',
      originalSizeBytes: file.size,
      outputSizeBytes: blob.size,
      pageCount: pages.length,
      previewText: mdContent,
      summaryText: `Generated ${lengthMode} Markdown summary (${bulletPoints.length} key points, ${topKeywords.length} keywords) from ${pages.length} page(s).`,
      metrics: [
        { label: 'Words Analyzed', value: String(totalWordCount) },
        { label: 'Read Time', value: `${readingMinutes} min` },
        { label: 'Key Points', value: String(bulletPoints.length) },
      ],
    };
  }

  // Generate PDF Executive Summary Brief
  const pdfDoc = await PDFDocument.create();
  pdfDoc.setTitle(sanitizeWinAnsi(`Executive Summary - ${stripExtension(file.name)}`));
  pdfDoc.setCreator('Asahimas All in One Tools');
  pdfDoc.setProducer('Asahimas Intelligence Engine');

  const regular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const bold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const pageW = 595.28;
  const pageH = 841.89;
  const marginX = 46;
  const maxW = pageW - marginX * 2;

  let page = pdfDoc.addPage([pageW, pageH]);
  let y = pageH - 64;

  // Header Banner
  page.drawRectangle({
    x: 0,
    y: pageH - 52,
    width: pageW,
    height: 52,
    color: rgb(15 / 255, 76 / 255, 129 / 255),
  });
  page.drawRectangle({
    x: 0,
    y: pageH - 55,
    width: pageW,
    height: 3,
    color: rgb(229 / 255, 50 / 255, 45 / 255),
  });
  page.drawText('PT ASAHIMAS FLAT GLASS TBK — EXECUTIVE SUMMARY BRIEF', {
    x: marginX,
    y: pageH - 32,
    size: 11.5,
    font: bold,
    color: rgb(1, 1, 1),
  });

  y -= 16;
  page.drawText(sanitizeWinAnsi(`Source Document: ${file.name}`), {
    x: marginX,
    y,
    size: 11,
    font: bold,
    color: rgb(0.12, 0.16, 0.22),
  });
  y -= 18;

  // Metrics box
  page.drawRectangle({
    x: marginX,
    y: y - 28,
    width: maxW,
    height: 32,
    color: rgb(0.95, 0.97, 0.99),
    borderColor: rgb(0.82, 0.87, 0.93),
    borderWidth: 0.75,
  });
  page.drawText(
    sanitizeWinAnsi(
      `Pages: ${pages.length}   |   Words: ${totalWordCount}   |   Characters: ${charCount}   |   Est. Reading Time: ${readingMinutes} min`
    ),
    {
      x: marginX + 12,
      y: y - 16,
      size: 9.5,
      font: regular,
      color: rgb(15 / 255, 76 / 255, 129 / 255),
    }
  );
  y -= 48;

  page.drawText('TOP EXTRACTED KEYWORDS', {
    x: marginX,
    y,
    size: 10,
    font: bold,
    color: rgb(15 / 255, 76 / 255, 129 / 255),
  });
  y -= 16;

  const kwLines = wrapTextToWidth(topKeywords.join('  •  '), regular, 9.5, maxW);
  for (const kwl of kwLines) {
    page.drawText(sanitizeWinAnsi(kwl), {
      x: marginX,
      y,
      size: 9.5,
      font: regular,
      color: rgb(0.22, 0.27, 0.34),
    });
    y -= 14;
  }

  y -= 10;
  page.drawText(`KEY SUMMARY POINTS (${lengthMode.toUpperCase()})`, {
    x: marginX,
    y,
    size: 10,
    font: bold,
    color: rgb(15 / 255, 76 / 255, 129 / 255),
  });
  y -= 18;

  for (let i = 0; i < bulletPoints.length; i++) {
    const wrapped = wrapTextToWidth(`${i + 1}. ${bulletPoints[i]}`, regular, 10.5, maxW);
    for (const line of wrapped) {
      if (y < 48) {
        page = pdfDoc.addPage([pageW, pageH]);
        y = pageH - 52;
      }
      page.drawText(sanitizeWinAnsi(line), {
        x: marginX,
        y,
        size: 10.5,
        font: regular,
        color: rgb(0.14, 0.17, 0.22),
      });
      y -= 15;
    }
    y -= 6;
  }

  const outBytes = await pdfDoc.save();
  const blob = uint8ArrayToBlob(outBytes, 'application/pdf');
  const previewImages = await renderPdfBytesPreviewImages(outBytes, 4);

  onProgress?.(100, 'Done');
  return {
    blob,
    fileName: `${stripExtension(file.name)}_summary_brief.pdf`,
    mimeType: 'application/pdf',
    originalSizeBytes: file.size,
    outputSizeBytes: blob.size,
    pageCount: pdfDoc.getPageCount(),
    previewImages,
    previewText,
    summaryText: `Generated ${lengthMode} PDF Executive Summary Brief (${bulletPoints.length} key sentences, ${topKeywords.length} keywords) from ${pages.length} page(s).`,
    metrics: [
      { label: 'Words Analyzed', value: String(totalWordCount) },
      { label: 'Read Time', value: `${readingMinutes} min` },
      { label: 'Key Points', value: String(bulletPoints.length) },
    ],
  };
}

// ---------- TRANSLATE PDF ----------

type LangCode = 'en' | 'id' | 'ja';

interface GlossaryEntry {
  en: string;
  id: string;
  ja: string;
}

const ASAHIMAS_GLOSSARY: GlossaryEntry[] = [
  { en: 'pt asahimas flat glass tbk', id: 'pt asahimas flat glass tbk', ja: 'PTアサヒマス・フラットグラス' },
  { en: 'quality control', id: 'pengendalian mutu', ja: '品質管理' },
  { en: 'inspection report', id: 'laporan inspeksi', ja: '検査報告書' },
  { en: 'standard operating procedure', id: 'prosedur operasional standar', ja: '標準作業手順書' },
  { en: 'float furnace', id: 'tungku peleburan float', ja: 'フロート窯' },
  { en: 'annealing lehr', id: 'tungku pendinginan anil', ja: '徐冷窯' },
  { en: 'cold end', id: 'lini akhir dingin', ja: 'コールドエンド' },
  { en: 'hot end', id: 'lini panas', ja: 'ホットエンド' },
  { en: 'tempered glass', id: 'kaca tempered', ja: '強化ガラス' },
  { en: 'laminated glass', id: 'kaca laminasi', ja: '合わせガラス' },
  { en: 'flat glass', id: 'kaca lembaran', ja: '板ガラス' },
  { en: 'automotive glass', id: 'kaca otomotif', ja: '自動車用ガラス' },
  { en: 'safety inspection', id: 'inspeksi keselamatan', ja: '安全点検' },
  { en: 'preventive maintenance', id: 'pemeliharaan preventif', ja: '予防保全' },
  { en: 'executive summary', id: 'ringkasan eksekutif', ja: 'エグゼクティブサマリー' },
  { en: 'confidential', id: 'rahasia', ja: '社外秘' },
  { en: 'approved', id: 'disetujui', ja: '承認済み' },
  { en: 'production line', id: 'lini produksi', ja: '生産ライン' },
  { en: 'thickness', id: 'ketebalan', ja: '板厚' },
  { en: 'temperature', id: 'suhu', ja: '温度' },
  { en: 'furnace', id: 'tungku', ja: '溶解窯' },
  { en: 'maintenance', id: 'pemeliharaan', ja: '保守' },
  { en: 'inspection', id: 'inspeksi', ja: '検査' },
  { en: 'safety', id: 'keselamatan', ja: '安全' },
  { en: 'defect', id: 'cacat produksi', ja: '欠陥' },
  { en: 'tolerance', id: 'toleransi', ja: '公差' },
  { en: 'warehouse', id: 'gudang', ja: '倉庫' },
  { en: 'shipment', id: 'pengiriman', ja: '出荷' },
  { en: 'operator', id: 'operator', ja: '作業員' },
  { en: 'department', id: 'departemen', ja: '部門' },
  { en: 'report', id: 'laporan', ja: '報告書' },
  { en: 'document', id: 'dokumen', ja: '文書' },
  { en: 'summary', id: 'ringkasan', ja: '要約' },
  { en: 'status', id: 'status', ja: '状態' },
  { en: 'passed', id: 'lulus', ja: '合格' },
  { en: 'failed', id: 'gagal', ja: '不合格' },
  { en: 'glass', id: 'kaca', ja: 'ガラス' },
  { en: 'production', id: 'produksi', ja: '生産' },
  { en: 'quality', id: 'kualitas', ja: '品質' },
  { en: 'schedule', id: 'jadwal', ja: '予定' },
  { en: 'date', id: 'tanggal', ja: '日付' },
  { en: 'page', id: 'halaman', ja: 'ページ' },
  { en: 'note', id: 'catatan', ja: '注記' },
  { en: 'notes', id: 'catatan', ja: '備考' },
  { en: 'total', id: 'total', ja: '合計' },
  { en: 'and', id: 'dan', ja: 'および' },
  { en: 'for', id: 'untuk', ja: 'のため' },
  { en: 'with', id: 'dengan', ja: 'とともに' },
  { en: 'from', id: 'dari', ja: 'から' },
  { en: 'the', id: '', ja: '' },
];

function detectLanguage(text: string): LangCode {
  if (/[\u3040-\u30ff\u4e00-\u9faf]/.test(text)) return 'ja';
  const lower = ` ${text.toLowerCase()} `;
  const idMarkers = [' yang ', ' dan ', ' untuk ', ' dengan ', ' pada ', ' laporan ', ' kaca '];
  const enMarkers = [' the ', ' and ', ' for ', ' with ', ' report ', ' glass ', ' quality '];
  let idHits = 0;
  let enHits = 0;
  for (const m of idMarkers) if (lower.includes(m)) idHits++;
  for (const m of enMarkers) if (lower.includes(m)) enHits++;
  return idHits > enHits ? 'id' : 'en';
}

function translateOfflineWithGlossary(
  text: string,
  src: LangCode,
  tgt: LangCode
): string {
  if (src === tgt) return text;

  let out = text;
  // Sort longest source terms first so multi-word phrases replace before single words
  const entries = [...ASAHIMAS_GLOSSARY].sort(
    (a, b) => b[src].length - a[src].length
  );

  for (const entry of entries) {
    const srcTerm = entry[src];
    const tgtTerm = entry[tgt];
    if (!srcTerm) continue;
    if (src === 'ja') {
      out = out.split(srcTerm).join(tgtTerm ? ` ${tgtTerm} ` : ' ');
    } else {
      const escaped = srcTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`\\b${escaped}\\b`, 'gi');
      out = out.replace(regex, (match) => {
        if (!tgtTerm) return '';
        if (tgt !== 'ja' && match[0] && match[0] === match[0].toUpperCase()) {
          return tgtTerm[0]!.toUpperCase() + tgtTerm.slice(1);
        }
        return tgtTerm;
      });
    }
  }

  return out.replace(/[ \t]{2,}/g, ' ').replace(/ \n/g, '\n').trim();
}

async function tryMyMemoryTranslate(
  chunk: string,
  src: LangCode,
  tgt: LangCode
): Promise<string | null> {
  if (!chunk.trim() || src === tgt) return chunk;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4000);
  try {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
      chunk
    )}&langpair=${src}|${tgt}`;
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      responseStatus?: number;
      responseData?: { translatedText?: string };
    };
    const translated = data?.responseData?.translatedText;
    if (
      data?.responseStatus === 200 &&
      translated &&
      !translated.toUpperCase().includes('MYMEMORY WARNING')
    ) {
      return translated;
    }
    return null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function splitIntoChunks(text: string, maxLen = 400): string[] {
  const lines = text.split(/\n+/);
  const chunks: string[] = [];
  let current = '';
  for (const line of lines) {
    if ((current + '\n' + line).length > maxLen && current) {
      chunks.push(current.trim());
      current = line;
    } else {
      current = current ? `${current}\n${line}` : line;
    }
  }
  if (current.trim()) chunks.push(current.trim());
  return chunks;
}

async function renderUnicodeTextToPdf(
  title: string,
  bodyText: string
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  const pdfDoc = await PDFDocument.create();
  pdfDoc.setCreator('Asahimas All in One Tools');
  pdfDoc.setProducer('Asahimas Translation Engine');

  // Render high-DPI Unicode canvas pages so Japanese/CJK characters preserve 100% cleanly in PDF
  const canvasW = 1190;
  const canvasH = 1684;
  const marginX = 80;
  const maxTextW = canvasW - marginX * 2;
  const lineH = 34;

  const measureCanvas = document.createElement('canvas');
  const mCtx = measureCanvas.getContext('2d');
  if (!mCtx) {
    throw new Error('Canvas 2D context unavailable for PDF rendering');
  }
  mCtx.font = '22px "Noto Sans JP", "Yu Gothic", "Meiryo", sans-serif';

  const wrappedLines: string[] = [];
  for (const para of bodyText.split('\n')) {
    if (!para.trim()) {
      wrappedLines.push('');
      continue;
    }
    let line = '';
    for (const ch of para) {
      if (mCtx.measureText(line + ch).width <= maxTextW) {
        line += ch;
      } else {
        wrappedLines.push(line);
        line = ch;
      }
    }
    if (line) wrappedLines.push(line);
  }

  const linesPerPage = 40;
  const totalPages = Math.max(1, Math.ceil(wrappedLines.length / linesPerPage));

  for (let p = 0; p < totalPages; p++) {
    const canvas = document.createElement('canvas');
    canvas.width = canvasW;
    canvas.height = canvasH;
    const ctx = canvas.getContext('2d');
    if (!ctx) continue;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvasW, canvasH);

    // Header
    ctx.fillStyle = '#0F4C81';
    ctx.fillRect(0, 0, canvasW, 92);
    ctx.fillStyle = '#E5322D';
    ctx.fillRect(0, 92, canvasW, 6);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText(title, marginX, 58);

    ctx.fillStyle = '#1E293B';
    ctx.font = '22px "Noto Sans JP", "Yu Gothic", "Meiryo", sans-serif';

    const slice = wrappedLines.slice(p * linesPerPage, (p + 1) * linesPerPage);
    slice.forEach((l, idx) => {
      ctx.fillText(l, marginX, 154 + idx * lineH);
    });

    ctx.fillStyle = '#64748B';
    ctx.font = '18px sans-serif';
    ctx.fillText(
      `PT Asahimas Flat Glass Tbk — Page ${p + 1} / ${totalPages}`,
      marginX,
      canvasH - 42
    );

    const jpgBytes = dataUrlToUint8Array(canvas.toDataURL('image/jpeg', 0.9));
    const jpgImg = await pdfDoc.embedJpg(jpgBytes);
    const page = pdfDoc.addPage([595.28, 841.89]);
    page.drawImage(jpgImg, { x: 0, y: 0, width: 595.28, height: 841.89 });
  }

  const bytes = await pdfDoc.save();
  return { bytes, pageCount: totalPages };
}

async function runTranslatePdf(input: ToolExecutionInput): Promise<ToolExecutionResult> {
  const { files, options, onProgress } = input;
  const file = files[0];
  if (!file) {
    throw new Error('Please upload a PDF file to translate.');
  }

  onProgress?.(15, 'Extracting text from PDF (with auto-OCR for scanned pages)...');
  const rawSource = String(options.sourceLang ?? 'auto').toLowerCase();
  const { pages } = await extractPdfTextWithOcrFallback(file, {
    language: rawSource === 'id' || rawSource === 'ja' ? rawSource : 'en',
    onPageProgress: (c, t, m) => onProgress?.(15 + Math.round((c / Math.max(1, t)) * 15), m),
  });
  const fullText = pages.map((p) => p.text).join('\n\n').trim();
  if (!fullText) {
    throw new Error('No readable text could be extracted from this PDF.');
  }

  const rawTarget = String(options.targetLang ?? 'id').toLowerCase();
  const targetLang: LangCode =
    rawTarget === 'en' || rawTarget === 'ja' ? rawTarget : 'id';
  const sourceLang: LangCode =
    rawSource === 'en' || rawSource === 'id' || rawSource === 'ja'
      ? rawSource
      : detectLanguage(fullText);

  const useOnline =
    options.useOnlineFallback !== false && options.useOnlineApi !== false;
  const chunks = splitIntoChunks(fullText, 380);
  const translatedChunks: string[] = [];
  let onlineSuccessCount = 0;

  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i]!;
    onProgress?.(
      25 + Math.round(((i + 1) / Math.max(1, chunks.length)) * 55),
      `Translating segment ${i + 1} of ${chunks.length} (${sourceLang.toUpperCase()} -> ${targetLang.toUpperCase()})...`
    );

    let translated: string | null = null;
    if (useOnline && i < 6 && sourceLang !== targetLang) {
      translated = await tryMyMemoryTranslate(chunk, sourceLang, targetLang);
      if (translated) onlineSuccessCount += 1;
    }

    if (!translated) {
      translated = translateOfflineWithGlossary(chunk, sourceLang, targetLang);
    }
    translatedChunks.push(translated);
  }

  const translatedBody = translatedChunks.join('\n\n');
  const outputFormat = String(options.outputFormat ?? '').toLowerCase();
  const isBilingual = outputFormat === 'bilingual-pdf' || options.bilingual === true;
  const finalBody = isBilingual
    ? `--- TRANSLATED (${targetLang.toUpperCase()}) ---\n${translatedBody}\n\n--- ORIGINAL (${sourceLang.toUpperCase()}) ---\n${fullText}`
    : translatedBody;

  // For Japanese target without explicit PDF request, emit UTF-8 Markdown so Kanji/Kana never degrade,
  // OR if PDF explicitly selected, render Unicode canvas-backed PDF!
  if (
    outputFormat === 'md' ||
    outputFormat === 'txt' ||
    (targetLang === 'ja' && outputFormat !== 'pdf' && outputFormat !== 'bilingual-pdf')
  ) {
    const isTxt = outputFormat === 'txt';
    const ext = isTxt ? 'txt' : 'md';
    const mime = isTxt ? 'text/plain' : 'text/markdown';
    const docText = isTxt
      ? finalBody
      : `# Translated Document (${sourceLang.toUpperCase()} -> ${targetLang.toUpperCase()})\n\nSource: ${file.name}\n\n${finalBody}`;

    const blob = new Blob([docText], { type: `${mime};charset=utf-8` });
    onProgress?.(100, 'Done');
    return {
      blob,
      fileName: `${stripExtension(file.name)}_${targetLang}.${ext}`,
      mimeType: mime,
      originalSizeBytes: file.size,
      outputSizeBytes: blob.size,
      pageCount: pages.length,
      previewText: docText.slice(0, 5000),
      summaryText: `Translated ${pages.length} page(s) from ${sourceLang.toUpperCase()} to ${targetLang.toUpperCase()} (${onlineSuccessCount > 0 ? 'MyMemory + Asahimas Glossary' : 'Offline Asahimas Glossary'}) as UTF-8 .${ext}.`,
      metrics: [
        { label: 'Language Pair', value: `${sourceLang.toUpperCase()} -> ${targetLang.toUpperCase()}` },
        { label: 'Mode', value: onlineSuccessCount > 0 ? 'Hybrid API + Glossary' : 'Offline Glossary' },
        { label: 'Output Format', value: `.${ext.toUpperCase()}` },
      ],
    };
  }

  onProgress?.(88, 'Generating translated PDF...');
  if (targetLang === 'ja' || /[^\x00-\xff]/.test(finalBody)) {
    const { bytes, pageCount } = await renderUnicodeTextToPdf(
      `PT Asahimas — Translation (${sourceLang.toUpperCase()} -> ${targetLang.toUpperCase()})`,
      finalBody
    );
    const blob = uint8ArrayToBlob(bytes, 'application/pdf');
    const previewImages = await renderPdfBytesPreviewImages(bytes, 4);
    onProgress?.(100, 'Done');
    return {
      blob,
      fileName: `${stripExtension(file.name)}_${targetLang}.pdf`,
      mimeType: 'application/pdf',
      originalSizeBytes: file.size,
      outputSizeBytes: blob.size,
      pageCount,
      previewImages,
      previewText: finalBody.slice(0, 5000),
      summaryText: `Translated ${pages.length} page(s) from ${sourceLang.toUpperCase()} to ${targetLang.toUpperCase()} into Unicode-rendered PDF.`,
      metrics: [
        { label: 'Language Pair', value: `${sourceLang.toUpperCase()} -> ${targetLang.toUpperCase()}` },
        { label: 'Mode', value: onlineSuccessCount > 0 ? 'Hybrid API + Glossary' : 'Offline Glossary' },
        { label: 'PDF Pages', value: String(pageCount) },
      ],
    };
  }

  // Standard WinAnsi vector PDF for EN / ID
  const pdfDoc = await PDFDocument.create();
  pdfDoc.setCreator('Asahimas All in One Tools');
  pdfDoc.setProducer('Asahimas Translation Engine');
  const regular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const bold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const pageW = 595.28;
  const pageH = 841.89;
  const marginX = 46;
  const maxW = pageW - marginX * 2;
  let page = pdfDoc.addPage([pageW, pageH]);
  let y = pageH - 64;

  page.drawRectangle({
    x: 0,
    y: pageH - 48,
    width: pageW,
    height: 48,
    color: rgb(15 / 255, 76 / 255, 129 / 255),
  });
  page.drawText(
    sanitizeWinAnsi(
      `PT ASAHIMAS TRANSLATION (${sourceLang.toUpperCase()} -> ${targetLang.toUpperCase()})`
    ),
    { x: marginX, y: pageH - 30, size: 11, font: bold, color: rgb(1, 1, 1) }
  );

  const lines = wrapTextToWidth(finalBody, regular, 10.5, maxW);
  for (const line of lines) {
    if (y < 46) {
      page = pdfDoc.addPage([pageW, pageH]);
      y = pageH - 50;
    }
    if (line) {
      page.drawText(sanitizeWinAnsi(line), {
        x: marginX,
        y,
        size: 10.5,
        font: regular,
        color: rgb(0.14, 0.17, 0.22),
      });
    }
    y -= 15;
  }

  const outBytes = await pdfDoc.save();
  const blob = uint8ArrayToBlob(outBytes, 'application/pdf');
  const outPages = pdfDoc.getPageCount();
  const previewImages = await renderPdfBytesPreviewImages(outBytes, 4);

  onProgress?.(100, 'Done');
  return {
    blob,
    fileName: `${stripExtension(file.name)}_${targetLang}.pdf`,
    mimeType: 'application/pdf',
    originalSizeBytes: file.size,
    outputSizeBytes: blob.size,
    pageCount: outPages,
    previewImages,
    previewText: finalBody.slice(0, 5000),
    summaryText: `Translated ${pages.length} page(s) (${sourceLang.toUpperCase()} -> ${targetLang.toUpperCase()}) using ${onlineSuccessCount > 0 ? 'MyMemory API + Asahimas Glossary' : 'Offline Asahimas Glossary'}.`,
    metrics: [
      { label: 'Language Pair', value: `${sourceLang.toUpperCase()} -> ${targetLang.toUpperCase()}` },
      { label: 'Mode', value: onlineSuccessCount > 0 ? 'Hybrid API + Glossary' : 'Offline Glossary' },
      { label: 'Output Pages', value: String(outPages) },
    ],
  };
}

// ---------- PDF TO MARKDOWN ----------

interface MdRowCluster {
  y: number;
  cells: string[];
  rawText: string;
  maxFontSize: number;
}

function splitRowIntoCells(
  items: { str: string; x: number; y: number; fontSize: number }[]
): string[] {
  const sorted = [...items].sort((a, b) => a.x - b.x);
  const cells: string[] = [];
  let current = '';

  for (let i = 0; i < sorted.length; i++) {
    const it = sorted[i]!;
    const txt = it.str.trim();
    if (!txt) continue;
    if (!current) {
      current = txt;
    } else {
      const prev = sorted[i - 1]!;
      const prevEndEst = prev.x + prev.str.length * (prev.fontSize || 10) * 0.52;
      const gap = it.x - prevEndEst;
      if (gap > 24) {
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

async function runPdfToMarkdown(input: ToolExecutionInput): Promise<ToolExecutionResult> {
  const { files, options, onProgress } = input;
  const file = files[0];
  if (!file) {
    throw new Error('Please upload a PDF file.');
  }

  const includePageBreaks =
    options.includePageSeparators !== false && options.includePageBreaks !== false;
  const detectHeadings = options.detectHeadings !== false;

  onProgress?.(25, 'Extracting structured PDF typography (with auto-OCR if scanned)...');
  const { pages } = await extractPdfTextWithOcrFallback(file, {
    onPageProgress: (c, t, m) => onProgress?.(25 + Math.round((c / Math.max(1, t)) * 30), m),
  });
  const allItems = pages.flatMap((p) => p.items);
  const avgFont =
    allItems.length > 0
      ? allItems.reduce((sum, it) => sum + (it.fontSize || 11), 0) / allItems.length
      : 11;

  onProgress?.(65, 'Generating clean Markdown headings, lists, and tables...');
  const mdPages: string[] = [];

  for (const page of pages) {
    const nonEmpty = page.items.filter((i) => i.str.trim().length > 0);
    if (nonEmpty.length === 0) {
      if (page.text.trim()) {
        mdPages.push(page.text.trim());
      } else {
        mdPages.push(`*Page ${page.pageNumber}: No selectable text detected.*`);
      }
      continue;
    }

    const sorted = [...nonEmpty].sort((a, b) => b.y - a.y);
    const yClusters: { anchorY: number; items: typeof nonEmpty }[] = [];
    for (const item of sorted) {
      const tol = Math.max(4.5, (item.fontSize || 11) * 0.42);
      const match = yClusters.find((c) => Math.abs(c.anchorY - item.y) <= tol);
      if (match) match.items.push(item);
      else yClusters.push({ anchorY: item.y, items: [item] });
    }
    yClusters.sort((a, b) => b.anchorY - a.anchorY);

    const rows: MdRowCluster[] = yClusters.map((c) => {
      const cells = splitRowIntoCells(c.items);
      const rawText = [...c.items]
        .sort((a, b) => a.x - b.x)
        .map((i) => i.str.trim())
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim();
      const maxFontSize = Math.max(...c.items.map((i) => i.fontSize || 11));
      return { y: c.anchorY, cells, rawText, maxFontSize };
    });

    const outLines: string[] = [];
    let i = 0;
    while (i < rows.length) {
      const row = rows[i]!;
      // Detect contiguous multi-column table block (>= 2 consecutive rows with >= 2 cells and same cell count)
      if (
        row.cells.length >= 2 &&
        i + 1 < rows.length &&
        rows[i + 1]!.cells.length >= 2
      ) {
        const tableRows: string[][] = [row.cells];
        let j = i + 1;
        while (j < rows.length && rows[j]!.cells.length >= 2) {
          tableRows.push(rows[j]!.cells);
          j++;
        }
        const colCount = Math.max(...tableRows.map((r) => r.length));
        const padRow = (r: string[]) => {
          const padded = [...r];
          while (padded.length < colCount) padded.push('');
          return `| ${padded.map((c) => c.replace(/\|/g, '\\|')).join(' | ')} |`;
        };
        outLines.push('');
        outLines.push(padRow(tableRows[0]!));
        outLines.push(`| ${new Array(colCount).fill('---').join(' | ')} |`);
        for (let r = 1; r < tableRows.length; r++) {
          outLines.push(padRow(tableRows[r]!));
        }
        outLines.push('');
        i = j;
        continue;
      }

      const txt = row.rawText;
      if (!txt) {
        i++;
        continue;
      }

      if (
        detectHeadings &&
        row.maxFontSize >= avgFont * 1.32 &&
        row.maxFontSize > avgFont + 2 &&
        txt.length < 140
      ) {
        outLines.push(`# ${txt}`);
      } else if (
        detectHeadings &&
        row.maxFontSize >= avgFont * 1.15 &&
        row.maxFontSize > avgFont + 1.2 &&
        txt.length < 160
      ) {
        outLines.push(`## ${txt}`);
      } else if (
        detectHeadings &&
        row.maxFontSize >= avgFont * 1.07 &&
        row.maxFontSize > avgFont + 0.8 &&
        txt.length < 100 &&
        !txt.endsWith('.')
      ) {
        outLines.push(`### ${txt}`);
      } else if (/^[•●▪◦\-*]\s+/.test(txt)) {
        outLines.push(`- ${txt.replace(/^[•●▪◦\-*]\s+/, '')}`);
      } else {
        outLines.push(txt);
      }
      i++;
    }

    mdPages.push(outLines.join('\n').replace(/\n{3,}/g, '\n\n').trim());
  }

  const separator = includePageBreaks ? '\n\n---\n\n' : '\n\n';
  const markdown = mdPages.join(separator);
  const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });

  onProgress?.(100, 'Done');
  return {
    blob,
    fileName: `${stripExtension(file.name)}.md`,
    mimeType: 'text/markdown',
    originalSizeBytes: file.size,
    outputSizeBytes: blob.size,
    pageCount: pages.length,
    previewText: markdown.slice(0, 6000),
    summaryText: `Converted ${pages.length} PDF page(s) into structured Markdown (.md) with automatic headings, bullet lists, and pipe tables.`,
    metrics: [
      { label: 'Pages', value: String(pages.length) },
      { label: 'Characters', value: String(markdown.length) },
      { label: 'MD Size', value: formatBytes(blob.size) },
    ],
  };
}

// ---------- IMAGE FACTORY TOOLS ----------

function normalizeQuality(raw: unknown, fallback = 0.72): number {
  const num = Number(raw);
  if (!Number.isFinite(num) || num <= 0) return fallback;
  const normalized = num > 1 ? num / 100 : num;
  return Math.max(0.1, Math.min(0.98, normalized));
}

function normalizeImageMime(raw: unknown, fallback: 'image/jpeg' | 'image/png' | 'image/webp'): 'image/jpeg' | 'image/png' | 'image/webp' {
  const val = String(raw ?? '').toLowerCase().trim();
  if (val === 'png' || val === 'image/png') return 'image/png';
  if (val === 'webp' || val === 'image/webp') return 'image/webp';
  if (val === 'jpg' || val === 'jpeg' || val === 'image/jpeg') return 'image/jpeg';
  return fallback;
}

function mimeToExt(mime: 'image/jpeg' | 'image/png' | 'image/webp'): string {
  if (mime === 'image/png') return 'png';
  if (mime === 'image/webp') return 'webp';
  return 'jpg';
}

async function processSingleImageCanvas(
  file: File,
  targetMime: 'image/jpeg' | 'image/png' | 'image/webp',
  quality: number,
  maxWidth: number
): Promise<{ blob: Blob; dataUrl: string; width: number; height: number }> {
  const img = await loadImageFromFile(file);
  const srcW = Math.max(1, img.naturalWidth || img.width);
  const srcH = Math.max(1, img.naturalHeight || img.height);

  let dstW = srcW;
  let dstH = srcH;
  if (maxWidth > 0 && srcW > maxWidth) {
    const ratio = maxWidth / srcW;
    dstW = Math.round(srcW * ratio);
    dstH = Math.max(1, Math.round(srcH * ratio));
  }

  const canvas = document.createElement('canvas');
  canvas.width = dstW;
  canvas.height = dstH;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable');
  }
  if (targetMime === 'image/jpeg') {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, dstW, dstH);
  }
  ctx.drawImage(img, 0, 0, dstW, dstH);

  const dataUrl = canvas.toDataURL(targetMime, quality);
  const bytes = dataUrlToUint8Array(dataUrl);
  const blob = uint8ArrayToBlob(bytes, targetMime);
  return { blob, dataUrl, width: dstW, height: dstH };
}

async function runCompressImage(input: ToolExecutionInput): Promise<ToolExecutionResult> {
  const { files, options, onProgress } = input;
  if (files.length === 0) {
    throw new Error('Please upload at least one image file to compress.');
  }

  const quality = normalizeQuality(options.quality, 0.72);
  const maxWidth = Math.max(0, Number(options.maxWidth ?? 1600));
  const origTotal = totalFileSize(files);
  const results: { fileName: string; blob: Blob; dataUrl: string; mime: string }[] = [];

  for (let i = 0; i < files.length; i++) {
    const file = files[i]!;
    onProgress?.(
      15 + Math.round(((i + 1) / files.length) * 70),
      `Compressing ${file.name}...`
    );

    const lower = file.name.toLowerCase();
    const preferredMime: 'image/jpeg' | 'image/png' | 'image/webp' =
      file.type === 'image/webp' || lower.endsWith('.webp')
        ? 'image/webp'
        : file.type === 'image/png' || lower.endsWith('.png')
          ? 'image/webp' // WebP yields genuine lossy compression even for PNGs with alpha
          : 'image/jpeg';

    const targetMime = options.targetFormat
      ? normalizeImageMime(options.targetFormat, preferredMime)
      : preferredMime;

    const processed = await processSingleImageCanvas(file, targetMime, quality, maxWidth);
    const ext = mimeToExt(targetMime);
    results.push({
      fileName: `${stripExtension(file.name)}_compressed.${ext}`,
      blob: processed.blob,
      dataUrl: processed.dataUrl,
      mime: targetMime,
    });
  }

  if (results.length === 1) {
    const single = results[0]!;
    const savedPct = Math.max(0, ((origTotal - single.blob.size) / Math.max(1, origTotal)) * 100);
    onProgress?.(100, 'Done');
    return {
      blob: single.blob,
      fileName: single.fileName,
      mimeType: single.mime,
      originalSizeBytes: origTotal,
      outputSizeBytes: single.blob.size,
      previewImages: [single.dataUrl],
      summaryText: `Compressed "${files[0]!.name}" from ${formatBytes(origTotal)} to ${formatBytes(single.blob.size)} (${savedPct.toFixed(1)}% reduction).`,
      metrics: [
        { label: 'Original Size', value: formatBytes(origTotal) },
        { label: 'Compressed Size', value: formatBytes(single.blob.size) },
        { label: 'Space Saved', value: `${savedPct.toFixed(1)}%` },
      ],
    };
  }

  onProgress?.(90, 'Packaging compressed images into ZIP...');
  const zip = new JSZip();
  let sumOut = 0;
  for (const item of results) {
    sumOut += item.blob.size;
    zip.file(item.fileName, await item.blob.arrayBuffer());
  }
  const zipBlob = await zip.generateAsync({ type: 'blob' });
  const savedPct = Math.max(0, ((origTotal - sumOut) / Math.max(1, origTotal)) * 100);

  onProgress?.(100, 'Done');
  return {
    blob: zipBlob,
    fileName: 'Asahimas_Compressed_Images.zip',
    mimeType: 'application/zip',
    originalSizeBytes: origTotal,
    outputSizeBytes: zipBlob.size,
    previewImages: results.slice(0, 6).map((r) => r.dataUrl),
    summaryText: `Compressed ${results.length} images (raw image total reduced by ${savedPct.toFixed(1)}%) into ZIP archive.`,
    metrics: [
      { label: 'Images', value: String(results.length) },
      { label: 'Original Total', value: formatBytes(origTotal) },
      { label: 'Space Saved', value: `${savedPct.toFixed(1)}%` },
    ],
  };
}

async function runConvertImage(input: ToolExecutionInput): Promise<ToolExecutionResult> {
  const { files, options, onProgress } = input;
  if (files.length === 0) {
    throw new Error('Please upload at least one image file to convert.');
  }

  const targetMime = normalizeImageMime(options.targetFormat, 'image/webp');
  const ext = mimeToExt(targetMime);
  const quality = normalizeQuality(options.quality, 0.9);
  const maxWidth = Math.max(0, Number(options.maxWidth ?? 0));
  const origTotal = totalFileSize(files);

  const results: { fileName: string; blob: Blob; dataUrl: string }[] = [];

  for (let i = 0; i < files.length; i++) {
    const file = files[i]!;
    onProgress?.(
      15 + Math.round(((i + 1) / files.length) * 70),
      `Converting ${file.name} to ${ext.toUpperCase()}...`
    );
    const processed = await processSingleImageCanvas(file, targetMime, quality, maxWidth);
    results.push({
      fileName: `${stripExtension(file.name)}.${ext}`,
      blob: processed.blob,
      dataUrl: processed.dataUrl,
    });
  }

  if (results.length === 1) {
    const single = results[0]!;
    onProgress?.(100, 'Done');
    return {
      blob: single.blob,
      fileName: single.fileName,
      mimeType: targetMime,
      originalSizeBytes: origTotal,
      outputSizeBytes: single.blob.size,
      previewImages: [single.dataUrl],
      summaryText: `Converted "${files[0]!.name}" to ${ext.toUpperCase()} (${formatBytes(single.blob.size)}).`,
      metrics: [
        { label: 'Target Format', value: ext.toUpperCase() },
        { label: 'Original Size', value: formatBytes(origTotal) },
        { label: 'Output Size', value: formatBytes(single.blob.size) },
      ],
    };
  }

  onProgress?.(90, 'Bundling converted images into ZIP...');
  const zip = new JSZip();
  for (const item of results) {
    zip.file(item.fileName, await item.blob.arrayBuffer());
  }
  const zipBlob = await zip.generateAsync({ type: 'blob' });

  onProgress?.(100, 'Done');
  return {
    blob: zipBlob,
    fileName: `Asahimas_Converted_${ext.toUpperCase()}.zip`,
    mimeType: 'application/zip',
    originalSizeBytes: origTotal,
    outputSizeBytes: zipBlob.size,
    previewImages: results.slice(0, 6).map((r) => r.dataUrl),
    summaryText: `Converted ${results.length} image(s) to ${ext.toUpperCase()} inside a ZIP archive.`,
    metrics: [
      { label: 'Images Converted', value: String(results.length) },
      { label: 'Target Format', value: ext.toUpperCase() },
      { label: 'ZIP Size', value: formatBytes(zipBlob.size) },
    ],
  };
}

// ---------- ASAHIMAS QR ASSET LABEL PDF ----------

async function runQrLabelPdf(input: ToolExecutionInput): Promise<ToolExecutionResult> {
  const { options, onProgress } = input;

  const assetId = sanitizeWinAnsi(String(options.assetId ?? 'AFG-F3-2026-001').trim() || 'AFG-001');
  const plantArea = sanitizeWinAnsi(String(options.plantArea ?? 'Furnace F3').trim() || 'Plant Area');
  const inspector = sanitizeWinAnsi(String(options.inspector ?? 'QC Engineering').trim() || 'Inspector');
  const copies = Math.max(1, Math.min(60, Math.round(Number(options.copies ?? 12))));
  const payload = String(
    options.qrPayload ??
      `https://www.amfg.co.id/asset/${encodeURIComponent(assetId)}?area=${encodeURIComponent(plantArea)}`
  ).trim();

  onProgress?.(25, 'Generating high-contrast QR matrix...');
  const qrDataUrl = await QRCode.toDataURL(payload, {
    width: 320,
    margin: 1,
    errorCorrectionLevel: 'M',
    color: {
      dark: '#0F172A',
      light: '#FFFFFF',
    },
  });

  onProgress?.(55, `Laying out ${copies} Asahimas asset labels on A4 sheet...`);
  const pdfDoc = await PDFDocument.create();
  pdfDoc.setTitle(sanitizeWinAnsi(`Asahimas QR Asset Labels - ${assetId}`));
  pdfDoc.setCreator('Asahimas All in One Tools');
  pdfDoc.setProducer('Asahimas Factory Label Generator');

  const regular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const bold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const qrImage = await pdfDoc.embedPng(dataUrlToUint8Array(qrDataUrl));

  const pageW = 595.28;
  const pageH = 841.89;
  const marginX = 28;
  const topHeaderH = 44;
  const marginBottom = 28;
  const cols = copies <= 6 ? 2 : 3;
  const rowsPerPage = copies <= 6 ? 4 : 6;
  const labelsPerPage = cols * rowsPerPage;

  const colGap = 10;
  const rowGap = 10;
  const cardW = (pageW - marginX * 2 - colGap * (cols - 1)) / cols;
  const availH = pageH - topHeaderH - marginBottom - 16;
  const cardH = (availH - rowGap * (rowsPerPage - 1)) / rowsPerPage;

  const totalPages = Math.ceil(copies / labelsPerPage);
  const dateStr = new Date().toISOString().slice(0, 10);

  let labelIdx = 0;
  for (let p = 0; p < totalPages; p++) {
    const page = pdfDoc.addPage([pageW, pageH]);

    // Sheet Header
    page.drawRectangle({
      x: 0,
      y: pageH - topHeaderH,
      width: pageW,
      height: topHeaderH,
      color: rgb(15 / 255, 76 / 255, 129 / 255),
    });
    page.drawText('PT ASAHIMAS FLAT GLASS TBK — FACTORY ASSET & QR LABEL SHEET', {
      x: marginX,
      y: pageH - 27,
      size: 10.5,
      font: bold,
      color: rgb(1, 1, 1),
    });

    for (let r = 0; r < rowsPerPage && labelIdx < copies; r++) {
      for (let c = 0; c < cols && labelIdx < copies; c++) {
        labelIdx += 1;
        const x = marginX + c * (cardW + colGap);
        const y = pageH - topHeaderH - 12 - (r + 1) * cardH - r * rowGap;

        // Card border + top accent stripe
        page.drawRectangle({
          x,
          y,
          width: cardW,
          height: cardH,
          color: rgb(1, 1, 1),
          borderColor: rgb(0.75, 0.8, 0.88),
          borderWidth: 0.8,
        });
        page.drawRectangle({
          x,
          y: y + cardH - 16,
          width: cardW,
          height: 16,
          color: rgb(15 / 255, 76 / 255, 129 / 255),
        });
        page.drawRectangle({
          x,
          y: y + cardH - 18,
          width: cardW,
          height: 2,
          color: rgb(229 / 255, 50 / 255, 45 / 255),
        });

        page.drawText('PT ASAHIMAS FLAT GLASS TBK', {
          x: x + 6,
          y: y + cardH - 11.5,
          size: cols === 2 ? 7.5 : 6.2,
          font: bold,
          color: rgb(1, 1, 1),
        });

        // QR Code on left
        const qrSize = Math.min(cardH - 28, cardW * 0.42);
        const qrX = x + 6;
        const qrY = y + (cardH - 18 - qrSize) / 2;
        page.drawImage(qrImage, {
          x: qrX,
          y: qrY,
          width: qrSize,
          height: qrSize,
        });

        // Metadata on right
        const infoX = qrX + qrSize + 7;
        const infoMaxW = Math.max(30, x + cardW - infoX - 5);
        const textFontSize = cols === 2 ? 8.5 : 7.2;

        const idLines = wrapTextToWidth(assetId, bold, textFontSize + 1, infoMaxW);
        page.drawText(sanitizeWinAnsi(idLines[0] ?? assetId), {
          x: infoX,
          y: y + cardH - 32,
          size: textFontSize + 1,
          font: bold,
          color: rgb(15 / 255, 76 / 255, 129 / 255),
        });

        const areaLines = wrapTextToWidth(`Area: ${plantArea}`, regular, textFontSize, infoMaxW);
        page.drawText(sanitizeWinAnsi(areaLines[0] ?? ''), {
          x: infoX,
          y: y + cardH - 46,
          size: textFontSize,
          font: regular,
          color: rgb(0.18, 0.22, 0.28),
        });

        const inspLines = wrapTextToWidth(`QC: ${inspector}`, regular, textFontSize, infoMaxW);
        page.drawText(sanitizeWinAnsi(inspLines[0] ?? ''), {
          x: infoX,
          y: y + cardH - 59,
          size: textFontSize,
          font: regular,
          color: rgb(0.18, 0.22, 0.28),
        });

        page.drawText(`Date: ${dateStr} | #${labelIdx}`, {
          x: infoX,
          y: y + 10,
          size: Math.max(6, textFontSize - 1),
          font: regular,
          color: rgb(0.42, 0.48, 0.56),
        });
      }
    }
  }

  onProgress?.(88, 'Rendering label sheet preview...');
  const pdfBytes = await pdfDoc.save();
  const blob = uint8ArrayToBlob(pdfBytes, 'application/pdf');
  const preview = await renderPdfPageToDataUrl(pdfBytes, 1, 1.3, 'image/jpeg', 0.88);

  onProgress?.(100, 'Done');
  return {
    blob,
    fileName: `Asahimas_QR_Labels_${assetId.replace(/[^a-zA-Z0-9_-]/g, '_')}.pdf`,
    mimeType: 'application/pdf',
    originalSizeBytes: totalFileSize(input.files),
    outputSizeBytes: blob.size,
    pageCount: totalPages,
    previewImages: [preview.dataUrl],
    previewText: `Asset ID: ${assetId}\nPlant Area: ${plantArea}\nInspector: ${inspector}\nCopies: ${copies}\nQR Payload: ${payload}`,
    summaryText: `Generated ${copies} printable PT Asahimas QR asset labels across ${totalPages} A4 sheet(s) for ${assetId} (${plantArea}).`,
    metrics: [
      { label: 'Labels Generated', value: String(copies) },
      { label: 'A4 Pages', value: String(totalPages) },
      { label: 'Asset ID', value: assetId },
    ],
  };
}

export async function runIntelligenceTool(
  input: ToolExecutionInput
): Promise<ToolExecutionResult> {
  switch (input.toolId) {
    case 'ai-summarizer':
      return runAiSummarizer(input);
    case 'translate-pdf':
      return runTranslatePdf(input);
    case 'pdf-to-markdown':
      return runPdfToMarkdown(input);
    case 'compress-image':
      return runCompressImage(input);
    case 'convert-image':
      return runConvertImage(input);
    case 'qr-label-pdf':
      return runQrLabelPdf(input);
    default:
      throw new Error(`Unsupported intelligence/factory tool: ${input.toolId}`);
  }
}
