import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { PartId } from '../data/partsData';

export const MIXER_CONSTANTS = {
  boxFrameBottom: 0.44,
  boxFrameTop: 0.86,
  floorSteelBottom: 0.86,
  floorSteelTop: 0.888,
  wearFloorTop: 0.912,
  tankOuterRadius: 1.73,
  tankInnerRadius: 1.71,
  coreInnerRadius: 0.635,
  coreOuterRadius: 0.66,
  coreTopY: 1.215, // Sits cleanly below rotating rotor turret & mixing arms (zero overlap!)
  tankRimY: 1.5,
  hoodCollarY: 1.56,
  hoodTopY: 1.92,
  hoodTopRadius: 1.32,
  // Hydraulic swivel drive sits in the outer-wall corner of the discharge opening (Fig. 44-46).
  // World XZ angle measured as atan2(z, x). Opening the gate increases the pivot-polar angle.
  pivotAngle: (62 * Math.PI) / 180,
  pivotRadius: 1.7,
  pivotX: 1.7 * Math.cos((62 * Math.PI) / 180),
  pivotZ: 1.7 * Math.sin((62 * Math.PI) / 180),
  // Pivot-centred discharge gate lid: trailing radial edge at pivotAngle + 190deg,
  // leading edge is the outer wall itself (so the lid swings straight out through the wall slot).
  gateRMin: 0.06,
  gateRMax: 0.74,
  gatePStart: (62 * Math.PI) / 180 + (190 * Math.PI) / 180,
  gateMaxOpenDeg: 85,
  // Discharge protector radius around the pivot (encloses the fully swung lid)
  protectorRadius: 0.8
};

// ---------------------------------------------------------------------------
// Discharge gate geometry (world XZ helpers, flush lid + matching floor notch)
// ---------------------------------------------------------------------------
function pivotPoint(rG: number, p: number): [number, number] {
  return [
    MIXER_CONSTANTS.pivotX + rG * Math.cos(p),
    MIXER_CONSTANTS.pivotZ + rG * Math.sin(p)
  ];
}

/** First pivot-polar angle (from pFrom, increasing) where the circle rG crosses world radius wallR. */
function findWallCrossing(rG: number, pFrom: number, wallR: number): number {
  const step = 0.004;
  let prev = pFrom;
  for (let p = pFrom; p < pFrom + Math.PI * 2; p += step) {
    const [x, z] = pivotPoint(rG, p);
    if (Math.hypot(x, z) > wallR) {
      let lo = prev;
      let hi = p;
      for (let i = 0; i < 30; i++) {
        const mid = (lo + hi) * 0.5;
        const [mx, mz] = pivotPoint(rG, mid);
        if (Math.hypot(mx, mz) > wallR) hi = mid;
        else lo = mid;
      }
      return (lo + hi) * 0.5;
    }
    prev = p;
  }
  return pFrom + Math.PI;
}

function shortAngleDelta(a: number, b: number): number {
  let d = b - a;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

export interface GateOutline {
  /** Closed outline (world x, z): trailing line -> outer pivot arc -> wall arc -> inner pivot arc */
  points: Array<[number, number]>;
  /** Notch boundary only, starting at the wall point A and ending at wall point B (excludes wall arc) */
  notchPath: Array<[number, number]>;
  betaA: number;
  betaB: number;
}

export function computeGateOutline(
  wallR: number,
  rGMin = MIXER_CONSTANTS.gateRMin,
  rGMax = MIXER_CONSTANTS.gateRMax,
  pStart = MIXER_CONSTANTS.gatePStart,
  segs = 28
): GateOutline {
  const pA = findWallCrossing(rGMax, pStart, wallR);
  const pB = findWallCrossing(rGMin, pStart, wallR);

  // Path from B (wall) -> inner arc back to pStart -> trailing line -> outer arc -> A (wall)
  const notchPath: Array<[number, number]> = [];
  for (let i = 0; i <= 8; i++) {
    notchPath.push(pivotPoint(rGMin, pB + (i / 8) * (pStart - pB)));
  }
  for (let i = 1; i <= 6; i++) {
    notchPath.push(pivotPoint(rGMin + (i / 6) * (rGMax - rGMin), pStart));
  }
  for (let i = 1; i <= segs; i++) {
    notchPath.push(pivotPoint(rGMax, pStart + (i / segs) * (pA - pStart)));
  }

  const [ax, az] = notchPath[notchPath.length - 1];
  const [bx, bz] = notchPath[0];
  const betaA = Math.atan2(az, ax);
  const betaB = Math.atan2(bz, bx);
  const d = shortAngleDelta(betaA, betaB);

  const points: Array<[number, number]> = [...notchPath];
  for (let i = 1; i < segs; i++) {
    const b = betaA + (i / segs) * d;
    points.push([Math.cos(b) * wallR, Math.sin(b) * wallR]);
  }
  return { points, notchPath, betaA, betaB };
}

export function pointInPolygon(x: number, z: number, poly: Array<[number, number]>): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, zi] = poly[i];
    const [xj, zj] = poly[j];
    if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
}

