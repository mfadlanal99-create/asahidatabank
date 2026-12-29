import * as THREE from 'three';
import {
  buildMaintenanceWorkshopProps,
  MaintenanceWorkerRig,
  type MaintenanceWorkshopProps,
  type WorkerPoseParams
} from './MaintenanceWorkerRig';
import {
  HEAD_PULLEY_SOP_STEPS,
  LOTO_POS,
  PART_SOP_META,
  TAIL_LOTO_POS,
  TAIL_PULLEY_SOP_STEPS,
  TAIL_TROLLEY_POS,
  TROLLEY_POS,
  getSopSteps,
  getSopTrolleyPos,
  type PartSopConfig,
  type SopPartId,
  type SopPlaybackMode,
  type SopStepSpec
} from './SopStepCatalog';

export {
  HEAD_PULLEY_SOP_STEPS,
  LOTO_POS,
  PART_SOP_META,
  TAIL_LOTO_POS,
  TAIL_PULLEY_SOP_STEPS,
  TAIL_TROLLEY_POS,
  TROLLEY_POS,
  getSopSteps,
  getSopTrolleyPos,
  type PartSopConfig,
  type SopPartId,
  type SopPlaybackMode,
  type SopStepSpec
};

export type SopAssetPhase =
  | 'PRE_EXTRACT'
  | 'EXTRACTING'
  | 'EXTRACTED_WAITING'
  | 'INSTALLING'
  | 'INSTALLED_NEW';

export interface SopEvaluationOutput {
  lotoLocked: boolean;
  tailSlackM: number;
  beltHeadLiftM: number;
  beltTailLiftM: number;
  beltCarryLiftM: number;
  beltRetLiftM: number;
  beltSpliceBridgeT: number;
  skirtLiftM: number;
  skirtRemoved: boolean;
  chocksPlaced: boolean;
  jackRaiseM: number;
  shuttleParkX: number;
  motorSlideZ: number;
  capLiftT: number;
  rcDetachT: number;
  wornDrumOffset: THREE.Vector3;
  wornDrumVisible: boolean;
  newDrumInHead: boolean;
  newDrumInTail: boolean;
  partOffset: THREE.Vector3;
  partRotZ?: number;
  partVisible: boolean;
  newPartInConveyor: boolean;
  assetPhase: SopAssetPhase;
  headDeflectorVisible: boolean;
  tailDeflectorVisible: boolean;
  completeTestRun: boolean;
  testRunDir: 1 | -1;
  boltBackoutM: number;
  cleanGlow: number;
}

export interface SopUiSnapshot {
  active: boolean;
  started: boolean;
  partId: SopPartId;
  stepIndex: number;
  totalSteps: number;
  stepProgress: number;
  playing: boolean;
  mode: SopPlaybackMode;
  speedMult: 1 | 2;
  awaitingUserAction: boolean;
  completed: boolean;
  step: SopStepSpec;
}

const X_HEAD = -3.0;
const X_TAIL = 3.0;
const Y_DRUM = 0.69;
const PB_Z = 0.535;
const TAIL_NUT_X = 2.576;
const TAIL_NUT_Y = 0.648;
const BEAM_UNDERSIDE_Y = 2.58;



function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpAngle(a: number, b: number, t: number): number {
  let d = b - a;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return a + d * t;
}

interface Waypoint {
  u: number;
  x: number;
  z: number;
  yaw?: number;
}

interface PathSample {
  x: number;
  z: number;
  yaw: number;
  walking: boolean;
  walkAmp: number;
  lookAhead: [number, number, number] | undefined;
}

/**
 * Smooth Catmull-Rom corner-rounded human locomotion evaluator with gentle ease-in/out
 * and look-ahead corner gaze.
 */
function evalHumanPath(pts: Waypoint[], u: number): PathSample {
  if (u <= pts[0].u) {
    const yaw = pts[0].yaw ?? Math.atan2(pts[1].x - pts[0].x, pts[1].z - pts[0].z);
    return { x: pts[0].x, z: pts[0].z, yaw, walking: false, walkAmp: 0, lookAhead: undefined };
  }
  const last = pts[pts.length - 1];
  if (u >= last.u) {
    const prev = pts[pts.length - 2];
    const yaw = last.yaw ?? Math.atan2(last.x - prev.x, last.z - prev.z);
    return { x: last.x, z: last.z, yaw, walking: false, walkAmp: 0, lookAhead: undefined };
  }

  let idx = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    if (u >= pts[i].u && u <= pts[i + 1].u) {
      idx = i;
      break;
    }
  }

  const p0 = pts[idx];
  const p1 = pts[idx + 1];
  const segDist = Math.hypot(p1.x - p0.x, p1.z - p0.z);
  if (segDist < 0.025) {
    const yaw = p1.yaw ?? p0.yaw ?? 0;
    return { x: p0.x, z: p0.z, yaw, walking: false, walkAmp: 0, lookAhead: undefined };
  }

  let runStart = idx;
  while (runStart > 0 && Math.hypot(pts[runStart].x - pts[runStart - 1].x, pts[runStart].z - pts[runStart - 1].z) >= 0.025) {
    runStart--;
  }
  let runEnd = idx + 1;
  while (
    runEnd < pts.length - 1 &&
    Math.hypot(pts[runEnd + 1].x - pts[runEnd].x, pts[runEnd + 1].z - pts[runEnd].z) >= 0.025
  ) {
    runEnd++;
  }

  const runU0 = pts[runStart].u;
  const runU1 = pts[runEnd].u;
  const rawRunFrac = Math.max(0, Math.min(1, (u - runU0) / Math.max(1e-4, runU1 - runU0)));
  const easedRunFrac = lerp(rawRunFrac, rawRunFrac * rawRunFrac * (3 - 2 * rawRunFrac), 0.36);

  const cumLen: number[] = [0];
  let totalRunLen = 0;
  for (let i = runStart; i < runEnd; i++) {
    totalRunLen += Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].z - pts[i].z);
    cumLen.push(totalRunLen);
  }

  const sampleAtArc = (sDist: number): { x: number; z: number } => {
    const clampedS = Math.max(0, Math.min(totalRunLen, sDist));
    let k = 0;
    for (let i = 0; i < cumLen.length - 1; i++) {
      if (clampedS >= cumLen[i] && clampedS <= cumLen[i + 1]) {
        k = i;
        break;
      }
    }
    const segL = Math.max(1e-4, cumLen[k + 1] - cumLen[k]);
    const lt = (clampedS - cumLen[k]) / segL;

    const a = pts[Math.max(runStart, runStart + k - 1)];
    const b = pts[runStart + k];
    const c = pts[runStart + k + 1];
    const d = pts[Math.min(runEnd, runStart + k + 2)];

    const tension = 0.28;
    const m0x = (c.x - a.x) * tension;
    const m0z = (c.z - a.z) * tension;
    const m1x = (d.x - b.x) * tension;
    const m1z = (d.z - b.z) * tension;

    const t2 = lt * lt;
    const t3 = t2 * lt;
    const h00 = 2 * t3 - 3 * t2 + 1;
    const h10 = t3 - 2 * t2 + lt;
    const h01 = -2 * t3 + 3 * t2;
    const h11 = t3 - t2;

    return {
      x: h00 * b.x + h10 * m0x + h01 * c.x + h11 * m1x,
      z: h00 * b.z + h10 * m0z + h01 * c.z + h11 * m1z
    };
  };

  const curArc = easedRunFrac * totalRunLen;
  const pos = sampleAtArc(curArc);
  const ahead = sampleAtArc(Math.min(totalRunLen, curArc + 0.24));
  const farAhead = sampleAtArc(Math.min(totalRunLen, curArc + 0.85));

  const tx = ahead.x - pos.x;
  const tz = ahead.z - pos.z;
  const moveYaw = Math.hypot(tx, tz) > 0.004 ? Math.atan2(tx, tz) : pts[runEnd].yaw ?? pts[runStart].yaw ?? 0;

  let yaw = moveYaw;
  const endStationYaw = pts[runEnd].yaw;
  const startStationYaw = pts[runStart].yaw;
  if (rawRunFrac > 0.82 && endStationYaw !== undefined) {
    yaw = lerpAngle(moveYaw, endStationYaw, smoothstep(0.82, 1.0, rawRunFrac));
  } else if (rawRunFrac < 0.14 && startStationYaw !== undefined) {
    yaw = lerpAngle(startStationYaw, moveYaw, smoothstep(0.0, 0.14, rawRunFrac));
  }

  const rampIn = smoothstep(0.0, 0.10, rawRunFrac);
  const rampOut = 1 - smoothstep(0.86, 1.0, rawRunFrac);
  const walkAmp = rampIn * rampOut;
  const lookAhead: [number, number, number] | undefined =
    rawRunFrac < 0.86 ? [farAhead.x, 1.42, farAhead.z] : undefined;

  return {
    x: pos.x,
    z: pos.z,
    yaw,
    walking: walkAmp > 0.05,
    walkAmp,
    lookAhead
  };
}

/**
 * Collision-free perimeter walkway wrapper around evalHumanPath.
 * Ensures any segment crossing between -Z and +Z inside the conveyor No-Go Zone
 * (X in (-3.75, +3.75)) automatically detours around wrapX (<= -4.35 or >= +4.35)
 * on safe outer Z lanes so workers NEVER walk through the conveyor, rails, or chute.
 */
function evalPerimeterWalk(pts: Waypoint[], u: number, wrapX?: number): PathSample {
  if (pts.length < 2) return evalHumanPath(pts, u);
  const safePts: Waypoint[] = [pts[0]];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    const crossesZ = (a.z > 0.1 && b.z < -0.1) || (a.z < -0.1 && b.z > 0.1);
    if (crossesZ) {
      const tZero = Math.abs(a.z) / Math.max(1e-4, Math.abs(a.z) + Math.abs(b.z));
      const xCross = lerp(a.x, b.x, tZero);
      if (xCross > -3.75 && xCross < 3.75) {
        const wx = wrapX ?? (xCross >= 0 ? 4.35 : -4.35);
        const zA = a.z >= 0 ? Math.max(1.22, a.z) : Math.min(-1.42, a.z);
        const zB = b.z >= 0 ? Math.max(1.22, b.z) : Math.min(-1.42, b.z);
        const d1 = Math.hypot(wx - a.x, zA - a.z);
        const d2 = Math.abs(zB - zA);
        const d3 = Math.hypot(b.x - wx, b.z - zB);
        const tot = Math.max(1e-4, d1 + d2 + d3);
        const du = b.u - a.u;
        safePts.push({ u: a.u + du * (d1 / tot), x: wx, z: zA });
        safePts.push({ u: a.u + du * ((d1 + d2) / tot), x: wx, z: zB });
      }
    }
    safePts.push(b);
  }
  return evalHumanPath(safePts, u);
}

function computeRatchetWrenchIK(
  boltPos: [number, number, number],
  workerSideZ: 1 | -1,
  phase: number,
  twoHanded = false
): {
  handR: [number, number, number];
  dirR: [number, number, number];
  handL?: [number, number, number];
  effort: number;
} {
  const u = ((phase / (Math.PI * 2)) % 1 + 1) % 1;
  const pullWave =
    u < 0.68
      ? smoothstep(0, 1, u / 0.68) * 2 - 1
      : 1 - smoothstep(0, 1, (u - 0.68) / 0.32) * 2;

  const swingAng = pullWave * (twoHanded ? 0.28 : 0.44);
  const handleOutX = twoHanded ? Math.sin(swingAng) * 0.28 : Math.sin(swingAng) * 0.78 - 0.22;
  const handleOutY = twoHanded ? 0.14 + 0.08 * pullWave : 0.08 + 0.02 * pullWave;
  const handleOutZ = workerSideZ * Math.cos(swingAng) * (twoHanded ? 0.90 : 0.92);
  const len = Math.hypot(handleOutX, handleOutY, handleOutZ);
  const ux = handleOutX / len;
  const uy = handleOutY / len;
  const uz = handleOutZ / len;

  const L_WRENCH = twoHanded ? 0.25 : 0.32;
  const sideShiftR = twoHanded ? workerSideZ * 0.08 : 0;
  const handR: [number, number, number] = [
    boltPos[0] + ux * L_WRENCH + sideShiftR,
    boltPos[1] + uy * L_WRENCH,
    boltPos[2] + uz * L_WRENCH
  ];
  const dirR: [number, number, number] = [-ux, -uy, -uz];
  const handL: [number, number, number] | undefined = twoHanded
    ? [
        boltPos[0] + ux * 0.20 - workerSideZ * 0.11,
        boltPos[1] + uy * 0.20 + 0.018,
        boltPos[2] + uz * 0.20
      ]
    : undefined;

  const effort = u < 0.68 ? 0.45 + 0.55 * Math.sin((u / 0.68) * Math.PI) : 0.15;
  return { handR, dirR, handL, effort };
}

/**
 * Hand-over-hand chain pulling IK along the actual (potentially angled) hanging hand-chain strand
 * so Partner stays safely in the open walkway outside the Service Trolley footprint!
 */
function computeChainHoistPullIK(
  gantryX: number,
  hoistZ: number,
  chainTiltRx: number,
  phase: number,
  pulling: boolean,
  chainSideX: 1 | -1 = 1
): {
  handL: [number, number, number];
  handR: [number, number, number];
  gripL: number;
  gripR: number;
  crouchDip: number;
  effort: number;
} {
  const pivotX = gantryX + chainSideX * 0.095;
  const pivotY = BEAM_UNDERSIDE_Y - 0.26; // 2.32 m
  const sinTilt = Math.sin(chainTiltRx); // negative tilt angles bottom toward -Z corridor!
  const cosTilt = Math.cos(chainTiltRx);

  const strandAtDist = (distDown: number, zSide: number): [number, number, number] => [
    pivotX,
    pivotY - distDown * cosTilt,
    hoistZ + zSide - distDown * sinTilt
  ];

  if (!pulling) {
    return {
      handR: strandAtDist(0.86, chainSideX * -0.035),
      handL: strandAtDist(1.02, chainSideX * 0.035),
      gripR: 0.78,
      gripL: 0.72,
      crouchDip: 0.08,
      effort: 0.2
    };
  }

  const evalHand = (p: number): { pos: [number, number, number]; grip: number; pullLoad: number } => {
    const u = ((p / (Math.PI * 2)) % 1 + 1) % 1;
    if (u < 0.54) {
      const s = smoothstep(0, 1, u / 0.54);
      const dDown = lerp(0.64, 1.16, s);
      return {
        pos: strandAtDist(dDown, chainSideX * -0.035),
        grip: 0.98,
        pullLoad: Math.sin(s * Math.PI)
      };
    } else {
      const s = smoothstep(0, 1, (u - 0.54) / 0.46);
      const dDown = lerp(1.16, 0.64, s);
      const clearOut = chainSideX * Math.sin(s * Math.PI) * 0.055;
      const base = strandAtDist(dDown, chainSideX * -0.035);
      return {
        pos: [base[0] + clearOut, base[1], base[2] + clearOut * 0.5],
        grip: 0.18,
        pullLoad: 0
      };
    }
  };

  const rH = evalHand(phase);
  const lH = evalHand(phase + Math.PI);
  const effort = Math.max(rH.pullLoad, lH.pullLoad);

  return {
    handR: rH.pos,
    handL: lH.pos,
    gripR: rH.grip,
    gripL: lH.grip,
    crouchDip: 0.07 + effort * 0.10,
    effort: 0.35 + effort * 0.6
  };
}

/** Compute left & right world hand targets aligned to the worker's facing yaw so arms never cross. */
function twoHandTargetsForYaw(
  cx: number,
  cy: number,
  cz: number,
  yaw: number,
  halfSep: number
): { handL: [number, number, number]; handR: [number, number, number] } {
  const lx = Math.cos(yaw) * halfSep;
  const lz = -Math.sin(yaw) * halfSep;
  return {
    handL: [cx + lx, cy + 0.01, cz + lz],
    handR: [cx - lx, cy - 0.01, cz - lz]
  };
}

/**
 * Apply hands-on cargo guiding ONLY while the load is within safe corridor arm reach
 * (|cargoZ| <= 1.72 m). Once hoisted over the Service Trolley, workers stay outside the
 * trolley footprint and transition smoothly to a spotting posture (no rubber-band arms!).
 */
function applyCargoGuideHands(
  pose: WorkerPoseParams,
  cargoX: number,
  cargoY: number,
  cargoZ: number,
  workerSideZ: 1 | -1,
  halfDepth: number,
  xBias: number,
  halfSep: number,
  yOffset = -0.02
): void {
  const absZ = Math.abs(cargoZ);
  pose.lookTarget = [cargoX, cargoY, cargoZ];
  if (absZ <= 1.74) {
    const faceZ = cargoZ + workerSideZ * halfDepth;
    const dist = Math.hypot(cargoX + xBias - pose.x, faceZ - pose.z);
    if (dist <= 0.62) {
      const h = twoHandTargetsForYaw(
        cargoX + xBias,
        Math.max(0.32, Math.min(1.52, cargoY + yOffset)),
        faceZ,
        pose.yaw,
        halfSep
      );
      pose.handTargetL = h.handL;
      pose.handTargetR = h.handR;
      pose.gripL = 0.74;
      pose.gripR = 0.74;
      pose.effort = 0.55;
      return;
    }
  }
  // Load is hoisted over trolley or too far for direct touch -> clear spotting posture!
  pose.handTargetL = undefined;
  pose.handTargetR = undefined;
  pose.armL = [0.06, 0.12, -0.26];
  pose.armR = [-0.28, -0.10, -0.46];
  pose.gripL = 0.25;
  pose.gripR = 0.35;
  pose.effort = 0.15;
}

export class HeadPulleyReplacementSOP {
  public readonly props: MaintenanceWorkshopProps;
  public readonly workerLead = new MaintenanceWorkerRig('lead');
  public readonly workerPartner = new MaintenanceWorkerRig('partner');
  public readonly newOemDrumGroup = new THREE.Group();
  public readonly removedWornDrumGroup = new THREE.Group();
  public readonly newAltCargoGroup = new THREE.Group();
  public readonly oldAltCargoGroup = new THREE.Group();

  public partId: SopPartId = 'head_pulley';
  public active = false;
  public started = false;
  public stepIndex = 0;
  public stepProgress = 0;
  public playing = false;
  public mode: SopPlaybackMode = 'auto';
  public speedMult: 1 | 2 = 1;
  public awaitingUserAction = false;
  public completed = false;

  public onStateChanged?: (snap: SopUiSnapshot) => void;
  public onCameraRequest?: (pose: { pos: [number, number, number]; target: [number, number, number] }) => void;
  public onCompletedRestore?: () => void;

  private readonly tmpVec = new THREE.Vector3();
  private readonly tmpPartVec = new THREE.Vector3();
  private readonly headFreshMat: THREE.Material;
  private readonly headWornMat: THREE.Material;
  private readonly tailFreshMat: THREE.Material;
  private readonly tailWornMat: THREE.Material;
  private readonly machinedMatRef: THREE.Material;
  private readonly castIronMatRef: THREE.Material;
  private readonly newDrumShellMesh: THREE.Mesh;
  private readonly wornDrumShellMesh: THREE.Mesh;
  private readonly newHeadShaftMesh: THREE.Mesh;
  private readonly wornHeadShaftMesh: THREE.Mesh;
  private readonly newTailShaftMesh: THREE.Mesh;
  private readonly wornTailShaftMesh: THREE.Mesh;
  private builtCargoKind: PartSopConfig['cargoKind'] | null = null;
  private lastUiEmit = -1;

