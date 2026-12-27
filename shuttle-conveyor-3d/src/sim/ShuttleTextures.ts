import * as THREE from 'three';

export interface ShuttlePBRTextures {
  powderCoatBump: THREE.CanvasTexture;
  powderCoatRoughness: THREE.CanvasTexture;
  beltBump: THREE.CanvasTexture;
  beltRoughness: THREE.CanvasTexture;
  diamondLagBump: THREE.CanvasTexture;
  diamondLagRoughness: THREE.CanvasTexture;
  castIronBump: THREE.CanvasTexture;
  castIronRoughness: THREE.CanvasTexture;
  sewCastBump: THREE.CanvasTexture;
  sewCastRoughness: THREE.CanvasTexture;
  machinedMap: THREE.CanvasTexture;
  machinedBump: THREE.CanvasTexture;
  machinedRoughness: THREE.CanvasTexture;
  rollerMap: THREE.CanvasTexture;
  rollerRoughness: THREE.CanvasTexture;
  tailPulleyMap: THREE.CanvasTexture;
  railMap: THREE.CanvasTexture;
  railRoughness: THREE.CanvasTexture;
  ar400Map: THREE.CanvasTexture;
  ar400Bump: THREE.CanvasTexture;
  ar400Roughness: THREE.CanvasTexture;
  rubberBump: THREE.CanvasTexture;
  sewNameplateMap: THREE.CanvasTexture;
  trcBadgeMap: THREE.CanvasTexture;
}

/** Fast deterministic PRNG (Mulberry32) so procedural PBR maps are crisp and identical across loads. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  repeatX: number,
  repeatY: number,
  isColor: boolean
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/** 1. Powder-coated industrial steel (subtle micro-grain orange-peel bump + satin roughness variation). */
function createPowderCoatMaps(): { bump: THREE.CanvasTexture; roughness: THREE.CanvasTexture } {
  const size = 256;
  const rand = mulberry32(104729);
  const [bC, bCtx] = makeCanvas(size, size);
  const [rC, rCtx] = makeCanvas(size, size);
  const bImg = bCtx.createImageData(size, size);
  const rImg = rCtx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const micro = (rand() - 0.5) * 26;
      const peel =
        Math.sin(x * 0.42 + y * 0.19) * 5.5 +
        Math.cos(y * 0.37 - x * 0.23) * 5.5 +
        Math.sin((x + y) * 0.12) * 4;
      const bv = Math.max(0, Math.min(255, Math.round(128 + micro + peel)));
      bImg.data[idx] = bv;
      bImg.data[idx + 1] = bv;
      bImg.data[idx + 2] = bv;
      bImg.data[idx + 3] = 255;

      // Satin powder-coat roughness (~0.38..0.52 -> 96..134)
      const rv = Math.max(84, Math.min(150, Math.round(114 + peel * 0.8 + (rand() - 0.5) * 14)));
      rImg.data[idx] = rv;
      rImg.data[idx + 1] = rv;
      rImg.data[idx + 2] = rv;
      rImg.data[idx + 3] = 255;
    }
  }
  bCtx.putImageData(bImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  // Subtle industrial dust/handling smudge patches in roughness map
  for (let i = 0; i < 24; i++) {
    const cx = rand() * size;
    const cy = rand() * size;
    const rad = 14 + rand() * 34;
    const grad = rCtx.createRadialGradient(cx, cy, 2, cx, cy, rad);
    grad.addColorStop(0, 'rgba(156,156,156,0.16)');
    grad.addColorStop(1, 'rgba(156,156,156,0)');
    rCtx.fillStyle = grad;
    rCtx.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
  }

  return {
    bump: finalizeTexture(bC, 4, 4, false),
    roughness: finalizeTexture(rC, 4, 4, false)
  };
}