/** Horizontal slab from a world-XZ polygon, offset into a local frame (e.g. pivot-centred). */
export function createSlabFromWorldOutline(
  pts: Array<[number, number]>,
  thickness: number,
  material: THREE.Material,
  originX = 0,
  originZ = 0
): THREE.Mesh {
  const shape = new THREE.Shape();
  pts.forEach(([x, z], i) => {
    const sx = x - originX;
    const sy = -(z - originZ);
    if (i === 0) shape.moveTo(sx, sy);
    else shape.lineTo(sx, sy);
  });
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false });
  geo.rotateX(-Math.PI / 2);
  return new THREE.Mesh(geo, material);
}

/**
 * Flat annular trough floor (outer radius R, inner core hole) with the discharge-gate D-notch
 * cut straight into its outer edge, so the flush lid fills it exactly and swings out through the wall.
 */
export function createFloorWithGateNotch(
  outerR: number,
  coreHoleR: number,
  thickness: number,
  material: THREE.Material
): THREE.Mesh {
  const g = computeGateOutline(outerR);
  const shape = new THREE.Shape();
  // Long way around the outer circle from A to B
  const shortD = shortAngleDelta(g.betaA, g.betaB);
  const longD = shortD > 0 ? shortD - Math.PI * 2 : shortD + Math.PI * 2;
  const n = 120;
  for (let i = 0; i <= n; i++) {
    const b = g.betaA + (i / n) * longD;
    const x = Math.cos(b) * outerR;
    const z = Math.sin(b) * outerR;
    if (i === 0) shape.moveTo(x, -z);
    else shape.lineTo(x, -z);
  }
  // Notch boundary from B back to A (skip duplicated end-points)
  for (let i = 1; i < g.notchPath.length - 1; i++) {
    const [x, z] = g.notchPath[i];
    shape.lineTo(x, -z);
  }
  shape.closePath();

  const core = new THREE.Path();
  core.absarc(0, 0, coreHoleR, 0, Math.PI * 2, true);
  shape.holes.push(core);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: false,
    curveSegments: 64
  });
  geo.rotateX(-Math.PI / 2);
  return new THREE.Mesh(geo, material);
}

/** World XZ angle range (atan2(z,x), radians) swept by the lid where it crosses the outer wall. */
export function computeWallSlotBetas(): { betaMin: number; betaMax: number } {
  const C = MIXER_CONSTANTS;
  const center = Math.atan2(C.pivotZ, C.pivotX);
  let bMin = Infinity;
  let bMax = -Infinity;
  const rRes = 24;
  for (let ir = 0; ir <= rRes; ir++) {
    const rG = C.gateRMin + (ir / rRes) * (C.gateRMax - C.gateRMin);
    const pEnd = findWallCrossing(rG, C.gatePStart, 1.69);
    for (let ip = 0; ip <= 24; ip++) {
      const p0 = C.gatePStart + (ip / 24) * (pEnd - C.gatePStart);
      for (let deg = 0; deg <= C.gateMaxOpenDeg; deg += 1) {
        const [x, z] = pivotPoint(rG, p0 + (deg * Math.PI) / 180);
        const r = Math.hypot(x, z);
        if (r >= 1.68 && r <= 1.8) {
          const b = center + shortAngleDelta(center, Math.atan2(z, x));
          bMin = Math.min(bMin, b);
          bMax = Math.max(bMax, b);
        }
      }
    }
  }
  const margin = (1.5 * Math.PI) / 180;
  return { betaMin: bMin - margin, betaMax: bMax + margin };
}

export function betaInRange(beta: number, betaMin: number, betaMax: number): boolean {
  const mid = (betaMin + betaMax) * 0.5;
  const d = shortAngleDelta(mid, beta);
  return Math.abs(d) <= (betaMax - betaMin) * 0.5;
}

