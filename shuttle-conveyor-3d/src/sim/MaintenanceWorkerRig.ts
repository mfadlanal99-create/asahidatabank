import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export type WorkerToolId =
  | 'none'
  | 'loto'
  | 'wrench'
  | 'brush'
  | 'sling'
  | 'clipboard'
  | 'pen'
  | 'rag'
  | 'knife'
  | 'roller';
export type WorkerRole = 'lead' | 'partner';

export interface WorkerPoseParams {
  x: number;
  z: number;
  yaw: number;
  crouch?: number; // 0 = standing, 1 = deep athletic split-stance crouch
  kneel?: number; // 0..1 optional extra low crouch
  leanFwd?: number; // radians forward spine bend
  leanSide?: number; // radians lateral torso lean
  torsoTwist?: number; // radians upper-body axial twist
  headPitch?: number;
  headYaw?: number;
  lookTarget?: [number, number, number]; // root-space 3D gaze target
  walkPhase?: number; // optional override; otherwise velocity-locked zero-skate phase is used
  walkAmp?: number; // optional hint; blended with true floor velocity so feet never slide
  stanceWidth?: number;
  handTargetL?: [number, number, number];
  handTargetR?: [number, number, number];
  handDirL?: [number, number, number];
  handDirR?: [number, number, number];
  armL?: [number, number, number];
  armR?: [number, number, number];
  wristL?: number;
  wristR?: number;
  gripL?: number;
  gripR?: number;
  tool?: WorkerToolId;
  toolL?: WorkerToolId;
  toolR?: WorkerToolId;
  breathPhase?: number;
  effort?: number;
}

interface SharedWorkerTextures {
  coverallNavyMap: THREE.CanvasTexture;
  coverallSlateMap: THREE.CanvasTexture;
  fabricBump: THREE.CanvasTexture;
  vestOrangeMap: THREE.CanvasTexture;
  vestLimeMap: THREE.CanvasTexture;
  bootLeatherMap: THREE.CanvasTexture;
  clipboardMap: THREE.CanvasTexture;
  lotoTagMap: THREE.CanvasTexture;
  badgeMap: THREE.CanvasTexture;
  chainLinkMap: THREE.CanvasTexture;
}

let cachedTextures: SharedWorkerTextures | null = null;

function createSharedWorkerTextures(): SharedWorkerTextures {
  if (cachedTextures) return cachedTextures;

  const makeTwill = (baseHex: string, darkHex: string, stitchHex: string): THREE.CanvasTexture => {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = darkHex;
    ctx.lineWidth = 1;
    for (let i = -128; i < 256; i += 4) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + 128, 128);
      ctx.stroke();
    }
    ctx.strokeStyle = stitchHex;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(64, 0);
    ctx.lineTo(64, 128);
    ctx.stroke();
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = 64;
  bumpCanvas.height = 64;
  const bCtx = bumpCanvas.getContext('2d')!;
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, 64, 64);
  for (let y = 0; y < 64; y += 2) {
    for (let x = 0; x < 64; x += 2) {
      const v = 114 + (((x * 17 + y * 31) % 28) | 0);
      bCtx.fillStyle = `rgb(${v},${v},${v})`;
      bCtx.fillRect(x, y, 2, 2);
    }
  }
  const fabricBump = new THREE.CanvasTexture(bumpCanvas);
  fabricBump.wrapS = fabricBump.wrapT = THREE.RepeatWrapping;
  fabricBump.repeat.set(6, 6);

  // Full-coverage ANSI Class-2 Hi-Vis Safety Vest Texture (LatheGeometry UV u=0.25 is +Z front or let's align Lathe phiStart=-PI/2 so u=0.5 is back & u=0/1 is +Z front!)
  // Wait: On Three.js LatheGeometry(pts, segs, phiStart = 0, phiLength = 2*PI):
  // x = r * sin(phi), z = r * cos(phi)! Just like CylinderGeometry, phi = 0 is +Z (front center), phi = PI (u = 0.5) is -Z (back center)!
  // Note: In LatheGeometry, v = 0 is the FIRST point in `pts` (bottom of vest) and v = 1 is the LAST point in `pts` (top of vest)!
  // Remember in Canvas 2D, y = 0 is v = 1 (TOP of vest) and y = 256 is v = 0 (BOTTOM of vest)!
  const makeVestTex = (bodyColor: string, accentStripe: string, innerShirtHex: string): THREE.CanvasTexture => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = bodyColor;
    ctx.fillRect(0, 0, 256, 256);

    // Subtle ripstop weave
    ctx.strokeStyle = 'rgba(0,0,0,0.055)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 256; i += 6) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 256);
      ctx.moveTo(0, i);
      ctx.lineTo(256, i);
      ctx.stroke();
    }

    // Vertical ANSI 3M silver reflective shoulder-to-waist suspenders
    [34, 94, 162, 222].forEach((vx) => {
      ctx.fillStyle = accentStripe;
      ctx.fillRect(vx - 10, 0, 20, 198);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(vx - 6, 0, 12, 198);
    });

    // Dual 360-degree horizontal 3M reflective bands around chest & lower waist
    const drawBand = (y: number) => {
      ctx.fillStyle = accentStripe;
      ctx.fillRect(0, y - 4, 256, 28);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(0, y, 256, 20);
      ctx.strokeStyle = 'rgba(255,255,255,0.75)';
      ctx.lineWidth = 1.4;
      for (let x = -32; x < 288; x += 12) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + 12, y + 20);
        ctx.stroke();
      }
    };
    drawBand(132);
    drawBand(194);

    // Open V-neck collar cutout & center front black zipper (u = 0 & u = 1 -> x = 0 & x = 256)
    ctx.fillStyle = innerShirtHex;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(24, 0);
    ctx.lineTo(5, 78);
    ctx.lineTo(0, 78);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(256, 0);
    ctx.lineTo(232, 0);
    ctx.lineTo(251, 78);
    ctx.lineTo(256, 78);
    ctx.closePath();
    ctx.fill();

    // Black trim along V-neck, front zipper, and bottom hem
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(24, 0);
    ctx.lineTo(5, 78);
    ctx.moveTo(232, 0);
    ctx.lineTo(251, 78);
    ctx.stroke();

    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 76, 5, 180);
    ctx.fillRect(251, 76, 5, 180);
    ctx.fillRect(0, 246, 256, 10);

    // Back "ASAHI RMBP MAINT" patch at u = 0.5 (x = 128)
    ctx.fillStyle = 'rgba(15, 23, 42, 0.90)';
    ctx.fillRect(84, 44, 88, 38);
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(84, 44, 88, 38);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ASAHI', 128, 60);
    ctx.font = 'bold 9.5px sans-serif';
    ctx.fillText('RMBP MAINT', 128, 74);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  const bootC = document.createElement('canvas');
  bootC.width = 64;
  bootC.height = 64;
  const btCtx = bootC.getContext('2d')!;
  btCtx.fillStyle = '#1f1b18';
  btCtx.fillRect(0, 0, 64, 64);
  for (let i = 0; i < 140; i++) {
    const x = (i * 37) % 64;
    const y = (i * 23) % 64;
    btCtx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.08)';
    btCtx.fillRect(x, y, 2, 2);
  }
  const bootLeatherMap = new THREE.CanvasTexture(bootC);
  bootLeatherMap.colorSpace = THREE.SRGBColorSpace;

  const clipC = document.createElement('canvas');
  clipC.width = 128;
  clipC.height = 160;
  const clCtx = clipC.getContext('2d')!;
  clCtx.fillStyle = '#f8fafc';
  clCtx.fillRect(0, 0, 128, 160);
  clCtx.fillStyle = '#0284c7';
  clCtx.fillRect(10, 12, 108, 16);
  clCtx.fillStyle = '#ffffff';
  clCtx.font = 'bold 9px sans-serif';
  clCtx.fillText('ASAHI LOTO & SOP', 16, 23);
  for (let r = 0; r < 7; r++) {
    const ry = 40 + r * 15;
    clCtx.strokeStyle = '#64748b';
    clCtx.strokeRect(12, ry, 9, 9);
    clCtx.fillStyle = r < 4 ? '#16a34a' : '#cbd5e1';
    if (r < 4) clCtx.fillRect(14, ry + 2, 5, 5);
    clCtx.fillStyle = '#334155';
    clCtx.fillRect(26, ry + 3, 84 - (r % 3) * 12, 3);
  }
  const clipboardMap = new THREE.CanvasTexture(clipC);
  clipboardMap.colorSpace = THREE.SRGBColorSpace;

  const tagC = document.createElement('canvas');
  tagC.width = 64;
  tagC.height = 96;
  const tgCtx = tagC.getContext('2d')!;
  tgCtx.fillStyle = '#f8fafc';
  tgCtx.fillRect(0, 0, 64, 96);
  tgCtx.fillStyle = '#dc2626';
  tgCtx.fillRect(4, 6, 56, 22);
  tgCtx.fillStyle = '#ffffff';
  tgCtx.font = 'bold 10px sans-serif';
  tgCtx.textAlign = 'center';
  tgCtx.fillText('DANGER', 32, 21);
  tgCtx.fillStyle = '#0f172a';
  tgCtx.font = 'bold 8px sans-serif';
  tgCtx.fillText('DO NOT', 32, 42);
  tgCtx.fillText('OPERATE', 32, 53);
  tgCtx.fillStyle = '#facc15';
  tgCtx.fillRect(4, 64, 56, 24);
  const lotoTagMap = new THREE.CanvasTexture(tagC);
  lotoTagMap.colorSpace = THREE.SRGBColorSpace;

  const bdgC = document.createElement('canvas');
  bdgC.width = 64;
  bdgC.height = 84;
  const bgCtx = bdgC.getContext('2d')!;
  bgCtx.fillStyle = '#ffffff';
  bgCtx.fillRect(0, 0, 64, 84);
  bgCtx.fillStyle = '#0369a1';
  bgCtx.fillRect(0, 0, 64, 16);
  bgCtx.fillStyle = '#334155';
  bgCtx.fillRect(18, 22, 28, 28);
  bgCtx.fillStyle = '#64748b';
  bgCtx.fillRect(10, 58, 44, 5);
  bgCtx.fillRect(14, 68, 36, 4);
  const badgeMap = new THREE.CanvasTexture(bdgC);
  badgeMap.colorSpace = THREE.SRGBColorSpace;

  const chC = document.createElement('canvas');
  chC.width = 32;
  chC.height = 64;
  const chCtx = chC.getContext('2d')!;
  chCtx.fillStyle = '#cbd5e1';
  chCtx.fillRect(0, 0, 32, 64);
  chCtx.fillStyle = '#475569';
  chCtx.fillRect(6, 6, 20, 18);
  chCtx.fillStyle = '#e2e8f0';
  chCtx.fillRect(10, 10, 12, 10);
  chCtx.fillStyle = '#334155';
  chCtx.fillRect(11, 36, 10, 20);
  const chainLinkMap = new THREE.CanvasTexture(chC);
  chainLinkMap.wrapS = chainLinkMap.wrapT = THREE.RepeatWrapping;
  chainLinkMap.repeat.set(1, 24);
  chainLinkMap.colorSpace = THREE.SRGBColorSpace;

  cachedTextures = {
    coverallNavyMap: makeTwill('#1b2d45', '#132236', '#2a4363'),
    coverallSlateMap: makeTwill('#223346', '#192636', '#334c64'),
    fabricBump,
    vestOrangeMap: makeVestTex('#f96302', '#fde047', '#1b2d45'),
    vestLimeMap: makeVestTex('#a3e635', '#f97316', '#223346'),
    bootLeatherMap,
    clipboardMap,
    lotoTagMap,
    badgeMap,
    chainLinkMap
  };
  return cachedTextures;
}

/**
 * Merges static direct Mesh children sharing the same Material on a single rigid bone/group
 * into 1 batched Mesh per material (preserving child pivot Groups untouched).
 * Reduces scene draw calls & matrix updates by >75% for silky-smooth 90+ FPS!
 */
function bakeRigidMeshes(parent: THREE.Group, castShadow = true, receiveShadow = true): void {
  const buckets = new Map<THREE.Material, THREE.Mesh[]>();
  for (const child of parent.children) {
    // Only batch plain leaf Meshes that have no sub-children of their own
    if ((child as THREE.Mesh).isMesh && child.children.length === 0 && child.visible) {
      const mesh = child as THREE.Mesh;
      const mat = mesh.material as THREE.Material;
      let list = buckets.get(mat);
      if (!list) {
        list = [];
        buckets.set(mat, list);
      }
      list.push(mesh);
    }
  }

  buckets.forEach((meshes, mat) => {
    if (meshes.length < 2) return;
    const geos: THREE.BufferGeometry[] = [];
    for (const m of meshes) {
      m.updateMatrix();
      const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
      g.applyMatrix4(m.matrix);
      // Keep strict { position, normal, uv } attribute set so mergeGeometries always succeeds
      for (const attrName of Object.keys(g.attributes)) {
        if (attrName !== 'position' && attrName !== 'normal' && attrName !== 'uv') {
          g.deleteAttribute(attrName);
        }
      }
      if (!g.attributes.uv) {
        const count = g.attributes.position.count;
        g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(count * 2), 2));
      }
      geos.push(g);
    }
    const merged = mergeGeometries(geos, false);
    geos.forEach((g) => g.dispose());
    if (!merged) return;

    const batched = new THREE.Mesh(merged, mat);
    batched.castShadow = castShadow && meshes.some((m) => m.castShadow);
    batched.receiveShadow = receiveShadow;
    for (const m of meshes) {
      parent.remove(m);
    }
    parent.add(batched);
  });
}

/**
 * Builds an anatomically contoured limb segment from y = 0 down to y = -length
 * with low-profile seamless joint caps (no bulbous doll ball-joints!).
 */