/** 2a. Vulcanized black conveyor belt rubber (subtle fabric weave, splice seam, chevron wear & silica dust roughness). */
function createBeltRubberMaps(): { bump: THREE.CanvasTexture; roughness: THREE.CanvasTexture } {
  const size = 512;
  const rand = mulberry32(22307);
  const [bC, bCtx] = makeCanvas(size, size);
  const [rC, rCtx] = makeCanvas(size, size);

  const bImg = bCtx.createImageData(size, size);
  const rImg = rCtx.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    const warp = Math.sin(y * 0.78) * 6;
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const weft = Math.sin(x * 0.78) * 6;
      const weave = ((x >> 2) + (y >> 2)) & 1 ? 4 : -4;
      const grain = (rand() - 0.5) * 28;
      const bv = Math.max(0, Math.min(255, Math.round(126 + warp + weft + weave + grain)));
      bImg.data[idx] = bv;
      bImg.data[idx + 1] = bv;
      bImg.data[idx + 2] = bv;
      bImg.data[idx + 3] = 255;

      // Center carry zone slightly more matte (silica dust patina), edges slightly smoother rubber
      const edgeDist = Math.abs(x / size - 0.5) * 2;
      const dustBias = (1 - Math.min(1, edgeDist * 1.15)) * 28;
      const rv = Math.max(155, Math.min(248, Math.round(192 + dustBias + (rand() - 0.5) * 20)));
      rImg.data[idx] = rv;
      rImg.data[idx + 1] = rv;
      rImg.data[idx + 2] = rv;
      rImg.data[idx + 3] = 255;
    }
  }
  bCtx.putImageData(bImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  // Vulcanized splice seams & subtle raised chevron wear-guide ribs (aligned with updateBeltTexture 128px pitch)
  for (let y = 0; y < size; y += 128) {
    bCtx.fillStyle = 'rgba(210,210,210,0.45)';
    bCtx.fillRect(0, y, size, 5);
    bCtx.fillStyle = 'rgba(40,40,40,0.55)';
    bCtx.fillRect(0, y + 5, size, 4);

    bCtx.strokeStyle = 'rgba(185,185,185,0.45)';
    bCtx.lineWidth = 4;
    bCtx.beginPath();
    bCtx.moveTo(size * 0.38, y + 76);
    bCtx.lineTo(size * 0.5, y + 52);
    bCtx.lineTo(size * 0.62, y + 76);
    bCtx.stroke();
  }

  // Fine longitudinal track scuffs
  for (let i = 0; i < 48; i++) {
    const sx = size * (0.12 + rand() * 0.76);
    bCtx.strokeStyle = rand() > 0.5 ? 'rgba(90,90,90,0.22)' : 'rgba(165,165,165,0.16)';
    bCtx.lineWidth = 1 + rand() * 1.8;
    bCtx.beginPath();
    bCtx.moveTo(sx, 0);
    bCtx.lineTo(sx + (rand() - 0.5) * 6, size);
    bCtx.stroke();
  }

  return {
    bump: finalizeTexture(bC, 1, 1, false),
    roughness: finalizeTexture(rC, 1, 1, false)
  };
}

/** 2b. Diamond-grooved rubber pulley lagging bump + roughness (matches 28px groove pitch in updateHeadLaggingTexture). */
function createDiamondLaggingMaps(): { bump: THREE.CanvasTexture; roughness: THREE.CanvasTexture } {
  const w = 512;
  const h = 256;
  const rand = mulberry32(44117);
  const [bC, bCtx] = makeCanvas(w, h);
  const [rC, rCtx] = makeCanvas(w, h);

  // Raised rubber diamond pads (high bump = 218, matte rubber roughness = 198)
  bCtx.fillStyle = '#dadada';
  bCtx.fillRect(0, 0, w, h);
  rCtx.fillStyle = '#c8c8c8';
  rCtx.fillRect(0, 0, w, h);

  // Subtle rubber micro-stipple on pads
  for (let i = 0; i < 6500; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const v = Math.round(196 + rand() * 44);
    bCtx.fillStyle = `rgb(${v},${v},${v})`;
    bCtx.fillRect(x, y, 1.5, 1.5);
  }

  // Deep recessed V-grooves (matching 28px pitch)
  bCtx.lineCap = 'square';
  rCtx.lineCap = 'square';
  for (let pass = 0; pass < 2; pass++) {
    bCtx.strokeStyle = pass === 0 ? '#6e6e6e' : '#181818';
    bCtx.lineWidth = pass === 0 ? 7.5 : 3.8;
    rCtx.strokeStyle = pass === 0 ? '#dedede' : '#f2f2f2';
    rCtx.lineWidth = pass === 0 ? 6.5 : 3.5;

    for (let x = -h; x < w + h; x += 28) {
      bCtx.beginPath();
      bCtx.moveTo(x, 0);
      bCtx.lineTo(x + h, h);
      bCtx.stroke();
      bCtx.beginPath();
      bCtx.moveTo(x + h, 0);
      bCtx.lineTo(x, h);
      bCtx.stroke();

      rCtx.beginPath();
      rCtx.moveTo(x, 0);
      rCtx.lineTo(x + h, h);
      rCtx.stroke();
      rCtx.beginPath();
      rCtx.moveTo(x + h, 0);
      rCtx.lineTo(x, h);
      rCtx.stroke();
    }
  }

  return {
    bump: finalizeTexture(bC, 1, 1, false),
    roughness: finalizeTexture(rC, 1, 1, false)
  };
}

