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
    const shade = Math.round(108 + rand() * 42);
    ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
    ctx.fillRect(0, y, 256, 1 + Math.round(rand()));
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 5);
  return tex;
}

function createCastSteelBump(repeat = 4): THREE.CanvasTexture {
  const canvas = createNoiseCanvas(192, 128, 128, 128, 48, 2273);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  return tex;
}

function createAsahiNameplateTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#151b23';
  ctx.fillRect(0, 0, 512, 256);
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 496, 240);

  ctx.fillStyle = '#d93829';
  ctx.fillRect(14, 14, 484, 52);
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('PT. ASAHIMAS FLAT GLASS, Tbk', 26, 49);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 20px monospace';
  ctx.fillText('UNIT: ROTEX GEARBOX MODIF', 26, 98);
  ctx.fillStyle = '#f59e0b';
  ctx.fillText('SS41', 428, 98);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '16px monospace';
  const rows = [
    'DWG REF  : 2D Assy Rotex / Section A-A',
    'DRAWN BY : ISYROF M.      DATE: 17/01/2013',
    'BEARINGS : NF410 / SKF 6410Z / SKF 1310Z',
    'STOPPER  : ULIR KIRI (LEFT-HAND THREAD)'
  ];
  rows.forEach((line, idx) => {
    ctx.fillText(line, 26, 134 + idx * 26);
  });

  // 4 corner brass rivet heads painted onto corners
  for (const [rx, ry] of [
    [24, 24],
    [488, 24],
    [24, 232],
    [488, 232]
  ]) {
    ctx.fillStyle = '#eab308';
    ctx.beginPath();
    ctx.arc(rx, ry, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createLeftHandThreadWarningTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 96;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#eab308';
  ctx.fillRect(0, 0, 256, 96);
  ctx.strokeStyle = '#111827';
  ctx.lineWidth = 6;
  ctx.strokeRect(4, 4, 248, 88);
  ctx.fillStyle = '#111827';
  ctx.font = 'bold 22px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('ULIR KIRI (LH)', 128, 42);
  ctx.font = 'bold 16px monospace';
  ctx.fillText('STOPPER THREAD', 128, 72);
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
  public readonly rubberBelt: THREE.MeshStandardMaterial;
  public readonly nameplateMat: THREE.MeshStandardMaterial;
  public readonly lhWarningMat: THREE.MeshStandardMaterial;
  public readonly sectionCapMat: THREE.MeshStandardMaterial;
  public readonly xrayGhostMat: THREE.MeshPhysicalMaterial;

  public readonly allStandardMats: THREE.Material[] = [];
  public readonly sectionClippedMats: THREE.Material[] = [];

  constructor() {
    const latheBump = createLatheTurnedBumpTexture();
    const castBump = createCastSteelBump(4);
    const fineBump = createCastSteelBump(6);

    this.housingPaint = new THREE.MeshPhysicalMaterial({
      color: 0x3b4d5e,
      metalness: 0.42,
      roughness: 0.44,
      clearcoat: 0.25,
      clearcoatRoughness: 0.35,
      bumpMap: castBump,
      bumpScale: 0.008,
      envMapIntensity: 1.0
    });

    this.baseSteelPaint = new THREE.MeshStandardMaterial({
      color: 0x26313d,
      metalness: 0.55,
      roughness: 0.48,
      bumpMap: castBump,
      bumpScale: 0.009,
      envMapIntensity: 0.95
    });

    this.pulleyCastIron = new THREE.MeshStandardMaterial({
      color: 0x363b42,
      metalness: 0.72,
      roughness: 0.38,
      bumpMap: fineBump,
      bumpScale: 0.006,
      envMapIntensity: 1.05
    });

    this.machinedSteel = new THREE.MeshStandardMaterial({
      color: 0xb6c0cb,
      metalness: 0.88,
      roughness: 0.24,
      bumpMap: latheBump,
      bumpScale: 0.004,
      envMapIntensity: 1.2
    });

    this.hardenedShaft = new THREE.MeshPhysicalMaterial({
      color: 0xd0d7df,
      metalness: 0.94,
      roughness: 0.14,
      clearcoat: 0.35,
      clearcoatRoughness: 0.15,
      bumpMap: latheBump,
      bumpScale: 0.0025,
      envMapIntensity: 1.35
    });

    this.chromeBearing = new THREE.MeshPhysicalMaterial({
      color: 0xe2e8f0,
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
      color: 0x7b8896,
      metalness: 0.82,
      roughness: 0.28,
      bumpMap: latheBump,
      bumpScale: 0.004,
      envMapIntensity: 1.15
    });

    this.oxideBolt = new THREE.MeshStandardMaterial({
      color: 0x1e242c,
      metalness: 0.82,
      roughness: 0.32,
      envMapIntensity: 1.05
    });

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

    this.lhWarningMat = new THREE.MeshStandardMaterial({
      map: createLeftHandThreadWarningTexture(),
      metalness: 0.25,
      roughness: 0.45
    });

    this.sectionCapMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      metalness: 0.6,
      roughness: 0.4,
      side: THREE.DoubleSide
    });

    this.xrayGhostMat = new THREE.MeshPhysicalMaterial({
      color: 0x93c5fd,
      metalness: 0.15,
      roughness: 0.2,
      transparent: true,
      opacity: 0.14,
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
      this.rubberBelt,
      this.nameplateMat,
      this.lhWarningMat
    ];

    // Clippable shell/housing materials sliced cleanly in Section A-A
    this.sectionClippedMats = [
      this.housingPaint,
      this.baseSteelPaint,
      this.pulleyCastIron,
      this.machinedSteel,
      this.eccentricSteel,
      this.nameplateMat,
      this.rubberBelt
    ];
  }

  public setTheme(theme: FinishTheme): void {
    if (theme === 'industrial_slate') {
      this.housingPaint.color.setHex(0x3b4d5e);
      this.baseSteelPaint.color.setHex(0x26313d);
      this.housingPaint.metalness = 0.42;
      this.housingPaint.roughness = 0.44;
    } else if (theme === 'asahi_teal') {
      this.housingPaint.color.setHex(0x1f5f68);
      this.baseSteelPaint.color.setHex(0x183c42);
      this.housingPaint.metalness = 0.36;
      this.housingPaint.roughness = 0.42;
    } else {
      // Machined raw SS41 steel look
      this.housingPaint.color.setHex(0x7c8691);
      this.baseSteelPaint.color.setHex(0x56606b);
      this.housingPaint.metalness = 0.78;
      this.housingPaint.roughness = 0.32;
    }
  }
}