function buildContouredLimb(
  profile: Array<[number, number]>,
  length: number,
  mat: THREE.Material,
  radialSegs = 14,
  scaleZ = 1.0
): THREE.Mesh {
  const pts: THREE.Vector2[] = [];
  const topR = profile[0][1];
  const botR = profile[profile.length - 1][1];

  const capSteps = 4;
  for (let i = 0; i <= capSteps; i++) {
    const a = (i / capSteps) * (Math.PI * 0.5);
    pts.push(new THREE.Vector2(Math.sin(a) * topR * 0.94, Math.cos(a) * topR * 0.56));
  }
  for (let i = 0; i < profile.length; i++) {
    const [t, r] = profile[i];
    pts.push(new THREE.Vector2(r, -t * length));
  }
  for (let i = 1; i <= capSteps; i++) {
    const a = (i / capSteps) * (Math.PI * 0.5);
    pts.push(new THREE.Vector2(Math.cos(a) * botR * 0.94, -length - Math.sin(a) * botR * 0.52));
  }

  const geo = new THREE.LatheGeometry(pts, radialSegs);
  if (scaleZ !== 1.0) geo.scale(1, 1, scaleZ);
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/**
 * Builds a vertical contoured torso/vest LatheGeometry from yMin to yMax
 * (v = 0 at yMin bottom, v = 1 at yMax top so CanvasTexture top maps to neck/shoulders!).
 */
function buildTorsoLathe(
  stations: Array<[number, number]>, // [y, radiusX] ordered from bottom (yMin) to top (yMax)
  mat: THREE.Material,
  radialSegs = 22,
  depthRatioZ = 0.68
): THREE.Mesh {
  const pts = stations.map(([y, r]) => new THREE.Vector2(r, y));
  const geo = new THREE.LatheGeometry(pts, radialSegs);
  geo.scale(1, 1, depthRatioZ);
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function smooth01(t: number): number {
  const c = clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * High-realism, ultra-lightweight batched 3D Industrial Maintenance Technician
 * featuring full-length V-tapered ANSI Class-2 safety vest, natural clothed human anatomy,
 * snug MSA V-Gard hard hat & dark-smoke 3M safety glasses, velocity-locked zero-skate
 * omnidirectional gait (forward, backward & lateral sidestep!), and closed-form 2-Bone Leg & Arm IK.
 */
export class MaintenanceWorkerRig {
  public readonly group = new THREE.Group();

  private readonly scaleRoot = new THREE.Group();
  private readonly hipPivot = new THREE.Group();
  private readonly lumbarPivot = new THREE.Group();
  private readonly thoraxPivot = new THREE.Group();
  private readonly neckPivot = new THREE.Group();
  private readonly headPivot = new THREE.Group();

  // Character faces +Z, up +Y -> Anatomical LEFT is +X (+1), RIGHT is -X (-1)
  private readonly legLPivot = new THREE.Group();
  private readonly kneeLPivot = new THREE.Group();
  private readonly footLPivot = new THREE.Group();

  private readonly legRPivot = new THREE.Group();
  private readonly kneeRPivot = new THREE.Group();
  private readonly footRPivot = new THREE.Group();

  private readonly clavicleLPivot = new THREE.Group();
  private readonly shoulderLPivot = new THREE.Group();
  private readonly elbowLPivot = new THREE.Group();
  private readonly wristLPivot = new THREE.Group();
  private readonly fingersLPivot = new THREE.Group();
  private readonly thumbLPivot = new THREE.Group();
  private readonly toolMountL = new THREE.Group();

  private readonly clavicleRPivot = new THREE.Group();
  private readonly shoulderRPivot = new THREE.Group();
  private readonly elbowRPivot = new THREE.Group();
  private readonly wristRPivot = new THREE.Group();
  private readonly fingersRPivot = new THREE.Group();
  private readonly thumbRPivot = new THREE.Group();
  private readonly toolMountR = new THREE.Group();

  private readonly toolsR: Record<Exclude<WorkerToolId, 'none'>, THREE.Group>;
  private readonly toolsL: Record<'clipboard' | 'rag' | 'sling', THREE.Group>;
  private activeToolR: WorkerToolId = 'none';
  private activeToolL: WorkerToolId = 'none';

  // Balanced adult human anthropometric proportions (~1.77 m)
  private readonly L_THIGH = 0.425;
  private readonly L_SHIN = 0.415;
  private readonly L_ANKLE_H = 0.080;
  private readonly L_ANKLE_H_SOLE = 0.0807; // exact bottom of midsole capsule in footP local space
  private readonly HIP_HALF_W = 0.094;

  private readonly L_UPPER_ARM = 0.272;
  private readonly L_FOREARM = 0.250;
  private readonly L_PALM_GRIP = 0.052;

  private readonly bodyScale: number;
  private readonly phaseSeed: number;

  // Smooth kinematic & velocity-locked locomotion state
  private smInitialized = false;
  private smX = 0;
  private smZ = 0;
  private smYaw = 0;
  private locoPhase = 0;
  private smVelFwd = 0;
  private smVelSide = 0;
  private smWalkAmp = 0;
  private smCrouch = 0;
  private smKneel = 0;
  private smLeanFwd = 0;
  private smLeanSide = 0;
  private smTwist = 0;
  private smTurnBank = 0;
  private smTurnLeadYaw = 0;
  private smHeadPitch = 0;
  private smHeadYaw = 0;
  private smHeadRoll = 0;
  private smGripL = 0.22;
  private smGripR = 0.22;
  private smWristL = 0;
  private smWristR = 0;
  private locoFwdSign = 1;
  private smArmL: [number, number, number] = [0.06, 0.14, -0.22];
  private smArmR: [number, number, number] = [0.06, -0.14, -0.22];
  private smIkBlendL = 0;
  private smIkBlendR = 0;
  private readonly smHandWorldL = new THREE.Vector3();
  private readonly smHandWorldR = new THREE.Vector3();
  private readonly smHandDirL = new THREE.Vector3(0, 0, 1);
  private readonly smHandDirR = new THREE.Vector3(0, 0, 1);
  private hasDirL = false;
  private hasDirR = false;

  // Pre-allocated zero-GC math scratchpad
  private readonly _v1 = new THREE.Vector3();
  private readonly _v2 = new THREE.Vector3();
  private readonly _v3 = new THREE.Vector3();
  private readonly _v4 = new THREE.Vector3();
  private readonly _v5 = new THREE.Vector3();
  private readonly _bX = new THREE.Vector3();
  private readonly _bY = new THREE.Vector3();
  private readonly _bZ = new THREE.Vector3();
  private readonly _m1 = new THREE.Matrix4();
  private readonly _m2 = new THREE.Matrix4();
  private readonly _mGroup = new THREE.Matrix4();
  private readonly _mThorax = new THREE.Matrix4();
  private readonly _mThoraxInv = new THREE.Matrix4();
  private readonly _mClav = new THREE.Matrix4();
  private readonly _mClavToThorax = new THREE.Matrix4();
  private readonly _mElbow = new THREE.Matrix4();
  private readonly _v6 = new THREE.Vector3();
  private readonly _clampedHandL = new THREE.Vector3();
  private readonly _clampedHandR = new THREE.Vector3();
  private readonly _q1 = new THREE.Quaternion();
  private readonly _q2 = new THREE.Quaternion();
  private readonly _q3 = new THREE.Quaternion();
  private readonly _e1 = new THREE.Euler();
  private readonly _ankleL = new THREE.Vector3();
  private readonly _ankleR = new THREE.Vector3();
  private readonly _kneePoleL = new THREE.Vector3();
  private readonly _kneePoleR = new THREE.Vector3();
  private readonly _poleWorldL = new THREE.Vector3();
  private readonly _poleWorldR = new THREE.Vector3();

  constructor(role: WorkerRole = 'lead') {
    const isPartner = role === 'partner';
    this.bodyScale = isPartner ? 0.985 : 1.012;
    this.phaseSeed = isPartner ? 2.15 : 0.0;
    this.locoPhase = isPartner ? 1.4 : 0.0;
    this.scaleRoot.scale.set(isPartner ? 0.98 : 1.02, this.bodyScale, isPartner ? 0.98 : 1.02);
    this.group.add(this.scaleRoot);

    const tex = createSharedWorkerTextures();

    const coverallMat = new THREE.MeshStandardMaterial({
      map: isPartner ? tex.coverallSlateMap : tex.coverallNavyMap,
      bumpMap: tex.fabricBump,
      bumpScale: 0.0022,
      roughness: 0.88,
      metalness: 0.02
    });
    const corduraPatchMat = new THREE.MeshStandardMaterial({
      color: isPartner ? 0x172230 : 0x121e30,
      roughness: 0.86,
      metalness: 0.04
    });
    const strapMat = new THREE.MeshStandardMaterial({ color: 0x141922, roughness: 0.82, metalness: 0.06 });

    const vestMat = new THREE.MeshStandardMaterial({
      map: isPartner ? tex.vestLimeMap : tex.vestOrangeMap,
      bumpMap: tex.fabricBump,
      bumpScale: 0.0016,
      roughness: 0.54,
      metalness: 0.05
    });
    const hiVisTapeMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.24,
      metalness: 0.42
    });

    const skinMat = new THREE.MeshStandardMaterial({
      color: isPartner ? 0xc99670 : 0xd3a37e,
      roughness: 0.58,
      metalness: 0.02
    });
    const hairMat = new THREE.MeshStandardMaterial({
      color: isPartner ? 0x1a1613 : 0x241e19,
      roughness: 0.86,
      metalness: 0.02
    });

    const gloveBackMat = new THREE.MeshStandardMaterial({
      color: 0x1e2631,
      roughness: 0.72,
      metalness: 0.06
    });
    const glovePalmMat = new THREE.MeshStandardMaterial({ color: 0x11161d, roughness: 0.86, metalness: 0.04 });
    const gloveAccentMat = new THREE.MeshStandardMaterial({
      color: isPartner ? 0xd97706 : 0x2563eb,
      roughness: 0.52,
      metalness: 0.08
    });

    const bootLeatherMat = new THREE.MeshStandardMaterial({
      map: tex.bootLeatherMap,
      color: isPartner ? 0x2b221b : 0x201b17,
      roughness: 0.54,
      metalness: 0.10
    });
    const weltMat = new THREE.MeshStandardMaterial({ color: 0x6e4d35, roughness: 0.76, metalness: 0.04 });
    const soleMat = new THREE.MeshStandardMaterial({ color: 0x161619, roughness: 0.92, metalness: 0.04 });
    const beltLeatherMat = new THREE.MeshStandardMaterial({ color: 0x221913, roughness: 0.46, metalness: 0.14 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0xdbe4ef, roughness: 0.20, metalness: 0.88 });
    const darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x2d3846, roughness: 0.36, metalness: 0.75 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xd09f34, roughness: 0.34, metalness: 0.80 });

    const helmetMat = new THREE.MeshStandardMaterial({
      color: isPartner ? 0xfacc15 : 0xf8fafc,
      roughness: 0.22,
      metalness: 0.08
    });
    const helmetStripeMat = new THREE.MeshStandardMaterial({
      color: isPartner ? 0x15803d : 0x1d4ed8,
      roughness: 0.30,
      metalness: 0.12
    });
    // Sleek dark-smoke 3M SecureFit industrial wrap-around safety glasses
    const safetyLensMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.09,
      metalness: 0.52,
      transparent: true,
      opacity: 0.78
    });
    const redMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.34, metalness: 0.18 });
    const yellowMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.36, metalness: 0.14 });
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x9c6639, roughness: 0.80 });
    const ragBlueMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.88 });

    // ── 1. Full Anatomical Pelvis Saddle & Millwright Leather Tool Belt ──
    const standHipY = this.L_THIGH + this.L_SHIN + this.L_ANKLE_H;
    this.hipPivot.position.set(0, standHipY, 0);
    this.scaleRoot.add(this.hipPivot);

    // Sculpted hip/glute block fills hip-to-thigh saddle cleanly (zero stick-leg thigh gap!)
    const pelvisSaddle = buildTorsoLathe(
      [
        [-0.075, 0.142],
        [-0.035, 0.164],
        [0.015, 0.168],
        [0.068, 0.162],
        [0.105, 0.156]
      ],
      coverallMat,
      20,
      0.72
    );
    this.hipPivot.add(pelvisSaddle);

    const beltRing = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.167, 0.044, 22), beltLeatherMat);
    beltRing.scale.set(1.0, 1.0, 0.725);
    beltRing.position.set(0, 0.068, 0);
    const buckleFrame = new THREE.Mesh(new THREE.BoxGeometry(0.050, 0.048, 0.014), brassMat);
    buckleFrame.position.set(0, 0.068, 0.122);
    const buckleInner = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.032, 0.016), beltLeatherMat);
    buckleInner.position.set(0, 0.068, 0.122);

    const pouchBody = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.118, 0.082), beltLeatherMat);
    pouchBody.position.set(-0.170, 0.022, 0.014);
    const plier1 = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.006, 0.068, 7), redMat);
    plier1.position.set(-0.172, 0.092, 0.026);
    plier1.rotation.x = 0.14;
    const plier2 = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.006, 0.068, 7), redMat);
    plier2.position.set(-0.172, 0.092, 0.002);
    plier2.rotation.x = -0.12;

    const tapeMeasure = new THREE.Mesh(new THREE.CylinderGeometry(0.031, 0.031, 0.032, 14), yellowMat);
    tapeMeasure.rotation.z = Math.PI / 2;
    tapeMeasure.position.set(0.170, 0.052, 0.024);
    const radioHip = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.086, 0.052), strapMat);
    radioHip.position.set(0.164, 0.050, -0.044);

    this.hipPivot.add(beltRing, buckleFrame, buckleInner, pouchBody, plier1, plier2, tapeMeasure, radioHip);
    bakeRigidMeshes(this.hipPivot);

    // ── 2. Natural Work-Trouser Legs, Double-Knee Panels & Rounded Laced Work Boots ──
    const buildLeg = (sideX: 1 | -1, legP: THREE.Group, kneeP: THREE.Group, footP: THREE.Group) => {
      legP.position.set(sideX * this.HIP_HALF_W, -0.006, 0);
      this.hipPivot.add(legP);

      const thighMesh = buildContouredLimb(
        [
          [0.0, 0.086],
          [0.25, 0.084],
          [0.58, 0.074],
          [0.86, 0.063],
          [1.0, 0.058]
        ],
        this.L_THIGH,
        coverallMat,
        14,
        1.06
      );
      const cargoPocket = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.118, 0.098), coverallMat);
      cargoPocket.position.set(sideX * 0.077, -this.L_THIGH * 0.48, 0.004);
      legP.add(thighMesh, cargoPocket);
      bakeRigidMeshes(legP);

      kneeP.position.set(0, -this.L_THIGH, 0);
      legP.add(kneeP);

      const shinMesh = buildContouredLimb(
        [
          [0.0, 0.057],
          [0.26, 0.061],
          [0.58, 0.054],
          [0.85, 0.048],
          [1.0, 0.046]
        ],
        this.L_SHIN,
        coverallMat,
        14,
        1.04
      );
      // Low-profile articulated CORDURA double-knee reinforcement patch (looks like real FR trousers!)
      const kneePatch = new THREE.Mesh(
        new THREE.CylinderGeometry(0.060, 0.057, 0.105, 12, 1, false, -0.78, 1.56),
        corduraPatchMat
      );
      kneePatch.position.set(0, -0.018, 0.004);
      kneeP.add(shinMesh, kneePatch);
      bakeRigidMeshes(kneeP);

      footP.position.set(0, -this.L_SHIN, 0);
      kneeP.add(footP);

      const paddedCollar = new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.011, 6, 14), strapMat);
      paddedCollar.rotation.x = Math.PI / 2;
      paddedCollar.position.set(0, 0.006, -0.004);

      const bootShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.047, 0.051, 0.062, 14), bootLeatherMat);
      bootShaft.position.set(0, -0.022, -0.004);
      bootShaft.castShadow = true;

      const heelCounter = new THREE.Mesh(new THREE.SphereGeometry(0.049, 12, 10), bootLeatherMat);
      heelCounter.scale.set(0.95, 0.84, 1.02);
      heelCounter.position.set(0, -0.044, -0.016);

      const instep = new THREE.Mesh(new THREE.CapsuleGeometry(0.043, 0.080, 5, 12), bootLeatherMat);
      instep.rotation.x = Math.PI / 2 + 0.16;
      instep.scale.set(1.05, 1.0, 0.78);
      instep.position.set(0, -0.044, 0.045);
      instep.castShadow = true;

      const steelToeDome = new THREE.Mesh(new THREE.SphereGeometry(0.045, 14, 10), bootLeatherMat);
      steelToeDome.scale.set(1.03, 0.72, 1.14);
      steelToeDome.position.set(0, -0.052, 0.104);

      for (let li = 0; li < 4; li++) {
        const lace = new THREE.Mesh(new THREE.BoxGeometry(0.040, 0.005, 0.006), strapMat);
        lace.position.set(0, -0.011 - li * 0.011, 0.043 + li * 0.013);
        lace.rotation.x = 0.55;
        footP.add(lace);
      }

      const welt = new THREE.Mesh(new THREE.CapsuleGeometry(0.049, 0.118, 5, 14), weltMat);
      welt.rotation.x = Math.PI / 2;
      welt.scale.set(1.02, 1.0, 0.15);
      welt.position.set(0, -this.L_ANKLE_H + 0.019, 0.044);

      const midsole = new THREE.Mesh(new THREE.CapsuleGeometry(0.051, 0.122, 5, 14), soleMat);
      midsole.rotation.x = Math.PI / 2;
      midsole.scale.set(1.03, 1.0, 0.23);
      midsole.position.set(0, -this.L_ANKLE_H + 0.011, 0.044);
      midsole.castShadow = true;

      footP.add(paddedCollar, bootShaft, heelCounter, instep, steelToeDome, welt, midsole);
      bakeRigidMeshes(footP);
    };

    buildLeg(1, this.legLPivot, this.kneeLPivot, this.footLPivot);
    buildLeg(-1, this.legRPivot, this.kneeRPivot, this.footRPivot);

    // ── 3. Two-Segment V-Tapered Athletic Spine & Full-Length ANSI Safety Vest ──
    this.lumbarPivot.position.set(0, 0.084, 0);
    this.hipPivot.add(this.lumbarPivot);

    const lumbarCore = buildTorsoLathe(
      [
        [-0.01, 0.158],
        [0.07, 0.154],
        [0.16, 0.160]
      ],
      coverallMat,
      18,
      0.70
    );
    this.lumbarPivot.add(lumbarCore);

    this.thoraxPivot.position.set(0, 0.145, 0);
    this.lumbarPivot.add(this.thoraxPivot);

    // Inner athletic V-tapered FR work shirt + collar
    const innerShirt = buildTorsoLathe(
      [
        [-0.06, 0.158],
        [0.04, 0.166],
        [0.15, 0.184],
        [0.24, 0.188],
        [0.30, 0.132],
        [0.325, 0.072]
      ],
      coverallMat,
      20,
      0.68
    );

    const shoulderBridge = new THREE.Mesh(new THREE.CapsuleGeometry(0.088, 0.245, 8, 16), coverallMat);
    shoulderBridge.rotation.z = Math.PI / 2;
    shoulderBridge.scale.set(1.0, 1.0, 0.92);
    shoulderBridge.position.set(0, 0.248, -0.004);
    shoulderBridge.castShadow = true;

    // Sculpted work-shirt collar ring framing neck
    const shirtCollar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.066, 0.082, 0.046, 16, 1, false, 0.25, Math.PI * 2 - 0.50),
      coverallMat
    );
    shirtCollar.scale.set(1.0, 1.0, 0.92);
    shirtCollar.position.set(0, 0.322, -0.002);

    // Full-Length Contoured ANSI Class-2 Safety Vest (extends from y = -0.122 right above belt up to shoulders y = +0.298!)
    const vestShell = buildTorsoLathe(
      [
        [-0.122, 0.165], // sits snugly above leather tool belt! (No cropped midriff!)
        [-0.02, 0.169],
        [0.08, 0.178],
        [0.18, 0.192], // athletic pectoral contour
        [0.25, 0.190],
        [0.298, 0.138]
      ],
      vestMat,
      24,
      0.70
    );

    const badgeHolder = new THREE.Mesh(
      new THREE.BoxGeometry(0.044, 0.060, 0.005),
      new THREE.MeshStandardMaterial({ map: tex.badgeMap, roughness: 0.32 })
    );
    badgeHolder.position.set(0.092, 0.188, 0.120);
    badgeHolder.rotation.set(-0.08, 0.45, 0);

    const shoulderMic = new THREE.Mesh(new THREE.BoxGeometry(0.030, 0.046, 0.020), strapMat);
    shoulderMic.position.set(-0.100, 0.232, 0.114);
    shoulderMic.rotation.set(-0.06, -0.45, 0.14);

    this.thoraxPivot.add(innerShirt, shoulderBridge, shirtCollar, vestShell, badgeHolder, shoulderMic);

    [-1, 1].forEach((sx) => {
      const shTapeTop = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.008, 0.094), hiVisTapeMat);
      shTapeTop.position.set(sx * 0.096, 0.300, -0.004);
      const vestPocket = new THREE.Mesh(new THREE.BoxGeometry(0.060, 0.076, 0.010), vestMat);
      vestPocket.position.set(sx * 0.086, -0.015, 0.105);
      vestPocket.rotation.y = sx * 0.48;
      this.thoraxPivot.add(shTapeTop, vestPocket);
    });
    bakeRigidMeshes(this.thoraxPivot);

    // ── 4. Sculpted Human Head, Sleek Dark-Smoke 3M Glasses, Matte Peltor Earmuffs & Snug MSA Helmet ──
    this.neckPivot.position.set(0, 0.312, 0.002);
    this.thoraxPivot.add(this.neckPivot);

    const neckMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.050, 0.060, 0.086, 14), skinMat);
    neckMesh.position.set(0, 0.032, -0.004);
    this.neckPivot.add(neckMesh);

    this.headPivot.position.set(0, 0.066, 0);
    this.neckPivot.add(this.headPivot);

    const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.095, 18, 16), skinMat);
    cranium.scale.set(0.90, 1.05, 0.98);
    cranium.position.set(0, 0.068, -0.002);
    cranium.castShadow = true;

    const jawChin = new THREE.Mesh(new THREE.CapsuleGeometry(0.050, 0.036, 6, 12), skinMat);
    jawChin.rotation.x = 0.36;
    jawChin.scale.set(1.02, 0.95, 0.97);
    jawChin.position.set(0, 0.021, 0.022);

    const chinTip = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 8), skinMat);
    chinTip.scale.set(1.06, 0.85, 1.0);
    chinTip.position.set(0, -0.003, 0.052);

    const noseBridge = new THREE.Mesh(new THREE.CapsuleGeometry(0.010, 0.026, 5, 8), skinMat);
    noseBridge.rotation.x = -0.28;
    noseBridge.position.set(0, 0.053, 0.088);
    const noseTip = new THREE.Mesh(new THREE.SphereGeometry(0.0115, 8, 8), skinMat);
    noseTip.position.set(0, 0.040, 0.097);

    const hairBack = new THREE.Mesh(
      new THREE.SphereGeometry(0.097, 14, 10, 0, Math.PI * 2, 0.28, 1.42),
      hairMat
    );
    hairBack.scale.set(0.915, 1.03, 0.99);
    hairBack.position.set(0, 0.070, -0.008);

    this.headPivot.add(cranium, jawChin, chinTip, noseBridge, noseTip, hairBack);

    if (!isPartner) {
      const beardJaw = new THREE.Mesh(
        new THREE.SphereGeometry(0.059, 14, 10, -Math.PI * 0.35, Math.PI * 1.7, Math.PI * 0.42, Math.PI * 0.55),
        hairMat
      );
      beardJaw.rotation.y = Math.PI * 0.5;
      beardJaw.scale.set(0.97, 0.90, 1.14);
      beardJaw.position.set(0, 0.029, 0.024);
      const mustache = new THREE.Mesh(new THREE.CapsuleGeometry(0.0055, 0.028, 4, 8), hairMat);
      mustache.rotation.z = Math.PI / 2;
      mustache.position.set(0, 0.026, 0.081);
      this.headPivot.add(beardJaw, mustache);
    }

    [-1, 1].forEach((sx) => {
      const ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.022, 4, 8), skinMat);
      ear.scale.set(0.55, 1.0, 0.85);
      ear.position.set(sx * 0.086, 0.054, -0.004);
      this.headPivot.add(ear);
    });

    // Sleek 3M SecureFit Dark-Smoke Wrap-Around Safety Glasses + Matte Frame
    const visorArc = new THREE.Mesh(
      new THREE.CylinderGeometry(0.091, 0.089, 0.029, 18, 1, false, -0.86, 1.72),
      safetyLensMat
    );
    visorArc.position.set(0, 0.062, 0.008);
    const visorBrow = new THREE.Mesh(
      new THREE.CylinderGeometry(0.093, 0.093, 0.005, 18, 1, false, -0.90, 1.80),
      strapMat
    );
    visorBrow.position.set(0, 0.077, 0.008);
    this.headPivot.add(visorArc, visorBrow);

    // Low-Profile Matte-Charcoal Peltor Ear Muffs with Slim Accent Trim (no bright oversized cylinders!)
    [-1, 1].forEach((sx) => {
      const wireArm = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.0025, 0.048, 6), darkMetalMat);
      wireArm.position.set(sx * 0.096, 0.078, -0.004);
      wireArm.rotation.z = sx * -0.12;
      const earShell = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 10), strapMat);
      earShell.scale.set(0.62, 1.12, 0.92);
      earShell.position.set(sx * 0.094, 0.054, -0.004);
      const earAccent = new THREE.Mesh(
        new THREE.CylinderGeometry(0.024, 0.024, 0.004, 12),
        isPartner ? redMat : yellowMat
      );
      earAccent.rotation.z = Math.PI / 2;
      earAccent.position.set(sx * 0.101, 0.054, -0.004);
      this.headPivot.add(wireArm, earShell, earAccent);
    });

    // Snug, Low-Profile MSA V-Gard Hard Hat seated naturally on brow (y = 0.081)
    const hatY = 0.081;
    const helmetShell = new THREE.Mesh(
      new THREE.SphereGeometry(0.107, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.53),
      helmetMat
    );
    helmetShell.scale.set(0.93, 0.96, 1.04);
    helmetShell.position.set(0, hatY, 0.002);
    helmetShell.rotation.x = -0.05;
    helmetShell.castShadow = true;

    // Curved MSA V-Gard crown rib hugging the exact dome profile (no flat tab sticking out at front/back)
    const ribShape = new THREE.Shape();
    const ribSteps = 14;
    const ribStart = Math.PI * 0.17;
    const ribEnd = Math.PI * 0.83;
    for (let i = 0; i <= ribSteps; i++) {
      const f = i / ribSteps;
      const a = ribStart + (ribEnd - ribStart) * f;
      const crownH = 0.0065 * Math.sin(f * Math.PI);
      const r = 0.1055 + crownH;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ribShape.moveTo(px, py);
      else ribShape.lineTo(px, py);
    }
    for (let i = ribSteps; i >= 0; i--) {
      const f = i / ribSteps;
      const a = ribStart + (ribEnd - ribStart) * f;
      ribShape.lineTo(Math.cos(a) * 0.097, Math.sin(a) * 0.097);
    }
    ribShape.closePath();
    const vRidgeGeo = new THREE.ExtrudeGeometry(ribShape, { depth: 0.020, bevelEnabled: false });
    vRidgeGeo.translate(0, 0, -0.010);
    vRidgeGeo.rotateY(Math.PI / 2);
    vRidgeGeo.scale(1, 0.96, 1.04);
    const vRidge = new THREE.Mesh(vRidgeGeo, helmetMat);
    vRidge.position.set(0, hatY, 0.002);
    vRidge.rotation.x = -0.05;

    const rainTrough = new THREE.Mesh(new THREE.TorusGeometry(0.107, 0.0055, 6, 22), helmetMat);
    rainTrough.rotation.x = Math.PI / 2 - 0.05;
    rainTrough.scale.set(0.94, 1.05, 1.0);
    rainTrough.position.set(0, hatY + 0.008, 0.002);

    const frontBrim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.107, 0.116, 0.008, 16, 1, false, -0.75, 1.50),
      helmetMat
    );
    frontBrim.scale.set(0.93, 1.0, 1.16);
    frontBrim.position.set(0, hatY + 0.004, 0.025);
    frontBrim.rotation.x = 0.10;

    const sideStripe = new THREE.Mesh(new THREE.CylinderGeometry(0.108, 0.109, 0.012, 20, 1, true), helmetStripeMat);
    sideStripe.scale.set(0.935, 1.0, 1.045);
    sideStripe.position.set(0, hatY + 0.022, 0.002);
    sideStripe.rotation.x = -0.05;

    const lampBand = new THREE.Mesh(new THREE.CylinderGeometry(0.109, 0.109, 0.014, 20, 1, true), strapMat);
    lampBand.scale.set(0.938, 1.0, 1.048);
    lampBand.position.set(0, hatY + 0.038, 0.002);
    lampBand.rotation.x = -0.05;
    const lampBody = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.024, 0.022), strapMat);
    lampBody.position.set(0, hatY + 0.042, 0.114);
    const lampLens = new THREE.Mesh(
      new THREE.CylinderGeometry(0.009, 0.009, 0.007, 10),
      new THREE.MeshStandardMaterial({ color: 0xe0f2fe, emissive: 0xbae6fd, emissiveIntensity: 0.9 })
    );
    lampLens.rotation.x = Math.PI / 2;
    lampLens.position.set(0, hatY + 0.042, 0.125);

    this.headPivot.add(helmetShell, vRidge, rainTrough, frontBrim, sideStripe, lampBand, lampBody, lampLens);
    bakeRigidMeshes(this.headPivot);

    // ── 5. Clavicles, Clean Work-Shirt Sleeves (No Bicep Robot Bands!) & Batched 5-Finger Gloves ──
    const buildArm = (
      sideX: 1 | -1,
      clavP: THREE.Group,
      shP: THREE.Group,
      elP: THREE.Group,
      wrP: THREE.Group,
      finP: THREE.Group,
      thmP: THREE.Group,
      mount: THREE.Group
    ) => {
      clavP.position.set(sideX * 0.054, 0.248, 0.0);
      this.thoraxPivot.add(clavP);

      shP.position.set(sideX * 0.122, 0.004, -0.004);
      clavP.add(shP);

      const deltoidCap = new THREE.Mesh(new THREE.SphereGeometry(0.057, 12, 10), coverallMat);
      deltoidCap.scale.set(1.02, 1.02, 0.98);
      deltoidCap.position.set(-sideX * 0.008, 0.002, 0);

      const upperArm = buildContouredLimb(
        [
          [0.0, 0.056],
          [0.24, 0.053],
          [0.56, 0.048],
          [0.86, 0.044],
          [1.0, 0.043]
        ],
        this.L_UPPER_ARM,
        coverallMat,
        14,
        1.03
      );
      shP.add(deltoidCap, upperArm);
      bakeRigidMeshes(shP);

      elP.position.set(0, -this.L_UPPER_ARM, 0);
      shP.add(elP);

      const forearm = buildContouredLimb(
        [
          [0.0, 0.043],
          [0.26, 0.045],
          [0.65, 0.038],
          [0.90, 0.035],
          [1.0, 0.034]
        ],
        this.L_FOREARM,
        coverallMat,
        12
      );
      const sleeveCuff = new THREE.Mesh(new THREE.CylinderGeometry(0.037, 0.036, 0.026, 12), corduraPatchMat);
      sleeveCuff.position.set(0, -this.L_FOREARM + 0.018, 0);
      const velcroStrap = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.035, 0.010, 12), gloveAccentMat);
      velcroStrap.position.set(0, -this.L_FOREARM + 0.005, 0);
      elP.add(forearm, sleeveCuff, velcroStrap);
      bakeRigidMeshes(elP);

      wrP.position.set(0, -this.L_FOREARM, 0);
      elP.add(wrP);

      const palmBack = new THREE.Mesh(new THREE.BoxGeometry(0.066, 0.070, 0.023), gloveBackMat);
      palmBack.position.set(0, -0.035, -0.002);
      const palmPad = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.064, 0.013), glovePalmMat);
      palmPad.position.set(0, -0.035, 0.011);
      for (let ki = -1.5; ki <= 1.5; ki += 1) {
        const tpr = new THREE.Mesh(new THREE.BoxGeometry(0.0075, 0.040, 0.005), gloveAccentMat);
        tpr.position.set(ki * 0.0145, -0.040, -0.014);
        wrP.add(tpr);
      }
      wrP.add(palmBack, palmPad);

      finP.position.set(0, -0.068, 0.004);
      wrP.add(finP);

      const fOffsets = [-0.022, -0.0075, 0.0075, 0.022];
      const fLengths = [0.041, 0.045, 0.042, 0.034];
      fOffsets.forEach((fx, fi) => {
        const fl = fLengths[fi];
        const prox = new THREE.Mesh(new THREE.CapsuleGeometry(0.0065, fl * 0.45, 3, 6), gloveBackMat);
        prox.position.set(fx, -fl * 0.28, 0.003);
        const dist = new THREE.Mesh(new THREE.CapsuleGeometry(0.0058, fl * 0.38, 3, 6), glovePalmMat);
        dist.position.set(fx, -fl * 0.72, 0.013);
        dist.rotation.x = -0.45;
        finP.add(prox, dist);
      });
      bakeRigidMeshes(finP, false, false);

      thmP.position.set(sideX * 0.033, -0.027, 0.010);
      wrP.add(thmP);
      const thumbProx = new THREE.Mesh(new THREE.CapsuleGeometry(0.0080, 0.023, 3, 6), gloveBackMat);
      thumbProx.position.set(sideX * 0.005, -0.015, 0.013);
      thumbProx.rotation.z = sideX * 0.26;
      thumbProx.rotation.x = -0.38;
      const thumbTip = new THREE.Mesh(new THREE.CapsuleGeometry(0.0070, 0.017, 3, 6), glovePalmMat);
      thumbTip.position.set(sideX * 0.004, -0.032, 0.026);
      thumbTip.rotation.z = -sideX * 0.22;
      thumbTip.rotation.x = -0.62;
      thmP.add(thumbProx, thumbTip);
      bakeRigidMeshes(thmP, false, false);

      mount.position.set(0, -this.L_PALM_GRIP, 0.018);
      wrP.add(mount);
      bakeRigidMeshes(wrP, false, false);
    };

    buildArm(
      1,
      this.clavicleLPivot,
      this.shoulderLPivot,
      this.elbowLPivot,
      this.wristLPivot,
      this.fingersLPivot,
      this.thumbLPivot,
      this.toolMountL
    );
    buildArm(
      -1,
      this.clavicleRPivot,
      this.shoulderRPivot,
      this.elbowRPivot,
      this.wristRPivot,
      this.fingersRPivot,
      this.thumbRPivot,
      this.toolMountR
    );

    // ── 6. Batched High-Detail Millwright Tools ──
    // All grips originate near z = -0.010 (zero protrusion back through the knuckles) and align along +Z
    const lotoGrp = new THREE.Group();
    const lockBody = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.060, 0.024), redMat);
    lockBody.position.set(0, -0.01, 0.038);
    const shackle = new THREE.Mesh(new THREE.TorusGeometry(0.016, 0.0042, 6, 14, Math.PI), steelMat);
    shackle.position.set(0, 0.020, 0.038);
    const tagZip = new THREE.Mesh(new THREE.CylinderGeometry(0.0022, 0.0022, 0.036, 6), strapMat);
    tagZip.rotation.x = 0.25;
    tagZip.position.set(0.004, -0.018, 0.050);
    const tagMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.048, 0.078, 0.003),
      new THREE.MeshStandardMaterial({ map: tex.lotoTagMap, roughness: 0.6 })
    );
    tagMesh.position.set(0.006, -0.060, 0.054);
    tagMesh.rotation.z = 0.06;
    lotoGrp.add(lockBody, shackle, tagZip, tagMesh);

    const wrenchGrp = new THREE.Group();
    const pommel = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.015, 0.014, 12), darkMetalMat);
    pommel.rotation.x = Math.PI / 2;
    pommel.position.set(0, 0, -0.012);
    const knurledGrip = new THREE.Mesh(new THREE.CylinderGeometry(0.0145, 0.014, 0.095, 12), redMat);
    knurledGrip.rotation.x = Math.PI / 2;
    knurledGrip.position.set(0, 0, 0.040);
    const gripCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.0155, 0.015, 0.014, 12), darkMetalMat);
    gripCollar.rotation.x = Math.PI / 2;
    gripCollar.position.set(0, 0, 0.092);
    const beamShaft = new THREE.Mesh(new THREE.BoxGeometry(0.017, 0.011, 0.220), steelMat);
    beamShaft.position.set(0, 0, 0.205);
    const pearHead = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.024, 0.022, 16), steelMat);
    pearHead.position.set(0, 0, 0.32);
    const revSwitch = new THREE.Mesh(new THREE.BoxGeometry(0.010, 0.006, 0.018), darkMetalMat);
    revSwitch.position.set(0, 0.014, 0.312);
    const impactSocket = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.021, 0.052, 14), darkMetalMat);
    impactSocket.position.set(0, -0.032, 0.32);
    const socketRim = new THREE.Mesh(new THREE.CylinderGeometry(0.0225, 0.0225, 0.008, 14), steelMat);
    socketRim.position.set(0, -0.010, 0.32);
    wrenchGrp.add(pommel, knurledGrip, gripCollar, beamShaft, pearHead, revSwitch, impactSocket, socketRim);
    bakeRigidMeshes(wrenchGrp, false, false);

    const brushGrp = new THREE.Group();
    const bHandle = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.016, 0.215), woodMat);
    bHandle.position.set(0, 0, 0.112);
    const bFerrule = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.010, 0.102), darkMetalMat);
    bFerrule.position.set(0, -0.008, 0.174);
    const bristles = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.024, 0.094), brassMat);
    bristles.position.set(0, -0.021, 0.174);
    brushGrp.add(bHandle, bFerrule, bristles);
    bakeRigidMeshes(brushGrp, false, false);

    const slingGrp = new THREE.Group();
    const slingWeb = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.014, 0.024), yellowMat);
    slingWeb.position.set(0, 0, 0.004);
    const slingEye = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.007, 6, 14), yellowMat);
    slingEye.position.set(0, 0, 0.028);
    slingGrp.add(slingWeb, slingEye);
    bakeRigidMeshes(slingGrp, false, false);

    const makeClipboard = (): THREE.Group => {
      const g = new THREE.Group();
      // Seated snugly over the palm center (zero floating/waiter-tray protrusion);
      // rotated 180 deg in Z so the clip is away from the chest and text reads right-side-up to the worker.
      const tiltGrp = new THREE.Group();
      tiltGrp.position.set(0.0, -0.022, 0.022);
      tiltGrp.rotation.x = -0.18;
      const contentGrp = new THREE.Group();
      contentGrp.rotation.z = Math.PI;
      const board = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.23, 0.008), woodMat);
      const sheet = new THREE.Mesh(
        new THREE.BoxGeometry(0.164, 0.204, 0.003),
        new THREE.MeshStandardMaterial({ map: tex.clipboardMap, roughness: 0.85 })
      );
      sheet.position.set(0, -0.004, 0.0065);
      const clipMetal = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.020, 0.010), steelMat);
      clipMetal.position.set(0, 0.105, 0.0115);
      const clipBail = new THREE.Mesh(new THREE.TorusGeometry(0.013, 0.0022, 6, 10, Math.PI), darkMetalMat);
      clipBail.position.set(0, 0.115, 0.0115);
      contentGrp.add(board, sheet, clipMetal, clipBail);
      tiltGrp.add(contentGrp);
      g.add(tiltGrp);
      return g;
    };

    const penGrp = new THREE.Group();
    const penBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.005, 0.120, 8), strapMat);
    penBarrel.rotation.x = Math.PI / 2;
    penBarrel.position.set(0, 0, 0.052);
    const penClip = new THREE.Mesh(new THREE.BoxGeometry(0.003, 0.004, 0.032), steelMat);
    penClip.position.set(0, 0.006, 0.022);
    const penTip = new THREE.Mesh(new THREE.ConeGeometry(0.005, 0.018, 8), redMat);
    penTip.rotation.x = Math.PI / 2;
    penTip.position.set(0, 0, 0.120);
    penGrp.add(penBarrel, penClip, penTip);
    bakeRigidMeshes(penGrp, false, false);

    const makeRag = (): THREE.Group => {
      const g = new THREE.Group();
      const fold1 = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.018, 0.105), ragBlueMat);
      fold1.position.set(0, -0.012, 0.028);
      fold1.rotation.set(0.08, 0, 0.12);
      const fold2 = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.016, 0.085), ragBlueMat);
      fold2.position.set(0.008, -0.024, 0.036);
      fold2.rotation.set(-0.14, 0.16, -0.08);
      g.add(fold1, fold2);
      bakeRigidMeshes(g, false, false);
      return g;
    };

    const knifeGrp = new THREE.Group();
    const kGrip = new THREE.Mesh(new THREE.BoxGeometry(0.021, 0.022, 0.118), yellowMat);
    kGrip.position.set(0, 0, 0.048);
    const kSlider = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.007, 0.022), redMat);
    kSlider.position.set(0, 0.013, 0.088);
    const kBolster = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.023, 0.018), darkMetalMat);
    kBolster.position.set(0, 0, 0.114);
    const kBlade = new THREE.Mesh(new THREE.BoxGeometry(0.0035, 0.019, 0.048), steelMat);
    kBlade.position.set(0, -0.002, 0.144);
    knifeGrp.add(kGrip, kSlider, kBolster, kBlade);
    bakeRigidMeshes(knifeGrp, false, false);

    const rollerGrp = new THREE.Group();
    const rGrip = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.012, 0.104, 10), woodMat);
    rGrip.rotation.x = Math.PI / 2;
    rGrip.position.set(0, 0, 0.044);
    const rStem = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.040, 8), darkMetalMat);
    rStem.rotation.x = Math.PI / 2;
    rStem.position.set(0, 0, 0.114);
    const rCross = new THREE.Mesh(new THREE.BoxGeometry(0.064, 0.010, 0.010), darkMetalMat);
    rCross.position.set(0, 0, 0.132);
    const rForkL = new THREE.Mesh(new THREE.BoxGeometry(0.007, 0.010, 0.040), darkMetalMat);
    rForkL.position.set(0.0285, 0, 0.151);
    const rForkR = new THREE.Mesh(new THREE.BoxGeometry(0.007, 0.010, 0.040), darkMetalMat);
    rForkR.position.set(-0.0285, 0, 0.151);
    const rAxle = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.066, 8), steelMat);
    rAxle.rotation.z = Math.PI / 2;
    rAxle.position.set(0, 0, 0.168);
    const rWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.046, 14), brassMat);
    rWheel.rotation.z = Math.PI / 2;
    rWheel.position.set(0, 0, 0.168);
    rollerGrp.add(rGrip, rStem, rCross, rForkL, rForkR, rAxle, rWheel);
    bakeRigidMeshes(rollerGrp, false, false);

    this.toolsR = {
      loto: lotoGrp,
      wrench: wrenchGrp,
      brush: brushGrp,
      sling: slingGrp,
      clipboard: makeClipboard(),
      pen: penGrp,
      rag: makeRag(),
      knife: knifeGrp,
      roller: rollerGrp
    };
    Object.values(this.toolsR).forEach((g) => {
      g.visible = false;
      this.toolMountR.add(g);
    });

    this.toolsL = {
      clipboard: makeClipboard(),
      rag: makeRag(),
      sling: slingGrp.clone()
    };
    Object.values(this.toolsL).forEach((g) => {
      g.visible = false;
      this.toolMountL.add(g);
    });
  }

  public setTools(toolL: WorkerToolId, toolR: WorkerToolId): void {
    if (this.activeToolR !== toolR) {
      this.activeToolR = toolR;
      (Object.keys(this.toolsR) as Array<Exclude<WorkerToolId, 'none'>>).forEach((k) => {
        this.toolsR[k].visible = k === toolR;
      });
    }
    if (this.activeToolL !== toolL) {
      this.activeToolL = toolL;
      (Object.keys(this.toolsL) as Array<keyof typeof this.toolsL>).forEach((k) => {
        this.toolsL[k].visible = k === toolL;
      });
    }
  }

  public setTool(tool: WorkerToolId): void {
    if (tool === 'clipboard') {
      this.setTools('clipboard', 'pen');
    } else {
      this.setTools('none', tool);
    }
  }

  public resetSmoothing(): void {
    this.smInitialized = false;
  }

  private solveLegIK(
    legP: THREE.Group,
    kneeP: THREE.Group,
    footP: THREE.Group,
    ankleInGroup: THREE.Vector3,
    poleInGroup: THREE.Vector3,
    footPitch: number,
    footYawOffset: number
  ): void {
    this._m1.copy(this.hipPivot.matrix).invert();
    const tgtHip = this._v1.copy(ankleInGroup).applyMatrix4(this._m1);
    const poleHip = this._v2.copy(poleInGroup).applyMatrix4(this._m1);

    const vec = this._v3.copy(tgtHip).sub(legP.position);
    const L1 = this.L_THIGH;
    const L2 = this.L_SHIN;
    const rawD = vec.length();
    const d = clamp(rawD, 0.14, L1 + L2 - 0.0025);

    const dir = vec.multiplyScalar(1 / Math.max(1e-5, rawD));
    const pole = poleHip.sub(legP.position);
    const proj = dir.dot(pole);
    const kneeOut = this._v4.copy(pole).addScaledVector(dir, -proj);
    if (kneeOut.lengthSq() < 1e-6) kneeOut.set(0, 0, 1);
    kneeOut.normalize();

    const cosAlpha = clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1);
    const alpha = Math.acos(cosAlpha);
    const cosBeta = clamp((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2), -1, 1);
    const theta = Math.PI - Math.acos(cosBeta);

    const uThigh = this._v5
      .copy(dir)
      .multiplyScalar(Math.cos(alpha))
      .addScaledVector(kneeOut, Math.sin(alpha))
      .normalize();

    this._bY.copy(uThigh).negate();
    this._bX.crossVectors(kneeOut, dir);
    if (this._bX.lengthSq() < 1e-6) this._bX.set(1, 0, 0);
    this._bX.normalize();
    this._bZ.crossVectors(this._bX, this._bY).normalize();
    this._bX.crossVectors(this._bY, this._bZ).normalize();

    this._m2.makeBasis(this._bX, this._bY, this._bZ);
    legP.quaternion.setFromRotationMatrix(this._m2);
    kneeP.rotation.set(theta, 0, 0);

    kneeP.updateMatrix();
    this._q1.copy(this.hipPivot.quaternion).multiply(legP.quaternion).multiply(kneeP.quaternion);
    this._q1.invert();
    this._e1.set(footPitch, footYawOffset, 0, 'YXZ');
    this._q2.setFromEuler(this._e1);
    footP.quaternion.copy(this._q1).multiply(this._q2);
  }

  /**
   * Pushes an arm point (in thorax local space) outside the vest/ribcage clearance envelope
   * so wrists, elbows, and forearms never clip into the torso during cross-body reaches.
   */
  private pushOutOfTorso(pt: THREE.Vector3, sideX: 1 | -1, biasFwd = true): boolean {
    if (pt.y < -0.38 || pt.y > 0.28) return false;
    let moved = false;
    // Prevent arms from folding unnaturally far behind the scapula during stale/cross reaches
    if (pt.z < -0.16 && Math.abs(pt.x) < 0.34) {
      pt.z = -0.16;
      moved = true;
    }
    const rx = 0.238;
    const rz = 0.184;
    const nx = pt.x / rx;
    const nz = pt.z / rz;
    const d2 = nx * nx + nz * nz;
    if (d2 >= 1.0) return moved;

    if (biasFwd && pt.z >= -0.02) {
      // Cross-body / front chest reach: smoothly place hand cleanly in front of vest/clipboard
      const minFrontZ = rz * Math.sqrt(Math.max(0, 1 - nx * nx));
      pt.z = Math.max(pt.z, minFrontZ + 0.012);
    } else if (d2 < 1e-4) {
      pt.x = sideX * (rx + 0.012);
    } else {
      const inv = 1.02 / Math.sqrt(d2);
      pt.x *= inv;
      pt.z *= inv;
    }
    return true;
  }

  private solveArmIK(
    sideX: 1 | -1,
    clavMatInRoot: THREE.Matrix4,
    shP: THREE.Group,
    elP: THREE.Group,
    wrP: THREE.Group,
    targetInRoot: THREE.Vector3,
    poleInRoot: THREE.Vector3,
    hasWorldDir: boolean,
    dirInRoot: THREE.Vector3,
    wristSpin: number,
    fkAngles: [number, number, number],
    ikBlendRaw: number
  ): void {
    const ikBlend = smooth01(ikBlendRaw);
    // Keep resting/mid-swing FK arms slightly abducted clear of the vest & waist tool pouches
    const safeFkRz =
      fkAngles[0] > -0.45 && fkAngles[0] < 0.45
        ? sideX === 1
          ? Math.max(fkAngles[1], 0.11)
          : Math.min(fkAngles[1], -0.11)
        : fkAngles[1];
    this._e1.set(fkAngles[0], 0, safeFkRz, 'XYZ');
    this._q3.setFromEuler(this._e1);
    const fkElbow = fkAngles[2];

    if (ikBlend <= 0.001) {
      shP.quaternion.copy(this._q3);
      elP.rotation.set(fkElbow, 0, 0);
      wrP.rotation.set(0, wristSpin, 0);
      return;
    }

    this._m1.copy(clavMatInRoot).invert();
    const tgtClav = this._v1.copy(targetInRoot).applyMatrix4(this._m1);
    const poleClav = this._v2.copy(poleInRoot).applyMatrix4(this._m1);

    const vec = this._v3.copy(tgtClav).sub(shP.position);
    const L1 = this.L_UPPER_ARM;
    const L2 = this.L_FOREARM + this.L_PALM_GRIP;
    const rawD = vec.length();
    const d = clamp(rawD, 0.11, L1 + L2 - 0.003);

    const dir = vec.multiplyScalar(1 / Math.max(1e-5, rawD));
    const pole = poleClav.sub(shP.position);
    const proj = dir.dot(pole);
    const elbowOut = this._v4.copy(pole).addScaledVector(dir, -proj);
    if (elbowOut.lengthSq() < 1e-6) elbowOut.set(sideX * 0.6, 0, -0.8);
    elbowOut.normalize();

    const cosAlpha = clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1);
    const alpha = Math.acos(cosAlpha);
    const cosBeta = clamp((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2), -1, 1);
    const theta = Math.PI - Math.acos(cosBeta);

    // Relax elbow pole outward/forward if the elbow, upper arm, or forearm would clip inside the torso/vest
    this._mClavToThorax.copy(this._mThoraxInv).multiply(clavMatInRoot);
    const uArm = this._v5;
    const checkPt = this._v6;
    const rx = 0.236;
    const rz = 0.180;
    for (let iter = 0; iter < 4; iter++) {
      uArm
        .copy(dir)
        .multiplyScalar(Math.cos(alpha))
        .addScaledVector(elbowOut, Math.sin(alpha))
        .normalize();

      // Check elbow position in thorax space
      checkPt.copy(shP.position).addScaledVector(uArm, L1).applyMatrix4(this._mClavToThorax);
      let hit =
        checkPt.y >= -0.36 &&
        checkPt.y <= 0.26 &&
        (checkPt.x * checkPt.x) / (rx * rx) + (checkPt.z * checkPt.z) / (rz * rz) < 1.0;

      // Check mid-forearm if elbow was clear
      if (!hit) {
        const elX = shP.position.x + uArm.x * L1;
        const elY = shP.position.y + uArm.y * L1;
        const elZ = shP.position.z + uArm.z * L1;
        checkPt
          .set((elX + tgtClav.x) * 0.5, (elY + tgtClav.y) * 0.5, (elZ + tgtClav.z) * 0.5)
          .applyMatrix4(this._mClavToThorax);
        hit =
          checkPt.y >= -0.36 &&
          checkPt.y <= 0.24 &&
          (checkPt.x * checkPt.x) / (rx * rx) + (checkPt.z * checkPt.z) / (rz * rz) < 1.0;
      }

      // Check mid-upper arm (lower half below deltoid cap) if still clear
      if (!hit) {
        checkPt.copy(shP.position).addScaledVector(uArm, L1 * 0.60).applyMatrix4(this._mClavToThorax);
        hit =
          checkPt.y >= -0.36 &&
          checkPt.y <= 0.19 &&
          (checkPt.x * checkPt.x) / (rx * rx) + (checkPt.z * checkPt.z) / (rz * rz) < 1.0;
      }

      if (!hit) break;

      // Nudge elbowOut laterally outward & slightly forward perpendicular to dir
      const outBiasX = sideX * 0.88;
      const outBiasY = -0.14;
      const outBiasZ = 0.44;
      const outDot = dir.x * outBiasX + dir.y * outBiasY + dir.z * outBiasZ;
      elbowOut.x = elbowOut.x * 0.55 + (outBiasX - dir.x * outDot) * 0.75;
      elbowOut.y = elbowOut.y * 0.55 + (outBiasY - dir.y * outDot) * 0.75;
      elbowOut.z = elbowOut.z * 0.55 + (outBiasZ - dir.z * outDot) * 0.75;
      if (elbowOut.lengthSq() < 1e-6) elbowOut.set(sideX, 0, 0);
      elbowOut.normalize();
    }

    uArm
      .copy(dir)
      .multiplyScalar(Math.cos(alpha))
      .addScaledVector(elbowOut, Math.sin(alpha))
      .normalize();

    this._bY.copy(uArm).negate();
    this._bX.crossVectors(dir, elbowOut);
    if (this._bX.lengthSq() < 1e-6) this._bX.set(1, 0, 0);
    this._bX.normalize();
    this._bZ.crossVectors(this._bX, this._bY).normalize();
    this._bX.crossVectors(this._bY, this._bZ).normalize();

    this._m2.makeBasis(this._bX, this._bY, this._bZ);
    this._q1.setFromRotationMatrix(this._m2);

    if (ikBlend < 0.999) {
      shP.quaternion.copy(this._q3).slerp(this._q1, ikBlend);
      elP.rotation.set(fkElbow + (-theta - fkElbow) * ikBlend, 0, 0);
    } else {
      shP.quaternion.copy(this._q1);
      elP.rotation.set(-theta, 0, 0);
    }

    if (hasWorldDir && ikBlend > 0.25) {
      shP.updateMatrix();
      elP.updateMatrix();
      this._mElbow.copy(clavMatInRoot).multiply(shP.matrix).multiply(elP.matrix);
      this._m2.extractRotation(this._mElbow);
      this._q2.setFromRotationMatrix(this._m2).invert();

      // Smoothly blend fallback up-vector so vertical tool vectors never snap 90 degrees
      const zAxis = this._bZ.copy(dirInRoot).normalize();
      const absY = Math.abs(zAxis.y);
      const blendZ = smooth01((absY - 0.72) / 0.24);
      this._v4.set(0, 1 - blendZ, zAxis.y >= 0 ? -blendZ : blendZ).normalize();
      const xAxis = this._bX.crossVectors(this._v4, zAxis).normalize();
      const yAxis = this._bY.crossVectors(zAxis, xAxis).normalize();
      this._m2.makeBasis(xAxis, yAxis, zAxis);
      this._q1.setFromRotationMatrix(this._m2);
      this._q1.premultiply(this._q2);

      // Clamp impossible >85 deg wrist hyper-twist while keeping tool-on-bolt grips exact
      this._e1.set(0, wristSpin, 0, 'XYZ');
      this._q3.setFromEuler(this._e1);
      const relAng = this._q3.angleTo(this._q1);
      if (relAng > 1.48) {
        this._q1.copy(this._q3).slerp(this._q1, 1.48 / relAng);
      }
      wrP.quaternion.copy(this._q3).slerp(this._q1, ikBlend);
    } else {
      wrP.rotation.set(0, wristSpin, 0);
    }
  }

  /**
   * Omnidirectional velocity-locked 60/40 human gait foot trajectory in character group space.
   * Negative pitch lifts toe (heel strike), positive pitch lifts heel (toe-off).
   */
  private evalFootGait(
    phase: number,
    walkAmp: number,
    fwdRatio: number,
    sideRatio: number,
    sideX: 1 | -1
  ): { x: number; z: number; yLift: number; pitch: number } {
    if (walkAmp <= 0.001) return { x: 0, z: 0, yLift: 0, pitch: 0 };
    const u = ((phase / (Math.PI * 2)) % 1 + 1) % 1;
    const strideHalf = 0.255 * walkAmp;
    const stanceEnd = 0.58;

    let sOffset: number;
    let yLift = 0;
    let pitch = 0;

    if (u < stanceEnd) {
      const s = u / stanceEnd;
      sOffset = strideHalf * (1 - 2 * s);
      if (s < 0.16) {
        // Heel strike: heel touches ground first (negative X rotation lifts toe)
        pitch = -(1 - s / 0.16) * 0.22 * walkAmp * fwdRatio;
      } else if (s > 0.72) {
        // Toe-off push: heel lifts off ground (positive X rotation lifts heel)
        const p = (s - 0.72) / 0.28;
        pitch = p * p * 0.30 * walkAmp * fwdRatio;
      }
    } else {
      const sw = (u - stanceEnd) / (1 - stanceEnd);
      const ease = sw * sw * (3 - 2 * sw);
      sOffset = -strideHalf + 2 * strideHalf * ease;
      const arc = Math.sin(sw * Math.PI);
      yLift = Math.pow(arc, 0.85) * 0.070 * walkAmp;
      pitch = (0.30 * (1 - ease) - 0.22 * ease) * walkAmp * fwdRatio;
    }

    // Clamp lateral sidestep excursion so left and right boots never cross through each other
    const rawLat = sOffset * sideRatio * 0.62;
    const safeLat =
      sideX === 1
        ? clamp(rawLat, -0.025, 0.16)
        : clamp(rawLat, -0.16, 0.025);

    return {
      x: safeLat,
      z: sOffset * fwdRatio,
      yLift,
      pitch
    };
  }

  public applyPose(p: WorkerPoseParams, dt = 0.016): void {
    const clampedDt = clamp(dt, 0.004, 0.05);
    // Snap cleanly on large single-frame jumps (e.g. step switch or scrub) so workers never slide through conveyors
    const jumpDist = Math.hypot(p.x - this.smX, p.z - this.smZ);
    const shouldSnap = !this.smInitialized || jumpDist > 0.95;

    const kPos = shouldSnap ? 1 : 1 - Math.exp(-12.5 * clampedDt);
    const kBody = shouldSnap ? 1 : 1 - Math.exp(-9.5 * clampedDt);
    const kHead = shouldSnap ? 1 : 1 - Math.exp(-8.5 * clampedDt);
    const kHand = shouldSnap ? 1 : 1 - Math.exp(-14.5 * clampedDt);

    let tgtToolL: WorkerToolId = p.toolL ?? 'none';
    let tgtToolR: WorkerToolId = p.toolR ?? p.tool ?? 'none';
    if (!p.toolL && !p.toolR && p.tool === 'clipboard') {
      tgtToolL = 'clipboard';
      tgtToolR = 'pen';
    }
    this.setTools(tgtToolL, tgtToolR);

    let stepDx = 0;
    let stepDz = 0;
    if (shouldSnap) {
      this.smX = p.x;
      this.smZ = p.z;
      this.smYaw = p.yaw;
      this.smVelFwd = 0;
      this.smVelSide = 0;
      this.smTurnBank = 0;
      this.smTurnLeadYaw = 0;
      this.locoFwdSign = 1;
    } else {
      const prevX = this.smX;
      const prevZ = this.smZ;
      this.smX += (p.x - this.smX) * kPos;
      this.smZ += (p.z - this.smZ) * kPos;
      stepDx = this.smX - prevX;
      stepDz = this.smZ - prevZ;

      let dYaw = p.yaw - this.smYaw;
      while (dYaw > Math.PI) dYaw -= Math.PI * 2;
      while (dYaw < -Math.PI) dYaw += Math.PI * 2;
      const turnVel = dYaw / clampedDt;
      this.smTurnBank += (clamp(-turnVel * 0.025, -0.075, 0.075) - this.smTurnBank) * kBody;
      this.smTurnLeadYaw += (clamp(turnVel * 0.085, -0.26, 0.26) - this.smTurnLeadYaw) * kHead;
      this.smYaw += dYaw * kPos;
    }

    // Project actual floor displacement into character forward (+Z) and left (+X) axes
    const sinY = Math.sin(this.smYaw);
    const cosY = Math.cos(this.smYaw);
    const dsFwd = stepDx * sinY + stepDz * cosY;
    const dsSide = stepDx * cosY - stepDz * sinY;
    const dsTotal = Math.hypot(dsFwd, dsSide);

    // Variable-speed ground-locked stride phase: scale factor by 1/walkAmp so slow walks never skate!
    if (dsTotal > 1e-5 && !shouldSnap) {
      if (dsFwd < -Math.abs(dsSide) * 0.5 && dsFwd < -0.0008) {
        this.locoFwdSign = -1;
      } else if (dsFwd > 0.0008 || Math.abs(dsSide) > Math.abs(dsFwd) * 1.4) {
        this.locoFwdSign = 1;
      }
      const effAmp = Math.max(0.32, this.smWalkAmp);
      this.locoPhase += this.locoFwdSign * dsTotal * (7.145 / effAmp);
    }

    const instVelFwd = dsFwd / clampedDt;
    const instVelSide = dsSide / clampedDt;
    this.smVelFwd += (instVelFwd - this.smVelFwd) * kBody;
    this.smVelSide += (instVelSide - this.smVelSide) * kBody;

    const actualSpeed = Math.hypot(this.smVelFwd, this.smVelSide);
    const velWalkAmp = clamp(actualSpeed / 1.28, 0, 1);
    const tgtWalkAmp = actualSpeed > 0.04 ? velWalkAmp : clamp((p.walkAmp ?? 0) * 0.35, 0, 0.35);

    this.group.position.set(this.smX, 0, this.smZ);
    this.group.rotation.set(0, this.smYaw, 0);

    const tgtCrouch = clamp(p.crouch ?? 0, 0, 1);
    const tgtKneel = clamp(p.kneel ?? 0, 0, 1);
    const effort = clamp(p.effort ?? 0, 0, 1);
    const breathT = (p.breathPhase ?? 0) + this.phaseSeed;

    this.smWalkAmp += (tgtWalkAmp - this.smWalkAmp) * kBody;
    this.smCrouch += (tgtCrouch - this.smCrouch) * kBody;
    this.smKneel += (tgtKneel - this.smKneel) * kBody;

    const walkAmp = this.smWalkAmp;
    const crouch = this.smCrouch;
    const kneel = this.smKneel * (1 - walkAmp);
    const walkPhase = p.walkPhase !== undefined ? p.walkPhase : this.locoPhase;

    const velMag = Math.max(0.05, actualSpeed);
    const fwdRatio = actualSpeed > 0.04 ? clamp(this.smVelFwd / velMag, -1, 1) : 1;
    const sideRatio = actualSpeed > 0.04 ? clamp(this.smVelSide / velMag, -1, 1) : 0;

    // Subtle organic idle micro-motion
    const idleBlend = (1 - walkAmp) * (1 - crouch * 0.5) * (1 - kneel * 0.5);
    const breath = Math.sin(breathT) * (0.0042 + effort * 0.0038);
    const idleSwayX = Math.sin(breathT * 0.43 + this.phaseSeed) * 0.012 * idleBlend;
    const idleSwayZ = Math.cos(breathT * 0.31 + this.phaseSeed) * 0.006 * idleBlend;

    // ── Biomechanical Gait & Grounded Pelvis Placement ──
    const footL = this.evalFootGait(walkPhase, walkAmp, fwdRatio, sideRatio, 1);
    const footR = this.evalFootGait(walkPhase + Math.PI, walkAmp, fwdRatio, sideRatio, -1);

    const gaitVert = -Math.cos((walkPhase - 0.35) * 2) * 0.016 * walkAmp - 0.010 * walkAmp;
    const gaitShiftX = -Math.cos(walkPhase - 0.35) * 0.022 * walkAmp;
    const pelvicListZ = Math.cos(walkPhase - 0.35) * 0.032 * walkAmp;
    // Negative Y twist sends left hip (+X) forward (+Z) when left leg steps forward (cos(0)=+1)
    const pelvicTwistY = -Math.cos(walkPhase) * 0.082 * walkAmp * Math.abs(fwdRatio);

    const standHipY = this.L_THIGH + this.L_SHIN + this.L_ANKLE_H - 0.010;
    const crouchDrop = crouch * 0.245 + kneel * 0.14;
    const hipY = standHipY - crouchDrop + gaitVert + breath * 0.5;

    this.hipPivot.position.set(gaitShiftX + idleSwayX, hipY, idleSwayZ - crouch * 0.048 - kneel * 0.040);
    this.hipPivot.rotation.set(
      crouch * 0.11 + kneel * 0.05 + walkAmp * 0.028 * fwdRatio,
      pelvicTwistY - crouch * 0.09 - kneel * 0.06,
      pelvicListZ + this.smTurnBank + idleSwayX * -0.7
    );
    this.hipPivot.updateMatrix();

    const stanceMul = (p.stanceWidth ?? 1.0) + crouch * 0.22 + Math.abs(sideRatio) * walkAmp * 0.24;
    const splitZ = crouch * 0.135 * (1 - walkAmp);
    const footPitchL = footL.pitch;
    const footPitchR = footR.pitch + kneel * 0.55;

    const soleRockerLift = (pitch: number): number => {
      if (Math.abs(pitch) < 1e-4) return 0;
      const baseCos = this.L_ANKLE_H_SOLE * (Math.cos(pitch) - 1);
      // Negative pitch = heel strike (heel at -0.068 m); positive pitch = toe-off (ball/toe tangent at +0.122 m)
      const lever = pitch < 0 ? 0.068 * Math.sin(-pitch) : 0.122 * Math.sin(pitch);
      return Math.max(0, baseCos + lever);
    };

    const ankleL = this._ankleL.set(
      this.HIP_HALF_W * stanceMul + 0.010 + footL.x,
      this.L_ANKLE_H_SOLE + (footL.yLift + soleRockerLift(footPitchL)) / this.bodyScale,
      footL.z + splitZ + kneel * 0.11
    );
    const ankleR = this._ankleR.set(
      -this.HIP_HALF_W * stanceMul - 0.010 + footR.x,
      this.L_ANKLE_H_SOLE + (footR.yLift + soleRockerLift(footPitchR)) / this.bodyScale,
      footR.z - splitZ - kneel * 0.29
    );

    const kneePoleL = this._kneePoleL.set(this.HIP_HALF_W * stanceMul + 0.05 + footL.x, hipY * 0.52, 0.72 + footL.z);
    const kneePoleR = this._kneePoleR.set(-this.HIP_HALF_W * stanceMul - 0.05 + footR.x, hipY * 0.52 - kneel * 0.18, 0.72 + footR.z);

    const toeOut = 0.085 * (1 - walkAmp * 0.65);
    this.solveLegIK(this.legLPivot, this.kneeLPivot, this.footLPivot, ankleL, kneePoleL, footPitchL, toeOut);
    this.solveLegIK(this.legRPivot, this.kneeRPivot, this.footRPivot, ankleR, kneePoleR, footPitchR, -toeOut);

    // ── Automatic Upper-Body Reach Assist + 2-Segment Spine Kinematics ──
    this.group.updateMatrix();
    this.scaleRoot.updateMatrix();
    this._mGroup.copy(this.group.matrix).multiply(this.scaleRoot.matrix);
    this._m1.copy(this._mGroup).invert();

    let autoReachLean = 0;
    let autoReachTwist = 0;
    let clavPitchL = 0;
    let clavYawL = 0;
    let clavPitchR = 0;
    let clavYawR = 0;
    let localArmRelYL = 0;
    let localArmRelYR = 0;

    if (p.handTargetR) {
      const localR = this._v1.set(p.handTargetR[0], p.handTargetR[1], p.handTargetR[2]).applyMatrix4(this._m1);
      autoReachLean += clamp((localR.z - 0.34) * 0.40 + clamp(0.95 - localR.y, 0, 0.5) * 0.24, -0.10, 0.34);
      autoReachTwist += clamp(Math.atan2(localR.x + 0.16, Math.max(0.2, localR.z)) * 0.32, -0.34, 0.36);
      clavPitchR = clamp((localR.y - 1.25) * 0.16, -0.04, 0.11);
      clavYawR = clamp((localR.z - 0.30) * 0.12, -0.04, 0.08);
      localArmRelYR = localR.y - (hipY + 0.48);
    }
    if (p.handTargetL) {
      const localL = this._v1.set(p.handTargetL[0], p.handTargetL[1], p.handTargetL[2]).applyMatrix4(this._m1);
      autoReachLean = Math.max(
        autoReachLean,
        clamp((localL.z - 0.34) * 0.34 + clamp(0.95 - localL.y, 0, 0.5) * 0.20, -0.10, 0.32)
      );
      autoReachTwist += clamp(Math.atan2(localL.x - 0.16, Math.max(0.2, localL.z)) * 0.26, -0.36, 0.34);
      clavPitchL = clamp((localL.y - 1.25) * 0.16, -0.04, 0.11);
      clavYawL = -clamp((localL.z - 0.30) * 0.12, -0.04, 0.08);
      localArmRelYL = localL.y - (hipY + 0.48);
    }

    const walkFade = 1 - smooth01((walkAmp - 0.35) / 0.35);
    const tgtLeanFwd = clamp((p.leanFwd ?? 0) + crouch * 0.25 + walkAmp * 0.042 * fwdRatio + autoReachLean * 0.52 * walkFade, -0.18, 0.56);
    const tgtLeanSide = clamp((p.leanSide ?? 0) - walkAmp * 0.03 * sideRatio, -0.26, 0.26);
    const tgtTwist = clamp((p.torsoTwist ?? 0) + autoReachTwist * walkFade, -0.72, 0.72);

    this.smLeanFwd += (tgtLeanFwd - this.smLeanFwd) * kBody;
    this.smLeanSide += (tgtLeanSide - this.smLeanSide) * kBody;
    this.smTwist += (tgtTwist - this.smTwist) * kBody;

    // Positive Y counter-twist rotates right shoulder forward opposite left hip
    const gaitCounterTwist = Math.cos(walkPhase) * 0.105 * walkAmp * Math.abs(fwdRatio);
    const totalTwist = this.smTwist + gaitCounterTwist + crouch * 0.09;

    this.lumbarPivot.rotation.set(
      this.smLeanFwd * 0.44 + breath * 0.35,
      totalTwist * 0.42,
      this.smLeanSide * 0.45 - pelvicListZ * 0.55
    );
    this.thoraxPivot.rotation.set(
      this.smLeanFwd * 0.56 + breath * 1.1,
      totalTwist * 0.58,
      this.smLeanSide * 0.55 - pelvicListZ * 0.45 + Math.cos(walkPhase - 0.35) * 0.020 * walkAmp
    );

    const shrug = effort * 0.055 + breath * 0.5;
    this.clavicleLPivot.rotation.set(0, clavYawL, clavPitchL + shrug);
    this.clavicleRPivot.rotation.set(0, clavYawR, -(clavPitchR + shrug));

    this.lumbarPivot.updateMatrix();
    this.thoraxPivot.updateMatrix();
    this._mThorax
      .copy(this._mGroup)
      .multiply(this.hipPivot.matrix)
      .multiply(this.lumbarPivot.matrix)
      .multiply(this.thoraxPivot.matrix);

    // ── Natural 3D Gaze Tracking + Head-Leads-Turn Anticipation ──
    let tgtHeadPitch = clamp((p.headPitch ?? 0) - this.smLeanFwd * 0.46, -0.70, 0.65);
    let tgtHeadYaw = clamp((p.headYaw ?? 0) + this.smTurnLeadYaw * walkAmp, -1.08, 1.08);
    const tgtHeadRoll = Math.sin(breathT * 0.37 + this.phaseSeed) * 0.022 * idleBlend - this.smTurnBank * 0.35;

    if (p.lookTarget) {
      this._m2.copy(this._mThorax).invert();
      const lookLocal = this._v1
        .set(p.lookTarget[0], p.lookTarget[1], p.lookTarget[2])
        .applyMatrix4(this._m2);
      const dx = lookLocal.x;
      const dy = lookLocal.y - 0.44;
      const dz = lookLocal.z;
      const horiz = Math.max(0.08, Math.hypot(dx, dz));
      tgtHeadYaw = clamp(Math.atan2(dx, dz) + this.smTurnLeadYaw * 0.35 * walkAmp, -1.08, 1.08);
      tgtHeadPitch = clamp(-Math.atan2(dy, horiz), -0.75, 0.70);
    } else if (idleBlend > 0.25) {
      tgtHeadYaw += Math.sin(breathT * 0.52 + this.phaseSeed) * 0.075 * idleBlend;
      tgtHeadPitch += Math.cos(breathT * 0.38 + this.phaseSeed) * 0.032 * idleBlend;
    }

    this.smHeadPitch += (tgtHeadPitch - this.smHeadPitch) * kHead;
    this.smHeadYaw += (tgtHeadYaw - this.smHeadYaw) * kHead;
    this.smHeadRoll += (tgtHeadRoll - this.smHeadRoll) * kHead;

    this.neckPivot.rotation.set(this.smHeadPitch * 0.36, this.smHeadYaw * 0.35, this.smHeadRoll * 0.35);
    this.headPivot.rotation.set(this.smHeadPitch * 0.64, this.smHeadYaw * 0.65, this.smHeadRoll * 0.65);

    // ── Contralateral Pendulum FK Arm Swing + Smoothly Blended 2-Bone Analytical Arm IK ──
    // Positive footL.z (left leg forward) -> positive swingL -> left arm swings BACKWARD (+X rot)
    const swingL = footL.z * 1.65;
    const swingR = footR.z * 1.65;
    const lagL = Math.sin(walkPhase + Math.PI - 0.50) * 0.10 * walkAmp;
    const lagR = Math.sin(walkPhase - 0.50) * 0.10 * walkAmp;

    const defArmL: [number, number, number] =
      tgtToolL === 'clipboard'
        ? [-0.30 + swingL * 0.10, 0.16, -1.28]
        : [0.06 + swingL, 0.14 + Math.abs(swingL) * 0.04, -0.20 - Math.max(0, -swingL) * 0.44 - lagL];
    const defArmR: [number, number, number] = [
      0.06 + swingR,
      -0.14 - Math.abs(swingR) * 0.04,
      -0.20 - Math.max(0, -swingR) * 0.44 - lagR
    ];

    const rawFkL = p.armL ?? defArmL;
    // Cradle clipboard closer to the torso (elbow ~75-90 deg) instead of stiff waiter-tray reach
    const tgtFkL: [number, number, number] =
      tgtToolL === 'clipboard'
        ? [clamp(rawFkL[0], -0.38, -0.14), clamp(rawFkL[1], 0.12, 0.24), Math.min(rawFkL[2], -1.22)]
        : rawFkL;
    const tgtFkR = p.armR ?? defArmR;
    for (let i = 0; i < 3; i++) {
      this.smArmL[i] += (tgtFkL[i] - this.smArmL[i]) * kBody;
      this.smArmR[i] += (tgtFkR[i] - this.smArmR[i]) * kBody;
    }

    const hasIkL = Boolean(p.handTargetL);
    const hasIkR = Boolean(p.handTargetR);
    this.smIkBlendL += ((hasIkL ? 1 : 0) - this.smIkBlendL) * kBody;
    this.smIkBlendR += ((hasIkR ? 1 : 0) - this.smIkBlendR) * kBody;

    if (p.handTargetL) {
      this._v1.set(p.handTargetL[0], p.handTargetL[1], p.handTargetL[2]);
      if (shouldSnap || this.smIkBlendL < 0.06) this.smHandWorldL.copy(this._v1);
      else this.smHandWorldL.lerp(this._v1, kHand);
    }
    if (p.handTargetR) {
      this._v1.set(p.handTargetR[0], p.handTargetR[1], p.handTargetR[2]);
      if (shouldSnap || this.smIkBlendR < 0.06) this.smHandWorldR.copy(this._v1);
      else this.smHandWorldR.lerp(this._v1, kHand);
    }

    if (p.handDirL) {
      this._v1.set(p.handDirL[0], p.handDirL[1], p.handDirL[2]).normalize();
      if (!this.hasDirL || shouldSnap) this.smHandDirL.copy(this._v1);
      else this.smHandDirL.lerp(this._v1, kHand).normalize();
      this.hasDirL = true;
    } else {
      this.hasDirL = false;
    }

    if (p.handDirR) {
      this._v1.set(p.handDirR[0], p.handDirR[1], p.handDirR[2]).normalize();
      if (!this.hasDirR || shouldSnap) this.smHandDirR.copy(this._v1);
      else this.smHandDirR.lerp(this._v1, kHand).normalize();
      this.hasDirR = true;
    } else {
      this.hasDirR = false;
    }

    this.smWristL += ((p.wristL ?? 0) - this.smWristL) * kHand;
    this.smWristR += ((p.wristR ?? 0) - this.smWristR) * kHand;

    // Clamp smoothed IK hand targets outside the torso/vest clearance envelope (non-mutating copy)
    // and auto-fade unreachable/stale world-space pins when walking away so arms never fold back behind shoulders.
    this._mThoraxInv.copy(this._mThorax).invert();
    this._clampedHandL.copy(this.smHandWorldL);
    this._clampedHandR.copy(this.smHandWorldR);

    let guardL = 0;
    let guardR = 0;
    let effIkBlendL = this.smIkBlendL;
    let effIkBlendR = this.smIkBlendR;
    if (hasIkL || this.smIkBlendL > 0.01) {
      const localL = this._v1.copy(this._clampedHandL).applyMatrix4(this._mThoraxInv);
      const distShL = Math.hypot(localL.x - 0.176, localL.y - 0.252, localL.z);
      if (walkAmp > 0.25 && distShL > 0.68) {
        effIkBlendL *= 1 - smooth01((distShL - 0.68) / 0.22);
      }
      if (localL.z < -0.22 && distShL > 0.56) {
        effIkBlendL *= 1 - smooth01((-0.22 - localL.z) / 0.18);
      }
      const crossL = clamp(-localL.x / 0.20, 0, 1);
      const closeL = clamp((0.20 - localL.z) / 0.20, 0, 1);
      guardL = Math.max(crossL * clamp((0.36 - localL.z) / 0.22, 0.25, 1), closeL * 0.85);
      if (this.pushOutOfTorso(localL, 1, true)) {
        this._clampedHandL.copy(localL).applyMatrix4(this._mThorax);
      }
      this._clampedHandL.y = Math.max(this._clampedHandL.y, 0.05);
    }
    if (hasIkR || this.smIkBlendR > 0.01) {
      const localR = this._v1.copy(this._clampedHandR).applyMatrix4(this._mThoraxInv);
      const distShR = Math.hypot(localR.x + 0.176, localR.y - 0.252, localR.z);
      if (walkAmp > 0.25 && distShR > 0.68) {
        effIkBlendR *= 1 - smooth01((distShR - 0.68) / 0.22);
      }
      if (localR.z < -0.22 && distShR > 0.56) {
        effIkBlendR *= 1 - smooth01((-0.22 - localR.z) / 0.18);
      }
      const crossR = clamp(localR.x / 0.20, 0, 1);
      const closeR = clamp((0.20 - localR.z) / 0.20, 0, 1);
      guardR = Math.max(crossR * clamp((0.36 - localR.z) / 0.22, 0.25, 1), closeR * 0.85);
      if (this.pushOutOfTorso(localR, -1, true)) {
        this._clampedHandR.copy(localR).applyMatrix4(this._mThorax);
      }
      this._clampedHandR.y = Math.max(this._clampedHandR.y, 0.05);
    }

    // Height- & cross-body-adaptive elbow pole vectors:
    // - Overhead pulls drop the elbow below the shoulder.
    // - Cross-body / close-chest reaches (e.g. writing on clipboard) flare the elbow outward & forward clear of ribs.
    const overheadL = smooth01((localArmRelYL - 0.12) / 0.34);
    const overheadR = smooth01((localArmRelYR - 0.12) / 0.34);
    const poleLX = lerp(0.46, 0.66, guardL);
    const poleLY = lerp(lerp(-0.06, -0.38, overheadL), -0.16, guardL * 0.7);
    const poleLZ = lerp(lerp(-0.44, 0.10, overheadL), 0.34, guardL);
    const poleRX = -lerp(0.46, 0.66, guardR);
    const poleRY = lerp(lerp(-0.06, -0.38, overheadR), -0.16, guardR * 0.7);
    const poleRZ = lerp(lerp(-0.44, 0.10, overheadR), 0.34, guardR);

    const poleWorldL = this._poleWorldL.set(poleLX, poleLY, poleLZ).applyMatrix4(this._mThorax);
    const poleWorldR = this._poleWorldR.set(poleRX, poleRY, poleRZ).applyMatrix4(this._mThorax);

    this.clavicleLPivot.updateMatrix();
    this._mClav.copy(this._mThorax).multiply(this.clavicleLPivot.matrix);
    this.solveArmIK(
      1,
      this._mClav,
      this.shoulderLPivot,
      this.elbowLPivot,
      this.wristLPivot,
      this._clampedHandL,
      poleWorldL,
      this.hasDirL,
      this.smHandDirL,
      this.smWristL,
      this.smArmL,
      effIkBlendL
    );

    this.clavicleRPivot.updateMatrix();
    this._mClav.copy(this._mThorax).multiply(this.clavicleRPivot.matrix);
    this.solveArmIK(
      -1,
      this._mClav,
      this.shoulderRPivot,
      this.elbowRPivot,
      this.wristRPivot,
      this._clampedHandR,
      poleWorldR,
      this.hasDirR,
      this.smHandDirR,
      this.smWristR,
      this.smArmR,
      effIkBlendR
    );

    const defaultGripL = tgtToolL !== 'none' ? 0.88 : hasIkL ? 0.65 : 0.24;
    const defaultGripR = tgtToolR !== 'none' ? 0.92 : hasIkR ? 0.65 : 0.24;
    this.smGripL += ((p.gripL ?? defaultGripL) - this.smGripL) * kHand;
    this.smGripR += ((p.gripR ?? defaultGripR) - this.smGripR) * kHand;

    this.fingersLPivot.rotation.x = -0.22 - this.smGripL * 1.15;
    this.thumbLPivot.rotation.z = 0.24 - this.smGripL * 0.62;
    this.fingersRPivot.rotation.x = -0.22 - this.smGripR * 1.15;
    this.thumbRPivot.rotation.z = -0.24 + this.smGripR * 0.62;

    this.smInitialized = true;
  }
}

