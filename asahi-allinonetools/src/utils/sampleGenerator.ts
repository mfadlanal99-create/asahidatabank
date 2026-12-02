import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import {
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';
import * as XLSX from 'xlsx';
import PptxGenJS from 'pptxgenjs';
import type { ToolDefinition, ToolId } from '@/types/tools';
import { sanitizeWinAnsi } from '@/utils/pdfRender';

async function createSampleInspectionPdf(
  fileName: string,
  options?: { variant?: 'primary' | 'part1' | 'part2' | 'compareA' | 'compareB'; includeFormFields?: boolean }
): Promise<File> {
  const variant = options?.variant ?? 'primary';
  const pdfDoc = await PDFDocument.create();
  pdfDoc.setTitle('PT Asahimas Flat Glass Tbk — Inspection & Quality Report');
  pdfDoc.setAuthor('PT Asahimas Flat Glass Tbk — Quality Assurance');
  pdfDoc.setCreator('Asahimas All in One Tools');

  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const blue = rgb(0.059, 0.298, 0.506); // #0F4C81
  const red = rgb(0.898, 0.196, 0.176); // #E5322D
  const dark = rgb(0.11, 0.15, 0.22);
  const muted = rgb(0.38, 0.44, 0.52);
  const lineGray = rgb(0.85, 0.88, 0.92);
  const bgLight = rgb(0.96, 0.97, 0.99);

  const drawHeader = (page: ReturnType<PDFDocument['addPage']>, subtitle: string, pageTag: string) => {
    const { width, height } = page.getSize();
    page.drawRectangle({ x: 0, y: height - 74, width, height: 74, color: blue });
    page.drawRectangle({ x: 0, y: height - 78, width, height: 4, color: red });
    page.drawText(sanitizeWinAnsi('PT ASAHIMAS FLAT GLASS TBK'), {
      x: 42,
      y: height - 34,
      size: 16,
      font: fontBold,
      color: rgb(1, 1, 1),
    });
    page.drawText(sanitizeWinAnsi(subtitle), {
      x: 42,
      y: height - 54,
      size: 10,
      font: fontRegular,
      color: rgb(0.86, 0.92, 0.98),
    });
    page.drawText(sanitizeWinAnsi(pageTag), {
      x: width - 130,
      y: height - 36,
      size: 9,
      font: fontBold,
      color: rgb(1, 0.85, 0.65),
    });
  };

  if (variant === 'part1' || variant === 'part2') {
    const isPart1 = variant === 'part1';
    for (let i = 1; i <= 2; i++) {
      const page = pdfDoc.addPage([595.28, 841.89]);
      drawHeader(
        page,
        isPart1
          ? 'Float Furnace F3 — Hot-End Telemetry Report (Part 1)'
          : 'Cold-End Optical Inspection & Dispatch Log (Part 2)',
        `${isPart1 ? 'PART 1' : 'PART 2'} • P${i}/2`
      );
      let y = 730;
      page.drawText(
        sanitizeWinAnsi(
          isPart1
            ? `Section ${i}.1: Furnace Thermal Profile & Tin Bath Atmosphere`
            : `Section ${i}.1: Automated Laser Defect Scanner & Cutting Yield`
        ),
        { x: 42, y, size: 13, font: fontBold, color: blue }
      );
      y -= 24;

      const lines = isPart1
        ? [
            'Facility: Cikampek Industrial Plant — Float Line F3',
            'Classification: CONFIDENTIAL — Internal Engineering Audit',
            'Crown Peak Temperature: 1,585 C (+/- 4 C stability over 24h shift)',
            'Tin Bath Atmosphere: 94.2% Nitrogen / 5.8% Hydrogen protective blanket',
            'Annealing Lehr Zone A-E gradient verified within SNI 15-0047 tolerance.',
            `Log Page ${i}: Refractory wall infrared scan shows normal wear profile.`,
          ]
        : [
            'Facility: Cikampek Cold-End Packaging & Dispatch Bay 04',
            'Classification: CONFIDENTIAL — Quality Control Release',
            'Optical Scanner Threshold: 0.15 mm micro-bubble rejection sensitivity',
            'Line Yield Rate: 96.4% prime architectural clear & tinted float glass',
            'Safety Verification: Cullet return conveyor interlocks tested OK.',
            `Log Page ${i}: Container loading manifest cleared for domestic & export.`,
          ];

      for (const line of lines) {
        page.drawText(sanitizeWinAnsi(line), { x: 42, y, size: 10.5, font: fontRegular, color: dark });
        y -= 20;
      }

      y -= 10;
      page.drawRectangle({ x: 42, y: y - 90, width: 510, height: 95, color: bgLight, borderColor: lineGray, borderWidth: 1 });
      page.drawText(sanitizeWinAnsi('Inspection Parameter Summary'), { x: 54, y: y - 18, size: 10.5, font: fontBold, color: blue });
      page.drawText(
        sanitizeWinAnsi(
          isPart1
            ? 'Batch ID: AMFG-F3-2026-11A  |  Pull Rate: 680 TPD  |  Status: PASS'
            : 'Batch ID: AMFG-CE-2026-11B  |  Sheets Inspected: 4,280  |  Status: APPROVED'
        ),
        { x: 54, y: y - 44, size: 10, font: fontRegular, color: dark }
      );
      page.drawText(sanitizeWinAnsi('Prepared by PT Asahimas Flat Glass Tbk Engineering Division'), {
        x: 54,
        y: y - 68,
        size: 9,
        font: fontRegular,
        color: muted,
      });
    }

    const bytes = await pdfDoc.save();
    return new File([new Uint8Array(bytes)], fileName, { type: 'application/pdf' });
  }

  if (variant === 'compareA' || variant === 'compareB') {
    const isRevA = variant === 'compareA';
    const page = pdfDoc.addPage([595.28, 841.89]);
    drawHeader(
      page,
      isRevA
        ? 'Specification Sheet — Float Glass Quality Standard (Rev 1.0)'
        : 'Specification Sheet — Float Glass Quality Standard (Rev 2.0)',
      isRevA ? 'REV 1.0' : 'REV 2.0'
    );
    const sharedAndDiff = isRevA
      ? [
          'Document ID: AMFG-SPEC-2026-009',
          'Plant Location: Cikampek Float Furnace F3',
          'Standard Reference: SNI 15-0047-2005 & JIS R 3202',
          'Target Thickness Tolerance: 5.00 mm +/- 0.20 mm',
          'Annealing Lehr Exit Temperature: 115 C maximum',
          'Optical Distortion Limit: 1.50 diopter peak',
          'Shift Inspection Interval: Every 120 minutes',
          'Status: Draft Review — Pending QA Sign-Off',
        ]
      : [
          'Document ID: AMFG-SPEC-2026-009',
          'Plant Location: Cikampek Float Furnace F3',
          'Standard Reference: SNI 15-0047-2005 & JIS R 3202',
          'Target Thickness Tolerance: 5.00 mm +/- 0.15 mm (Tightened)',
          'Annealing Lehr Exit Temperature: 110 C maximum',
          'Optical Distortion Limit: 1.50 diopter peak',
          'Shift Inspection Interval: Every 60 minutes (Updated)',
          'Status: CONFIDENTIAL — Approved for Production Line F3',
        ];
    let y = 720;
    for (const line of sharedAndDiff) {
      page.drawText(sanitizeWinAnsi(line), { x: 42, y, size: 11, font: fontRegular, color: dark });
      y -= 26;
    }
    const bytes = await pdfDoc.save();
    return new File([new Uint8Array(bytes)], fileName, { type: 'application/pdf' });
  }

  // Primary 3-page report
  // Page 1
  const page1 = pdfDoc.addPage([595.28, 841.89]);
  drawHeader(page1, 'Float Furnace & Quality Control Inspection Report', 'CONFIDENTIAL • PAGE 1/3');

  let y = 724;
  page1.drawText(sanitizeWinAnsi('1. Executive Summary & Furnace Telemetry'), {
    x: 42,
    y,
    size: 14,
    font: fontBold,
    color: blue,
  });
  y -= 22;

  const p1Paragraphs = [
    'This report documents daily float glass melting, tin bath conditioning, and optical quality',
    'control inspections conducted at PT Asahimas Flat Glass Tbk (Cikampek Plant — Furnace F3).',
    'All glass ribbons produced during Shift A, B, and C met architectural and automotive grades.',
    'Classification: CONFIDENTIAL — For authorized engineering and QA leadership review only.',
  ];
  for (const line of p1Paragraphs) {
    page1.drawText(sanitizeWinAnsi(line), { x: 42, y, size: 10.5, font: fontRegular, color: dark });
    y -= 17;
  }

  y -= 12;
  page1.drawText(sanitizeWinAnsi('Equipment & Quality Control Metrics'), {
    x: 42,
    y,
    size: 12,
    font: fontBold,
    color: blue,
  });
  y -= 18;

  const tableRows = [
    ['Checkpoint / Line Zone', 'Measured Value', 'Specification', 'Status'],
    ['Furnace F3 Melting Zone', '1,584 C', '1,575 - 1,595 C', 'PASS'],
    ['Tin Bath H2 Concentration', '5.8 %', '5.0 - 7.0 %', 'PASS'],
    ['Clear Float 5mm Thickness', '5.02 mm', '5.00 +/- 0.15 mm', 'PASS'],
    ['Micro-Bubble Defect Rate', '0.08 / m2', '< 0.25 / m2', 'PASS'],
    ['Annealing Residual Stress', '14.2 nm/cm', '< 25.0 nm/cm', 'PASS'],
  ];

  const colWidths = [195, 110, 125, 80];
  tableRows.forEach((row, rIdx) => {
    const rowY = y - rIdx * 24;
    page1.drawRectangle({
      x: 42,
      y: rowY - 6,
      width: 510,
      height: 24,
      color: rIdx === 0 ? blue : rIdx % 2 === 1 ? bgLight : rgb(1, 1, 1),
      borderColor: lineGray,
      borderWidth: 0.75,
    });
    let colX = 50;
    row.forEach((cell, cIdx) => {
      page1.drawText(sanitizeWinAnsi(cell), {
        x: colX,
        y: rowY + 2,
        size: 9.5,
        font: rIdx === 0 || cIdx === 3 ? fontBold : fontRegular,
        color: rIdx === 0 ? rgb(1, 1, 1) : cIdx === 3 ? rgb(0.05, 0.52, 0.28) : dark,
      });
      colX += colWidths[cIdx];
    });
  });

  // Page 2
  const page2 = pdfDoc.addPage([595.28, 841.89]);
  drawHeader(page2, 'Safety Protocols, Cold-End Output & Shift KPI', 'CONFIDENTIAL • PAGE 2/3');

  y = 724;
  page2.drawText(sanitizeWinAnsi('2. Cold-End Inspection & Plant Safety Checklist'), {
    x: 42,
    y,
    size: 14,
    font: fontBold,
    color: blue,
  });
  y -= 22;

  const safetyNotes = [
    '- PPE & Heat-Shield Compliance: 100% verified across Furnace F3 hot-end operators.',
    '- Laser Thickness & Flatness Scanner: Calibrated at 06:00 WIB with zero drift.',
    '- Cullet Recycling Ratio: 28.4% recovered clean cullet fed back to batch house.',
    '- Emergency Diesel Generator & Cooling Tower Backup: Weekly load test passed.',
    '- Packaging & Export Readiness: 1,420 Jumbo & DLF crates sealed with QR traceability.',
  ];
  for (const note of safetyNotes) {
    page2.drawText(sanitizeWinAnsi(note), { x: 42, y, size: 10.5, font: fontRegular, color: dark });
    y -= 20;
  }

  y -= 16;
  page2.drawText(sanitizeWinAnsi('Shift Production Summary (Tons & Yield)'), {
    x: 42,
    y,
    size: 12,
    font: fontBold,
    color: blue,
  });
  y -= 18;

  const shiftRows = [
    ['Shift Team', 'Glass Grade', 'Output (Tons)', 'Yield %'],
    ['Shift A (06:00-14:00)', 'Planibel Clear 5mm', '232.4 T', '96.8%'],
    ['Shift B (14:00-22:00)', 'Planibel Clear 8mm', '228.9 T', '95.9%'],
    ['Shift C (22:00-06:00)', 'Euro Grey 6mm', '224.1 T', '96.2%'],
  ];
  const shiftWidths = [165, 165, 100, 80];
  shiftRows.forEach((row, rIdx) => {
    const rowY = y - rIdx * 24;
    page2.drawRectangle({
      x: 42,
      y: rowY - 6,
      width: 510,
      height: 24,
      color: rIdx === 0 ? blue : rIdx % 2 === 1 ? bgLight : rgb(1, 1, 1),
      borderColor: lineGray,
      borderWidth: 0.75,
    });
    let colX = 50;
    row.forEach((cell, cIdx) => {
      page2.drawText(sanitizeWinAnsi(cell), {
        x: colX,
        y: rowY + 2,
        size: 9.5,
        font: rIdx === 0 ? fontBold : fontRegular,
        color: rIdx === 0 ? rgb(1, 1, 1) : dark,
      });
      colX += shiftWidths[cIdx];
    });
  });

  // Page 3 — Sign-Off & AcroForm Fields
  const page3 = pdfDoc.addPage([595.28, 841.89]);
  drawHeader(page3, 'Quality Assurance Approval & Archival Form', 'CONFIDENTIAL • PAGE 3/3');

  y = 724;
  page3.drawText(sanitizeWinAnsi('3. Official QC Sign-Off & Interactive Form'), {
    x: 42,
    y,
    size: 14,
    font: fontBold,
    color: blue,
  });
  y -= 24;

  page3.drawText(
    sanitizeWinAnsi(
      'Authorized personnel must verify furnace batch measurements prior to warehouse release.'
    ),
    { x: 42, y, size: 10.5, font: fontRegular, color: dark }
  );

  const includeForms = options?.includeFormFields !== false;
  if (includeForms) {
    const form = pdfDoc.getForm();

    page3.drawText(sanitizeWinAnsi('Inspector Name:'), { x: 42, y: 650, size: 10, font: fontBold, color: dark });
    const inspectorField = form.createTextField('inspectorName');
    inspectorField.setText('Budi Santoso');
    inspectorField.addToPage(page3, { x: 160, y: 642, width: 280, height: 22 });

    page3.drawText(sanitizeWinAnsi('Department:'), { x: 42, y: 612, size: 10, font: fontBold, color: dark });
    const deptField = form.createTextField('department');
    deptField.setText('Quality Control - Cikampek Plant');
    deptField.addToPage(page3, { x: 160, y: 604, width: 280, height: 22 });

    page3.drawText(sanitizeWinAnsi('Inspection Date:'), { x: 42, y: 574, size: 10, font: fontBold, color: dark });
    const dateField = form.createTextField('inspectionDate');
    dateField.setText('2026-11-24');
    dateField.addToPage(page3, { x: 160, y: 566, width: 160, height: 22 });

    page3.drawText(sanitizeWinAnsi('QC Passed:'), { x: 42, y: 536, size: 10, font: fontBold, color: dark });
    const qcCheck = form.createCheckBox('qcPassed');
    qcCheck.check();
    qcCheck.addToPage(page3, { x: 160, y: 532, width: 18, height: 18 });

    page3.drawText(sanitizeWinAnsi('Inspection Notes:'), { x: 42, y: 496, size: 10, font: fontBold, color: dark });
    const notesField = form.createTextField('notes');
    notesField.enableMultiline();
    notesField.setText('Float glass optical clarity & annealing stress passed SNI/JIS specs.');
    notesField.addToPage(page3, { x: 160, y: 446, width: 340, height: 60 });
  }

  page3.drawText(
    sanitizeWinAnsi('PT Asahimas Flat Glass Tbk • Document Control Ref: AMFG-QA-2026-F3'),
    { x: 42, y: 60, size: 9, font: fontRegular, color: muted }
  );

  const bytes = await pdfDoc.save();
  return new File([new Uint8Array(bytes)], fileName, { type: 'application/pdf' });
}

async function createSampleDocx(): Promise<File> {
  const doc = new Document({
    sections: [
      {
        children: [
          new Paragraph({
            text: 'PT Asahimas Flat Glass Tbk — Standard Operating Procedure',
            heading: HeadingLevel.HEADING_1,
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: 'SOP-ENG-F3-2026: Preventive Maintenance for Float Furnace & Annealing Lehr',
                bold: true,
              }),
            ],
          }),
          new Paragraph({ text: '' }),
          new Paragraph({
            text: '1. Purpose & Scope',
            heading: HeadingLevel.HEADING_2,
          }),
          new Paragraph({
            text: 'This procedure establishes scheduled inspection intervals for thermal sensors, tin bath seals, and cold-end laser thickness gauges at Cikampek Plant.',
          }),
          new Paragraph({ text: '' }),
          new Paragraph({
            text: '2. Maintenance Schedule',
            heading: HeadingLevel.HEADING_2,
          }),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  new TableCell({ children: [new Paragraph('Subsystem')] }),
                  new TableCell({ children: [new Paragraph('Interval')] }),
                  new TableCell({ children: [new Paragraph('Target Standard')] }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({ children: [new Paragraph('Furnace F3 Thermocouples')] }),
                  new TableCell({ children: [new Paragraph('Weekly')] }),
                  new TableCell({ children: [new Paragraph('+/- 2.0 C Calibration')] }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({ children: [new Paragraph('Tin Bath N2/H2 Purifier')] }),
                  new TableCell({ children: [new Paragraph('Daily')] }),
                  new TableCell({ children: [new Paragraph('O2 < 5 ppm')] }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({ children: [new Paragraph('Cold-End Optical Scanner')] }),
                  new TableCell({ children: [new Paragraph('Per Shift')] }),
                  new TableCell({ children: [new Paragraph('0.15 mm Resolution')] }),
                ],
              }),
            ],
          }),
        ],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  return new File([blob], 'Asahimas_SOP_Maintenance.docx', {
    type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  });
}

