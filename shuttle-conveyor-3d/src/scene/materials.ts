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
    // Industrial powder-coat orange default frame (crisp satin finish on studio work floor)
    frame: new THREE.MeshStandardMaterial({
      color: 0xe25f17,
      metalness: 0.28,
      roughness: 0.32,
      envMapIntensity: 1.3,
      bumpMap: paintBump,
      bumpScale: 0.0018
    }),
    darkSteel: new THREE.MeshStandardMaterial({
      color: 0x242a32,
      metalness: 0.72,
      roughness: 0.34,
      envMapIntensity: 1.45,
      bumpMap: paintBump,
      bumpScale: 0.0028
    }),
    machined: new THREE.MeshStandardMaterial({
      color: 0xd4dce4,
      metalness: 0.92,
      roughness: 0.2,
      envMapIntensity: 1.7
    }),
    castIron: new THREE.MeshStandardMaterial({
      color: 0x2c323b,
      metalness: 0.78,
      roughness: 0.38,
      envMapIntensity: 1.45,
      bumpMap: castBump,
      bumpScale: 0.0055
    }),
    roller: new THREE.MeshStandardMaterial({
      map: makeRollerTexture('#bcc5cf', '#98a3b0'),
      metalness: 0.82,
      roughness: 0.24,
      envMapIntensity: 1.55
    }),
    headLag: new THREE.MeshStandardMaterial({
      map: headLagMap,
      metalness: 0.14,
      roughness: 0.62,
      envMapIntensity: 1.1
    }),
    tailPlain: new THREE.MeshStandardMaterial({
      map: makeRollerTexture('#c4cdd6', '#9faab6', 2),
      metalness: 0.88,
      roughness: 0.22,
      envMapIntensity: 1.65
    }),
    sewBlue: new THREE.MeshStandardMaterial({
      color: 0x1a4b8c,
      metalness: 0.56,
      roughness: 0.28,
      envMapIntensity: 1.45,
      bumpMap: paintBump,
      bumpScale: 0.002
    }),
    yellow: new THREE.MeshStandardMaterial({
      color: 0xf97316,
      metalness: 0.24,
      roughness: 0.32,
      envMapIntensity: 1.25
    }),
    red: new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      metalness: 0.26,
      roughness: 0.34,
      envMapIntensity: 1.2
    }),
    rail: new THREE.MeshStandardMaterial({
      color: 0x3b4450,
      metalness: 0.76,
      roughness: 0.32,
      envMapIntensity: 1.45
    }),
    chuteSteel: new THREE.MeshStandardMaterial({
      color: 0x9aa4b2,
      metalness: 0.54,
      roughness: 0.34,
      envMapIntensity: 1.4,
      bumpMap: paintBump,
      bumpScale: 0.0018,
      side: THREE.DoubleSide
    }),
    ar400Liner: new THREE.MeshStandardMaterial({
      color: 0x363d47,
      metalness: 0.78,
      roughness: 0.38,
      envMapIntensity: 1.4,
      side: THREE.DoubleSide
    }),
    skirtRubber: new THREE.MeshStandardMaterial({
      color: 0x16191e,
      metalness: 0.06,
      roughness: 0.78,
      side: THREE.DoubleSide
    }),
    belt: new THREE.MeshStandardMaterial({
      map: beltMap,
      roughness: 0.72,
      metalness: 0.08,
      envMapIntensity: 1.0
    }),
    xrayGhost: new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.18,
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
    mats.frame.color.setHex(0xe25f17);
    mats.frame.metalness = 0.28;
    mats.chuteSteel.color.setHex(0x9aa4b2);
    return { baseFrameHex: 0xe25f17 };
  }
  if (theme === 'plant_blue') {
    mats.frame.color.setHex(0x255c99);
    mats.frame.metalness = 0.32;
    mats.chuteSteel.color.setHex(0x6e7b8b);
    return { baseFrameHex: 0x255c99 };
  }
  mats.frame.color.setHex(0xb8c1cc);
  mats.frame.metalness = 0.42;
  mats.chuteSteel.color.setHex(0x9aa4b2);
  return { baseFrameHex: 0xb8c1cc };
}