/** Verified world/local clearance dimensions for workshop props & humanoid workers (v2.0 spec). */
export const WORKSHOP_PROP_DIMENSIONS = {
  workerRadius: 0.26,
  workerMinSpacing: 0.72,
  trolleyWidth: 1.56,
  trolleyDepth: 1.18,
  trolleyDeckY: 0.74,
  trolleyDeckTopY: 0.766,
  trolleyNewSlotX: -0.36,
  trolleyOldSlotX: 0.36,
  trolleyDrumSlotY: 0.96,
  gantryLegZMin: -1.65,
  gantryLegZMax: 3.58,
  gantryLegHalfSpanX: 0.70,
  gantryBeamY: 2.68,
  gantryBeamBottomY: 2.58,
  gantryChainBlockBottomY: 2.21,
  gantryMaxSafeHookY: 2.17,
  lotoPedestalHalfX: 0.14,
  lotoPedestalHalfZ: 0.13,
  spliceCrossBeamBottomY: 1.183,
  spliceBenchCenterY: 1.238,
  spliceBenchTopY: 1.252,
  spliceClampBenchY: 1.266,
  spliceSeamBaseY: 1.269
} as const;

export interface MaintenanceWorkshopProps {
  root: THREE.Group;
  trolleyGroup: THREE.Group;
  trolleyChocksGroup: THREE.Group;
  setTrolleyChocksVisible: (visible: boolean) => void;
  newPulleyCradleSlot: THREE.Group;
  oldPulleyCradleSlot: THREE.Group;
  capTrayGroup: THREE.Group;
  gantryGroup: THREE.Group;
  gantryTrolleyGroup: THREE.Group;
  hoistLoadChainMesh: THREE.Mesh;
  hoistHookGroup: THREE.Group;
  hoistHandChainLoop: THREE.Group;
  handChainTexture: THREE.CanvasTexture;
  lotoPedestalGroup: THREE.Group;
  lotoPadlockGroup: THREE.Group;
  lotoHandleGroup: THREE.Group;
  lotoLedMat: THREE.MeshStandardMaterial;
  hydJackGroup: THREE.Group;
  hydJackRam: THREE.Mesh;
  wheelChocksGroup: THREE.Group;
  beltStandGroup: THREE.Group;
  beltFeedStrapMesh: THREE.Mesh;
  beltClampsGroup: THREE.Group;
  spliceTableGroup: THREE.Group;
  spliceSeamGroup: THREE.Group;
  spliceCutLineGroup: THREE.Group;
  spliceSeamMat: THREE.MeshStandardMaterial;
}