  constructor(
    freshLagMat: THREE.Material,
    wornLagMat: THREE.Material,
    machinedMat: THREE.Material,
    castIronMat: THREE.Material,
    drumR: number,
    drumW: number,
    freshTailMat: THREE.Material = freshLagMat,
    wornTailMat: THREE.Material = wornLagMat
  ) {
    this.headFreshMat = freshLagMat;
    this.headWornMat = wornLagMat;
    this.tailFreshMat = freshTailMat;
    this.tailWornMat = wornTailMat;
    this.machinedMatRef = machinedMat;
    this.castIronMatRef = castIronMat;

    this.props = buildMaintenanceWorkshopProps();
    this.props.root.visible = false;
    this.props.root.add(this.workerLead.group, this.workerPartner.group);

    this.props.trolleyGroup.position.copy(TROLLEY_POS);
    this.props.lotoPedestalGroup.position.copy(LOTO_POS);
    this.props.gantryGroup.position.set(X_HEAD, 0, 0);

    const makeDrum = (
      lagMat: THREE.Material
    ): {
      grp: THREE.Group;
      shell: THREE.Mesh;
      headShaft: THREE.Mesh;
      tailShaft: THREE.Mesh;
    } => {
      const grp = new THREE.Group();
      const spin = new THREE.Group();
      spin.rotation.x = Math.PI / 2;
      const shell = new THREE.Mesh(new THREE.CylinderGeometry(drumR, drumR, drumW, 32, 4), lagMat);
      shell.castShadow = true;
      const headShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.505, 16), machinedMat);
      headShaft.position.y = -0.1375;
      const tailShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.26, 16), machinedMat);
      tailShaft.visible = false;
      [-1, 1].forEach((s) => {
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.016, 16), castIronMat);
        cap.position.y = s * (drumW * 0.5 + 0.004);
        spin.add(cap);
      });
      spin.add(shell, headShaft, tailShaft);
      grp.add(spin);
      return { grp, shell, headShaft, tailShaft };
    };

    const newDrum = makeDrum(freshLagMat);
    const wornDrum = makeDrum(wornLagMat);
    this.newDrumShellMesh = newDrum.shell;
    this.wornDrumShellMesh = wornDrum.shell;
    this.newHeadShaftMesh = newDrum.headShaft;
    this.wornHeadShaftMesh = wornDrum.headShaft;
    this.newTailShaftMesh = newDrum.tailShaft;
    this.wornTailShaftMesh = wornDrum.tailShaft;

    this.newOemDrumGroup.add(newDrum.grp);
    this.removedWornDrumGroup.add(wornDrum.grp);
    this.removedWornDrumGroup.visible = false;
    this.newAltCargoGroup.visible = false;
    this.oldAltCargoGroup.visible = false;
    this.props.root.add(
      this.newOemDrumGroup,
      this.removedWornDrumGroup,
      this.newAltCargoGroup,
      this.oldAltCargoGroup
    );
  }

  private ensureAltCargo(kind: PartSopConfig['cargoKind']): void {
    if (kind === 'head_drum' || kind === 'tail_drum') {
      this.newAltCargoGroup.visible = false;
      this.oldAltCargoGroup.visible = false;
      return;
    }
    if (this.builtCargoKind === kind) return;
    this.builtCargoKind = kind;
    this.newAltCargoGroup.clear();
    this.oldAltCargoGroup.clear();

    const buildPair = (isWorn: boolean): THREE.Group => {
      const g = new THREE.Group();
      const steelMat = new THREE.MeshStandardMaterial({
        color: isWorn ? 0x7c5a46 : 0xe2e8f0,
        roughness: isWorn ? 0.72 : 0.36,
        metalness: isWorn ? 0.45 : 0.65
      });
      const sewMat = new THREE.MeshStandardMaterial({
        color: isWorn ? 0x294466 : 0x1d4ed8,
        roughness: isWorn ? 0.62 : 0.36,
        metalness: 0.45
      });
      const rubberMat = new THREE.MeshStandardMaterial({
        color: isWorn ? 0x3b2f2a : 0x1e2228,
        roughness: 0.88,
        metalness: 0.05
      });
      const darkMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.48, metalness: 0.6 });

      if (kind === 'belt_roll') {
        const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.80, 26), rubberMat);
        roll.rotation.x = Math.PI / 2;
        const core = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.98, 14), steelMat);
        core.rotation.x = Math.PI / 2;
        const rimF = new THREE.Mesh(new THREE.CylinderGeometry(0.243, 0.243, 0.012, 26), darkMat);
        rimF.rotation.x = Math.PI / 2;
        rimF.position.z = 0.398;
        const rimB = rimF.clone();
        rimB.position.z = -0.398;
        g.add(roll, core, rimF, rimB);
      } else if (kind === 'mast') {
        const post = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.055, 0.055), steelMat);
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.24), steelMat);
        arm.position.set(0.56, 0, -0.12);
        g.add(post, arm);
      } else if (kind === 'skirt') {
        const plate = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.02, 0.28), steelMat);
        const strip = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.015, 0.09), rubberMat);
        strip.position.set(0, 0.014, 0.12);
        g.add(plate, strip);
      } else if (kind === 'carry_station') {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.045, 0.96), darkMat);
        const rMid = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.28, 16), steelMat);
        rMid.rotation.x = Math.PI / 2;
        rMid.position.y = 0.08;
        [-0.3, 0.3].forEach((sz) => {
          const rw = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.26, 16), steelMat);
          rw.rotation.x = Math.PI / 2 - Math.sign(sz) * 0.61;
          rw.position.set(0, 0.14, sz);
          g.add(rw);
        });
        g.add(bar, rMid);
      } else if (kind === 'return_roller') {
        const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.86, 18), steelMat);
        drum.rotation.x = Math.PI / 2;
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.06, 12), this.machinedMatRef);
        shaft.rotation.x = Math.PI / 2;
        g.add(drum, shaft);
      } else if (kind === 'belt_motor' || kind === 'travel_motor') {
        const box = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.25, 0.20), sewMat);
        const body = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.36, 18), sewMat);
        if (kind === 'belt_motor') {
          body.rotation.z = Math.PI / 2;
          body.position.set(0.28, 0.02, 0);
        } else {
          body.position.set(0, 0.24, 0);
        }
        g.add(box, body);
      } else if (kind === 'wheelset') {
        const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 1.06, 16), this.machinedMatRef);
        axle.rotation.x = Math.PI / 2;
        g.add(axle);
        [-0.44, 0.44].forEach((wz) => {
          const isFlanged = wz > 0; // +Z double-flanged guide wheel; -Z plain flangeless wheel (SP81515010)
          const w = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, isFlanged ? 0.055 : 0.072, 20), steelMat);
          w.rotation.x = Math.PI / 2;
          w.position.z = wz;
          g.add(w);
          if (isFlanged) {
            const fl = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.018, 20), darkMat);
            fl.rotation.x = Math.PI / 2;
            fl.position.z = wz;
            g.add(fl);
          }
        });
      } else if (kind === 'rail_seg') {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.09, 0.06), steelMat);
        const head = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.025, 0.045), darkMat);
        head.position.y = 0.05;
        g.add(bar, head);
      } else if (kind === 'guides_trc') {
        const sw = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.10), darkMat);
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.18, 0.02), this.castIronMatRef);
        arm.position.set(0.06, 0.10, 0);
        const gr = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.14, 14), steelMat);
        gr.position.set(-0.14, 0.04, 0);
        g.add(sw, arm, gr);
      }
      g.traverse((o) => {
        if ((o as THREE.Mesh).isMesh) o.castShadow = true;
      });
      return g;
    };

    this.newAltCargoGroup.add(buildPair(false));
    this.oldAltCargoGroup.add(buildPair(true));
  }

  public start(partIdOrMode: SopPartId | SopPlaybackMode = 'head_pulley', maybeMode: SopPlaybackMode = 'auto'): void {
    const isPart = partIdOrMode in PART_SOP_META;
    const nextPart: SopPartId = isPart ? (partIdOrMode as SopPartId) : 'head_pulley';
    const mode: SopPlaybackMode = isPart ? maybeMode : (partIdOrMode as SopPlaybackMode);

    this.partId = nextPart;
    const meta = PART_SOP_META[nextPart];
    const isDrum = meta.cargoKind === 'head_drum' || meta.cargoKind === 'tail_drum';
    const isTailDrum = meta.cargoKind === 'tail_drum';

    this.newOemDrumGroup.rotation.set(0, 0, 0);
    this.removedWornDrumGroup.rotation.set(0, 0, 0);
    this.newAltCargoGroup.rotation.set(0, 0, 0);
    this.oldAltCargoGroup.rotation.set(0, 0, 0);

    if (isDrum) {
      this.newDrumShellMesh.material = isTailDrum ? this.tailFreshMat : this.headFreshMat;
      this.wornDrumShellMesh.material = isTailDrum ? this.tailWornMat : this.headWornMat;
      this.newHeadShaftMesh.visible = !isTailDrum;
      this.wornHeadShaftMesh.visible = !isTailDrum;
      this.newTailShaftMesh.visible = isTailDrum;
      this.wornTailShaftMesh.visible = isTailDrum;
      this.newAltCargoGroup.visible = false;
      this.oldAltCargoGroup.visible = false;
    } else {
      this.newOemDrumGroup.visible = false;
      this.removedWornDrumGroup.visible = false;
      this.ensureAltCargo(meta.cargoKind);
    }

    this.props.trolleyGroup.position.copy(meta.trolleyPos);
    this.props.setTrolleyChocksVisible(isDrum || nextPart === 'belt');
    this.props.lotoPedestalGroup.position.copy(meta.lotoPos);
    this.props.gantryGroup.visible = meta.gantryVisible;
    this.props.gantryGroup.position.set(meta.gantryX, 0, 0);
    this.props.gantryGroup.rotation.y = meta.gantryYaw;
    this.props.hoistHandChainLoop.position.x = isTailDrum ? -0.09 : 0.09;

    this.props.wheelChocksGroup.visible = false;
    const chockZ = nextPart === 'frame' || nextPart === 'travel_motor' ? -0.74 : 0.74;
    const chockX = nextPart === 'wheels' || nextPart === 'rails' ? -2.0 : 2.0;
    this.props.wheelChocksGroup.position.set(chockX, 0, chockZ);

    this.props.beltStandGroup.visible = false;
    this.props.beltFeedStrapMesh.visible = false;
    this.props.beltClampsGroup.visible = false;
    this.props.spliceTableGroup.visible = false;
    this.props.spliceSeamGroup.visible = false;
    this.props.spliceCutLineGroup.visible = false;

    this.props.hydJackGroup.visible = meta.useJack;
    this.props.hydJackGroup.position.set(2.0, 0, 0.44);
    this.props.hydJackRam.scale.y = 0.16 / 0.12;
    this.props.hydJackRam.position.y = 0.23;

    this.active = true;
    this.started = false;
    this.mode = mode;
    this.stepIndex = 0;
    this.stepProgress = 0;
    this.completed = false;
    this.playing = false;
    this.awaitingUserAction = true;
    this.workerLead.resetSmoothing();
    this.workerPartner.resetSmoothing();
    this.props.root.visible = true;
    this.emitUi(true);
    this.onCameraRequest?.(meta.stagedCamera);
  }

  public beginWork(): void {
    if (!this.active) return;
    this.started = true;
    this.completed = false;
    this.stepIndex = 0;
    this.stepProgress = 0;
    this.playing = true;
    this.awaitingUserAction = false;
    this.onCameraRequest?.(getSopSteps(this.partId)[0].cameraPose);
    this.emitUi(true);
  }

  public stop(): void {
    this.active = false;
    this.started = false;
    this.playing = false;
    this.awaitingUserAction = false;
    this.newOemDrumGroup.rotation.set(0, 0, 0);
    this.removedWornDrumGroup.rotation.set(0, 0, 0);
    this.newAltCargoGroup.rotation.set(0, 0, 0);
    this.oldAltCargoGroup.rotation.set(0, 0, 0);
    this.props.setTrolleyChocksVisible(true);
    this.props.beltStandGroup.visible = false;
    this.props.beltFeedStrapMesh.visible = false;
    this.props.beltClampsGroup.visible = false;
    this.props.spliceTableGroup.visible = false;
    this.props.spliceSeamGroup.visible = false;
    this.props.spliceCutLineGroup.visible = false;
    this.props.root.visible = false;
    this.emitUi(true);
  }

  public setMode(mode: SopPlaybackMode): void {
    this.mode = mode;
    if (!this.started) {
      this.emitUi(true);
      return;
    }
    if (mode === 'auto') {
      this.awaitingUserAction = false;
      this.playing = !this.completed;
    } else {
      this.playing = false;
      if (this.stepProgress < 0.99) {
        this.awaitingUserAction = true;
      }
    }
    this.emitUi(true);
  }

  public togglePlay(): void {
    if (!this.active) return;
    if (!this.started) {
      this.beginWork();
      return;
    }
    if (this.completed) {
      this.beginWork();
      return;
    }
    this.playing = !this.playing;
    if (this.playing) this.awaitingUserAction = false;
    this.emitUi(true);
  }

  public triggerInteractiveStep(): void {
    if (!this.active) return;
    if (!this.started) {
      this.beginWork();
      return;
    }
    if (this.completed) {
      this.beginWork();
      return;
    }
    const steps = getSopSteps(this.partId);
    if (this.stepProgress >= 0.99 && this.stepIndex < steps.length - 1) {
      this.goToStep(this.stepIndex + 1, true);
      this.awaitingUserAction = false;
      this.playing = true;
    } else {
      this.awaitingUserAction = false;
      this.playing = true;
    }
    this.emitUi(true);
  }

  public goToStep(idx: number, autoRun = this.mode === 'auto'): void {
    const steps = getSopSteps(this.partId);
    const clamped = Math.max(0, Math.min(steps.length - 1, idx));
    this.started = true;
    this.stepIndex = clamped;
    this.stepProgress = 0;
    this.completed = false;
    this.playing = autoRun;
    this.awaitingUserAction = !autoRun;
    this.onCameraRequest?.(steps[clamped].cameraPose);
    this.emitUi(true);
  }

  public setSpeed(mult: 1 | 2): void {
    this.speedMult = mult;
    this.emitUi(true);
  }

  public getUiSnapshot(): SopUiSnapshot {
    const steps = getSopSteps(this.partId);
    return {
      active: this.active,
      started: this.started,
      partId: this.partId,
      stepIndex: this.stepIndex,
      totalSteps: steps.length,
      stepProgress: this.stepProgress,
      playing: this.playing,
      mode: this.mode,
      speedMult: this.speedMult,
      awaitingUserAction: this.awaitingUserAction,
      completed: this.completed,
      step: steps[this.stepIndex]
    };
  }

  private emitUi(force = false): void {
    const now = performance.now();
    if (!force && now - this.lastUiEmit < 75) return;
    this.lastUiEmit = now;
    this.onStateChanged?.(this.getUiSnapshot());
  }

  private positionGantryHoist(
    gantryX: number,
    hoistZ: number,
    hookWorldY: number,
    showSlings: boolean,
    chainPullActive: boolean,
    chainTiltRx: number,
    elapsed: number
  ): void {
    const yawSign = this.props.gantryGroup.rotation.y !== 0 ? -1 : 1;
    this.props.gantryGroup.position.set(gantryX, 0, 0);
    this.props.gantryTrolleyGroup.position.set(0, BEAM_UNDERSIDE_Y, hoistZ * yawSign);

    const chainTopLocalY = -0.31;
    const hookLocalY = Math.min(chainTopLocalY - 0.14, hookWorldY - BEAM_UNDERSIDE_Y);
    const cableLen = Math.max(0.12, chainTopLocalY - hookLocalY);

    this.props.hoistHookGroup.position.set(0, hookLocalY, 0);
    this.props.hoistHookGroup.visible = showSlings;
    this.props.hoistLoadChainMesh.position.set(0, hookLocalY + cableLen * 0.5, 0);
    this.props.hoistLoadChainMesh.scale.set(1, cableLen, 1);

    if (chainPullActive) {
      this.props.handChainTexture.offset.y = (elapsed * 1.35) % 1;
      this.props.hoistHandChainLoop.rotation.z = Math.sin(elapsed * 7.2) * 0.022;
      this.props.hoistHandChainLoop.rotation.x = chainTiltRx * yawSign + Math.cos(elapsed * 5.4) * 0.015;
    } else {
      this.props.hoistHandChainLoop.rotation.set(chainTiltRx * yawSign, 0, 0);
    }
  }

  public update(dt: number, elapsed: number): SopEvaluationOutput {
    const out: SopEvaluationOutput = {
      lotoLocked: false,
      tailSlackM: 0,
      beltHeadLiftM: 0,
      beltTailLiftM: 0,
      beltCarryLiftM: 0,
      beltRetLiftM: 0,
      beltSpliceBridgeT: 0,
      skirtLiftM: 0,
      skirtRemoved: false,
      chocksPlaced: false,
      jackRaiseM: 0,
      shuttleParkX: 0,
      motorSlideZ: 0,
      capLiftT: 0,
      rcDetachT: 0,
      wornDrumOffset: this.tmpVec.set(0, 0, 0),
      wornDrumVisible: true,
      newDrumInHead: false,
      newDrumInTail: false,
      partOffset: this.tmpPartVec.set(0, 0, 0),
      partRotZ: 0,
      partVisible: true,
      newPartInConveyor: false,
      assetPhase: 'PRE_EXTRACT',
      headDeflectorVisible: true,
      tailDeflectorVisible: true,
      completeTestRun: false,
      testRunDir: 1,
      boltBackoutM: 0,
      cleanGlow: 0
    };

    if (!this.active) return out;

    const steps = getSopSteps(this.partId);
    const spec = steps[this.stepIndex];
    if (this.started && this.playing && !this.awaitingUserAction && !this.completed) {
      this.stepProgress += (dt * this.speedMult) / spec.durationSec;
      if (this.stepProgress >= 1) {
        this.stepProgress = 1;
        if (this.stepIndex < steps.length - 1) {
          if (this.mode === 'auto') {
            this.stepIndex += 1;
            this.stepProgress = 0;
            this.onCameraRequest?.(steps[this.stepIndex].cameraPose);
          } else {
            this.playing = false;
            this.awaitingUserAction = true;
          }
        } else {
          this.playing = false;
          this.completed = true;
          this.onCompletedRestore?.();
        }
      }
      this.emitUi(false);
    }

    if (this.partId === 'head_pulley') {
      // Fall through to Head Pulley SOP below
    } else if (this.partId === 'tail_pulley') {
      return this.updateTailPulleySOP(dt, elapsed, out);
    } else if (this.partId === 'belt') {
      return this.evaluateBeltSOP(dt, elapsed, out);
    } else if (this.partId === 'wheels') {
      return this.evaluateWheelsetSOP(dt, elapsed, out);
    } else if (this.partId === 'carry_idlers' || this.partId === 'return_rollers' || this.partId === 'guides_trc') {
      return this.evaluateCartAssemblySOP(dt, elapsed, out);
    } else {
      return this.evaluateSideGantrySOP(dt, elapsed, out);
    }

    const s = this.stepIndex;
    const t = this.started ? this.stepProgress : 0;

    // ── Machine & Rigging Deterministic State ──
    const lotoDone = this.started && (s > 0 || (s === 0 && t > 0.68));
    const lotoCleared = this.started && s === 6 && t > 0.84;
    out.lotoLocked = lotoDone && !lotoCleared;

    this.props.lotoPadlockGroup.visible = out.lotoLocked;
    this.props.lotoHandleGroup.rotation.z = out.lotoLocked ? -Math.PI * 0.45 : 0;
    if (out.lotoLocked) {
      this.props.lotoLedMat.color.setHex(0xef4444);
      this.props.lotoLedMat.emissive.setHex(0x991b1b);
    } else {
      this.props.lotoLedMat.color.setHex(0x22c55e);
      this.props.lotoLedMat.emissive.setHex(0x16a34a);
    }

    let slackFrac = 0;
    if (this.started) {
      if (s === 1) slackFrac = smoothstep(0.52, 0.96, t);
      else if (s >= 2 && s <= 5) slackFrac = 1;
      else if (s === 6) slackFrac = 1 - smoothstep(0.47, 0.63, t);
    }
    out.tailSlackM = slackFrac * 0.075;

    if (this.started) {
      if (s === 2) {
        out.boltBackoutM = smoothstep(0.34, 0.60, t) * 0.032;
        out.capLiftT = smoothstep(0.60, 0.92, t);
        out.motorSlideZ = -smoothstep(0.62, 0.94, t) * 0.28;
      } else if (s >= 3 && s <= 5) {
        out.boltBackoutM = 0.032;
        out.capLiftT = 1;
        out.motorSlideZ = -0.28;
      } else if (s === 6) {
        out.motorSlideZ = -(1 - smoothstep(0.03, 0.16, t)) * 0.28;
        out.capLiftT = 1 - smoothstep(0.04, 0.20, t);
        out.boltBackoutM = (1 - smoothstep(0.16, 0.32, t)) * 0.032;
      }

      if (s === 3) out.beltHeadLiftM = smoothstep(0.05, 0.20, t) * 0.068;
      else if (s === 4) out.beltHeadLiftM = 0.068;
      else if (s === 5) out.beltHeadLiftM = (1 - smoothstep(0.80, 0.96, t)) * 0.068;

      out.cleanGlow = s === 4 ? Math.sin(smoothstep(0.25, 0.92, t) * Math.PI) : 0;
      out.completeTestRun = s === 6 && t >= 0.88;
      out.headDeflectorVisible = s < 2 || (s === 2 && t < 0.60) || (s === 6 && t >= 0.22);
    }

    out.assetPhase = !this.started || s < 3
      ? 'PRE_EXTRACT'
      : s === 3
        ? 'EXTRACTING'
        : s === 4
          ? 'EXTRACTED_WAITING'
          : s === 5
            ? 'INSTALLING'
            : 'INSTALLED_NEW';

    // ── Worn & New OEM Pulley Trajectories ──
    const trolleyNewWorld = new THREE.Vector3(-0.36, 0.74 + 0.22, 0).add(TROLLEY_POS);
    const trolleyOldWorld = new THREE.Vector3(0.36, 0.74 + 0.22, 0).add(TROLLEY_POS);
    const headWorld = new THREE.Vector3(X_HEAD, Y_DRUM, 0);
    const sideClearZ = 1.08;

    if (!this.started || s < 3) {
      out.wornDrumOffset.set(0, 0, 0);
    } else if (s === 3) {
      const pSlide = smoothstep(0.16, 0.44, t);
      const pUp = smoothstep(0.44, 0.62, t);
      const pTrolley = smoothstep(0.60, 0.82, t);
      const pDown = smoothstep(0.82, 0.96, t);
      const curX = lerp(headWorld.x, trolleyOldWorld.x, pTrolley);
      const curZ = lerp(lerp(headWorld.z, sideClearZ, pSlide), trolleyOldWorld.z, pTrolley);
      const curY = lerp(headWorld.y + pSlide * 0.015, 1.38, pUp) - pDown * (1.38 - trolleyOldWorld.y);
      out.wornDrumOffset.set(curX - headWorld.x, curY - headWorld.y, curZ - headWorld.z);
    } else {
      out.wornDrumOffset.subVectors(trolleyOldWorld, headWorld);
    }

    if (!this.started || s < 5) {
      this.newOemDrumGroup.position.copy(trolleyNewWorld);
      this.newOemDrumGroup.visible = true;
      this.removedWornDrumGroup.visible = false;
    } else if (s === 5) {
      const pUp = smoothstep(0.14, 0.30, t);
      const pTrolley = smoothstep(0.28, 0.56, t);
      const pLower = smoothstep(0.56, 0.72, t);
      const pSlideIn = smoothstep(0.72, 0.95, t);
      const curX = lerp(trolleyNewWorld.x, headWorld.x, pTrolley);
      const curZ = lerp(lerp(trolleyNewWorld.z, sideClearZ, pTrolley), headWorld.z, pSlideIn);
      const curY =
        lerp(trolleyNewWorld.y, 1.38, pUp) - pLower * (1.38 - (headWorld.y + 0.015)) - pSlideIn * 0.015;
      this.newOemDrumGroup.position.set(curX, curY, curZ);
      this.newOemDrumGroup.visible = true;
      this.removedWornDrumGroup.visible = false;
    } else {
      // New OEM drum is now installed in conveyor head; keep removed worn drum visibly resting on Service Trolley!
      this.newOemDrumGroup.visible = false;
      this.removedWornDrumGroup.position.copy(trolleyOldWorld);
      this.removedWornDrumGroup.visible = true;
      out.newDrumInHead = true;
      out.wornDrumVisible = false;
    }

    // ── Overhead Mobile Gantry Crane & Safe Angled Hand-Chain Tracking ──
    let gantryX = X_HEAD;
    let hoistZ = 1.72;
    let hookY = 2.16;
    let chainPulling = false;
    let partnerPullActive = false;

    if (!this.started || s < 3) {
      gantryX = X_HEAD;
      hoistZ = 1.72;
      hookY = 2.16;
    } else if (s === 3) {
      const drumWorld = new THREE.Vector3().copy(headWorld).add(out.wornDrumOffset);
      const rigT = smoothstep(0.0, 0.16, t);
      gantryX = drumWorld.x;
      hoistZ = lerp(1.72, drumWorld.z, rigT);
      hookY = Math.min(2.17, lerp(2.16, drumWorld.y + 0.39, rigT));
      partnerPullActive = t >= 0.36;
      chainPulling = this.playing && t > 0.38 && t < 0.96;
    } else if (s === 4) {
      const clearT = smoothstep(0.0, 0.28, t);
      gantryX = lerp(trolleyOldWorld.x, X_HEAD, clearT);
      hoistZ = lerp(trolleyOldWorld.z, 1.35, clearT);
      hookY = Math.min(2.17, lerp(1.36, 2.16, clearT));
    } else if (s === 5) {
      const rigT = smoothstep(0.0, 0.14, t);
      const np = this.newOemDrumGroup.position;
      gantryX = lerp(X_HEAD, np.x, rigT);
      hoistZ = lerp(1.35, np.z, rigT);
      hookY = Math.min(2.17, lerp(2.16, np.y + 0.39, rigT));
      partnerPullActive = t >= 0.24;
      chainPulling = this.playing && t > 0.24 && t < 0.94;
    } else {
      const parkT = smoothstep(0.0, 0.25, t);
      gantryX = X_HEAD;
      hoistZ = lerp(0, 1.72, parkT);
      hookY = Math.min(2.17, lerp(1.12, 2.16, parkT));
    }

    // When hoistZ rolls over the Service Trolley (z > 1.66 m), angle the flexible hand-chain loop (+Rx swings -Y bottom toward -Z corridor!)
    const chainPullZ = Math.min(1.66, hoistZ);
    const chainTiltRx = partnerPullActive ? Math.atan2(hoistZ - chainPullZ, 1.05) : 0;
    this.positionGantryHoist(gantryX, hoistZ, hookY, true, chainPulling, chainTiltRx, elapsed);

    // ── 2-Person Biomechanical Crew Choreography (100% C0/C1 Continuous Across All 7 Steps!) ──
    const leadLookCycle = Math.sin(elapsed * 0.75);
    const partnerLookCycle = Math.cos(elapsed * 0.65);

    const leadPose: WorkerPoseParams = {
      x: -2.14,
      z: 1.42,
      yaw: -2.12,
      lookTarget: leadLookCycle > 0.25 ? [-1.44, 1.56, 1.06] : [-3.0, 0.72, 0.18],
      toolL: 'none',
      toolR: 'none',
      armR: [-0.24 + Math.sin(elapsed * 1.5) * 0.06, -0.10, -0.46],
      armL: [0.06, 0.10, -0.22],
      breathPhase: elapsed * 2.0
    };

    const partnerPose: WorkerPoseParams = {
      x: -1.44,
      z: 1.20,
      yaw: -2.38,
      lookTarget: partnerLookCycle > 0.2 ? [-2.14, 1.58, 1.42] : [-1.58, 1.14, 1.08],
      toolL: 'clipboard',
      toolR: 'pen',
      armL: [-0.66, 0.22, -0.92],
      handTargetR: [-1.57, 1.16 + Math.sin(elapsed * 2.1) * 0.012, 1.08],
      breathPhase: elapsed * 2.05
    };

    const lotoX = LOTO_POS.x;
    const lotoZ = LOTO_POS.z;
    const lotoStandZ = lotoZ - 0.56;

    if (this.started) {
      leadPose.handTargetL = undefined;
      leadPose.handTargetR = undefined;
      partnerPose.handTargetL = undefined;
      partnerPose.handTargetR = undefined;
      if (s === 0) {
        // ── STEP 1: Lead locks Drive-Side LOTO Pedestal & pull-tests; Partner verifies 0.00 m/s & signs SOP ──
        const pL = evalPerimeterWalk(
          [
            { u: 0.0, x: -2.14, z: 1.42, yaw: -2.12 },
            { u: 0.22, x: -4.35, z: 1.20 },
            { u: 0.44, x: -4.35, z: lotoStandZ },
            { u: 0.56, x: lotoX, z: lotoStandZ, yaw: 0 }
          ],
          t,
          -4.35
        );
        leadPose.x = pL.x;
        leadPose.z = pL.z;
        leadPose.yaw = pL.yaw;
        leadPose.walkAmp = pL.walkAmp;
        leadPose.lookTarget = pL.lookAhead ?? [lotoX, 1.05, lotoZ];
        leadPose.toolR = t < 0.72 ? 'loto' : 'none';
        leadPose.armR = undefined;
        leadPose.armL = undefined;

        if (!pL.walking && t >= 0.55) {
          if (t < 0.85) {
            const tug = t > 0.73 ? Math.sin(((t - 0.73) / 0.12) * Math.PI) * 0.035 : 0;
            leadPose.crouch = 0.08;
            leadPose.handTargetL = [lotoX - 0.13, 1.08, lotoZ - 0.09];
            leadPose.handTargetR = [lotoX + 0.03, 1.02 - tug, lotoZ - 0.12];
            leadPose.gripL = 0.65;
            leadPose.gripR = 0.95;
            leadPose.effort = 0.45;
          } else {
            leadPose.lookTarget = [-2.36, 1.56, 1.20];
            leadPose.handTargetR = [lotoX + 0.21, 1.52, lotoStandZ + 0.34];
            leadPose.gripR = 0.82;
          }
        }

        const pP = evalPerimeterWalk(
          [
            { u: 0.0, x: -1.44, z: 1.20, yaw: -2.38 },
            { u: 0.28, x: -2.36, z: 1.20, yaw: -2.35 }
          ],
          t,
          -4.35
        );
        partnerPose.x = pP.x;
        partnerPose.z = pP.z;
        partnerPose.yaw = pP.yaw;
        partnerPose.walkAmp = pP.walkAmp;
        partnerPose.toolL = 'clipboard';
        partnerPose.toolR = 'pen';
        partnerPose.handTargetR = undefined;

        if (!pP.walking) {
          if (t < 0.72) {
            partnerPose.lookTarget = [-3.0, 0.72, 0.15];
            partnerPose.handTargetR = [-2.70, 1.04, 0.72];
            partnerPose.gripR = 0.45;
          } else {
            partnerPose.lookTarget = t < 0.86 ? [lotoX, 1.52, lotoStandZ] : [-2.48, 1.14, 1.08];
            partnerPose.handTargetR = [-2.49 + Math.sin(elapsed * 10.0) * 0.014, 1.15, 1.08];
          }
        }
      } else if (s === 1) {
        // ── STEP 2: Synchronized 2-Side Tail Take-Up Loosening ──
        const pL = evalPerimeterWalk(
          [
            { u: 0.0, x: lotoX, z: lotoStandZ, yaw: 0 },
            { u: 0.12, x: -4.35, z: -1.40 },
            { u: 0.25, x: -4.35, z: 1.20 },
            { u: 0.52, x: 2.54, z: 1.16, yaw: Math.PI }
          ],
          t,
          -4.35
        );
        leadPose.x = pL.x;
        leadPose.z = pL.z;
        leadPose.yaw = pL.yaw;
        leadPose.walkAmp = pL.walkAmp;
        leadPose.toolR = 'wrench';
        leadPose.armR = undefined;
        leadPose.armL = undefined;
        leadPose.lookTarget = pL.lookAhead ?? [TAIL_NUT_X, TAIL_NUT_Y, PB_Z];

        if (!pL.walking && t >= 0.51) {
          const ik = computeRatchetWrenchIK([TAIL_NUT_X, TAIL_NUT_Y, PB_Z], 1, elapsed * 7.6);
          leadPose.crouch = 0.50;
          leadPose.stanceWidth = 1.15;
          leadPose.handTargetR = ik.handR;
          leadPose.handDirR = ik.dirR;
          leadPose.handTargetL = [2.68, 0.69, 0.58];
          leadPose.effort = ik.effort;
        }

        const pP = evalPerimeterWalk(
          [
            { u: 0.0, x: -2.36, z: 1.20, yaw: -2.35 },
            { u: 0.14, x: -4.35, z: 1.20 },
            { u: 0.26, x: -4.35, z: -1.42 },
            { u: 0.39, x: -1.35, z: -1.42 },
            { u: 0.52, x: 2.54, z: -1.16, yaw: 0 }
          ],
          t,
          -4.35
        );
        partnerPose.x = pP.x;
        partnerPose.z = pP.z;
        partnerPose.yaw = pP.yaw;
        partnerPose.walkAmp = pP.walkAmp;
        partnerPose.toolL = 'none';
        partnerPose.toolR = 'wrench';
        partnerPose.armR = undefined;
        partnerPose.armL = undefined;
        partnerPose.handTargetR = undefined;
        partnerPose.lookTarget = pP.lookAhead ?? [TAIL_NUT_X, TAIL_NUT_Y, -PB_Z];

        if (!pP.walking && t >= 0.51) {
          const ik = computeRatchetWrenchIK([TAIL_NUT_X, TAIL_NUT_Y, -PB_Z], -1, elapsed * 7.6 + 0.3);
          partnerPose.crouch = 0.50;
          partnerPose.stanceWidth = 1.15;
          partnerPose.handTargetR = ik.handR;
          partnerPose.handDirR = ik.dirR;
          partnerPose.handTargetL = [2.68, 0.69, -0.58];
          partnerPose.effort = ik.effort;
        }
      } else if (s === 2) {
        // ── STEP 3: Unbolt Head Plummer-Block Caps & Slide SEW KA77 Gearbox ──
        const pL = evalPerimeterWalk(
          [
            { u: 0.0, x: 2.54, z: 1.16, yaw: Math.PI },
            { u: 0.34, x: -3.00, z: 1.16, yaw: Math.PI }
          ],
          t,
          -4.35
        );
        leadPose.x = pL.x;
        leadPose.z = pL.z;
        leadPose.yaw = pL.yaw;
        leadPose.walkAmp = pL.walkAmp;
        leadPose.armR = undefined;
        leadPose.armL = undefined;
        leadPose.toolR = t < 0.62 ? 'wrench' : 'none';
        leadPose.lookTarget = pL.lookAhead ?? [X_HEAD, 0.73, PB_Z];

        if (!pL.walking && t >= 0.33) {
          if (t < 0.62) {
            const boltX = t < 0.48 ? X_HEAD - 0.073 : X_HEAD + 0.073;
            const ik = computeRatchetWrenchIK([boltX, 0.714 + out.boltBackoutM, PB_Z], 1, elapsed * 8.0);
            leadPose.crouch = 0.46;
            leadPose.handTargetR = ik.handR;
            leadPose.handDirR = ik.dirR;
            leadPose.handTargetL = [-2.78, 0.72, 0.56];
            leadPose.effort = ik.effort;
          } else {
            const liftY = 0.73 + Math.min(0.28, out.capLiftT * 0.34);
            const liftZ = PB_Z + out.capLiftT * 0.28;
            leadPose.crouch = 0.32 * (1 - out.capLiftT * 0.5);
            leadPose.lookTarget = [X_HEAD, liftY, liftZ];
            leadPose.handTargetL = [X_HEAD + 0.075, liftY, liftZ];
            leadPose.handTargetR = [X_HEAD - 0.075, liftY, liftZ];
            leadPose.gripL = 0.88;
            leadPose.gripR = 0.88;
            leadPose.effort = 0.55;
          }
        }

        const pP = evalPerimeterWalk(
          [
            { u: 0.0, x: 2.54, z: -1.16, yaw: 0 },
            { u: 0.16, x: -1.35, z: -1.42 },
            { u: 0.34, x: -2.98, z: -1.42, yaw: 0 }
          ],
          t,
          -4.35
        );
        partnerPose.x = pP.x;
        partnerPose.z = pP.z;
        partnerPose.yaw = pP.yaw;
        partnerPose.walkAmp = pP.walkAmp;
        partnerPose.toolL = 'none';
        partnerPose.toolR = t < 0.60 ? 'wrench' : 'none';
        partnerPose.armR = undefined;
        partnerPose.armL = undefined;
        partnerPose.handTargetR = undefined;
        partnerPose.lookTarget = pP.lookAhead ?? [X_HEAD, 0.71, -PB_Z];

        if (!pP.walking && t >= 0.33) {
          if (t < 0.60) {
            const boltX = t < 0.47 ? X_HEAD - 0.073 : X_HEAD + 0.073;
            const ik = computeRatchetWrenchIK([boltX, 0.714 + out.boltBackoutM, -PB_Z], -1, elapsed * 8.0 + 0.5);
            partnerPose.crouch = 0.46;
            partnerPose.handTargetR = ik.handR;
            partnerPose.handDirR = ik.dirR;
            partnerPose.handTargetL = [-2.78, 0.72, -0.56];
            partnerPose.effort = ik.effort;
          } else {
            const gearZ = -0.76 + out.motorSlideZ;
            partnerPose.z = -1.42 + out.motorSlideZ * 0.50; // ends at -1.56 (clears slid-out belt_motor -1.195!)
            partnerPose.crouch = 0.40;
            partnerPose.stanceWidth = 1.20;
            partnerPose.lookTarget = [X_HEAD, 0.69, gearZ];
            partnerPose.handTargetL = [X_HEAD + 0.11, 0.70, gearZ - 0.06];
            partnerPose.handTargetR = [X_HEAD - 0.11, 0.70, gearZ - 0.06];
            partnerPose.gripL = 0.92;
            partnerPose.gripR = 0.92;
            partnerPose.effort = 0.85;
          }
        }
      } else if (s === 3) {
        // ── STEP 4: Lead Rigs & Guides Worn Drum Hands-On (-X Flank); Partner Pulls Overhead Hand-Chain (+X Flank, Outside Trolley!) ──
        const drumX = headWorld.x + out.wornDrumOffset.x;
        const drumY = headWorld.y + out.wornDrumOffset.y;
        const drumZ = headWorld.z + out.wornDrumOffset.z;

        leadPose.armR = undefined;
        leadPose.armL = undefined;

        if (t < 0.16) {
          const rigEase = smoothstep(0, 0.16, t);
          leadPose.x = lerp(-3.00, -3.62, rigEase);
          leadPose.z = lerp(1.16, 1.18, rigEase);
          leadPose.yaw = lerpAngle(Math.PI, 1.95, rigEase);
          leadPose.toolR = 'sling';
          leadPose.crouch = 0.18;
          leadPose.lookTarget = [X_HEAD, Y_DRUM + 0.10, 0.515];
          leadPose.handTargetR = [X_HEAD - 0.04, Y_DRUM + 0.08, 0.52];
          leadPose.handTargetL = [X_HEAD - 0.18, Y_DRUM + 0.04, 0.46];
        } else {
          const blendTrack = smoothstep(0.16, 0.28, t);
          const tgtLeadX = lerp(-3.62, drumX - 0.62, blendTrack);
          const tgtLeadZ = Math.min(1.44, Math.max(1.18, drumZ + 0.36)); // Always >= 45 cm clear of Trolley & >= 1.18m clear of drum/rail!
          leadPose.x = tgtLeadX;
          leadPose.z = tgtLeadZ;
          leadPose.yaw = Math.atan2(drumX - tgtLeadX, drumZ - tgtLeadZ);
          leadPose.toolR = 'none';
          leadPose.crouch = drumY < 1.05 ? 0.24 : 0.08;
          applyCargoGuideHands(leadPose, drumX, drumY, drumZ, 1, 0.44, -0.10, 0.09, -0.02);
        }

        // Partner stands safely in the walkway corridor (z <= 1.52 m, >= 41 cm clear of Service Trolley!)
        const chainStandX = gantryX + 0.48;
        const chainStandZ = Math.min(1.52, Math.max(1.16, hoistZ));
        const pP = evalPerimeterWalk(
          [
            { u: 0.0, x: -2.98, z: -1.56, yaw: 0 },
            { u: 0.12, x: -4.35, z: -1.42 },
            { u: 0.24, x: -4.35, z: 1.22 },
            { u: 0.36, x: chainStandX, z: chainStandZ, yaw: -Math.PI / 2 }
          ],
          t,
          -4.35
        );
        partnerPose.handTargetR = undefined;
        partnerPose.armR = undefined;
        partnerPose.armL = undefined;
        partnerPose.toolL = 'none';
        partnerPose.toolR = 'none';

        if (t < 0.36) {
          partnerPose.x = pP.x;
          partnerPose.z = pP.z;
          partnerPose.yaw = pP.yaw;
          partnerPose.walkAmp = pP.walkAmp;
          partnerPose.lookTarget = pP.lookAhead ?? [gantryX, 1.85, hoistZ];
        } else {
          partnerPose.x = chainStandX;
          partnerPose.z = chainStandZ;
          partnerPose.yaw = Math.atan2(gantryX + 0.095 - chainStandX, Math.min(1.66, hoistZ) - chainStandZ);
          partnerPose.lookTarget = [gantryX, 2.24, hoistZ];

          const chainIK = computeChainHoistPullIK(
            gantryX,
            hoistZ,
            chainTiltRx,
            elapsed * 6.8,
            t > 0.38 && t < 0.96
          );
          partnerPose.crouch = chainIK.crouchDip;
          partnerPose.handTargetL = chainIK.handL;
          partnerPose.handTargetR = chainIK.handR;
          partnerPose.gripL = chainIK.gripL;
          partnerPose.gripR = chainIK.gripR;
          partnerPose.effort = chainIK.effort;
        }
      } else if (s === 4) {
        // ── STEP 5: Simultaneous Dual-Side Bearing Saddle Brushing (Exact C0 Match from Step 4 End!) ──
        const pL = evalPerimeterWalk(
          [
            { u: 0.0, x: -3.16, z: 1.44, yaw: 0.46 },
            { u: 0.24, x: -3.00, z: 1.16, yaw: Math.PI }
          ],
          t,
          -4.35
        );
        leadPose.x = pL.x;
        leadPose.z = pL.z;
        leadPose.yaw = pL.yaw;
        leadPose.walkAmp = pL.walkAmp;
        leadPose.armR = undefined;
        leadPose.armL = undefined;
        leadPose.toolL = 'rag';
        leadPose.toolR = 'brush';
        leadPose.lookTarget = pL.lookAhead ?? [X_HEAD, 0.68, PB_Z];

        if (!pL.walking && t >= 0.23) {
          const scrubX = Math.sin(elapsed * 13.5) * 0.055;
          const scrubZ = Math.cos(elapsed * 9.0) * 0.018;
          leadPose.crouch = 0.54;
          leadPose.stanceWidth = 1.16;
          leadPose.handTargetR = [X_HEAD + scrubX - 0.02, 0.74, PB_Z + 0.175 + scrubZ];
          leadPose.handDirR = [0.08, -0.34, -0.94];
          leadPose.handTargetL = [-2.82, 0.71, 0.56];
          leadPose.effort = 0.5;
        }

        // Partner brushes -Z saddle from x = -3.45, z = -1.48 to 100% clear the slid-out SEW KA77 gearbox (z = -1.195)!
        const pP = evalPerimeterWalk(
          [
            { u: 0.0, x: -2.06, z: 1.52, yaw: -1.3 },
            { u: 0.14, x: -4.35, z: 1.26 },
            { u: 0.26, x: -4.35, z: -1.48 },
            { u: 0.38, x: -3.45, z: -1.48, yaw: 0.64 }
          ],
          t,
          -4.35
        );
        partnerPose.x = pP.x;
        partnerPose.z = pP.z;
        partnerPose.yaw = pP.yaw;
        partnerPose.walkAmp = pP.walkAmp;
        partnerPose.handTargetR = undefined;
        partnerPose.armR = undefined;
        partnerPose.armL = undefined;
        partnerPose.toolL = 'rag';
        partnerPose.toolR = 'brush';
        partnerPose.lookTarget = pP.lookAhead ?? [X_HEAD, 0.68, -PB_Z];

        if (!pP.walking && t >= 0.37) {
          const scrubX = -Math.sin(elapsed * 13.5) * 0.055;
          const scrubZ = -Math.cos(elapsed * 9.0) * 0.018;
          partnerPose.crouch = 0.54;
          partnerPose.stanceWidth = 1.16;
          partnerPose.handTargetR = [X_HEAD + scrubX - 0.04, 0.74, -PB_Z - 0.175 + scrubZ];
          partnerPose.handDirR = [0.22, -0.34, 0.91];
          partnerPose.handTargetL = [-3.12, 0.72, -0.58];
          partnerPose.effort = 0.5;
        }
      } else if (s === 5) {
        // ── STEP 6: Partner Operates Chain Block Outside Trolley; Lead Guides Fresh OEM Pulley Hands-On ──
        const np = this.newOemDrumGroup.position;
        leadPose.armR = undefined;
        leadPose.armL = undefined;
        leadPose.toolL = 'none';
        leadPose.toolR = 'none';

        const pL = evalPerimeterWalk(
          [
            { u: 0.0, x: -3.00, z: 1.16, yaw: Math.PI },
            { u: 0.14, x: -3.62, z: 1.38, yaw: 0.48 }
          ],
          t,
          -4.35
        );

        if (t < 0.14) {
          leadPose.x = pL.x;
          leadPose.z = pL.z;
          leadPose.yaw = pL.yaw;
          leadPose.walkAmp = pL.walkAmp;
          leadPose.lookTarget = [np.x, np.y, np.z];
        } else {
          const tgtLeadX = np.x - 0.62; // ends at -3.62
          const tgtLeadZ = Math.min(1.44, Math.max(1.18, np.z + 0.36)); // ends at 1.18
          leadPose.x = tgtLeadX;
          leadPose.z = tgtLeadZ;
          leadPose.yaw = Math.atan2(np.x - tgtLeadX, np.z - tgtLeadZ);
          leadPose.crouch = np.y < 1.05 ? 0.26 : 0.08;
          applyCargoGuideHands(leadPose, np.x, np.y, np.z, 1, 0.44, -0.10, 0.09, -0.02);
        }

        // Partner stands safely in front of Trolley (z <= 1.52 m, x = gantryX + 0.48 -> never enters Trolley!)
        const chainStandX = gantryX + 0.48; // ends at -2.52
        const chainStandZ = Math.min(1.52, Math.max(1.16, hoistZ)); // ends at 1.16
        const pP = evalPerimeterWalk(
          [
            { u: 0.0, x: -3.45, z: -1.48, yaw: 0.64 },
            { u: 0.08, x: -4.35, z: -1.48 },
            { u: 0.16, x: -4.35, z: 1.38 },
            { u: 0.24, x: chainStandX, z: chainStandZ, yaw: -1.1 }
          ],
          t,
          -4.35
        );
        partnerPose.handTargetR = undefined;
        partnerPose.armR = undefined;
        partnerPose.armL = undefined;
        partnerPose.toolL = 'none';
        partnerPose.toolR = 'none';

        if (t < 0.24) {
          partnerPose.x = pP.x;
          partnerPose.z = pP.z;
          partnerPose.yaw = pP.yaw;
          partnerPose.walkAmp = pP.walkAmp;
          partnerPose.lookTarget = pP.lookAhead ?? [gantryX, 1.85, hoistZ];
        } else {
          partnerPose.x = chainStandX;
          partnerPose.z = chainStandZ;
          partnerPose.yaw = Math.atan2(gantryX + 0.095 - chainStandX, Math.min(1.66, hoistZ) - chainStandZ);
          partnerPose.lookTarget = [gantryX, 2.24, hoistZ];

          const chainIK = computeChainHoistPullIK(gantryX, hoistZ, chainTiltRx, elapsed * 6.8, t < 0.94);
          partnerPose.crouch = chainIK.crouchDip;
          partnerPose.handTargetL = chainIK.handL;
          partnerPose.handTargetR = chainIK.handR;
          partnerPose.gripL = chainIK.gripL;
          partnerPose.gripR = chainIK.gripR;
          partnerPose.effort = chainIK.effort;
        }
      } else if (s === 6) {
        // ── STEP 7: Two-Handed 180 N·m Torque -> Re-Tension Tail -> Clear LOTO -> Watch Live Test Spin! ──
        // Clean perimeter walkways around x = -4.35 so neither worker EVER clips through the conveyor!
        const pL = evalPerimeterWalk(
          [
            { u: 0.00, x: -3.62, z: 1.18, yaw: 0.56 },
            { u: 0.08, x: -3.00, z: 1.18, yaw: Math.PI },
            { u: 0.32, x: -3.00, z: 1.18, yaw: Math.PI },
            { u: 0.47, x: 2.54, z: 1.16, yaw: Math.PI },
            { u: 0.60, x: 2.54, z: 1.16, yaw: Math.PI },
            { u: 0.75, x: -4.35, z: 1.20 },
            { u: 0.79, x: -4.35, z: lotoStandZ },
            { u: 0.82, x: lotoX, z: lotoStandZ, yaw: 0 },
            { u: 0.88, x: lotoX, z: lotoStandZ, yaw: 0 },
            { u: 0.91, x: -4.35, z: -1.45 },
            { u: 0.95, x: -4.35, z: 1.30 },
            { u: 0.99, x: -2.30, z: 1.44, yaw: -2.35 }
          ],
          t,
          -4.35
        );
        leadPose.x = pL.x;
        leadPose.z = pL.z;
        leadPose.yaw = pL.yaw;
        leadPose.walkAmp = pL.walkAmp;
        leadPose.armR = undefined;
        leadPose.armL = undefined;
        leadPose.toolL = 'none';
        leadPose.toolR = t < 0.62 ? 'wrench' : t < 0.89 ? 'loto' : 'none';
        leadPose.lookTarget = pL.lookAhead ?? [X_HEAD, Y_DRUM, 0.0];

        if (!pL.walking && t >= 0.08 && t < 0.32) {
          const boltX = t < 0.20 ? X_HEAD - 0.073 : X_HEAD + 0.073;
          const ik = computeRatchetWrenchIK([boltX, 0.714, PB_Z], 1, elapsed * 6.4, true);
          leadPose.crouch = 0.34;
          leadPose.stanceWidth = 1.18;
          leadPose.lookTarget = [boltX, 0.714, PB_Z];
          leadPose.handTargetR = ik.handR;
          leadPose.handDirR = ik.dirR;
          leadPose.handTargetL = ik.handL;
          leadPose.gripL = 0.92;
          leadPose.effort = ik.effort;
        } else if (!pL.walking && t >= 0.47 && t < 0.60) {
          const ik = computeRatchetWrenchIK([TAIL_NUT_X, TAIL_NUT_Y, PB_Z], 1, elapsed * 8.4);
          leadPose.crouch = 0.50;
          leadPose.lookTarget = [TAIL_NUT_X, TAIL_NUT_Y, PB_Z];
          leadPose.handTargetR = ik.handR;
          leadPose.handDirR = ik.dirR;
          leadPose.handTargetL = [2.68, 0.69, 0.58];
          leadPose.effort = ik.effort;
        } else if (!pL.walking && t >= 0.82 && t < 0.88) {
          leadPose.crouch = 0.08;
          leadPose.lookTarget = [lotoX, 1.03, lotoZ];
          leadPose.handTargetL = [lotoX - 0.13, 1.08, lotoZ - 0.09];
          leadPose.handTargetR = [lotoX + 0.03, 1.03, lotoZ - 0.12];
        } else if (!pL.walking && t >= 0.98) {
          leadPose.lookTarget = Math.sin(elapsed * 1.1) > 0.45 ? [-1.54, 1.56, 1.36] : [X_HEAD, Y_DRUM, 0.0];
        }

        const pP = evalPerimeterWalk(
          [
            { u: 0.00, x: -2.52, z: 1.16, yaw: -1.57 },
            { u: 0.06, x: -4.35, z: 1.24 },
            { u: 0.11, x: -4.35, z: -1.48 },
            { u: 0.15, x: -2.98, z: -1.48, yaw: 0 },
            { u: 0.32, x: -2.98, z: -1.48, yaw: 0 },
            { u: 0.39, x: -1.35, z: -1.42 },
            { u: 0.47, x: 2.54, z: -1.16, yaw: 0 },
            { u: 0.60, x: 2.54, z: -1.16, yaw: 0 },
            { u: 0.68, x: -1.35, z: -1.42 },
            { u: 0.76, x: -4.35, z: -1.42 },
            { u: 0.82, x: -4.35, z: 1.30 },
            { u: 0.88, x: -1.54, z: 1.36, yaw: -2.45 }
          ],
          t,
          -4.35
        );
        partnerPose.x = pP.x;
        partnerPose.z = pP.z;
        partnerPose.yaw = pP.yaw;
        partnerPose.walkAmp = pP.walkAmp;
        partnerPose.handTargetR = undefined;
        partnerPose.armR = undefined;
        partnerPose.armL = undefined;
        partnerPose.toolL = t >= 0.87 ? 'clipboard' : 'none';
        partnerPose.toolR = t < 0.62 ? 'wrench' : t >= 0.87 ? 'pen' : 'none';
        partnerPose.lookTarget = pP.lookAhead ?? [X_HEAD, Y_DRUM, 0.0];

        if (!pP.walking && t >= 0.15 && t < 0.32) {
          const boltX = t < 0.24 ? X_HEAD - 0.073 : X_HEAD + 0.073;
          const ik = computeRatchetWrenchIK([boltX, 0.714, -PB_Z], -1, elapsed * 6.4 + 0.4, true);
          partnerPose.crouch = 0.34;
          partnerPose.stanceWidth = 1.18;
          partnerPose.lookTarget = [boltX, 0.714, -PB_Z];
          partnerPose.handTargetR = ik.handR;
          partnerPose.handDirR = ik.dirR;
          partnerPose.handTargetL = ik.handL;
          partnerPose.gripL = 0.92;
          partnerPose.effort = ik.effort;
        } else if (!pP.walking && t >= 0.47 && t < 0.60) {
          const ik = computeRatchetWrenchIK([TAIL_NUT_X, TAIL_NUT_Y, -PB_Z], -1, elapsed * 8.4 + 0.3);
          partnerPose.crouch = 0.50;
          partnerPose.lookTarget = [TAIL_NUT_X, TAIL_NUT_Y, -PB_Z];
          partnerPose.handTargetR = ik.handR;
          partnerPose.handDirR = ik.dirR;
          partnerPose.handTargetL = [2.68, 0.69, -0.58];
          partnerPose.effort = ik.effort;
        } else if (!pP.walking && t >= 0.88) {
          partnerPose.lookTarget = [X_HEAD, Y_DRUM, 0.15];
          partnerPose.armL = [-0.66, 0.22, -0.92];
          partnerPose.handTargetR = [-1.67 + Math.sin(elapsed * 7.5) * 0.012, 1.16, 1.22];
        }
      }
    }

    this.workerLead.applyPose(leadPose, dt);
    this.workerPartner.applyPose(partnerPose, dt);
    return out;
  }

  private updateTailPulleySOP(dt: number, elapsed: number, out: SopEvaluationOutput): SopEvaluationOutput {
    const s = this.stepIndex;
    const t = this.started ? this.stepProgress : 0;

    // ── Machine & Rigging Deterministic State (Tail Station) ──
    const lotoDone = this.started && (s > 0 || (s === 0 && t > 0.68));
    const lotoCleared = this.started && s === 6 && t > 0.84;
    out.lotoLocked = lotoDone && !lotoCleared;

    this.props.lotoPadlockGroup.visible = out.lotoLocked;
    this.props.lotoHandleGroup.rotation.z = out.lotoLocked ? -Math.PI * 0.45 : 0;
    if (out.lotoLocked) {
      this.props.lotoLedMat.color.setHex(0xef4444);
      this.props.lotoLedMat.emissive.setHex(0x991b1b);
    } else {
      this.props.lotoLedMat.color.setHex(0x22c55e);
      this.props.lotoLedMat.emissive.setHex(0x16a34a);
    }

    let slackFrac = 0;
    if (this.started) {
      if (s === 1) slackFrac = smoothstep(0.46, 0.96, t);
      else if (s >= 2 && s <= 5) slackFrac = 1;
      else if (s === 6) slackFrac = 1 - smoothstep(0.47, 0.63, t);
    }
    out.tailSlackM = slackFrac * 0.085;
    const curTailX = X_TAIL - out.tailSlackM;

    if (this.started) {
      if (s === 2) {
        out.rcDetachT = smoothstep(0.24, 0.46, t);
        out.boltBackoutM = smoothstep(0.38, 0.64, t) * 0.032;
        out.capLiftT = smoothstep(0.62, 0.92, t);
      } else if (s >= 3 && s <= 5) {
        out.rcDetachT = 1;
        out.boltBackoutM = 0.032;
        out.capLiftT = 1;
      } else if (s === 6) {
        out.capLiftT = 1 - smoothstep(0.03, 0.16, t);
        out.rcDetachT = 1 - smoothstep(0.06, 0.22, t);
        out.boltBackoutM = (1 - smoothstep(0.16, 0.32, t)) * 0.032;
      }

      if (s === 3) out.beltTailLiftM = smoothstep(0.05, 0.20, t) * 0.068;
      else if (s === 4) out.beltTailLiftM = 0.068;
      else if (s === 5) out.beltTailLiftM = (1 - smoothstep(0.80, 0.96, t)) * 0.068;

      out.cleanGlow = s === 4 ? Math.sin(smoothstep(0.25, 0.92, t) * Math.PI) : 0;
      out.completeTestRun = s === 6 && t >= 0.88;
      out.tailDeflectorVisible = s < 2 || (s === 2 && t < 0.62) || (s === 6 && t >= 0.22);
    }

    out.assetPhase = !this.started || s < 3
      ? 'PRE_EXTRACT'
      : s === 3
        ? 'EXTRACTING'
        : s === 4
          ? 'EXTRACTED_WAITING'
          : s === 5
            ? 'INSTALLING'
            : 'INSTALLED_NEW';

    // ── Worn & New OEM Tail Pulley Trajectories ──
    const trolleyNewWorld = new THREE.Vector3(-0.36, 0.74 + 0.22, 0).add(TAIL_TROLLEY_POS);
    const trolleyOldWorld = new THREE.Vector3(0.36, 0.74 + 0.22, 0).add(TAIL_TROLLEY_POS);
    const tailWorld = new THREE.Vector3(curTailX, Y_DRUM, 0);
    const sideClearZ = 1.08;

    if (!this.started || s < 3) {
      out.wornDrumOffset.set(0, 0, 0);
    } else if (s === 3) {
      // Arrival-before-motion: Lead arrives at +Z flank at t = 0.26 before axial pull begins
      const pSlide = smoothstep(0.26, 0.50, t);
      const pUp = smoothstep(0.50, 0.66, t);
      const pTrolley = smoothstep(0.64, 0.84, t);
      const pDown = smoothstep(0.84, 0.96, t);
      const curX = lerp(tailWorld.x, trolleyOldWorld.x, pTrolley);
      const curZ = lerp(lerp(tailWorld.z, sideClearZ, pSlide), trolleyOldWorld.z, pTrolley);
      const curY = lerp(tailWorld.y + pSlide * 0.015, 1.38, pUp) - pDown * (1.38 - trolleyOldWorld.y);
      out.wornDrumOffset.set(curX - tailWorld.x, curY - tailWorld.y, curZ - tailWorld.z);
    } else {
      out.wornDrumOffset.subVectors(trolleyOldWorld, tailWorld);
    }

    if (!this.started || s < 5) {
      this.newOemDrumGroup.position.copy(trolleyNewWorld);
      this.newOemDrumGroup.visible = true;
      this.removedWornDrumGroup.visible = false;
    } else if (s === 5) {
      const pUp = smoothstep(0.14, 0.30, t);
      const pTrolley = smoothstep(0.28, 0.56, t);
      const pLower = smoothstep(0.56, 0.72, t);
      const pSlideIn = smoothstep(0.72, 0.95, t);
      const curX = lerp(trolleyNewWorld.x, tailWorld.x, pTrolley);
      const curZ = lerp(lerp(trolleyNewWorld.z, sideClearZ, pTrolley), tailWorld.z, pSlideIn);
      const curY =
        lerp(trolleyNewWorld.y, 1.38, pUp) - pLower * (1.38 - (tailWorld.y + 0.015)) - pSlideIn * 0.015;
      this.newOemDrumGroup.position.set(curX, curY, curZ);
      this.newOemDrumGroup.visible = true;
      this.removedWornDrumGroup.visible = false;
    } else {
      this.newOemDrumGroup.visible = false;
      this.removedWornDrumGroup.position.copy(trolleyOldWorld);
      this.removedWornDrumGroup.visible = true;
      out.newDrumInTail = true;
      out.wornDrumVisible = false;
    }

    // ── Overhead Mobile Gantry Crane & Safe Angled Hand-Chain (-X side for Tail) ──
    let gantryX = X_TAIL;
    let hoistZ = 1.72;
    let hookY = 2.16;
    let chainPulling = false;
    let partnerPullActive = false;

    if (!this.started || s < 3) {
      gantryX = X_TAIL;
      hoistZ = 1.72;
      hookY = 2.16;
    } else if (s === 3) {
      const drumWorld = new THREE.Vector3().copy(tailWorld).add(out.wornDrumOffset);
      const rigT = smoothstep(0.0, 0.26, t);
      gantryX = drumWorld.x;
      hoistZ = lerp(1.72, drumWorld.z, rigT);
      hookY = Math.min(2.17, lerp(2.16, drumWorld.y + 0.39, rigT));
      partnerPullActive = t >= 0.36;
      chainPulling = this.playing && t > 0.38 && t < 0.96;
    } else if (s === 4) {
      const clearT = smoothstep(0.0, 0.28, t);
      gantryX = lerp(trolleyOldWorld.x, curTailX, clearT);
      hoistZ = lerp(trolleyOldWorld.z, 1.35, clearT);
      hookY = Math.min(2.17, lerp(1.36, 2.16, clearT));
    } else if (s === 5) {
      const rigT = smoothstep(0.0, 0.14, t);
      const np = this.newOemDrumGroup.position;
      gantryX = lerp(curTailX, np.x, rigT);
      hoistZ = lerp(1.35, np.z, rigT);
      hookY = Math.min(2.17, lerp(2.16, np.y + 0.39, rigT));
      partnerPullActive = t >= 0.24;
      chainPulling = this.playing && t > 0.24 && t < 0.94;
    } else {
      const parkT = smoothstep(0.0, 0.25, t);
      gantryX = X_TAIL;
      hoistZ = lerp(0, 1.72, parkT);
      hookY = Math.min(2.17, lerp(1.12, 2.16, parkT));
    }

    const chainPullZ = Math.min(1.66, hoistZ);
    const chainTiltRx = partnerPullActive ? Math.atan2(hoistZ - chainPullZ, 1.05) : 0;
    this.positionGantryHoist(gantryX, hoistZ, hookY, true, chainPulling, chainTiltRx, elapsed);

    // ── 2-Person Biomechanical Crew Choreography (Tail Pulley Station) ──
    const leadLookCycle = Math.sin(elapsed * 0.75);
    const partnerLookCycle = Math.cos(elapsed * 0.65);

    const leadPose: WorkerPoseParams = {
      x: 2.18,
      z: 1.40,
      yaw: 2.54,
      lookTarget: leadLookCycle > 0.25 ? [3.55, 1.56, 1.18] : [X_TAIL, 0.72, 0.18],
      toolL: 'none',
      toolR: 'none',
      armR: [-0.24 + Math.sin(elapsed * 1.5) * 0.06, -0.10, -0.46],
      armL: [0.06, 0.10, -0.22],
      breathPhase: elapsed * 2.0
    };

    const partnerPose: WorkerPoseParams = {
      x: 3.55,
      z: 1.18,
      yaw: -2.42,
      lookTarget: partnerLookCycle > 0.2 ? [2.18, 1.58, 1.40] : [X_TAIL, 0.74, 0.52],
      toolL: 'clipboard',
      toolR: 'pen',
      armL: [-0.66, 0.22, -0.92],
      handTargetR: [3.41, 1.16 + Math.sin(elapsed * 2.1) * 0.012, 1.06],
      breathPhase: elapsed * 2.05
    };

    const tailLotoX = TAIL_LOTO_POS.x;
    const tailLotoZ = TAIL_LOTO_POS.z;
    const tailLotoStandZ = tailLotoZ - 0.56;

    if (this.started) {
      leadPose.handTargetL = undefined;
      leadPose.handTargetR = undefined;
      partnerPose.handTargetL = undefined;
      partnerPose.handTargetR = undefined;
      if (s === 0) {
        // STEP 1: Lead locks Tail Field LOTO Pedestal & pull-tests; Partner verifies 0 RPM at RC Speed Sensor
        const pL = evalPerimeterWalk(
          [
            { u: 0.0, x: 2.18, z: 1.40, yaw: 2.54 },
            { u: 0.20, x: 4.35, z: 1.20 },
            { u: 0.42, x: 4.35, z: tailLotoStandZ },
            { u: 0.54, x: tailLotoX, z: tailLotoStandZ, yaw: 0 }
          ],
          t,
          4.35
        );
        leadPose.x = pL.x;
        leadPose.z = pL.z;
        leadPose.yaw = pL.yaw;
        leadPose.walkAmp = pL.walkAmp;
        leadPose.lookTarget = pL.lookAhead ?? [tailLotoX, 1.05, tailLotoZ];
        leadPose.toolR = t < 0.72 ? 'loto' : 'none';
        leadPose.armR = undefined;
        leadPose.armL = undefined;

        if (!pL.walking && t >= 0.54) {
          if (t < 0.85) {
            const tug = t > 0.73 ? Math.sin(((t - 0.73) / 0.12) * Math.PI) * 0.035 : 0;
            leadPose.crouch = 0.08;
            leadPose.handTargetL = [tailLotoX + 0.13, 1.08, tailLotoZ - 0.09];
            leadPose.handTargetR = [tailLotoX - 0.03, 1.02 - tug, tailLotoZ - 0.12];
            leadPose.gripL = 0.65;
            leadPose.gripR = 0.95;
            leadPose.effort = 0.45;
          } else {
            leadPose.lookTarget = [3.22, 1.56, 1.16];
            leadPose.handTargetR = [tailLotoX + 0.17, 1.52, tailLotoStandZ + 0.34];
            leadPose.gripR = 0.82;
          }
        }

        const pP = evalPerimeterWalk(
          [
            { u: 0.0, x: 3.55, z: 1.18, yaw: -2.42 },
            { u: 0.26, x: 3.22, z: 1.16, yaw: -2.75 }
          ],
          t,
          4.35
        );
        partnerPose.x = pP.x;
        partnerPose.z = pP.z;
        partnerPose.yaw = pP.yaw;
        partnerPose.walkAmp = pP.walkAmp;
        partnerPose.toolL = 'clipboard';
        partnerPose.toolR = 'pen';
        partnerPose.handTargetR = undefined;

        if (!pP.walking) {
          if (t < 0.72) {
            partnerPose.lookTarget = [X_TAIL, 0.73, 0.56];
            partnerPose.handTargetR = [2.98, 1.04, 0.72];
            partnerPose.gripR = 0.45;
          } else {
            partnerPose.lookTarget = t < 0.86 ? [tailLotoX, 1.52, tailLotoStandZ] : [3.08, 1.14, 1.04];
            partnerPose.handTargetR = [3.10 + Math.sin(elapsed * 10.0) * 0.014, 1.15, 1.04];
          }
        }
      } else if (s === 1) {
        // STEP 2: Synchronized 2-Side Tail Take-Up Loosening
        const pL = evalPerimeterWalk(
          [
            { u: 0.0, x: tailLotoX, z: tailLotoStandZ, yaw: 0 },
            { u: 0.34, x: 2.54, z: -1.16, yaw: 0 }
          ],
          t,
          4.35
        );
        leadPose.x = pL.x;
        leadPose.z = pL.z;
        leadPose.yaw = pL.yaw;
        leadPose.walkAmp = pL.walkAmp;
        leadPose.toolR = 'wrench';
        leadPose.armR = undefined;
        leadPose.armL = undefined;
        leadPose.lookTarget = pL.lookAhead ?? [TAIL_NUT_X, TAIL_NUT_Y, -PB_Z];

        if (!pL.walking && t >= 0.34) {
          const ik = computeRatchetWrenchIK([TAIL_NUT_X, TAIL_NUT_Y, -PB_Z], -1, elapsed * 7.6);
          leadPose.crouch = 0.50;
          leadPose.stanceWidth = 1.15;
          leadPose.handTargetR = ik.handR;
          leadPose.handDirR = ik.dirR;
          leadPose.handTargetL = [2.68, 0.69, -0.58];
          leadPose.effort = ik.effort;
        }

        const pP = evalPerimeterWalk(
          [
            { u: 0.0, x: 3.22, z: 1.16, yaw: -2.75 },
            { u: 0.34, x: 2.54, z: 1.16, yaw: Math.PI }
          ],
          t,
          4.35
        );
        partnerPose.x = pP.x;
        partnerPose.z = pP.z;
        partnerPose.yaw = pP.yaw;
        partnerPose.walkAmp = pP.walkAmp;
        partnerPose.toolL = 'none';
        partnerPose.toolR = 'wrench';
        partnerPose.armR = undefined;
        partnerPose.armL = undefined;
        partnerPose.handTargetR = undefined;
        partnerPose.lookTarget = pP.lookAhead ?? [TAIL_NUT_X, TAIL_NUT_Y, PB_Z];

        if (!pP.walking && t >= 0.34) {
          const ik = computeRatchetWrenchIK([TAIL_NUT_X, TAIL_NUT_Y, PB_Z], 1, elapsed * 7.6 + 0.3);
          partnerPose.crouch = 0.50;
          partnerPose.stanceWidth = 1.15;
          partnerPose.handTargetR = ik.handR;
          partnerPose.handDirR = ik.dirR;
          partnerPose.handTargetL = [2.42, 0.69, 0.58];
          partnerPose.effort = ik.effort;
        }
      } else if (s === 2) {
        // STEP 3: Disconnect RC Sensor (+Z) & Unbolt Both Tail SNL Bearing Caps
        const pL = evalPerimeterWalk(
          [
            { u: 0.0, x: 2.54, z: -1.16, yaw: 0 },
            { u: 0.24, x: curTailX, z: -1.16, yaw: 0 }
          ],
          t,
          4.35
        );
        leadPose.x = pL.x;
        leadPose.z = pL.z;
        leadPose.yaw = pL.yaw;
        leadPose.walkAmp = pL.walkAmp;
        leadPose.armR = undefined;
        leadPose.armL = undefined;
        leadPose.toolR = t < 0.62 ? 'wrench' : 'none';
        leadPose.lookTarget = pL.lookAhead ?? [curTailX, 0.73, -PB_Z];

        if (!pL.walking && t >= 0.24) {
          if (t < 0.62) {
            const boltX = t < 0.44 ? curTailX - 0.073 : curTailX + 0.073;
            const ik = computeRatchetWrenchIK([boltX, 0.714 + out.boltBackoutM, -PB_Z], -1, elapsed * 8.0);
            leadPose.crouch = 0.46;
            leadPose.handTargetR = ik.handR;
            leadPose.handDirR = ik.dirR;
            leadPose.handTargetL = [curTailX + 0.18, 0.72, -0.56];
            leadPose.effort = ik.effort;
          } else {
            const liftY = 0.73 + Math.min(0.28, out.capLiftT * 0.34);
            const liftZ = -PB_Z - out.capLiftT * 0.28;
            leadPose.crouch = 0.32 * (1 - out.capLiftT * 0.5);
            leadPose.lookTarget = [curTailX, liftY, liftZ];
            const h = twoHandTargetsForYaw(curTailX, liftY, liftZ, 0, 0.075);
            leadPose.handTargetL = h.handL;
            leadPose.handTargetR = h.handR;
            leadPose.gripL = 0.88;
            leadPose.gripR = 0.88;
            leadPose.effort = 0.55;
          }
        }

        const pP = evalPerimeterWalk(
          [
            { u: 0.0, x: 2.54, z: 1.16, yaw: Math.PI },
            { u: 0.22, x: curTailX, z: 1.16, yaw: Math.PI }
          ],
          t,
          4.35
        );
        partnerPose.x = pP.x;
        partnerPose.z = pP.z;
        partnerPose.yaw = pP.yaw;
        partnerPose.walkAmp = pP.walkAmp;
        partnerPose.toolL = 'none';
        partnerPose.toolR = t < 0.64 ? 'wrench' : 'none';
        partnerPose.armR = undefined;
        partnerPose.armL = undefined;
        partnerPose.handTargetR = undefined;
        partnerPose.lookTarget = pP.lookAhead ?? [curTailX, 0.73, PB_Z];

        if (!pP.walking && t >= 0.22) {
          if (t < 0.44) {
            const ik = computeRatchetWrenchIK([curTailX, 0.755, PB_Z + 0.048], 1, elapsed * 8.4);
            partnerPose.crouch = 0.42;
            partnerPose.handTargetR = ik.handR;
            partnerPose.handDirR = ik.dirR;
            partnerPose.handTargetL = [curTailX - 0.16, 0.74, PB_Z + 0.06];
            partnerPose.effort = ik.effort;
          } else if (t < 0.64) {
            const boltX = t < 0.54 ? curTailX - 0.073 : curTailX + 0.073;
            const ik = computeRatchetWrenchIK([boltX, 0.714 + out.boltBackoutM, PB_Z], 1, elapsed * 8.0 + 0.5);
            partnerPose.crouch = 0.46;
            partnerPose.handTargetR = ik.handR;
            partnerPose.handDirR = ik.dirR;
            partnerPose.handTargetL = [curTailX - 0.18, 0.72, 0.56];
            partnerPose.effort = ik.effort;
          } else {
            const liftY = 0.73 + Math.min(0.28, out.capLiftT * 0.34);
            const liftZ = PB_Z + out.capLiftT * 0.28;
            partnerPose.crouch = 0.32 * (1 - out.capLiftT * 0.5);
            partnerPose.lookTarget = [curTailX, liftY, liftZ];
            const h = twoHandTargetsForYaw(curTailX, liftY, liftZ, Math.PI, 0.075);
            partnerPose.handTargetL = h.handL;
            partnerPose.handTargetR = h.handR;
            partnerPose.gripL = 0.88;
            partnerPose.gripR = 0.88;
            partnerPose.effort = 0.55;
          }
        }
      } else if (s === 3) {
        // STEP 4: Lead Rigs & Guides Worn Tail Drum (+X Open Flank); Partner Pulls Gantry Chain (-X Flank)
        const drumX = tailWorld.x + out.wornDrumOffset.x;
        const drumY = tailWorld.y + out.wornDrumOffset.y;
        const drumZ = tailWorld.z + out.wornDrumOffset.z;

        leadPose.armR = undefined;
        leadPose.armL = undefined;

        const pL = evalPerimeterWalk(
          [
            { u: 0.0, x: curTailX, z: -1.16, yaw: 0 },
            { u: 0.09, x: 4.35, z: -1.16 },
            { u: 0.18, x: 4.35, z: 1.18 },
            { u: 0.26, x: curTailX + 0.62, z: 1.18, yaw: -1.95 }
          ],
          t,
          4.35
        );

        if (t < 0.26) {
          leadPose.x = pL.x;
          leadPose.z = pL.z;
          leadPose.yaw = pL.yaw;
          leadPose.walkAmp = pL.walkAmp;
          leadPose.toolR = t > 0.16 ? 'sling' : 'none';
          leadPose.lookTarget = pL.lookAhead ?? [curTailX, Y_DRUM + 0.06, 0.52];
        } else {
          const tgtLeadX = drumX + 0.62;
          const tgtLeadZ = Math.min(1.44, Math.max(1.18, drumZ + 0.36));
          leadPose.x = tgtLeadX;
          leadPose.z = tgtLeadZ;
          leadPose.yaw = Math.atan2(drumX - tgtLeadX, drumZ - tgtLeadZ);
          leadPose.toolR = 'none';
          leadPose.crouch = drumY < 1.05 ? 0.24 : 0.08;
          applyCargoGuideHands(leadPose, drumX, drumY, drumZ, 1, 0.44, 0.10, 0.09, -0.02);
        }

        const chainStandX = gantryX - 0.48;
        const chainStandZ = Math.min(1.52, Math.max(1.16, hoistZ));
        const pP = evalPerimeterWalk(
          [
            { u: 0.0, x: curTailX, z: 1.16, yaw: Math.PI },
            { u: 0.24, x: chainStandX, z: chainStandZ, yaw: Math.PI / 2 }
          ],
          t,
          4.35
        );
        partnerPose.handTargetR = undefined;
        partnerPose.armR = undefined;
        partnerPose.armL = undefined;
        partnerPose.toolL = 'none';
        partnerPose.toolR = 'none';

        if (t < 0.24) {
          partnerPose.x = pP.x;
          partnerPose.z = pP.z;
          partnerPose.yaw = pP.yaw;
          partnerPose.walkAmp = pP.walkAmp;
          partnerPose.lookTarget = pP.lookAhead ?? [gantryX, 1.85, hoistZ];
        } else {
          partnerPose.x = chainStandX;
          partnerPose.z = chainStandZ;
          partnerPose.yaw = Math.atan2(gantryX - 0.095 - chainStandX, Math.min(1.66, hoistZ) - chainStandZ);
          partnerPose.lookTarget = [gantryX, 2.24, hoistZ];

          const chainIK = computeChainHoistPullIK(
            gantryX,
            hoistZ,
            chainTiltRx,
            elapsed * 6.8,
            t > 0.38 && t < 0.96,
            -1
          );
          partnerPose.crouch = chainIK.crouchDip;
          partnerPose.handTargetL = chainIK.handL;
          partnerPose.handTargetR = chainIK.handR;
          partnerPose.gripL = chainIK.gripL;
          partnerPose.gripR = chainIK.gripR;
          partnerPose.effort = chainIK.effort;
        }
      } else if (s === 4) {
        // STEP 5: Clean Both Lower Bearing Saddles & Screw Take-Up Slides
        const pL = evalPerimeterWalk(
          [
            { u: 0.0, x: 3.88, z: 1.44, yaw: -0.46 },
            { u: 0.12, x: 4.35, z: 1.22 },
            { u: 0.24, x: 4.35, z: -1.16 },
            { u: 0.36, x: curTailX, z: -1.16, yaw: 0 }
          ],
          t,
          4.35
        );
        leadPose.x = pL.x;
        leadPose.z = pL.z;
        leadPose.yaw = pL.yaw;
        leadPose.walkAmp = pL.walkAmp;
        leadPose.armR = undefined;
        leadPose.armL = undefined;
        leadPose.toolL = 'rag';
        leadPose.toolR = 'brush';
        leadPose.lookTarget = pL.lookAhead ?? [curTailX, 0.68, -PB_Z];

        if (!pL.walking && t >= 0.35) {
          const scrubX = Math.sin(elapsed * 13.5) * 0.055;
          const scrubZ = Math.cos(elapsed * 9.0) * 0.018;
          leadPose.crouch = 0.54;
          leadPose.stanceWidth = 1.16;
          leadPose.handTargetR = [curTailX + scrubX - 0.02, 0.74, -PB_Z - 0.175 + scrubZ];
          leadPose.handDirR = [0.08, -0.34, 0.94];
          leadPose.handTargetL = [curTailX + 0.18, 0.71, -0.55];
          leadPose.effort = 0.5;
        }

        const pP = evalPerimeterWalk(
          [
            { u: 0.0, x: 2.78, z: 1.52, yaw: 0.68 },
            { u: 0.24, x: curTailX, z: 1.16, yaw: Math.PI }
          ],
          t,
          4.35
        );
        partnerPose.x = pP.x;
        partnerPose.z = pP.z;
        partnerPose.yaw = pP.yaw;
        partnerPose.walkAmp = pP.walkAmp;
        partnerPose.handTargetR = undefined;
        partnerPose.armR = undefined;
        partnerPose.armL = undefined;
        partnerPose.toolL = 'rag';
        partnerPose.toolR = 'brush';
        partnerPose.lookTarget = pP.lookAhead ?? [curTailX, 0.68, PB_Z];

        if (!pP.walking && t >= 0.23) {
          const scrubX = -Math.sin(elapsed * 13.5) * 0.055;
          const scrubZ = -Math.cos(elapsed * 9.0) * 0.018;
          partnerPose.crouch = 0.54;
          partnerPose.stanceWidth = 1.16;
          partnerPose.handTargetR = [curTailX + scrubX + 0.02, 0.74, PB_Z + 0.175 + scrubZ];
          partnerPose.handDirR = [-0.08, -0.34, -0.94];
          partnerPose.handTargetL = [curTailX - 0.18, 0.71, 0.55];
          partnerPose.effort = 0.5;
        }
      } else if (s === 5) {
        // STEP 6: Partner Operates Gantry Chain (-X); Lead Guides New OEM Tail Drum (+X Flank)
        const np = this.newOemDrumGroup.position;
        leadPose.armR = undefined;
        leadPose.armL = undefined;
        leadPose.toolL = 'none';
        leadPose.toolR = 'none';

        const pL = evalPerimeterWalk(
          [
            { u: 0.0, x: curTailX, z: -1.16, yaw: 0 },
            { u: 0.08, x: 4.35, z: -1.16 },
            { u: 0.16, x: 4.35, z: 1.38 },
            { u: 0.24, x: np.x + 0.62, z: 1.38, yaw: -0.46 }
          ],
          t,
          4.35
        );

        if (t < 0.24) {
          leadPose.x = pL.x;
          leadPose.z = pL.z;
          leadPose.yaw = pL.yaw;
          leadPose.walkAmp = pL.walkAmp;
          leadPose.lookTarget = [np.x, np.y, np.z];
        } else {
          const tgtLeadX = np.x + 0.62;
          const tgtLeadZ = Math.min(1.44, Math.max(1.18, np.z + 0.36));
          leadPose.x = tgtLeadX;
          leadPose.z = tgtLeadZ;
          leadPose.yaw = Math.atan2(np.x - tgtLeadX, np.z - tgtLeadZ);
          leadPose.crouch = np.y < 1.05 ? 0.26 : 0.08;
          applyCargoGuideHands(leadPose, np.x, np.y, np.z, 1, 0.44, 0.10, 0.09, -0.02);
        }

        const chainStandX = gantryX - 0.48;
        const chainStandZ = Math.min(1.52, Math.max(1.16, hoistZ));
        const pP = evalPerimeterWalk(
          [
            { u: 0.0, x: curTailX, z: 1.16, yaw: Math.PI },
            { u: 0.22, x: chainStandX, z: chainStandZ, yaw: 1.1 }
          ],
          t,
          4.35
        );
        partnerPose.handTargetR = undefined;
        partnerPose.armR = undefined;
        partnerPose.armL = undefined;
        partnerPose.toolL = 'none';
        partnerPose.toolR = 'none';

        if (t < 0.22) {
          partnerPose.x = pP.x;
          partnerPose.z = pP.z;
          partnerPose.yaw = pP.yaw;
          partnerPose.walkAmp = pP.walkAmp;
          partnerPose.lookTarget = pP.lookAhead ?? [gantryX, 1.85, hoistZ];
        } else {
          partnerPose.x = chainStandX;
          partnerPose.z = chainStandZ;
          partnerPose.yaw = Math.atan2(gantryX - 0.095 - chainStandX, Math.min(1.66, hoistZ) - chainStandZ);
          partnerPose.lookTarget = [gantryX, 2.24, hoistZ];

          const chainIK = computeChainHoistPullIK(
            gantryX,
            hoistZ,
            chainTiltRx,
            elapsed * 6.8,
            t < 0.94,
            -1
          );
          partnerPose.crouch = chainIK.crouchDip;
          partnerPose.handTargetL = chainIK.handL;
          partnerPose.handTargetR = chainIK.handR;
          partnerPose.gripL = chainIK.gripL;
          partnerPose.gripR = chainIK.gripR;
          partnerPose.effort = chainIK.effort;
        }
      } else if (s === 6) {
        // STEP 7: Torque SNL Caps -> Re-Mount RC Sensor -> Tension Screws -> Unlock LOTO -> Live Test Run
        const pL = evalPerimeterWalk(
          [
            { u: 0.00, x: 3.54, z: 1.18, yaw: -2.57 },
            { u: 0.07, x: 4.35, z: 1.18 },
            { u: 0.13, x: 4.35, z: -1.18 },
            { u: 0.17, x: curTailX, z: -1.18, yaw: 0 },
            { u: 0.36, x: curTailX, z: -1.18, yaw: 0 },
            { u: 0.47, x: 2.54, z: -1.16, yaw: 0 },
            { u: 0.63, x: 2.54, z: -1.16, yaw: 0 },
            { u: 0.75, x: tailLotoX, z: tailLotoStandZ, yaw: 0 },
            { u: 0.86, x: tailLotoX, z: tailLotoStandZ, yaw: 0 },
            { u: 0.94, x: 4.35, z: -1.38, yaw: -0.68 }
          ],
          t,
          4.35
        );
        leadPose.x = pL.x;
        leadPose.z = pL.z;
        leadPose.yaw = pL.yaw;
        leadPose.walkAmp = pL.walkAmp;
        leadPose.armR = undefined;
        leadPose.armL = undefined;
        leadPose.toolL = 'none';
        leadPose.toolR = t < 0.65 ? 'wrench' : t < 0.88 ? 'loto' : 'none';
        leadPose.lookTarget = pL.lookAhead ?? [X_TAIL, Y_DRUM, 0.0];

        if (!pL.walking && t >= 0.17 && t < 0.36) {
          const boltX = t < 0.27 ? curTailX - 0.073 : curTailX + 0.073;
          const ik = computeRatchetWrenchIK([boltX, 0.714, -PB_Z], -1, elapsed * 6.4, true);
          leadPose.crouch = 0.34;
          leadPose.stanceWidth = 1.18;
          leadPose.lookTarget = [boltX, 0.714, -PB_Z];
          leadPose.handTargetR = ik.handR;
          leadPose.handDirR = ik.dirR;
          leadPose.handTargetL = ik.handL;
          leadPose.gripL = 0.92;
          leadPose.effort = ik.effort;
        } else if (!pL.walking && t >= 0.47 && t < 0.63) {
          const ik = computeRatchetWrenchIK([TAIL_NUT_X, TAIL_NUT_Y, -PB_Z], -1, elapsed * 8.4);
          leadPose.crouch = 0.50;
          leadPose.lookTarget = [TAIL_NUT_X, TAIL_NUT_Y, -PB_Z];
          leadPose.handTargetR = ik.handR;
          leadPose.handDirR = ik.dirR;
          leadPose.handTargetL = [2.68, 0.69, -0.58];
          leadPose.effort = ik.effort;
        } else if (!pL.walking && t >= 0.75 && t < 0.86) {
          leadPose.crouch = 0.08;
          leadPose.lookTarget = [tailLotoX, 1.03, tailLotoZ];
          leadPose.handTargetL = [tailLotoX + 0.13, 1.08, tailLotoZ - 0.09];
          leadPose.handTargetR = [tailLotoX - 0.03, 1.03, tailLotoZ - 0.12];
        } else if (!pL.walking && t >= 0.94) {
          leadPose.lookTarget = Math.sin(elapsed * 1.1) > 0.45 ? [3.92, 1.56, 1.36] : [X_TAIL, Y_DRUM, 0.0];
        }

        const pP = evalPerimeterWalk(
          [
            { u: 0.00, x: 2.44, z: 1.16, yaw: 2.80 },
            { u: 0.12, x: curTailX, z: 1.18, yaw: Math.PI },
            { u: 0.36, x: curTailX, z: 1.18, yaw: Math.PI },
            { u: 0.47, x: 2.54, z: 1.16, yaw: Math.PI },
            { u: 0.63, x: 2.54, z: 1.16, yaw: Math.PI },
            { u: 0.82, x: 3.92, z: 1.36, yaw: -2.45 }
          ],
          t,
          4.35
        );
        partnerPose.x = pP.x;
        partnerPose.z = pP.z;
        partnerPose.yaw = pP.yaw;
        partnerPose.walkAmp = pP.walkAmp;
        partnerPose.handTargetR = undefined;
        partnerPose.armR = undefined;
        partnerPose.armL = undefined;
        partnerPose.toolL = t >= 0.82 ? 'clipboard' : 'none';
        partnerPose.toolR = t < 0.65 ? 'wrench' : t >= 0.82 ? 'pen' : 'none';
        partnerPose.lookTarget = pP.lookAhead ?? [X_TAIL, Y_DRUM, 0.0];

        if (!pP.walking && t >= 0.12 && t < 0.36) {
          const boltX = t < 0.24 ? curTailX - 0.073 : curTailX + 0.073;
          const ik = computeRatchetWrenchIK([boltX, 0.714, PB_Z], 1, elapsed * 6.4 + 0.4, true);
          partnerPose.crouch = 0.34;
          partnerPose.stanceWidth = 1.18;
          partnerPose.lookTarget = [boltX, 0.714, PB_Z];
          partnerPose.handTargetR = ik.handR;
          partnerPose.handDirR = ik.dirR;
          partnerPose.handTargetL = ik.handL;
          partnerPose.gripL = 0.92;
          partnerPose.effort = ik.effort;
        } else if (!pP.walking && t >= 0.47 && t < 0.63) {
          const ik = computeRatchetWrenchIK([TAIL_NUT_X, TAIL_NUT_Y, PB_Z], 1, elapsed * 8.4 + 0.3);
          partnerPose.crouch = 0.50;
          partnerPose.lookTarget = [TAIL_NUT_X, TAIL_NUT_Y, PB_Z];
          partnerPose.handTargetR = ik.handR;
          partnerPose.handDirR = ik.dirR;
          partnerPose.handTargetL = [2.42, 0.69, 0.58];
          partnerPose.effort = ik.effort;
        } else if (!pP.walking && t >= 0.82) {
          partnerPose.lookTarget = [X_TAIL, Y_DRUM, 0.15];
          partnerPose.armL = [-0.66, 0.22, -0.92];
          partnerPose.handTargetR = [3.79 + Math.sin(elapsed * 7.5) * 0.012, 1.16, 1.22];
        }
      }
    }

    this.workerLead.applyPose(leadPose, dt);
    this.workerPartner.applyPose(partnerPose, dt);
    return out;
  }

  private syncLotoHardware(locked: boolean): void {
    this.props.lotoPadlockGroup.visible = locked;
    this.props.lotoHandleGroup.rotation.z = locked ? -Math.PI * 0.45 : 0;
    if (locked) {
      this.props.lotoLedMat.color.setHex(0xef4444);
      this.props.lotoLedMat.emissive.setHex(0x991b1b);
    } else {
      this.props.lotoLedMat.color.setHex(0x22c55e);
      this.props.lotoLedMat.emissive.setHex(0x16a34a);
    }
  }

  private getAltCargoTrolleyRest(
    meta: PartSopConfig,
    isNew: boolean
  ): THREE.Vector3 {
    const deckTop = 0.766;
    let lx = isNew ? -0.34 : 0.26;
    let lz = 0;
    let ly = deckTop + 0.06;
    switch (meta.cargoKind) {
      case 'belt_roll':
        lx = isNew ? -0.36 : 0.36;
        ly = deckTop + 0.24;
        break;
      case 'mast':
        lx = -0.06;
        lz = isNew ? -0.20 : 0.20;
        ly = deckTop + 0.028;
        break;
      case 'skirt':
        lx = -0.06;
        lz = isNew ? -0.24 : 0.24;
        ly = deckTop + 0.012;
        break;
      case 'carry_station':
        lx = isNew ? -0.34 : 0.28;
        ly = deckTop + 0.023;
        break;
      case 'return_roller':
        lx = isNew ? -0.32 : 0.24;
        ly = deckTop + 0.055;
        break;
      case 'belt_motor':
        lx = -0.18;
        lz = isNew ? -0.24 : 0.24;
        ly = deckTop + 0.125;
        break;
      case 'travel_motor':
        lx = isNew ? -0.34 : 0.26;
        ly = deckTop + 0.125;
        break;
      case 'wheelset':
        lx = isNew ? -0.34 : 0.26;
        ly = deckTop + 0.130;
        break;
      case 'rail_seg':
        lx = -0.06;
        lz = isNew ? -0.24 : 0.24;
        ly = deckTop + 0.045;
        break;
      case 'guides_trc':
        lx = isNew ? -0.32 : 0.24;
        ly = deckTop + 0.060;
        break;
      default:
        lx = isNew ? -0.36 : 0.36;
        ly = 0.964;
        break;
    }
    return new THREE.Vector3(meta.trolleyPos.x + lx, ly, meta.trolleyPos.z + lz);
  }

  private syncAltCargoTrajectories(
    out: SopEvaluationOutput,
    meta: PartSopConfig,
    stationWorld: THREE.Vector3,
    phase: SopAssetPhase,
    phaseT: number,
    sideSign: 1 | -1,
    liftY: number
  ): THREE.Vector3 {
    // Always clear any residual spin/scale leaked from belt SOP (newAltCargoGroup / oldAltCargoGroup)!
    this.newAltCargoGroup.rotation.set(0, 0, 0);
    this.oldAltCargoGroup.rotation.set(0, 0, 0);
    this.newAltCargoGroup.scale.set(1, 1, 1);
    this.oldAltCargoGroup.scale.set(1, 1, 1);
    out.assetPhase = phase;

    const trolleyNewWorld = this.getAltCargoTrolleyRest(meta, true);
    const trolleyOldWorld = this.getAltCargoTrolleyRest(meta, false);
    const sideClearZ = sideSign * (meta.cargoKind === 'travel_motor' ? 1.26 : 1.22);
    const safeLiftY = Math.max(liftY, Math.max(trolleyOldWorld.y, trolleyNewWorld.y) + 0.25);
    const isSkirtCargo = meta.cargoKind === 'skirt';
    const isMastCargo = meta.cargoKind === 'mast';
    out.partRotZ = 0;

    if (phase === 'PRE_EXTRACT') {
      out.partOffset.set(0, 0, 0);
      out.partVisible = true;
      out.newPartInConveyor = false;
      this.newAltCargoGroup.position.copy(trolleyNewWorld);
      this.newAltCargoGroup.visible = true;
      this.oldAltCargoGroup.visible = false;
      return stationWorld.clone();
    }

    if (phase === 'EXTRACTING') {
      const pSlide = smoothstep(0.0, 0.32, phaseT);
      const pUp = isSkirtCargo ? smoothstep(0.34, 0.58, phaseT) : smoothstep(0.30, 0.56, phaseT);
      const pTrolley = smoothstep(0.54, 0.84, phaseT);
      const pDown = smoothstep(0.84, 1.0, phaseT);
      const curX = lerp(stationWorld.x, trolleyOldWorld.x, pTrolley);
      const curZ = lerp(lerp(stationWorld.z, sideClearZ, pSlide), trolleyOldWorld.z, pTrolley);
      const slideLift = isSkirtCargo ? 0 : pSlide * 0.04;
      const curY = lerp(stationWorld.y + slideLift, safeLiftY, pUp) - pDown * (safeLiftY - trolleyOldWorld.y);
      out.partOffset.set(curX - stationWorld.x, curY - stationWorld.y, curZ - stationWorld.z);
      if (isMastCargo) {
        out.partRotZ = lerp(0, -Math.PI / 2, pTrolley);
      }
      out.partVisible = true;
      out.newPartInConveyor = false;
      this.newAltCargoGroup.position.copy(trolleyNewWorld);
      this.newAltCargoGroup.visible = true;
      this.oldAltCargoGroup.visible = false;
      return new THREE.Vector3(curX, curY, curZ);
    }

    if (phase === 'EXTRACTED_WAITING') {
      // BUG-01 FIX: Machine slot stays EMPTY; removed old unit stays on Service Trolley OLD slot!
      out.partOffset.subVectors(trolleyOldWorld, stationWorld);
      out.partVisible = false;
      out.newPartInConveyor = false;
      this.oldAltCargoGroup.position.copy(trolleyOldWorld);
      this.oldAltCargoGroup.visible = true;
      this.newAltCargoGroup.position.copy(trolleyNewWorld);
      this.newAltCargoGroup.visible = true;
      return trolleyOldWorld.clone();
    }

    if (phase === 'INSTALLING') {
      const pUp = smoothstep(0.0, 0.22, phaseT);
      const pTrolley = smoothstep(0.20, 0.56, phaseT);
      const pLower = smoothstep(0.56, 0.78, phaseT);
      const pSlideIn = smoothstep(0.76, 1.0, phaseT);
      const curX = lerp(trolleyNewWorld.x, stationWorld.x, pTrolley);
      const curZ = lerp(lerp(trolleyNewWorld.z, sideClearZ, pTrolley), stationWorld.z, pSlideIn);
      const curY =
        lerp(trolleyNewWorld.y, safeLiftY, pUp) - pLower * (safeLiftY - (stationWorld.y + 0.03)) - pSlideIn * 0.03;
      this.newAltCargoGroup.position.set(curX, curY, curZ);
      if (isMastCargo) {
        this.newAltCargoGroup.rotation.z = lerp(0, Math.PI / 2, pTrolley);
      }
      this.newAltCargoGroup.visible = true;
      this.oldAltCargoGroup.position.copy(trolleyOldWorld);
      this.oldAltCargoGroup.visible = true;
      out.partOffset.subVectors(trolleyOldWorld, stationWorld);
      out.partVisible = false;
      out.newPartInConveyor = false;
      return new THREE.Vector3(curX, curY, curZ);
    }

    // INSTALLED_NEW: new OEM part sits cleanly in the conveyor; removed worn part remains on Service Trolley!
    this.newAltCargoGroup.visible = false;
    this.oldAltCargoGroup.position.copy(trolleyOldWorld);
    this.oldAltCargoGroup.visible = true;
    out.partOffset.set(0, 0, 0);
    out.partVisible = true;
    out.newPartInConveyor = true;
    return stationWorld.clone();
  }

  /**
   * 6-Step EP200 Rubber Belt Replacement:
   * 0: LOTO Dual Drives -> 1: Slack Tail + Lift Skirts -> 2: Gantry Extract Old Belt
   * -> 3: Gantry Sling Fresh Belt -> 4: Splice & Seat -> 5: Re-Tension, Reseal & Run Test
   */
  private evaluateBeltSOP(dt: number, elapsed: number, out: SopEvaluationOutput): SopEvaluationOutput {
    const meta = PART_SOP_META.belt;
    const s = this.stepIndex;
    const t = this.started ? this.stepProgress : 0;

    const X_ANCHOR = -4.55;
    const X_SPLICE = 1.20;

    out.shuttleParkX = this.started ? (s === 0 ? smoothstep(0.05, 0.48, t) * 0.65 : 0.65) : 0;
    const bayX = X_ANCHOR; // Keep floor props anchored cleanly — never slide across concrete!
    const chockX = 2.0 + out.shuttleParkX;
    const headWorldX = X_HEAD + out.shuttleParkX;

    this.props.trolleyGroup.position.set(bayX, 0, meta.trolleyPos.z);
    this.props.lotoPedestalGroup.position.set(meta.lotoPos.x, 0, meta.lotoPos.z);
    this.props.beltStandGroup.position.set(bayX, 0, 0);
    this.props.beltStandGroup.visible = true;

    const lotoDone = this.started && (s > 1 || (s === 1 && t > 0.68));
    const lotoCleared = this.started && s === 7 && t > 0.72;
    out.lotoLocked = lotoDone && !lotoCleared;
    this.syncLotoHardware(out.lotoLocked);

    out.chocksPlaced =
      this.started && ((s === 1 && t >= 0.34) || (s >= 2 && s <= 6) || (s === 7 && t < 0.56));
    this.props.wheelChocksGroup.visible = out.chocksPlaced;
    this.props.wheelChocksGroup.position.set(chockX, 0, 0.74);

    let slackFrac = 0;
    let skirtLiftFrac = 0;
    if (this.started) {
      if (s === 2) {
        slackFrac = smoothstep(0.32, 0.58, t);
        skirtLiftFrac = smoothstep(0.42, 0.58, t);
      } else if (s >= 3 && s <= 6) {
        slackFrac = 1;
        skirtLiftFrac = 1;
      } else if (s === 7) {
        slackFrac = 1 - smoothstep(0.16, 0.38, t);
        skirtLiftFrac = 1 - smoothstep(0.14, 0.34, t);
      }
    }
    out.tailSlackM = slackFrac * 0.085;
    const curTailNutX = TAIL_NUT_X + out.shuttleParkX - out.tailSlackM;
    out.skirtLiftM = skirtLiftFrac * 0.14;
    out.skirtRemoved =
      this.started && ((s === 2 && t >= 0.58) || (s >= 3 && s <= 6) || (s === 7 && t < 0.14));
    out.headDeflectorVisible = !out.skirtRemoved;

    if (this.started && s === 6) {
      out.beltSpliceBridgeT = 1;
    } else if (this.started && s === 7) {
      out.beltSpliceBridgeT = 1 - smoothstep(0.0, 0.14, t);
    } else {
      out.beltSpliceBridgeT = 0;
    }

    out.assetPhase = !this.started || s < 3
      ? 'PRE_EXTRACT'
      : s === 3
        ? 'EXTRACTING'
        : s === 4
          ? 'EXTRACTED_WAITING'
          : s === 5
            ? 'INSTALLING'
            : 'INSTALLED_NEW';
    out.newPartInConveyor = this.started && s >= 5;
    if (this.started) {
      // Zero overlap at Step 4 (t = 0.16 handoff); Step 6 fresh belt appears once feed strap enters head (t >= 0.24)
      if (s === 3) out.partVisible = t < 0.16;
      else if (s === 4) out.partVisible = false;
      else if (s === 5) out.partVisible = t >= 0.24;
      else out.partVisible = true;
    } else {
      out.partVisible = true;
    }

    out.cleanGlow = this.started && s === 4 && t < 0.48 ? Math.sin((t / 0.48) * Math.PI) : 0;
    out.completeTestRun = this.started && s === 7 && t >= 0.74;
    out.testRunDir = this.started && s === 7 && t >= 0.87 ? -1 : 1;

    // ── Workshop Cold Splicing Props (Belt Clamps, Cut Seam, Splicing Workbench & Step-Lap) ──
    const clampsOnCut = this.started && s === 2 && t >= 0.58;
    const clampsOnBench = this.started && (s === 6 || (s === 7 && t < 0.12));
    this.props.beltClampsGroup.visible = clampsOnCut || clampsOnBench;
    this.props.beltClampsGroup.position.set(X_SPLICE, clampsOnBench ? 1.266 : 0.945, 0);

    this.props.spliceCutLineGroup.visible =
      this.started && ((s === 2 && t >= 0.74) || (s === 3 && t < 0.16));
    this.props.spliceCutLineGroup.position.set(X_SPLICE, 0.908, 0);

    this.props.spliceTableGroup.visible = clampsOnBench;
    this.props.spliceTableGroup.position.set(X_SPLICE, 0, 0);

    this.props.spliceSeamGroup.visible = this.started && s === 6;
    this.props.spliceSeamGroup.position.set(X_SPLICE, 0, 0);
    if (this.props.spliceSeamGroup.visible) {
      if (t < 0.40) {
        this.props.spliceSeamMat.color.setHex(0x9e9585);
        this.props.spliceSeamMat.roughness = 0.92;
      } else if (t < 0.72) {
        this.props.spliceSeamMat.color.setHex(0xd97706);
        this.props.spliceSeamMat.roughness = 0.34;
      } else {
        const k = smoothstep(0.72, 0.94, t);
        this.props.spliceSeamMat.color.setHex(0xd97706).lerp(new THREE.Color(0x1b2028), k);
        this.props.spliceSeamMat.roughness = lerp(0.34, 0.80, k);
      }
    }

    // ── Roll & Scrap Belt Trajectory + Overhead A-Frame Gantry ──
    const newRollTrolley = new THREE.Vector3(bayX - 0.36, 1.004, meta.trolleyPos.z);
    const oldRollTrolley = new THREE.Vector3(bayX + 0.36, 1.004, meta.trolleyPos.z);
    const standRollPos = new THREE.Vector3(bayX, 0.612, 0);

    let gantryX = bayX;
    let hoistZ = 2.02;
    let hookY = 2.16;
    let chainPulling = false;
    let chainTiltRx = 0;

    // New EP200 × 800 Roll placement
    if (!this.started || s <= 3 || (s === 4 && t < 0.46)) {
      this.newAltCargoGroup.position.copy(newRollTrolley);
      this.newAltCargoGroup.rotation.set(0, 0, 0);
      this.newAltCargoGroup.scale.set(1, 1, 1);
      this.newAltCargoGroup.visible = true;
    } else if (s === 4 && t >= 0.46) {
      const hT = smoothstep(0.48, 0.96, t);
      const liftArc = Math.sin(hT * Math.PI);
      const curX = lerp(newRollTrolley.x, standRollPos.x, hT);
      const curY = lerp(newRollTrolley.y, standRollPos.y, hT) + liftArc * 0.62;
      const curZ = lerp(newRollTrolley.z, standRollPos.z, hT);
      this.newAltCargoGroup.position.set(curX, curY, curZ);
      this.newAltCargoGroup.rotation.set(0, 0, 0);
      this.newAltCargoGroup.scale.set(1, 1, 1);
      this.newAltCargoGroup.visible = true;

      const rigT = smoothstep(0.46, 0.56, t);
      gantryX = curX;
      hoistZ = lerp(2.02, curZ, rigT);
      hookY = Math.min(2.17, lerp(2.16, curY + 0.44, rigT));
      chainPulling = this.playing && hT > 0.05 && hT < 0.94;
      chainTiltRx = t >= 0.48 ? Math.atan2(hoistZ - Math.min(1.66, hoistZ), 1.05) : 0;
    } else if (s === 5) {
      const unwindShrink = lerp(1.0, 0.34, smoothstep(0.18, 0.92, t));
      this.newAltCargoGroup.position.copy(standRollPos);
      this.newAltCargoGroup.rotation.set(0, 0, -Math.min(0.92, t) * Math.PI * 5.0);
      this.newAltCargoGroup.scale.set(unwindShrink, unwindShrink, 1);
      this.newAltCargoGroup.visible = t < 0.92;
    } else {
      this.newAltCargoGroup.scale.set(1, 1, 1);
      this.newAltCargoGroup.visible = false;
    }

    // Worn Coiled EP200 Scrap Spool placement (Step 4 extract -> Steps 5-8 on Trolley; zero overlap at t = 0.16)
    if (this.started && s === 3) {
      const hT = smoothstep(0.34, 0.94, t);
      const curX = lerp(headWorldX - 0.58, oldRollTrolley.x, smoothstep(0.25, 0.94, hT));
      const curY = lerp(0.56, oldRollTrolley.y, hT) + Math.sin(hT * Math.PI) * 0.66;
      const curZ = lerp(0.0, oldRollTrolley.z, smoothstep(0.08, 0.94, hT));
      this.oldAltCargoGroup.position.set(curX, curY, curZ);
      this.oldAltCargoGroup.rotation.set(0, 0, -t * 1.4);
      this.oldAltCargoGroup.scale.set(1, 1, 1);
      this.oldAltCargoGroup.visible = t >= 0.16;

      const rigT = smoothstep(0.16, 0.34, t);
      gantryX = curX;
      hoistZ = lerp(2.02, curZ, rigT);
      hookY = Math.min(2.17, lerp(2.16, curY + 0.44, rigT));
      chainPulling = this.playing && t > 0.34 && t < 0.93;
      chainTiltRx = t >= 0.34 ? Math.atan2(hoistZ - Math.min(1.66, hoistZ), 1.05) : 0;
    } else if (this.started && s >= 4) {
      this.oldAltCargoGroup.position.copy(oldRollTrolley);
      this.oldAltCargoGroup.rotation.set(0, 0, 0);
      this.oldAltCargoGroup.scale.set(1, 1, 1);
      this.oldAltCargoGroup.visible = true;
    } else {
      this.oldAltCargoGroup.visible = false;
    }

    // Feed strap ribbon bridging inline Roller Stand (-4.55, top=0.852) -> Parked Head Pulley (-2.35, top=0.905) during Step 6 threading
    if (this.started && s === 5 && t < 0.92) {
      const reach = 0.68 + 0.32 * smoothstep(0.0, 0.28, t);
      const tailSpan = 1 - smoothstep(0.88, 1.0, t) * 0.45;
      const spanLen = Math.max(0.25, (headWorldX - bayX) * reach * tailSpan);
      const sx = spanLen / 1.12;
      const startX = tailSpan < 0.99 ? headWorldX - spanLen : bayX;
      const midX = startX + spanLen * 0.5;
      const frac = Math.max(0, Math.min(1, (midX - bayX) / Math.max(0.1, headWorldX - bayX)));
      const yMid = lerp(0.852, 0.905, frac);
      this.props.beltFeedStrapMesh.visible = true;
      this.props.beltFeedStrapMesh.position.set(midX, yMid, 0);
      this.props.beltFeedStrapMesh.rotation.z = Math.atan2(0.053, Math.max(0.2, headWorldX - bayX));
      this.props.beltFeedStrapMesh.scale.set(sx, 1, 1);
    } else {
      this.props.beltFeedStrapMesh.visible = false;
    }

    this.positionGantryHoist(gantryX, hoistZ, hookY, this.started && (s === 3 || (s === 4 && t >= 0.44)), chainPulling, chainTiltRx, elapsed);

    const leadPose: WorkerPoseParams = {
      x: 0.25,
      z: 1.45,
      yaw: 2.75,
      lookTarget: [0.0, 0.92, 0.0],
      toolL: 'clipboard',
      toolR: 'pen',
      armL: [-0.66, 0.22, -0.92],
      armR: [-0.22, -0.08, -0.44],
      breathPhase: elapsed * 2.0
    };
    const partnerPose: WorkerPoseParams = {
      x: -3.25,
      z: 1.56,
      yaw: -2.45,
      lookTarget: [bayX - 0.36, 0.72, meta.trolleyPos.z],
      toolL: 'clipboard',
      toolR: 'pen',
      armL: [-0.66, 0.22, -0.92],
      handTargetR: [-3.37, 1.15 + Math.sin(elapsed * 2.1) * 0.01, 1.42],
      breathPhase: elapsed * 2.05
    };

    if (this.started) {
      leadPose.handTargetL = undefined;
      leadPose.handTargetR = undefined;
      partnerPose.handTargetL = undefined;
      partnerPose.handTargetR = undefined;
      if (s === 0) {
        if (t < 0.48) {
          leadPose.lookTarget = [headWorldX + 1.2, 0.90, 0.0];
          leadPose.handTargetR = [0.12, 1.15 + Math.sin(elapsed * 3.0) * 0.012, 1.32];
          partnerPose.lookTarget = [bayX - 0.36, 0.72, meta.trolleyPos.z];
          partnerPose.handTargetR = [-3.37, 1.15 + Math.sin(elapsed * 2.1) * 0.01, 1.42];
        } else {
          const pL = evalHumanPath(
            [
              { u: 0.48, x: 0.25, z: 1.45, yaw: 2.75 },
              { u: 0.88, x: 1.20, z: 1.18, yaw: Math.PI }
            ],
            t
          );
          leadPose.x = pL.x;
          leadPose.z = pL.z;
          leadPose.yaw = pL.yaw;
          leadPose.walkAmp = pL.walkAmp;
          leadPose.armR = undefined;
          leadPose.handTargetR = undefined;
          leadPose.lookTarget = pL.lookAhead ?? [1.20, 0.90, 0.0];
          if (!pL.walking) {
            leadPose.crouch = 0.14;
            leadPose.handTargetR = [1.05, 1.05, 0.88];
          }

          const pP = evalHumanPath(
            [
              { u: 0.48, x: -3.25, z: 1.56, yaw: -2.45 },
              { u: 0.90, x: -2.85, z: 1.45, yaw: -2.50 }
            ],
            t
          );
          partnerPose.x = pP.x;
          partnerPose.z = pP.z;
          partnerPose.yaw = pP.yaw;
          partnerPose.walkAmp = pP.walkAmp;
          partnerPose.armR = undefined;
          partnerPose.handTargetR = undefined;
          partnerPose.lookTarget = [bayX - 0.36, 0.72, meta.trolleyPos.z];
          if (!pP.walking) {
            partnerPose.handTargetR = [-2.95, 1.14 + Math.sin(elapsed * 6) * 0.01, 1.32];
          }
        }
      } else if (s === 1) {
        // Partner locks Dual LOTO (belt + shuttle panels) on -Z & performs Try-Start; Lead installs Rail Wheel Chocks at parked rear bogie (x = 2.65)
        const pL = evalHumanPath(
          [
            { u: 0.0, x: 1.20, z: 1.18, yaw: Math.PI },
            { u: 0.28, x: chockX, z: 1.18, yaw: Math.PI },
            { u: 0.72, x: chockX, z: 1.18, yaw: Math.PI },
            { u: 0.90, x: chockX, z: 1.22, yaw: Math.PI }
          ],
          t
        );
        leadPose.x = pL.x;
        leadPose.z = pL.z;
        leadPose.yaw = pL.yaw;
        leadPose.walkAmp = pL.walkAmp;
        leadPose.toolL = t > 0.72 ? 'clipboard' : 'none';
        leadPose.toolR = t > 0.72 ? 'pen' : 'none';
        leadPose.armL = t > 0.72 ? [-0.66, 0.22, -0.92] : undefined;
        leadPose.armR = undefined;
        leadPose.lookTarget = [chockX, 0.20, 0.74];
        if (!pL.walking && t >= 0.28 && t < 0.72) {
          leadPose.crouch = 0.72;
          leadPose.kneel = 0.42;
          leadPose.handTargetL = [chockX - 0.18, 0.16, 0.80];
          leadPose.handTargetR = [chockX + 0.18, 0.16, 0.80];
          leadPose.effort = 0.55;
        } else if (!pL.walking && t >= 0.90) {
          leadPose.handTargetR = [chockX - 0.12, 1.16, 1.08];
        }

        const pP = evalPerimeterWalk(
          [
            { u: 0.0, x: -2.85, z: 1.45, yaw: -2.50 },
            { u: 0.22, x: -5.95, z: 1.45 },
            { u: 0.46, x: -5.95, z: -1.88 },
            { u: 0.58, x: meta.lotoPos.x, z: -1.88, yaw: 0 }
          ],
          t,
          -5.95
        );
        partnerPose.x = pP.x;
        partnerPose.z = pP.z;
        partnerPose.yaw = pP.yaw;
        partnerPose.walkAmp = pP.walkAmp;
        partnerPose.toolL = t < 0.58 ? 'clipboard' : 'none';
        partnerPose.toolR = t >= 0.52 && t < 0.74 ? 'loto' : 'none';
        partnerPose.armL = undefined;
        partnerPose.armR = undefined;
        partnerPose.lookTarget = pP.lookAhead ?? [meta.lotoPos.x, 1.05, meta.lotoPos.z];
        if (!pP.walking && t >= 0.58) {
          partnerPose.crouch = 0.08;
          partnerPose.handTargetL = [meta.lotoPos.x - 0.12, 1.08, meta.lotoPos.z - 0.16];
          partnerPose.handTargetR = [meta.lotoPos.x + 0.04, 1.02, meta.lotoPos.z - 0.18];
        }
      } else if (s === 2) {
        // Slack Tail Take-Up Evenly (actual parked nut x = 3.226 -> 3.141!) -> Clamp -> 90° Cut Old Belt
        const pL = evalPerimeterWalk(
          [
            { u: 0.0, x: chockX, z: 1.22, yaw: Math.PI },
            { u: 0.14, x: 3.20, z: 1.16, yaw: Math.PI },
            { u: 0.58, x: 3.20, z: 1.16, yaw: Math.PI },
            { u: 0.72, x: X_SPLICE, z: 1.14, yaw: Math.PI }
          ],
          t,
          -5.95
        );
        leadPose.x = pL.x;
        leadPose.z = pL.z;
        leadPose.yaw = pL.yaw;
        leadPose.walkAmp = pL.walkAmp;
        leadPose.toolL = 'none';
        leadPose.toolR = t < 0.62 ? 'wrench' : 'knife';
        leadPose.armL = undefined;
        leadPose.armR = undefined;
        leadPose.lookTarget =
          t < 0.62 ? [curTailNutX, TAIL_NUT_Y, PB_Z] : [X_SPLICE, 0.92, 0.0];
        if (!pL.walking && t >= 0.14 && t < 0.58) {
          const rPhase = t >= 0.32 ? elapsed * 7.6 : 0;
          const ik = computeRatchetWrenchIK([curTailNutX, TAIL_NUT_Y, PB_Z], 1, rPhase);
          leadPose.crouch = 0.46;
          leadPose.handTargetR = ik.handR;
          leadPose.handDirR = ik.dirR;
          leadPose.handTargetL = [curTailNutX - 0.16, 0.71, 0.58];
          leadPose.effort = ik.effort;
        } else if (!pL.walking && t >= 0.72) {
          const cutU = smoothstep(0.72, 0.96, t);
          leadPose.crouch = 0.24;
          leadPose.handTargetR = [X_SPLICE + 0.06, 0.97, lerp(0.18, 0.48, cutU)];
          leadPose.handDirR = [0, -0.45, -0.89];
          leadPose.handTargetL = [X_SPLICE - 0.18, 0.96, 0.45];
          leadPose.effort = 0.45;
        }

        const pP = evalPerimeterWalk(
          [
            { u: 0.0, x: meta.lotoPos.x, z: -1.88, yaw: 0 },
            { u: 0.16, x: -2.65, z: -1.42 },
            { u: 0.28, x: -0.35, z: -1.42 },
            { u: 0.40, x: 3.20, z: -1.16, yaw: 0 },
            { u: 0.58, x: 3.20, z: -1.16, yaw: 0 },
            { u: 0.72, x: X_SPLICE, z: -1.14, yaw: 0 }
          ],
          t,
          -5.95
        );
        partnerPose.x = pP.x;
        partnerPose.z = pP.z;
        partnerPose.yaw = pP.yaw;
        partnerPose.walkAmp = pP.walkAmp;
        partnerPose.toolL = 'none';
        partnerPose.toolR = t < 0.60 ? 'wrench' : 'none';
        partnerPose.armL = undefined;
        partnerPose.armR = undefined;
        partnerPose.lookTarget = pP.lookAhead ?? [X_SPLICE, 0.92, 0.0];
        if (!pP.walking && t >= 0.40 && t < 0.58) {
          const ik = computeRatchetWrenchIK([curTailNutX, TAIL_NUT_Y, -PB_Z], -1, elapsed * 7.6 + 0.3);
          partnerPose.crouch = 0.46;
          partnerPose.handTargetR = ik.handR;
          partnerPose.handDirR = ik.dirR;
          partnerPose.handTargetL = [curTailNutX + 0.18, 0.71, -0.58];
          partnerPose.effort = ik.effort;
        } else if (!pP.walking && t >= 0.72) {
          partnerPose.crouch = 0.22;
          partnerPose.handTargetL = [X_SPLICE + 0.44, 0.97, -0.45];
          partnerPose.handTargetR = [X_SPLICE - 0.44, 0.97, -0.45];
        }
      } else if (s === 3) {
        // Strip & Coil Old EP200 Belt via Overhead Gantry (+Z Lead >= 0.96m clear of roll / -Z Coil Guide Partner)
        const chainStandX = gantryX + 0.96;
        const chainStandZ = Math.min(1.48, Math.max(1.18, hoistZ));
        const pL = evalPerimeterWalk(
          [
            { u: 0.0, x: X_SPLICE, z: 1.14, yaw: Math.PI },
            { u: 0.34, x: chainStandX, z: chainStandZ, yaw: -1.45 }
          ],
          t,
          -5.95
        );
        leadPose.armL = undefined;
        leadPose.armR = undefined;
        leadPose.toolL = 'none';
        leadPose.toolR = 'none';
        const cPosLead = this.oldAltCargoGroup.position;
        if (t < 0.34) {
          leadPose.x = pL.x;
          leadPose.z = pL.z;
          leadPose.yaw = pL.yaw;
          leadPose.walkAmp = pL.walkAmp;
          leadPose.lookTarget = pL.lookAhead ?? [gantryX, 1.85, hoistZ];
        } else {
          leadPose.x = chainStandX;
          leadPose.z = chainStandZ;
          leadPose.yaw = Math.atan2(cPosLead.x - chainStandX, cPosLead.z - chainStandZ);
          leadPose.crouch = cPosLead.y < 1.0 ? 0.22 : 0.08;
          applyCargoGuideHands(leadPose, cPosLead.x, cPosLead.y, cPosLead.z, 1, 0.28, 0.34, 0.14, 0);
        }

        const pP = evalPerimeterWalk(
          [
            { u: 0.0, x: X_SPLICE, z: -1.14, yaw: 0 },
            { u: 0.14, x: -0.35, z: -1.42 },
            { u: 0.24, x: -2.40, z: -1.42 },
            { u: 0.34, x: -3.45, z: -1.38, yaw: -0.45 }
          ],
          t,
          -5.95
        );
        partnerPose.x = pP.x;
        partnerPose.z = pP.z;
        partnerPose.yaw = pP.yaw;
        partnerPose.walkAmp = pP.walkAmp;
        partnerPose.toolL = 'none';
        partnerPose.toolR = 'none';
        partnerPose.armL = undefined;
        partnerPose.armR = undefined;
        const cPos = this.oldAltCargoGroup.position;
        if (!pP.walking && t >= 0.34) {
          partnerPose.yaw = Math.atan2(cPos.x - partnerPose.x, cPos.z - partnerPose.z);
          partnerPose.crouch = cPos.y < 1.0 ? 0.24 : 0.08;
          applyCargoGuideHands(partnerPose, cPos.x, cPos.y, cPos.z, -1, 0.28, 0, 0.14, 0);
        } else {
          partnerPose.lookTarget = pP.lookAhead ?? [cPos.x, cPos.y, cPos.z];
        }
      } else if (s === 4) {
        // Phase A (0..0.46): Clean Frame & Spin-Check Idlers; Phase B (0.46..1.0): Hoist Fresh Roll onto Stand (>= 0.96m clear!)
        const chainStandX = gantryX + 0.96;
        const chainStandZ = Math.min(1.48, Math.max(1.18, hoistZ));
        const pL = evalPerimeterWalk(
          [
            { u: 0.0, x: oldRollTrolley.x + 0.96, z: 1.48, yaw: 2.0 },
            { u: 0.18, x: -0.45, z: 1.18, yaw: Math.PI },
            { u: 0.36, x: 0.65, z: 1.18, yaw: Math.PI },
            { u: 0.52, x: chainStandX, z: chainStandZ, yaw: -1.45 }
          ],
          t,
          -5.95
        );
        leadPose.armL = undefined;
        leadPose.armR = undefined;
        leadPose.toolL = 'none';
        leadPose.toolR = t < 0.44 ? 'brush' : 'none';
        const nrLead = this.newAltCargoGroup.position;
        if (t < 0.52) {
          leadPose.x = pL.x;
          leadPose.z = pL.z;
          leadPose.yaw = pL.yaw;
          leadPose.walkAmp = pL.walkAmp;
          leadPose.lookTarget = [leadPose.x, 0.92, 0.0];
          if (t >= 0.16 && t <= 0.40) {
            const scrub = Math.sin(elapsed * 9.5) * 0.18;
            leadPose.crouch = 0.22;
            leadPose.handTargetR = [leadPose.x + scrub, 0.96, 0.42];
          }
        } else {
          leadPose.x = chainStandX;
          leadPose.z = chainStandZ;
          leadPose.yaw = Math.atan2(nrLead.x - chainStandX, nrLead.z - chainStandZ);
          leadPose.crouch = nrLead.y < 0.95 ? 0.22 : 0.08;
          applyCargoGuideHands(leadPose, nrLead.x, nrLead.y, nrLead.z, 1, 0.28, 0.34, 0.14, 0);
        }

        const pP = evalPerimeterWalk(
          [
            { u: 0.0, x: -3.45, z: -1.38, yaw: 0.4 },
            { u: 0.12, x: -2.40, z: -1.42 },
            { u: 0.24, x: -0.35, z: -1.40, yaw: 0 },
            { u: 0.36, x: -2.40, z: -1.42 },
            { u: 0.48, x: -3.95, z: -1.36, yaw: -0.6 }
          ],
          t,
          -5.95
        );
        partnerPose.x = pP.x;
        partnerPose.z = pP.z;
        partnerPose.yaw = pP.yaw;
        partnerPose.walkAmp = pP.walkAmp;
        partnerPose.toolL = 'none';
        partnerPose.toolR = t < 0.42 ? 'brush' : 'none';
        partnerPose.armL = undefined;
        partnerPose.armR = undefined;
        const nr = this.newAltCargoGroup.position;
        if (!pP.walking && t >= 0.48) {
          partnerPose.yaw = Math.atan2(nr.x - partnerPose.x, nr.z - partnerPose.z);
          partnerPose.crouch = nr.y < 0.90 ? 0.28 : 0.12;
          applyCargoGuideHands(partnerPose, nr.x, nr.y, nr.z, -1, 0.30, 0, 0.15, 0);
        } else {
          partnerPose.lookTarget = t < 0.44 ? [partnerPose.x, 0.85, 0.0] : [nr.x, nr.y, nr.z];
        }
      } else if (s === 5) {
        // Thread Fresh EP200 × 800 Belt from Inline Stand Over Head Pulley -> Carry Rollers -> Tail -> Splice Bench
        const pL = evalPerimeterWalk(
          [
            { u: 0.0, x: standRollPos.x + 0.96, z: 1.48, yaw: 1.45 },
            { u: 0.18, x: headWorldX, z: 1.22, yaw: 1.85 },
            { u: 0.56, x: 2.95, z: 1.22, yaw: 1.85 },
            { u: 0.72, x: 2.95, z: 1.22, yaw: -1.57 },
            { u: 0.94, x: X_SPLICE, z: 1.16, yaw: Math.PI }
          ],
          t,
          -5.95
        );
        leadPose.x = pL.x;
        leadPose.z = pL.z;
        leadPose.yaw = pL.yaw;
        leadPose.walkAmp = pL.walkAmp;
        leadPose.toolL = 'none';
        leadPose.toolR = 'none';
        leadPose.armL = undefined;
        leadPose.armR = undefined;
        leadPose.lookTarget = t <= 0.18 ? [headWorldX, 0.90, 0.0] : t <= 0.60 ? [leadPose.x + 0.55, 0.92, 0.20] : pL.lookAhead ?? [X_SPLICE, 1.05, 0.0];
        if (t < 0.18) {
          leadPose.handTargetR = [bayX + 0.92, 0.88, 0.45];
        } else if (t <= 0.58) {
          leadPose.handTargetR = [leadPose.x + 0.24, 0.96, 0.62];
        }

        const pP = evalPerimeterWalk(
          [
            { u: 0.0, x: -3.95, z: -1.36, yaw: 0 },
            { u: 0.08, x: -4.55, z: -1.16, yaw: 0 },
            { u: 0.24, x: -4.55, z: -1.16, yaw: 0 },
            { u: 0.42, x: -2.35, z: -1.42, yaw: 1.28 },
            { u: 0.58, x: 0.0, z: -1.42, yaw: 1.28 },
            { u: 0.76, x: 2.95, z: -1.22, yaw: 1.28 },
            { u: 0.94, x: X_SPLICE, z: -1.16, yaw: 0 }
          ],
          t,
          -5.95
        );
        partnerPose.x = pP.x;
        partnerPose.z = pP.z;
        partnerPose.yaw = pP.yaw;
        partnerPose.walkAmp = pP.walkAmp;
        partnerPose.toolL = 'none';
        partnerPose.toolR = 'none';
        partnerPose.armL = undefined;
        partnerPose.armR = undefined;
        if (t < 0.24) {
          partnerPose.lookTarget = [bayX, 0.62, 0.0];
          partnerPose.handTargetL = [bayX + 0.12, 0.64, -0.52];
          partnerPose.handTargetR = [bayX - 0.12, 0.64, -0.52];
        } else {
          partnerPose.lookTarget = t <= 0.76 ? [partnerPose.x + 0.55, 0.92, -0.20] : pP.lookAhead ?? [X_SPLICE, 1.05, 0.0];
          if (t >= 0.58 && t <= 0.76) partnerPose.handTargetL = [partnerPose.x + 0.24, 0.96, -0.62];
        }
      } else if (s === 6) {
        // Cold Splicing Workbench at X = 1.20 (Lead at +1.16 facing -Z, Partner at -1.16 facing +Z):
        // Completely clear of Vignoles rails (|z|=0.74..0.80) with ergonomic reach over raised step-lap joint (Y=1.269)!
        leadPose.x = X_SPLICE;
        leadPose.z = 1.16;
        leadPose.yaw = Math.PI;
        leadPose.armL = undefined;
        leadPose.armR = undefined;
        leadPose.lookTarget = [X_SPLICE, 1.26, 0.0];

        partnerPose.x = X_SPLICE;
        partnerPose.z = -1.16;
        partnerPose.yaw = 0;
        partnerPose.armL = undefined;
        partnerPose.armR = undefined;
        partnerPose.lookTarget = [X_SPLICE, 1.26, 0.0];

        if (t < 0.34) {
          const skiveU = ((t / 0.34) * 2) % 1;
          const zPass = lerp(0.18, 0.42, skiveU);
          leadPose.toolL = 'none';
          leadPose.toolR = 'knife';
          leadPose.crouch = 0.16;
          leadPose.handTargetR = [X_SPLICE + 0.14 + (skiveU - 0.5) * 0.12, 1.30, zPass];
          leadPose.handDirR = [0, -0.42, -0.90];
          leadPose.handTargetL = [X_SPLICE - 0.16, 1.28, 0.48];
          leadPose.effort = 0.42;

          const ik = computeRatchetWrenchIK([X_SPLICE - 0.44, 1.318, -0.45], -1, elapsed * 7.2);
          partnerPose.toolL = 'none';
          partnerPose.toolR = 'wrench';
          partnerPose.crouch = 0.16;
          partnerPose.handTargetR = ik.handR;
          partnerPose.handDirR = ik.dirR;
          partnerPose.handTargetL = [X_SPLICE + 0.42, 1.28, -0.46];
          partnerPose.effort = 0.4;
        } else if (t < 0.68) {
          const sweep = Math.sin(elapsed * 8.2) * 0.12;
          leadPose.toolL = 'none';
          leadPose.toolR = 'brush';
          leadPose.crouch = 0.16;
          leadPose.handTargetR = [X_SPLICE + 0.14 + Math.cos(elapsed * 4.1) * 0.10, 1.30, 0.34 + sweep];
          leadPose.handTargetL = [X_SPLICE - 0.18, 1.28, 0.48];
          leadPose.effort = 0.36;

          const wipe = Math.sin(elapsed * 7.4) * 0.12;
          partnerPose.toolL = t < 0.52 ? 'none' : 'clipboard';
          partnerPose.toolR = t < 0.52 ? 'rag' : 'pen';
          if (t < 0.52) {
            partnerPose.crouch = 0.14;
            partnerPose.handTargetR = [X_SPLICE - 0.14 + Math.sin(elapsed * 3.8) * 0.10, 1.28, -0.34 + wipe];
            partnerPose.handTargetL = [X_SPLICE + 0.18, 1.28, -0.48];
          } else {
            partnerPose.crouch = 0.04;
            partnerPose.armL = [-0.66, 0.22, -0.92];
            partnerPose.handTargetR = [X_SPLICE - 0.04, 1.15, -0.78];
          }
        } else {
          const rollWave = Math.sin(elapsed * 9.0) * 0.12;
          leadPose.toolL = 'none';
          leadPose.toolR = 'roller';
          leadPose.crouch = 0.16;
          leadPose.handTargetR = [X_SPLICE + 0.14 + Math.sin(elapsed * 3.0) * 0.08, 1.31, 0.34 + rollWave];
          leadPose.handDirR = [0, -0.48, -0.88];
          leadPose.handTargetL = [X_SPLICE - 0.16, 1.28, 0.48];
          leadPose.effort = 0.62;

          partnerPose.toolL = 'none';
          partnerPose.toolR = 'rag';
          partnerPose.crouch = 0.16;
          partnerPose.handTargetL = [X_SPLICE + 0.18, 1.28, -0.48];
          partnerPose.handTargetR = [X_SPLICE - 0.18, 1.28, -0.48];
          partnerPose.effort = 0.35;
        }
      } else if (s === 7) {
        // Unclamp, Reinstall Skirts, Tension L = R (x = 3.226!), Unchock (x = 2.65!) & Unlock LOTO, Forward + Reverse Trial Run & 5S
        const pL = evalPerimeterWalk(
          [
            { u: 0.0, x: X_SPLICE, z: 1.16, yaw: Math.PI },
            { u: 0.16, x: 3.20, z: 1.16, yaw: Math.PI },
            { u: 0.38, x: 3.20, z: 1.16, yaw: Math.PI },
            { u: 0.48, x: chockX, z: 1.18, yaw: Math.PI },
            { u: 0.60, x: chockX, z: 1.18, yaw: Math.PI },
            { u: 0.72, x: 1.10, z: 1.56, yaw: 2.65 }
          ],
          t,
          -5.95
        );
        leadPose.x = pL.x;
        leadPose.z = pL.z;
        leadPose.yaw = pL.yaw;
        leadPose.walkAmp = pL.walkAmp;
        leadPose.armL = t >= 0.72 ? [-0.66, 0.22, -0.92] : undefined;
        leadPose.armR = undefined;
        leadPose.toolL = t >= 0.72 ? 'clipboard' : 'none';
        leadPose.toolR = t >= 0.14 && t < 0.40 ? 'wrench' : t >= 0.72 ? 'pen' : 'none';
        leadPose.lookTarget = pL.lookAhead ?? [0.60, 0.90, 0.0];
        if (!pL.walking && t >= 0.16 && t < 0.38) {
          const ik = computeRatchetWrenchIK([curTailNutX, TAIL_NUT_Y, PB_Z], 1, elapsed * 8.2);
          leadPose.crouch = 0.46;
          leadPose.handTargetR = ik.handR;
          leadPose.handDirR = ik.dirR;
          leadPose.handTargetL = [curTailNutX - 0.16, 0.71, 0.58];
          leadPose.effort = ik.effort;
        } else if (!pL.walking && t >= 0.48 && t < 0.60) {
          leadPose.crouch = 0.72;
          leadPose.kneel = 0.42;
          leadPose.handTargetL = [chockX - 0.18, 0.16, 0.80];
          leadPose.handTargetR = [chockX + 0.18, 0.16, 0.80];
        } else if (!pL.walking && t >= 0.72) {
          leadPose.lookTarget = [out.testRunDir < 0 ? 1.8 : -0.4, 0.92, 0.0];
          leadPose.handTargetR = [0.98, 1.15, 1.44];
        }

        const pP = evalPerimeterWalk(
          [
            { u: 0.0, x: X_SPLICE, z: -1.16, yaw: 0 },
            { u: 0.16, x: 3.20, z: -1.16, yaw: 0 },
            { u: 0.36, x: 3.20, z: -1.16, yaw: 0 },
            { u: 0.48, x: -0.35, z: -1.42 },
            { u: 0.58, x: -2.65, z: -1.42 },
            { u: 0.68, x: meta.lotoPos.x, z: -1.88, yaw: 0 },
            { u: 0.75, x: meta.lotoPos.x, z: -1.88, yaw: 0 },
            { u: 0.84, x: -3.65, z: -1.52, yaw: 0.42 }
          ],
          t,
          -5.95
        );
        partnerPose.x = pP.x;
        partnerPose.z = pP.z;
        partnerPose.yaw = pP.yaw;
        partnerPose.walkAmp = pP.walkAmp;
        partnerPose.armL = undefined;
        partnerPose.armR = undefined;
        partnerPose.toolL = 'none';
        partnerPose.toolR = t >= 0.14 && t < 0.38 ? 'wrench' : t >= 0.62 && t < 0.75 ? 'loto' : 'none';
        partnerPose.lookTarget = pP.lookAhead ?? [-2.8, 0.92, 0.0];
        if (!pP.walking && t >= 0.16 && t < 0.36) {
          const ik = computeRatchetWrenchIK([curTailNutX, TAIL_NUT_Y, -PB_Z], -1, elapsed * 8.2);
          partnerPose.crouch = 0.46;
          partnerPose.handTargetR = ik.handR;
          partnerPose.handDirR = ik.dirR;
          partnerPose.handTargetL = [curTailNutX + 0.18, 0.71, -0.58];
          partnerPose.effort = ik.effort;
        } else if (!pP.walking && t >= 0.68 && t < 0.75) {
          partnerPose.handTargetL = [meta.lotoPos.x - 0.12, 1.08, meta.lotoPos.z - 0.16];
          partnerPose.handTargetR = [meta.lotoPos.x + 0.04, 1.02, meta.lotoPos.z - 0.18];
        } else if (!pP.walking && t >= 0.84) {
          partnerPose.lookTarget = [out.testRunDir < 0 ? 1.0 : -2.6, 0.92, 0.0];
        }
      }
    }

    this.workerLead.applyPose(leadPose, dt);
    this.workerPartner.applyPose(partnerPose, dt);
    return out;
  }

  /**
   * Parameterized Side-Mounted Gantry Replacement Engine for:
   * - frame (6 steps, -Z mirrored Mast @ -1.72, z = -0.613)
   * - skirtboard (5 steps, +Z Liner @ 0.0, clamp bolts y = 1.016, z = 0.328)
   * - belt_motor (6 steps, -Z Drive @ -3.0, z = -0.78)
   * - travel_motor (5 steps, -Z Axle Drive @ -2.0, z = -0.92)
   * - rails (5 steps, +Z Tail Rail Segment x = 2.4..5.7, center 4.05, z = 0.74)
   */
  private evaluateSideGantrySOP(dt: number, elapsed: number, out: SopEvaluationOutput): SopEvaluationOutput {
    const meta = PART_SOP_META[this.partId];
    const total = getSopSteps(this.partId).length; // 5 or 6
    const hasPrepStep = total === 6;
    const s = this.stepIndex;
    const t = this.started ? this.stepProgress : 0;

    const isFrame = this.partId === 'frame';
    const isSkirt = this.partId === 'skirtboard';
    const isBeltMot = this.partId === 'belt_motor';
    const isTravMot = this.partId === 'travel_motor';
    const isRails = this.partId === 'rails';

    const sideSign: 1 | -1 = isFrame || isBeltMot || isTravMot ? -1 : 1;
    const tx = isRails ? 4.05 : meta.gantryX;
    const ty = isRails
      ? 0.045
      : isTravMot
        ? 0.46
        : isSkirt
          ? 1.016
          : isFrame
            ? 1.1825
            : 0.72;
    const tz = isBeltMot
      ? -0.78
      : isTravMot
        ? -0.92
        : isRails
          ? 0.74
          : isFrame
            ? -0.613
            : 0.328;
    const stationWorld = new THREE.Vector3(tx, ty, tz);

    const extractIdx = 2;
    const prepIdx = hasPrepStep ? 3 : -1;
    const installIdx = hasPrepStep ? 4 : 3;
    const testIdx = total - 1;

    const lotoDone = this.started && (s > 0 || (s === 0 && t > 0.64));
    const lotoCleared = this.started && s === testIdx && t > 0.80;
    out.lotoLocked = lotoDone && !lotoCleared;
    this.syncLotoHardware(out.lotoLocked);

    if (isRails && this.started && (s > 0 || t > 0.2)) {
      out.shuttleParkX =
        s === 0
          ? -smoothstep(0.18, 0.72, t) * 1.25
          : s === testIdx
            ? -(1 - smoothstep(0.80, 0.98, t)) * 1.25
            : -1.25;
      out.chocksPlaced = (s === 0 && t >= 0.72) || (s >= 1 && s < testIdx) || (s === testIdx && t < 0.74);
      this.props.wheelChocksGroup.visible = out.chocksPlaced;
      this.props.wheelChocksGroup.position.set(-2.0 + out.shuttleParkX, 0, 0.74);
    } else if (isRails) {
      out.chocksPlaced = false;
      this.props.wheelChocksGroup.visible = false;
      this.props.wheelChocksGroup.position.set(-2.0, 0, 0.74);
    } else if (isFrame || isTravMot) {
      out.chocksPlaced =
        this.started && ((s === 0 && t >= 0.40) || (s >= 1 && s < testIdx) || (s === testIdx && t < 0.72));
      this.props.wheelChocksGroup.position.set(2.0, 0, -0.74);
      this.props.wheelChocksGroup.visible = out.chocksPlaced;
    } else {
      out.chocksPlaced = false;
      this.props.wheelChocksGroup.visible = false;
    }

    if (this.started) {
      if (s === 1) out.boltBackoutM = smoothstep(0.35, 0.85, t) * 0.032;
      else if (s >= 2 && s <= installIdx) out.boltBackoutM = 0.032;
      else if (s === testIdx) out.boltBackoutM = (1 - smoothstep(0.14, 0.42, t)) * 0.032;
    }
    out.cleanGlow =
      this.started && ((prepIdx >= 0 && s === prepIdx) || (prepIdx < 0 && s === installIdx && t < 0.25))
        ? Math.sin(t * Math.PI)
        : 0;
    out.completeTestRun = this.started && s === testIdx && t >= 0.86;

    const sidePhase: SopAssetPhase =
      !this.started || s < extractIdx
        ? 'PRE_EXTRACT'
        : s === extractIdx
          ? 'EXTRACTING'
          : prepIdx >= 0 && s === prepIdx
            ? 'EXTRACTED_WAITING'
            : s === installIdx
              ? 'INSTALLING'
              : 'INSTALLED_NEW';
    const sidePhaseT =
      sidePhase === 'EXTRACTING'
        ? smoothstep(0.18, 0.94, t)
        : sidePhase === 'INSTALLING'
          ? smoothstep(0.18, 0.94, t)
          : sidePhase === 'INSTALLED_NEW'
            ? 1
            : 0;

    const liftY = isRails ? 1.28 : isSkirt ? 1.48 : isFrame ? 1.32 : 1.48;
    const cargoPos = this.syncAltCargoTrajectories(
      out,
      meta,
      stationWorld,
      sidePhase,
      sidePhaseT,
      sideSign,
      liftY
    );

    const slingXOff = isBeltMot ? 0.16 : 0;
    const hookHeadroom = isFrame ? 0.78 : isTravMot ? 0.46 : 0.40;
    let gantryX = tx + slingXOff;
    let hoistZ = sideSign * 1.65;
    let hookY = 2.13;
    let chainPulling = false;
    let partnerPull = false;

    if (this.started && s === extractIdx) {
      const rigT = smoothstep(0.0, 0.14, t);
      gantryX = cargoPos.x + slingXOff;
      hoistZ = lerp(sideSign * 1.65, cargoPos.z, rigT);
      hookY = Math.min(2.17, lerp(2.13, cargoPos.y + hookHeadroom, rigT));
      partnerPull = t >= 0.24;
      chainPulling = this.playing && t > 0.24 && t < 0.94;
    } else if (this.started && s === prepIdx) {
      const clearT = smoothstep(0.0, 0.30, t);
      gantryX = lerp(meta.trolleyPos.x + 0.36 + slingXOff, tx + slingXOff, clearT);
      hoistZ = lerp(meta.trolleyPos.z, sideSign * 1.35, clearT);
      hookY = Math.min(2.17, lerp(1.36, 2.13, clearT));
    } else if (this.started && s === installIdx) {
      const rigT = smoothstep(0.0, 0.14, t);
      gantryX = lerp(tx + slingXOff, cargoPos.x + slingXOff, rigT);
      hoistZ = lerp(sideSign * 1.35, cargoPos.z, rigT);
      hookY = Math.min(2.17, lerp(2.13, cargoPos.y + hookHeadroom, rigT));
      partnerPull = t >= 0.22;
      chainPulling = this.playing && t > 0.22 && t < 0.94;
    }
    const chainPullZ = sideSign > 0 ? Math.min(1.66, hoistZ) : Math.max(-1.66, hoistZ);
    const chainTiltRx = partnerPull ? Math.atan2(hoistZ - chainPullZ, 1.05) : 0;
    this.positionGantryHoist(gantryX, hoistZ, hookY, true, chainPulling, chainTiltRx, elapsed);

    const wrapX = isRails ? 5.95 : isSkirt ? -4.35 : tx > 0 ? 4.35 : -4.35;
    const workZ = isRails
      ? 1.30
      : isSkirt
        ? 1.22
        : isTravMot
          ? -1.40
          : isBeltMot
            ? -1.38
            : -1.30;
    const partnerWorkZ = isFrame ? -1.26 : workZ;
    const transitZ = sideSign < 0 ? -1.44 : 1.24;
    const boltY = isFrame ? 0.61 : isSkirt ? 1.016 : isBeltMot ? 0.68 : isTravMot ? 0.46 : 0.04;
    const boltZ = isFrame ? -0.591 : isSkirt ? 0.33 : isBeltMot ? -0.88 : isTravMot ? -1.01 : 0.79;
    const faceMachineYaw = sideSign > 0 ? Math.PI : 0;
    const lotoStandZ = meta.lotoPos.z - 0.56;
    const guideSign = -sideSign; // Opposite X flank from hand-chain operator (Partner on sideSign, Lead on -sideSign!)
    const chainSign = sideSign;

    // Careful X stations so Lead & Partner stay >= 0.72 m apart AND clear travel_motor (-2.0, -1.07)!
    const leadWorkX = isFrame
      ? -1.60
      : isSkirt
        ? tx - 0.42
        : isBeltMot
          ? -2.45
          : isTravMot
            ? -1.60
            : 3.30;
    const partnerWorkX = isFrame
      ? -0.88
      : isSkirt
        ? tx + 0.40
        : isBeltMot
          ? -3.28
          : isTravMot
            ? -2.42
            : 4.65;
    const leadBoltX = isFrame ? -1.68 : isBeltMot ? -2.55 : isTravMot ? -1.90 : leadWorkX;
    const partnerBoltX = isFrame ? -0.92 : isBeltMot ? -2.96 : isTravMot ? -2.06 : partnerWorkX;

    const applyRailClipRatchet = (pose: WorkerPoseParams, bx: number, phase: number): void => {
      const swing = Math.sin(phase) * 0.14;
      pose.crouch = 0.92;
      pose.kneel = 0.95;
      pose.stanceWidth = 1.05;
      pose.lookTarget = [bx, 0.04, 0.74];
      pose.handTargetR = [bx + swing, 0.28, 0.98];
      pose.handDirR = [-swing * 0.6, -0.76, -0.65];
      pose.handTargetL = [bx - 0.14, 0.30, 0.98];
      pose.effort = 0.55;
    };

    const leadPose: WorkerPoseParams = {
      x: isFrame ? -1.16 : tx + guideSign * 0.62,
      z: sideSign * 1.38,
      yaw: faceMachineYaw,
      lookTarget: [tx, isFrame ? 1.15 : ty, tz],
      toolL: 'none',
      toolR: 'none',
      armR: [-0.22, -0.08, -0.44],
      armL: [0.08, 0.10, -0.22],
      breathPhase: elapsed * 2.0
    };
    const partnerPose: WorkerPoseParams = {
      x: isFrame ? -0.42 : tx + chainSign * 0.62,
      z: sideSign * 1.32,
      yaw: faceMachineYaw,
      lookTarget: [tx, isFrame ? 1.15 : ty, tz],
      toolL: 'clipboard',
      toolR: 'pen',
      armL: [-0.66, 0.22, -0.92],
      handTargetR: [(isFrame ? -0.42 : tx + chainSign * 0.62) - chainSign * 0.14, 1.15 + Math.sin(elapsed * 2.1) * 0.012, sideSign * 1.18],
      breathPhase: elapsed * 2.05
    };

    if (this.started) {
      leadPose.handTargetL = undefined;
      leadPose.handTargetR = undefined;
      partnerPose.handTargetL = undefined;
      partnerPose.handTargetR = undefined;
      if (s === 0) {
        const pL = evalPerimeterWalk(
          sideSign > 0
            ? [
                { u: 0.0, x: tx + guideSign * 0.62, z: sideSign * 1.38, yaw: faceMachineYaw },
                { u: 0.20, x: wrapX, z: sideSign * 1.24 },
                { u: 0.38, x: wrapX, z: -1.81 },
                { u: 0.56, x: meta.lotoPos.x, z: lotoStandZ, yaw: 0 }
              ]
            : [
                { u: 0.0, x: isFrame ? -1.16 : tx + guideSign * 0.62, z: sideSign * 1.40, yaw: faceMachineYaw },
                { u: 0.22, x: -2.45, z: -1.44 },
                { u: 0.52, x: meta.lotoPos.x, z: lotoStandZ, yaw: 0 }
              ],
          t,
          wrapX
        );
        leadPose.x = pL.x;
        leadPose.z = pL.z;
        leadPose.yaw = pL.yaw;
        leadPose.walkAmp = pL.walkAmp;
        leadPose.armR = undefined;
        leadPose.armL = undefined;
        leadPose.toolR = t < 0.72 ? 'loto' : 'none';
        leadPose.lookTarget = pL.lookAhead ?? [meta.lotoPos.x, 1.05, meta.lotoPos.z];
        if (!pL.walking && t >= 0.56) {
          leadPose.crouch = 0.08;
          leadPose.handTargetL = [meta.lotoPos.x - 0.12, 1.08, meta.lotoPos.z - 0.16];
          leadPose.handTargetR = [meta.lotoPos.x + 0.04, 1.02, meta.lotoPos.z - 0.18];
        }

        const pP = evalPerimeterWalk(
          isFrame || isTravMot
            ? [
                { u: 0.0, x: isFrame ? -0.42 : tx + chainSign * 0.62, z: isTravMot ? -1.42 : -1.36, yaw: faceMachineYaw },
                ...(isTravMot ? [{ u: 0.16, x: -1.20, z: -1.42 }] : []),
                { u: 0.36, x: 2.0, z: -1.18, yaw: 0 }
              ]
            : [
                { u: 0.0, x: tx + chainSign * 0.62, z: sideSign * 1.38, yaw: faceMachineYaw },
                { u: 0.30, x: partnerWorkX, z: partnerWorkZ, yaw: faceMachineYaw }
              ],
          t,
          wrapX
        );
        partnerPose.x = pP.x;
        partnerPose.z = pP.z;
        partnerPose.yaw = pP.yaw;
        partnerPose.walkAmp = pP.walkAmp;
        if (!pP.walking) {
          if (isFrame || isTravMot) {
            partnerPose.toolL = 'none';
            partnerPose.toolR = 'none';
            partnerPose.armL = undefined;
            partnerPose.armR = undefined;
            partnerPose.crouch = 0.72;
            partnerPose.kneel = 0.42;
            partnerPose.lookTarget = [2.0, 0.16, -0.74];
            partnerPose.handTargetL = [1.82, 0.16, -0.80];
            partnerPose.handTargetR = [2.18, 0.16, -0.80];
          } else {
            partnerPose.lookTarget = [tx, ty, tz];
            partnerPose.handTargetR = [partnerWorkX - chainSign * 0.12, 1.14 + Math.sin(elapsed * 8) * 0.01, workZ - sideSign * 0.12];
          }
        }
      } else if (s === 1) {
        const pL = evalPerimeterWalk(
          sideSign > 0
            ? [
                { u: 0.0, x: meta.lotoPos.x, z: lotoStandZ, yaw: 0 },
                { u: 0.10, x: wrapX, z: -1.81 },
                { u: 0.18, x: wrapX, z: workZ },
                { u: 0.28, x: leadWorkX, z: workZ, yaw: faceMachineYaw }
              ]
            : [
                { u: 0.0, x: meta.lotoPos.x, z: lotoStandZ, yaw: 0 },
                { u: 0.18, x: -2.45, z: transitZ },
                { u: 0.36, x: leadWorkX, z: workZ, yaw: faceMachineYaw }
              ],
          t,
          wrapX
        );
        leadPose.x = pL.x;
        leadPose.z = pL.z;
        leadPose.yaw = pL.yaw;
        leadPose.walkAmp = pL.walkAmp;
        leadPose.armR = undefined;
        leadPose.armL = undefined;
        leadPose.toolR = 'wrench';
        leadPose.lookTarget = pL.lookAhead ?? [leadBoltX, boltY, boltZ];
        if (!pL.walking && t >= (sideSign > 0 ? 0.28 : 0.36)) {
          if (isRails) {
            applyRailClipRatchet(leadPose, leadBoltX, elapsed * 7.4);
          } else {
            const ik = computeRatchetWrenchIK([leadBoltX, boltY, boltZ], sideSign, elapsed * 7.8, true);
            leadPose.crouch = isTravMot ? 0.56 : isFrame ? 0.48 : 0.28;
            leadPose.handTargetR = ik.handR;
            leadPose.handDirR = ik.dirR;
            leadPose.handTargetL = ik.handL;
            leadPose.effort = ik.effort;
          }
        }

        const pP = evalPerimeterWalk(
          isFrame || isTravMot
            ? [
                { u: 0.0, x: 2.0, z: -1.18, yaw: 0 },
                ...(isTravMot ? [{ u: 0.20, x: -1.20, z: -1.42 }] : []),
                { u: 0.34, x: partnerWorkX, z: partnerWorkZ, yaw: faceMachineYaw }
              ]
            : [
                { u: 0.0, x: partnerWorkX, z: partnerWorkZ, yaw: faceMachineYaw },
                { u: 0.26, x: partnerWorkX, z: partnerWorkZ, yaw: faceMachineYaw }
              ],
          t,
          wrapX
        );
        partnerPose.x = pP.x;
        partnerPose.z = pP.z;
        partnerPose.yaw = pP.yaw;
        partnerPose.walkAmp = pP.walkAmp;
        partnerPose.armR = undefined;
        partnerPose.armL = undefined;
        partnerPose.handTargetR = undefined;
        if (isFrame) {
          // Stay east of travel_motor (-2.0, -0.92), steady festoon inspection & log checklist
          partnerPose.toolL = 'clipboard';
          partnerPose.toolR = 'pen';
          partnerPose.lookTarget = [tx, 1.25, tz];
          if (!pP.walking && t >= 0.34) {
            partnerPose.armL = [-0.66, 0.22, -0.92];
            partnerPose.handTargetR = [partnerWorkX - 0.14, 1.15 + Math.sin(elapsed * 6) * 0.01, -1.08];
          }
        } else {
          partnerPose.toolL = 'none';
          partnerPose.toolR = 'wrench';
          partnerPose.lookTarget = [partnerBoltX, boltY, boltZ];
          if (isRails) {
            // Kneel cleanly beside the rail right from t=0 on Step 2!
            applyRailClipRatchet(partnerPose, partnerBoltX, elapsed * 7.4 + 0.4);
          } else if (!pP.walking && t >= 0.26) {
            const ik = computeRatchetWrenchIK([partnerBoltX, boltY, boltZ], sideSign, elapsed * 7.8 + 0.4, true);
            partnerPose.crouch = isTravMot ? 0.56 : 0.28;
            partnerPose.handTargetR = ik.handR;
            partnerPose.handDirR = ik.dirR;
            partnerPose.handTargetL = ik.handL;
            partnerPose.effort = ik.effort;
          }
        }
      } else if (s === extractIdx || s === installIdx) {
        const isExt = s === extractIdx;
        // Hoist-lane clearance offsets so NEITHER worker clips hoisted cargo or long swept panels!
        const leadHoistX =
          isSkirt
            ? isExt
              ? -2.52 // 37cm outside 4.3m skirtReplaceCarrier (-2.15..+2.15)
              : cargoPos.x - 1.02
            : isRails
              ? isExt
                ? 2.02 // 38cm outside 3.3m railSegCarrier (+2.40..+5.70)
                : cargoPos.x - 1.05
              : isFrame
                ? cargoPos.x + 1.15 // 39cm clear of horizontal 1.525m festoon mast tip
                : isBeltMot
                  ? cargoPos.x + 1.05 // 39cm clear of SEW KA77 +X cylinder end (-2.34)
                  : cargoPos.x + 0.98; // travel_motor >= 0.85m clear
        const leadStartHoistX =
          isSkirt
            ? isExt
              ? -2.52
              : tx - 1.02
            : isRails
              ? isExt
                ? 2.02
                : tx - 1.05
              : isFrame
                ? tx + 1.15
                : isBeltMot
                  ? tx + 1.05
                  : tx + 0.98;
        const pL = evalPerimeterWalk(
          isExt
            ? [
                { u: 0.0, x: leadWorkX, z: workZ, yaw: faceMachineYaw },
                { u: 0.16, x: leadStartHoistX, z: sideSign > 0 ? 1.24 : isTravMot ? -1.36 : -1.32, yaw: Math.atan2(-guideSign * 0.66, -sideSign * 0.4) }
              ]
            : [
                { u: 0.0, x: leadWorkX, z: workZ, yaw: faceMachineYaw },
                { u: 0.16, x: leadStartHoistX, z: sideSign * 1.44, yaw: Math.atan2(-guideSign * 0.66, sideSign * 0.4) }
              ],
          t,
          wrapX
        );
        leadPose.armR = undefined;
        leadPose.armL = undefined;
        leadPose.toolL = 'none';
        leadPose.toolR = 'none';
        if (t < 0.16) {
          leadPose.x = pL.x;
          leadPose.z = pL.z;
          leadPose.yaw = pL.yaw;
          leadPose.walkAmp = pL.walkAmp;
          leadPose.lookTarget = [cargoPos.x, cargoPos.y, cargoPos.z];
        } else {
          const tgtX = leadHoistX;
          const tgtZ =
            sideSign > 0
              ? Math.min(1.52, Math.max(1.24, cargoPos.z + 0.28))
              : Math.max(-1.52, Math.min(isTravMot ? -1.36 : -1.30, cargoPos.z - 0.28));
          leadPose.x = tgtX;
          leadPose.z = tgtZ;
          const guideTgtX =
            isSkirt && isExt
              ? -2.15
              : isRails && isExt
                ? 2.40
                : cargoPos.x;
          leadPose.yaw = Math.atan2(guideTgtX - tgtX, cargoPos.z - tgtZ);
          leadPose.crouch = cargoPos.y < 0.90 ? 0.26 : 0.08;
          applyCargoGuideHands(
            leadPose,
            guideTgtX,
            cargoPos.y,
            cargoPos.z,
            sideSign,
            isFrame ? 0.14 : 0.20,
            guideSign * 0.18,
            0.11,
            isFrame ? -0.06 : 0.0
          );
        }

        const useEndGuidePartner = isSkirt || isRails || isFrame;
        const chainStandX =
          isSkirt
            ? isExt
              ? 2.52 // 37cm outside 4.3m skirtReplaceCarrier (+2.15)
              : cargoPos.x + 1.02
            : isRails
              ? isExt
                ? 6.02 // 32cm outside 3.3m railSegCarrier (+5.70)
                : cargoPos.x + 1.05
              : isFrame
                ? gantryX - 1.08 // 32cm clear of horizontal 1.525m festoon mast -X tip
                : gantryX + chainSign * 0.68; // belt_motor & travel_motor clear of housing & spreader
        const chainStandZ =
          sideSign > 0
            ? Math.min(1.52, Math.max(1.22, hoistZ))
            : Math.max(-1.52, Math.min(-1.38, hoistZ));
        const pP = evalPerimeterWalk(
          [
            { u: 0.0, x: partnerWorkX, z: partnerWorkZ, yaw: faceMachineYaw },
            { u: 0.18, x: chainStandX, z: chainStandZ, yaw: chainSign > 0 ? -Math.PI / 2 : Math.PI / 2 }
          ],
          t,
          wrapX
        );
        partnerPose.armR = undefined;
        partnerPose.armL = undefined;
        partnerPose.toolL = 'none';
        partnerPose.toolR = 'none';
        if (t < 0.18) {
          partnerPose.x = pP.x;
          partnerPose.z = pP.z;
          partnerPose.yaw = pP.yaw;
          partnerPose.walkAmp = pP.walkAmp;
          partnerPose.lookTarget = pP.lookAhead ?? [gantryX, 2.0, hoistZ];
        } else if (useEndGuidePartner) {
          partnerPose.x = chainStandX;
          partnerPose.z = chainStandZ;
          const pGuideX =
            isSkirt && isExt
              ? 2.15
              : isRails && isExt
                ? 5.70
                : cargoPos.x;
          partnerPose.yaw = Math.atan2(pGuideX - chainStandX, cargoPos.z - chainStandZ);
          partnerPose.crouch = cargoPos.y < 0.90 ? 0.24 : 0.08;
          applyCargoGuideHands(
            partnerPose,
            pGuideX,
            cargoPos.y,
            cargoPos.z,
            sideSign,
            isFrame ? 0.14 : 0.20,
            chainSign * 0.18,
            0.11,
            isFrame ? -0.06 : 0.0
          );
        } else {
          partnerPose.x = chainStandX;
          partnerPose.z = chainStandZ;
          const chainPivotX = gantryX + sideSign * 0.095;
          partnerPose.yaw = Math.atan2(chainPivotX - chainStandX, chainPullZ - chainStandZ);
          partnerPose.lookTarget = [gantryX, 2.24, hoistZ];
          const chainIK = computeChainHoistPullIK(gantryX, hoistZ, chainTiltRx, elapsed * 6.8, chainPulling, sideSign);
          partnerPose.crouch = chainIK.crouchDip;
          partnerPose.handTargetL = chainIK.handL;
          partnerPose.handTargetR = chainIK.handR;
          partnerPose.gripL = chainIK.gripL;
          partnerPose.gripR = chainIK.gripR;
          partnerPose.effort = chainIK.effort;
        }
      } else if (s === prepIdx) {
        const pL = evalPerimeterWalk(
          [
            { u: 0.0, x: tx + guideSign * (isFrame ? 1.15 : 1.05), z: sideSign * 1.44, yaw: faceMachineYaw },
            { u: 0.25, x: leadWorkX, z: workZ, yaw: faceMachineYaw }
          ],
          t,
          wrapX
        );
        leadPose.x = pL.x;
        leadPose.z = pL.z;
        leadPose.yaw = pL.yaw;
        leadPose.walkAmp = pL.walkAmp;
        leadPose.armR = undefined;
        leadPose.armL = undefined;
        leadPose.toolL = 'rag';
        leadPose.toolR = 'brush';
        leadPose.lookTarget = [leadBoltX, boltY, boltZ];
        if (!pL.walking && t >= 0.25) {
          const sx = Math.sin(elapsed * 13.0) * 0.06;
          leadPose.crouch = isFrame ? 0.44 : 0.32;
          leadPose.handTargetR = [leadBoltX + sx, Math.max(0.55, boltY), boltZ + sideSign * 0.06];
          leadPose.handTargetL = [leadBoltX - 0.14, Math.max(0.55, boltY), boltZ + sideSign * 0.08];
        }

        const pP = evalPerimeterWalk(
          [
            { u: 0.0, x: tx + chainSign * (isFrame ? 1.08 : 0.68), z: sideSign * 1.48, yaw: faceMachineYaw },
            { u: 0.25, x: partnerWorkX, z: partnerWorkZ, yaw: faceMachineYaw }
          ],
          t,
          wrapX
        );
        partnerPose.x = pP.x;
        partnerPose.z = pP.z;
        partnerPose.yaw = pP.yaw;
        partnerPose.walkAmp = pP.walkAmp;
        partnerPose.armR = undefined;
        partnerPose.armL = undefined;
        partnerPose.toolL = 'rag';
        partnerPose.toolR = 'brush';
        partnerPose.lookTarget = [partnerBoltX, boltY, isFrame ? -0.575 : boltZ];
        if (!pP.walking && t >= 0.25) {
          const sx = -Math.sin(elapsed * 13.0) * 0.06;
          partnerPose.crouch = isFrame ? 0.34 : 0.32;
          const pzT = isFrame ? -0.59 : boltZ + sideSign * 0.06;
          partnerPose.handTargetR = [partnerBoltX + sx, Math.max(0.55, boltY), pzT];
          partnerPose.handTargetL = [partnerBoltX + 0.14, Math.max(0.55, boltY), pzT - sideSign * 0.02];
        }
      } else if (s === testIdx) {
        const pL = evalPerimeterWalk(
          sideSign > 0
            ? [
                { u: 0.0, x: tx + guideSign * (isRails ? 0.85 : 0.68), z: 1.22, yaw: faceMachineYaw },
                { u: 0.14, x: leadWorkX, z: workZ, yaw: faceMachineYaw },
                { u: 0.40, x: leadWorkX, z: workZ, yaw: faceMachineYaw },
                { u: 0.52, x: wrapX, z: workZ },
                { u: 0.64, x: wrapX, z: -1.81 },
                { u: 0.72, x: meta.lotoPos.x, z: lotoStandZ, yaw: 0 },
                { u: 0.80, x: meta.lotoPos.x, z: lotoStandZ, yaw: 0 },
                { u: 0.86, x: wrapX, z: -1.81 },
                { u: 0.92, x: wrapX, z: 1.44 },
                { u: 0.98, x: isRails ? 3.20 : -0.85, z: 1.44, yaw: 2.35 }
              ]
            : [
                { u: 0.0, x: tx + guideSign * (isBeltMot ? 0.72 : 0.68), z: isTravMot ? -1.32 : -1.26, yaw: faceMachineYaw },
                { u: 0.14, x: leadWorkX, z: workZ, yaw: faceMachineYaw },
                { u: 0.42, x: leadWorkX, z: workZ, yaw: faceMachineYaw },
                { u: 0.58, x: -2.45, z: transitZ },
                { u: 0.72, x: meta.lotoPos.x, z: lotoStandZ, yaw: 0 },
                { u: 0.86, x: meta.lotoPos.x, z: lotoStandZ, yaw: 0 },
                { u: 0.94, x: isBeltMot ? -4.10 : isTravMot ? -3.10 : -2.85, z: -1.50, yaw: 0.45 }
              ],
          t,
          wrapX
        );
        leadPose.x = pL.x;
        leadPose.z = pL.z;
        leadPose.yaw = pL.yaw;
        leadPose.walkAmp = pL.walkAmp;
        leadPose.armR = undefined;
        leadPose.armL = undefined;
        leadPose.toolR = t < 0.46 ? 'wrench' : t < 0.82 ? 'loto' : 'none';
        leadPose.lookTarget = pL.lookAhead ?? [tx, ty, tz];
        if (!pL.walking && t >= 0.14 && t < 0.40) {
          if (isRails) {
            applyRailClipRatchet(leadPose, leadBoltX, elapsed * 6.4);
          } else {
            const ik = computeRatchetWrenchIK([leadBoltX, boltY, boltZ], sideSign, elapsed * 6.4, true);
            leadPose.crouch = isTravMot ? 0.52 : isFrame ? 0.46 : 0.28;
            leadPose.handTargetR = ik.handR;
            leadPose.handDirR = ik.dirR;
            leadPose.handTargetL = ik.handL;
          }
        } else if (!pL.walking && t >= 0.72 && t < 0.80) {
          leadPose.handTargetL = [meta.lotoPos.x - 0.12, 1.08, meta.lotoPos.z - 0.16];
          leadPose.handTargetR = [meta.lotoPos.x + 0.04, 1.02, meta.lotoPos.z - 0.18];
        }

        const pP = evalPerimeterWalk(
          isFrame || isTravMot
            ? [
                { u: 0.0, x: tx + chainSign * 0.48, z: -1.38, yaw: faceMachineYaw },
                { u: 0.16, x: partnerWorkX, z: partnerWorkZ, yaw: faceMachineYaw },
                { u: 0.42, x: partnerWorkX, z: partnerWorkZ, yaw: faceMachineYaw },
                ...(isTravMot ? [{ u: 0.52, x: -1.20, z: -1.42 }] : []),
                { u: 0.62, x: 2.0, z: -1.18, yaw: 0 },
                { u: 0.76, x: 2.0, z: -1.18, yaw: 0 },
                { u: 0.90, x: isFrame ? -0.78 : -1.05, z: -1.45, yaw: -0.45 }
              ]
            : [
                { u: 0.0, x: tx + chainSign * 0.48, z: sideSign > 0 ? 1.18 : -1.38, yaw: faceMachineYaw },
                { u: 0.14, x: partnerWorkX, z: partnerWorkZ, yaw: faceMachineYaw },
                { u: 0.42, x: partnerWorkX, z: partnerWorkZ, yaw: faceMachineYaw },
                { u: 0.72, x: isBeltMot ? -2.15 : isSkirt ? 2.20 : 5.10, z: sideSign > 0 ? 1.44 : -1.50, yaw: faceMachineYaw - sideSign * 0.45 }
              ],
          t,
          wrapX
        );
        partnerPose.x = pP.x;
        partnerPose.z = pP.z;
        partnerPose.yaw = pP.yaw;
        partnerPose.walkAmp = pP.walkAmp;
        partnerPose.armR = undefined;
        partnerPose.armL = undefined;
        partnerPose.toolL = t >= (isFrame || isTravMot ? 0.80 : 0.72) ? 'clipboard' : 'none';
        partnerPose.toolR = isFrame
          ? t >= 0.80
            ? 'pen'
            : 'none'
          : t < 0.48
            ? 'wrench'
            : t >= (isTravMot ? 0.80 : 0.72)
              ? 'pen'
              : 'none';
        partnerPose.lookTarget = [tx, ty, tz];
        if (!pP.walking && t >= 0.14 && t < 0.42 && !isFrame) {
          if (isRails) {
            applyRailClipRatchet(partnerPose, partnerBoltX, elapsed * 6.4 + 0.3);
          } else {
            const ik = computeRatchetWrenchIK([partnerBoltX, boltY, boltZ], sideSign, elapsed * 6.4 + 0.3, true);
            partnerPose.crouch = isTravMot ? 0.52 : 0.28;
            partnerPose.handTargetR = ik.handR;
            partnerPose.handDirR = ik.dirR;
            partnerPose.handTargetL = ik.handL;
          }
        } else if (!pP.walking && (isFrame || isTravMot) && t >= 0.62 && t < 0.76) {
          partnerPose.crouch = 0.72;
          partnerPose.kneel = 0.42;
          partnerPose.lookTarget = [2.0, 0.16, -0.74];
          partnerPose.handTargetL = [1.82, 0.16, -0.80];
          partnerPose.handTargetR = [2.18, 0.16, -0.80];
        } else if (!pP.walking && t >= (isFrame || isTravMot ? 0.88 : 0.72)) {
          partnerPose.armL = [-0.66, 0.22, -0.92];
          partnerPose.handTargetR = [partnerPose.x - chainSign * 0.12, 1.15, partnerPose.z - sideSign * 0.10];
        }
      }
    }

    this.workerLead.applyPose(leadPose, dt);
    this.workerPartner.applyPose(partnerPose, dt);
    return out;
  }

  /**
   * 4/5-Step Cart & Hand-Tool Assembly Replacement Engine for:
   * - carry_idlers (5 steps, X = -0.60, beltCarryLiftM, transom bolts y = 0.74, z = ±0.5375)
   * - return_rollers (4 steps, X = -0.10, Y = 0.463, beltRetLiftM)
   * - guides_trc (4 steps, X = -2.26, Y = 0.776, Z = 0.5375)
   */
  private evaluateCartAssemblySOP(dt: number, elapsed: number, out: SopEvaluationOutput): SopEvaluationOutput {
    const meta = PART_SOP_META[this.partId];
    const total = getSopSteps(this.partId).length;
    const s = this.stepIndex;
    const t = this.started ? this.stepProgress : 0;

    const isReturn = this.partId === 'return_rollers';
    const isCarry = this.partId === 'carry_idlers';
    const isTrc = this.partId === 'guides_trc';

    const tx = isTrc ? -2.26 : isReturn ? -0.10 : -0.60;
    const ty = isReturn ? 0.463 : isCarry ? 0.88 : 0.776;
    const tz = isTrc ? 0.5375 : 0.0;
    const boltY = isTrc ? 0.708 : isReturn ? 0.52 : 0.74;
    const boltZ = isTrc ? 0.56 : 0.5375;
    const stationWorld = new THREE.Vector3(tx, ty, tz);

    const extractIdx = total === 5 ? 2 : 1;
    const installIdx = total === 5 ? 3 : 2;
    const testIdx = total - 1;

    const lotoDone = this.started && (s > 0 || (s === 0 && t > 0.65));
    const lotoCleared = this.started && s === testIdx && t > 0.78;
    out.lotoLocked = lotoDone && !lotoCleared;
    this.syncLotoHardware(out.lotoLocked);

    if (isCarry && this.started) {
      if (s === 1) out.beltCarryLiftM = smoothstep(0.25, 0.68, t) * 0.068;
      else if (s === 2 || s === 3) out.beltCarryLiftM = 0.068;
      else if (s === 4) out.beltCarryLiftM = (1 - smoothstep(0.18, 0.44, t)) * 0.068;
    } else if (isReturn && this.started) {
      if (s === 0) out.beltRetLiftM = smoothstep(0.55, 0.95, t) * 0.062;
      else if (s === 1 || s === 2) out.beltRetLiftM = 0.062;
      else if (s === 3) out.beltRetLiftM = (1 - smoothstep(0.32, 0.56, t)) * 0.062;
    }

    out.cleanGlow = this.started && s === installIdx && t < 0.35 ? Math.sin((t / 0.35) * Math.PI) : 0;
    out.completeTestRun = this.started && s === testIdx && t >= 0.84;

    const extractStart = isTrc ? 0.48 : isReturn ? 0.38 : 0.36;
    const installStart = isTrc ? 0.22 : 0.26;
    const cartPhase: SopAssetPhase =
      !this.started || s < extractIdx
        ? 'PRE_EXTRACT'
        : s === extractIdx
          ? 'EXTRACTING'
          : s === installIdx
            ? 'INSTALLING'
            : 'INSTALLED_NEW';
    const cartPhaseT =
      cartPhase === 'EXTRACTING'
        ? smoothstep(extractStart, 0.94, t)
        : cartPhase === 'INSTALLING'
          ? smoothstep(installStart, 0.94, t)
          : cartPhase === 'INSTALLED_NEW'
            ? 1
            : 0;

    const cargoPos = this.syncAltCargoTrajectories(
      out,
      meta,
      stationWorld,
      cartPhase,
      cartPhaseT,
      1,
      isCarry ? 1.20 : 1.12
    );

    const wrapX = -4.35;
    const transitZ = -1.42;
    const trolleyApproachZ = meta.trolleyPos.z - 0.84; // 1.71m — 25cm clear of trolley front edge (1.96m)
    const leadPose: WorkerPoseParams = {
      x: tx - 0.55,
      z: 1.32,
      yaw: 2.65,
      lookTarget: [tx, ty, tz],
      toolL: 'none',
      toolR: 'none',
      armR: [-0.22, -0.08, -0.44],
      armL: [0.08, 0.10, -0.22],
      breathPhase: elapsed * 2.0
    };
    const partnerPose: WorkerPoseParams = {
      x: tx + 0.55,
      z: 1.24,
      yaw: -2.65,
      lookTarget: [tx, ty, tz],
      toolL: 'clipboard',
      toolR: 'pen',
      armL: [-0.66, 0.22, -0.92],
      handTargetR: [tx + 0.42, 1.15 + Math.sin(elapsed * 2.1) * 0.012, 1.12],
      breathPhase: elapsed * 2.05
    };

    if (this.started) {
      leadPose.handTargetL = undefined;
      leadPose.handTargetR = undefined;
      partnerPose.handTargetL = undefined;
      partnerPose.handTargetR = undefined;
      if (s === 0) {
        const pL = evalPerimeterWalk(
          [
            { u: 0.0, x: tx - 0.55, z: 1.32, yaw: 2.65 },
            { u: 0.22, x: wrapX, z: 1.22 },
            { u: 0.42, x: wrapX, z: -1.81 },
            { u: 0.56, x: meta.lotoPos.x, z: meta.lotoPos.z - 0.56, yaw: 0 }
          ],
          t,
          wrapX
        );
        leadPose.x = pL.x;
        leadPose.z = pL.z;
        leadPose.yaw = pL.yaw;
        leadPose.walkAmp = pL.walkAmp;
        leadPose.armR = undefined;
        leadPose.armL = undefined;
        leadPose.toolR = t < 0.72 ? 'loto' : 'none';
        if (!pL.walking && t >= 0.56) {
          leadPose.handTargetL = [meta.lotoPos.x - 0.12, 1.08, meta.lotoPos.z - 0.16];
          leadPose.handTargetR = [meta.lotoPos.x + 0.04, 1.02, meta.lotoPos.z - 0.18];
        }

        const pP = evalPerimeterWalk(
          [
            { u: 0.0, x: tx + 0.55, z: 1.24, yaw: -2.65 },
            { u: 0.36, x: tx + 0.38, z: isTrc ? 1.18 : 1.16, yaw: Math.PI }
          ],
          t,
          wrapX
        );
        partnerPose.x = pP.x;
        partnerPose.z = pP.z;
        partnerPose.yaw = pP.yaw;
        partnerPose.walkAmp = pP.walkAmp;
        if (!pP.walking) {
          partnerPose.crouch = isReturn ? 0.68 : 0.22;
          partnerPose.kneel = isReturn ? 0.36 : 0;
          partnerPose.handTargetR = [tx + 0.16, Math.max(0.46, ty), isTrc ? 0.58 : 0.62];
        }
      } else if (total === 5 && s === 1) {
        const pL = evalPerimeterWalk(
          [
            { u: 0.0, x: meta.lotoPos.x, z: meta.lotoPos.z - 0.56, yaw: 0 },
            { u: 0.20, x: -2.45, z: transitZ },
            { u: 0.42, x: tx - 0.18, z: -1.18, yaw: 0 }
          ],
          t,
          wrapX
        );
        leadPose.x = pL.x;
        leadPose.z = pL.z;
        leadPose.yaw = pL.yaw;
        leadPose.walkAmp = pL.walkAmp;
        leadPose.armR = undefined;
        leadPose.armL = undefined;
        leadPose.toolR = 'wrench';
        if (!pL.walking && t >= 0.42) {
          const ik = computeRatchetWrenchIK([tx, boltY, -0.5375], -1, elapsed * 7.8, true);
          leadPose.crouch = 0.34;
          leadPose.handTargetR = ik.handR;
          leadPose.handDirR = ik.dirR;
          leadPose.handTargetL = ik.handL;
        }

        const pP = evalPerimeterWalk(
          [
            { u: 0.0, x: tx + 0.38, z: 1.16, yaw: Math.PI },
            { u: 0.36, x: tx + 0.24, z: 1.16, yaw: Math.PI }
          ],
          t,
          wrapX
        );
        partnerPose.x = pP.x;
        partnerPose.z = pP.z;
        partnerPose.yaw = pP.yaw;
        partnerPose.walkAmp = pP.walkAmp;
        partnerPose.toolL = 'none';
        partnerPose.toolR = 'wrench';
        partnerPose.armR = undefined;
        partnerPose.armL = undefined;
        if (!pP.walking && t >= 0.36) {
          const ik = computeRatchetWrenchIK([tx, boltY, 0.5375], 1, elapsed * 7.8 + 0.3, true);
          partnerPose.crouch = 0.34;
          partnerPose.handTargetR = ik.handR;
          partnerPose.handDirR = ik.dirR;
          partnerPose.handTargetL = ik.handL;
        }
      } else if (s === extractIdx || s === installIdx) {
        const pL = evalPerimeterWalk(
          total === 4 && s === 1
            ? [
                { u: 0.0, x: meta.lotoPos.x, z: meta.lotoPos.z - 0.56, yaw: 0 },
                { u: 0.16, x: wrapX, z: transitZ },
                { u: 0.26, x: wrapX, z: 1.22 },
                { u: 0.36, x: isTrc ? tx - 0.38 : tx - 0.62, z: isTrc ? 1.22 : 1.24, yaw: 2.3 }
              ]
            : s === extractIdx
              ? [
                  { u: 0.0, x: tx - 0.18, z: -1.18, yaw: 0 },
                  { u: 0.14, x: -2.45, z: transitZ },
                  { u: 0.22, x: wrapX, z: transitZ },
                  { u: 0.28, x: wrapX, z: 1.24 },
                  { u: 0.34, x: tx - 0.62, z: 1.24, yaw: 2.3 }
                ]
              : [
                  { u: 0.0, x: tx - 0.62, z: trolleyApproachZ, yaw: 0.4 },
                  { u: 0.24, x: tx - 0.62, z: trolleyApproachZ, yaw: 0.4 }
                ],
          t,
          wrapX
        );
        leadPose.armR = undefined;
        leadPose.armL = undefined;
        leadPose.toolL = 'none';
        leadPose.toolR = 'none';
        if (t < (s === extractIdx ? 0.34 : 0.24) && !(isTrc && s === installIdx)) {
          leadPose.x = pL.x;
          leadPose.z = pL.z;
          leadPose.yaw = pL.yaw;
          leadPose.walkAmp = pL.walkAmp;
          leadPose.lookTarget = [cargoPos.x, cargoPos.y, cargoPos.z];
        } else if (isTrc) {
          // BUG-06 FIX: Lead unbolts TRC (0.34..0.48) then physically carries TRC to/from Service Trolley (Z <= 1.72m, 24cm clear of trolley)!
          if (s === extractIdx && t < 0.48) {
            leadPose.x = tx - 0.38;
            leadPose.z = 1.22;
            leadPose.yaw = Math.atan2(tx - leadPose.x, tz - leadPose.z);
            leadPose.toolR = 'wrench';
            leadPose.crouch = 0.24;
            const ik = computeRatchetWrenchIK([tx - 0.06, boltY, boltZ], 1, elapsed * 7.8, true);
            leadPose.handTargetR = ik.handR;
            leadPose.handDirR = ik.dirR;
            leadPose.handTargetL = ik.handL;
            leadPose.lookTarget = [tx, ty, tz];
          } else if (s === extractIdx) {
            const carryT = smoothstep(0.48, 0.92, t);
            const walkZ = lerp(1.22, 1.72, carryT);
            leadPose.x = lerp(tx - 0.38, cargoPos.x - 0.32, carryT);
            leadPose.z = walkZ;
            leadPose.yaw = Math.atan2(cargoPos.x - leadPose.x, cargoPos.z - leadPose.z);
            leadPose.walkAmp = carryT > 0.02 && carryT < 0.96 ? 0.72 : 0;
            leadPose.crouch = 0.16;
            leadPose.lookTarget = [cargoPos.x, cargoPos.y, cargoPos.z];
            const h = twoHandTargetsForYaw(cargoPos.x, Math.max(0.76, cargoPos.y), Math.min(walkZ + 0.42, cargoPos.z), leadPose.yaw, 0.10);
            leadPose.handTargetL = h.handL;
            leadPose.handTargetR = h.handR;
            leadPose.gripL = 0.85;
            leadPose.gripR = 0.85;
          } else if (t < 0.22) {
            const fetchT = smoothstep(0.0, 0.22, t);
            leadPose.x = lerp(meta.trolleyPos.x - 0.08, meta.trolleyPos.x - 0.32, fetchT);
            leadPose.z = 1.72;
            leadPose.yaw = 0;
            leadPose.walkAmp = fetchT < 0.92 ? 0.55 : 0;
            leadPose.lookTarget = [cargoPos.x, cargoPos.y, cargoPos.z];
          } else if (t < 0.72) {
            const carryT = smoothstep(0.22, 0.72, t);
            const walkZ = lerp(1.72, 1.22, carryT);
            leadPose.x = lerp(meta.trolleyPos.x - 0.32, tx - 0.38, carryT);
            leadPose.z = walkZ;
            leadPose.yaw = Math.atan2(cargoPos.x - leadPose.x, cargoPos.z - leadPose.z);
            leadPose.walkAmp = carryT > 0.02 && carryT < 0.96 ? 0.72 : 0;
            leadPose.crouch = 0.16;
            leadPose.lookTarget = [cargoPos.x, cargoPos.y, cargoPos.z];
            const h = twoHandTargetsForYaw(cargoPos.x, Math.max(0.76, cargoPos.y), Math.max(walkZ - 0.42, cargoPos.z), leadPose.yaw, 0.10);
            leadPose.handTargetL = h.handL;
            leadPose.handTargetR = h.handR;
            leadPose.gripL = 0.85;
            leadPose.gripR = 0.85;
          } else {
            leadPose.x = tx - 0.38;
            leadPose.z = 1.22;
            leadPose.yaw = Math.atan2(tx - leadPose.x, tz - leadPose.z);
            leadPose.crouch = 0.24;
            leadPose.lookTarget = [tx, ty, tz];
            leadPose.handTargetR = [tx - 0.08, ty + 0.04, tz + 0.08];
            leadPose.handTargetL = [tx - 0.20, ty, tz + 0.14];
          }
        } else {
          // COL-09 FIX: Walk alongside manual-carry cargo up to trolleyApproachZ (1.71m) — zero telekinetic levitation!
          const tgtX = cargoPos.x - 0.62;
          const tgtZ = Math.min(trolleyApproachZ, Math.max(1.22, cargoPos.z + 0.30));
          leadPose.x = tgtX;
          leadPose.z = tgtZ;
          leadPose.yaw = Math.atan2(cargoPos.x - tgtX, cargoPos.z - tgtZ);
          leadPose.crouch = cargoPos.y < 0.65 ? 0.72 : 0.24;
          leadPose.kneel = cargoPos.y < 0.65 ? 0.40 : 0;
          applyCargoGuideHands(leadPose, cargoPos.x, cargoPos.y, cargoPos.z, 1, 0.24, -0.08, 0.10, 0);
        }

        const pP = evalPerimeterWalk(
          [
            { u: 0.0, x: s === extractIdx ? (total === 5 ? tx + 0.24 : tx + 0.38) : (isTrc ? tx + 0.38 : tx + 0.62), z: s === extractIdx ? (isTrc ? 1.18 : 1.16) : (isTrc ? 1.22 : trolleyApproachZ), yaw: Math.PI },
            { u: 0.24, x: isTrc ? tx + 0.38 : tx + 0.62, z: isTrc ? 1.22 : (s === extractIdx ? 1.24 : trolleyApproachZ), yaw: -2.3 }
          ],
          t,
          wrapX
        );
        partnerPose.armR = undefined;
        partnerPose.armL = undefined;
        partnerPose.toolL = 'none';
        partnerPose.toolR = s === installIdx && t < 0.28 ? 'brush' : 'none';
        if (t < 0.26) {
          partnerPose.x = pP.x;
          partnerPose.z = pP.z;
          partnerPose.yaw = pP.yaw;
          partnerPose.walkAmp = pP.walkAmp;
        } else if (isTrc) {
          partnerPose.x = tx + 0.38;
          partnerPose.z = 1.22;
          partnerPose.yaw = Math.atan2(tx - partnerPose.x, tz - partnerPose.z);
          partnerPose.crouch = 0.24;
          partnerPose.lookTarget = [tx, ty, tz];
          partnerPose.handTargetR = [tx + 0.08, ty + 0.04, tz + 0.08];
          partnerPose.handTargetL = [tx + 0.20, ty, tz + 0.14];
        } else {
          const tgtX = cargoPos.x + 0.62;
          const tgtZ = Math.min(trolleyApproachZ, Math.max(1.22, cargoPos.z + 0.30));
          partnerPose.x = tgtX;
          partnerPose.z = tgtZ;
          partnerPose.yaw = Math.atan2(cargoPos.x - tgtX, cargoPos.z - tgtZ);
          partnerPose.crouch = cargoPos.y < 0.65 ? 0.72 : 0.24;
          partnerPose.kneel = cargoPos.y < 0.65 ? 0.40 : 0;
          applyCargoGuideHands(partnerPose, cargoPos.x, cargoPos.y, cargoPos.z, 1, 0.24, 0.08, 0.10, 0);
        }
      } else if (s === testIdx) {
        const pL = evalPerimeterWalk(
          [
            { u: 0.0, x: isTrc ? tx - 0.38 : tx - 0.62, z: 1.22, yaw: 2.3 },
            { u: 0.14, x: tx - 0.39, z: isTrc ? 1.18 : 1.16, yaw: Math.PI },
            { u: 0.40, x: tx - 0.39, z: isTrc ? 1.18 : 1.16, yaw: Math.PI },
            { u: 0.56, x: wrapX, z: 1.22 },
            { u: 0.66, x: wrapX, z: -1.81 },
            { u: 0.74, x: meta.lotoPos.x, z: meta.lotoPos.z - 0.56, yaw: 0 },
            { u: 0.84, x: meta.lotoPos.x, z: meta.lotoPos.z - 0.56, yaw: 0 },
            { u: 0.90, x: -2.45, z: transitZ },
            { u: 0.96, x: tx - 1.25, z: -1.44, yaw: 0.65 }
          ],
          t,
          wrapX
        );
        leadPose.x = pL.x;
        leadPose.z = pL.z;
        leadPose.yaw = pL.yaw;
        leadPose.walkAmp = pL.walkAmp;
        leadPose.armR = undefined;
        leadPose.armL = undefined;
        leadPose.toolR = t < 0.45 ? 'wrench' : t < 0.85 ? 'loto' : 'none';
        if (!pL.walking && t >= 0.14 && t < 0.40) {
          const ik = computeRatchetWrenchIK([tx - (isTrc ? 0.06 : 0.24), boltY, boltZ], 1, elapsed * 6.5, true);
          leadPose.crouch = isReturn ? 0.68 : 0.28;
          leadPose.kneel = isReturn ? 0.36 : 0;
          leadPose.handTargetR = ik.handR;
          leadPose.handDirR = ik.dirR;
          leadPose.handTargetL = ik.handL;
        } else if (!pL.walking && t >= 0.74 && t < 0.84) {
          leadPose.handTargetL = [meta.lotoPos.x - 0.12, 1.08, meta.lotoPos.z - 0.16];
          leadPose.handTargetR = [meta.lotoPos.x + 0.04, 1.02, meta.lotoPos.z - 0.18];
        }

        const pP = evalPerimeterWalk(
          [
            { u: 0.0, x: isTrc ? tx + 0.38 : tx + 0.62, z: 1.22, yaw: -2.3 },
            { u: 0.14, x: tx + 0.39, z: isTrc ? 1.18 : 1.16, yaw: Math.PI },
            { u: 0.40, x: tx + 0.39, z: isTrc ? 1.18 : 1.16, yaw: Math.PI },
            { u: 0.72, x: tx + 0.95, z: 1.38, yaw: -2.55 }
          ],
          t,
          wrapX
        );
        partnerPose.x = pP.x;
        partnerPose.z = pP.z;
        partnerPose.yaw = pP.yaw;
        partnerPose.walkAmp = pP.walkAmp;
        partnerPose.armR = undefined;
        partnerPose.armL = undefined;
        partnerPose.toolL = t >= 0.72 ? 'clipboard' : 'none';
        partnerPose.toolR = t < 0.45 ? 'wrench' : t >= 0.72 ? 'pen' : 'none';
        if (!pP.walking && t >= 0.14 && t < 0.40) {
          const ik = computeRatchetWrenchIK([tx + (isTrc ? 0.06 : 0.24), boltY, boltZ], 1, elapsed * 6.5 + 0.3, true);
          partnerPose.crouch = isReturn ? 0.68 : 0.28;
          partnerPose.kneel = isReturn ? 0.36 : 0;
          partnerPose.handTargetR = ik.handR;
          partnerPose.handDirR = ik.dirR;
          partnerPose.handTargetL = ik.handL;
        } else if (!pP.walking && t >= 0.72) {
          partnerPose.armL = [-0.66, 0.22, -0.92];
          partnerPose.handTargetR = [tx + 0.82, 1.15, 1.28];
        }
      }
    }

    this.workerLead.applyPose(leadPose, dt);
    this.workerPartner.applyPose(partnerPose, dt);
    return out;
  }

  /**
   * 6-Step Double-Flanged Ø240 Rail Wheelset Replacement with Hydraulic Bottle Jack:
   * 0: Chock Front Bogie & LOTO -> 1: Hydraulic Jack Raise -> 2: Unbolt & Roll Axle Out -> 3: Seat Fresh Wheelset
   * -> 4: Torque & Lower Jack -> 5: Clear Chocks & Roll Test
   */
  private evaluateWheelsetSOP(dt: number, elapsed: number, out: SopEvaluationOutput): SopEvaluationOutput {
    const meta = PART_SOP_META.wheels;
    const s = this.stepIndex;
    const t = this.started ? this.stepProgress : 0;

    const lotoDone = this.started && (s > 0 || (s === 0 && t > 0.66));
    const lotoCleared = this.started && s === 5 && t > 0.80;
    out.lotoLocked = lotoDone && !lotoCleared;
    this.syncLotoHardware(out.lotoLocked);

    let jackFrac = 0;
    if (this.started) {
      if (s === 1) jackFrac = smoothstep(0.42, 0.94, t);
      else if (s === 2 || s === 3) jackFrac = 1;
      else if (s === 4) jackFrac = 1 - smoothstep(0.55, 0.94, t);
    }
    out.jackRaiseM = jackFrac * 0.052;
    // Scale hydraulic ram cleanly from inside red cylinder (y = 0.15) flush up to crossbeam bottom (0.31 + jackRaiseM)!
    const ramLen = 0.16 + out.jackRaiseM;
    this.props.hydJackRam.scale.y = ramLen / 0.12;
    this.props.hydJackRam.position.y = 0.15 + ramLen * 0.5;
    out.chocksPlaced = this.started && ((s === 0 && t >= 0.45) || (s >= 1 && s <= 4) || (s === 5 && t < 0.72));
    this.props.wheelChocksGroup.visible = out.chocksPlaced;
    this.props.wheelChocksGroup.position.set(-2.0, 0, 0.74);
    out.cleanGlow = this.started && s === 3 && t < 0.34 ? Math.sin((t / 0.34) * Math.PI) : 0;
    out.completeTestRun = this.started && s === 5 && t >= 0.86;

    const wheelPhase: SopAssetPhase =
      !this.started || s < 2
        ? 'PRE_EXTRACT'
        : s === 2
          ? 'EXTRACTING'
          : s === 3
            ? 'INSTALLING'
            : 'INSTALLED_NEW';
    const wheelPhaseT =
      wheelPhase === 'EXTRACTING'
        ? smoothstep(0.52, 0.96, t)
        : wheelPhase === 'INSTALLING'
          ? smoothstep(0.34, 0.94, t)
          : wheelPhase === 'INSTALLED_NEW'
            ? 1
            : 0;

    const stationWorld = new THREE.Vector3(2.0, 0.21, 0.0);
    // COL-02 FIX: liftY = 1.18m (> trolleyOldWorld.y 0.896 + 0.13 wheel radius) clears trolley deck & lip!
    const cargoPos = this.syncAltCargoTrajectories(
      out,
      meta,
      stationWorld,
      wheelPhase,
      wheelPhaseT,
      1,
      1.18
    );
    const wheelTrolleyApproachZ = meta.trolleyPos.z - 0.86; // 1.76m — 27cm clear of trolley front edge (2.03m)

    const leadPose: WorkerPoseParams = {
      x: 1.48,
      z: 1.38,
      yaw: 2.55,
      lookTarget: [2.0, 0.22, 0.74],
      toolL: 'none',
      toolR: 'none',
      armR: [-0.22, -0.08, -0.44],
      armL: [0.08, 0.10, -0.22],
      breathPhase: elapsed * 2.0
    };
    const partnerPose: WorkerPoseParams = {
      x: 2.52,
      z: 1.24,
      yaw: -2.45,
      lookTarget: [2.0, 0.22, 0.44],
      toolL: 'clipboard',
      toolR: 'pen',
      armL: [-0.66, 0.22, -0.92],
      handTargetR: [2.38, 1.15 + Math.sin(elapsed * 2.1) * 0.012, 1.12],
      breathPhase: elapsed * 2.05
    };

    if (this.started) {
      leadPose.handTargetL = undefined;
      leadPose.handTargetR = undefined;
      partnerPose.handTargetL = undefined;
      partnerPose.handTargetR = undefined;
      if (s === 0) {
        const pL = evalPerimeterWalk(
          [
            { u: 0.0, x: 1.48, z: 1.38, yaw: 2.55 },
            { u: 0.20, x: 4.35, z: 1.22 },
            { u: 0.40, x: 4.35, z: -1.81 },
            { u: 0.56, x: TAIL_LOTO_POS.x, z: TAIL_LOTO_POS.z - 0.56, yaw: 0 }
          ],
          t,
          4.35
        );
        leadPose.x = pL.x;
        leadPose.z = pL.z;
        leadPose.yaw = pL.yaw;
        leadPose.walkAmp = pL.walkAmp;
        leadPose.armR = undefined;
        leadPose.armL = undefined;
        leadPose.toolR = t < 0.72 ? 'loto' : 'none';
        if (!pL.walking && t >= 0.56) {
          leadPose.handTargetL = [TAIL_LOTO_POS.x - 0.12, 1.08, TAIL_LOTO_POS.z - 0.16];
          leadPose.handTargetR = [TAIL_LOTO_POS.x + 0.04, 1.02, TAIL_LOTO_POS.z - 0.18];
        }

        // BUG-05 FIX: Partner walks to FRONT bogie (X = -2.00, +Z rail) to place yellow wheel chocks!
        const pP = evalPerimeterWalk(
          [
            { u: 0.0, x: 2.52, z: 1.24, yaw: -2.45 },
            { u: 0.35, x: -2.0, z: 1.16, yaw: Math.PI }
          ],
          t,
          4.35
        );
        partnerPose.x = pP.x;
        partnerPose.z = pP.z;
        partnerPose.yaw = pP.yaw;
        partnerPose.walkAmp = pP.walkAmp;
        if (!pP.walking) {
          partnerPose.toolL = 'none';
          partnerPose.toolR = 'none';
          partnerPose.armL = undefined;
          partnerPose.armR = undefined;
          partnerPose.crouch = 0.74;
          partnerPose.kneel = 0.48;
          partnerPose.lookTarget = [-2.0, 0.16, 0.74];
          partnerPose.handTargetL = [-2.16, 0.16, 0.80];
          partnerPose.handTargetR = [-1.84, 0.16, 0.80];
        }
      } else if (s === 1) {
        const pL = evalPerimeterWalk(
          [
            { u: 0.0, x: TAIL_LOTO_POS.x, z: TAIL_LOTO_POS.z - 0.56, yaw: 0 },
            { u: 0.18, x: 4.35, z: -1.45 },
            { u: 0.30, x: 4.35, z: 1.20 },
            { u: 0.42, x: 1.78, z: 1.20, yaw: Math.PI }
          ],
          t,
          4.35
        );
        leadPose.x = pL.x;
        leadPose.z = pL.z;
        leadPose.yaw = pL.yaw;
        leadPose.walkAmp = pL.walkAmp;
        leadPose.armR = undefined;
        leadPose.armL = undefined;
        if (!pL.walking && t >= 0.42) {
          const pumpY = 0.30 + Math.sin(elapsed * 8.0) * 0.08;
          leadPose.crouch = 0.74;
          leadPose.kneel = 0.45;
          leadPose.lookTarget = [2.0, 0.24, 0.44];
          leadPose.handTargetR = [2.05, pumpY, 0.65];
          leadPose.handTargetL = [1.84, 0.32, 0.72];
        }
        const pP = evalPerimeterWalk(
          [
            { u: 0.0, x: -2.0, z: 1.16, yaw: Math.PI },
            { u: 0.42, x: 2.75, z: 1.24, yaw: -2.55 }
          ],
          t,
          4.35
        );
        partnerPose.x = pP.x;
        partnerPose.z = pP.z;
        partnerPose.yaw = pP.yaw;
        partnerPose.walkAmp = pP.walkAmp;
        if (!pP.walking) partnerPose.lookTarget = [2.0, 0.25, 0.55];
      } else if (s === 2 || s === 3) {
        const pL = evalPerimeterWalk(
          s === 2
            ? [
                { u: 0.0, x: 1.78, z: 1.20, yaw: Math.PI },
                { u: 0.08, x: 1.78, z: 1.72 },
                { u: 0.17, x: 4.35, z: 1.72 },
                { u: 0.26, x: 4.35, z: -1.22 },
                { u: 0.34, x: 2.0, z: -1.22, yaw: 0 }
              ]
            : [
                { u: 0.0, x: 2.0, z: -1.22, yaw: 0 },
                { u: 0.10, x: 4.35, z: -1.18 },
                { u: 0.18, x: 4.35, z: 1.72 },
                { u: 0.33, x: 1.38, z: wheelTrolleyApproachZ, yaw: 0.4 }
              ],
          t,
          4.35
        );
        leadPose.armR = undefined;
        leadPose.armL = undefined;
        // BUG-06 FIX: Lead finishes unbolting at t = 0.50 before wheelset rolls out (t = 0.52..0.96)
        leadPose.toolR = s === 2 && t >= 0.34 && t < 0.50 ? 'wrench' : 'none';
        leadPose.x = pL.x;
        leadPose.z = pL.z;
        leadPose.yaw = pL.yaw;
        leadPose.walkAmp = pL.walkAmp;
        if (s === 2 && !pL.walking && t >= 0.34 && t < 0.50) {
          const boltX = t < 0.42 ? 1.912 : 2.088;
          const ik = computeRatchetWrenchIK([boltX, 0.325 + out.jackRaiseM, -0.535], -1, elapsed * 7.8, true);
          leadPose.crouch = 0.72;
          leadPose.kneel = 0.42;
          leadPose.lookTarget = [boltX, 0.325 + out.jackRaiseM, -0.535];
          leadPose.handTargetR = ik.handR;
          leadPose.handDirR = ik.dirR;
          leadPose.handTargetL = ik.handL;
        } else if (s === 2 && !pL.walking && t >= 0.50) {
          leadPose.crouch = 0.42;
          leadPose.kneel = 0.15;
          leadPose.lookTarget = [cargoPos.x, cargoPos.y, cargoPos.z];
          if (t < 0.66) {
            leadPose.handTargetL = [1.86, 0.28, -0.55];
            leadPose.handTargetR = [2.14, 0.28, -0.55];
          }
        } else if (s === 3 && t >= 0.33) {
          leadPose.x = cargoPos.x - 0.62;
          leadPose.z = Math.min(wheelTrolleyApproachZ, Math.max(1.22, cargoPos.z + 0.30));
          leadPose.yaw = Math.atan2(cargoPos.x - leadPose.x, cargoPos.z - leadPose.z);
          leadPose.crouch = cargoPos.y < 0.70 ? 0.62 : 0.22;
          leadPose.kneel = cargoPos.y < 0.55 ? 0.30 : 0;
          applyCargoGuideHands(leadPose, cargoPos.x, cargoPos.y, cargoPos.z, 1, 0.44, -0.08, 0.10, 0);
        }

        // Partner waits east (2.75) until Lead clears along outer z=1.72 lane, then unbolts +Z (t=0.14..0.52) & guides wheelset (0.52..0.96)
        const pP = evalPerimeterWalk(
          s === 2
            ? [
                { u: 0.0, x: 2.75, z: 1.24, yaw: -2.55 },
                { u: 0.12, x: 2.75, z: 1.24, yaw: -2.55 },
                { u: 0.24, x: 2.0, z: 1.24, yaw: Math.PI }
              ]
            : [
                { u: 0.0, x: 2.62, z: wheelTrolleyApproachZ, yaw: -0.4 },
                { u: 0.24, x: 2.62, z: wheelTrolleyApproachZ, yaw: -0.4 }
              ],
          t,
          4.35
        );
        partnerPose.armR = undefined;
        partnerPose.armL = undefined;
        partnerPose.toolL = 'none';
        partnerPose.toolR = s === 2 && t >= 0.22 && t < 0.52 ? 'wrench' : 'none';
        if (s === 2 && t < 0.52) {
          partnerPose.x = pP.x;
          partnerPose.z = pP.z;
          partnerPose.yaw = pP.yaw;
          partnerPose.walkAmp = pP.walkAmp;
          if (!pP.walking && t >= 0.22) {
            const boltX = t < 0.38 ? 1.912 : 2.088;
            const ik = computeRatchetWrenchIK([boltX, 0.325 + out.jackRaiseM, 0.535], 1, elapsed * 7.8 + 0.3, true);
            partnerPose.crouch = 0.72;
            partnerPose.kneel = 0.42;
            partnerPose.lookTarget = [boltX, 0.325 + out.jackRaiseM, 0.535];
            partnerPose.handTargetR = ik.handR;
            partnerPose.handDirR = ik.dirR;
            partnerPose.handTargetL = ik.handL;
          }
        } else if (s === 3 && t < 0.24) {
          partnerPose.x = pP.x;
          partnerPose.z = pP.z;
          partnerPose.yaw = pP.yaw;
          partnerPose.walkAmp = pP.walkAmp;
        } else {
          partnerPose.x = cargoPos.x + 0.62;
          partnerPose.z = Math.min(wheelTrolleyApproachZ, Math.max(1.22, cargoPos.z + 0.30));
          partnerPose.yaw = Math.atan2(cargoPos.x - partnerPose.x, cargoPos.z - partnerPose.z);
          partnerPose.crouch = cargoPos.y < 0.70 ? 0.62 : 0.22;
          partnerPose.kneel = cargoPos.y < 0.55 ? 0.30 : 0;
          applyCargoGuideHands(partnerPose, cargoPos.x, cargoPos.y, cargoPos.z, 1, 0.44, 0.08, 0.10, 0);
        }
      } else if (s === 4) {
        const pL = evalPerimeterWalk(
          [
            { u: 0.0, x: 1.38, z: 1.22, yaw: 2.35 },
            { u: 0.20, x: 2.0, z: 1.22, yaw: Math.PI }
          ],
          t,
          4.35
        );
        leadPose.x = pL.x;
        leadPose.z = pL.z;
        leadPose.yaw = pL.yaw;
        leadPose.walkAmp = pL.walkAmp;
        leadPose.armR = undefined;
        leadPose.armL = undefined;
        leadPose.toolR = t < 0.55 ? 'wrench' : 'none';
        if (!pL.walking && t < 0.55) {
          const boltX = t < 0.38 ? 1.912 : 2.088;
          const ik = computeRatchetWrenchIK([boltX, 0.325 + out.jackRaiseM, 0.535], 1, elapsed * 6.5, true);
          leadPose.crouch = 0.68;
          leadPose.kneel = 0.35;
          leadPose.handTargetR = ik.handR;
          leadPose.handDirR = ik.dirR;
          leadPose.handTargetL = ik.handL;
        } else if (!pL.walking) {
          // Bleed down hydraulic bottle jack smoothly (t = 0.55..0.94)
          leadPose.crouch = 0.72;
          leadPose.kneel = 0.44;
          leadPose.lookTarget = [2.0, 0.22, 0.44];
          leadPose.handTargetR = [2.04, 0.26, 0.64];
          leadPose.handTargetL = [1.86, 0.30, 0.72];
        }

        const pP = evalPerimeterWalk(
          [
            { u: 0.0, x: 2.62, z: 1.22, yaw: Math.PI },
            { u: 0.16, x: 4.35, z: 1.24 },
            { u: 0.28, x: 4.35, z: -1.22 },
            { u: 0.38, x: 2.0, z: -1.22, yaw: 0 }
          ],
          t,
          4.35
        );
        partnerPose.x = pP.x;
        partnerPose.z = pP.z;
        partnerPose.yaw = pP.yaw;
        partnerPose.walkAmp = pP.walkAmp;
        partnerPose.armR = undefined;
        partnerPose.armL = undefined;
        partnerPose.toolL = 'none';
        partnerPose.toolR = 'wrench';
        if (!pP.walking) {
          const boltX = t < 0.65 ? 1.912 : 2.088;
          const ik = computeRatchetWrenchIK([boltX, 0.325 + out.jackRaiseM, -0.535], -1, elapsed * 6.5 + 0.3, true);
          partnerPose.crouch = 0.68;
          partnerPose.kneel = 0.35;
          partnerPose.handTargetR = ik.handR;
          partnerPose.handDirR = ik.dirR;
          partnerPose.handTargetL = ik.handL;
        }
      } else if (s === 5) {
        const pL = evalPerimeterWalk(
          [
            { u: 0.0, x: 2.0, z: 1.22, yaw: Math.PI },
            { u: 0.18, x: 4.35, z: 1.22 },
            { u: 0.32, x: 4.35, z: -1.81 },
            { u: 0.52, x: TAIL_LOTO_POS.x, z: TAIL_LOTO_POS.z - 0.56, yaw: 0 },
            { u: 0.80, x: TAIL_LOTO_POS.x, z: TAIL_LOTO_POS.z - 0.56, yaw: 0 },
            { u: 0.94, x: 4.35, z: -1.38, yaw: -0.68 }
          ],
          t,
          4.35
        );
        leadPose.x = pL.x;
        leadPose.z = pL.z;
        leadPose.yaw = pL.yaw;
        leadPose.walkAmp = pL.walkAmp;
        leadPose.armR = undefined;
        leadPose.armL = undefined;
        leadPose.toolR = t < 0.82 ? 'loto' : 'none';
        if (!pL.walking && t >= 0.52 && t < 0.80) {
          leadPose.handTargetL = [TAIL_LOTO_POS.x - 0.12, 1.08, TAIL_LOTO_POS.z - 0.16];
          leadPose.handTargetR = [TAIL_LOTO_POS.x + 0.04, 1.02, TAIL_LOTO_POS.z - 0.18];
        }

        const pP = evalPerimeterWalk(
          [
            { u: 0.0, x: 2.0, z: -1.22, yaw: 0 },
            { u: 0.14, x: 4.35, z: -1.22 },
            { u: 0.24, x: 4.35, z: 1.24 },
            { u: 0.52, x: -2.0, z: 1.16, yaw: Math.PI },
            { u: 0.72, x: -2.0, z: 1.16, yaw: Math.PI },
            { u: 0.88, x: -1.45, z: 1.48, yaw: 2.45 }
          ],
          t,
          4.35
        );
        partnerPose.x = pP.x;
        partnerPose.z = pP.z;
        partnerPose.yaw = pP.yaw;
        partnerPose.walkAmp = pP.walkAmp;
        partnerPose.armR = undefined;
        partnerPose.armL = undefined;
        partnerPose.toolL = t >= 0.86 ? 'clipboard' : 'none';
        partnerPose.toolR = t >= 0.86 ? 'pen' : 'none';
        if (!pP.walking && t >= 0.52 && t < 0.72) {
          partnerPose.crouch = 0.74;
          partnerPose.kneel = 0.48;
          partnerPose.lookTarget = [-2.0, 0.16, 0.74];
          partnerPose.handTargetL = [-2.16, 0.16, 0.80];
          partnerPose.handTargetR = [-1.84, 0.16, 0.80];
        } else if (!pP.walking && t >= 0.86) {
          partnerPose.armL = [-0.66, 0.22, -0.92];
          partnerPose.handTargetR = [-1.58, 1.15, 1.36];
        }
      }
    }

    this.workerLead.applyPose(leadPose, dt);
    this.workerPartner.applyPose(partnerPose, dt);
    return out;
  }
}