export function tagPart(root: THREE.Object3D, partId: PartId, skipHighlight = false): void {
  root.userData.partId = partId;
  root.traverse((obj) => {
    obj.userData.partId = partId;
    if (skipHighlight) obj.userData.skipSelectionHighlight = true;
    if ((obj as THREE.Mesh).isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });
}

function normalizeForMerge(srcGeo: THREE.BufferGeometry, matrix: THREE.Matrix4): THREE.BufferGeometry {
  const g = srcGeo.index ? srcGeo.toNonIndexed() : srcGeo.clone();
  g.applyMatrix4(matrix);
  if (!g.getAttribute('normal')) {
    g.computeVertexNormals();
  }
  const posAttr = g.getAttribute('position');
  if (!g.getAttribute('uv')) {
    g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(posAttr.count * 2), 2));
  }
  for (const key of Object.keys(g.attributes)) {
    if (key !== 'position' && key !== 'normal' && key !== 'uv') {
      g.deleteAttribute(key);
    }
  }
  return g;
}

/**
 * Collapses static sibling meshes under `root` into 1 merged Mesh per (material, partId, skipHighlight)
 * so 300+ bolts, fins, ribs, and wear tiles become ~10-15 draw calls with zero visual loss.
 * Meshes marked `userData.dynamicMesh = true` are left untouched in place.
 */
export function optimizeStaticGroup(root: THREE.Group, castShadowMajor = false): THREE.Group {
  root.updateMatrixWorld(true);
  const rootInv = root.matrixWorld.clone().invert();

  interface Bucket {
    material: THREE.Material;
    partId: PartId | undefined;
    skipHighlight: boolean;
    castShadow: boolean;
    geos: THREE.BufferGeometry[];
  }

  const buckets = new Map<string, Bucket>();
  const matIds = new Map<THREE.Material, number>();
  let nextMatId = 1;
  const toRemove: THREE.Mesh[] = [];

  root.traverse((obj) => {
    if (!(obj as THREE.Mesh).isMesh) return;
    const mesh = obj as THREE.Mesh;
    if (mesh.userData.dynamicMesh) return;
    if (Array.isArray(mesh.material)) return;

    const mat = mesh.material;
    let mid = matIds.get(mat);
    if (!mid) {
      mid = nextMatId++;
      matIds.set(mat, mid);
    }
    const partId = mesh.userData.partId as PartId | undefined;
    const skipHighlight = Boolean(mesh.userData.skipSelectionHighlight);
    const noShadow = Boolean(mesh.userData.noShadow);
    const key = `${mid}|${partId ?? ''}|${skipHighlight ? 1 : 0}|${noShadow ? 0 : 1}`;

    let bucket = buckets.get(key);
    if (!bucket) {
      bucket = {
        material: mat,
        partId,
        skipHighlight,
        castShadow: castShadowMajor && !noShadow,
        geos: []
      };
      buckets.set(key, bucket);
    }

    const relMatrix = rootInv.clone().multiply(mesh.matrixWorld);
    bucket.geos.push(normalizeForMerge(mesh.geometry, relMatrix));
    toRemove.push(mesh);
  });

  // Remove merged source meshes and prune empty non-dynamic groups
  for (const m of toRemove) {
    m.parent?.remove(m);
    m.geometry.dispose();
  }

  buckets.forEach((b) => {
    if (b.geos.length === 0) return;
    const merged = b.geos.length === 1 ? b.geos[0] : mergeGeometries(b.geos, false);
    if (!merged) return;
    if (b.geos.length > 1) {
      b.geos.forEach((g) => g.dispose());
    }
    const outMesh = new THREE.Mesh(merged, b.material);
    if (b.partId) outMesh.userData.partId = b.partId;
    if (b.skipHighlight) outMesh.userData.skipSelectionHighlight = true;
    outMesh.castShadow = b.castShadow;
    outMesh.receiveShadow = true;
    root.add(outMesh);
  });

  return root;
}

export function createHexBolt(
  radius: number,
  height: number,
  material: THREE.Material
): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, height, 6), material);
  m.userData.noShadow = true;
  return m;
}

export function createBoltRing(
  count: number,
  ringRadius: number,
  y: number,
  boltRadius: number,
  boltHeight: number,
  material: THREE.Material,
  startAngle = 0,
  endAngle = Math.PI * 2
): THREE.Group {
  const group = new THREE.Group();
  const full = Math.abs(endAngle - startAngle) >= Math.PI * 2 - 1e-4;
  const denom = full ? count : Math.max(1, count - 1);
  for (let i = 0; i < count; i++) {
    const t = i / denom;
    const a = startAngle + t * (endAngle - startAngle);
    const bolt = createHexBolt(boltRadius, boltHeight, material);
    bolt.position.set(Math.cos(a) * ringRadius, y, Math.sin(a) * ringRadius);
    group.add(bolt);
  }
  return group;
}

