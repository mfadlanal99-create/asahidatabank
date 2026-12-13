import * as THREE from 'three';

export type PaintTheme = 'teka_modern' | 'teka_classic' | 'plant_blue';

function createNoiseCanvas(
  size: number,
  baseR: number,
  baseG: number,
  baseB: number,
  variance: number,
  seedInit = 1337
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  let seed = seedInit;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (rand() - 0.5) * variance;
    img.data[i] = Math.min(255, Math.max(0, baseR + n));
    img.data[i + 1] = Math.min(255, Math.max(0, baseG + n));
    img.data[i + 2] = Math.min(255, Math.max(0, baseB + n));
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}

function makeBumpTexture(size = 128, variance = 18, repeat = 4): THREE.CanvasTexture {
  const canvas = createNoiseCanvas(size, 128, 128, 128, variance);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  return tex;
}

function createSectionHatchTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#adb8c4';
  ctx.fillRect(0, 0, 256, 256);

  // Subtle 45-degree ISO engineering section hatch lines on machined steel cut plane
  ctx.strokeStyle = '#6c7785';
  ctx.lineWidth = 3;
  const step = 18;
  for (let i = -256; i < 512; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 256, 256);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1.6, 1.6);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createAsahiNameplateTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 224;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#151b23';
  ctx.fillRect(0, 0, 512, 224);
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 5;
  ctx.strokeRect(7, 7, 498, 210);

  ctx.fillStyle = '#c93326';
  ctx.fillRect(12, 12, 488, 44);
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('PT. ASAHIMAS FLAT GLASS, Tbk', 24, 42);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 19px monospace';
  ctx.fillText('ASSY: ROTEX GEARBOX MODIF', 24, 86);
  ctx.fillStyle = '#f59e0b';
  ctx.fillText('SS41', 428, 86);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '15px monospace';
  const rows = [
    'DWG : 2D Assy Rotex · Section A-A (1:5)',
    'BY  : ISYROF M.          DATE: 17/01/2013',
    'BRG : NF410 / SKF 6410Z / SKF 1310Z',
    'NOTE: ULIR KIRI (LH STOPPER THREAD)'
  ];
  rows.forEach((line, idx) => {
    ctx.fillText(line, 24, 118 + idx * 24);
  });

  for (const [rx, ry] of [
    [22, 22],
    [490, 22],
    [22, 202],
    [490, 202]
  ]) {
    ctx.fillStyle = '#d4a448';
    ctx.beginPath();
    ctx.arc(rx, ry, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class MaterialLibrary {
  public readonly housingPaint: THREE.MeshStandardMaterial;
  public readonly baseSteelPaint: THREE.MeshStandardMaterial;
  public readonly pulleyCastIron: THREE.MeshStandardMaterial;
  public readonly machinedSteel: THREE.MeshStandardMaterial;
  public readonly hardenedShaft: THREE.MeshStandardMaterial;
  public readonly chromeBearing: THREE.MeshStandardMaterial;
  public readonly bearingShield: THREE.MeshStandardMaterial;
  public readonly brassCage: THREE.MeshStandardMaterial;
  public readonly eccentricSteel: THREE.MeshStandardMaterial;
  public readonly oxideBolt: THREE.MeshStandardMaterial;
  public readonly flangeBoltMat: THREE.MeshStandardMaterial;
  public readonly flangeWasherMat: THREE.MeshStandardMaterial;
  public readonly rubberBelt: THREE.MeshStandardMaterial;
  public readonly nameplateMat: THREE.MeshStandardMaterial;
  public readonly sectionHatchMat: THREE.MeshStandardMaterial;
  public readonly xrayGhostMat: THREE.MeshStandardMaterial;

  public readonly allStandardMats: THREE.Material[] = [];
  public readonly sectionClippedMats: THREE.Material[] = [];

  constructor() {
    const paintBump = makeBumpTexture(128, 18, 4);
    const castBump = makeBumpTexture(128, 52, 5);

    // Unified TEKA-style RAL 7035 Industrial Factory Grey matte-satin MeshStandardMaterial
    this.housingPaint = new THREE.MeshStandardMaterial({
      color: 0xc2c9d1,
      metalness: 0.28,
      roughness: 0.44,
      bumpMap: paintBump,
      bumpScale: 0.0018
    });

    this.baseSteelPaint = new THREE.MeshStandardMaterial({
      color: 0x2c333c,
      metalness: 0.45,
      roughness: 0.52,
      bumpMap: paintBump,
      bumpScale: 0.003
    });

    this.pulleyCastIron = new THREE.MeshStandardMaterial({
      color: 0x3c4148,
      metalness: 0.72,
      roughness: 0.58,
      bumpMap: castBump,
      bumpScale: 0.006
    });

    this.machinedSteel = new THREE.MeshStandardMaterial({
      color: 0xc2cbd4,
      metalness: 0.88,
      roughness: 0.24
    });

    this.hardenedShaft = new THREE.MeshStandardMaterial({
      color: 0xc8d1da,
      metalness: 0.88,
      roughness: 0.22
    });

    this.chromeBearing = new THREE.MeshStandardMaterial({
      color: 0xd5dde5,
      metalness: 0.9,
      roughness: 0.18
    });

    this.bearingShield = new THREE.MeshStandardMaterial({
      color: 0x9aa3ae,
      metalness: 0.34,
      roughness: 0.46
    });

    this.brassCage = new THREE.MeshStandardMaterial({
      color: 0xd4a437,
      metalness: 0.85,
      roughness: 0.28
    });

    this.eccentricSteel = new THREE.MeshStandardMaterial({
      color: 0xaab4be,
      metalness: 0.78,
      roughness: 0.34
    });

    this.oxideBolt = new THREE.MeshStandardMaterial({
      color: 0x3b444f,
      metalness: 0.52,
      roughness: 0.48
    });

    this.flangeBoltMat = this.oxideBolt.clone();
    this.flangeWasherMat = this.machinedSteel.clone();

    this.rubberBelt = new THREE.MeshStandardMaterial({
      color: 0x16191d,
      metalness: 0.05,
      roughness: 0.85
    });

    this.nameplateMat = new THREE.MeshStandardMaterial({
      map: createAsahiNameplateTexture(),
      metalness: 0.55,
      roughness: 0.35
    });

    this.sectionHatchMat = new THREE.MeshStandardMaterial({
      map: createSectionHatchTexture(),
      metalness: 0.42,
      roughness: 0.38,
      side: THREE.DoubleSide
    });

    this.xrayGhostMat = new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.16,
      roughness: 0.2,
      metalness: 0.1,
      depthWrite: false,
      side: THREE.DoubleSide
    });

    this.allStandardMats = [
      this.housingPaint,
      this.baseSteelPaint,
      this.pulleyCastIron,
      this.machinedSteel,
      this.hardenedShaft,
      this.chromeBearing,
      this.bearingShield,
      this.brassCage,
      this.eccentricSteel,
      this.oxideBolt,
      this.flangeBoltMat,
      this.flangeWasherMat,
      this.rubberBelt,
      this.nameplateMat,
      this.sectionHatchMat
    ];

    this.sectionClippedMats = [
      this.housingPaint,
      this.baseSteelPaint,
      this.pulleyCastIron,
      this.machinedSteel,
      this.eccentricSteel,
      this.nameplateMat,
      this.rubberBelt,
      this.flangeBoltMat,
      this.flangeWasherMat
    ];
  }

  public setTheme(theme: PaintTheme): void {
    if (theme === 'teka_modern') {
      this.housingPaint.color.setHex(0xc2c9d1);
      this.baseSteelPaint.color.setHex(0x2c333c);
      this.housingPaint.metalness = 0.28;
      this.housingPaint.roughness = 0.44;
    } else if (theme === 'teka_classic') {
      this.housingPaint.color.setHex(0xd95b18);
      this.baseSteelPaint.color.setHex(0x2c333c);
      this.housingPaint.metalness = 0.26;
      this.housingPaint.roughness = 0.42;
    } else {
      this.housingPaint.color.setHex(0x255c99);
      this.baseSteelPaint.color.setHex(0x2c333c);
      this.housingPaint.metalness = 0.32;
      this.housingPaint.roughness = 0.42;
    }
  }
}
