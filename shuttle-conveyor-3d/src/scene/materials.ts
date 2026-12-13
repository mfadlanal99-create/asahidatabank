import * as THREE from 'three';

export type PaintTheme = 'teka_modern' | 'teka_classic' | 'plant_blue';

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

export function makeBumpTexture(size = 128, variance = 18, repeat = 4): THREE.CanvasTexture {
  const canvas = createNoiseCanvas(size, 128, 128, 128, variance);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  return tex;
}

export function makeRollerTexture(bg: string, band: string, repeat = 1): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = band;
  ctx.fillRect(0, 0, 128, 8);
  ctx.fillRect(0, 64, 128, 8);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat, repeat);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export interface ConveyorMaterials {
  frame: THREE.MeshStandardMaterial;
  darkSteel: THREE.MeshStandardMaterial;
  machined: THREE.MeshStandardMaterial;
  castIron: THREE.MeshStandardMaterial;
  roller: THREE.MeshStandardMaterial;
  headLag: THREE.MeshStandardMaterial;
  tailPlain: THREE.MeshStandardMaterial;
  sewBlue: THREE.MeshStandardMaterial;
  yellow: THREE.MeshStandardMaterial;
  red: THREE.MeshStandardMaterial;
  rail: THREE.MeshStandardMaterial;
  chuteSteel: THREE.MeshStandardMaterial;
  ar400Liner: THREE.MeshStandardMaterial;
  skirtRubber: THREE.MeshStandardMaterial;
  belt: THREE.MeshStandardMaterial;
  xrayGhost: THREE.MeshStandardMaterial;
}

export function createConveyorMaterials(
  beltMap: THREE.CanvasTexture,
  headLagMap: THREE.CanvasTexture
): ConveyorMaterials {
  const paintBump = makeBumpTexture(128, 18, 4);
  const castBump = makeBumpTexture(128, 52, 5);

  return {
    // Unified TEKA RAL 7035 Industrial Factory Grey for frame & chute
    frame: new THREE.MeshStandardMaterial({
      color: 0xc2c9d1,
      metalness: 0.28,
      roughness: 0.44,
      bumpMap: paintBump,
      bumpScale: 0.0018
    }),
    darkSteel: new THREE.MeshStandardMaterial({
      color: 0x2c333c,
      metalness: 0.45,
      roughness: 0.52,
      bumpMap: paintBump,
      bumpScale: 0.003
    }),
    machined: new THREE.MeshStandardMaterial({
      color: 0xc2cbd4,
      metalness: 0.88,
      roughness: 0.24
    }),
    castIron: new THREE.MeshStandardMaterial({
      color: 0x3c4148,
      metalness: 0.72,
      roughness: 0.58,
      bumpMap: castBump,
      bumpScale: 0.006
    }),
    roller: new THREE.MeshStandardMaterial({
      map: makeRollerTexture('#9aa3ae', '#7f8995'),
      metalness: 0.58,
      roughness: 0.34
    }),
    headLag: new THREE.MeshStandardMaterial({
      map: headLagMap,
      metalness: 0.22,
      roughness: 0.68
    }),
    tailPlain: new THREE.MeshStandardMaterial({
      map: makeRollerTexture('#aab4be', '#8b95a0', 2),
      metalness: 0.76,
      roughness: 0.3
    }),
    sewBlue: new THREE.MeshStandardMaterial({
      color: 0x1b4d89,
      metalness: 0.45,
      roughness: 0.36,
      bumpMap: paintBump,
      bumpScale: 0.002
    }),
    yellow: new THREE.MeshStandardMaterial({
      color: 0xeab308,
      metalness: 0.2,
      roughness: 0.38
    }),
    red: new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      metalness: 0.22,
      roughness: 0.4
    }),
    rail: new THREE.MeshStandardMaterial({
      color: 0x3b444f,
      metalness: 0.52,
      roughness: 0.48
    }),
    chuteSteel: new THREE.MeshStandardMaterial({
      color: 0x9aa3ae,
      metalness: 0.34,
      roughness: 0.46,
      bumpMap: paintBump,
      bumpScale: 0.0018,
      side: THREE.DoubleSide
    }),
    ar400Liner: new THREE.MeshStandardMaterial({
      color: 0x3c4148,
      metalness: 0.72,
      roughness: 0.52,
      side: THREE.DoubleSide
    }),
    skirtRubber: new THREE.MeshStandardMaterial({
      color: 0x16191d,
      metalness: 0.05,
      roughness: 0.85,
      side: THREE.DoubleSide
    }),
    belt: new THREE.MeshStandardMaterial({
      map: beltMap,
      roughness: 0.78,
      metalness: 0.05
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

export function applyConveyorPaintTheme(
  mats: ConveyorMaterials,
  theme: PaintTheme
): { baseFrameHex: number } {
  if (theme === 'teka_classic') {
    mats.frame.color.setHex(0xd95b18);
    mats.chuteSteel.color.setHex(0x9aa3ae);
    return { baseFrameHex: 0xd95b18 };
  }
  if (theme === 'plant_blue') {
    mats.frame.color.setHex(0x255c99);
    mats.chuteSteel.color.setHex(0x6e7b8b);
    return { baseFrameHex: 0x255c99 };
  }
  mats.frame.color.setHex(0xc2c9d1);
  mats.chuteSteel.color.setHex(0x9aa3ae);
  return { baseFrameHex: 0xc2c9d1 };
}