export function createHelicalSpring(
  coilRadius: number,
  wireRadius: number,
  length: number,
  turns: number,
  material: THREE.Material
): THREE.Mesh {
  const points: THREE.Vector3[] = [];
  const segments = turns * 12;
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const angle = t * turns * Math.PI * 2;
    const y = (t - 0.5) * length;
    points.push(
      new THREE.Vector3(Math.cos(angle) * coilRadius, y, Math.sin(angle) * coilRadius)
    );
  }
  const curve = new THREE.CatmullRomCurve3(points);
  const geo = new THREE.TubeGeometry(curve, segments, wireRadius, 6, false);
  return new THREE.Mesh(geo, material);
}

export function createIBeam(
  length: number,
  height: number,
  flangeWidth: number,
  thickness: number,
  material: THREE.Material
): THREE.Group {
  const grp = new THREE.Group();
  const topFlange = new THREE.Mesh(new THREE.BoxGeometry(length, thickness, flangeWidth), material);
  topFlange.position.y = (height - thickness) * 0.5;
  const botFlange = new THREE.Mesh(new THREE.BoxGeometry(length, thickness, flangeWidth), material);
  botFlange.position.y = -(height - thickness) * 0.5;
  const web = new THREE.Mesh(
    new THREE.BoxGeometry(length, height - thickness * 2, thickness),
    material
  );
  grp.add(topFlange, botFlange, web);
  return grp;
}

export function createHydraulicFitting(
  radius: number,
  length: number,
  material: THREE.Material
): THREE.Group {
  const grp = new THREE.Group();
  const hex = createHexBolt(radius * 1.45, length * 0.45, material);
  const ferrule = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius * 1.1, length * 0.65, 8),
    material
  );
  ferrule.position.y = length * 0.45;
  grp.add(hex, ferrule);
  return grp;
}

export function createChainLinkMesh(
  start: THREE.Vector3,
  end: THREE.Vector3,
  linkCount: number,
  material: THREE.Material
): THREE.Group {
  const grp = new THREE.Group();
  const dir = end.clone().sub(start);
  const dist = dir.length();
  if (dist < 0.02) return grp;

  const linkGeo = new THREE.TorusGeometry(0.018, 0.0045, 5, 10);
  linkGeo.scale(1.5, 0.85, 1);
  const quat = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(1, 0, 0),
    dir.clone().normalize()
  );

  for (let i = 0; i < linkCount; i++) {
    const t = (i + 0.5) / linkCount;
    const pos = start.clone().lerp(end, t);
    const link = new THREE.Mesh(linkGeo, material);
    link.position.copy(pos);
    link.quaternion.copy(quat);
    if (i % 2 === 1) link.rotateX(Math.PI / 2);
    grp.add(link);
  }
  return grp;
}

export function createHorizontalAnnularSector(
  rInner: number,
  rOuter: number,
  alphaStart: number,
  alphaEnd: number,
  thickness: number,
  material: THREE.Material,
  curveSegments = 36
): THREE.Mesh {
  const shape = new THREE.Shape();
  shape.moveTo(Math.cos(alphaStart) * rOuter, Math.sin(alphaStart) * rOuter);
  shape.absarc(0, 0, rOuter, alphaStart, alphaEnd, false);
  shape.lineTo(Math.cos(alphaEnd) * rInner, Math.sin(alphaEnd) * rInner);
  shape.absarc(0, 0, rInner, alphaEnd, alphaStart, true);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: false,
    curveSegments
  });
  geo.rotateX(-Math.PI / 2);
  return new THREE.Mesh(geo, material);
}

export function createCurvedWallSegment(
  rInner: number,
  rOuter: number,
  alphaStart: number,
  alphaEnd: number,
  height: number,
  material: THREE.Material,
  segments = 16
): THREE.Mesh {
  const shape = new THREE.Shape();
  shape.moveTo(Math.cos(alphaStart) * rOuter, Math.sin(alphaStart) * rOuter);
  shape.absarc(0, 0, rOuter, alphaStart, alphaEnd, false);
  shape.lineTo(Math.cos(alphaEnd) * rInner, Math.sin(alphaEnd) * rInner);
  shape.absarc(0, 0, rInner, alphaEnd, alphaStart, true);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: false,
    curveSegments: segments
  });
  geo.rotateX(-Math.PI / 2);
  return new THREE.Mesh(geo, material);
}