/**
 * Draw-call-batched workshop props: 2-tier rolling trolley, Orange Mobile A-Frame Overhead
 * Gantry Crane, yellow geared trolley + manual chain block, and Local Drive LOTO Pedestal.
 */
export function buildMaintenanceWorkshopProps(): MaintenanceWorkshopProps {
  const root = new THREE.Group();
  const sharedTex = createSharedWorkerTextures();

  const blueFrameMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.40, metalness: 0.38 });
  const gantryOrangeMat = new THREE.MeshStandardMaterial({ color: 0xf95700, roughness: 0.36, metalness: 0.26 });
  const craneYellowMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.34, metalness: 0.28 });
  const darkSteelMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.44, metalness: 0.68 });
  const machinedMat = new THREE.MeshStandardMaterial({ color: 0xdbe4ef, roughness: 0.22, metalness: 0.88 });
  const handChainMat = new THREE.MeshStandardMaterial({
    map: sharedTex.chainLinkMap,
    roughness: 0.28,
    metalness: 0.85
  });
  const wheelPolyMat = new THREE.MeshStandardMaterial({ color: 0xe5e0c8, roughness: 0.55, metalness: 0.08 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0xa47148, roughness: 0.82, metalness: 0.02 });
  const rubberMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.86, metalness: 0.05 });
  const boxMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.36, metalness: 0.35 });
  const redMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.32, metalness: 0.22 });

  // ── 1. Batched 2-Tier Rolling Service Trolley ──
  const trolleyGroup = new THREE.Group();
  const cW = 1.56;
  const cD = 1.18;
  const deckY = 0.74;
  [-cW / 2 + 0.08, cW / 2 - 0.08].forEach((cx) => {
    [-cD / 2 + 0.08, cD / 2 - 0.08].forEach((cz) => {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.032, 14), rubberMat);
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(cx, 0.055, cz);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.036, 8), machinedMat);
      hub.rotation.x = Math.PI / 2;
      hub.position.set(cx, 0.055, cz);
      const fork = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.065, 0.048), darkSteelMat);
      fork.position.set(cx, 0.095, cz);
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.036, deckY - 0.12, 0.036), blueFrameMat);
      leg.position.set(cx, 0.12 + (deckY - 0.12) / 2, cz);
      leg.castShadow = true;
      trolleyGroup.add(wheel, hub, fork, leg);
    });
  });

  const lowerTray = new THREE.Mesh(new THREE.BoxGeometry(cW, 0.032, cD), darkSteelMat);
  lowerTray.position.set(0, 0.24, 0);
  const upperTray = new THREE.Mesh(new THREE.BoxGeometry(cW, 0.036, cD), blueFrameMat);
  upperTray.position.set(0, deckY, 0);
  upperTray.castShadow = true;
  upperTray.receiveShadow = true;
  const trayMatPad = new THREE.Mesh(new THREE.BoxGeometry(cW - 0.06, 0.008, cD - 0.06), rubberMat);
  trayMatPad.position.set(0, deckY + 0.022, 0);
  trolleyGroup.add(lowerTray, upperTray, trayMatPad);

  [-cD / 2 + 0.08, cD / 2 - 0.08].forEach((cz) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.24, 8), machinedMat);
    post.position.set(cW / 2 - 0.05, deckY + 0.12, cz);
    trolleyGroup.add(post);
  });
  const handleBar = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, cD - 0.14, 8), rubberMat);
  handleBar.rotation.x = Math.PI / 2;
  handleBar.position.set(cW / 2 - 0.05, deckY + 0.24, 0);
  trolleyGroup.add(handleBar);

  const toolBox = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.19, 0.22), redMat);
  toolBox.position.set(-0.34, 0.351, 0.08);
  const tbHandle = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.014, 0.022), machinedMat);
  tbHandle.position.set(-0.34, 0.466, 0.08);
  const tbEarL = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.018, 0.022), machinedMat);
  tbEarL.position.set(-0.393, 0.453, 0.08);
  const tbEarR = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.018, 0.022), machinedMat);
  tbEarR.position.set(-0.287, 0.453, 0.08);
  const greaseTub = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.08, 0.18, 14), craneYellowMat);
  greaseTub.position.set(0.24, 0.346, 0.18);
  const ragStack = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.06, 0.18), boxMat);
  ragStack.position.set(0.26, 0.286, -0.14);
  trolleyGroup.add(toolBox, tbHandle, tbEarL, tbEarR, greaseTub, ragStack);

  // Flat-bottomed extruded wooden V-cradle chocks resting flush on trayMatPad (y = deckY + 0.026)
  // Grouped separately so SOPs carrying flat/long non-drum cargo can hide them cleanly.
  const trolleyChocksGroup = new THREE.Group();
  const cradleWedgeShape = new THREE.Shape();
  cradleWedgeShape.moveTo(0, 0);
  cradleWedgeShape.lineTo(0.115, 0);
  cradleWedgeShape.lineTo(0.115, 0.072);
  cradleWedgeShape.lineTo(0.025, 0.022);
  cradleWedgeShape.closePath();
  const cradleWedgeGeo = new THREE.ExtrudeGeometry(cradleWedgeShape, { depth: 0.056, bevelEnabled: false });
  cradleWedgeGeo.translate(0, 0, -0.028);
  const deckPadTopY = deckY + 0.026;
  [-0.36, 0.36].forEach((sx) => {
    [-0.24, 0.24].forEach((sz) => {
      const chockR = new THREE.Mesh(cradleWedgeGeo, woodMat);
      chockR.position.set(sx + 0.065, deckPadTopY, sz);
      const chockL = new THREE.Mesh(cradleWedgeGeo, woodMat);
      chockL.rotation.y = Math.PI;
      chockL.position.set(sx - 0.065, deckPadTopY, sz);
      trolleyChocksGroup.add(chockL, chockR);
    });
  });
  bakeRigidMeshes(trolleyChocksGroup);
  trolleyGroup.add(trolleyChocksGroup);

  const newPulleyCradleSlot = new THREE.Group();
  newPulleyCradleSlot.position.set(-0.36, deckY + 0.22, 0);
  const oldPulleyCradleSlot = new THREE.Group();
  oldPulleyCradleSlot.position.set(0.36, deckY + 0.22, 0);
  const capTrayGroup = new THREE.Group();
  capTrayGroup.position.set(0, deckY + 0.03, 0.50);
  trolleyGroup.add(newPulleyCradleSlot, oldPulleyCradleSlot, capTrayGroup);
  bakeRigidMeshes(trolleyGroup);
  root.add(trolleyGroup);

  // ── 2. Batched Orange Mobile A-Frame Overhead Gantry Crane ──
  const gantryGroup = new THREE.Group();
  const zMin = -1.65;
  const zMax = 3.58;
  const spanZ = zMax - zMin;
  const midZ = (zMin + zMax) * 0.5;
  const beamY = 2.68;
  const beamH = 0.20;
  const beamW = 0.13;

  const web = new THREE.Mesh(new THREE.BoxGeometry(0.024, beamH - 0.032, spanZ + 0.24), gantryOrangeMat);
  web.position.set(0, beamY, midZ);
  web.castShadow = true;
  const topFlange = new THREE.Mesh(new THREE.BoxGeometry(beamW, 0.018, spanZ + 0.26), gantryOrangeMat);
  topFlange.position.set(0, beamY + beamH / 2 - 0.009, midZ);
  topFlange.castShadow = true;
  const botFlange = new THREE.Mesh(new THREE.BoxGeometry(beamW, 0.018, spanZ + 0.26), gantryOrangeMat);
  botFlange.position.set(0, beamY - beamH / 2 + 0.009, midZ);
  botFlange.castShadow = true;
  gantryGroup.add(web, topFlange, botFlange);

  [zMin - 0.12, zMax + 0.12].forEach((ez) => {
    const endCap = new THREE.Mesh(new THREE.BoxGeometry(beamW + 0.01, beamH + 0.01, 0.018), gantryOrangeMat);
    endCap.position.set(0, beamY, ez);
    gantryGroup.add(endCap);
  });

  const baseSpreadX = 0.64;
  const topY = beamY - beamH / 2 - 0.01;
  const footY = 0.145;
  const legVecH = topY - footY;
  const legLen = Math.hypot(baseSpreadX - 0.05, legVecH);
  const legTilt = Math.atan2(baseSpreadX - 0.05, legVecH);

  [zMin, zMax].forEach((az) => {
    const topPlate = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.022, 0.16), gantryOrangeMat);
    topPlate.position.set(0, topY, az);
    const gusset = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.025), gantryOrangeMat);
    gusset.position.set(0, topY - 0.13, az);
    gantryGroup.add(topPlate, gusset);

    [-1, 1].forEach((sx) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.075, legLen, 0.075), gantryOrangeMat);
      leg.position.set(sx * (baseSpreadX + 0.05) * 0.5, footY + legVecH * 0.5, az);
      leg.rotation.z = sx * legTilt;
      leg.castShadow = true;

      const casterPlate = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.016, 0.11), machinedMat);
      casterPlate.position.set(sx * baseSpreadX, footY - 0.008, az);
      const forkL = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.085, 0.065), machinedMat);
      forkL.position.set(sx * baseSpreadX - 0.032, 0.088, az);
      const forkR = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.085, 0.065), machinedMat);
      forkR.position.set(sx * baseSpreadX + 0.032, 0.088, az);
      const casterWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.044, 14), wheelPolyMat);
      casterWheel.rotation.z = Math.PI / 2;
      casterWheel.position.set(sx * baseSpreadX, 0.062, az);
      casterWheel.castShadow = true;
      gantryGroup.add(leg, casterPlate, forkL, forkR, casterWheel);
    });

    const midH = footY + legVecH * 0.45;
    const midSpan = (baseSpreadX - 0.05) * (1 - 0.45) * 2 + 0.06;
    const midBar = new THREE.Mesh(new THREE.BoxGeometry(midSpan, 0.062, 0.062), gantryOrangeMat);
    midBar.position.set(0, midH, az);
    midBar.castShadow = true;

    const baseBar = new THREE.Mesh(new THREE.BoxGeometry(baseSpreadX * 2 + 0.12, 0.082, 0.085), gantryOrangeMat);
    baseBar.position.set(0, footY + 0.041, az);
    baseBar.castShadow = true;
    gantryGroup.add(midBar, baseBar);
  });

  const gantryTrolleyGroup = new THREE.Group();
  gantryTrolleyGroup.position.set(0, beamY - beamH / 2, 0);
  gantryGroup.add(gantryTrolleyGroup);
  bakeRigidMeshes(gantryGroup);

  [-0.085, 0.085].forEach((tx) => {
    const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.16, 0.26), craneYellowMat);
    cheek.position.set(tx, -0.004, 0);
    gantryTrolleyGroup.add(cheek);
    [-0.08, 0.08].forEach((tz) => {
      // Bottom flange top sits at local y = +0.018; roller r=0.028 centered at y=+0.046 rides cleanly atop it
      const roller = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.024, 12), darkSteelMat);
      roller.rotation.z = Math.PI / 2;
      roller.position.set(Math.sign(tx) * 0.044, 0.046, tz);
      const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.068, 8), machinedMat);
      axle.rotation.z = Math.PI / 2;
      axle.position.set(Math.sign(tx) * 0.064, 0.046, tz);
      gantryTrolleyGroup.add(roller, axle);
    });
  });
  const trolleyPin = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.20, 10), darkSteelMat);
  trolleyPin.rotation.z = Math.PI / 2;
  trolleyPin.position.set(0, -0.068, 0);
  const clevisEye = new THREE.Mesh(new THREE.BoxGeometry(0.030, 0.044, 0.036), darkSteelMat);
  clevisEye.position.set(0, -0.092, 0);
  const topHook = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.008, 6, 12), darkSteelMat);
  topHook.position.set(0, -0.125, 0);
  const chainBlock = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.125, 18), craneYellowMat);
  chainBlock.rotation.z = Math.PI / 2;
  chainBlock.position.set(0, -0.255, 0);
  chainBlock.castShadow = true;
  const blockRim = new THREE.Mesh(new THREE.TorusGeometry(0.112, 0.012, 6, 18), darkSteelMat);
  blockRim.rotation.y = Math.PI / 2;
  blockRim.position.set(0, -0.255, 0);
  gantryTrolleyGroup.add(trolleyPin, clevisEye, topHook, chainBlock, blockRim);

  const hoistHandChainLoop = new THREE.Group();
  hoistHandChainLoop.position.set(0.09, -0.26, 0);
  const handChainLen = 1.48;
  [-0.04, 0.04].forEach((dz) => {
    const strand = new THREE.Mesh(new THREE.CylinderGeometry(0.0065, 0.0065, handChainLen, 6), handChainMat);
    strand.position.set(0, -handChainLen * 0.5, dz);
    hoistHandChainLoop.add(strand);
  });
  const bottomLoop = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.006, 6, 10, Math.PI), handChainMat);
  bottomLoop.rotation.y = Math.PI / 2;
  bottomLoop.rotation.z = Math.PI;
  bottomLoop.position.set(0, -handChainLen, 0);
  hoistHandChainLoop.add(bottomLoop);
  bakeRigidMeshes(hoistHandChainLoop, false, false);
  gantryTrolleyGroup.add(hoistHandChainLoop);

  const hoistLoadChainMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.0095, 0.0095, 1.0, 8), handChainMat);
  const hoistHookGroup = new THREE.Group();
  const hookShank = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.105, 0.06), darkSteelMat);
  hookShank.position.y = -0.022;
  const hookBar = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.08, 10), machinedMat);
  hookBar.rotation.x = Math.PI / 2;
  hookBar.position.y = -0.055;
  [-0.515, 0.515].forEach((sz) => {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.34, 0.014), craneYellowMat);
    strap.position.set(0, -0.225, sz);
    const loopRing = new THREE.Mesh(new THREE.TorusGeometry(0.038, 0.008, 6, 14), craneYellowMat);
    loopRing.position.set(0, -0.39, sz);
    hoistHookGroup.add(strap, loopRing);
  });
  hoistHookGroup.add(hookShank, hookBar);
  bakeRigidMeshes(hoistHookGroup, false, false);
  gantryTrolleyGroup.add(hoistLoadChainMesh, hoistHookGroup);
  bakeRigidMeshes(gantryTrolleyGroup);
  root.add(gantryGroup);

  // ── 3. Batched Local Drive LOTO Isolator Pedestal ──
  const lotoPedestalGroup = new THREE.Group();
  const pedBase = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.04, 0.26), darkSteelMat);
  pedBase.position.set(0, 0.02, 0);
  const pedPost = new THREE.Mesh(new THREE.BoxGeometry(0.065, 1.08, 0.065), darkSteelMat);
  pedPost.position.set(0, 0.56, 0);
  pedPost.castShadow = true;
  const encl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.38, 0.17), boxMat);
  encl.position.set(0, 1.08, 0);
  encl.castShadow = true;
  const warnSign = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.075, 0.01), craneYellowMat);
  warnSign.position.set(0, 1.19, -0.088);
  lotoPedestalGroup.add(pedBase, pedPost, encl, warnSign);

  const lotoHandleGroup = new THREE.Group();
  lotoHandleGroup.position.set(0, 1.03, -0.092);
  const rotaryBase = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.016, 12), craneYellowMat);
  rotaryBase.rotation.x = Math.PI / 2;
  const rotaryLever = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.085, 0.028), redMat);
  rotaryLever.position.set(0, 0.022, -0.015);
  lotoHandleGroup.add(rotaryBase, rotaryLever);
  lotoPedestalGroup.add(lotoHandleGroup);

  const lotoPadlockGroup = new THREE.Group();
  lotoPadlockGroup.position.set(0.048, 0.99, -0.108);
  const pBody = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.065, 0.028), redMat);
  const pShackle = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.0045, 6, 10, Math.PI), machinedMat);
  pShackle.position.y = 0.035;
  const pTag = new THREE.Mesh(
    new THREE.BoxGeometry(0.054, 0.085, 0.004),
    new THREE.MeshStandardMaterial({ map: sharedTex.lotoTagMap, roughness: 0.6 })
  );
  pTag.position.set(0, -0.068, -0.008);
  lotoPadlockGroup.add(pBody, pShackle, pTag);
  lotoPadlockGroup.visible = false;
  lotoPedestalGroup.add(lotoPadlockGroup);

  const lotoLedMat = new THREE.MeshStandardMaterial({
    color: 0x22c55e,
    emissive: 0x16a34a,
    emissiveIntensity: 0.78,
    roughness: 0.25
  });
  const statusDome = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.048, 12), lotoLedMat);
  statusDome.position.set(0, 1.29, 0);
  lotoPedestalGroup.add(statusDome);
  bakeRigidMeshes(lotoPedestalGroup);
  root.add(lotoPedestalGroup);

  // ── 4. 20-Ton Hydraulic Bottle Jack + Steel Cribbing Pads (for Bogie Wheelset Service) ──
  const hydJackGroup = new THREE.Group();
  const jackBase = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.024, 0.18), darkSteelMat);
  jackBase.position.y = 0.012;
  const jackBody = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.062, 0.165, 14), redMat);
  jackBody.position.y = 0.105;
  jackBody.castShadow = true;
  const jackHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.42, 8), machinedMat);
  jackHandle.rotation.x = Math.PI / 2 - 0.35;
  jackHandle.position.set(0.048, 0.12, 0.22);
  const jackSocket = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.056, 10), darkSteelMat);
  jackSocket.rotation.x = Math.PI / 2 - 0.35;
  jackSocket.position.set(0.048, 0.058, 0.045);
  const jackMount = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.036, 0.044), darkSteelMat);
  jackMount.position.set(0.036, 0.055, 0.032);
  const hydJackRam = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.12, 12), machinedMat);
  hydJackRam.position.y = 0.19;
  hydJackGroup.add(jackBase, jackBody, jackMount, jackSocket, jackHandle, hydJackRam);
  hydJackGroup.visible = false;
  root.add(hydJackGroup);

  // ── 5. Dual Yellow Rail Wheel Chocks (True Wedges Flush on Rail Head y = 0.090 m) ──
  const wheelChocksGroup = new THREE.Group();
  const railChockShape = new THREE.Shape();
  railChockShape.moveTo(0.062, 0);
  railChockShape.lineTo(0.205, 0);
  railChockShape.lineTo(0.205, 0.066);
  railChockShape.lineTo(0.132, 0.072);
  railChockShape.lineTo(0.095, 0.036);
  railChockShape.closePath();
  const railChockGeo = new THREE.ExtrudeGeometry(railChockShape, { depth: 0.072, bevelEnabled: false });
  railChockGeo.translate(0, 0, -0.036);
  [-1, 1].forEach((sx) => {
    const wedge = new THREE.Mesh(railChockGeo, craneYellowMat);
    wedge.position.set(0, 0.090, 0);
    if (sx < 0) wedge.rotation.y = Math.PI;
    wedge.castShadow = true;
    const grabTab = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.012, 0.048), darkSteelMat);
    grabTab.position.set(sx * 0.214, 0.146, 0);
    wheelChocksGroup.add(wedge, grabTab);
  });
  bakeRigidMeshes(wheelChocksGroup);
  wheelChocksGroup.visible = false;
  root.add(wheelChocksGroup);

  // ── 6. Inline A-Frame Belt Roller Stand + Unspooling Feed Leader (for EP200×800 Belt SOP) ──
  const beltStandGroup = new THREE.Group();
  [-0.46, 0.46].forEach((sz) => {
    const baseSkid = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.05, 0.08), craneYellowMat);
    baseSkid.position.set(0, 0.025, sz);
    const legF = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.56, 0.055), craneYellowMat);
    legF.position.set(0.16, 0.30, sz);
    legF.rotation.z = 0.28;
    const legB = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.56, 0.055), craneYellowMat);
    legB.position.set(-0.16, 0.30, sz);
    legB.rotation.z = -0.28;
    const vCradle = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.05, 0.085), darkSteelMat);
    vCradle.position.set(0, 0.545, sz);
    beltStandGroup.add(baseSkid, legF, legB, vCradle);
  });
  [-0.24, 0.24].forEach((bx) => {
    const tie = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.045, 0.94), craneYellowMat);
    tie.position.set(bx, 0.055, 0);
    beltStandGroup.add(tie);
  });
  bakeRigidMeshes(beltStandGroup);
  beltStandGroup.visible = false;
  root.add(beltStandGroup);

  const beltFeedStrapMesh = new THREE.Mesh(
    new THREE.BoxGeometry(1.12, 0.012, 0.80),
    new THREE.MeshStandardMaterial({ color: 0x1a1e24, roughness: 0.78, metalness: 0.04 })
  );
  beltFeedStrapMesh.castShadow = true;
  beltFeedStrapMesh.position.set(-3.52, 0.79, 0);
  beltFeedStrapMesh.rotation.z = 0.19;
  beltFeedStrapMesh.visible = false;
  root.add(beltFeedStrapMesh);

  // ── 7. Twin Transverse Belt Clamps (Step 3 Cut Arrest + Step 7 Cold Splicing) ──
  const beltClampsGroup = new THREE.Group();
  [-0.44, 0.44].forEach((cx) => {
    const lowerBar = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.024, 0.96), darkSteelMat);
    lowerBar.position.set(cx, -0.026, 0);
    const upperBar = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.032, 0.98), gantryOrangeMat);
    upperBar.position.set(cx, 0.026, 0);
    upperBar.castShadow = true;
    beltClampsGroup.add(lowerBar, upperBar);
    [-0.45, 0.45].forEach((cz) => {
      const stud = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.122, 10), machinedMat);
      stud.position.set(cx, 0.011, cz);
      const nut = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.018, 6), machinedMat);
      nut.position.set(cx, 0.051, cz);
      beltClampsGroup.add(stud, nut);
    });
  });
  bakeRigidMeshes(beltClampsGroup);
  beltClampsGroup.visible = false;
  root.add(beltClampsGroup);

  // ── 8. Cold Splicing Workbench Bridge + SC2000 Cement/Hardener Kit ──
  // Raised +0.042 m (v2.0 COL-08) so crossBeam bottom rests flush on skirtFrame top rail (y = 1.183 m)
  const spliceTableGroup = new THREE.Group();
  const benchBoard = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.028, 1.14), woodMat);
  benchBoard.position.set(0, 1.238, 0);
  benchBoard.castShadow = true;
  benchBoard.receiveShadow = true;
  spliceTableGroup.add(benchBoard);
  [-0.44, 0.44].forEach((bx) => {
    const crossBeam = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.042, 1.16), darkSteelMat);
    crossBeam.position.set(bx, 1.204, 0);
    spliceTableGroup.add(crossBeam);
  });
  // Tool tray seated cleanly ON TOP of tabletop (benchBoard top = 1.252; zero z-fighting or overhang)
  const toolTray = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.014, 0.15), darkSteelMat);
  toolTray.position.set(0.28, 1.259, 0.485);
  const cementTin = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.115, 16), blueFrameMat);
  cementTin.position.set(0.18, 1.3235, 0.485);
  const cementLabel = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.05, 16), craneYellowMat);
  cementLabel.position.set(0.18, 1.327, 0.485);
  const hardenerBot = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.022, 0.085, 12), craneYellowMat);
  hardenerBot.position.set(0.29, 1.3085, 0.485);
  const solventCan = new THREE.Mesh(
    new THREE.BoxGeometry(0.068, 0.11, 0.052),
    new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.35, metalness: 0.45 })
  );
  solventCan.position.set(0.39, 1.321, 0.485);
  const tSquareLong = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.005, 0.032), machinedMat);
  tSquareLong.position.set(-0.21, 1.255, 0.48);
  const tSquareHead = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.009, 0.15), darkSteelMat);
  tSquareHead.position.set(-0.48, 1.257, 0.48);
  spliceTableGroup.add(toolTray, cementTin, cementLabel, hardenerBot, solventCan, tSquareLong, tSquareHead);
  bakeRigidMeshes(spliceTableGroup);
  spliceTableGroup.visible = false;
  root.add(spliceTableGroup);

  // ── 9. Diagonal 4-Ply Step-Lap Cold Splice Seam & Square Cut Indicator ──
  const spliceSeamGroup = new THREE.Group();
  const spliceSeamMat = new THREE.MeshStandardMaterial({
    color: 0x9e9585,
    roughness: 0.85,
    metalness: 0.04
  });
  for (let p = 0; p < 4; p++) {
    const stepStrip = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.003 + p * 0.0006, 0.78), spliceSeamMat);
    stepStrip.position.set(-0.16 + p * 0.105, 1.269 + p * 0.0004, 0);
    stepStrip.rotation.y = 0.24;
    spliceSeamGroup.add(stepStrip);
  }
  spliceSeamGroup.visible = false;
  root.add(spliceSeamGroup);

  const spliceCutLineGroup = new THREE.Group();
  const cutGap = new THREE.Mesh(
    new THREE.BoxGeometry(0.026, 0.018, 0.78),
    new THREE.MeshStandardMaterial({ color: 0x090b0f, roughness: 0.9 })
  );
  const chalkMark = new THREE.Mesh(
    new THREE.BoxGeometry(0.008, 0.004, 0.79),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.5 })
  );
  chalkMark.position.set(-0.022, 0.011, 0);
  spliceCutLineGroup.add(cutGap, chalkMark);
  spliceCutLineGroup.visible = false;
  root.add(spliceCutLineGroup);

  return {
    root,
    trolleyGroup,
    trolleyChocksGroup,
    setTrolleyChocksVisible: (visible: boolean) => {
      trolleyChocksGroup.visible = visible;
    },
    newPulleyCradleSlot,
    oldPulleyCradleSlot,
    capTrayGroup,
    gantryGroup,
    gantryTrolleyGroup,
    hoistLoadChainMesh,
    hoistHookGroup,
    hoistHandChainLoop,
    handChainTexture: sharedTex.chainLinkMap,
    lotoPedestalGroup,
    lotoPadlockGroup,
    lotoHandleGroup,
    lotoLedMat,
    hydJackGroup,
    hydJackRam,
    wheelChocksGroup,
    beltStandGroup,
    beltFeedStrapMesh,
    beltClampsGroup,
    spliceTableGroup,
    spliceSeamGroup,
    spliceCutLineGroup,
    spliceSeamMat
  };
}
