import * as THREE from 'three';

export type FinishTheme = 'industrial_slate' | 'asahi_teal' | 'machined_raw';

function createNoiseCanvas(
  size: number,
  baseR: number,
  baseG: number,
  baseB: number,
  variance: number,
  seedInit = 4099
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

function createLatheTurnedBumpTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);

  let seed = 821;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let y = 0; y < 256; y += 2) {
    const shade = Math.round(112 + rand() * 34);
    ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
    ctx.fillRect(0, y, 256, 1 + Math.round(rand()));
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 6);
  return tex;
}

function createCastSteelBump(repeat = 4): THREE.CanvasTexture {
  const canvas = createNoiseCanvas(192, 128, 128, 128, 42, 2273);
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
  public readonly housingPaint: THREE.MeshPhysicalMaterial;
  public readonly baseSteelPaint: THREE.MeshStandardMaterial;
  public readonly pulleyCastIron: THREE.MeshStandardMaterial;
  public readonly machinedSteel: THREE.MeshStandardMaterial;
  public readonly hardenedShaft: THREE.MeshPhysicalMaterial;
  public readonly chromeBearing: THREE.MeshPhysicalMaterial;
  public readonly bearingShield: THREE.MeshStandardMaterial;
  public readonly brassCage: THREE.MeshStandardMaterial;
  public readonly eccentricSteel: THREE.MeshStandardMaterial;
  public readonly oxideBolt: THREE.MeshStandardMaterial;
  public readonly flangeBoltMat: THREE.MeshStandardMaterial;
  public readonly flangeWasherMat: THREE.MeshPhysicalMaterial;
  public readonly rubberBelt: THREE.MeshStandardMaterial;
  public readonly nameplateMat: THREE.MeshStandardMaterial;
  public readonly sectionHatchMat: THREE.MeshStandardMaterial;
  public readonly xrayGhostMat: THREE.MeshPhysicalMaterial;

  public readonly allStandardMats: THREE.Material[] = [];
  public readonly sectionClippedMats: THREE.Material[] = [];

  constructor() {
    const latheBump = createLatheTurnedBumpTexture();
    const castBump = createCastSteelBump(4);
    const fineBump = createCastSteelBump(6);

    // Authentic machined & protective-coated SS41 industrial steel casing
    this.housingPaint = new THREE.MeshPhysicalMaterial({
      color: 0x455668,
      metalness: 0.52,
      roughness: 0.38,
      clearcoat: 0.22,
      clearcoatRoughness: 0.34,
      bumpMap: castBump,
      bumpScale: 0.006,
      envMapIntensity: 1.08
    });

    this.baseSteelPaint = new THREE.MeshStandardMaterial({
      color: 0x2e3a46,
      metalness: 0.62,
      roughness: 0.42,
      bumpMap: castBump,
      bumpScale: 0.007,
      envMapIntensity: 1.0
    });

    this.pulleyCastIron = new THREE.MeshStandardMaterial({
      color: 0x5c6672,
      metalness: 0.8,
      roughness: 0.3,
      bumpMap: latheBump,
      bumpScale: 0.005,
      envMapIntensity: 1.15
    });

    this.machinedSteel = new THREE.MeshStandardMaterial({
      color: 0xb9c3ce,
      metalness: 0.88,
      roughness: 0.23,
      bumpMap: latheBump,
      bumpScale: 0.0035,
      envMapIntensity: 1.22
    });

    this.hardenedShaft = new THREE.MeshPhysicalMaterial({
      color: 0xd4dbe3,
      metalness: 0.95,
      roughness: 0.13,
      clearcoat: 0.35,
      clearcoatRoughness: 0.14,
      bumpMap: latheBump,
      bumpScale: 0.002,
      envMapIntensity: 1.38
    });

    this.chromeBearing = new THREE.MeshPhysicalMaterial({
      color: 0xe5ebf2,
      metalness: 0.98,
      roughness: 0.07,
      clearcoat: 0.4,
      clearcoatRoughness: 0.08,
      envMapIntensity: 1.5
    });

    this.bearingShield = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      metalness: 0.84,
      roughness: 0.28,
      envMapIntensity: 1.15
    });

    this.brassCage = new THREE.MeshStandardMaterial({
      color: 0xd4a448,
      metalness: 0.88,
      roughness: 0.24,
      envMapIntensity: 1.2
    });

    this.eccentricSteel = new THREE.MeshStandardMaterial({
      color: 0x8d99a6,
      metalness: 0.85,
      roughness: 0.26,
      bumpMap: latheBump,
      bumpScale: 0.0035,
      envMapIntensity: 1.18
    });

    this.oxideBolt = new THREE.MeshStandardMaterial({
      color: 0x1c222a,
      metalness: 0.84,
      roughness: 0.3,
      envMapIntensity: 1.05
    });

    this.flangeBoltMat = this.oxideBolt.clone();
    this.flangeWasherMat = this.chromeBearing.clone();

    this.rubberBelt = new THREE.MeshStandardMaterial({
      color: 0x17191d,
      metalness: 0.05,
      roughness: 0.86,
      bumpMap: fineBump,
      bumpScale: 0.005,
      envMapIntensity: 0.4
    });

    this.nameplateMat = new THREE.MeshStandardMaterial({
      map: createAsahiNameplateTexture(),
      metalness: 0.55,
      roughness: 0.32
    });

    this.sectionHatchMat = new THREE.MeshStandardMaterial({
      map: createSectionHatchTexture(),
      metalness: 0.72,
      roughness: 0.28,
      side: THREE.DoubleSide
    });

    this.xrayGhostMat = new THREE.MeshPhysicalMaterial({
      color: 0x93c5fd,
      metalness: 0.15,
      roughness: 0.2,
      transparent: true,
      opacity: 0.15,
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

  public setTheme(theme: FinishTheme): void {
    if (theme === 'industrial_slate') {
      this.housingPaint.color.setHex(0x455668);
      this.baseSteelPaint.color.setHex(0x2e3a46);
      this.housingPaint.metalness = 0.52;
      this.housingPaint.roughness = 0.38;
    } else if (theme === 'asahi_teal') {
      this.housingPaint.color.setHex(0x1f5f68);
      this.baseSteelPaint.color.setHex(0x183c42);
      this.housingPaint.metalness = 0.38;
      this.housingPaint.roughness = 0.4;
    } else {
      // Raw machined SS41 steel appearance matching CAD drawing aesthetic
      this.housingPaint.color.setHex(0x8e99a6);
      this.baseSteelPaint.color.setHex(0x6e7885);
      this.housingPaint.metalness = 0.82;
      this.housingPaint.roughness = 0.28;
    }
  }
}