/** 3. Sand-cast iron micro-grain bump + roughness (for pillow blocks & SEW-EURODRIVE cast gearmotors). */
function createCastIronMaps(
  seed: number,
  grainAmp: number,
  baseRough: number,
  repeat: number
): { bump: THREE.CanvasTexture; roughness: THREE.CanvasTexture } {
  const size = 256;
  const rand = mulberry32(seed);
  const [bC, bCtx] = makeCanvas(size, size);
  const [rC, rCtx] = makeCanvas(size, size);
  const bImg = bCtx.createImageData(size, size);
  const rImg = rCtx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const coarse =
        Math.sin(x * 0.31 + y * 0.27) * 10 +
        Math.cos(x * 0.57 - y * 0.43) * 8;
      const pit = (rand() - 0.5) * grainAmp;
      const dimple = rand() < 0.04 ? -28 : 0;
      const bv = Math.max(0, Math.min(255, Math.round(128 + coarse + pit + dimple)));
      bImg.data[idx] = bv;
      bImg.data[idx + 1] = bv;
      bImg.data[idx + 2] = bv;
      bImg.data[idx + 3] = 255;

      const rv = Math.max(60, Math.min(235, Math.round(baseRough + (128 - bv) * 0.45 + (rand() - 0.5) * 16)));
      rImg.data[idx] = rv;
      rImg.data[idx + 1] = rv;
      rImg.data[idx + 2] = rv;
      rImg.data[idx + 3] = 255;
    }
  }
  bCtx.putImageData(bImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  return {
    bump: finalizeTexture(bC, repeat, repeat, false),
    roughness: finalizeTexture(rC, repeat, repeat, false)
  };
}

/** 4a. Machined lathe-turned / brushed steel radial streaks (shafts, crane wheels, bolts, collars). */
function createMachinedSteelMaps(): {
  map: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
  roughness: THREE.CanvasTexture;
} {
  const size = 256;
  const rand = mulberry32(61909);
  const [mC, mCtx] = makeCanvas(size, size);
  const [bC, bCtx] = makeCanvas(size, size);
  const [rC, rCtx] = makeCanvas(size, size);

  mCtx.fillStyle = '#c8d1da';
  mCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#444444';
  rCtx.fillRect(0, 0, size, size);

  // Fine circumferential lathe turning lines (horizontal across UV)
  for (let y = 0; y < size; y++) {
    const band = Math.sin(y * 0.55) * 9 + (rand() - 0.5) * 18;
    const mc = Math.max(168, Math.min(234, Math.round(202 + band)));
    mCtx.fillStyle = `rgb(${mc},${mc + 3},${mc + 7})`;
    mCtx.fillRect(0, y, size, 1);

    const bc = Math.max(80, Math.min(180, Math.round(128 + band * 1.4)));
    bCtx.fillStyle = `rgb(${bc},${bc},${bc})`;
    bCtx.fillRect(0, y, size, 1);

    const rc = Math.max(42, Math.min(108, Math.round(66 - band * 0.9)));
    rCtx.fillStyle = `rgb(${rc},${rc},${rc})`;
    rCtx.fillRect(0, y, size, 1);
  }

  // Subtle anisotropic micro-scratches
  for (let i = 0; i < 70; i++) {
    const y = rand() * size;
    const x0 = rand() * size;
    const len = 30 + rand() * 90;
    mCtx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.14)' : 'rgba(90,104,120,0.14)';
    mCtx.fillRect(x0, y, len, 1);
  }

  return {
    map: finalizeTexture(mC, 2, 2, true),
    bump: finalizeTexture(bC, 2, 2, false),
    roughness: finalizeTexture(rC, 2, 2, false)
  };
}