async function createSampleXlsx(): Promise<File> {
  const wb = XLSX.utils.book_new();

  const kpiRows = [
    ['Plant Line', 'Product Grade', 'Target (Tons)', 'Actual (Tons)', 'Yield (%)', 'Status'],
    ['Cikampek F3', 'Clear Float 5mm', 650, 668.4, 96.8, 'ON TARGET'],
    ['Cikampek F3', 'Clear Float 8mm', 620, 615.2, 95.9, 'ON TARGET'],
    ['Sidoarjo F2', 'Euro Grey 6mm', 540, 551.0, 96.4, 'EXCEEDED'],
    ['Cikampek Auto', 'Laminated Windshield', 320, 329.5, 97.5, 'EXCEEDED'],
    ['Ancol Tempered', 'Architectural 12mm', 280, 276.8, 95.1, 'NORMAL'],
  ];
  const ws1 = XLSX.utils.aoa_to_sheet(kpiRows);
  XLSX.utils.book_append_sheet(wb, ws1, 'Production_KPI');

  const furnaceRows = [
    ['Hour', 'Crown Temp (C)', 'Tin Bath Temp (C)', 'Annealing Exit (C)', 'Pull Rate (TPD)'],
    ['00:00', 1584, 1042, 112, 678],
    ['04:00', 1585, 1041, 111, 680],
    ['08:00', 1583, 1043, 110, 682],
    ['12:00', 1586, 1042, 111, 679],
  ];
  const ws2 = XLSX.utils.aoa_to_sheet(furnaceRows);
  XLSX.utils.book_append_sheet(wb, ws2, 'Furnace_Readings');

  const arrayBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  return new File([arrayBuffer], 'Asahimas_Production_KPI_2026.xlsx', {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
}

async function createSamplePptx(): Promise<File> {
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_16x9';
  pptx.title = 'PT Asahimas Flat Glass Tbk — Safety Briefing';

  const slide1 = pptx.addSlide();
  slide1.background = { color: '0F4C81' };
  slide1.addText('PT ASAHIMAS FLAT GLASS TBK', {
    x: 0.7,
    y: 1.4,
    w: 8.6,
    h: 0.7,
    fontSize: 28,
    bold: true,
    color: 'FFFFFF',
  });
  slide1.addText('Plant Safety & Zero-Incident Manufacturing Briefing 2026', {
    x: 0.7,
    y: 2.2,
    w: 8.6,
    h: 0.6,
    fontSize: 18,
    color: 'FDE68A',
  });
  slide1.addText('Cikampek & Sidoarjo Float Glass Operations', {
    x: 0.7,
    y: 3.1,
    w: 8.6,
    h: 0.4,
    fontSize: 13,
    color: 'E2E8F0',
  });

  const slide2 = pptx.addSlide();
  slide2.addText('Hot-End & Furnace F3 Safety Protocols', {
    x: 0.6,
    y: 0.5,
    w: 8.8,
    h: 0.6,
    fontSize: 24,
    bold: true,
    color: '0F4C81',
  });
  slide2.addText(
    [
      { text: 'Aluminized heat-resistant PPE mandatory within 5m of furnace ports\n', options: { bullet: true } },
      { text: 'Continuous CO / H2 / N2 ambient gas telemetry monitoring\n', options: { bullet: true } },
      { text: 'Lockout-Tagout (LOTO) verification prior to conveyor service\n', options: { bullet: true } },
      { text: 'Thermal hydration breaks every 45 minutes in high-heat zones', options: { bullet: true } },
    ],
    { x: 0.7, y: 1.4, w: 8.5, h: 3.4, fontSize: 16, color: '1E293B', lineSpacingMultiple: 1.4 }
  );

  const slide3 = pptx.addSlide();
  slide3.addText('Cold-End Handling & Quality Milestones', {
    x: 0.6,
    y: 0.5,
    w: 8.8,
    h: 0.6,
    fontSize: 24,
    bold: true,
    color: 'E5322D',
  });
  slide3.addText(
    [
      { text: 'Cut-resistant Kevlar gauntlets required on all glass stacking bays\n', options: { bullet: true } },
      { text: 'Vacuum crane suction pressure check before lifting Jumbo sheets\n', options: { bullet: true } },
      { text: 'Target 2026 KPI: 96.5% Prime Yield & Zero Lost-Time Injuries', options: { bullet: true } },
    ],
    { x: 0.7, y: 1.4, w: 8.5, h: 3.4, fontSize: 16, color: '1E293B', lineSpacingMultiple: 1.4 }
  );

  const blob = (await pptx.write({ outputType: 'blob' })) as Blob;
  return new File([blob], 'Asahimas_Safety_Briefing.pptx', {
    type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  });
}

async function createSampleImage(
  fileName: string,
  title: string,
  subtitle: string,
  accentHex: string,
  readings: { label: string; value: string }[]
): Promise<File> {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 800;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  // Dark industrial gradient backdrop
  const grad = ctx.createLinearGradient(0, 0, 1200, 800);
  grad.addColorStop(0, '#0B1628');
  grad.addColorStop(1, '#12263F');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1200, 800);

  // Subtle inspection grid
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= 1200; x += 60) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 800);
    ctx.stroke();
  }
  for (let y = 0; y <= 800; y += 60) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1200, y);
    ctx.stroke();
  }

  // Header band
  ctx.fillStyle = accentHex;
  ctx.fillRect(0, 0, 1200, 12);
  ctx.fillStyle = 'rgba(15, 76, 129, 0.85)';
  ctx.fillRect(60, 56, 1080, 110);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText(title, 90, 108);
  ctx.fillStyle = '#CBD5E1';
  ctx.font = '20px sans-serif';
  ctx.fillText(subtitle, 90, 144);

  // Simulated glass sheet scan graphic
  ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
  ctx.strokeStyle = '#38BDF8';
  ctx.lineWidth = 3;
  ctx.fillRect(80, 210, 620, 480);
  ctx.strokeRect(80, 210, 620, 480);

  // Crosshair & scan lines
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(80, 450);
  ctx.lineTo(700, 450);
  ctx.moveTo(390, 210);
  ctx.lineTo(390, 690);
  ctx.stroke();

  ctx.fillStyle = '#E0F2FE';
  ctx.font = 'bold 22px monospace';
  ctx.fillText('OPTICAL SCANNER FIELD • PASS', 110, 255);
  ctx.font = '18px monospace';
  ctx.fillText('SURFACE DEFECTS: 0 CRITICAL', 110, 290);

  // Telemetry cards on right
  readings.forEach((item, idx) => {
    const cy = 210 + idx * 125;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.fillRect(740, cy, 400, 102);
    ctx.fillStyle = accentHex;
    ctx.fillRect(740, cy, 8, 102);

    ctx.fillStyle = '#94A3B8';
    ctx.font = '18px sans-serif';
    ctx.fillText(item.label, 770, cy + 38);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 30px monospace';
    ctx.fillText(item.value, 770, cy + 80);
  });

  ctx.fillStyle = '#94A3B8';
  ctx.font = '16px monospace';
  ctx.fillText('PT ASAHIMAS FLAT GLASS TBK • AUTOMATED CAPTURE 2026-11-24', 80, 750);

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Failed to encode sample image'))),
      'image/jpeg',
      0.9
    );
  });
  return new File([blob], fileName, { type: 'image/jpeg' });
}

