import * as THREE from 'three';

export type PaintTheme = 'teka_classic' | 'teka_modern' | 'plant_blue';

function createNoiseCanvas(
  size: number,
  baseR: number,
  baseG: number,
  baseB: number,
  variance: number
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const n = (rand() - 0.5) * variance;
      const i = (y * size + x) * 4;
      img.data[i] = Math.min(255, Math.max(0, baseR + n));
      img.data[i + 1] = Math.min(255, Math.max(0, baseG + n));
      img.data[i + 2] = Math.min(255, Math.max(0, baseB + n));
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}

function makeBumpTexture(size = 128, variance = 42, repeat = 3): THREE.CanvasTexture {
  const canvas = createNoiseCanvas(size, 128, 128, 128, variance);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  return tex;
}

function createWornFloorTexture(): THREE.CanvasTexture {
  const canvas = createNoiseCanvas(256, 62, 67, 74, 24);
  const ctx = canvas.getContext('2d')!;
  ctx.strokeStyle = 'rgba(135, 145, 158, 0.22)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 28; i++) {
    ctx.beginPath();
    const y = 8 + i * 9;
    ctx.moveTo(0, y);
    ctx.quadraticCurveTo(128, y + (i % 2 === 0 ? 4 : -4), 256, y);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPerforatedSteelTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#d85c1b';
  ctx.fillRect(0, 0, 256, 256);

  ctx.globalCompositeOperation = 'destination-out';
  const step = 24;
  for (let y = 12; y < 256; y += step) {
    const offset = Math.floor(y / step) % 2 === 0 ? 0 : step / 2;
    for (let x = 12; x < 256; x += step) {
      ctx.beginPath();
      ctx.arc((x + offset) % 256, y, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWireMeshTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 256, 256);

  ctx.strokeStyle = '#d4dbe3';
  ctx.lineWidth = 8;
  const step = 32;
  for (let x = 0; x <= 256; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 256);
    ctx.stroke();
  }
  for (let y = 0; y <= 256; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createTekaBrandingTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 128);

  // Authentic clean TEKA orange stencil badge + crisp model stencil (no giant white billboard!)
  ctx.fillStyle = '#e86118';
  ctx.fillRect(8, 18, 186, 92);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 56px sans-serif';
  ctx.fillText('Teka', 28, 84);

  ctx.fillStyle = '#1e293b';
  ctx.fillRect(202, 34, 294, 60);
  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 34px monospace';
  ctx.fillText('THZ 4500 A', 224, 76);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createVoithLabelTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 96;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0f3b6e';
  ctx.fillRect(0, 0, 256, 96);
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 248, 88);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText('VOITH', 18, 42);
  ctx.fillStyle = '#93c5fd';
  ctx.font = 'bold 18px monospace';
  ctx.fillText('TVVS TURBO', 18, 72);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createOilSightGaugeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 0, 128, 256);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(22, 16, 84, 224);

  // Amber hydraulic oil column up to 78%
  ctx.fillStyle = '#d97706';
  ctx.fillRect(34, 68, 60, 168);

  ctx.fillStyle = '#dc2626';
  ctx.fillRect(22, 46, 84, 5);
  ctx.fillStyle = '#16a34a';
  ctx.fillRect(22, 180, 84, 5);

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 18px monospace';
  ctx.fillText('MAX', 38, 40);
  ctx.fillText('MIN', 38, 206);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createEStopPanelTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#eab308';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#111827';
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, 240, 240);

  ctx.fillStyle = '#111827';
  ctx.fillRect(20, 22, 216, 44);
  ctx.fillStyle = '#fef08a';
  ctx.font = 'bold 22px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('EMERGENCY STOP', 128, 52);

  ctx.fillStyle = '#111827';
  ctx.font = 'bold 20px monospace';
  ctx.fillText('MAIN LOCKOUT: 0', 128, 222);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createNameplateTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 280;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#181c22';
  ctx.fillRect(0, 0, 512, 280);
  ctx.strokeStyle = '#c8d0d8';
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 496, 264);

  ctx.fillStyle = '#e25c16';
  ctx.fillRect(14, 14, 484, 52);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText('TEKA  MASCHINENBAU GmbH', 28, 50);

  ctx.fillStyle = '#dce3eb';
  ctx.font = 'bold 20px monospace';
  ctx.fillText('TYPE: THZ 4500 A', 28, 98);
  ctx.fillText('CE', 435, 98);

  ctx.font = '16px monospace';
  ctx.fillStyle = '#adb8c4';
  const rows = [
    'Factory No:  16745        Order No: T114 797',
    'Max Fill:    4,500 L      Concrete: 3.0 m3',
    'Drive Power: 110 kW       Trans.Oil: 67 L CLP 220',
    'Hydr. Press: 100 bar      Mass: ~10,300 kg',
    '67480 Edenkoben · Rhineland-Palatinate · Germany'
  ];
  rows.forEach((r, idx) => {
    ctx.fillText(r, 28, 134 + idx * 28);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWarningDecalTexture(label: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#111827';
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, 240, 240);

  ctx.beginPath();
  ctx.moveTo(128, 34);
  ctx.lineTo(212, 178);
  ctx.lineTo(44, 178);
  ctx.closePath();
  ctx.fillStyle = '#fbbf24';
  ctx.fill();
  ctx.lineWidth = 10;
  ctx.strokeStyle = '#111827';
  ctx.stroke();

  ctx.fillStyle = '#111827';
  ctx.font = 'bold 82px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('!', 128, 158);

  ctx.fillStyle = '#111827';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(label, 128, 224);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRotationArrowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#eab308';
  ctx.fillRect(0, 0, 256, 128);
  ctx.strokeStyle = '#111827';
  ctx.lineWidth = 6;
  ctx.strokeRect(4, 4, 248, 120);

  ctx.fillStyle = '#111827';
  ctx.beginPath();
  ctx.moveTo(36, 48);
  ctx.lineTo(165, 48);
  ctx.lineTo(165, 24);
  ctx.lineTo(222, 64);
  ctx.lineTo(165, 104);
  ctx.lineTo(165, 80);
  ctx.lineTo(36, 80);
  ctx.closePath();
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPressureGaugeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.arc(128, 128, 122, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 10;
  ctx.strokeStyle = '#334155';
  ctx.stroke();

  ctx.lineWidth = 14;
  ctx.strokeStyle = '#22c55e';
  ctx.beginPath();
  ctx.arc(128, 128, 96, Math.PI * 0.75, Math.PI * 1.65);
  ctx.stroke();

  ctx.strokeStyle = '#ef4444';
  ctx.beginPath();
  ctx.arc(128, 128, 96, Math.PI * 1.65, Math.PI * 2.15);
  ctx.stroke();

  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 4;
  for (let i = 0; i <= 8; i++) {
    const a = Math.PI * 0.75 + (i / 8) * Math.PI * 1.4;
    ctx.beginPath();
    ctx.moveTo(128 + Math.cos(a) * 82, 128 + Math.sin(a) * 82);
    ctx.lineTo(128 + Math.cos(a) * 105, 128 + Math.sin(a) * 105);
    ctx.stroke();
  }

  const needleAngle = Math.PI * 1.6;
  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(128, 128);
  ctx.lineTo(128 + Math.cos(needleAngle) * 88, 128 + Math.sin(needleAngle) * 88);
  ctx.stroke();
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(128, 128, 12, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 26px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('100 bar', 128, 186);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createConcreteTexture(): THREE.CanvasTexture {
  const canvas = createNoiseCanvas(256, 110, 114, 112, 42);
  const ctx = canvas.getContext('2d')!;
  let seed = 42;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 200; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const r = 1.5 + rand() * 4.5;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(70,74,78,0.65)' : 'rgba(155,158,154,0.55)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export interface MaterialPalette {
  bodyMain: THREE.MeshStandardMaterial;
  tekaOrange: THREE.MeshStandardMaterial;
  tekaGrey: THREE.MeshStandardMaterial;
  anthracite: THREE.MeshStandardMaterial;
  structuralBeam: THREE.MeshStandardMaterial;
  hardCastIron: THREE.MeshStandardMaterial;
  wornFloorIron: THREE.MeshStandardMaterial;
  machinedSteel: THREE.MeshStandardMaterial;
  castAluminum: THREE.MeshStandardMaterial;
  brass: THREE.MeshStandardMaterial;
  copper: THREE.MeshStandardMaterial;
  purAmber: THREE.MeshStandardMaterial;
  tanPaper: THREE.MeshStandardMaterial;
  rubberBlack: THREE.MeshStandardMaterial;
  motorBlue: THREE.MeshStandardMaterial;
  safetyYellow: THREE.MeshStandardMaterial;
  safetyRed: THREE.MeshStandardMaterial;
  safetyGreen: THREE.MeshStandardMaterial;
  perforatedGuard: THREE.MeshStandardMaterial;
  wireMesh: THREE.MeshStandardMaterial;
  tekaLogo: THREE.MeshStandardMaterial;
  voithLabel: THREE.MeshStandardMaterial;
  oilSightGauge: THREE.MeshStandardMaterial;
  eStopPanel: THREE.MeshStandardMaterial;
  nameplate: THREE.MeshStandardMaterial;
  warningCrush: THREE.MeshStandardMaterial;
  warningRotor: THREE.MeshStandardMaterial;
  rotationArrow: THREE.MeshStandardMaterial;
  pressureGaugeDial: THREE.MeshStandardMaterial;
  concreteMix: THREE.MeshStandardMaterial;
  hydraulicHose: THREE.MeshStandardMaterial;
  sightGlass: THREE.MeshStandardMaterial;
  xrayGhost: THREE.MeshStandardMaterial;
}

export function createMaterialPalette(): MaterialPalette {
  const paintBump = makeBumpTexture(128, 18, 4);
  const castBump = makeBumpTexture(128, 52, 5);
  const concreteBump = makeBumpTexture(128, 80, 6);

  return {
    // Authentic uniform German factory RAL 7035 Light Industrial Grey across tank, hood & frame
    bodyMain: new THREE.MeshStandardMaterial({
      color: 0xc2c9d1,
      metalness: 0.28,
      roughness: 0.44,
      bumpMap: paintBump,
      bumpScale: 0.0018
    }),
    tekaOrange: new THREE.MeshStandardMaterial({
      color: 0xe05a16,
      metalness: 0.24,
      roughness: 0.4,
      bumpMap: paintBump,
      bumpScale: 0.002
    }),
    tekaGrey: new THREE.MeshStandardMaterial({
      color: 0x9aa3ae,
      metalness: 0.34,
      roughness: 0.46,
      bumpMap: paintBump,
      bumpScale: 0.0018
    }),
    anthracite: new THREE.MeshStandardMaterial({
      color: 0x2c333c,
      metalness: 0.45,
      roughness: 0.52,
      bumpMap: paintBump,
      bumpScale: 0.003
    }),
    structuralBeam: new THREE.MeshStandardMaterial({
      color: 0x3b444f,
      metalness: 0.52,
      roughness: 0.48
    }),
    hardCastIron: new THREE.MeshStandardMaterial({
      color: 0x3c4148,
      metalness: 0.72,
      roughness: 0.58,
      bumpMap: castBump,
      bumpScale: 0.006,
      side: THREE.DoubleSide
    }),
    wornFloorIron: new THREE.MeshStandardMaterial({
      map: createWornFloorTexture(),
      metalness: 0.76,
      roughness: 0.48,
      bumpMap: castBump,
      bumpScale: 0.005,
      side: THREE.DoubleSide
    }),
    machinedSteel: new THREE.MeshStandardMaterial({
      color: 0xc2cbd4,
      metalness: 0.88,
      roughness: 0.24
    }),
    castAluminum: new THREE.MeshStandardMaterial({
      color: 0xaab4be,
      metalness: 0.78,
      roughness: 0.34
    }),
    brass: new THREE.MeshStandardMaterial({
      color: 0xd4a437,
      metalness: 0.85,
      roughness: 0.28
    }),
    copper: new THREE.MeshStandardMaterial({
      color: 0xc26e45,
      metalness: 0.82,
      roughness: 0.32
    }),
    purAmber: new THREE.MeshStandardMaterial({
      color: 0xda8415,
      metalness: 0.08,
      roughness: 0.46
    }),
    tanPaper: new THREE.MeshStandardMaterial({
      color: 0xd6b888,
      metalness: 0.02,
      roughness: 0.9
    }),
    rubberBlack: new THREE.MeshStandardMaterial({
      color: 0x16191d,
      metalness: 0.05,
      roughness: 0.85
    }),
    motorBlue: new THREE.MeshStandardMaterial({
      color: 0x1b4d89,
      metalness: 0.45,
      roughness: 0.36,
      bumpMap: paintBump,
      bumpScale: 0.002
    }),
    safetyYellow: new THREE.MeshStandardMaterial({
      color: 0xeab308,
      metalness: 0.2,
      roughness: 0.38
    }),
    safetyRed: new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      metalness: 0.22,
      roughness: 0.4
    }),
    safetyGreen: new THREE.MeshStandardMaterial({
      color: 0x16a34a,
      metalness: 0.2,
      roughness: 0.4
    }),
    perforatedGuard: new THREE.MeshStandardMaterial({
      map: createPerforatedSteelTexture(),
      transparent: true,
      alphaTest: 0.35,
      metalness: 0.4,
      roughness: 0.45,
      side: THREE.DoubleSide
    }),
    wireMesh: new THREE.MeshStandardMaterial({
      map: createWireMeshTexture(),
      transparent: true,
      alphaTest: 0.35,
      metalness: 0.75,
      roughness: 0.35,
      side: THREE.DoubleSide
    }),
    tekaLogo: new THREE.MeshStandardMaterial({
      map: createTekaBrandingTexture(),
      transparent: true,
      alphaTest: 0.2,
      metalness: 0.15,
      roughness: 0.35
    }),
    voithLabel: new THREE.MeshStandardMaterial({
      map: createVoithLabelTexture(),
      metalness: 0.2,
      roughness: 0.35
    }),
    oilSightGauge: new THREE.MeshStandardMaterial({
      map: createOilSightGaugeTexture(),
      roughness: 0.25,
      metalness: 0.1
    }),
    eStopPanel: new THREE.MeshStandardMaterial({
      map: createEStopPanelTexture(),
      roughness: 0.35,
      metalness: 0.12
    }),
    nameplate: new THREE.MeshStandardMaterial({
      map: createNameplateTexture(),
      metalness: 0.55,
      roughness: 0.35
    }),
    warningCrush: new THREE.MeshStandardMaterial({
      map: createWarningDecalTexture('CRUSH RISK'),
      roughness: 0.35,
      metalness: 0.1
    }),
    warningRotor: new THREE.MeshStandardMaterial({
      map: createWarningDecalTexture('LOCKOUT FIRST'),
      roughness: 0.35,
      metalness: 0.1
    }),
    rotationArrow: new THREE.MeshStandardMaterial({
      map: createRotationArrowTexture(),
      roughness: 0.35,
      metalness: 0.15
    }),
    pressureGaugeDial: new THREE.MeshStandardMaterial({
      map: createPressureGaugeTexture(),
      roughness: 0.25,
      metalness: 0.1
    }),
    concreteMix: new THREE.MeshStandardMaterial({
      map: createConcreteTexture(),
      bumpMap: concreteBump,
      bumpScale: 0.018,
      roughness: 0.65,
      metalness: 0.08
    }),
    hydraulicHose: new THREE.MeshStandardMaterial({
      color: 0x1e2329,
      metalness: 0.15,
      roughness: 0.72
    }),
    // Lightweight translucent glass (NO transmission render pass!)
    sightGlass: new THREE.MeshStandardMaterial({
      color: 0xd9f99d,
      transparent: true,
      opacity: 0.52,
      roughness: 0.14,
      metalness: 0.12
    }),
    xrayGhost: new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.16,
      roughness: 0.2,
      metalness: 0.1,
      depthWrite: false,
      side: THREE.DoubleSide
    })
  };
}

export function applyPaintTheme(mats: MaterialPalette, theme: PaintTheme): void {
  if (theme === 'teka_modern') {
    // Authentic Factory RAL 7035 Light Grey uniform machine body + TEKA Orange accents
    mats.bodyMain.color.setHex(0xc2c9d1);
    mats.tekaGrey.color.setHex(0x9aa3ae);
    mats.tekaOrange.color.setHex(0xe05a16);
  } else if (theme === 'teka_classic') {
    // Classic TEKA Orange uniform machine body & hood + dark grey subframe
    mats.bodyMain.color.setHex(0xd95b18);
    mats.tekaGrey.color.setHex(0x7c8590);
    mats.tekaOrange.color.setHex(0xe05a16);
  } else if (theme === 'plant_blue') {
    // Uniform Industrial Blue RAL 5015/5010 body & hood
    mats.bodyMain.color.setHex(0x255c99);
    mats.tekaGrey.color.setHex(0x6e7b8b);
    mats.tekaOrange.color.setHex(0xe05a16);
  }
}