/** 4b. Brushed industrial roller shell (carrying idlers, return rollers, plain steel tail pulley). */
function createRollerShellMaps(
  baseHex: string,
  bandHex: string,
  repeat: number,
  seed: number
): { map: THREE.CanvasTexture; roughness: THREE.CanvasTexture } {
  const size = 256;
  const rand = mulberry32(seed);
  const [mC, mCtx] = makeCanvas(size, size);
  const [rC, rCtx] = makeCanvas(size, size);

  mCtx.fillStyle = baseHex;
  mCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#5c5c5c';
  rCtx.fillRect(0, 0, size, size);

  // Circumferential brushed steel bands
  for (let y = 0; y < size; y++) {
    const delta = (rand() - 0.5) * 16 + Math.sin(y * 0.42) * 5;
    mCtx.fillStyle = delta > 0 ? `rgba(255,255,255,${(delta / 255).toFixed(3)})` : `rgba(30,41,59,${(-delta / 255).toFixed(3)})`;
    mCtx.fillRect(0, y, size, 1);
    const rv = Math.max(58, Math.min(126, Math.round(86 - delta * 1.1)));
    rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
    rCtx.fillRect(0, y, size, 1);
  }

  // Subtle rotation-tracking painted/machined witness bands (preserves visual spin readability)
  mCtx.fillStyle = bandHex;
  mCtx.fillRect(0, 0, size, 12);
  mCtx.fillRect(0, size / 2, size, 12);
  // Subtle axial seam shadow
  mCtx.fillStyle = 'rgba(15,23,42,0.16)';
  mCtx.fillRect(size * 0.49, 0, 3, size);

  return {
    map: finalizeTexture(mC, repeat, repeat, true),
    roughness: finalizeTexture(rC, repeat, repeat, false)
  };
}

/** 4c. Vignoles steel rail texture (dark weathered web/foot + bright burnished running head). */
function createRailMaps(): { map: THREE.CanvasTexture; roughness: THREE.CanvasTexture } {
  const size = 256;
  const rand = mulberry32(88711);
  const [mC, mCtx] = makeCanvas(size, size);
  const [rC, rCtx] = makeCanvas(size, size);

  mCtx.fillStyle = '#3c4550';
  mCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#848484';
  rCtx.fillRect(0, 0, size, size);

  for (let x = 0; x < size; x++) {
    const streak = (rand() - 0.5) * 18;
    const v = Math.max(46, Math.min(92, Math.round(64 + streak)));
    mCtx.fillStyle = `rgb(${v},${v + 6},${v + 14})`;
    mCtx.fillRect(x, 0, 1, size);

    const rv = Math.max(76, Math.min(162, Math.round(118 - streak * 1.2)));
    rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
    rCtx.fillRect(x, 0, 1, size);
  }

  // Faint mill-scale & warm oxide patina speckles
  for (let i = 0; i < 420; i++) {
    const x = rand() * size;
    const y = rand() * size;
    mCtx.fillStyle = rand() > 0.45 ? 'rgba(120,66,34,0.16)' : 'rgba(180,192,206,0.12)';
    mCtx.fillRect(x, y, 2 + rand() * 8, 1 + rand() * 3);
  }

  return {
    map: finalizeTexture(mC, 6, 2, true),
    roughness: finalizeTexture(rC, 6, 2, false)
  };
}

/** 5. Galvanized / AR400 brushed abrasion-resistant wear-liner texture (chute, skirtboard liners, deflectors). */
function createAR400Maps(): {
  map: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
  roughness: THREE.CanvasTexture;
} {
  const size = 256;
  const rand = mulberry32(99371);
  const [mC, mCtx] = makeCanvas(size, size);
  const [bC, bCtx] = makeCanvas(size, size);
  const [rC, rCtx] = makeCanvas(size, size);

  mCtx.fillStyle = '#474f59';
  mCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#888888';
  rCtx.fillRect(0, 0, size, size);

  // Subtle spangle / mill-scale plate patches
  for (let i = 0; i < 110; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const w = 12 + rand() * 26;
    const h = 8 + rand() * 20;
    const shade = Math.round(62 + rand() * 28);
    mCtx.fillStyle = `rgba(${shade},${shade + 5},${shade + 11},0.35)`;
    mCtx.fillRect(x, y, w, h);
    const rv = Math.round(105 + rand() * 55);
    rCtx.fillStyle = `rgba(${rv},${rv},${rv},0.35)`;
    rCtx.fillRect(x, y, w, h);
  }

  // Directional silica/cullet sliding abrasion scratches
  for (let i = 0; i < 240; i++) {
    const x0 = rand() * size;
    const y0 = rand() * size;
    const len = 18 + rand() * 68;
    const bright = rand() > 0.4;
    mCtx.strokeStyle = bright ? 'rgba(176,188,200,0.28)' : 'rgba(26,30,36,0.34)';
    mCtx.lineWidth = 0.8 + rand() * 1.2;
    mCtx.beginPath();
    mCtx.moveTo(x0, y0);
    mCtx.lineTo(x0 + len, y0 + (rand() - 0.5) * 4);
    mCtx.stroke();

    bCtx.strokeStyle = bright ? 'rgba(185,185,185,0.4)' : 'rgba(65,65,65,0.45)';
    bCtx.lineWidth = 1;
    bCtx.beginPath();
    bCtx.moveTo(x0, y0);
    bCtx.lineTo(x0 + len, y0 + (rand() - 0.5) * 4);
    bCtx.stroke();
  }

  return {
    map: finalizeTexture(mC, 3, 2, true),
    bump: finalizeTexture(bC, 3, 2, false),
    roughness: finalizeTexture(rC, 3, 2, false)
  };
}