function createSampleHtml(): File {
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Asahimas Quality Compliance Certificate</title>
</head>
<body>
  <h1>PT Asahimas Flat Glass Tbk — Certificate of Quality Compliance</h1>
  <p>Certificate No: AMFG-COC-2026-0419 | Facility: Cikampek Float Glass Plant</p>
  <h2>Inspected Glass Product Specification</h2>
  <p>This certifies that the supplied architectural clear float glass batch meets SNI 15-0047-2005 and JIS R 3202 optical clarity requirements.</p>
  <ul>
    <li>Nominal Thickness: 5.00 mm (Measured Average: 5.02 mm)</li>
    <li>Light Transmittance (LTA): 89.4%</li>
    <li>Thermal Annealing Residual Stress: 14.2 nm/cm</li>
    <li>Batch Inspection Outcome: APPROVED FOR SHIPMENT</li>
  </ul>
  <table>
    <tr><th>Test Parameter</th><th>Requirement</th><th>Measured</th><th>Result</th></tr>
    <tr><td>Thickness Tolerance</td><td>+/- 0.15 mm</td><td>+0.02 mm</td><td>PASS</td></tr>
    <tr><td>Optical Distortion</td><td>&lt; 1.50 D</td><td>0.42 D</td><td>PASS</td></tr>
    <tr><td>Edge Chipping</td><td>0 mm</td><td>0 mm</td><td>PASS</td></tr>
  </table>
</body>
</html>`;
  return new File([html], 'Asahimas_Certificate.html', { type: 'text/html' });
}

export async function generateSampleFiles(
  sampleType: ToolDefinition['sampleType'],
  toolId?: ToolId
): Promise<File[]> {
  switch (sampleType) {
    case 'pdf':
      return [
        await createSampleInspectionPdf('Asahimas_Furnace_QC_Inspection_Report.pdf', {
          variant: 'primary',
          includeFormFields: true,
        }),
      ];

    case 'multi-pdf':
      if (toolId === 'compare-pdf') {
        return [
          await createSampleInspectionPdf('Asahimas_QC_Spec_Rev1.pdf', { variant: 'compareA' }),
          await createSampleInspectionPdf('Asahimas_QC_Spec_Rev2.pdf', { variant: 'compareB' }),
        ];
      }
      return [
        await createSampleInspectionPdf('Asahimas_Furnace_Report_Part1.pdf', { variant: 'part1' }),
        await createSampleInspectionPdf('Asahimas_ColdEnd_Inspection_Part2.pdf', { variant: 'part2' }),
      ];

    case 'docx':
      return [await createSampleDocx()];

    case 'xlsx':
      return [await createSampleXlsx()];

    case 'pptx':
      return [await createSamplePptx()];

    case 'image':
      return [
        await createSampleImage(
          'Asahimas_Glass_LineA.jpg',
          'COLD-END LASER INSPECTION — LINE A',
          'PT Asahimas Flat Glass Tbk • Cikampek Plant',
          '#E5322D',
          [
            { label: 'THICKNESS (AVG)', value: '5.02 mm' },
            { label: 'LINE SPEED', value: '14.8 m/min' },
            { label: 'PRIME YIELD', value: '96.8 %' },
            { label: 'BATCH CODE', value: 'AMFG-F3-A1' },
          ]
        ),
        await createSampleImage(
          'Asahimas_Furnace_Panel.jpg',
          'FLOAT FURNACE F3 TELEMETRY PANEL',
          'PT Asahimas Flat Glass Tbk • Thermal Control Room',
          '#F97316',
          [
            { label: 'CROWN PEAK', value: '1,585 C' },
            { label: 'TIN BATH H2', value: '5.8 %' },
            { label: 'PULL RATE', value: '680 TPD' },
            { label: 'STATUS', value: 'NOMINAL' },
          ]
        ),
      ];

    case 'html':
      return [createSampleHtml()];

    default:
      return [
        await createSampleInspectionPdf('Asahimas_Furnace_QC_Inspection_Report.pdf', {
          variant: 'primary',
          includeFormFields: true,
        }),
      ];
  }
}