/** 6a. Metallic SEW-EURODRIVE gearmotor nameplate badge. */
function createSewNameplateTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 128);
  // Brushed aluminum border
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(0, 0, 256, 128);
  // Black anodized data field
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(8, 8, 240, 112);
  // Red SEW brand header bar
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(14, 14, 228, 24);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('SEW-EURODRIVE', 22, 32);
  // Spec lines
  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 12px monospace';
  ctx.fillText('KA77 DRE112M4 / TF', 18, 56);
  ctx.font = '11px monospace';
  ctx.fillStyle = '#cbd5e1';
  ctx.fillText('4.0 kW  400V  50Hz  IP55', 18, 76);
  ctx.fillText('n1: 1450  n2: 60 r/min', 18, 94);
  ctx.fillText('SP81515010  CE  IE3', 18, 112);
  // Corner rivets
  ctx.fillStyle = '#94a3b8';
  [
    [12, 12],
    [244, 12],
    [12, 116],
    [244, 116]
  ].forEach(([rx, ry]) => {
    ctx.beginPath();
    ctx.arc(rx, ry, 3, 0, Math.PI * 2);
    ctx.fill();
  });
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** 6b. Safety Belt Alignment Switch (TRC) metallic rating/dial badge. */
function createTrcBadgeTexture(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(128, 64);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(0, 0, 128, 64);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(4, 4, 120, 56);
  ctx.fillStyle = '#eab308';
  ctx.fillRect(8, 8, 112, 16);
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 11px sans-serif';
  ctx.fillText('TRC ALIGNMENT', 14, 20);
  ctx.fillStyle = '#f8fafc';
  ctx.font = '10px monospace';
  ctx.fillText('20 DEG ALARM', 12, 38);
  ctx.fillText('35 DEG TRIP', 12, 52);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function createShuttlePBRTextures(): ShuttlePBRTextures {
  const powder = createPowderCoatMaps();
  const belt = createBeltRubberMaps();
  const diamond = createDiamondLaggingMaps();
  const castIron = createCastIronMaps(31415, 56, 152, 5);
  const sewCast = createCastIronMaps(51413, 30, 102, 4);
  const machined = createMachinedSteelMaps();
  const roller = createRollerShellMaps('#9da7b3', '#7c8693', 1, 70123);
  const tailPulley = createRollerShellMaps('#b2bcc6', '#8d97a3', 2, 70991);
  const rail = createRailMaps();
  const ar400 = createAR400Maps();
  const rubber = createCastIronMaps(90011, 44, 212, 6);

  return {
    powderCoatBump: powder.bump,
    powderCoatRoughness: powder.roughness,
    beltBump: belt.bump,
    beltRoughness: belt.roughness,
    diamondLagBump: diamond.bump,
    diamondLagRoughness: diamond.roughness,
    castIronBump: castIron.bump,
    castIronRoughness: castIron.roughness,
    sewCastBump: sewCast.bump,
    sewCastRoughness: sewCast.roughness,
    machinedMap: machined.map,
    machinedBump: machined.bump,
    machinedRoughness: machined.roughness,
    rollerMap: roller.map,
    rollerRoughness: roller.roughness,
    tailPulleyMap: tailPulley.map,
    railMap: rail.map,
    railRoughness: rail.roughness,
    ar400Map: ar400.map,
    ar400Bump: ar400.bump,
    ar400Roughness: ar400.roughness,
    rubberBump: rubber.bump,
    sewNameplateMap: createSewNameplateTexture(),
    trcBadgeMap: createTrcBadgeTexture()
  };
}
