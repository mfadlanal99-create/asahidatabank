import * as THREE from 'three';
import { getLang, PART_COPY_ID } from '../i18n';
import {
  FAULT_META,
  PART_IDS,
  PARTS_SPEC,
  type FaultId,
  type PartId
} from '../data/partsData';
import {
  applyConveyorPaintTheme,
  createConveyorMaterials,
  makeRollerTexture,
  type ConveyorMaterials,
  type PaintTheme
} from '../scene/materials';
import {
  HeadPulleyReplacementSOP,
  TAIL_TROLLEY_POS,
  TROLLEY_POS,
  type SopEvaluationOutput,
  type SopPlaybackMode
} from './HeadPulleyReplacementSOP';
import { createShuttlePBRTextures, type ShuttlePBRTextures } from './ShuttleTextures';
import { ShuttleDimensions, type DimensionGroup, type DimensionLevel } from './ShuttleDimensions';

export type RenderMode = 'realistic' | 'thermal' | 'health' | 'xray';

export interface PartTelemetry {
  temp: number;
  wear: number;
  corrosion: number;
  lifeH: number;
}

export interface EnvState {
  matTemp: number;
  roomTemp: number;
  moisture: number;
  humidity: number;
  culletRatio: number;
  feedRate: number;
  timeScale: number;
  simHours: number;
  isRunning: boolean;
  beltDir: 1 | -1;
  targetSpeed: number;
  drumSpeed: number;
  beltSpeed: number;
  isShuttling: boolean;
  shuttleVel: number;
  shuttleDir: 1 | -1;
}

export interface FaultsState {
  active: FaultId;
  autoTrip: boolean;
  plcTripped: boolean;
  tripReason: string;
  jam: { st: number; rol: number; sev: number; temp: number; heatW: number; dragN: number; flatMM: number };
  hard_batch: {
    bogie: 'front' | 'rear';
    zMM: number;
    sev: number;
    apexY: number;
    penMM: number;
    contacting: boolean;
    dragN: number;
    heatW: number;
    gougeMM: number;
  };
  tail_skew: { dxL: number; dxR: number; yawDeg: number; diffT: number; guideTxt: string };
  head_wear: {
    sev: number;
    profile: 'concave' | 'asym';
    mu: number;
    slipPct: number;
    slipHeatW: number;
    temp: number;
    rcAlarm: boolean;
  };
  mis: { dir: 1 | -1; sev: number; trcDeg: number; edgeN: number };
  skirt_ride: { dir: 1 | -1; sev: number; climbMM: number; dragN: number; tempC: number; spillTph: number };
  wheel: { idx: number; sev: number; freqHz: number; impactG: number };
  rail: { side: 'both' | 'left' | 'right'; sev: number; elevMM: number; lateralMM: number; yawDeg: number };
  ret: { preset: 'head' | 'mid' | 'tail' | 'all'; miss: [boolean, boolean, boolean]; spanM: number; sagMM: number; rubbing: boolean };
  guide: { preset: string; front: boolean; back: boolean; snakeMM: number };
  sShiftMid: number;
  vibRMS: number;
  bounceY: number;
  wheelAng: number;
  travelPwrKW: number;
}

export interface TelemetrySnapshot {
  feedRate: number;
  beltSpeedAbs: number;
  slipPct: number;
  teKN: number;
  pwrKW: number;
  vibRMS: number;
  dewPt: number;
  simHours: number;
  activeFault: FaultId;
  activeFaultLabel: string;
  plcTripped: boolean;
  alertMsg: string;
}

interface CarryRollerRef {
  mesh: THREE.Mesh;
  geo: THREE.BufferGeometry;
  mat: THREE.MeshStandardMaterial;
  flatDepth: number;
  localPos: THREE.Vector3;
}

interface TrcArmRef {
  pivot: THREE.Group;
  rollerMesh: THREE.Mesh;
  beaconMat: THREE.MeshStandardMaterial;
  side: 1 | -1;
  x: number;
}

const RAIL_GAUGE = 1.48;
const PEDESTAL_GAUGE = 1.07;
const RAIL_H = 0.09;
const TRACK_LEN = 11.4;

const L_CC = 6.0;
const X_HEAD = -3.0;
const X_TAIL = 3.0;
const DRUM_R = 0.2;
const DRUM_W = 0.95;
const Y_DRUM = 0.69;
const Y_BASE = Y_DRUM + DRUM_R; // 0.890 m
const BELT_CLEAR = 0.003;
const BELT_THICK = 0.012;
const Y_BELT_TOP = Y_BASE + BELT_CLEAR + BELT_THICK; // 0.905 m
const TROUGH_A = (35 * Math.PI) / 180;
const S_KNUCKLE = 0.16;
const U_START = 0.018;
const CARRY_R = 0.0445;
const CARRY_LEN = 0.315;
const RET_R = 0.055;
const Y_RET_UNDER = Y_DRUM - DRUM_R - BELT_CLEAR - BELT_THICK; // 0.475 m
const LIFT_1 = -0.015;
const LIFT_2 = 0.045;
const LIFT_3 = 0.045;
const TENS_X = -2.2;
const Y_RET_1 = Y_RET_UNDER + LIFT_1 - RET_R - 0.002;
const RET_MID_X = -0.1;
const Y_RET_2 = Y_RET_UNDER + LIFT_2 - RET_R - 0.002;
const RET_TAIL_X = 2.0;
const Y_RET_3 = Y_RET_UNDER + LIFT_3 - RET_R - 0.002;
const FRAME_W = 1.15;
const WHEEL_R = 0.12;
const WHEEL_Y = RAIL_H + WHEEL_R;
const WHEELBASE = 4.0;
const Y_CROSSBEAM = 0.345;
const SKIRT_LEN = 4.3;
const SKIRT_Y_TOP = 1.183;
const SKIRT_Z_TOP = 0.345;
const SKIRT_Z_SEAL = 0.258;
const SKIRT_Y_SEAL = Y_BELT_TOP + (SKIRT_Z_SEAL - S_KNUCKLE) * Math.tan(TROUGH_A);
const SKIRT_ANGLE = Math.atan2(SKIRT_Z_TOP - SKIRT_Z_SEAL, SKIRT_Y_TOP - SKIRT_Y_SEAL);
const SKIRT_SLOPE_LEN = Math.hypot(SKIRT_Z_TOP - SKIRT_Z_SEAL, SKIRT_Y_TOP - SKIRT_Y_SEAL);
const SKIRT_STEEL_LEN = SKIRT_SLOPE_LEN - 0.018;
const BELT_HALF_W = 0.4;
const W_SEGS = 32;
const RING_VERTS = (W_SEGS + 1) * 2;
const TRC_X = -2.26;
const Y_FRAME_TOP = Y_DRUM; // 0.690 m (90 mm rail + 600 mm per SP81515010)
const FRAME_FLANGE_W = 0.075;
const STR_Z = FRAME_W / 2 - FRAME_FLANGE_W / 2; // 0.5375 m centerline of inward-facing 1150 mm C-channel
const PB_H = 0.076; // UCP/SNL plummer block shaft centre height (76.2 mm)
const PB_Z = STR_Z; // plummer blocks sit directly on the stepped-down 1150 mm main stringers

const N_SAND = 2200;
const N_CULLET = 1600;
const N_TOTAL = N_SAND + N_CULLET;
const MAX_ACTIVE_DEM = 2200;
const STREAM_BELT_NX = 36;
const STREAM_FALL_NX = 14;
const STREAM_TOTAL_NX = STREAM_BELT_NX + STREAM_FALL_NX;
const STREAM_NZ = 9;
const STREAM_DX = L_CC / (STREAM_BELT_NX - 1);
const R_PULLEY_OUT = DRUM_R + BELT_CLEAR + BELT_THICK;
const NUM_SMOKE = 72;
const NUM_SPARKS = 96;

// CAD Exploded View displacements (meters at explodeRatio = 1.0), verified zero-overlap
const EXPLODE = {
  conveyorY: 0.46,
  railsZ: 0.22,
  wheelsY: -0.29,
  returnY: -0.26,
  carryY: 0.2,
  beltY: 0.98,
  chuteY: 1.4,
  skirtFrameY: 0.18,
  skirtFrameZ: 0.66,
  skirtPlateY: 0.32,
  skirtPlateZ: 0.42,
  headX: -0.88,
  tailX: 0.88,
  tailAdjZ: 0.16,
  pbCapY: 0.26,
  rcY: 0.16,
  rcZ: 0.14,
  deflectorX: 1.46,
  beltMotorZ: -0.68,
  travelMotorZ: -0.92,
  mastY: 0.06,
  mastZ: -0.8,
  guidesY: 0.16,
  guidesZ: 0.38,
  rswZ: 0.4
} as const;
const MAX_EXPLODE_GUIDE_SEGS = 48;

/** Ultra-fine tileable silica sand + soda-ash granular texture for the calm laminar batch stream. */
function createFineSandTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#d3c2a3';
  ctx.fillRect(0, 0, 256, 256);
  const cols = ['#e4d6bb', '#cab590', '#bfa77e', '#ece0c8', '#b39a72'];
  for (let i = 0; i < 9000; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const r = 0.5 + Math.random() * 1.1;
    ctx.fillStyle = cols[i % cols.length];
    ctx.fillRect(x, y, r * 1.4, r * 1.4);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/** Irregular faceted flat float-glass cullet shard (~14×9×3 mm) for realistic fine batch rendering. */
function createCulletShardGeometry(): THREE.BufferGeometry {
  const s = new THREE.Shape();
  s.moveTo(-0.008, -0.0035);
  s.lineTo(-0.0022, -0.0064);
  s.lineTo(0.0076, -0.0028);
  s.lineTo(0.0092, 0.0035);
  s.lineTo(0.0012, 0.0064);
  s.lineTo(-0.007, 0.0028);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, {
    depth: 0.0034,
    bevelEnabled: false
  });
  g.center();
  g.rotateX(Math.PI / 2);
  return g;
}

function smoothstep(e0: number, e1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

function troughAmtAt(x: number): number {
  return smoothstep(0, 1, (X_TAIL - Math.abs(x)) / 0.45);
}

function evalTrough(sEff: number, troughAmt: number) {
  const a = TROUGH_A * troughAmt;
  const ca = Math.cos(a);
  const sa = Math.sin(a);
  if (Math.abs(sEff) <= S_KNUCKLE || troughAmt <= 1e-4) {
    return { z: sEff, y: Y_BASE, nz: 0, ny: 1 };
  }
  if (sEff > S_KNUCKLE) {
    const u = sEff - S_KNUCKLE;
    return { z: S_KNUCKLE + u * ca, y: Y_BASE + u * sa, nz: -sa, ny: ca };
  }
  const u = -sEff - S_KNUCKLE;
  return { z: -(S_KNUCKLE + u * ca), y: Y_BASE + u * sa, nz: sa, ny: ca };
}

function tempToFlir(tC: number, out: THREE.Color): void {
  // Deep saturated FLIR Ironbow palette tuned for ACESFilmicToneMapping (zero pastel washout):
  // 20°C deep navy-blue -> 65°C rich cyan -> 105°C rich green -> 145°C bold gold -> 190°C vivid orange -> 245°C+ fiery red
  if (tC <= 20) {
    out.setRGB(0.02, 0.08, 0.55);
  } else if (tC < 65) {
    const f = (tC - 20) / 45;
    out.setRGB(0.02 * (1 - f), 0.08 + f * 0.40, 0.55 + f * 0.20);
  } else if (tC < 105) {
    const f = (tC - 65) / 40;
    out.setRGB(f * 0.05, 0.48 + f * 0.14, 0.75 - f * 0.57);
  } else if (tC < 145) {
    const f = (tC - 105) / 40;
    out.setRGB(0.05 + f * 0.80, 0.62 + f * 0.03, 0.18 - f * 0.16);
  } else if (tC < 190) {
    const f = (tC - 145) / 45;
    out.setRGB(0.85 + f * 0.07, 0.65 - f * 0.37, 0.02);
  } else if (tC < 245) {
    const f = (tC - 190) / 55;
    out.setRGB(0.92 - f * 0.04, 0.28 - f * 0.24, 0.02 + f * 0.02);
  } else {
    out.setRGB(0.88, 0.04, 0.04);
  }
}

function healthToColor(healthPct: number, out: THREE.Color): void {
  // Deep saturated Health palette tuned for ACESFilmicToneMapping:
  // 100% (0% wear) deep emerald -> 65% (35% wear) rich amber-yellow -> 35% (65% wear) vivid orange -> <=15% (>=85% wear) bold crimson
  const h = Math.max(0, Math.min(100, healthPct));
  if (h >= 65) {
    const f = (100 - h) / 35;
    out.setRGB(0.04 + f * 0.78, 0.52 + f * 0.10, 0.16 - f * 0.14);
  } else if (h >= 35) {
    const f = (65 - h) / 30;
    out.setRGB(0.82 + f * 0.08, 0.62 - f * 0.32, 0.02);
  } else if (h >= 15) {
    const f = (35 - h) / 20;
    out.setRGB(0.90 - f * 0.05, 0.30 - f * 0.25, 0.02 + f * 0.03);
  } else {
    out.setRGB(0.85, 0.05, 0.05);
  }
}

export class ShuttleConveyorTwin {
  public readonly root = new THREE.Group();
  public readonly occluderMeshes: THREE.Mesh[] = [];

  public renderMode: RenderMode = 'realistic';
  public paintTheme: PaintTheme = 'teka_classic';
  public selectedPart: PartId | null = 'head_pulley';
  public isolatedPart: PartId | null = null;
  public explodeRatio = 0;

  public readonly partState = {} as Record<PartId, PartTelemetry>;
  public readonly env: EnvState = {
    matTemp: 80,
    roomTemp: 30,
    moisture: 0.8,
    humidity: 60,
    culletRatio: 30,
    feedRate: 115,
    timeScale: 1,
    simHours: 0,
    isRunning: true,
    beltDir: 1,
    targetSpeed: 1.25,
    drumSpeed: 1.25,
    beltSpeed: 1.25,
    isShuttling: false,
    shuttleVel: 0,
    shuttleDir: 1
  };

  public readonly faults: FaultsState = {
    active: 'healthy',
    autoTrip: false,
    plcTripped: false,
    tripReason: '',
    jam: { st: 3, rol: 0, sev: 80, temp: 30, heatW: 0, dragN: 0, flatMM: 0 },
    hard_batch: {
      bogie: 'front',
      zMM: 0,
      sev: 80,
      apexY: 0.48,
      penMM: 0,
      contacting: false,
      dragN: 0,
      heatW: 0,
      gougeMM: 0
    },
    tail_skew: { dxL: -25, dxR: 25, yawDeg: 0, diffT: 0, guideTxt: '' },
    head_wear: { sev: 80, profile: 'concave', mu: 0.38, slipPct: 0, slipHeatW: 0, temp: 35, rcAlarm: false },
    mis: { dir: 1, sev: 75, trcDeg: 0, edgeN: 0 },
    skirt_ride: { dir: 1, sev: 80, climbMM: 0, dragN: 0, tempC: 30, spillTph: 0 },
    wheel: { idx: 0, sev: 75, freqHz: 0, impactG: 0 },
    rail: { side: 'both', sev: 75, elevMM: 0, lateralMM: 0, yawDeg: 0 },
    ret: { preset: 'mid', miss: [false, true, false], spanM: 4.2, sagMM: 8, rubbing: false },
    guide: { preset: 'all', front: true, back: true, snakeMM: 0 },
    sShiftMid: 0,
    vibRMS: 1.2,
    bounceY: 0,
    wheelAng: 0,
    travelPwrKW: 0
  };

  public onTelemetry?: (snap: TelemetrySnapshot) => void;
  public onPartSelected?: (partId: PartId) => void;
  public onPartHover?: (partId: PartId | null, x: number, y: number) => void;
  public onFirstFrame?: () => void;

  private readonly partMeshes = {} as Record<PartId, THREE.Mesh[]>;
  private readonly inspectableMeshes: THREE.Mesh[] = [];
  private readonly highlightClones: THREE.Material[] = [];
  private readonly thermalMats = {} as Record<PartId, THREE.MeshStandardMaterial>;
  private readonly healthMats = {} as Record<PartId, THREE.MeshStandardMaterial>;
  private readonly conveyor = new THREE.Group();
  private readonly chuteGroup = new THREE.Group();
  private readonly skirtboardGroup = new THREE.Group();
  private readonly skirtFrameLeft = new THREE.Group();
  private readonly skirtFrameRight = new THREE.Group();
  private readonly railsGroup = new THREE.Group();
  private readonly railLeftExplodeGrp = new THREE.Group();
  private readonly railRightExplodeGrp = new THREE.Group();
  private readonly wheelsGroup = new THREE.Group();
  private readonly carryGroup = new THREE.Group();
  private readonly returnGroup = new THREE.Group();
  private readonly guidesLeftGrp = new THREE.Group();
  private readonly guidesRightGrp = new THREE.Group();
  private readonly rswGrp = new THREE.Group();
  private readonly explodeGuides: THREE.LineSegments;
  private readonly explodeGuidePos: Float32Array;
  private readonly explodeGuideMat: THREE.LineDashedMaterial;
  private lastGuideE = -1;
  private lastGuideCx = 999;
  private readonly railWearLeft = new THREE.Group();
  private readonly railWearRight = new THREE.Group();
  private railIntactLeft!: THREE.Mesh;
  private railIntactRightMain!: THREE.Mesh;
  private railIntactRightRep!: THREE.Mesh;
  private railWornLeftMesh!: THREE.Mesh;
  private railWornRightMain!: THREE.Mesh;
  private railWornRightRep!: THREE.Mesh;
  private readonly hardBatchGroup = new THREE.Group();
  private readonly tailAdjL = new THREE.Group();
  private readonly tailAdjR = new THREE.Group();
  private readonly tailDrumPivot = new THREE.Group();
  private readonly tailDrumCarrier = new THREE.Group();
  private readonly tailSpinGroup = new THREE.Group();
  private tailShellMesh!: THREE.Mesh;
  private readonly tailPbCaps: THREE.Group[] = [];
  private readonly tailPedestalMat: THREE.MeshStandardMaterial;
  private readonly tailRcGroup = new THREE.Group();
  private readonly wornTailMat: THREE.MeshStandardMaterial;
  private readonly headSpinGroup = new THREE.Group();
  private readonly headDrumCarrier = new THREE.Group();
  private readonly headPbCaps: THREE.Group[] = [];
  private readonly headPedestalMat: THREE.MeshStandardMaterial;
  private readonly beltMotorSlideGroup = new THREE.Group();
  private readonly travelMotorCarrier = new THREE.Group();
  private readonly mastCarrier = new THREE.Group();
  private readonly headDeflectorGroup = new THREE.Group();
  private readonly tailDeflectorGroup = new THREE.Group();
  private readonly skirtLeftCarrier = new THREE.Group();
  private readonly skirtReplaceCarrier = new THREE.Group();
  private carryStationCarrier: THREE.Group | null = null;
  private returnRollerCarrier: THREE.Group | null = null;
  private readonly rearWheelsetCarrier = new THREE.Group();
  private readonly railSegCarrier = new THREE.Group();
  private guidesTrcCarrier: THREE.Group | null = null;
  public readonly sop: HeadPulleyReplacementSOP;
  private lastSopEval: SopEvaluationOutput | null = null;
  private sopRestoreApplied = false;

  private readonly spinReturn: Array<{ mesh: THREE.Mesh; r: number }> = [];
  private readonly spinWheels: THREE.Group[] = [];
  private readonly carryRollers: CarryRollerRef[][] = [];
  private readonly returnRollers: THREE.Group[] = [];
  private readonly retCrustMeshes: THREE.Mesh[] = [];
  private readonly bottomCrustMeshes: THREE.Mesh[] = [];
  private readonly guideRollers: THREE.Mesh[] = [];
  private readonly wheelWearMarkers: THREE.Mesh[] = [];
  private readonly trcArms: TrcArmRef[] = [];

  private readonly beltCanvas: HTMLCanvasElement;
  private readonly beltCtx: CanvasRenderingContext2D;
  private readonly beltMap: THREE.CanvasTexture;
  private readonly headLagCanvas: HTMLCanvasElement;
  private readonly headLagCtx: CanvasRenderingContext2D;
  private readonly headLagMap: THREE.CanvasTexture;

  private readonly mats: ConveyorMaterials;
  private readonly pbr: ShuttlePBRTextures;
  private readonly dimensions: ShuttleDimensions;
  public dimensionsVisible = false;
  private lastDimsShown = false;
  private readonly brassMat: THREE.MeshStandardMaterial;
  private readonly sewNameplateMat: THREE.MeshStandardMaterial;
  private readonly trcBadgeMat: THREE.MeshStandardMaterial;
  private readonly baseFrameCol: THREE.Color;
  private readonly baseRailCol: THREE.Color;
  private readonly rustCol = new THREE.Color(0x8a421e);
  private readonly wetSandDryCol = new THREE.Color(0xffffff);
  private readonly wetSandDarkCol = new THREE.Color(0x9a8970);

  private readonly tailAdjMatL: THREE.MeshStandardMaterial;
  private readonly tailAdjMatR: THREE.MeshStandardMaterial;
  private readonly rcLedMat: THREE.MeshStandardMaterial;
  private readonly headShellGeo: THREE.CylinderGeometry;
  private readonly headShellBasePos: Float32Array;
  private readonly baseCarryPos: Float32Array;
  private readonly beltObj: {
    mesh: THREE.Mesh;
    geo: THREE.BufferGeometry;
    rings: Array<{ x: number; y: number; nx: number; ny: number; ang?: number; tf: number; zone: 'top' | 'tail' | 'bottom' | 'head' }>;
    totalPerim: number;
    uvRepeatV: number;
  };

  // Calm laminar fine-sand parabolic stream + fine silica & glass cullet DEM + wet carryback
  private readonly sandMesh: THREE.InstancedMesh;
  private readonly sandMat: THREE.MeshStandardMaterial;
  private readonly culletMesh: THREE.InstancedMesh;
  private readonly culletMat: THREE.MeshStandardMaterial;
  private streamNormTick = 0;
  private lastBeltTexKey = '';
  private sopBeltFreshShown = false;
  private readonly streamArea = new Float32Array(STREAM_BELT_NX);
  private readonly streamAreaNext = new Float32Array(STREAM_BELT_NX);
  private readonly streamHalfW = new Float32Array(STREAM_BELT_NX);
  private readonly streamCrownH = new Float32Array(STREAM_BELT_NX);
  private readonly streamGeo: THREE.BufferGeometry;
  private readonly streamPos: Float32Array;
  private readonly streamUv: Float32Array;
  private readonly streamMesh: THREE.Mesh;
  private readonly streamMat: THREE.MeshStandardMaterial;
  private readonly streamTex: THREE.CanvasTexture;
  private readonly layerFrac = new Float32Array(N_TOTAL);
  private lastBedLoadKg = 140;
  private prevActiveSand = 0;
  private prevActiveCullet = 0;
  private carrybackRollerFill = 0; // 0..1 sticky buildup on return rollers
  private carrybackFrameFill = 0;  // 0..1 dropped wet batch piles on bottom crossbeams
  private readonly px = new Float32Array(N_TOTAL);
  private readonly py = new Float32Array(N_TOTAL);
  private readonly pz = new Float32Array(N_TOTAL);
  private readonly vx = new Float32Array(N_TOTAL);
  private readonly vy = new Float32Array(N_TOTAL);
  private readonly vz = new Float32Array(N_TOTAL);
  private readonly rad = new Float32Array(N_TOTAL);
  private readonly scArr = new Float32Array(N_TOTAL);
  private readonly pStateArr = new Uint8Array(N_TOTAL);
  private readonly floorAge = new Float32Array(N_TOTAL);
  private readonly qx = new Float32Array(N_CULLET);
  private readonly qy = new Float32Array(N_CULLET);
  private readonly qz = new Float32Array(N_CULLET);
  private readonly qw = new Float32Array(N_CULLET);
  private readonly wx = new Float32Array(N_CULLET);
  private readonly wy = new Float32Array(N_CULLET);
  private readonly wz = new Float32Array(N_CULLET);

  // VFX
  private readonly smokeMesh: THREE.InstancedMesh;
  private readonly sparkMesh: THREE.InstancedMesh;
  private readonly smokeCol = new THREE.Color(0x22272e);
  private readonly steamCol = new THREE.Color(0xeef6ff);
  private readonly smokePool = Array.from({ length: NUM_SMOKE }, () => ({ x: 0, y: -10, z: 0, vx: 0, vy: 0, vz: 0, life: 1, max: 1, steam: false }));
  private readonly sparkPool = Array.from({ length: NUM_SPARKS }, () => ({ x: 0, y: -10, z: 0, vx: 0, vy: 0, vz: 0, life: 1, max: 0.4 }));
  private smokeCur = 0;
  private sparkCur = 0;
  private smokeActive = false;
  private sparkActive = false;

  private readonly dummy = new THREE.Object3D();
  private readonly tmpQ = new THREE.Quaternion();
  private readonly dqQ = new THREE.Quaternion();

  private lastTexT = 0;
  private lastBeltGeoT = -1;
  private lastBeltGeoKey = '';
  private demIdleSec = 0;
  private lastDemIdleKey = '';

  constructor() {
    PART_IDS.forEach((id) => {
      this.partState[id] = { temp: 30, wear: 0, corrosion: 0, lifeH: PARTS_SPEC[id].life };
      this.partMeshes[id] = [];
      this.thermalMats[id] = new THREE.MeshStandardMaterial({
        color: 0x040b38,
        emissive: 0x05148c,
        emissiveIntensity: 0.12,
        roughness: 0.72,
        metalness: 0.05
      });
      this.healthMats[id] = new THREE.MeshStandardMaterial({
        color: 0x064d18,
        emissive: 0x0a8529,
        emissiveIntensity: 0.06,
        roughness: 0.72,
        metalness: 0.05
      });
    });

    // Procedural Textures
    this.beltCanvas = document.createElement('canvas');
    this.beltCanvas.width = 512;
    this.beltCanvas.height = 512;
    this.beltCtx = this.beltCanvas.getContext('2d')!;
    this.beltMap = new THREE.CanvasTexture(this.beltCanvas);
    this.beltMap.wrapS = this.beltMap.wrapT = THREE.RepeatWrapping;
    this.beltMap.colorSpace = THREE.SRGBColorSpace;
    this.beltMap.anisotropy = 8;

    this.headLagCanvas = document.createElement('canvas');
    this.headLagCanvas.width = 512;
    this.headLagCanvas.height = 256;
    this.headLagCtx = this.headLagCanvas.getContext('2d')!;
    this.headLagMap = new THREE.CanvasTexture(this.headLagCanvas);
    this.headLagMap.wrapS = this.headLagMap.wrapT = THREE.RepeatWrapping;
    this.headLagMap.colorSpace = THREE.SRGBColorSpace;
    this.headLagMap.anisotropy = 8;

    this.mats = createConveyorMaterials(this.beltMap, this.headLagMap);
    this.pbr = createShuttlePBRTextures();

    // Bind procedural PBR maps (bump, roughness, brushed/cast albedo) tuned for crisp studio reflections
    this.mats.frame.bumpMap = this.pbr.powderCoatBump;
    this.mats.frame.bumpScale = 0.0022;
    this.mats.frame.roughnessMap = this.pbr.powderCoatRoughness;
    this.mats.frame.roughness = 0.34;
    this.mats.frame.metalness = 0.28;

    this.mats.chuteSteel.bumpMap = this.pbr.powderCoatBump;
    this.mats.chuteSteel.bumpScale = 0.0024;
    this.mats.chuteSteel.roughnessMap = this.pbr.powderCoatRoughness;
    this.mats.chuteSteel.roughness = 0.34;
    this.mats.chuteSteel.metalness = 0.56;

    this.mats.darkSteel.bumpMap = this.pbr.ar400Bump;
    this.mats.darkSteel.bumpScale = 0.003;
    this.mats.darkSteel.roughnessMap = this.pbr.ar400Roughness;
    this.mats.darkSteel.roughness = 0.34;
    this.mats.darkSteel.metalness = 0.72;

    this.mats.castIron.bumpMap = this.pbr.castIronBump;
    this.mats.castIron.bumpScale = 0.0065;
    this.mats.castIron.roughnessMap = this.pbr.castIronRoughness;
    this.mats.castIron.roughness = 0.4;
    this.mats.castIron.metalness = 0.78;

    this.mats.sewBlue.bumpMap = this.pbr.sewCastBump;
    this.mats.sewBlue.bumpScale = 0.0032;
    this.mats.sewBlue.roughnessMap = this.pbr.sewCastRoughness;
    this.mats.sewBlue.roughness = 0.28;
    this.mats.sewBlue.metalness = 0.56;

    this.mats.machined.map = this.pbr.machinedMap;
    this.mats.machined.bumpMap = this.pbr.machinedBump;
    this.mats.machined.bumpScale = 0.002;
    this.mats.machined.roughnessMap = this.pbr.machinedRoughness;
    this.mats.machined.roughness = 0.22;
    this.mats.machined.metalness = 0.92;

    this.mats.roller.map = this.pbr.rollerMap;
    this.mats.roller.bumpMap = this.pbr.machinedBump;
    this.mats.roller.bumpScale = 0.0016;
    this.mats.roller.roughnessMap = this.pbr.rollerRoughness;
    this.mats.roller.roughness = 0.24;
    this.mats.roller.metalness = 0.84;

    this.mats.tailPlain.map = this.pbr.tailPulleyMap;
    this.mats.tailPlain.bumpMap = this.pbr.machinedBump;
    this.mats.tailPlain.bumpScale = 0.0018;
    this.mats.tailPlain.roughnessMap = this.pbr.rollerRoughness;
    this.mats.tailPlain.roughness = 0.22;
    this.mats.tailPlain.metalness = 0.88;

    this.mats.headLag.bumpMap = this.pbr.diamondLagBump;
    this.mats.headLag.bumpScale = 0.0095;
    this.mats.headLag.roughnessMap = this.pbr.diamondLagRoughness;

    this.mats.rail.map = this.pbr.railMap;
    this.mats.rail.bumpMap = this.pbr.machinedBump;
    this.mats.rail.bumpScale = 0.0022;
    this.mats.rail.roughnessMap = this.pbr.railRoughness;
    this.mats.rail.roughness = 0.32;
    this.mats.rail.metalness = 0.78;

    this.mats.ar400Liner.map = this.pbr.ar400Map;
    this.mats.ar400Liner.bumpMap = this.pbr.ar400Bump;
    this.mats.ar400Liner.bumpScale = 0.004;
    this.mats.ar400Liner.roughnessMap = this.pbr.ar400Roughness;
    this.mats.ar400Liner.roughness = 0.38;
    this.mats.ar400Liner.metalness = 0.78;

    this.mats.skirtRubber.bumpMap = this.pbr.rubberBump;
    this.mats.skirtRubber.bumpScale = 0.0035;
    this.mats.skirtRubber.roughness = 0.78;

    this.mats.belt.bumpMap = this.pbr.beltBump;
    this.mats.belt.bumpScale = 0.0042;
    this.mats.belt.roughnessMap = this.pbr.beltRoughness;

    this.brassMat = new THREE.MeshStandardMaterial({
      color: 0xc88a4b,
      metalness: 0.9,
      roughness: 0.22,
      envMapIntensity: 1.6,
      bumpMap: this.pbr.machinedBump,
      bumpScale: 0.0012
    });
    this.sewNameplateMat = new THREE.MeshStandardMaterial({
      map: this.pbr.sewNameplateMap,
      metalness: 0.62,
      roughness: 0.34
    });
    this.trcBadgeMat = new THREE.MeshStandardMaterial({
      map: this.pbr.trcBadgeMap,
      metalness: 0.54,
      roughness: 0.38
    });

    this.headPedestalMat = this.mats.castIron.clone();
    this.tailPedestalMat = this.mats.castIron.clone();
    this.baseFrameCol = this.mats.frame.color.clone();
    this.baseRailCol = this.mats.rail.color.clone();

    // Fresh OEM diamond-lagging material for replacement trial pulley
    const freshLagCanvas = document.createElement('canvas');
    freshLagCanvas.width = 512;
    freshLagCanvas.height = 256;
    const fCtx = freshLagCanvas.getContext('2d')!;
    fCtx.fillStyle = '#1e2228';
    fCtx.fillRect(0, 0, 512, 256);
    fCtx.strokeStyle = '#0d1014';
    fCtx.lineWidth = 4;
    for (let x = -256; x < 512 + 256; x += 28) {
      fCtx.beginPath();
      fCtx.moveTo(x, 0);
      fCtx.lineTo(x + 256, 256);
      fCtx.stroke();
      fCtx.beginPath();
      fCtx.moveTo(x + 256, 0);
      fCtx.lineTo(x, 256);
      fCtx.stroke();
    }
    const freshLagMap = new THREE.CanvasTexture(freshLagCanvas);
    freshLagMap.wrapS = freshLagMap.wrapT = THREE.RepeatWrapping;
    freshLagMap.colorSpace = THREE.SRGBColorSpace;
    const freshLagMat = new THREE.MeshStandardMaterial({
      map: freshLagMap,
      bumpMap: this.pbr.diamondLagBump,
      bumpScale: 0.009,
      roughnessMap: this.pbr.diamondLagRoughness,
      roughness: 0.72,
      metalness: 0.08
    });

    // Dedicated worn diamond-lagging material (glazed silver-worn center groove) for the removed old drum on trolley
    const wornLagCanvas = document.createElement('canvas');
    wornLagCanvas.width = 256;
    wornLagCanvas.height = 128;
    const wCtx = wornLagCanvas.getContext('2d')!;
    wCtx.fillStyle = '#22272e';
    wCtx.fillRect(0, 0, 256, 128);
    wCtx.strokeStyle = '#101318';
    wCtx.lineWidth = 2;
    for (let x = -128; x < 384; x += 16) {
      wCtx.beginPath();
      wCtx.moveTo(x, 0);
      wCtx.lineTo(x + 128, 128);
      wCtx.stroke();
      wCtx.beginPath();
      wCtx.moveTo(x + 128, 0);
      wCtx.lineTo(x, 128);
      wCtx.stroke();
    }
    const wGrad = wCtx.createLinearGradient(0, 26, 0, 102);
    wGrad.addColorStop(0, 'rgba(100,116,139,0.55)');
    wGrad.addColorStop(0.5, 'rgba(203,213,225,0.88)');
    wGrad.addColorStop(1, 'rgba(100,116,139,0.55)');
    wCtx.fillStyle = wGrad;
    wCtx.fillRect(0, 28, 256, 72);
    const wornLagMap = new THREE.CanvasTexture(wornLagCanvas);
    wornLagMap.wrapS = wornLagMap.wrapT = THREE.RepeatWrapping;
    wornLagMap.colorSpace = THREE.SRGBColorSpace;
    const wornLagMat = new THREE.MeshStandardMaterial({
      map: wornLagMap,
      bumpMap: this.pbr.diamondLagBump,
      bumpScale: 0.004,
      roughness: 0.34,
      metalness: 0.56
    });

    // Dedicated cullet-scored & oxidized steel texture for pre-replacement Tail Pulley
    const wornTailCanvas = document.createElement('canvas');
    wornTailCanvas.width = 256;
    wornTailCanvas.height = 128;
    const wtCtx = wornTailCanvas.getContext('2d')!;
    wtCtx.fillStyle = '#94a3b8';
    wtCtx.fillRect(0, 0, 256, 128);
    for (let y = 12; y < 118; y += 9) {
      wtCtx.fillStyle = y % 18 === 0 ? 'rgba(120,62,28,0.42)' : 'rgba(51,65,85,0.48)';
      wtCtx.fillRect(0, y, 256, 3);
    }
    wtCtx.fillStyle = 'rgba(138,66,30,0.34)';
    wtCtx.fillRect(0, 34, 256, 60);
    const wornTailMap = new THREE.CanvasTexture(wornTailCanvas);
    wornTailMap.wrapS = wornTailMap.wrapT = THREE.RepeatWrapping;
    wornTailMap.colorSpace = THREE.SRGBColorSpace;
    this.wornTailMat = new THREE.MeshStandardMaterial({
      map: wornTailMap,
      roughness: 0.52,
      metalness: 0.64
    });

    this.sop = new HeadPulleyReplacementSOP(
      freshLagMat,
      wornLagMat,
      this.mats.machined,
      this.mats.castIron,
      DRUM_R,
      DRUM_W,
      this.mats.tailPlain,
      this.wornTailMat
    );
    this.root.add(this.sop.props.root);
    this.sop.onCompletedRestore = () => {
      if (this.sopRestoreApplied) return;
      this.sopRestoreApplied = true;
      const pId = this.sop.partId;
      this.partState[pId].wear = 0;
      this.partState[pId].corrosion = 0;
      this.partState[pId].temp = this.env.roomTemp;
      this.partState[pId].lifeH = PARTS_SPEC[pId].life;

      if (pId === 'tail_pulley') {
        this.setTailShellRealisticMat(this.mats.tailPlain);
        if (this.faults.active === 'tail_skew') this.setBreakdown('healthy');
      } else if (pId === 'head_pulley') {
        if (this.faults.active === 'head_wear') {
          this.setBreakdown('healthy');
        } else {
          this.updateHeadPulleyProfile(0, 'concave');
          this.updateHeadLaggingTexture(0, 'concave');
        }
      } else if (
        (pId === 'carry_idlers' && this.faults.active === 'jam') ||
        (pId === 'return_rollers' && this.faults.active === 'ret') ||
        (pId === 'wheels' && this.faults.active === 'wheel') ||
        (pId === 'rails' && this.faults.active === 'rail') ||
        (pId === 'guides_trc' && this.faults.active === 'guide') ||
        (pId === 'belt' && (this.faults.active === 'mis' || this.faults.active === 'hard_batch'))
      ) {
        this.setBreakdown('healthy');
      }
      this.env.isRunning = true;
      if (this.env.targetSpeed < 0.8) this.env.targetSpeed = 1.25;
    };

    this.updateHeadLaggingTexture(0, 'concave');
    this.updateBeltTexture(0, 80, 0.8);

    // Build 1480 mm Vignoles Rails
    this.buildRails();

    // Build Conveyor Frame, Wheels, Molded Batch Mound, Head/Tail Pulleys, Idlers, Return Rollers, Skirtboard, Motors, TRC
    this.root.add(this.conveyor);
    this.buildWheelsAndFrame();
    this.buildHardBatchMound();

    this.tailAdjMatL = new THREE.MeshStandardMaterial({ color: 0x06b6d4, emissive: 0x000000, roughness: 0.35 });
    this.tailAdjMatR = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0x000000, roughness: 0.35 });
    this.rcLedMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x052e16, roughness: 0.3 });

    const { headGeo, headBasePos } = this.buildHeadPulley();
    this.headShellGeo = headGeo;
    this.headShellBasePos = headBasePos;
    this.updateHeadPulleyProfile(0, 'concave');

    this.buildTailPulley();

    const { carryPos } = this.buildCarryIdlers();
    this.baseCarryPos = carryPos;

    this.buildReturnRollers();
    this.buildSkirtboard();
    this.beltObj = this.buildClosedLoopBelt();
    this.updateBeltGeometry(0);
    this.buildMotors();
    this.buildGuidesAndTrc();
    this.buildChute();

    // CAD Dimension overlay matching SP81515010 AS BUILT drawing (hidden by default)
    this.dimensions = new ShuttleDimensions();
    this.conveyor.add(this.dimensions.conveyorGroup);
    this.root.add(this.dimensions.worldGroup);
    this.dimensions.setVisible(false);

    // Smooth calm fine-sand parabolic stream (belt + seamless curved CEMA gravity waterfall off active discharge pulley)
    this.streamTex = createFineSandTexture();
    this.streamMat = new THREE.MeshStandardMaterial({
      map: this.streamTex,
      bumpMap: this.streamTex,
      bumpScale: 0.0055,
      color: 0xffffff,
      roughness: 0.96,
      metalness: 0.01,
      side: THREE.DoubleSide
    });
    const streamVerts = STREAM_TOTAL_NX * STREAM_NZ;
    this.streamPos = new Float32Array(streamVerts * 3);
    this.streamUv = new Float32Array(streamVerts * 2);
    const streamIdx: number[] = [];
    for (let k = 0; k < STREAM_TOTAL_NX - 1; k++) {
      for (let j = 0; j < STREAM_NZ - 1; j++) {
        const a = k * STREAM_NZ + j;
        const b = k * STREAM_NZ + (j + 1);
        const c = (k + 1) * STREAM_NZ + j;
        const d = (k + 1) * STREAM_NZ + (j + 1);
        streamIdx.push(a, b, c, c, b, d);
      }
    }
    this.streamGeo = new THREE.BufferGeometry();
    this.streamGeo.setAttribute('position', new THREE.BufferAttribute(this.streamPos, 3));
    this.streamGeo.setAttribute('uv', new THREE.BufferAttribute(this.streamUv, 2));
    this.streamGeo.setIndex(streamIdx);
    this.streamMesh = new THREE.Mesh(this.streamGeo, this.streamMat);
    this.streamMesh.castShadow = true;
    this.streamMesh.receiveShadow = true;
    this.conveyor.add(this.streamMesh);
    this.initStream();

    // Fine silica sand grains (~5-9 mm, low-poly 8-tri octahedra) + crisp crushed float-glass cullet shards
    this.sandMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.93,
      metalness: 0.01,
      flatShading: true
    });
    this.sandMesh = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.0046, 0), this.sandMat, N_SAND);
    this.sandMesh.castShadow = false;
    this.root.add(this.sandMesh);

    const culletGeo = createCulletShardGeometry();
    this.culletMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.14,
      metalness: 0.14,
      flatShading: true
    });
    this.culletMesh = new THREE.InstancedMesh(culletGeo, this.culletMat, N_CULLET);
    this.culletMesh.castShadow = false;
    this.root.add(this.culletMesh);

    const tmpCol = new THREE.Color();
    // Natural silica sand, limestone, & soda-ash grain variation
    const sandPal = [0xf2ead7, 0xe6d7b9, 0xd8c49e, 0xf7f1e3, 0xcbb690];
    // Float glass cullet tints (clear emerald green, seafoam aqua, pale soda-lime)
    const culPal = [0x34d399, 0x6ee7b7, 0x10b981, 0x5eead4, 0xa7f3d0];
    for (let i = 0; i < N_SAND; i++) {
      tmpCol.setHex(sandPal[i % sandPal.length]);
      this.sandMesh.setColorAt(i, tmpCol);
    }
    for (let i = 0; i < N_CULLET; i++) {
      tmpCol.setHex(culPal[i % culPal.length]);
      this.culletMesh.setColorAt(i, tmpCol);
    }
    this.sandMesh.instanceColor!.needsUpdate = true;
    this.culletMesh.instanceColor!.needsUpdate = true;
    this.initDEM();
    this.syncMaterialStreamVisuals();

    // Pooled Smoke & Sparks VFX (white vertex-tinted material allows dark friction smoke + white steam vapor)
    this.smokeMesh = new THREE.InstancedMesh(
      new THREE.IcosahedronGeometry(0.072, 1),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.46, depthWrite: false }),
      NUM_SMOKE
    );
    this.sparkMesh = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.012, 0.012, 0.036),
      new THREE.MeshBasicMaterial({ color: 0xffa024 }),
      NUM_SPARKS
    );
    this.dummy.position.set(0, -10, 0);
    this.dummy.scale.setScalar(0.001);
    this.dummy.updateMatrix();
    for (let i = 0; i < NUM_SMOKE; i++) {
      this.smokeMesh.setMatrixAt(i, this.dummy.matrix);
      this.smokeMesh.setColorAt(i, this.smokeCol);
    }
    for (let i = 0; i < NUM_SPARKS; i++) this.sparkMesh.setMatrixAt(i, this.dummy.matrix);
    this.smokeMesh.instanceMatrix.needsUpdate = true;
    if (this.smokeMesh.instanceColor) this.smokeMesh.instanceColor.needsUpdate = true;
    this.sparkMesh.instanceMatrix.needsUpdate = true;
    this.root.add(this.smokeMesh, this.sparkMesh);

    // Pre-allocated CAD dashed blueprint guide lines for Exploded View (zero per-frame allocations)
    this.explodeGuidePos = new Float32Array(MAX_EXPLODE_GUIDE_SEGS * 2 * 3);
    const guideGeo = new THREE.BufferGeometry();
    guideGeo.setAttribute('position', new THREE.BufferAttribute(this.explodeGuidePos, 3));
    guideGeo.setDrawRange(0, 0);
    this.explodeGuideMat = new THREE.LineDashedMaterial({
      color: 0x38bdf8,
      dashSize: 0.14,
      gapSize: 0.08,
      transparent: true,
      opacity: 0,
      depthWrite: false
    });
    this.explodeGuides = new THREE.LineSegments(guideGeo, this.explodeGuideMat);
    this.explodeGuides.visible = false;
    this.explodeGuides.frustumCulled = false;
    this.root.add(this.explodeGuides);
  }

  public setPaintTheme(theme: PaintTheme): void {
    this.paintTheme = theme;
    const { baseFrameHex } = applyConveyorPaintTheme(this.mats, theme);
    this.baseFrameCol.setHex(baseFrameHex);
    this.setSelectedPart(this.selectedPart);
  }

  private clearHighlightClones(): void {
    PART_IDS.forEach((id) => {
      this.partMeshes[id].forEach((mesh) => {
        const orig = mesh.userData.origMat as THREE.Material;
        mesh.material =
          this.renderMode === 'thermal'
            ? this.thermalMats[id]
            : this.renderMode === 'health'
              ? this.healthMats[id]
              : orig;
      });
    });
    while (this.highlightClones.length > 0) {
      this.highlightClones.pop()?.dispose();
    }
  }

  private setTailShellRealisticMat(mat: THREE.Material): void {
    if (!this.tailShellMesh) return;
    this.tailShellMesh.userData.origMat = mat;
    if (this.renderMode === 'realistic' || this.renderMode === 'xray') {
      this.tailShellMesh.material = mat;
    }
  }

  private syncMaterialStreamVisuals(): void {
    if (!this.streamMat || !this.sandMat || !this.culletMat) return;
    const moistFrac = Math.max(0, Math.min(1, this.env.moisture / 12));
    if (this.renderMode === 'thermal') {
      tempToFlir(this.env.matTemp, this.streamMat.emissive);
      this.streamMat.color.copy(this.streamMat.emissive).multiplyScalar(0.58);
      this.streamMat.emissiveIntensity = 0.12;
      this.streamMat.roughness = 0.72;
      this.streamMat.metalness = 0.05;

      tempToFlir(this.env.matTemp, this.sandMat.emissive);
      this.sandMat.color.copy(this.sandMat.emissive).multiplyScalar(0.58);
      this.sandMat.emissiveIntensity = 0.12;
      this.sandMat.roughness = 0.72;
      this.sandMat.metalness = 0.05;

      tempToFlir(this.env.matTemp, this.culletMat.emissive);
      this.culletMat.color.copy(this.culletMat.emissive).multiplyScalar(0.58);
      this.culletMat.emissiveIntensity = 0.12;
      this.culletMat.roughness = 0.72;
      this.culletMat.metalness = 0.05;
    } else {
      this.streamMat.color.copy(this.wetSandDryCol).lerp(this.wetSandDarkCol, moistFrac);
      this.streamMat.emissive.setHex(0x000000);
      this.streamMat.emissiveIntensity = 0;
      this.streamMat.roughness = 0.96 - moistFrac * 0.44;
      this.streamMat.metalness = 0.01;

      this.sandMat.color.copy(this.wetSandDryCol).lerp(this.wetSandDarkCol, moistFrac);
      this.sandMat.emissive.setHex(0x000000);
      this.sandMat.emissiveIntensity = 0;
      this.sandMat.roughness = 0.93 - moistFrac * 0.45;
      this.sandMat.metalness = 0.01;

      this.culletMat.color.setHex(0xffffff);
      this.culletMat.emissive.setHex(0x000000);
      this.culletMat.emissiveIntensity = 0;
      this.culletMat.roughness = 0.14;
      this.culletMat.metalness = 0.14;
    }
  }

  public setSelectedPart(id: PartId | null): void {
    this.selectedPart = id;
    this.clearHighlightClones();
    // Never clone/freeze thermal or health materials (or overlay pink emissive tint in diagnostic modes)
    if (!id || this.renderMode !== 'realistic' || this.sop.active) return;
    const seen = new Map<THREE.Material, THREE.Material>();
    for (const mesh of this.partMeshes[id]) {
      const cur = mesh.material as THREE.Material;
      if (!cur) continue;
      let cloned = seen.get(cur);
      if (!cloned) {
        cloned = cur.clone();
        if ('emissive' in cloned) {
          (cloned as THREE.MeshStandardMaterial).emissive.setHex(0xff4655);
          (cloned as THREE.MeshStandardMaterial).emissiveIntensity = 0.25;
        }
        seen.set(cur, cloned);
        this.highlightClones.push(cloned);
      }
      mesh.material = cloned;
    }
  }

  public setIsolatedPart(id: PartId | null): void {
    this.isolatedPart = id;
    PART_IDS.forEach((pid) => {
      const visible = id === null || pid === id;
      for (const mesh of this.partMeshes[pid]) {
        mesh.visible = visible;
      }
    });
  }

  public setRenderMode(mode: RenderMode): void {
    this.renderMode = mode;
    const xr = mode === 'xray';
    [this.mats.belt, this.mats.chuteSteel, this.mats.ar400Liner, this.mats.frame, this.mats.skirtRubber].forEach((mt) => {
      mt.transparent = xr;
      mt.opacity = xr ? 0.28 : 1;
      mt.depthWrite = !xr;
      mt.needsUpdate = true;
    });
    this.streamMat.transparent = xr;
    this.streamMat.opacity = xr ? 0.35 : 1;
    this.streamMat.depthWrite = !xr;
    this.streamMat.needsUpdate = true;
    this.syncMaterialStreamVisuals();
    this.setSelectedPart(this.selectedPart);
  }

  public setBreakdown(id: FaultId): void {
    this.faults.active = id;
    this.faults.plcTripped = false;
    this.faults.tripReason = '';
    if (id === 'head_wear') {
      this.updateHeadPulleyProfile(this.faults.head_wear.sev, this.faults.head_wear.profile);
      this.updateHeadLaggingTexture(this.faults.head_wear.sev, this.faults.head_wear.profile);
    } else {
      this.updateHeadPulleyProfile(0, 'concave');
      this.updateHeadLaggingTexture(0, 'concave');
    }
    if ((id === 'wheel' || id === 'rail') && !this.env.isShuttling) {
      this.env.isShuttling = true;
    }
  }

  public getShuttleOffsetX(): number {
    return this.conveyor.position.x;
  }

  public startPartReplacementSOP(partId: PartId, mode: SopPlaybackMode = 'auto'): boolean {
    this.sopRestoreApplied = false;
    this.sopBeltFreshShown = false;
    this.explodeRatio = 0;
    this.setIsolatedPart(null);
    if (this.renderMode === 'xray') this.setRenderMode('realistic');
    this.env.isShuttling = false;
    this.env.shuttleVel = 0;
    this.conveyor.position.x = 0;
    this.conveyor.position.z = 0;
    this.conveyor.rotation.y = 0;
    if (partId === 'head_pulley') {
      const preWear = Math.max(72, this.faults.active === 'head_wear' ? this.faults.head_wear.sev : 72);
      this.updateHeadPulleyProfile(preWear, 'concave');
      this.updateHeadLaggingTexture(preWear, 'concave');
      this.setTailShellRealisticMat(this.mats.tailPlain);
    } else if (partId === 'tail_pulley') {
      this.setTailShellRealisticMat(this.wornTailMat);
      this.updateHeadPulleyProfile(0, 'concave');
      this.updateHeadLaggingTexture(0, 'concave');
    } else if (partId === 'belt') {
      this.setTailShellRealisticMat(this.mats.tailPlain);
      this.updateHeadPulleyProfile(0, 'concave');
      this.updateHeadLaggingTexture(0, 'concave');
      this.updateBeltTexture(82, 55, this.env.moisture, 0.34, 3.6);
    } else {
      this.setTailShellRealisticMat(this.mats.tailPlain);
      this.updateHeadPulleyProfile(0, 'concave');
      this.updateHeadLaggingTexture(0, 'concave');
    }
    this.sop.start(partId, mode);
    this.clearHighlightClones();
    return true;
  }

  public stopReplacementSOP(): void {
    this.sop.stop();
    this.lastSopEval = null;
    this.sopBeltFreshShown = false;
    this.lastBeltTexKey = '';
    this.conveyor.position.x = 0;
    this.conveyor.position.y = 0;
    this.conveyor.position.z = 0;
    this.conveyor.rotation.y = 0;
    this.conveyor.rotation.z = 0;
    this.resetExplodeVisuals();
    this.beltObj.mesh.visible = true;
    this.streamMesh.visible = true;
    this.sandMesh.visible = true;
    this.culletMesh.visible = true;
    this.headDrumCarrier.position.set(0, 0, 0);
    this.headDrumCarrier.visible = true;
    this.tailDrumCarrier.position.set(0, 0, 0);
    this.tailDrumCarrier.visible = true;
    this.beltMotorSlideGroup.position.set(0, 0, 0);
    this.beltMotorSlideGroup.visible = true;
    this.travelMotorCarrier.position.set(0, 0, 0);
    this.travelMotorCarrier.visible = true;
    this.mastCarrier.position.set(0, 0, 0);
    this.mastCarrier.rotation.set(0, 0, 0);
    this.mastCarrier.visible = true;
    this.headDeflectorGroup.visible = true;
    this.tailDeflectorGroup.visible = true;
    this.headDeflectorGroup.position.set(0, 0, 0);
    this.tailDeflectorGroup.position.set(0, 0, 0);
    this.skirtLeftCarrier.position.set(0, SKIRT_Y_TOP, -SKIRT_Z_TOP);
    this.skirtLeftCarrier.visible = true;
    this.skirtReplaceCarrier.position.set(0, SKIRT_Y_TOP, SKIRT_Z_TOP);
    this.skirtReplaceCarrier.visible = true;
    if (this.carryStationCarrier) {
      this.carryStationCarrier.position.set(-0.6, 0, 0);
      this.carryStationCarrier.visible = true;
    }
    if (this.returnRollerCarrier) {
      this.returnRollerCarrier.position.set(0, 0, 0);
      this.returnRollerCarrier.visible = true;
    }
    this.rearWheelsetCarrier.position.set(0, 0, 0);
    this.rearWheelsetCarrier.visible = true;
    this.railSegCarrier.position.set(0, 0, 0);
    this.railSegCarrier.visible = true;
    if (this.guidesTrcCarrier) {
      this.guidesTrcCarrier.position.set(TRC_X, Y_FRAME_TOP, STR_Z);
      this.guidesTrcCarrier.visible = true;
    }
    this.headPedestalMat.emissive.setHex(0x000000);
    this.tailPedestalMat.emissive.setHex(0x000000);
    this.headPbCaps.forEach((cap) => {
      cap.position.set(0, 0, 0);
      cap.rotation.set(0, 0, 0);
    });
    this.tailPbCaps.forEach((cap) => {
      cap.position.set(0, 0, 0);
      cap.rotation.set(0, 0, 0);
    });
    this.tailRcGroup.position.set(0, 0, 0);
    this.tailRcGroup.rotation.set(0, 0, 0);
    this.tailAdjL.position.set(X_TAIL, Y_DRUM, -PB_Z);
    this.tailAdjR.position.set(X_TAIL, Y_DRUM, PB_Z);
    this.tailDrumPivot.position.set(X_TAIL, Y_DRUM, 0);
    this.setTailShellRealisticMat(this.mats.tailPlain);
    if (this.faults.active === 'head_wear') {
      this.updateHeadPulleyProfile(this.faults.head_wear.sev, this.faults.head_wear.profile);
      this.updateHeadLaggingTexture(this.faults.head_wear.sev, this.faults.head_wear.profile);
    } else {
      this.updateHeadPulleyProfile(0, 'concave');
      this.updateHeadLaggingTexture(0, 'concave');
    }
    this.setSelectedPart(this.selectedPart);
    this.updateBeltTexture(this.partState.belt.wear, this.partState.belt.temp, this.env.moisture);
    this.updateBeltGeometry(0, true);
  }

  public resetWear(): void {
    this.env.simHours = 0;
    this.faults.hard_batch.gougeMM = 0;
    this.faults.head_wear.temp = this.env.roomTemp;
    this.faults.jam.temp = this.env.roomTemp;
    this.carrybackRollerFill = 0;
    this.carrybackFrameFill = 0;
    this.retCrustMeshes.forEach((m) => {
      m.visible = false;
      m.scale.set(1, 1, 1);
    });
    this.bottomCrustMeshes.forEach((m) => {
      m.visible = false;
      m.scale.set(0.01, 0.01, 0.01);
    });
    PART_IDS.forEach((id) => {
      this.partState[id].wear = 0;
      this.partState[id].corrosion = 0;
      this.partState[id].temp = this.env.roomTemp;
      this.partState[id].lifeH = PARTS_SPEC[id].life;
      tempToFlir(this.env.roomTemp, this.thermalMats[id].emissive);
      this.thermalMats[id].color.copy(this.thermalMats[id].emissive).multiplyScalar(0.58);
      healthToColor(100, this.healthMats[id].emissive);
      this.healthMats[id].color.copy(this.healthMats[id].emissive).multiplyScalar(0.58);
    });
    this.mats.frame.color.copy(this.baseFrameCol);
    this.mats.rail.color.copy(this.baseRailCol);
    this.lastBeltTexKey = '';
    this.updateBeltTexture(0, this.env.roomTemp, this.env.moisture);
  }

  public setDimensionsVisible(visible: boolean): void {
    this.dimensionsVisible = visible;
    this.syncDimensionsVisibility();
  }

  public setDimensionGroup(group: DimensionGroup): void {
    this.dimensions.setGroup(group);
  }

  public getDimensionGroup(): DimensionGroup {
    return this.dimensions.getGroup();
  }

  public setDimensionLevel(level: DimensionLevel): void {
    this.dimensions.setLevel(level);
  }

  public getDimensionLevel(): DimensionLevel {
    return this.dimensions.getLevel();
  }

  public isDimensionsCurrentlyShown(): boolean {
    return this.lastDimsShown;
  }

  private syncDimensionsVisibility(): void {
    const show = this.dimensionsVisible && !this.sop.active && this.explodeRatio <= 0.05;
    if (show !== this.lastDimsShown) {
      this.lastDimsShown = show;
      this.dimensions.setVisible(show);
    }
  }

  public getFaultCameraPose(): { pos: [number, number, number]; tgt: [number, number, number] } {
    const cx = this.conveyor.position.x;
    let pos: [number, number, number] = [-5.6, 3.1, 5.8];
    let tgt: [number, number, number] = [0, 0.78, 0];
    const f = this.faults.active;
    if (f === 'jam') {
      const jr = this.carryRollers[this.faults.jam.st][this.faults.jam.rol];
      tgt = [cx + jr.localPos.x, jr.localPos.y + 0.05, jr.localPos.z];
      pos = [cx + jr.localPos.x + 0.72, jr.localPos.y + 0.42, jr.localPos.z + 1.05];
    } else if (f === 'hard_batch') {
      const bx = cx + (this.faults.hard_batch.bogie === 'front' ? -WHEELBASE / 2 : WHEELBASE / 2);
      const bz = this.faults.hard_batch.zMM * 0.001;
      tgt = [bx, 0.43, bz];
      pos = [bx + 0.95, 0.46, bz + 1.45];
    } else if (f === 'tail_skew') {
      tgt = [cx + X_TAIL, Y_DRUM + 0.08, 0];
      pos = [cx + X_TAIL + 1.45, 1.35, 1.25];
    } else if (f === 'head_wear') {
      tgt = [cx + X_HEAD, Y_DRUM + 0.04, 0];
      pos = [cx + X_HEAD - 1.35, 1.15, 1.25];
    } else if (f === 'ret') {
      tgt = [cx - 0.8, 0.43, 0];
      pos = [cx - 0.8, 0.38, 2.35];
    } else if (f === 'wheel') {
      const isF = this.faults.wheel.idx < 2;
      const isL = this.faults.wheel.idx % 2 === 0;
      const wx = cx + (isF ? -2.0 : 2.0);
      const wz = isL ? -RAIL_GAUGE / 2 : RAIL_GAUGE / 2;
      tgt = [wx, 0.22, wz];
      pos = [wx - 1.0, 0.52, wz + (isL ? -1.25 : 1.25)];
    } else if (f === 'rail') {
      const isL = this.faults.rail.side !== 'right';
      const wx = cx - 2.0;
      const wz = isL ? -RAIL_GAUGE / 2 : RAIL_GAUGE / 2;
      // Frame the INNER gauge face of the Vignoles rail & double-flanged wheel clearance
      tgt = [wx + 0.45, 0.14, wz + (isL ? 0.025 : -0.025)];
      pos = [wx - 1.55, 0.44, wz + (isL ? 0.52 : -0.52)];
    } else if (f === 'mis' || f === 'guide') {
      tgt = [cx + TRC_X, 0.98, 0.5];
      pos = [cx + TRC_X + 0.95, 1.18, 1.45];
    } else if (f === 'skirt_ride') {
      const dir = this.faults.skirt_ride.dir;
      tgt = [cx - 0.15, 1.06, dir * 0.26];
      pos = [cx - 1.55, 1.58, -dir * 1.18];
    }
    return { pos, tgt };
  }

  public getPickableMeshes(): THREE.Mesh[] {
    if (this.isolatedPart === null) return this.inspectableMeshes;
    return this.partMeshes[this.isolatedPart];
  }

  public getPinWorldPosition(partId: PartId, out: THREE.Vector3): THREE.Vector3 {
    const a = PARTS_SPEC[partId].anchor;
    const isStaticRailOrChute = partId === 'rails' || partId === 'skirtboard';
    const e = this.sop.active ? 0 : Math.max(0, Math.min(1, this.explodeRatio));
    const ex = PARTS_SPEC[partId].explodeOffset;
    out.set(
      a[0] + (isStaticRailOrChute ? 0 : this.conveyor.position.x) + ex[0] * e,
      a[1] + ex[1] * e,
      a[2] + (isStaticRailOrChute ? 0 : this.conveyor.position.z) + ex[2] * e
    );
    return out;
  }

  private resetExplodeVisuals(): void {
    this.railLeftExplodeGrp.position.set(0, 0, 0);
    this.railRightExplodeGrp.position.set(0, 0, 0);
    this.wheelsGroup.position.set(0, 0, 0);
    this.returnGroup.position.set(0, 0, 0);
    this.carryGroup.position.set(0, 0, 0);
    this.beltObj.mesh.position.set(0, 0, 0);
    this.chuteGroup.position.set(0, 0, 0);
    this.skirtboardGroup.position.set(0, 0, 0);
    this.skirtFrameLeft.position.set(0, 0, 0);
    this.skirtFrameRight.position.set(0, 0, 0);
    this.guidesLeftGrp.position.set(0, 0, 0);
    this.guidesRightGrp.position.set(0, 0, 0);
    this.rswGrp.position.set(0, 0, 0);
    this.headDeflectorGroup.position.set(0, 0, 0);
    this.tailDeflectorGroup.position.set(0, 0, 0);
    this.explodeGuides.visible = false;
    this.explodeGuideMat.opacity = 0;
    this.lastGuideE = -1;
  }

  private applyExplodeTransforms(e: number): void {
    if (e <= 0.0005) {
      this.resetExplodeVisuals();
      this.headDrumCarrier.position.set(0, 0, 0);
      this.tailDrumCarrier.position.set(0, 0, 0);
      this.beltMotorSlideGroup.position.set(0, 0, 0);
      this.travelMotorCarrier.position.set(0, 0, 0);
      this.mastCarrier.position.set(0, 0, 0);
      this.skirtLeftCarrier.position.set(0, SKIRT_Y_TOP, -SKIRT_Z_TOP);
      this.skirtReplaceCarrier.position.set(0, SKIRT_Y_TOP, SKIRT_Z_TOP);
      this.tailRcGroup.position.set(0, 0, 0);
      for (const cap of this.headPbCaps) cap.position.set(0, 0, 0);
      for (const cap of this.tailPbCaps) cap.position.set(0, 0, 0);
      this.streamMesh.visible = true;
      this.sandMesh.visible = true;
      this.culletMesh.visible = true;
      return;
    }

    // Rails spread symmetrically on floor plane (y = 0)
    this.railLeftExplodeGrp.position.set(0, 0, -EXPLODE.railsZ * e);
    this.railRightExplodeGrp.position.set(0, 0, EXPLODE.railsZ * e);

    // Lower mechanical layers (relative to lifted conveyor chassis)
    this.wheelsGroup.position.set(0, EXPLODE.wheelsY * e, 0);
    this.returnGroup.position.set(0, EXPLODE.returnY * e, 0);
    this.travelMotorCarrier.position.set(0, EXPLODE.wheelsY * e, EXPLODE.travelMotorZ * e);

    // Upper layers: carrying idlers -> closed-loop belt -> overhead feed hopper
    this.carryGroup.position.set(0, EXPLODE.carryY * e, 0);
    this.beltObj.mesh.position.set(0, EXPLODE.beltY * e, 0);
    this.chuteGroup.position.set(0, EXPLODE.chuteY * e, 0);

    // Skirtboard butterfly split: inner plates + wear liners flank belt, outer posts flank wider
    this.skirtboardGroup.position.set(0, 0, 0);
    this.skirtFrameLeft.position.set(0, EXPLODE.skirtFrameY * e, -EXPLODE.skirtFrameZ * e);
    this.skirtFrameRight.position.set(0, EXPLODE.skirtFrameY * e, EXPLODE.skirtFrameZ * e);
    this.skirtLeftCarrier.position.set(0, SKIRT_Y_TOP + EXPLODE.skirtPlateY * e, -(SKIRT_Z_TOP + EXPLODE.skirtPlateZ * e));
    this.skirtReplaceCarrier.position.set(0, SKIRT_Y_TOP + EXPLODE.skirtPlateY * e, SKIRT_Z_TOP + EXPLODE.skirtPlateZ * e);

    // Axial head & tail disassembly + split bearing caps + RC sensor + end deflectors
    this.headDrumCarrier.position.set(EXPLODE.headX * e, 0, 0);
    this.tailDrumCarrier.position.set(EXPLODE.tailX * e, 0, 0);
    this.beltMotorSlideGroup.position.set(EXPLODE.headX * e, 0, EXPLODE.beltMotorZ * e);
    this.headDeflectorGroup.position.set(-EXPLODE.deflectorX * e, 0, 0);
    this.tailDeflectorGroup.position.set(EXPLODE.deflectorX * e, 0, 0);
    for (const cap of this.headPbCaps) cap.position.set(0, EXPLODE.pbCapY * e, 0);
    for (const cap of this.tailPbCaps) cap.position.set(0, EXPLODE.pbCapY * e, 0);
    this.tailRcGroup.position.set(0, EXPLODE.rcY * e, EXPLODE.rcZ * e);

    // Cable festoon mast & lateral tracking / pull-cord protection
    this.mastCarrier.position.set(0, EXPLODE.mastY * e, EXPLODE.mastZ * e);
    this.guidesLeftGrp.position.set(0, EXPLODE.guidesY * e, -EXPLODE.guidesZ * e);
    this.guidesRightGrp.position.set(0, EXPLODE.guidesY * e, EXPLODE.guidesZ * e);
    this.rswGrp.position.set(0, 0, EXPLODE.rswZ * e);

    // Gracefully hide flowing bulk stream / grains so particles don't hover mid-air during CAD explode
    const showBulk = e <= 0.06;
    this.streamMesh.visible = showBulk;
    this.sandMesh.visible = showBulk;
    this.culletMesh.visible = showBulk;

    this.updateExplodeGuides(e);
  }

  private updateExplodeGuides(e: number): void {
    if (e <= 0.01) {
      this.explodeGuides.visible = false;
      this.explodeGuideMat.opacity = 0;
      return;
    }
    this.explodeGuides.visible = true;
    this.explodeGuideMat.opacity = Math.min(0.88, smoothstep(0.01, 0.28, e) * 0.9);
    const cx = this.conveyor.position.x;
    if (Math.abs(e - this.lastGuideE) <= 0.0005 && Math.abs(cx - this.lastGuideCx) <= 0.0005) {
      return;
    }
    this.lastGuideE = e;
    this.lastGuideCx = cx;

    const arr = this.explodeGuidePos;
    let ptr = 0;
    const addSeg = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) => {
      if (ptr + 6 > arr.length) return;
      arr[ptr++] = x0;
      arr[ptr++] = y0;
      arr[ptr++] = z0;
      arr[ptr++] = x1;
      arr[ptr++] = y1;
      arr[ptr++] = z1;
    };

    const cy = EXPLODE.conveyorY * e;
    const frameTopY = Y_FRAME_TOP + cy;
    const drumY = Y_DRUM + cy;
    const wheelY = WHEEL_Y + cy + EXPLODE.wheelsY * e;

    // 1. Feed hopper throat down to lifted belt
    const beltRefY = Y_BELT_TOP + cy + EXPLODE.beltY * e;
    const chuteBotY = 1.24 + EXPLODE.chuteY * e;
    addSeg(cx - 0.29, beltRefY, -0.23, -0.29, chuteBotY, -0.23);
    addSeg(cx + 0.29, beltRefY, -0.23, 0.29, chuteBotY, -0.23);
    addSeg(cx - 0.29, beltRefY, 0.23, -0.29, chuteBotY, 0.23);
    addSeg(cx + 0.29, beltRefY, 0.23, 0.29, chuteBotY, 0.23);

    // 2. Closed-loop belt down to carry idlers
    const idlerTopY = Y_BASE + cy + EXPLODE.carryY * e;
    const beltBotY = Y_RET_UNDER + cy + EXPLODE.beltY * e;
    [-2.4, 2.4].forEach((lx) => {
      [-0.36, 0.36].forEach((lz) => {
        addSeg(cx + lx, idlerTopY, lz, cx + lx, beltBotY, lz);
      });
    });

    // 3. Carrying idler stations (#1 & #9) down to frame C-channel top
    const idlerBotY = Y_FRAME_TOP + cy + EXPLODE.carryY * e;
    [-2.4, 2.4].forEach((lx) => {
      [-STR_Z, STR_Z].forEach((lz) => {
        addSeg(cx + lx, frameTopY, lz, cx + lx, idlerBotY, lz);
      });
    });

    // 4. Skirtboard posts (L & R) & sloped wear plates (L & R)
    [-1, 1].forEach((s) => {
      const postZ = s * (STR_Z + EXPLODE.skirtFrameZ * e);
      const postY = frameTopY + EXPLODE.skirtFrameY * e;
      [-2.1, 2.1].forEach((lx) => {
        addSeg(cx + lx, frameTopY, s * STR_Z, cx + lx, postY, postZ);
      });
      const plateZ = s * (SKIRT_Z_TOP + EXPLODE.skirtPlateZ * e);
      const plateY = SKIRT_Y_TOP + cy + EXPLODE.skirtPlateY * e;
      [-2.1, 2.1].forEach((lx) => {
        addSeg(cx + lx, postY + 0.49, postZ, cx + lx, plateY, plateZ);
      });
    });

    // 5. Head pulley (-X), split caps (+Y), SEW belt motor (-Z), head deflector (-X)
    const headX = cx + X_HEAD + EXPLODE.headX * e;
    [-PB_Z, PB_Z].forEach((pz) => {
      addSeg(cx + X_HEAD, drumY, pz, headX, drumY, pz);
      addSeg(cx + X_HEAD, drumY + 0.04, pz, cx + X_HEAD, drumY + EXPLODE.pbCapY * e, pz);
    });
    addSeg(headX, drumY, -0.58, headX, drumY, -0.76 + EXPLODE.beltMotorZ * e);
    [-0.4, 0.4].forEach((dz) => {
      addSeg(cx - 3.35, 0.3325 + cy, dz, cx - 3.35 - EXPLODE.deflectorX * e, 0.3325 + cy, dz);
    });

    // 6. Tail pulley (+X), take-up blocks (+X, ±Z), split caps (+Y), RC sensor, tail deflector (+X)
    const tailX = cx + X_TAIL + EXPLODE.tailX * e;
    [-1, 1].forEach((s) => {
      const adjZ = s * (PB_Z + EXPLODE.tailAdjZ * e);
      addSeg(cx + X_TAIL, drumY, s * PB_Z, tailX, drumY, s * PB_Z);
      addSeg(tailX, drumY, s * PB_Z, tailX, drumY, adjZ);
      addSeg(tailX, drumY + 0.04, adjZ, tailX, drumY + EXPLODE.pbCapY * e, adjZ);
    });
    addSeg(tailX, drumY + EXPLODE.pbCapY * e + 0.06, PB_Z + EXPLODE.tailAdjZ * e, tailX, drumY + EXPLODE.rcY * e + 0.05, PB_Z + EXPLODE.tailAdjZ * e + EXPLODE.rcZ * e);
    [-0.4, 0.4].forEach((dz) => {
      addSeg(cx + 3.35, 0.3325 + cy, dz, cx + 3.35 + EXPLODE.deflectorX * e, 0.3325 + cy, dz);
    });

    // 7. Cable festoon mast (-Z clamps -> mast)
    [0.56, 0.66].forEach((clampY) => {
      addSeg(cx - 1.72, clampY + cy, -(FRAME_W / 2 + 0.016), cx - 1.72, clampY + cy + EXPLODE.mastY * e, -(FRAME_W / 2 + 0.038) + EXPLODE.mastZ * e);
    });

    // 8. Edge guides / TRC switches (±Z) & Pull-cord RSW (+Z)
    [-1, 1].forEach((s) => {
      addSeg(cx + TRC_X, frameTopY, s * STR_Z, cx + TRC_X, frameTopY + EXPLODE.guidesY * e, s * (STR_Z + EXPLODE.guidesZ * e));
      addSeg(cx + 2.48, frameTopY, s * STR_Z, cx + 2.48, frameTopY + EXPLODE.guidesY * e, s * (STR_Z + EXPLODE.guidesZ * e));
    });
    addSeg(cx - 0.22, frameTopY, FRAME_W / 2, cx - 0.22, frameTopY, FRAME_W / 2 + 0.1 + EXPLODE.rswZ * e);

    // 9. Return rollers (-Y from C-channel bottom flange)
    const strBotY = Y_FRAME_TOP - 0.16 + cy;
    [
      [TENS_X, Y_RET_1],
      [RET_MID_X, Y_RET_2],
      [RET_TAIL_X, Y_RET_3]
    ].forEach(([rx, ry]) => {
      addSeg(cx + rx, strBotY, -STR_Z, cx + rx, ry + cy + EXPLODE.returnY * e, -STR_Z);
      addSeg(cx + rx, strBotY, STR_Z, cx + rx, ry + cy + EXPLODE.returnY * e, STR_Z);
    });

    // 10. Wheelsets (-Y from pedestals -> axles -> rails) + SEW Travel Motor coaxial (-Z)
    const railZOut = RAIL_GAUGE / 2 + EXPLODE.railsZ * e;
    [-WHEELBASE / 2, WHEELBASE / 2].forEach((wx) => {
      [-PEDESTAL_GAUGE / 2, PEDESTAL_GAUGE / 2].forEach((pz) => {
        addSeg(cx + wx, 0.294 + cy, pz, cx + wx, wheelY, pz);
      });
      [-RAIL_GAUGE / 2, RAIL_GAUGE / 2].forEach((rz) => {
        addSeg(cx + wx, wheelY - WHEEL_R, rz, cx + wx, RAIL_H, Math.sign(rz) * railZOut);
      });
    });
    addSeg(cx - WHEELBASE / 2, wheelY, -RAIL_GAUGE / 2, cx - WHEELBASE / 2, wheelY, -0.92 + EXPLODE.travelMotorZ * e);

    // 11. Vignoles rail floor spread indicators
    [-4.5, 4.5].forEach((rx) => {
      addSeg(rx, 0.015, -RAIL_GAUGE / 2, rx, 0.015, -railZOut);
      addSeg(rx, 0.015, RAIL_GAUGE / 2, rx, 0.015, railZOut);
    });

    const geo = this.explodeGuides.geometry;
    geo.attributes.position.needsUpdate = true;
    geo.setDrawRange(0, ptr / 3);
    this.explodeGuides.computeLineDistances();
  }

  private tagPart(obj: THREE.Object3D, id: PartId): void {
    obj.traverse((c) => {
      if ((c as THREE.Mesh).isMesh) {
        const mesh = c as THREE.Mesh;
        mesh.userData.partId = id;
        mesh.userData.origMat = mesh.material;
        this.partMeshes[id].push(mesh);
        this.inspectableMeshes.push(mesh);
        if (id === 'skirtboard' || id === 'frame' || id === 'belt') {
          this.occluderMeshes.push(mesh);
        }
      }
    });
  }

  // ===========================================================================
  // PROCEDURAL TEXTURES & MESH DEFORMATION
  // ===========================================================================
  public updateHeadLaggingTexture(wearPct: number, profile: 'concave' | 'asym'): void {
    const w = 512;
    const h = 256;
    const ctx = this.headLagCtx;
    ctx.fillStyle = '#1d2127';
    ctx.fillRect(0, 0, w, h);
    // Subtle diamond-pad bevel highlight before cutting deep dark V-grooves
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 6.5;
    for (let x = -h; x < w + h; x += 28) {
      ctx.beginPath();
      ctx.moveTo(x - 1, 0);
      ctx.lineTo(x + h - 1, h);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + h - 1, 0);
      ctx.lineTo(x - 1, h);
      ctx.stroke();
    }
    ctx.strokeStyle = '#090b0f';
    ctx.lineWidth = 4;
    for (let x = -h; x < w + h; x += 28) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + h, h);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + h, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    if (wearPct > 0.05) {
      const wN = Math.min(1, wearPct / 100);
      const yStart = profile === 'asym' ? h * 0.08 : h * (0.5 - 0.36 * wN);
      const ySpan = profile === 'asym' ? h * (0.45 * wN + 0.12) : h * (0.72 * wN);
      ctx.fillStyle = `rgba(48,54,62,${0.85 * wN})`;
      ctx.fillRect(0, yStart - 10, w, ySpan + 20);
      if (wN > 0.3) {
        const mAlpha = Math.min(1, (wN - 0.3) / 0.55);
        const grad = ctx.createLinearGradient(0, yStart, 0, yStart + ySpan);
        grad.addColorStop(0, `rgba(148,163,184,${mAlpha * 0.7})`);
        grad.addColorStop(0.5, `rgba(226,232,240,${mAlpha * 0.95})`);
        grad.addColorStop(1, `rgba(148,163,184,${mAlpha * 0.7})`);
        ctx.fillStyle = grad;
        ctx.fillRect(0, yStart + 6, w, Math.max(8, ySpan - 12));
        ctx.strokeStyle = `rgba(71,85,105,${mAlpha * 0.65})`;
        ctx.lineWidth = 1.5;
        for (let y = yStart + 10; y < yStart + ySpan - 8; y += 6) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(w, y);
          ctx.stroke();
        }
      }
    }
    this.headLagMap.needsUpdate = true;
    this.mats.headLag.metalness = 0.25 + (wearPct / 100) * 0.58;
    this.mats.headLag.roughness = Math.max(0.18, 0.68 - (wearPct / 100) * 0.45);
  }

  public updateHeadPulleyProfile(wearPct: number, profile: 'concave' | 'asym'): void {
    const pos = this.headShellGeo.attributes.position;
    const wN = Math.max(0, Math.min(1, wearPct / 100));
    for (let i = 0; i < pos.count; i++) {
      const bx = this.headShellBasePos[i * 3];
      const by = this.headShellBasePos[i * 3 + 1];
      const bz = this.headShellBasePos[i * 3 + 2];
      const r = Math.hypot(bx, bz);
      if (r > 0.05) {
        const u = by / (DRUM_W * 0.5);
        const healthyCrown = -0.003 * u * u;
        let wearDelta = 0;
        if (wN > 0.01) {
          if (profile === 'concave') wearDelta = -wN * (0.014 * Math.exp(-u * u * 3.8));
          else {
            const asym = Math.max(0, 0.5 - u * 0.5);
            wearDelta = -wN * (0.015 * asym * asym);
          }
        }
        const scale = (DRUM_R + healthyCrown + wearDelta) / r;
        pos.setXYZ(i, bx * scale, by, bz * scale);
      }
    }
    pos.needsUpdate = true;
    this.headShellGeo.computeVertexNormals();
  }

  private updateBeltTexture(wearPct: number, tempC: number, moistPct: number, scratchU = -1, scratchDepthMM = 0): void {
    const w = 512;
    const h = 512;
    const d = this.beltCtx;
    const heat = Math.max(0, Math.min(1, (tempC - 85) / 80));
    const wet = Math.max(0, Math.min(1, moistPct / 20));
    const wear = Math.max(0, Math.min(1, wearPct / 100));
    d.fillStyle = `rgb(${Math.round(21 + heat * 34 + wear * 18 - wet * 10)},${Math.round(24 + heat * 16 + wear * 15 - wet * 10)},${Math.round(29 + heat * 4 + wear * 11 - wet * 8)})`;
    d.fillRect(0, 0, w, h);
    // Subtle vulcanized rubber fabric-weave texture & matte silica dust carry-zone patina
    d.fillStyle = 'rgba(255,255,255,0.022)';
    for (let gx = 0; gx < w; gx += 8) {
      d.fillRect(gx, 0, 2, h);
    }
    for (let gy = 0; gy < h; gy += 8) {
      d.fillRect(0, gy, w, 2);
    }
    const dustGrad = d.createLinearGradient(0, 0, w, 0);
    dustGrad.addColorStop(0, 'rgba(186,174,152,0)');
    dustGrad.addColorStop(0.22, 'rgba(186,174,152,0.06)');
    dustGrad.addColorStop(0.5, 'rgba(196,184,162,0.11)');
    dustGrad.addColorStop(0.78, 'rgba(186,174,152,0.06)');
    dustGrad.addColorStop(1, 'rgba(186,174,152,0)');
    d.fillStyle = dustGrad;
    d.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 128) {
      d.fillStyle = 'rgba(255,255,255,0.06)';
      d.fillRect(0, y, w, 6);
      d.fillStyle = 'rgba(0,0,0,0.28)';
      d.fillRect(0, y + 6, w, 4);
      d.strokeStyle = 'rgba(148,163,184,0.18)';
      d.lineWidth = 4;
      d.beginPath();
      d.moveTo(w * 0.38, y + 76);
      d.lineTo(w * 0.5, y + 52);
      d.lineTo(w * 0.62, y + 76);
      d.stroke();
    }
    if (wear > 0.04) {
      d.fillStyle = `rgba(150,142,130,${wear * 0.34})`;
      d.fillRect(w * 0.28, 0, w * 0.44, h);
    }
    if (wet > 0.18) {
      d.fillStyle = `rgba(74,58,42,${wet * 0.42})`;
      d.fillRect(w * 0.18, 0, w * 0.64, h);
    }
    if (scratchU >= 0 && scratchDepthMM > 0.05) {
      const sc = Math.min(1, scratchDepthMM / 4.5);
      const cxU = scratchU * w;
      d.fillStyle = `rgba(182,165,138,${0.32 + sc * 0.25})`;
      d.fillRect(cxU - (18 + sc * 12), 0, 36 + sc * 24, h);
      d.fillStyle = `rgba(10,10,12,${0.78 + sc * 0.22})`;
      d.fillRect(cxU - (8 + sc * 8), 0, 16 + sc * 16, h);
      const plyVis = Math.max(0, Math.min(1, (scratchDepthMM - 1.5) / 2.2));
      for (let k = -3; k <= 3; k++) {
        const sx = cxU + k * 3.2;
        d.strokeStyle =
          plyVis > 0.1 && Math.abs(k) <= 1
            ? `rgba(235,226,208,${plyVis * 0.94})`
            : `rgba(110,98,86,${0.55 + sc * 0.4})`;
        d.lineWidth = Math.abs(k) <= 1 ? 2.2 : 1.3;
        d.beginPath();
        for (let y = 0; y <= h; y += 16) {
          const jx = sx + Math.sin(y * 0.08 + k * 2.1) * 1.6;
          if (y === 0) d.moveTo(jx, y);
          else d.lineTo(jx, y);
        }
        d.stroke();
      }
    }
    this.beltMap.needsUpdate = true;
    this.mats.belt.roughness = Math.max(0.28, 0.88 - wet * 0.45 + wear * 0.12);
  }

  // ===========================================================================
  // 3D GEOMETRY BUILDERS (EXACT PDF SP81515010 DATUMS)
  // ===========================================================================
  private buildRails(): void {
    // Vignoles rail cross-section (after rotateY(+PI/2): +shapeX -> -Z world, -shapeX -> +Z world)
    const makeRailShape = (wearNegX: number, wearPosX: number): THREE.Shape => {
      const s = new THREE.Shape();
      const posHead = 0.022 - wearPosX;
      const posCrown = 0.018 - wearPosX * 0.85;
      const negHead = -0.022 + wearNegX;
      const negCrown = -0.018 + wearNegX * 0.85;
      s.moveTo(-0.04, 0);
      s.lineTo(0.04, 0);
      s.lineTo(0.04, 0.01);
      s.lineTo(0.012, 0.018);
      s.lineTo(0.007, 0.024);
      s.lineTo(0.007, 0.064);
      s.lineTo(posHead, 0.072);
      s.lineTo(posHead, 0.085);
      s.lineTo(posCrown, 0.09);
      s.lineTo(negCrown, 0.09);
      s.lineTo(negHead, 0.085);
      s.lineTo(negHead, 0.072);
      s.lineTo(-0.007, 0.064);
      s.lineTo(-0.007, 0.024);
      s.lineTo(-0.012, 0.018);
      s.lineTo(-0.04, 0.01);
      s.closePath();
      return s;
    };

    const sIntact = makeRailShape(0, 0);
    // Left rail (z = -G/2): inner gauge face is +Z world = -shapeX -> wearNegX = 9 mm
    const sWornLeft = makeRailShape(0.009, 0);
    // Right rail (z = +G/2): inner gauge face is -Z world = +shapeX -> wearPosX = 9 mm
    const sWornRight = makeRailShape(0, 0.009);

    const makeRailSegGeo = (shape: THREE.Shape, x0: number, x1: number) => {
      const len = x1 - x0;
      const g = new THREE.ExtrudeGeometry(shape, { depth: len, bevelEnabled: false });
      g.rotateY(Math.PI / 2);
      g.translate(x0, 0, 0);
      return g;
    };

    const leftIntactGeo = makeRailSegGeo(sIntact, -TRACK_LEN / 2, TRACK_LEN / 2);
    const leftWornGeo = makeRailSegGeo(sWornLeft, -TRACK_LEN / 2, TRACK_LEN / 2);
    const rightMainIntactGeo = makeRailSegGeo(sIntact, -TRACK_LEN / 2, 2.4);
    const rightRepIntactGeo = makeRailSegGeo(sIntact, 2.4, TRACK_LEN / 2);
    const rightMainWornGeo = makeRailSegGeo(sWornRight, -TRACK_LEN / 2, 2.4);
    const rightRepWornGeo = makeRailSegGeo(sWornRight, 2.4, TRACK_LEN / 2);

    this.railWearLeft.visible = false;
    this.railWearRight.visible = false;
    const tieGeo = new THREE.BoxGeometry(0.16, 0.012, 0.176);
    const padGeo = new THREE.BoxGeometry(0.135, 0.006, 0.088);
    const clipGeo = new THREE.BoxGeometry(0.048, 0.018, 0.036);
    const clipLipGeo = new THREE.BoxGeometry(0.036, 0.008, 0.018);
    const anchorWasherGeo = new THREE.CylinderGeometry(0.011, 0.011, 0.003, 12);
    const anchorBoltGeo = new THREE.CylinderGeometry(0.0085, 0.0085, 0.014, 6);
    const fishplateGeo = new THREE.BoxGeometry(0.28, 0.038, 0.012);
    const fishBoltGeo = new THREE.CylinderGeometry(0.007, 0.007, 0.042, 6);
    const wearGougeMat = new THREE.MeshStandardMaterial({
      color: 0x3f1d0e,
      roughness: 0.86,
      metalness: 0.48
    });
    const wearLipMat = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      emissive: 0x3b1704,
      emissiveIntensity: 0.45,
      roughness: 0.36,
      metalness: 0.72
    });
    const wearShavingMat = new THREE.MeshStandardMaterial({
      color: 0x57301a,
      roughness: 0.92,
      metalness: 0.55
    });

    const stopGeo = new THREE.BoxGeometry(0.11, 0.14, 0.12);
    [-RAIL_GAUGE / 2, RAIL_GAUGE / 2].forEach((z, rIdx) => {
      const railSideGrp = rIdx === 0 ? this.railLeftExplodeGrp : this.railRightExplodeGrp;
      if (rIdx === 0) {
        const r = new THREE.Mesh(leftIntactGeo, this.mats.rail);
        r.position.set(0, 0, z);
        r.castShadow = true;
        r.receiveShadow = true;
        this.railIntactLeft = r;
        const rWorn = new THREE.Mesh(leftWornGeo, this.mats.rail);
        rWorn.position.set(0, 0, z);
        rWorn.castShadow = true;
        rWorn.receiveShadow = true;
        rWorn.visible = false;
        this.railWornLeftMesh = rWorn;
        railSideGrp.add(r, rWorn);
      } else {
        const rMain = new THREE.Mesh(rightMainIntactGeo, this.mats.rail);
        rMain.position.set(0, 0, z);
        rMain.castShadow = true;
        rMain.receiveShadow = true;
        this.railIntactRightMain = rMain;
        const rMainWorn = new THREE.Mesh(rightMainWornGeo, this.mats.rail);
        rMainWorn.position.set(0, 0, z);
        rMainWorn.castShadow = true;
        rMainWorn.receiveShadow = true;
        rMainWorn.visible = false;
        this.railWornRightMain = rMainWorn;

        const rRep = new THREE.Mesh(rightRepIntactGeo, this.mats.rail);
        rRep.position.set(0, 0, z);
        rRep.castShadow = true;
        rRep.receiveShadow = true;
        this.railIntactRightRep = rRep;
        const rRepWorn = new THREE.Mesh(rightRepWornGeo, this.mats.rail);
        rRepWorn.position.set(0, 0, z);
        rRepWorn.castShadow = true;
        rRepWorn.receiveShadow = true;
        rRepWorn.visible = false;
        this.railWornRightRep = rRepWorn;

        this.railSegCarrier.add(rRep, rRepWorn);
        railSideGrp.add(rMain, rMainWorn);
      }
      [-TRACK_LEN / 2 + 0.12, TRACK_LEN / 2 - 0.12].forEach((sx) => {
        const sb = new THREE.Mesh(stopGeo, this.mats.yellow);
        sb.position.set(sx, RAIL_H + 0.06, z);
        if (rIdx === 1 && sx > 0) this.railSegCarrier.add(sb);
        else railSideGrp.add(sb);
      });
      for (let x = -5.4; x <= 5.41; x += 0.6) {
        const dst = rIdx === 1 && x >= 2.4 ? this.railSegCarrier : railSideGrp;
        const p = new THREE.Mesh(tieGeo, this.mats.darkSteel);
        p.position.set(x, 0.006, z);
        p.receiveShadow = true;
        dst.add(p);
        // Black elastomer rail pad under Vignoles rail foot
        const pad = new THREE.Mesh(padGeo, this.mats.skirtRubber);
        pad.position.set(x, 0.012, z);
        dst.add(pad);
        [-0.052, 0.052].forEach((dz) => {
          const cl = new THREE.Mesh(clipGeo, this.mats.castIron);
          cl.position.set(x, 0.019, z + dz);
          const lip = new THREE.Mesh(clipLipGeo, this.mats.castIron);
          lip.position.set(x, 0.022, z + dz - Math.sign(dz) * 0.016);
          const aw = new THREE.Mesh(anchorWasherGeo, this.mats.darkSteel);
          aw.position.set(x, 0.029, z + dz + Math.sign(dz) * 0.004);
          const ab = new THREE.Mesh(anchorBoltGeo, this.mats.machined);
          ab.position.set(x, 0.036, z + dz + Math.sign(dz) * 0.004);
          dst.add(cl, lip, aw, ab);
        });
      }
      // Bolted fishplate rail joint splice at x = 2.4 on the right removable rail segment
      if (rIdx === 1) {
        [-0.014, 0.014].forEach((fz) => {
          const fp = new THREE.Mesh(fishplateGeo, this.mats.castIron);
          fp.position.set(2.4, 0.044, z + fz);
          this.railSegCarrier.add(fp);
        });
        [-0.1, -0.036, 0.036, 0.1].forEach((fx) => {
          const fb = new THREE.Mesh(fishBoltGeo, this.mats.machined);
          fb.rotation.x = Math.PI / 2;
          fb.position.set(2.4 + fx, 0.044, z);
          this.railSegCarrier.add(fb);
        });
      }
      const targetGrp = rIdx === 0 ? this.railWearLeft : this.railWearRight;
      // Inner gauge-face side (facing toward z = 0), flush against the carved 13 mm inner rail head
      const innerSign = rIdx === 0 ? 1 : -1;
      for (let x = -5.25; x <= 5.25; x += 0.34) {
        const wave = 0.55 + 0.45 * Math.sin(x * 3.15 + (rIdx === 0 ? 0 : 1.7));
        const segLen = 0.25 + wave * 0.07;
        const gougeH = 0.012 + wave * 0.003;
        // Dark abraded wear band flush on the carved INNER vertical face of the rail head (y = 0.072..0.086)
        const gouge = new THREE.Mesh(new THREE.BoxGeometry(segLen, gougeH, 0.0028), wearGougeMat);
        gouge.position.set(x, 0.079, z + innerSign * 0.0132);
        targetGrp.add(gouge);
        // Bright scraped flange-rubbing metallic lip along the lower inner gauge corner
        const lip = new THREE.Mesh(new THREE.BoxGeometry(segLen * 0.92, 0.0036, 0.0026), wearLipMat);
        lip.position.set(x, 0.0725, z + innerSign * 0.0138);
        targetGrp.add(lip);
        // Shaved steel burr/dust deposits along inner rail foot & tie-plate shoulder
        if (wave > 0.62) {
          const burr = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.0035, 0.014), wearShavingMat);
          burr.position.set(x, 0.0135, z + innerSign * 0.028);
          targetGrp.add(burr);
        }
      }
    });
    this.railLeftExplodeGrp.add(this.railWearLeft);
    this.railRightExplodeGrp.add(this.railSegCarrier, this.railWearRight);
    this.railsGroup.add(this.railLeftExplodeGrp, this.railRightExplodeGrp);
    this.root.add(this.railsGroup);
    this.tagPart(this.railsGroup, 'rails');
  }

  private buildWheelsAndFrame(): void {
    const wheelsGroup = this.wheelsGroup;
    const frameGroup = new THREE.Group();
    const flatSpotMat = new THREE.MeshStandardMaterial({ color: 0x3b1e12, roughness: 0.92, metalness: 0.3 });

    [-WHEELBASE / 2, WHEELBASE / 2].forEach((xPos) => {
      const dstW = xPos > 0 ? this.rearWheelsetCarrier : wheelsGroup;
      const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, xPos < 0 ? 1.84 : 1.66, 20), this.mats.machined);
      axle.rotation.x = Math.PI / 2;
      axle.position.set(xPos, WHEEL_Y, xPos < 0 ? -0.09 : 0);
      axle.castShadow = true;
      dstW.add(axle);

      [-RAIL_GAUGE / 2, RAIL_GAUGE / 2].forEach((zW) => {
        const isFlanged = zW > 0; // SP81515010 section: +Z = double-flanged guide wheel; -Z (mast/motor side) = plain flangeless wheel
        const wp = new THREE.Group();
        wp.position.set(xPos, WHEEL_Y, zW);
        const ws = new THREE.Group();
        ws.rotation.x = Math.PI / 2;
        const tread = new THREE.Mesh(
          new THREE.CylinderGeometry(WHEEL_R, WHEEL_R, isFlanged ? 0.068 : 0.084, 28),
          this.mats.machined
        );
        tread.castShadow = true;
        ws.add(tread);
        if (isFlanged) {
          // Tapered double crane-wheel flanges with beveled inner cheeks (+Z side only)
          [-1, 1].forEach((s) => {
            const fl = new THREE.Mesh(
              new THREE.CylinderGeometry(
                s > 0 ? WHEEL_R + 0.022 : WHEEL_R + 0.016,
                s > 0 ? WHEEL_R + 0.016 : WHEEL_R + 0.022,
                0.014,
                28
              ),
              this.mats.darkSteel
            );
            fl.position.y = s * 0.041;
            fl.castShadow = true;
            ws.add(fl);
            // Recessed machined wheel web face
            const web = new THREE.Mesh(new THREE.CylinderGeometry(WHEEL_R - 0.014, WHEEL_R - 0.014, 0.006, 24), this.mats.castIron);
            web.position.y = s * 0.036;
            ws.add(web);
          });
        } else {
          // Plain flangeless wheel (-Z side, SP81515010 right wheel under cable mast) — clean flat machined web faces
          [-1, 1].forEach((s) => {
            const web = new THREE.Mesh(new THREE.CylinderGeometry(WHEEL_R - 0.014, WHEEL_R - 0.014, 0.006, 24), this.mats.castIron);
            web.position.y = s * 0.041;
            ws.add(web);
          });
        }
        const fs = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.06, 0.02), flatSpotMat);
        fs.position.set(WHEEL_R - 0.004, 0, 0);
        fs.visible = false;
        ws.add(fs);
        this.wheelWearMarkers.push(fs);
        // Machined wheel hub boss + bolted retaining end-cap on outboard face
        const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.098, 20), this.mats.castIron);
        ws.add(hub);
        const outSign = Math.sign(zW);
        const retCap = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.048, 0.012, 20), this.mats.machined);
        retCap.position.y = outSign * 0.053;
        ws.add(retCap);
        const capPlug = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.006, 6), this.brassMat);
        capPlug.position.y = outSign * 0.061;
        ws.add(capPlug);
        for (let b = 0; b < 4; b++) {
          const ba = (b / 4) * Math.PI * 2 + Math.PI / 4;
          const capBolt = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0055, 0.008, 6), this.mats.darkSteel);
          capBolt.position.set(Math.cos(ba) * 0.032, outSign * 0.06, Math.sin(ba) * 0.032);
          ws.add(capBolt);
        }
        wp.add(ws);
        this.spinWheels.push(ws);
        dstW.add(wp);
      });

      [-PEDESTAL_GAUGE / 2, PEDESTAL_GAUGE / 2].forEach((zP) => {
        const sgn = Math.sign(zP);
        // Inverted (hanging) SNL/UCP plummer block bolted under the pedestal foot plate (SP81515010 section)
        const pb = this.createPillowBlock(0.294 - WHEEL_Y, 0.032, true);
        pb.rotation.z = Math.PI;
        pb.position.set(xPos, WHEEL_Y, zP);
        frameGroup.add(pb);
        const foot = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.02, 0.1), this.mats.frame);
        foot.position.set(xPos, 0.304, zP);
        foot.castShadow = true;
        frameGroup.add(foot);
        // Through-bolts & hex nuts protruding cleanly above the foot plate (per section view)
        [-0.088, 0.088].forEach((bx) => {
          const washer = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.004, 16), this.mats.darkSteel);
          washer.position.set(xPos + bx, 0.316, zP);
          const topNut = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.014, 6), this.mats.machined);
          topNut.position.set(xPos + bx, 0.325, zP);
          const studTop = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.022, 8), this.mats.machined);
          studTop.position.set(xPos + bx, 0.33, zP);
          frameGroup.add(washer, topNut, studTop);
        });
        // Bent side pedestal leg per SP81515010 section view: vertical drop from outer web (0.569) then angled to foot (0.535)
        const legTop = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.11, 0.018), this.mats.frame);
        legTop.position.set(xPos, 0.475, sgn * (FRAME_W / 2 - 0.009));
        legTop.castShadow = true;
        const legAngH = 0.116;
        const legAngDz = FRAME_W / 2 - 0.009 - Math.abs(zP);
        const legAngLen = Math.hypot(legAngH, legAngDz);
        const legAng = new THREE.Mesh(new THREE.BoxGeometry(0.14, legAngLen, 0.018), this.mats.frame);
        legAng.position.set(xPos, 0.314 + legAngH / 2, sgn * (Math.abs(zP) + legAngDz / 2));
        legAng.rotation.x = sgn * Math.atan2(legAngDz, legAngH);
        legAng.castShadow = true;
        frameGroup.add(legTop, legAng);
      });
      const cross = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.065, PEDESTAL_GAUGE - 0.09), this.mats.frame);
      cross.position.set(xPos, Y_CROSSBEAM - 0.0325, 0);
      frameGroup.add(cross);
    });
    const midCross = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.065, PEDESTAL_GAUGE - 0.09), this.mats.frame);
    midCross.position.set(0, Y_CROSSBEAM - 0.0325, 0);
    frameGroup.add(midCross);
    wheelsGroup.add(this.rearWheelsetCarrier);
    this.conveyor.add(wheelsGroup);
    this.tagPart(wheelsGroup, 'wheels');

    // Inward-facing steel C-channel helper: web on outer face (z = 0), flanges pointing toward dir * -Z
    const createCChannel = (len: number, webH: number, flW: number, th: number, dir: number) => {
      const s = new THREE.Shape();
      const hw = webH / 2;
      s.moveTo(0, -hw);
      s.lineTo(dir * flW, -hw);
      s.lineTo(dir * flW, -hw + th);
      s.lineTo(dir * th, -hw + th);
      s.lineTo(dir * th, hw - th);
      s.lineTo(dir * flW, hw - th);
      s.lineTo(dir * flW, hw);
      s.lineTo(0, hw);
      s.closePath();
      const g = new THREE.ExtrudeGeometry(s, { depth: len, bevelEnabled: false });
      g.rotateY(Math.PI / 2);
      g.translate(-len / 2, 0, 0);
      return g;
    };

    // Main carrying-section inward-facing C-channels (exact 1150 mm outer-to-outer width, top at y = 0.690 m)
    // Spans x = -2.60 .. +2.52 (length 5.12 m, centered at -0.04)
    const midLen = 5.12;
    const midCx = -0.04;
    const midH = 0.16;
    const midY = Y_FRAME_TOP - midH / 2; // 0.610 (0.530..0.690)
    const strL = new THREE.Mesh(createCChannel(midLen, midH, FRAME_FLANGE_W, 0.012, -1), this.mats.frame);
    strL.position.set(midCx, midY, -FRAME_W / 2);
    strL.castShadow = true;
    const strR = new THREE.Mesh(createCChannel(midLen, midH, FRAME_FLANGE_W, 0.012, 1), this.mats.frame);
    strR.position.set(midCx, midY, FRAME_W / 2);
    strR.castShadow = true;
    frameGroup.add(strL, strR);

    // Stepped-down head (-3.36..-2.60) & tail (+2.52..+3.36) bearing-seat channels (top at Y_DRUM - PB_H = 0.614 m)
    const seatTop = Y_DRUM - PB_H; // 0.614 m
    const seatH = 0.11;
    const seatY = seatTop - seatH / 2; // 0.559 m (0.504..0.614)
    [
      { cx: -2.98, len: 0.76 },
      { cx: 2.94, len: 0.84 }
    ].forEach((seg) => {
      const chL = new THREE.Mesh(createCChannel(seg.len, seatH, FRAME_FLANGE_W, 0.012, -1), this.mats.frame);
      chL.position.set(seg.cx, seatY, -FRAME_W / 2);
      chL.castShadow = true;
      const chR = new THREE.Mesh(createCChannel(seg.len, seatH, FRAME_FLANGE_W, 0.012, 1), this.mats.frame);
      chR.position.set(seg.cx, seatY, FRAME_W / 2);
      chR.castShadow = true;
      frameGroup.add(chL, chR);
    });

    // Lower longitudinal side chords (y = 0.300..0.365 -> exact 390 mm deep side frame per SP81515010)
    [-1, 1].forEach((side) => {
      const low = new THREE.Mesh(new THREE.BoxGeometry(6.72, 0.065, 0.055), this.mats.frame);
      low.position.set(0, 0.3325, side * (PEDESTAL_GAUGE / 2));
      low.castShadow = true;
      frameGroup.add(low);

      // Vertical girder stiffeners / pedestal columns tying upper channel to lower chord (head, bogies, mid, tail)
      [-3.34, -3.14, -2.86, -2.6, 0, 2.52, 2.8, 3.34].forEach((vx) => {
        const isEnd = vx < -2.6 || vx > 2.52;
        const topY = isEnd ? seatTop - 0.012 : Y_FRAME_TOP - 0.012;
        const colH = topY - 0.365;
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.055, colH, 0.048), this.mats.frame);
        col.position.set(vx, 0.365 + colH / 2, side * STR_Z);
        col.castShadow = true;
        frameGroup.add(col);
      });

      // Under-frame rubber rail buffer stops (SP81515010 elevation @ head & tail step-downs)
      [-2.62, 2.56].forEach((bx) => {
        const bBrk = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.08, 0.055), this.mats.darkSteel);
        bBrk.position.set(bx, 0.26, side * (PEDESTAL_GAUGE / 2));
        const bPad = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.052, 0.048), this.mats.skirtRubber);
        bPad.position.set(bx + Math.sign(bx) * 0.05, 0.26, side * (PEDESTAL_GAUGE / 2));
        frameGroup.add(bBrk, bPad);
      });
    });

    // Head & tail end cross-channels closing the frame at x = ±3.34 (below Ø400 pulley bottom 0.490 m)
    [-3.34, 3.34].forEach((ex) => {
      const endBeam = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.065, FRAME_W - 0.04), this.mats.frame);
      endBeam.position.set(ex, 0.3325, 0);
      frameGroup.add(endBeam);
    });

    // Dual end discharge impact / deflector plates (SP81515010 elevation: y = 300..890 mm, flush with Ø400 pulley crown)
    const defYBot = 0.3;
    const defYTop = 0.89;
    const defXBot = 3.32;
    const defXTop = 3.6;
    const defDx = defXTop - defXBot; // 0.28 m
    const defDy = defYTop - defYBot; // 0.59 m
    const defLen = Math.hypot(defDx, defDy); // 0.653 m exact SP81515010 baffled chute height
    const defTilt = Math.atan2(defDx, defDy); // ~25.4° outward tilt from vertical
    const defMidX = (defXBot + defXTop) * 0.5;
    const defMidY = (defYBot + defYTop) * 0.5;
    const defW = 0.94;
    ([-1, 1] as const).forEach((dir) => {
      const defGrp = dir < 0 ? this.headDeflectorGroup : this.tailDeflectorGroup;
      const pivot = new THREE.Group();
      pivot.position.set(dir * defMidX, defMidY, 0);
      // Tilt top outward away from pulley so parabolic stream hits inner liner and slides cleanly down
      pivot.rotation.z = -dir * defTilt;

      // Structural outer backing plate
      const backPlate = new THREE.Mesh(new THREE.BoxGeometry(0.016, defLen, defW), this.mats.frame);
      backPlate.castShadow = true;
      backPlate.receiveShadow = true;
      pivot.add(backPlate);

      // Inner AR400 brushed wear liner facing the discharge pulley + countersunk liner bolts
      const liner = new THREE.Mesh(new THREE.BoxGeometry(0.012, defLen - 0.04, defW - 0.05), this.mats.ar400Liner);
      liner.position.set(-dir * 0.014, 0, 0);
      liner.receiveShadow = true;
      pivot.add(liner);
      [-0.3, 0, 0.3].forEach((lz) => {
        [-0.2, 0.2].forEach((ly) => {
          const lb = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.006, 6), this.mats.machined);
          lb.rotation.z = Math.PI / 2;
          lb.position.set(-dir * 0.022, ly, lz);
          pivot.add(lb);
        });
      });

      // 3 rear vertical stiffening ribs on outer face
      [-0.31, 0, 0.31].forEach((rz) => {
        const rib = new THREE.Mesh(new THREE.BoxGeometry(0.026, defLen - 0.06, 0.02), this.mats.frame);
        rib.position.set(dir * 0.021, 0, rz);
        rib.castShadow = true;
        pivot.add(rib);
      });

      // Side containment cheek-plate wings (±Z) to prevent lateral material splash
      [-defW / 2 + 0.008, defW / 2 - 0.008].forEach((wz) => {
        const wing = new THREE.Mesh(new THREE.BoxGeometry(0.11, defLen - 0.02, 0.012), this.mats.frame);
        wing.position.set(-dir * 0.058, 0, wz);
        wing.castShadow = true;
        pivot.add(wing);
      });

      defGrp.add(pivot);

      // Sturdy mounting brackets & gussets bolting the deflector solidly onto endBeam (x = ±3.34, y = 0.3325)
      [-0.4, 0.4].forEach((bz) => {
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.052, 0.042), this.mats.frame);
        arm.position.set(dir * 3.35, 0.3325, bz);
        arm.castShadow = true;
        const gusset = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.036, 0.022), this.mats.darkSteel);
        gusset.position.set(dir * 3.38, 0.41, bz);
        gusset.rotation.z = dir * 0.58;
        defGrp.add(arm, gusset);
      });

      frameGroup.add(defGrp);
    });

    // Cable / power festoon mast (1945 mm height, 250 mm top arm) clamped to -Z outer web (motor side, mirrored)
    const mastH = 1.945;
    const mastX = -1.72;
    const mastZ = -(FRAME_W / 2 + 0.038);
    const mastBot = 0.42;
    const mastPost = new THREE.Mesh(new THREE.BoxGeometry(0.055, mastH - mastBot, 0.055), this.mats.frame);
    mastPost.position.set(mastX, mastBot + (mastH - mastBot) / 2, mastZ);
    mastPost.castShadow = true;
    [0.56, 0.66].forEach((cy) => {
      const clamp = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.032, 0.032), this.mats.darkSteel);
      clamp.position.set(mastX, cy, -(FRAME_W / 2 + 0.016));
      frameGroup.add(clamp);
    });
    const mastArm = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.25), this.mats.frame);
    mastArm.position.set(mastX, mastH - 0.025, mastZ - 0.125);
    this.mastCarrier.add(mastPost, mastArm);
    frameGroup.add(this.mastCarrier);
    this.conveyor.add(frameGroup);
    this.tagPart(frameGroup, 'frame');
  }

  private buildHardBatchMound(): void {
    this.hardBatchGroup.visible = false;
    const crustMat = new THREE.MeshStandardMaterial({ color: 0xbcae96, roughness: 0.94, metalness: 0.04, flatShading: true });
    const moundGeo = new THREE.DodecahedronGeometry(0.115, 2);
    const mp = moundGeo.attributes.position;
    for (let i = 0; i < mp.count; i++) {
      const vx = mp.getX(i);
      const vy = mp.getY(i);
      const vz = mp.getZ(i);
      const yNorm = Math.max(0, (vy + 0.115) / 0.23);
      const taper = 1.0 - 0.32 * yNorm * yNorm;
      const crag = 1.0 + 0.12 * Math.sin(vx * 36 + vz * 28) * Math.cos(vy * 32);
      mp.setXYZ(i, vx * 0.92 * taper * crag, yNorm, vz * 1.18 * taper * crag);
    }
    moundGeo.computeVertexNormals();
    const moundMesh = new THREE.Mesh(moundGeo, crustMat);
    moundMesh.castShadow = true;
    moundMesh.receiveShadow = true;
    this.hardBatchGroup.add(moundMesh);

    const shardMat = new THREE.MeshPhysicalMaterial({
      color: 0x34d399,
      roughness: 0.08,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.88,
      flatShading: true
    });
    const shardGeo = new THREE.OctahedronGeometry(0.022, 0);
    [
      [0.01, 0.94, 0.01],
      [-0.025, 0.88, -0.02],
      [0.03, 0.82, 0.035],
      [-0.035, 0.72, 0.04],
      [0.04, 0.65, -0.03],
      [-0.01, 0.96, -0.015],
      [0.02, 0.76, -0.045],
      [-0.045, 0.58, 0.01]
    ].forEach(([sx, sy, sz], idx) => {
      const sh = new THREE.Mesh(shardGeo, shardMat);
      sh.position.set(sx, sy, sz);
      sh.scale.set(1.2, 1.8, 0.55);
      sh.rotation.set(idx * 0.7, idx * 1.1, idx * 0.5);
      this.hardBatchGroup.add(sh);
    });
    this.conveyor.add(this.hardBatchGroup);
  }

  /** Authentic SNL/UCP split-cap plummer (pillow) block. Shaft along Z through origin; base face at y = -h. */
  private createPillowBlock(
    h: number,
    shaftR = 0.032,
    splitCap = true,
    capTarget?: THREE.Group,
    pedMatOverride?: THREE.MeshStandardMaterial
  ): THREE.Group {
    const g = new THREE.Group();
    const housingMat = pedMatOverride ?? this.mats.castIron;
    const baseT = 0.022;
    const baseL = 0.24;
    const baseW = 0.064;
    const houseR = shaftR + 0.03;
    const houseW = 0.07;

    // Cast-iron mounting base with rounded bolt-slot ears
    const base = new THREE.Mesh(new THREE.BoxGeometry(baseL - 0.056, baseT, baseW), housingMat);
    base.position.y = -h + baseT / 2;
    base.castShadow = true;
    g.add(base);
    [-1, 1].forEach((sx) => {
      const earX = sx * (baseL / 2 - 0.032);
      const end = new THREE.Mesh(new THREE.CylinderGeometry(baseW / 2, baseW / 2, baseT, 20), housingMat);
      end.position.set(earX, -h + baseT / 2, 0);
      end.castShadow = true;
      g.add(end);
      // Recessed bolt washer + hex hold-down bolt
      const washer = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.004, 14), this.mats.darkSteel);
      washer.position.set(earX, -h + baseT + 0.002, 0);
      const nut = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.012, 6), this.mats.machined);
      nut.position.set(earX, -h + baseT + 0.01, 0);
      const stud = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.022, 8), this.mats.machined);
      stud.position.set(earX, -h + baseT + 0.016, 0);
      g.add(washer, nut, stud);
    });

    // Sculpted arched cast-iron lower housing pedestal rising smoothly from base up to the circular bore
    const pedH = h - baseT;
    const ped = new THREE.Shape();
    ped.moveTo(-0.082, 0);
    ped.lineTo(0.082, 0);
    ped.quadraticCurveTo(0.072, pedH * 0.52, houseR * 0.98, pedH);
    ped.lineTo(-houseR * 0.98, pedH);
    ped.quadraticCurveTo(-0.072, pedH * 0.52, -0.082, 0);
    ped.closePath();
    const pedGeo = new THREE.ExtrudeGeometry(ped, { depth: baseW * 0.84, bevelEnabled: false });
    pedGeo.translate(0, -h + baseT, -baseW * 0.42);
    const pedMesh = new THREE.Mesh(pedGeo, housingMat);
    pedMesh.castShadow = true;
    g.add(pedMesh);

    // Central strengthening rib on front/back faces of the pedestal
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.022, pedH * 0.85, baseW * 0.96), housingMat);
    rib.position.y = -h + baseT + pedH * 0.425;
    g.add(rib);

    const upperDst = capTarget ?? g;
    if (capTarget) {
      g.add(capTarget);
      // Split lower saddle (-PI/2 .. +PI/2 when rotated X by +PI/2 -> y <= 0)
      const lowerHouse = new THREE.Mesh(
        new THREE.CylinderGeometry(houseR, houseR, houseW, 24, 1, false, -Math.PI / 2, Math.PI),
        housingMat
      );
      lowerHouse.rotation.x = Math.PI / 2;
      lowerHouse.castShadow = true;
      const upperHouse = new THREE.Mesh(
        new THREE.CylinderGeometry(houseR, houseR, houseW, 24, 1, false, Math.PI / 2, Math.PI),
        housingMat
      );
      upperHouse.rotation.x = Math.PI / 2;
      upperHouse.castShadow = true;
      const upperCrown = new THREE.Mesh(
        new THREE.CylinderGeometry(houseR + 0.004, houseR + 0.004, 0.018, 24, 1, false, Math.PI / 2, Math.PI),
        housingMat
      );
      upperCrown.rotation.x = Math.PI / 2;
      g.add(lowerHouse);
      upperDst.add(upperHouse, upperCrown);
    } else {
      // Circular arched bearing housing + crowned outer boss
      const house = new THREE.Mesh(new THREE.CylinderGeometry(houseR, houseR, houseW, 30), housingMat);
      house.rotation.x = Math.PI / 2;
      house.castShadow = true;
      g.add(house);
      const crownBand = new THREE.Mesh(new THREE.TorusGeometry(houseR - 0.003, 0.0085, 10, 30), housingMat);
      g.add(crownBand);
    }

    // Split-cap SNL horizontal parting flanges + vertical cap bolts + washers (distinctive plummer-block silhouette)
    if (splitCap) {
      [-1, 1].forEach((sx) => {
        const earX = sx * (houseR + 0.011);
        const capEar = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.018, 0.048), housingMat);
        capEar.position.set(earX, 0.009, 0);
        capEar.castShadow = true;
        const lowEar = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.018, 0.048), housingMat);
        lowEar.position.set(earX, -0.009, 0);
        const seam = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.003, 0.05), this.mats.darkSteel);
        seam.position.set(earX, 0, 0);
        g.add(lowEar, seam);
        const capWasher = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.003, 12), this.mats.darkSteel);
        capWasher.position.set(earX, 0.0195, 0);
        const capBolt = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.012, 6), this.mats.machined);
        capBolt.position.set(earX, 0.027, 0);
        upperDst.add(capEar, capWasher, capBolt);
      });
    }

    // Labyrinth end-seal rings on both ±Z housing faces (machined seal carrier + dark Viton double-lip ring)
    [-1, 1].forEach((sz) => {
      if (capTarget) {
        const lowSeal = new THREE.Mesh(
          new THREE.CylinderGeometry(shaftR + 0.016, shaftR + 0.016, 0.01, 20, 1, false, -Math.PI / 2, Math.PI),
          this.mats.darkSteel
        );
        lowSeal.rotation.x = Math.PI / 2;
        lowSeal.position.z = sz * (houseW / 2 + 0.004);
        const upSeal = new THREE.Mesh(
          new THREE.CylinderGeometry(shaftR + 0.016, shaftR + 0.016, 0.01, 20, 1, false, Math.PI / 2, Math.PI),
          this.mats.darkSteel
        );
        upSeal.rotation.x = Math.PI / 2;
        upSeal.position.z = sz * (houseW / 2 + 0.004);
        const lowLip = new THREE.Mesh(
          new THREE.CylinderGeometry(shaftR + 0.011, shaftR + 0.011, 0.006, 20, 1, false, -Math.PI / 2, Math.PI),
          this.mats.machined
        );
        lowLip.rotation.x = Math.PI / 2;
        lowLip.position.z = sz * (houseW / 2 + 0.01);
        const upLip = new THREE.Mesh(
          new THREE.CylinderGeometry(shaftR + 0.011, shaftR + 0.011, 0.006, 20, 1, false, Math.PI / 2, Math.PI),
          this.mats.machined
        );
        upLip.rotation.x = Math.PI / 2;
        upLip.position.z = sz * (houseW / 2 + 0.01);
        g.add(lowSeal, lowLip);
        upperDst.add(upSeal, upLip);
      } else {
        const sealRing = new THREE.Mesh(new THREE.TorusGeometry(shaftR + 0.014, 0.0045, 8, 22), this.mats.skirtRubber);
        sealRing.position.z = sz * (houseW / 2 + 0.004);
        const collar = new THREE.Mesh(new THREE.CylinderGeometry(shaftR + 0.011, shaftR + 0.011, 0.014, 24), this.mats.machined);
        collar.rotation.x = Math.PI / 2;
        collar.position.z = sz * (houseW / 2 + 0.011);
        g.add(sealRing, collar);
      }
    });

    if (!capTarget) {
      const insert = new THREE.Mesh(new THREE.CylinderGeometry(shaftR + 0.014, shaftR + 0.014, houseW + 0.008, 24), this.mats.darkSteel);
      insert.rotation.x = Math.PI / 2;
      g.add(insert);
      const setScrew = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.01, 6), this.mats.darkSteel);
      setScrew.position.set(0, shaftR + 0.014, houseW / 2 + 0.011);
      g.add(setScrew);
    }

    // Two-part brass grease zerk nipple (hex base + conical tip + red dust cap collar) on housing crown
    const nipBase = new THREE.Mesh(new THREE.CylinderGeometry(0.0065, 0.0065, 0.006, 6), this.brassMat);
    nipBase.position.set(0, houseR + 0.005, 0);
    const nipTip = new THREE.Mesh(new THREE.CylinderGeometry(0.0032, 0.005, 0.011, 10), this.brassMat);
    nipTip.position.set(0, houseR + 0.013, 0);
    const nipCap = new THREE.Mesh(new THREE.CylinderGeometry(0.0046, 0.0046, 0.004, 10), this.mats.red);
    nipCap.position.set(0, houseR + 0.018, 0);
    upperDst.add(nipBase, nipTip, nipCap);
    return g;
  }

  private buildHeadPulley() {
    const headPulleyGroup = new THREE.Group();
    headPulleyGroup.position.set(X_HEAD, Y_DRUM, 0);
    this.headSpinGroup.rotation.x = Math.PI / 2;
    const headGeo = new THREE.CylinderGeometry(DRUM_R, DRUM_R, DRUM_W, 36, 16);
    const headBasePos = Float32Array.from(headGeo.attributes.position.array);
    const headShellMesh = new THREE.Mesh(headGeo, this.mats.headLag);
    headShellMesh.castShadow = true;
    this.headSpinGroup.add(headShellMesh);
    // End-disc weld chamfers, recessed steel end plates, and Ringfeder locking-element hub collars
    const endChamferGeo = new THREE.CylinderGeometry(DRUM_R - 0.004, DRUM_R - 0.012, 0.014, 32);
    const endDiscGeo = new THREE.CylinderGeometry(DRUM_R - 0.014, DRUM_R - 0.014, 0.012, 32);
    const lockHubGeo = new THREE.CylinderGeometry(0.068, 0.072, 0.026, 24);
    const lockRingGeo = new THREE.CylinderGeometry(0.056, 0.056, 0.032, 24);
    const lockBoltGeo = new THREE.CylinderGeometry(0.005, 0.005, 0.009, 6);
    [-1, 1].forEach((s) => {
      const ch = new THREE.Mesh(endChamferGeo, this.mats.darkSteel);
      ch.position.y = s * (DRUM_W / 2 - 0.003);
      if (s < 0) ch.rotation.z = Math.PI;
      const disc = new THREE.Mesh(endDiscGeo, this.mats.castIron);
      disc.position.y = s * (DRUM_W / 2 - 0.012);
      const hub = new THREE.Mesh(lockHubGeo, this.mats.machined);
      hub.position.y = s * (DRUM_W / 2 + 0.006);
      const ring = new THREE.Mesh(lockRingGeo, this.mats.darkSteel);
      ring.position.y = s * (DRUM_W / 2 + 0.014);
      this.headSpinGroup.add(ch, disc, hub, ring);
      for (let b = 0; b < 6; b++) {
        const ba = (b / 6) * Math.PI * 2;
        const sb = new THREE.Mesh(lockBoltGeo, this.mats.machined);
        sb.position.set(Math.cos(ba) * 0.047, s * (DRUM_W / 2 + 0.031), Math.sin(ba) * 0.047);
        this.headSpinGroup.add(sb);
      }
    });
    // Drive shaft: non-drive end at +0.615 m, drive end into SEW KA77 hollow-shaft gearbox at -0.89 m
    const headShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.505, 20), this.mats.machined);
    headShaft.position.y = -0.1375;
    this.headSpinGroup.add(headShaft);
    // Milled shaft keyway slot + fitted steel parallel key on drive extension (-Y in headSpinGroup -> -Z world)
    const keywaySlot = new THREE.Mesh(new THREE.BoxGeometry(0.011, 0.16, 0.008), this.mats.darkSteel);
    keywaySlot.position.set(0, -0.71, 0.03);
    const parallelKey = new THREE.Mesh(new THREE.BoxGeometry(0.009, 0.145, 0.009), this.mats.machined);
    parallelKey.position.set(0, -0.71, 0.033);
    const endRetCap = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.01, 16), this.mats.darkSteel);
    endRetCap.position.y = 0.618;
    this.headSpinGroup.add(keywaySlot, parallelKey, endRetCap);
    this.headDrumCarrier.add(this.headSpinGroup);
    headPulleyGroup.add(this.headDrumCarrier);
    // Split-cap SNL/UCP plummer blocks seated directly ON TOP of the stepped-down 1150 mm stringers
    [-1, 1].forEach((side) => {
      const capGrp = new THREE.Group();
      const pb = this.createPillowBlock(PB_H, 0.032, true, capGrp, this.headPedestalMat);
      pb.position.set(0, 0, side * PB_Z);
      this.headPbCaps.push(capGrp);
      headPulleyGroup.add(pb);
    });
    this.conveyor.add(headPulleyGroup);
    this.tagPart(headPulleyGroup, 'head_pulley');
    return { headGeo, headBasePos };
  }

  private buildTailPulley(): void {
    const tailPulleyRoot = new THREE.Group();
    this.tailDrumPivot.position.set(X_TAIL, Y_DRUM, 0);
    this.tailSpinGroup.rotation.x = Math.PI / 2;
    this.tailShellMesh = new THREE.Mesh(new THREE.CylinderGeometry(DRUM_R, DRUM_R, DRUM_W, 32), this.mats.tailPlain);
    this.tailShellMesh.castShadow = true;
    this.tailSpinGroup.add(this.tailShellMesh);
    // End-disc weld chamfers, recessed end plates, and Ringfeder locking-element hub collars on tail pulley
    const tChamferGeo = new THREE.CylinderGeometry(DRUM_R - 0.003, DRUM_R - 0.012, 0.014, 32);
    const tDiscGeo = new THREE.CylinderGeometry(DRUM_R - 0.013, DRUM_R - 0.013, 0.012, 32);
    const tHubGeo = new THREE.CylinderGeometry(0.066, 0.07, 0.024, 24);
    const tRingGeo = new THREE.CylinderGeometry(0.054, 0.054, 0.03, 24);
    const tBoltGeo = new THREE.CylinderGeometry(0.0048, 0.0048, 0.008, 6);
    [-1, 1].forEach((s) => {
      const ch = new THREE.Mesh(tChamferGeo, this.mats.darkSteel);
      ch.position.y = s * (DRUM_W / 2 - 0.003);
      if (s < 0) ch.rotation.z = Math.PI;
      const disc = new THREE.Mesh(tDiscGeo, this.mats.castIron);
      disc.position.y = s * (DRUM_W / 2 - 0.012);
      const hub = new THREE.Mesh(tHubGeo, this.mats.machined);
      hub.position.y = s * (DRUM_W / 2 + 0.006);
      const ring = new THREE.Mesh(tRingGeo, this.mats.darkSteel);
      ring.position.y = s * (DRUM_W / 2 + 0.013);
      this.tailSpinGroup.add(ch, disc, hub, ring);
      for (let b = 0; b < 6; b++) {
        const ba = (b / 6) * Math.PI * 2;
        const sb = new THREE.Mesh(tBoltGeo, this.mats.machined);
        sb.position.set(Math.cos(ba) * 0.045, s * (DRUM_W / 2 + 0.029), Math.sin(ba) * 0.045);
        this.tailSpinGroup.add(sb);
      }
    });
    this.tailSpinGroup.add(new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.26, 20), this.mats.machined));
    this.tailDrumCarrier.add(this.tailSpinGroup);
    this.tailDrumPivot.add(this.tailDrumCarrier);
    tailPulleyRoot.add(this.tailDrumPivot);

    // Screw take-up seated directly on top of the stepped-down 1150 mm tail stringers (y = 0.614 m).
    // Threaded adjuster bolt runs INWARD (-X, opposite of outward) from the sliding plummer block through
    // a welded anchor lug at x = +2.60 m, with adjusting & lock nuts seated cleanly against the fixed lug.
    const pairs: Array<[number, THREE.Group, THREE.MeshStandardMaterial]> = [
      [-1, this.tailAdjL, this.tailAdjMatL],
      [1, this.tailAdjR, this.tailAdjMatR]
    ];
    const ANCHOR_DX = -0.4; // x = 2.60 m (on the stepped-down tail seat)
    const SCREW_Y = -0.042;
    pairs.forEach(([side, grp, ringMat]) => {
      grp.position.set(X_TAIL, Y_DRUM, side * PB_Z);
      const capGrp = new THREE.Group();
      grp.add(this.createPillowBlock(PB_H, 0.032, true, capGrp, this.tailPedestalMat));
      this.tailPbCaps.push(capGrp);

      // Inboard thrust collar on the plummer block receiving the take-up screw
      const clevis = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.046, 0.046), this.mats.castIron);
      clevis.position.set(-0.11, SCREW_Y, 0);
      grp.add(clevis);

      // Threaded take-up bolt pointing INWARD (-X) from the bearing block through the fixed anchor lug
      const screwLen = 0.42;
      const scr = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, screwLen, 14), this.mats.machined);
      scr.rotation.z = Math.PI / 2;
      scr.position.set(-0.11 - screwLen / 2, SCREW_Y, 0);
      grp.add(scr);
      // Subtle thread rings along the exposed screw shaft for crisp mechanical detail
      for (let tx = -0.16; tx >= -0.5; tx -= 0.032) {
        const tr = new THREE.Mesh(new THREE.TorusGeometry(0.0132, 0.0018, 6, 14), this.mats.darkSteel);
        tr.rotation.y = Math.PI / 2;
        tr.position.set(tx, SCREW_Y, 0);
        grp.add(tr);
      }
      // Hex bolt drive head at the inward (-X) end of the adjuster screw
      const boltHead = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.018, 6), this.mats.darkSteel);
      boltHead.rotation.z = Math.PI / 2;
      boltHead.position.set(-0.11 - screwLen - 0.008, SCREW_Y, 0);
      grp.add(boltHead);
      tailPulleyRoot.add(grp);

      // Static take-up slide rails, anchor lug & adjusting nuts welded to the stepped-down stringer top
      const fixed = new THREE.Group();
      fixed.position.set(X_TAIL, Y_DRUM, side * PB_Z);
      [-0.038, 0.038].forEach((dz) => {
        const guide = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.022, 0.01), this.mats.darkSteel);
        guide.position.set(-0.04, -PB_H + 0.011, dz);
        fixed.add(guide);
      });
      const lug = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.072, 0.075), this.mats.darkSteel);
      lug.position.set(ANCHOR_DX, -PB_H + 0.036, 0);
      lug.castShadow = true;
      fixed.add(lug);
      // Primary adjusting hex nut, heavy thrust washers & jam locknut seated flush on either side of the anchor lug
      const wIn = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.005, 16), this.mats.darkSteel);
      wIn.rotation.z = Math.PI / 2;
      wIn.position.set(ANCHOR_DX - 0.013, SCREW_Y, 0);
      const wOut = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.005, 16), this.mats.darkSteel);
      wOut.rotation.z = Math.PI / 2;
      wOut.position.set(ANCHOR_DX + 0.013, SCREW_Y, 0);
      const nut = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.024, 6), ringMat);
      nut.rotation.z = Math.PI / 2;
      nut.position.set(ANCHOR_DX - 0.027, SCREW_Y, 0);
      const jamNut = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.016, 6), ringMat);
      jamNut.rotation.z = Math.PI / 2;
      jamNut.position.set(ANCHOR_DX + 0.023, SCREW_Y, 0);
      fixed.add(wIn, wOut, nut, jamNut);
      tailPulleyRoot.add(fixed);
    });

    // Rotary-check (RC) speed sensor bracket bolted to the +Z tail plummer block cap
    const rcBrk = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.01, 0.095), this.mats.darkSteel);
    rcBrk.position.set(0, 0.065, 0.048);
    const rcBox = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.042), this.mats.yellow);
    rcBox.position.set(0, 0.032, 0.092);
    const rcLed = new THREE.Mesh(new THREE.SphereGeometry(0.012, 12, 12), this.rcLedMat);
    rcLed.position.set(0, 0.066, 0.092);
    this.tailRcGroup.add(rcBrk, rcBox, rcLed);
    this.tailAdjR.add(this.tailRcGroup);
    this.conveyor.add(tailPulleyRoot);
    this.tagPart(tailPulleyRoot, 'tail_pulley');
  }

  private buildCarryIdlers() {
    const carryGroup = this.carryGroup;
    const baseCarryGeo = new THREE.CylinderGeometry(CARRY_R, CARRY_R, CARRY_LEN, 28, 1);
    const carryPos = Float32Array.from(baseCarryGeo.attributes.position.array);
    const cShaftGeo = new THREE.CylinderGeometry(0.011, 0.011, CARRY_LEN + 0.056, 10);
    const cEndCapGeo = new THREE.CylinderGeometry(CARRY_R - 0.002, CARRY_R - 0.004, 0.008, 20);
    const cSealGeo = new THREE.CylinderGeometry(0.022, 0.024, 0.01, 16);
    const cHexFlatGeo = new THREE.CylinderGeometry(0.013, 0.013, 0.016, 6);
    const cSlotSideGeo = new THREE.BoxGeometry(0.01, 0.028, 0.022);
    const cRetClipGeo = new THREE.BoxGeometry(0.036, 0.006, 0.022);
    const cosA = Math.cos(TROUGH_A);
    const sinA = Math.sin(TROUGH_A);
    const uMid = U_START + CARRY_LEN * 0.5;
    const z0Wing = S_KNUCKLE + uMid * cosA;
    const y0Wing = Y_BASE + uMid * sinA;
    const zWingC = z0Wing + CARRY_R * sinA;
    const yWingC = y0Wing - CARRY_R * cosA;
    const uOut = U_START + CARRY_LEN + 0.022;
    const zOut = S_KNUCKLE + uOut * cosA + CARRY_R * sinA;
    const yOut = Y_BASE + uOut * sinA - CARRY_R * cosA;
    const yTransom = Y_FRAME_TOP + 0.0225; // Transom bottom rests flush on top of 0.690 m C-channel flange
    const boltGeo = new THREE.CylinderGeometry(0.008, 0.008, 0.022, 6);
    const washerGeo = new THREE.CylinderGeometry(0.012, 0.012, 0.003, 12);

    for (let i = 0; i < 9; i++) {
      const stX = -2.4 + i * 0.6;
      const st = new THREE.Group();
      st.position.set(stX, 0, 0);
      const tr = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.045, FRAME_W - 0.01), this.mats.darkSteel);
      tr.position.set(0, yTransom, 0);
      st.add(tr);
      // Mounting flange gusset plates + twin hex bolts & washers securing each carrying idler transom onto C-channel
      [-STR_Z, STR_Z].forEach((zb) => {
        const foot = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.01, 0.072), this.mats.darkSteel);
        foot.position.set(0, Y_FRAME_TOP + 0.005, zb);
        st.add(foot);
        [-0.028, 0.028].forEach((bx) => {
          const w = new THREE.Mesh(washerGeo, this.mats.darkSteel);
          w.position.set(bx, Y_FRAME_TOP + 0.012, zb);
          const hb = new THREE.Mesh(boltGeo, this.mats.machined);
          hb.position.set(bx, Y_FRAME_TOP + 0.02, zb);
          st.add(w, hb);
        });
      });
      const stArr: CarryRollerRef[] = [];
      const addCR = (zPos: number, yPos: number, axisRotX: number) => {
        const aw = new THREE.Group();
        aw.position.set(0, yPos, zPos);
        aw.rotation.x = axisRotX;
        const rGeo = baseCarryGeo.clone();
        const rMat = this.mats.roller.clone();
        const rMesh = new THREE.Mesh(rGeo, rMat);
        rMesh.castShadow = true;
        aw.add(rMesh, new THREE.Mesh(cShaftGeo, this.mats.machined));
        // Machined labyrinth end-caps, dust shields, and hex shaft flats on both ends of each carrying roller
        [-1, 1].forEach((s) => {
          const cap = new THREE.Mesh(cEndCapGeo, this.mats.castIron);
          cap.position.y = s * (CARRY_LEN / 2 + 0.002);
          const seal = new THREE.Mesh(cSealGeo, this.mats.skirtRubber);
          seal.position.y = s * (CARRY_LEN / 2 + 0.009);
          const hexFlat = new THREE.Mesh(cHexFlatGeo, this.mats.machined);
          hexFlat.position.y = s * (CARRY_LEN / 2 + 0.022);
          aw.add(cap, seal, hexFlat);
        });
        st.add(aw);
        stArr.push({ mesh: rMesh, geo: rGeo, mat: rMat, flatDepth: 0, localPos: new THREE.Vector3(stX, yPos, zPos) });
      };
      addCR(0, Y_BASE - CARRY_R, Math.PI / 2);
      addCR(-zWingC, yWingC, Math.PI / 2 + TROUGH_A);
      addCR(zWingC, yWingC, Math.PI / 2 - TROUGH_A);
      this.carryRollers.push(stArr);

      const inH = Y_BASE - CARRY_R - yTransom;
      const outH = yOut - yTransom;
      [-S_KNUCKLE - 0.012, S_KNUCKLE + 0.012].forEach((zb) => {
        const b = new THREE.Mesh(new THREE.BoxGeometry(0.034, inH, 0.018), this.mats.darkSteel);
        b.position.set(0, yTransom + inH / 2, zb);
        // Drop-in slotted U-channel shaft ears + retaining clip
        [-0.014, 0.014].forEach((dx) => {
          const ear = new THREE.Mesh(cSlotSideGeo, this.mats.darkSteel);
          ear.position.set(dx, Y_BASE - CARRY_R + 0.004, zb);
          st.add(ear);
        });
        const clip = new THREE.Mesh(cRetClipGeo, this.mats.machined);
        clip.position.set(0, Y_BASE - CARRY_R + 0.019, zb);
        st.add(b, clip);
      });
      [-zOut, zOut].forEach((zb) => {
        const b = new THREE.Mesh(new THREE.BoxGeometry(0.036, outH, 0.02), this.mats.darkSteel);
        b.position.set(0, yTransom + outH / 2, zb);
        [-0.015, 0.015].forEach((dx) => {
          const ear = new THREE.Mesh(cSlotSideGeo, this.mats.darkSteel);
          ear.position.set(dx, yOut + 0.004, zb);
          st.add(ear);
        });
        const clip = new THREE.Mesh(cRetClipGeo, this.mats.machined);
        clip.position.set(0, yOut + 0.019, zb);
        st.add(b, clip);
      });
      carryGroup.add(st);
      if (i === 3) this.carryStationCarrier = st;
    }
    this.conveyor.add(carryGroup);
    this.tagPart(carryGroup, 'carry_idlers');
    return { carryPos };
  }

  private applyCarryFlatWear(obj: CarryRollerRef, depthM: number): void {
    if (Math.abs(obj.flatDepth - depthM) < 0.0002) return;
    obj.flatDepth = depthM;
    const pos = obj.geo.attributes.position;
    if (depthM <= 0.0002) {
      (pos.array as Float32Array).set(this.baseCarryPos);
    } else {
      const zLimit = -(CARRY_R - depthM);
      for (let i = 0; i < pos.count; i++) {
        const bx = this.baseCarryPos[i * 3];
        const by = this.baseCarryPos[i * 3 + 1];
        const bz = this.baseCarryPos[i * 3 + 2];
        pos.setXYZ(i, bx, by, bz < zLimit ? zLimit : bz);
      }
    }
    pos.needsUpdate = true;
    obj.geo.computeVertexNormals();
  }

  private buildReturnRollers(): void {
    const returnGroup = this.returnGroup;
    const crustMat = new THREE.MeshStandardMaterial({ color: 0xa38e6d, roughness: 0.94, metalness: 0.02 });
    const crustBandGeo = new THREE.CylinderGeometry(RET_R + 0.002, RET_R + 0.002, 0.72, 20);
    [
      { x: TENS_X, y: Y_RET_1, isTens: true },
      { x: RET_MID_X, y: Y_RET_2, isTens: false },
      { x: RET_TAIL_X, y: Y_RET_3, isTens: false }
    ].forEach((cfg) => {
      const g = new THREE.Group();
      g.position.set(cfg.x, cfg.y, 0);
      const a = new THREE.Group();
      a.rotation.x = Math.PI / 2;
      const rMesh = new THREE.Mesh(new THREE.CylinderGeometry(RET_R, RET_R, 0.95, 24), this.mats.roller);
      rMesh.castShadow = true;
      // Wet carryback crust sleeve that grows around return rollers when moisture > 3%
      const crustRing = new THREE.Mesh(crustBandGeo, crustMat);
      crustRing.visible = false;
      a.add(rMesh, crustRing, new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.18, 14), this.mats.machined));
      // Machined labyrinth end-caps, dust seals, and hex shaft flats on return roller ends
      [-1, 1].forEach((s) => {
        const rCap = new THREE.Mesh(new THREE.CylinderGeometry(RET_R - 0.002, RET_R - 0.004, 0.01, 20), this.mats.castIron);
        rCap.position.y = s * 0.478;
        const rSeal = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.03, 0.012, 16), this.mats.skirtRubber);
        rSeal.position.y = s * 0.487;
        const rHex = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.018, 6), this.mats.machined);
        rHex.position.y = s * 0.525;
        a.add(rCap, rSeal, rHex);
      });
      g.add(a);
      this.spinReturn.push({ mesh: rMesh, r: RET_R });
      this.spinReturn.push({ mesh: crustRing, r: RET_R });
      this.returnRollers.push(a);
      if (cfg.x === RET_MID_X) this.returnRollerCarrier = a;
      this.retCrustMeshes.push(crustRing);

      // Return roller hangers bolted under the inward-facing C-channel bottom flange (y = 0.530 m)
      const strBotY = Y_FRAME_TOP - 0.16; // 0.530 m
      [-STR_Z + 0.015, STR_Z - 0.015].forEach((z) => {
        if (cfg.isTens) {
          const guideTop = Y_FRAME_TOP - 0.016 - cfg.y;
          const guideH = guideTop + 0.045;
          const guide = new THREE.Mesh(new THREE.BoxGeometry(0.072, guideH, 0.028), this.mats.darkSteel);
          guide.position.set(0, (guideTop - 0.045) / 2, z);
          g.add(guide);
          const slot = new THREE.Mesh(new THREE.BoxGeometry(0.02, guideH - 0.036, 0.032), this.mats.castIron);
          slot.position.set(0, (guideTop - 0.045) / 2, z);
          g.add(slot);
          const block = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.068, 0.048), this.mats.castIron);
          block.position.set(0, 0, z);
          g.add(block);
          const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, guideH, 12), this.mats.machined);
          screw.position.set(0, (guideTop - 0.045) / 2 + 0.01, z);
          g.add(screw);
          [guideTop - 0.038, guideTop - 0.014].forEach((ny) => {
            const nut = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 0.015, 6), this.mats.yellow);
            nut.position.set(0, ny, z);
            g.add(nut);
          });
        } else {
          const dropH = Math.max(0.05, strBotY - cfg.y + 0.02);
          const h = new THREE.Mesh(new THREE.BoxGeometry(0.048, dropH, 0.018), this.mats.darkSteel);
          h.position.set(0, strBotY - cfg.y - dropH / 2 + 0.01, z);
          g.add(h);
          const foot = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.012, 0.052), this.mats.darkSteel);
          foot.position.set(0, strBotY - cfg.y - 0.006, z);
          g.add(foot);
          [-0.026, 0.026].forEach((bx) => {
            const fb = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.018, 6), this.mats.machined);
            fb.position.set(bx, strBotY - cfg.y - 0.014, z);
            g.add(fb);
          });
          // Drop-in slotted J-bracket cradle with hex retaining bolt
          const cap = new THREE.Mesh(new THREE.BoxGeometry(0.066, 0.044, 0.036), this.mats.castIron);
          cap.position.set(0, 0, z);
          const capBolt = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.012, 6), this.mats.machined);
          capBolt.position.set(0, -0.026, z);
          g.add(cap, capBolt);
        }
      });
      returnGroup.add(g);
    });

    // Return belt cleaner (diagonal plough on clean side of return strand @ x = +0.30 m, per SP81515010)
    {
      const cx = 0.3;
      const beltTopY = Y_RET_UNDER + LIFT_2 + BELT_THICK;
      const ang = (30 * Math.PI) / 180;
      const span = 0.84;
      const bladeLen = span / Math.cos(ang);
      const pl = new THREE.Group();
      pl.position.set(cx, beltTopY, 0);
      pl.rotation.y = ang;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.06, bladeLen), this.mats.skirtRubber);
      blade.position.y = 0.03;
      const holder = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.042, bladeLen + 0.02), this.mats.darkSteel);
      holder.position.y = 0.081;
      holder.castShadow = true;
      pl.add(blade, holder);
      returnGroup.add(pl);
      // Hanger brackets welded to inner face of the C-channel webs (z = ±0.563 m) at holder height
      [-1, 1].forEach((s) => {
        const ex = cx + s * Math.tan(ang) * (span / 2);
        const armY = beltTopY + 0.081;
        const armLen = FRAME_W / 2 - 0.012 - (span / 2 - 0.01);
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.024, armLen), this.mats.darkSteel);
        arm.position.set(ex, armY, s * (span / 2 - 0.01 + armLen / 2));
        returnGroup.add(arm);
      });
    }

    // Rotary cleaning brush under the head end (dirty face of return strand, hung from stepped head channel)
    {
      const bx = X_HEAD + 0.32;
      const bR = 0.055;
      const bY = Y_RET_UNDER - bR - 0.002;
      const brushMat = new THREE.MeshStandardMaterial({ color: 0x1d2229, roughness: 0.98, metalness: 0 });
      const bAxis = new THREE.Group();
      bAxis.position.set(bx, bY, 0);
      bAxis.rotation.x = Math.PI / 2;
      const brush = new THREE.Mesh(new THREE.CylinderGeometry(bR, bR, 0.86, 20, 1), brushMat);
      bAxis.add(brush, new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, FRAME_W - 0.04, 12), this.mats.machined));
      returnGroup.add(bAxis);
      this.spinReturn.push({ mesh: brush, r: bR });
      const headChanBot = Y_DRUM - PB_H - 0.11; // 0.504 m
      [-1, 1].forEach((s) => {
        const hang = new THREE.Mesh(new THREE.BoxGeometry(0.068, headChanBot - bY + 0.032, 0.012), this.mats.darkSteel);
        hang.position.set(bx, (headChanBot + bY - 0.032) / 2, s * (STR_Z - 0.01));
        const brg = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.028, 16), this.mats.castIron);
        brg.rotation.x = Math.PI / 2;
        brg.position.set(bx, bY, s * (STR_Z - 0.03));
        returnGroup.add(hang, brg);
      });
    }
    this.conveyor.add(returnGroup);
    this.tagPart(returnGroup, 'return_rollers');

    // Bottom crossbeam carryback drop piles (flat-bottomed irregular damp silica/cullet cakes strictly ON TOP of crossbeams at X = -2.0, 0.0, +2.0)
    const dropMat = new THREE.MeshStandardMaterial({ color: 0x9b8667, roughness: 0.95, metalness: 0.02 });
    const dropGeo = new THREE.SphereGeometry(0.11, 16, 12);
    const dPos = dropGeo.attributes.position as THREE.BufferAttribute;
    for (let vi = 0; vi < dPos.count; vi++) {
      let vx = dPos.getX(vi);
      let vy = dPos.getY(vi);
      let vz = dPos.getZ(vi);
      // Flatten bottom hemisphere strictly to y = 0 so nothing protrudes below Y_CROSSBEAM
      const yNorm = Math.max(0, (vy + 0.11) / 0.22);
      const lump = 0.84 + 0.24 * Math.sin(vx * 36 + vz * 22) * Math.cos(vz * 19 - vx * 14);
      vx *= 0.72 * lump;
      vz *= 2.15 * (0.88 + 0.18 * Math.cos(vx * 28));
      vy = Math.pow(yNorm, 1.35) * 0.068 * lump;
      dPos.setXYZ(vi, vx, vy, vz);
    }
    dropGeo.computeVertexNormals();
    [-WHEELBASE / 2, 0, WHEELBASE / 2].forEach((bx, idx) => {
      const pile = new THREE.Mesh(dropGeo, dropMat);
      pile.position.set(bx, Y_CROSSBEAM, idx === 1 ? -0.04 : 0.03);
      pile.scale.set(0.01, 0.01, 0.01);
      pile.visible = false;
      pile.castShadow = true;
      this.conveyor.add(pile);
      this.tagPart(pile, 'frame');
      this.bottomCrustMeshes.push(pile);
    });
  }

  private buildSkirtboard(): void {
    const boltGeo = new THREE.CylinderGeometry(0.008, 0.008, 0.024, 6);
    [-1, 1].forEach((side) => {
      const skirtFrameSide = side < 0 ? this.skirtFrameLeft : this.skirtFrameRight;
      // Per SP81515010 section view: skirt support posts stand directly ON TOP of the inward-facing
      // 1150 mm C-channel top flange (y = 0.690 m, outer edge flush with 1150 mm web), bolted via base plates.
      const flangeTopY = Y_FRAME_TOP;
      const postZ = STR_Z;
      const baseT = 0.012;
      const upH = SKIRT_Y_TOP - (flangeTopY + baseT);
      const upY = flangeTopY + baseT + upH / 2;
      for (let x = -2.1; x <= 2.11; x += 0.6) {
        const base = new THREE.Mesh(new THREE.BoxGeometry(0.11, baseT, 0.075), this.mats.frame);
        base.position.set(x, flangeTopY + baseT / 2, side * postZ);
        skirtFrameSide.add(base);
        [-0.038, 0.038].forEach((bx) => {
          const hb = new THREE.Mesh(boltGeo, this.mats.machined);
          hb.position.set(x + bx, flangeTopY + baseT + 0.006, side * postZ);
          skirtFrameSide.add(hb);
        });
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.055, upH, 0.05), this.mats.frame);
        post.position.set(x, upY, side * postZ);
        post.castShadow = true;
        skirtFrameSide.add(post);
        [1.155, 1.075].forEach((yg) => {
          const zAtY = SKIRT_Z_SEAL + (yg - SKIRT_Y_SEAL) * Math.tan(SKIRT_ANGLE);
          const span = postZ - 0.025 - (zAtY + 0.012);
          const gus = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.018, span), this.mats.frame);
          gus.position.set(x, yg, side * (zAtY + 0.012 + span / 2));
          skirtFrameSide.add(gus);
        });
      }
      const topRail = new THREE.Mesh(new THREE.BoxGeometry(SKIRT_LEN, 0.025, 0.055), this.mats.frame);
      topRail.position.set(0, SKIRT_Y_TOP - 0.0125, side * postZ);
      skirtFrameSide.add(topRail);
      this.skirtboardGroup.add(skirtFrameSide);

      const pv = side < 0 ? this.skirtLeftCarrier : this.skirtReplaceCarrier;
      pv.position.set(0, SKIRT_Y_TOP, side * SKIRT_Z_TOP);
      pv.rotation.x = side * SKIRT_ANGLE;
      const stPl = new THREE.Mesh(new THREE.BoxGeometry(SKIRT_LEN, SKIRT_STEEL_LEN, 0.01), this.mats.frame);
      stPl.position.set(0, -SKIRT_STEEL_LEN / 2, side * 0.005);
      stPl.castShadow = true;
      pv.add(stPl);
      const arL = new THREE.Mesh(new THREE.BoxGeometry(SKIRT_LEN - 0.04, SKIRT_STEEL_LEN - 0.01, 0.008), this.mats.ar400Liner);
      arL.position.set(0, -SKIRT_STEEL_LEN / 2, -side * 0.004);
      pv.add(arL);
      const clampY = -SKIRT_STEEL_LEN + 0.048;
      const clamp = new THREE.Mesh(new THREE.BoxGeometry(SKIRT_LEN, 0.052, 0.022), this.mats.darkSteel);
      clamp.position.set(0, clampY, side * 0.03);
      pv.add(clamp);
      // Chamfered top lip & quick-release clamp tabs with hex bolts + washers
      const clampTopLip = new THREE.Mesh(new THREE.BoxGeometry(SKIRT_LEN, 0.01, 0.014), this.mats.castIron);
      clampTopLip.position.set(0, clampY + 0.028, side * 0.024);
      pv.add(clampTopLip);
      const cWasherGeo = new THREE.CylinderGeometry(0.013, 0.013, 0.004, 12);
      const cTabGeo = new THREE.BoxGeometry(0.042, 0.062, 0.01);
      for (let x = -2.0; x <= 2.01; x += 0.4) {
        const tab = new THREE.Mesh(cTabGeo, this.mats.castIron);
        tab.position.set(x, clampY + 0.004, side * 0.042);
        const cw = new THREE.Mesh(cWasherGeo, this.mats.darkSteel);
        cw.rotation.x = Math.PI / 2;
        cw.position.set(x, clampY, side * 0.048);
        const cb = new THREE.Mesh(boltGeo, this.mats.machined);
        cb.rotation.x = Math.PI / 2;
        cb.position.set(x, clampY, side * 0.054);
        pv.add(tab, cw, cb);
      }
      // Dual-lip black rubber dust-sealing strip (primary vertical seal + angled secondary dust lip)
      const seal = new THREE.Mesh(new THREE.BoxGeometry(SKIRT_LEN, 0.105, 0.012), this.mats.skirtRubber);
      seal.position.set(0, -SKIRT_SLOPE_LEN + 0.0525, side * 0.016);
      const secLip = new THREE.Mesh(new THREE.BoxGeometry(SKIRT_LEN, 0.042, 0.008), this.mats.skirtRubber);
      secLip.position.set(0, -SKIRT_SLOPE_LEN + 0.016, side * 0.026);
      secLip.rotation.x = side * 0.38;
      pv.add(seal, secLip);
      this.skirtboardGroup.add(pv);
    });
    this.conveyor.add(this.skirtboardGroup);
    this.tagPart(this.skirtboardGroup, 'skirtboard');
  }

  private buildClosedLoopBelt() {
    const rings: Array<{ x: number; y: number; nx: number; ny: number; ang?: number; tf: number; zone: 'top' | 'tail' | 'bottom' | 'head' }> = [];
    for (let i = 0; i <= 64; i++) {
      const x = X_HEAD + (L_CC * i) / 64;
      rings.push({ x, y: Y_BASE, nx: 0, ny: 1, tf: troughAmtAt(x), zone: 'top' });
    }
    for (let i = 1; i <= 32; i++) {
      const a = Math.PI / 2 - (Math.PI * i) / 32;
      rings.push({
        x: X_TAIL + Math.cos(a) * DRUM_R,
        y: Y_DRUM + Math.sin(a) * DRUM_R,
        nx: Math.cos(a),
        ny: Math.sin(a),
        ang: a,
        tf: 0,
        zone: 'tail'
      });
    }
    for (let i = 1; i < 64; i++) {
      rings.push({ x: X_TAIL - (L_CC * i) / 64, y: Y_DRUM - DRUM_R, nx: 0, ny: -1, tf: 0, zone: 'bottom' });
    }
    for (let i = 0; i <= 32; i++) {
      const a = -Math.PI / 2 - (Math.PI * i) / 32;
      rings.push({
        x: X_HEAD + Math.cos(a) * DRUM_R,
        y: Y_DRUM + Math.sin(a) * DRUM_R,
        nx: Math.cos(a),
        ny: Math.sin(a),
        ang: a,
        tf: 0,
        zone: 'head'
      });
    }

    const arc = [0];
    for (let i = 1; i < rings.length; i++) {
      arc.push(arc[i - 1] + Math.hypot(rings[i].x - rings[i - 1].x, rings[i].y - rings[i - 1].y));
    }
    const totalPerim = arc[arc.length - 1];
    const uvRepeatV = 12;
    const positions = new Float32Array(rings.length * RING_VERTS * 3);
    const uvs = new Float32Array(rings.length * RING_VERTS * 2);
    const indices: number[] = [];

    for (let i = 0; i < rings.length; i++) {
      const vCoord = (arc[i] / totalPerim) * uvRepeatV;
      const baseV = i * RING_VERTS;
      for (let k = 0; k <= W_SEGS; k++) {
        const uCoord = k / W_SEGS;
        uvs[(baseV + k) * 2] = uCoord;
        uvs[(baseV + k) * 2 + 1] = vCoord;
        const bIdx = (baseV + (W_SEGS + 1) + (W_SEGS - k)) * 2;
        uvs[bIdx] = uCoord;
        uvs[bIdx + 1] = vCoord;
      }
    }
    for (let i = 0; i < rings.length - 1; i++) {
      const r0 = i * RING_VERTS;
      const r1 = (i + 1) * RING_VERTS;
      for (let k = 0; k < RING_VERTS; k++) {
        const kn = (k + 1) % RING_VERTS;
        indices.push(r0 + k, r1 + k, r1 + kn, r0 + k, r1 + kn, r0 + kn);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    const mesh = new THREE.Mesh(geo, this.mats.belt);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    this.conveyor.add(mesh);
    this.tagPart(mesh, 'belt');
    return { mesh, geo, rings, totalPerim, uvRepeatV };
  }

  private buildMotors(): void {
    const mBoltGeo = new THREE.CylinderGeometry(0.0065, 0.0065, 0.012, 6);
    const fanMeshMat = new THREE.MeshStandardMaterial({
      color: 0x161a20,
      metalness: 0.55,
      roughness: 0.72,
      bumpMap: this.pbr.beltBump,
      bumpScale: 0.006
    });

    const beltMotorGroup = new THREE.Group();
    {
      const m = new THREE.Group();
      m.position.set(X_HEAD, Y_DRUM, -0.76);

      // SEW KA77 helical-bevel cast gearbox casing + cooling ribs + bolted inspection cover
      const gbBody = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.3, 0.22), this.mats.sewBlue);
      gbBody.castShadow = true;
      m.add(gbBody);
      [-0.08, 0, 0.08].forEach((ry) => {
        const rib = new THREE.Mesh(new THREE.BoxGeometry(0.292, 0.014, 0.232), this.mats.sewBlue);
        rib.position.set(0, ry, 0);
        m.add(rib);
      });
      // Outboard bolted gearbox inspection cover + 6 perimeter hex flange bolts
      const gbCover = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.018, 22), this.mats.sewBlue);
      gbCover.rotation.x = Math.PI / 2;
      gbCover.position.set(0, 0, -0.114);
      m.add(gbCover);
      for (let b = 0; b < 6; b++) {
        const ba = (b / 6) * Math.PI * 2;
        const fb = new THREE.Mesh(mBoltGeo, this.mats.machined);
        fb.rotation.x = Math.PI / 2;
        fb.position.set(Math.cos(ba) * 0.095, Math.sin(ba) * 0.095, -0.125);
        m.add(fb);
      }
      // Hollow-shaft shrink-disc collar on inboard gearbox face (+Z) & brass breather/oil sight-glass
      const shrinkDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.036, 20), this.mats.darkSteel);
      shrinkDisc.rotation.x = Math.PI / 2;
      shrinkDisc.position.set(0, 0, 0.12);
      const breather = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.013, 0.022, 6), this.brassMat);
      breather.position.set(-0.06, 0.16, -0.02);
      const sightGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.01, 14), this.brassMat);
      sightGlass.rotation.x = Math.PI / 2;
      sightGlass.position.set(0.08, -0.08, -0.114);
      m.add(shrinkDisc, breather, sightGlass);

      // Motor adapter flange + cast DE & NDE end-shields + 16 radial cooling fins around stator barrel
      const adapterFlange = new THREE.Mesh(new THREE.CylinderGeometry(0.132, 0.132, 0.024, 24), this.mats.sewBlue);
      adapterFlange.rotation.z = Math.PI / 2;
      adapterFlange.position.set(0.15, 0.03, -0.02);
      m.add(adapterFlange);
      for (let b = 0; b < 6; b++) {
        const ba = (b / 6) * Math.PI * 2 + Math.PI / 6;
        const ab = new THREE.Mesh(mBoltGeo, this.mats.machined);
        ab.rotation.z = Math.PI / 2;
        ab.position.set(0.164, 0.03 + Math.sin(ba) * 0.116, -0.02 + Math.cos(ba) * 0.116);
        m.add(ab);
      }
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.112, 0.112, 0.4, 24), this.mats.sewBlue);
      body.rotation.z = Math.PI / 2;
      body.position.set(0.35, 0.03, -0.02);
      body.castShadow = true;
      m.add(body);
      // 16 dense radial cooling fins along the 4.0 kW SEW stator barrel
      const finGeo = new THREE.BoxGeometry(0.355, 0.008, 0.024);
      for (let f = 0; f < 16; f++) {
        const a = (f / 16) * Math.PI * 2;
        const fin = new THREE.Mesh(finGeo, this.mats.sewBlue);
        fin.position.set(0.35, 0.03 + Math.sin(a) * 0.116, -0.02 + Math.cos(a) * 0.116);
        fin.rotation.x = -a;
        m.add(fin);
      }
      // Metallic SEW-EURODRIVE nameplate badge on outboard stator side
      const npBacking = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.056, 0.004), this.mats.machined);
      npBacking.position.set(0.34, 0.03, -0.148);
      const npFace = new THREE.Mesh(new THREE.PlaneGeometry(0.098, 0.049), this.sewNameplateMat);
      npFace.position.set(0.34, 0.03, -0.151);
      npFace.rotation.y = Math.PI;
      m.add(npBacking, npFace);

      // Stepped top terminal junction box with bolted lid, corner screws & brass M25 cable gland
      const tboxBase = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.068, 0.125), this.mats.sewBlue);
      tboxBase.position.set(0.28, 0.156, -0.02);
      const tboxLid = new THREE.Mesh(new THREE.BoxGeometry(0.134, 0.014, 0.134), this.mats.sewBlue);
      tboxLid.position.set(0.28, 0.197, -0.02);
      m.add(tboxBase, tboxLid);
      [-0.052, 0.052].forEach((tx) => {
        [-0.052, 0.052].forEach((tz) => {
          const ts = new THREE.Mesh(mBoltGeo, this.mats.machined);
          ts.position.set(0.28 + tx, 0.206, -0.02 + tz);
          m.add(ts);
        });
      });
      const gland = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.015, 0.032, 6), this.brassMat);
      gland.rotation.z = Math.PI / 2;
      gland.position.set(0.356, 0.156, -0.02);
      const cableStub = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.065, 10), this.mats.skirtRubber);
      cableStub.rotation.z = Math.PI / 2;
      cableStub.position.set(0.398, 0.156, -0.02);
      m.add(gland, cableStub);

      // Rear fan cowl with stepped shroud, louvered rim & dark perforated intake mesh cap
      const cowl = new THREE.Mesh(new THREE.CylinderGeometry(0.114, 0.122, 0.105, 22), this.mats.darkSteel);
      cowl.rotation.z = Math.PI / 2;
      cowl.position.set(0.602, 0.03, -0.02);
      const cowlRing = new THREE.Mesh(new THREE.TorusGeometry(0.106, 0.008, 8, 24), this.mats.darkSteel);
      cowlRing.rotation.y = Math.PI / 2;
      cowlRing.position.set(0.654, 0.03, -0.02);
      const fanMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.104, 0.104, 0.008, 22), fanMeshMat);
      fanMesh.rotation.z = Math.PI / 2;
      fanMesh.position.set(0.654, 0.03, -0.02);
      m.add(cowl, cowlRing, fanMesh);

      // Torque arm: gearbox bottom lug -> rubber-bushed clevis + hex pivot bolt -> bolted frame anchor plate
      const taLink = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.064, 0.034), this.mats.darkSteel);
      taLink.position.set(X_HEAD + 0.08, Y_DRUM - 0.165, -0.76);
      const taBush = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 0.04, 14), this.mats.skirtRubber);
      taBush.rotation.x = Math.PI / 2;
      taBush.position.set(X_HEAD + 0.08, Y_DRUM - 0.175, -0.76);
      const taBolt = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.052, 6), this.mats.machined);
      taBolt.rotation.x = Math.PI / 2;
      taBolt.position.set(X_HEAD + 0.08, Y_DRUM - 0.175, -0.76);
      const taStrut = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.034, 0.2), this.mats.darkSteel);
      taStrut.position.set(X_HEAD + 0.08, Y_DRUM - 0.175, -0.67);
      const taAnchor = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.085, 0.012), this.mats.darkSteel);
      taAnchor.position.set(X_HEAD + 0.08, Y_DRUM - 0.175, -0.578);
      beltMotorGroup.add(m, taLink, taBush, taBolt, taStrut, taAnchor);
      [-0.026, 0.026].forEach((bx) => {
        const fb = new THREE.Mesh(mBoltGeo, this.mats.machined);
        fb.rotation.x = Math.PI / 2;
        fb.position.set(X_HEAD + 0.08 + bx, Y_DRUM - 0.175, -0.586);
        beltMotorGroup.add(fb);
      });
    }
    this.beltMotorSlideGroup.add(beltMotorGroup);
    this.conveyor.add(this.beltMotorSlideGroup);
    this.tagPart(beltMotorGroup, 'belt_motor');

    const travelMotorGroup = new THREE.Group();
    {
      const s = 0.84;
      const m = new THREE.Group();
      m.position.set(-WHEELBASE / 2, WHEEL_Y, -0.92);
      // Cast gearbox casing + cooling ribs + bolted cover + flange bolts
      const tGb = new THREE.Mesh(new THREE.BoxGeometry(0.22 * s, 0.24 * s, 0.18 * s), this.mats.sewBlue);
      tGb.castShadow = true;
      m.add(tGb);
      const tCover = new THREE.Mesh(new THREE.CylinderGeometry(0.086 * s, 0.086 * s, 0.016 * s, 20), this.mats.sewBlue);
      tCover.rotation.x = Math.PI / 2;
      tCover.position.set(0, 0, -0.094 * s);
      m.add(tCover);
      for (let b = 0; b < 6; b++) {
        const ba = (b / 6) * Math.PI * 2;
        const fb = new THREE.Mesh(mBoltGeo, this.mats.machined);
        fb.rotation.x = Math.PI / 2;
        fb.position.set(Math.cos(ba) * 0.072 * s, Math.sin(ba) * 0.072 * s, -0.104 * s);
        m.add(fb);
      }
      const bodyH = 0.4 * s;
      const bodyY = 0.14 * s + bodyH / 2;
      const flange = new THREE.Mesh(new THREE.CylinderGeometry(0.122 * s, 0.122 * s, 0.022 * s, 22), this.mats.sewBlue);
      flange.position.set(0, 0.13 * s, 0);
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.104 * s, 0.104 * s, bodyH, 24), this.mats.sewBlue);
      body.position.set(0, bodyY, 0);
      body.castShadow = true;
      m.add(flange, body);
      // 16 radial cooling fins around vertical travel motor stator
      const vFinGeo = new THREE.BoxGeometry(0.008 * s, bodyH * 0.86, 0.022 * s);
      for (let f = 0; f < 16; f++) {
        const a = (f / 16) * Math.PI * 2;
        const fin = new THREE.Mesh(vFinGeo, this.mats.sewBlue);
        fin.position.set(Math.sin(a) * 0.108 * s, bodyY, Math.cos(a) * 0.108 * s);
        fin.rotation.y = a;
        m.add(fin);
      }
      // Metallic SEW nameplate badge on side of vertical travel motor
      const tNp = new THREE.Mesh(new THREE.PlaneGeometry(0.08 * s, 0.042 * s), this.sewNameplateMat);
      tNp.position.set(0.118 * s, bodyY, 0);
      tNp.rotation.y = Math.PI / 2;
      m.add(tNp);
      // Stepped terminal junction box + brass cable gland
      const tbox = new THREE.Mesh(new THREE.BoxGeometry(0.11 * s, 0.12 * s, 0.08 * s), this.mats.sewBlue);
      tbox.position.set(0, bodyY + 0.02, -0.12 * s);
      const tLid = new THREE.Mesh(new THREE.BoxGeometry(0.118 * s, 0.128 * s, 0.012 * s), this.mats.sewBlue);
      tLid.position.set(0, bodyY + 0.02, -0.164 * s);
      const tGland = new THREE.Mesh(new THREE.CylinderGeometry(0.012 * s, 0.013 * s, 0.026 * s, 6), this.brassMat);
      tGland.position.set(0, bodyY - 0.055 * s, -0.12 * s);
      m.add(tbox, tLid, tGland);
      // Top fan cowl with louvered rim + dark perforated mesh disc
      const cowl = new THREE.Mesh(new THREE.CylinderGeometry(0.102 * s, 0.108 * s, 0.095 * s, 22), this.mats.darkSteel);
      cowl.position.set(0, bodyY + bodyH / 2 + 0.048 * s, 0);
      const tFanMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.094 * s, 0.094 * s, 0.008 * s, 20), fanMeshMat);
      tFanMesh.position.set(0, bodyY + bodyH / 2 + 0.096 * s, 0);
      m.add(cowl, tFanMesh);

      // Torque-arm reaction bracket anchoring travel gearbox cleanly to the -Z main C-channel web with flange bolts
      const tArm = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.03, 0.35), this.mats.darkSteel);
      tArm.position.set(-WHEELBASE / 2 + 0.06, 0.56, -0.75);
      const tDrop = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.27, 0.026), this.mats.darkSteel);
      tDrop.position.set(-WHEELBASE / 2 + 0.06, 0.425, -0.92);
      const tBush = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.038, 12), this.mats.skirtRubber);
      tBush.rotation.x = Math.PI / 2;
      tBush.position.set(-WHEELBASE / 2 + 0.06, 0.31, -0.92);
      const tPivotBolt = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.048, 6), this.mats.machined);
      tPivotBolt.rotation.x = Math.PI / 2;
      tPivotBolt.position.set(-WHEELBASE / 2 + 0.06, 0.31, -0.92);
      travelMotorGroup.add(m, tArm, tDrop, tBush, tPivotBolt);
    }
    this.travelMotorCarrier.add(travelMotorGroup);
    this.conveyor.add(this.travelMotorCarrier);
    this.tagPart(travelMotorGroup, 'travel_motor');
  }

  private buildGuidesAndTrc(): void {
    const guidesTrcGroup = new THREE.Group();
    const trcHousingMat = new THREE.MeshStandardMaterial({
      color: 0x2c333c,
      metalness: 0.52,
      roughness: 0.56,
      bumpMap: this.pbr.castIronBump,
      bumpScale: 0.0055,
      roughnessMap: this.pbr.castIronRoughness
    });
    const trcCoverMat = new THREE.MeshStandardMaterial({
      color: 0x3b444f,
      metalness: 0.56,
      roughness: 0.48,
      bumpMap: this.pbr.castIronBump,
      bumpScale: 0.004
    });
    const trcRollerMat = new THREE.MeshStandardMaterial({
      map: this.pbr.machinedMap,
      bumpMap: this.pbr.machinedBump,
      bumpScale: 0.002,
      roughnessMap: this.pbr.machinedRoughness,
      metalness: 0.88,
      roughness: 0.24
    });
    const trcBootMat = new THREE.MeshStandardMaterial({
      color: 0x181a1f,
      metalness: 0.05,
      roughness: 0.9,
      bumpMap: this.pbr.rubberBump,
      bumpScale: 0.003
    });
    const boltGeo = new THREE.CylinderGeometry(0.008, 0.008, 0.024, 6);

    [-2.55, 2.48].forEach((x) => {
      [-0.43, 0.43].forEach((z) => {
        // Small Ø38x130 belt edge guide roller (SP81515010 right detail): post bolted on 0.690 m stringer flange
        const sg = Math.sign(z);
        const sideGrp = sg < 0 ? this.guidesLeftGrp : this.guidesRightGrp;
        const postZ = STR_Z;
        const postH = Y_BASE + 0.01 - Y_FRAME_TOP;
        const gBase = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.01, 0.068), this.mats.darkSteel);
        gBase.position.set(x, Y_FRAME_TOP + 0.005, sg * postZ);
        sideGrp.add(gBase);
        const gPost = new THREE.Mesh(new THREE.BoxGeometry(0.042, postH, 0.042), this.mats.darkSteel);
        gPost.position.set(x, Y_FRAME_TOP + postH / 2, sg * postZ);
        sideGrp.add(gPost);
        const armSpan = postZ + 0.021 - (Math.abs(z) - 0.02);
        const brk = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.024, armSpan), this.mats.darkSteel);
        brk.position.set(x, Y_BASE + 0.01, sg * (Math.abs(z) - 0.02 + armSpan / 2));
        sideGrp.add(brk);
        const gr = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 0.13, 12), this.mats.machined);
        gr.position.set(x, Y_BASE + 0.08, z);
        sideGrp.add(gr);
        this.guideRollers.push(gr);
      });
    });

    // Pull-Rope Emergency Switch (RSW) & red trip cord mounted cleanly outboard of +Z C-channel web (SP81515010 left detail)
    {
      const ropeZ = FRAME_W / 2 + 0.105; // 0.680 m (clears 1945 mm cable mast at +0.613..0.641 m)
      const ropeY = Y_FRAME_TOP + 0.065; // 0.755 m
      const rswBrk = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.016, 0.12), this.mats.darkSteel);
      rswBrk.position.set(-0.22, Y_FRAME_TOP - 0.03, FRAME_W / 2 + 0.06);
      this.rswGrp.add(rswBrk);
      const sw = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.11, 0.07), this.mats.yellow);
      sw.position.set(-0.22, Y_FRAME_TOP + 0.033, ropeZ - 0.01);
      this.rswGrp.add(sw);
      const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 5.04, 8), this.mats.red);
      rope.rotation.z = Math.PI / 2;
      rope.position.set(-0.04, ropeY, ropeZ);
      this.rswGrp.add(rope);
      // Rope end anchors + intermediate guide eyes bolted directly to the outer web of the +Z C-channel
      [-2.56, -1.18, 1.18, 2.48].forEach((ex) => {
        const plate = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.012, ropeZ - FRAME_W / 2 + 0.012), this.mats.darkSteel);
        plate.position.set(ex, Y_FRAME_TOP - 0.006, FRAME_W / 2 + (ropeZ - FRAME_W / 2) / 2);
        this.rswGrp.add(plate);
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, ropeY - Y_FRAME_TOP, 8), this.mats.machined);
        stem.position.set(ex, Y_FRAME_TOP + (ropeY - Y_FRAME_TOP) / 2, ropeZ);
        this.rswGrp.add(stem);
        const eye = new THREE.Mesh(new THREE.TorusGeometry(0.01, 0.003, 8, 14), this.mats.machined);
        eye.rotation.y = Math.PI / 2;
        eye.position.set(ex, ropeY, ropeZ);
        this.rswGrp.add(eye);
      });
    }

    ([-1, 1] as const).forEach((side) => {
      // Per SP81515010 / M005325 Rev B TRC installation detail: switch stands directly ON TOP of the
      // inward-facing white C-channel top flange (y = 0.690 m, |z| = 0.5375 m), arm reaching the 35° belt edge.
      const swRoot = new THREE.Group();
      swRoot.position.set(TRC_X, Y_FRAME_TOP, side * STR_Z);

      const basePl = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.012, 0.072), this.mats.darkSteel);
      basePl.position.set(0, 0.006, 0);
      basePl.castShadow = true;
      swRoot.add(basePl);

      [
        [-0.058, -0.024],
        [0.058, -0.024],
        [-0.058, 0.024],
        [0.058, 0.024]
      ].forEach(([bx, bz]) => {
        const b = new THREE.Mesh(boltGeo, this.mats.machined);
        b.position.set(bx, 0.018, bz);
        swRoot.add(b);
      });

      const house = new THREE.Mesh(new THREE.BoxGeometry(0.108, 0.148, 0.068), trcHousingMat);
      house.position.set(0, 0.086, 0);
      house.castShadow = true;
      swRoot.add(house);

      const cover = new THREE.Mesh(new THREE.BoxGeometry(0.096, 0.134, 0.012), trcCoverMat);
      cover.position.set(0, 0.086, side * 0.04);
      swRoot.add(cover);

      [
        [-0.036, 0.05],
        [0.036, 0.05],
        [-0.036, -0.05],
        [0.036, -0.05]
      ].forEach(([sx, sy]) => {
        const sc = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.01, 8), this.mats.machined);
        sc.rotation.x = Math.PI / 2;
        sc.position.set(sx, 0.086 + sy, side * 0.048);
        swRoot.add(sc);
      });

      // Cast gasket seam + aluminum spec/dial nameplate on switch cover
      const gasket = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.138, 0.004), trcBootMat);
      gasket.position.set(0, 0.086, side * 0.034);
      swRoot.add(gasket);

      const plate = new THREE.Mesh(new THREE.BoxGeometry(0.064, 0.032, 0.003), this.mats.machined);
      plate.position.set(0, 0.098, side * 0.047);
      const plateFace = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.028), this.trcBadgeMat);
      plateFace.position.set(0, 0.098, side * 0.0492);
      if (side < 0) plateFace.rotation.y = Math.PI;
      swRoot.add(plate, plateFace);

      // Brass M20 cable conduit gland + hex locknut + armored flexible conduit drop
      const glandNut = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.008, 6), this.brassMat);
      glandNut.rotation.z = Math.PI / 2;
      glandNut.position.set(0.058, 0.045, 0);
      const gland = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.013, 0.028, 6), this.brassMat);
      gland.rotation.z = Math.PI / 2;
      gland.position.set(0.074, 0.045, 0);
      swRoot.add(glandNut, gland);

      const conduit = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.055, 10), trcBootMat);
      conduit.rotation.z = Math.PI / 2;
      conduit.position.set(0.11, 0.045, 0);
      swRoot.add(conduit);

      const beaconMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x052e16, roughness: 0.25 });
      const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.024, 14), beaconMat);
      beacon.position.set(0.036, 0.14, side * 0.049);
      beacon.rotation.x = Math.PI / 2;
      swRoot.add(beacon);

      const turret = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.026, 20), this.mats.machined);
      turret.position.set(0, 0.173, 0);
      swRoot.add(turret);

      const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.008, 20), this.mats.yellow);
      bezel.position.set(0, 0.163, 0);
      swRoot.add(bezel);

      for (let b = 0; b < 3; b++) {
        const rib = new THREE.Mesh(new THREE.TorusGeometry(0.02 - b * 0.002, 0.005, 8, 18), trcBootMat);
        rib.rotation.x = Math.PI / 2;
        rib.position.set(0, 0.19 + b * 0.01, 0);
        swRoot.add(rib);
      }

      // Rotating trigger pivot & crank arm rising cleanly from turret (y=0.896, z=±0.5375) to belt wing edge (y=1.043, z=±0.357)
      const pv = new THREE.Group();
      pv.position.set(0, 0.206, 0);

      const pointer = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.008, 0.04), this.mats.red);
      pointer.position.set(0, -0.02, side * 0.018);
      pv.add(pointer);

      const armHub = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 0.028, 16), this.mats.darkSteel);
      armHub.position.set(0, 0.014, 0);
      const clampBolt = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0055, 0.032, 6), this.mats.machined);
      clampBolt.rotation.z = Math.PI / 2;
      clampBolt.position.set(0, 0.014, side * 0.016);
      pv.add(armHub, clampBolt);

      // Diagonal arm from hub (0, 0.015, 0) up & inward to roller base (0, 0.09, -side * 0.115)
      const armDz = 0.115;
      const armDy = 0.075;
      const armLen = Math.hypot(armDz, armDy);
      const armStem = new THREE.Mesh(new THREE.BoxGeometry(0.02, armLen, 0.016), this.mats.darkSteel);
      armStem.position.set(0, 0.015 + armDy * 0.5, -side * (armDz * 0.5));
      armStem.rotation.x = -side * Math.atan2(armDz, armDy);
      pv.add(armStem);

      const rollerMount = new THREE.Group();
      // Feeler roller sits right outside the 35° belt wing edge, normal to the wing plane (SP81515010 center detail)
      rollerMount.position.set(0, 0.158, -side * 0.162);
      rollerMount.rotation.x = -side * TROUGH_A;

      const rollerSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.165, 22), trcRollerMat);
      rollerSleeve.castShadow = true;
      rollerMount.add(rollerSleeve);
      [-0.083, 0.083].forEach((cy) => {
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.022, 0.008, 18), this.mats.machined);
        cap.position.y = cy;
        rollerMount.add(cap);
        const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.004, 16), trcBootMat);
        seal.position.y = cy + Math.sign(cy) * 0.005;
        rollerMount.add(seal);
      });
      rollerMount.add(new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.205, 12), this.mats.machined));
      const topNut = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.012, 6), this.mats.machined);
      topNut.position.y = 0.098;
      rollerMount.add(topNut);

      pv.add(rollerMount);
      swRoot.add(pv);
      (side < 0 ? this.guidesLeftGrp : this.guidesRightGrp).add(swRoot);
      if (side > 0) this.guidesTrcCarrier = swRoot;
      this.trcArms.push({ pivot: pv, rollerMesh: rollerSleeve, beaconMat, side, x: TRC_X });
    });
    guidesTrcGroup.add(this.guidesLeftGrp, this.guidesRightGrp, this.rswGrp);
    this.conveyor.add(guidesTrcGroup);
    this.tagPart(guidesTrcGroup, 'guides_trc');
  }

  private buildChute(): void {
    const makeHopper = (wTX: number, wTZ: number, wBX: number, wBZ: number, yT: number, yB: number) => {
      const xt = wTX / 2;
      const zt = wTZ / 2;
      const xb = wBX / 2;
      const zb = wBZ / 2;
      const v = [
        -xt, yT, zt, -xb, yB, zb, xb, yB, zb, -xt, yT, zt, xb, yB, zb, xt, yT, zt,
        xt, yT, -zt, xb, yB, -zb, -xb, yB, -zb, xt, yT, -zt, -xb, yB, -zb, -xt, yT, -zt,
        xt, yT, zt, xb, yB, zb, xb, yB, -zb, xt, yT, zt, xb, yB, -zb, xt, yT, -zt,
        -xt, yT, -zt, -xb, yB, -zb, -xb, yB, zb, -xt, yT, -zt, -xb, yB, zb, -xt, yT, zt
      ];
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
      g.computeVertexNormals();
      return g;
    };
    this.chuteGroup.add(new THREE.Mesh(makeHopper(0.96, 0.86, 0.58, 0.46, 2.05, 1.48), this.mats.chuteSteel));
    this.chuteGroup.add(new THREE.Mesh(makeHopper(0.93, 0.83, 0.555, 0.435, 2.03, 1.49), this.mats.ar400Liner));
    this.chuteGroup.add(new THREE.Mesh(makeHopper(0.58, 0.46, 0.58, 0.46, 1.48, 1.24), this.mats.chuteSteel));

    // Structural bolted mounting flange collars at hopper rim (y=2.05), mid transition (y=1.48), and throat (y=1.24)
    const fBoltGeo = new THREE.CylinderGeometry(0.0085, 0.0085, 0.026, 6);
    const addChuteFlange = (wX: number, wZ: number, y: number, rim: number, thick: number, withBolts: boolean) => {
      const fFront = new THREE.Mesh(new THREE.BoxGeometry(wX + rim * 2, thick, rim), this.mats.darkSteel);
      fFront.position.set(0, y, wZ / 2 + rim / 2);
      const fBack = new THREE.Mesh(new THREE.BoxGeometry(wX + rim * 2, thick, rim), this.mats.darkSteel);
      fBack.position.set(0, y, -(wZ / 2 + rim / 2));
      const fLeft = new THREE.Mesh(new THREE.BoxGeometry(rim, thick, wZ), this.mats.darkSteel);
      fLeft.position.set(-(wX / 2 + rim / 2), y, 0);
      const fRight = new THREE.Mesh(new THREE.BoxGeometry(rim, thick, wZ), this.mats.darkSteel);
      fRight.position.set(wX / 2 + rim / 2, y, 0);
      this.chuteGroup.add(fFront, fBack, fLeft, fRight);
      if (withBolts) {
        const nX = Math.max(3, Math.round(wX / 0.18));
        for (let i = 0; i <= nX; i++) {
          const bx = -wX / 2 + (wX * i) / nX;
          [-1, 1].forEach((sz) => {
            const b = new THREE.Mesh(fBoltGeo, this.mats.machined);
            b.position.set(bx, y + thick * 0.55, sz * (wZ / 2 + rim * 0.55));
            this.chuteGroup.add(b);
          });
        }
        const nZ = Math.max(2, Math.round(wZ / 0.18));
        for (let i = 1; i < nZ; i++) {
          const bz = -wZ / 2 + (wZ * i) / nZ;
          [-1, 1].forEach((sx) => {
            const b = new THREE.Mesh(fBoltGeo, this.mats.machined);
            b.position.set(sx * (wX / 2 + rim * 0.55), y + thick * 0.55, bz);
            this.chuteGroup.add(b);
          });
        }
      }
    };
    addChuteFlange(0.96, 0.86, 2.045, 0.055, 0.018, true);
    addChuteFlange(0.58, 0.46, 1.48, 0.048, 0.022, true);
    addChuteFlange(0.58, 0.46, 1.245, 0.036, 0.014, false);

    // Rubber dust-curtain strips with bolted steel retainer bars around chute throat exit
    [-0.232, 0.232].forEach((zs) => {
      const c = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.055, 0.008), this.mats.skirtRubber);
      c.position.set(0, 1.215, zs);
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.02, 0.008), this.mats.darkSteel);
      bar.position.set(0, 1.23, zs + Math.sign(zs) * 0.007);
      this.chuteGroup.add(c, bar);
      [-0.22, 0, 0.22].forEach((bx) => {
        const b = new THREE.Mesh(fBoltGeo, this.mats.machined);
        b.rotation.x = Math.PI / 2;
        b.position.set(bx, 1.23, zs + Math.sign(zs) * 0.012);
        this.chuteGroup.add(b);
      });
    });
    [-0.292, 0.292].forEach((xs) => {
      const c = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.055, 0.46), this.mats.skirtRubber);
      c.position.set(xs, 1.215, 0);
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.02, 0.46), this.mats.darkSteel);
      bar.position.set(xs + Math.sign(xs) * 0.007, 1.23, 0);
      this.chuteGroup.add(c, bar);
    });
    this.root.add(this.chuteGroup);
    this.tagPart(this.chuteGroup, 'skirtboard');
  }

  // ===========================================================================
  // CONTINUUM MASS-FLOW BURDEN & DEM KINEMATICS
  // ===========================================================================
  private beltSurfaceY(z: number, lx: number, sShift = 0): number {
    const az = Math.abs(z - sShift);
    const tf = troughAmtAt(lx);
    return Y_BELT_TOP + (az > S_KNUCKLE ? (az - S_KNUCKLE) * Math.tan(tf * TROUGH_A) : 0);
  }

  private getBulkDensity(): number {
    const culletFrac = Math.max(0, Math.min(1, this.env.culletRatio / 100));
    const moistFrac = Math.max(0, Math.min(1, this.env.moisture / 12));
    // Calibrated dry glass-batch bulk density: 1.40 t/m³ (0% cullet) -> 1.72 t/m³ (70% cullet)
    return (1400 + 457.14 * culletFrac) * (1 + 0.08 * moistFrac);
  }

  private computeStreamSlice(areaM2: number, lx: number, moistFrac: number, culletFrac: number): { w: number; hC: number } {
    if (areaM2 <= 1e-4) return { w: 0.04, hC: 0 };
    const inSkirt = smoothstep(0, 1, (SKIRT_LEN * 0.5 + 0.22 - Math.abs(lx)) / 0.22);
    const wMaxFree = 0.285; // stays strictly well inside pulley face & belt edges (zero edge overflow)
    const wMaxSkirt = SKIRT_Z_SEAL - 0.012;
    const wCap = wMaxFree * (1 - inSkirt) + wMaxSkirt * inSkirt;
    const areaRatio = Math.min(1.8, areaM2 / 0.022);
    const wSpread = (0.045 + Math.pow(areaRatio, 0.72) * 0.24) * (1.04 - moistFrac * 0.15 + culletFrac * 0.06);
    const w = Math.min(wCap, wSpread);
    const hC = Math.min(0.13, areaM2 / Math.max(0.06, 1.24 * w));
    return { w, hC };
  }

  private evalStreamTopY(lx: number, z: number, sShift = 0): number {
    const baseY = this.beltSurfaceY(z, lx, sShift);
    const kf = Math.max(0, Math.min(STREAM_BELT_NX - 1.0001, (lx - X_HEAD) / STREAM_DX));
    const k0 = Math.floor(kf);
    const frac = kf - k0;
    const w = this.streamHalfW[k0] * (1 - frac) + this.streamHalfW[k0 + 1] * frac;
    const hC = this.streamCrownH[k0] * (1 - frac) + this.streamCrownH[k0 + 1] * frac;
    if (hC <= 1e-4 || w <= 1e-4) return baseY;
    const u = (z - sShift) / w;
    if (Math.abs(u) >= 1) return baseY;
    return baseY + hC * Math.pow(1 - u * u, 1.25);
  }

  private initStream(): void {
    const rho = this.getBulkDensity();
    const qVol = ((this.env.feedRate * 1000) / 3600) / rho;
    const steadyA = qVol / Math.max(0.25, Math.abs(this.env.beltSpeed));
    for (let k = 0; k < STREAM_BELT_NX; k++) {
      const lx = X_HEAD + k * STREAM_DX;
      this.streamArea[k] = steadyA * smoothstep(-0.24, 0.16, lx);
    }
    this.updateStreamContinuum(0.016, 0);
  }

  /** Advance calm fine-sand continuum along the belt AND seamlessly around the CEMA parabolic discharge waterfall. */
  private updateStreamContinuum(dt: number, elapsed: number): void {
    const cx = this.conveyor.position.x;
    const culletFrac = Math.max(0, Math.min(1, this.env.culletRatio / 100));
    const moistFrac = Math.max(0, Math.min(1, this.env.moisture / 12));
    const rho = this.getBulkDensity();
    const vBelt = this.env.beltSpeed;
    const vAbs = Math.abs(vBelt);
    const qVol = vAbs > 0.04 ? ((this.env.feedRate * 1000) / 3600) / rho : 0;
    const chuteLx = -cx;

    const cflSteps = Math.max(1, Math.min(8, Math.ceil((vAbs * dt) / (STREAM_DX * 0.65))));
    const aDt = dt / cflSteps;
    const sigma = 0.16;
    let wSum = 0;
    for (let k = 0; k < STREAM_BELT_NX; k++) {
      const dx = X_HEAD + k * STREAM_DX - chuteLx;
      if (Math.abs(dx) < 0.42) wSum += Math.exp(-(dx * dx) / (2 * sigma * sigma)) * STREAM_DX;
    }
    wSum = Math.max(0.12, wSum);

    for (let s = 0; s < cflSteps; s++) {
      const courant = (vAbs * aDt) / STREAM_DX;
      if (vBelt >= 0) {
        for (let k = 0; k < STREAM_BELT_NX; k++) {
          const leftA = k > 0 ? this.streamArea[k - 1] : 0;
          this.streamAreaNext[k] = this.streamArea[k] - courant * (this.streamArea[k] - leftA);
        }
      } else {
        for (let k = 0; k < STREAM_BELT_NX; k++) {
          const rightA = k < STREAM_BELT_NX - 1 ? this.streamArea[k + 1] : 0;
          this.streamAreaNext[k] = this.streamArea[k] - courant * (this.streamArea[k] - rightA);
        }
      }
      for (let k = 0; k < STREAM_BELT_NX; k++) {
        const dx = X_HEAD + k * STREAM_DX - chuteLx;
        const src = Math.abs(dx) < 0.42 ? (qVol / wSum) * Math.exp(-(dx * dx) / (2 * sigma * sigma)) * aDt : 0;
        this.streamArea[k] = Math.max(0, Math.min(0.064, this.streamAreaNext[k] + src));
      }
    }

    // Update belt slice profiles & total live belt mass (kg)
    let totalVol = 0;
    for (let k = 0; k < STREAM_BELT_NX; k++) {
      const lx = X_HEAD + k * STREAM_DX;
      totalVol += this.streamArea[k] * STREAM_DX;
      const { w, hC } = this.computeStreamSlice(this.streamArea[k], lx, moistFrac, culletFrac);
      this.streamHalfW[k] = w;
      this.streamCrownH[k] = hC;
    }
    this.lastBedLoadKg = totalVol * rho;

    // Order stations in flow direction so the 18 parabolic waterfall stations append seamlessly to the active discharge end!
    const fwd = vBelt >= 0;
    let sArc = 0;
    let prevX = fwd ? X_HEAD : X_TAIL;
    let prevY = Y_BELT_TOP;

    for (let s = 0; s < STREAM_BELT_NX; s++) {
      const k = fwd ? s : STREAM_BELT_NX - 1 - s;
      const lx = X_HEAD + k * STREAM_DX;
      const w = this.streamHalfW[k];
      const hC = this.streamCrownH[k];
      const sShift = this.getBeltArcShift(lx, elapsed);
      const tf = troughAmtAt(lx);
      if (s > 0) sArc += Math.hypot(lx - prevX, Y_BELT_TOP - prevY);
      prevX = lx;
      prevY = Y_BELT_TOP;
      for (let j = 0; j < STREAM_NZ; j++) {
        const uNorm = j / (STREAM_NZ - 1);
        const u = -1 + uNorm * 2;
        const z = sShift + u * w;
        const az = Math.abs(u * w);
        const yBelt = Y_BELT_TOP + (az > S_KNUCKLE ? (az - S_KNUCKLE) * Math.tan(tf * TROUGH_A) : 0);
        const dome = Math.pow(Math.max(0, 1 - u * u), 1.25);
        const y = yBelt + hC * dome + (hC > 0.002 ? 0.001 : -0.016);
        const vIdx = s * STREAM_NZ + j;
        this.streamPos[vIdx * 3] = lx;
        this.streamPos[vIdx * 3 + 1] = y;
        this.streamPos[vIdx * 3 + 2] = z;
        this.streamUv[vIdx * 2] = uNorm;
        this.streamUv[vIdx * 2 + 1] = sArc * 2.8;
      }
    }

    // Exact CEMA discharge trajectory: wrap around curved pulley until g*cos(theta) = v^2/R, then launch tangentially!
    const endK = fwd ? STREAM_BELT_NX - 1 : 0;
    const endX = fwd ? X_TAIL : X_HEAD;
    const endW = this.streamHalfW[endK];
    const endH = this.streamCrownH[endK];
    const endShift = this.getBeltArcShift(endX, elapsed);
    const vLaunch = Math.max(0.08, vAbs);
    const dir = fwd ? 1 : -1;
    const R_WRAP = R_PULLEY_OUT + 0.002;
    const cosDetach = Math.min(1, (vLaunch * vLaunch) / (9.81 * R_WRAP));
    const thetaDetach = Math.acos(cosDetach); // 0° if v >= 1.46 m/s; up to ~88° when v < 0.3 m/s (never clips pulley!)
    const wrapSegs = thetaDetach > 0.05 ? Math.max(2, Math.min(9, Math.round((thetaDetach / (Math.PI * 0.5)) * 8))) : 0;
    const fallSegs = STREAM_FALL_NX - wrapSegs;
    const xD = endX + dir * R_WRAP * Math.sin(thetaDetach);
    const yD = Y_DRUM + R_WRAP * Math.cos(thetaDetach);
    const vxD = dir * vLaunch * Math.cos(thetaDetach);
    const vyD = -vLaunch * Math.sin(thetaDetach);
    const dropH = Math.max(0.05, yD - 0.05);
    let tMaxFall = (vyD + Math.sqrt(vyD * vyD + 2 * 9.81 * dropH)) / 9.81;

    // Solve exact parabolic impact with the inclined end deflector plate (if active and hit before y = 0.30)
    const defActive = dir > 0 ? this.tailDeflectorGroup.visible : this.headDeflectorGroup.visible;
    const plateSlope = 0.28 / 0.59; // dx / dy along inner AR400 liner
    const plateInvL = 1 / Math.hypot(0.28, 0.59);
    const ptTx = -dir * 0.28 * plateInvL; // downward-inward unit tangent along plate
    const ptTy = -0.59 * plateInvL;
    const ptNx = -dir * 0.59 * plateInvL; // inward unit normal (facing pulley)
    const ptNy = 0.28 * plateInvL;
    let tHit = Infinity;
    let xHit = 0;
    let yHit = 0;
    let vSlide0 = 0;
    let tLeavePlate = Infinity;
    let xExit = 0;
    let yExit = 0.3;
    let vxExit = 0;
    let vyExit = -1;
    const aSlide = 9.81 * (0.59 * plateInvL - 0.36 * 0.28 * plateInvL); // inclined-plane gravity minus Coulomb wall friction (μ=0.36)

    if (defActive && vAbs > 0.04 && endH > 0.002) {
      // Quadratic intersection: dir * (xD + vxD*t) = 3.30 + (yD + vyD*t - 0.5*g*t^2 - 0.30) * plateSlope
      const A = 0.5 * 9.81 * plateSlope;
      const B = dir * vxD - vyD * plateSlope;
      const C = dir * xD - (3.3 + (yD - 0.3) * plateSlope);
      const disc = B * B - 4 * A * C;
      if (disc >= 0) {
        const sqrtD = Math.sqrt(disc);
        const r1 = (-B - sqrtD) / (2 * A);
        const r2 = (-B + sqrtD) / (2 * A);
        const cand = r1 > 0.005 ? r1 : r2 > 0.005 ? r2 : Infinity;
        if (cand < tMaxFall) {
          const yc = yD + vyD * cand - 0.5 * 9.81 * cand * cand;
          if (yc >= 0.3 && yc <= 0.9) {
            tHit = cand;
            xHit = xD + vxD * tHit;
            yHit = yc;
            // Inelastic granular impact: dissipate normal velocity, keep tangential slide along plate minus friction
            const vyHit = vyD - 9.81 * tHit;
            const vnHit = vxD * ptNx + vyHit * ptNy;
            const vtHit = vxD * ptTx + vyHit * ptTy;
            vSlide0 = Math.max(0.28, vtHit - 0.36 * Math.abs(vnHit));
            const sToBot = (yHit - 0.3) / (0.59 * plateInvL);
            const dtSlide = (-vSlide0 + Math.sqrt(vSlide0 * vSlide0 + 2 * aSlide * sToBot)) / aSlide;
            tLeavePlate = tHit + dtSlide;
            const vExitMag = vSlide0 + aSlide * dtSlide;
            xExit = dir * 3.3;
            yExit = 0.3;
            vxExit = ptTx * vExitMag;
            vyExit = ptTy * vExitMag;
            // Recompute total fall duration so stream reaches floor cleanly after leaving bottom lip
            const dtPost = (vyExit + Math.sqrt(vyExit * vyExit + 2 * 9.81 * Math.max(0.05, yExit - 0.05))) / 9.81;
            tMaxFall = tLeavePlate + dtPost;
          }
        }
      }
    }

    for (let m = 1; m <= STREAM_FALL_NX; m++) {
      const s = STREAM_BELT_NX - 1 + m;
      const activeFall = vAbs > 0.04 && endH > 0.002;
      let cxFall = endX;
      let cyFall = Y_BELT_TOP;
      let nxF = 0;
      let nyF = 1;
      let hFall = 0;
      let wFall = 0.02;

      if (activeFall) {
        if (m <= wrapSegs) {
          // Clinging smoothly to the outer belt surface around the curved pulley face
          const theta = (m / wrapSegs) * thetaDetach;
          cxFall = endX + dir * R_WRAP * Math.sin(theta);
          cyFall = Y_DRUM + R_WRAP * Math.cos(theta);
          nxF = dir * Math.sin(theta);
          nyF = Math.cos(theta);
          hFall = endH;
          wFall = endW;
        } else {
          const f = (m - wrapSegs) / fallSegs;
          const t = f * tMaxFall;
          let vxF = vxD;
          let vyF = vyD - 9.81 * t;
          let spreadBoost = 0;

          if (t <= tHit) {
            // Phase 1: True CEMA free-fall parabola before hitting deflector plate
            cxFall = xD + vxD * t;
            cyFall = yD + vyD * t - 0.5 * 9.81 * t * t;
            if (cyFall > Y_DRUM - R_WRAP) {
              const dxC = cxFall - endX;
              const dyC = cyFall - Y_DRUM;
              const distC = Math.hypot(dxC, dyC);
              if (distC < R_WRAP && distC > 1e-5) {
                cxFall = endX + (dxC / distC) * R_WRAP;
                cyFall = Y_DRUM + (dyC / distC) * R_WRAP;
              }
            }
          } else if (t <= tLeavePlate) {
            // Phase 2: Granular stream sliding downward-inward along inclined AR400 deflector liner
            const dtS = t - tHit;
            const sDist = vSlide0 * dtS + 0.5 * aSlide * dtS * dtS;
            const vCur = vSlide0 + aSlide * dtS;
            cxFall = xHit + ptTx * sDist;
            cyFall = yHit + ptTy * sDist;
            vxF = ptTx * vCur;
            vyF = ptTy * vCur;
            spreadBoost = 0.09; // slight lateral spread upon impact against steel plate
          } else {
            // Phase 3: Detachment off bottom lip (y = 0.30 m) falling cleanly downward into pit
            const dtP = t - tLeavePlate;
            cxFall = xExit + vxExit * dtP;
            cyFall = yExit + vyExit * dtP - 0.5 * 9.81 * dtP * dtP;
            vxF = vxExit;
            vyF = vyExit - 9.81 * dtP;
            spreadBoost = 0.12;
          }

          const vMag = Math.hypot(vxF, vyF);
          nxF = (-vyF / vMag) * dir;
          nyF = (vxF / vMag) * dir;
          const feather = 1 - smoothstep(0.76, 1.0, f);
          hFall = Math.min(endH * 1.45, endH * (vLaunch / Math.max(0.22, vMag))) * feather;
          wFall = Math.min(0.44, endW * (1 + f * 0.08 + spreadBoost));
        }
      }

      sArc += Math.hypot(cxFall - prevX, cyFall - prevY);
      prevX = cxFall;
      prevY = cyFall;

      for (let j = 0; j < STREAM_NZ; j++) {
        const uNorm = j / (STREAM_NZ - 1);
        const u = -1 + uNorm * 2;
        const z = endShift + u * wFall;
        const dome = Math.pow(Math.max(0, 1 - u * u), 1.25);
        const thick = hFall * dome;
        const vIdx = s * STREAM_NZ + j;
        this.streamPos[vIdx * 3] = cxFall + nxF * thick;
        this.streamPos[vIdx * 3 + 1] = activeFall ? cyFall + nyF * thick : Y_BELT_TOP - 0.018;
        this.streamPos[vIdx * 3 + 2] = z;
        this.streamUv[vIdx * 2] = uNorm;
        this.streamUv[vIdx * 2 + 1] = sArc * 2.8;
      }
    }

    this.streamGeo.attributes.position.needsUpdate = true;
    this.streamGeo.attributes.uv.needsUpdate = true;
    if ((this.streamNormTick++ % 3) === 0) {
      this.streamGeo.computeVertexNormals();
    }

    this.syncMaterialStreamVisuals();
  }

  private spawnInChute(i: number, rndY = false): void {
    const flowNorm = Math.max(0.1, Math.min(1, this.env.feedRate / 150));
    const spreadScale = 0.26 + 0.46 * Math.sqrt(flowNorm);
    const y = rndY ? 1.04 + Math.random() * 0.86 : 1.72 + Math.random() * 0.18;
    const t = Math.max(0, Math.min(1, (y - 1.48) / 0.57));
    this.px[i] = (Math.random() - 0.5) * 2 * (0.16 + t * 0.11) * spreadScale;
    this.py[i] = y;
    this.pz[i] = (Math.random() - 0.5) * 2 * (0.14 + t * 0.11) * spreadScale;
    this.vx[i] = this.env.beltSpeed * 0.35 + (Math.random() - 0.5) * 0.03;
    this.vy[i] = -(0.55 + flowNorm * 0.45) - Math.random() * 0.18;
    this.vz[i] = (Math.random() - 0.5) * 0.025;
    this.pStateArr[i] = 0;
    this.floorAge[i] = 0;
    if (i >= N_SAND) {
      const ci = i - N_SAND;
      this.wx[ci] = (Math.random() - 0.5) * 1.6;
      this.wy[ci] = (Math.random() - 0.5) * 1.6;
      this.wz[ci] = (Math.random() - 0.5) * 1.6;
    }
  }

  private initDEM(): void {
    const flowNorm = Math.max(0.08, Math.min(1, this.env.feedRate / 150));
    const initActive = Math.round(MAX_ACTIVE_DEM * flowNorm);
    const initCullet = Math.min(N_CULLET, Math.round(initActive * (this.env.culletRatio / 100)));
    const initSand = Math.min(N_SAND, initActive - initCullet);
    this.prevActiveSand = initSand;
    this.prevActiveCullet = initCullet;

    for (let i = 0; i < N_TOTAL; i++) {
      const isC = i >= N_SAND;
      this.scArr[i] = isC ? 0.65 + Math.random() * 0.5 : 0.65 + Math.random() * 0.5;
      this.rad[i] = (isC ? 0.008 : 0.0045) * this.scArr[i];
      this.layerFrac[i] = Math.random();
      if (isC) {
        const ci = i - N_SAND;
        this.qx[ci] = 0;
        this.qy[ci] = 0;
        this.qz[ci] = 0;
        this.qw[ci] = 1;
      }
      const r = Math.random();
      if (r < 0.74) {
        const lx = -0.15 + Math.random() * (X_TAIL + 0.15);
        const kf = Math.max(0, Math.min(STREAM_BELT_NX - 1.0001, (lx - X_HEAD) / STREAM_DX));
        const hw = Math.max(0.09, this.streamHalfW[Math.floor(kf)] * 0.9);
        const u = (Math.random() + Math.random() - 1) * hw;
        this.px[i] = lx;
        this.pz[i] = u;
        this.py[i] = this.evalStreamTopY(lx, u, 0) + this.rad[i] * 0.6 + this.layerFrac[i] * 0.006;
        this.vx[i] = this.env.beltSpeed;
        this.vy[i] = 0;
        this.vz[i] = 0;
        this.pStateArr[i] = 1;
      } else if (r < 0.88) {
        const tFall = Math.random() * 0.41;
        const hw = Math.max(0.09, this.streamHalfW[STREAM_BELT_NX - 1] * 0.9);
        const z = (Math.random() + Math.random() - 1) * hw;
        this.px[i] = X_TAIL + this.env.beltSpeed * tFall;
        this.py[i] = Y_BELT_TOP + 0.015 - 0.5 * 9.81 * tFall * tFall;
        this.pz[i] = z;
        this.vx[i] = this.env.beltSpeed;
        this.vy[i] = -9.81 * tFall;
        this.vz[i] = 0;
        this.pStateArr[i] = 2;
      } else {
        this.spawnInChute(i, true);
      }
    }
  }

  private emitSmoke(x: number, y: number, z: number, isSteam = false): void {
    this.smokeActive = true;
    const idx = this.smokeCur++ % NUM_SMOKE;
    const s = this.smokePool[idx];
    s.x = x + (Math.random() - 0.5) * 0.08;
    s.y = y;
    s.z = z + (Math.random() - 0.5) * 0.08;
    s.vx = (Math.random() - 0.5) * (isSteam ? 0.12 : 0.16);
    s.vy = (isSteam ? 0.36 : 0.45) + Math.random() * 0.35;
    s.vz = (Math.random() - 0.5) * (isSteam ? 0.12 : 0.16);
    s.life = 0;
    s.max = (isSteam ? 1.05 : 0.85) + Math.random() * 0.6;
    s.steam = isSteam;
    this.smokeMesh.setColorAt(idx, isSteam ? this.steamCol : this.smokeCol);
    if (this.smokeMesh.instanceColor) this.smokeMesh.instanceColor.needsUpdate = true;
  }

  private emitSpark(x: number, y: number, z: number, dx = 0): void {
    this.sparkActive = true;
    const p = this.sparkPool[this.sparkCur++ % NUM_SPARKS];
    p.x = x;
    p.y = y;
    p.z = z;
    p.vx = dx + (Math.random() - 0.5) * 1.4;
    p.vy = 0.45 + Math.random() * 1.2;
    p.vz = (Math.random() - 0.5) * 1.1;
    p.life = 0;
    p.max = 0.25 + Math.random() * 0.25;
  }

  private getBeltArcShift(x: number, elapsed: number): number {
    let s = 0;
    if (this.faults.active === 'tail_skew') {
      const diffMM = this.faults.tail_skew.dxR - this.faults.tail_skew.dxL;
      const driftSign = -Math.sign(diffMM);
      const mag = Math.min(0.072, (Math.abs(diffMM) / 80) * 0.072);
      const uTail = Math.max(0, Math.min(1, (x - X_HEAD) / L_CC));
      s = driftSign * mag * (0.18 + 0.82 * uTail);
    } else if (this.faults.active === 'head_wear') {
      const wN = this.faults.head_wear.sev / 100;
      const uHead = Math.max(0, Math.min(1, (X_TAIL - x) / L_CC));
      s =
        this.faults.head_wear.profile === 'asym'
          ? -0.068 * wN * (0.25 + 0.75 * uHead)
          : Math.sin(elapsed * 1.45 - x * 0.4) * (0.048 * wN) * (0.25 + 0.75 * uHead);
    } else if (this.faults.active === 'mis') {
      const maxShift = (this.faults.mis.sev / 100) * 0.072 * this.faults.mis.dir;
      const bow = Math.cos(Math.min(1, Math.abs(x) / 3.0) * (Math.PI / 2));
      s = maxShift * (0.19 + 0.81 * bow);
    } else if (this.faults.active === 'skirt_ride') {
      const maxShift = (this.faults.skirt_ride.sev / 100) * 0.088 * this.faults.skirt_ride.dir;
      const bow = Math.cos(Math.min(1, Math.abs(x) / 3.0) * (Math.PI / 2));
      s = maxShift * (0.18 + 0.82 * bow);
    } else if (this.faults.active === 'guide') {
      const vAbs = Math.abs(this.env.beltSpeed);
      const amp = (this.faults.guide.front && this.faults.guide.back ? 0.07 : 0.048) * Math.min(1, 0.35 + vAbs / 1.25);
      s = Math.sin(elapsed * 1.15 - x * 0.35) * amp;
    }
    const maxAbs = this.faults.active === 'skirt_ride' ? 0.088 : 0.072;
    return Math.max(-maxAbs, Math.min(maxAbs, s));
  }

  private getDeflectorInnerAbsX(y: number): number {
    // Inner AR400 wear liner surface (SP81515010: y = 0.30..0.89 m, x = 3.30..3.58 m)
    return 3.3 + Math.max(0, y - 0.3) * (0.28 / 0.59);
  }

  private sampleRailLateralHunt(xWorld: number): number {
    if (this.faults.active !== 'rail') return 0;
    const sev = this.faults.rail.sev / 100;
    // Mathematically bounded within double-flanged wheel clearance (±12 mm to intact outer rail face)
    // so the wheel flange kisses the worn inner rail face and NEVER penetrates either rail head.
    const maxLat = sev * 0.0108; // up to ±10.8 mm exact zero-penetration envelope
    // k = 2.356 rad/m -> k * WHEELBASE (4.0 m) = 3*PI (exact anti-phase between front & rear axles for authentic zigzag yaw)
    const wave = (Math.sin(xWorld * 2.356) + 0.18 * Math.sin(xWorld * 4.712 + 0.7)) / 1.18;
    let lat = 0;
    if (this.faults.rail.side === 'left') {
      // Only left (-Z) inner rail face worn: hunts between -maxLat and 0
      lat = -Math.abs(wave) * maxLat;
    } else if (this.faults.rail.side === 'right') {
      // Only right (+Z) inner rail face worn: hunts between 0 and +maxLat
      lat = Math.abs(wave) * maxLat;
    } else {
      // Both inner rail faces worn: crisp alternating zigzag hunting between -maxLat and +maxLat
      lat = wave * maxLat;
    }
    return Math.max(-0.0108, Math.min(0.0108, lat));
  }

  private evalReturnLift(x: number): number {
    const pts = [{ x: X_HEAD, l: 0 }];
    if (!(this.faults.active === 'ret' && this.faults.ret.miss[0])) pts.push({ x: TENS_X, l: LIFT_1 });
    if (!(this.faults.active === 'ret' && this.faults.ret.miss[1])) pts.push({ x: RET_MID_X, l: LIFT_2 });
    if (!(this.faults.active === 'ret' && this.faults.ret.miss[2])) pts.push({ x: RET_TAIL_X, l: LIFT_3 });
    pts.push({ x: X_TAIL, l: 0 });
    for (let i = 0; i < pts.length - 1; i++) {
      if (x >= pts[i].x && x <= pts[i + 1].x) {
        const t = (x - pts[i].x) / (pts[i + 1].x - pts[i].x);
        return pts[i].l + t * (pts[i + 1].l - pts[i].l);
      }
    }
    return 0;
  }

  private evalReturnSag(x: number, elapsed: number): number {
    if (this.faults.active !== 'ret') return 0;
    const supports = [X_HEAD];
    if (!this.faults.ret.miss[0]) supports.push(TENS_X);
    if (!this.faults.ret.miss[1]) supports.push(RET_MID_X);
    if (!this.faults.ret.miss[2]) supports.push(RET_TAIL_X);
    supports.push(X_TAIL);
    let xL = X_HEAD;
    let xR = X_TAIL;
    for (let i = 0; i < supports.length - 1; i++) {
      if (x >= supports[i] && x <= supports[i + 1]) {
        xL = supports[i];
        xR = supports[i + 1];
        break;
      }
    }
    const L = xR - xL;
    if (L <= 2.15) return 0;
    const maxSag = (162 * L * L) / (8 * 1550);
    const u = (x - xL) / L;
    const shape = 4 * u * (1 - u);
    const flap = Math.abs(this.env.beltSpeed) > 0.05 ? 0.008 * Math.sin(elapsed * 14 - x * 2.5) * shape : 0;
    return Math.max(0, maxSag * shape + flap);
  }

  private updateBeltGeometry(elapsed: number, force = false): void {
    const f = this.faults.active;
    const sopOut = this.lastSopEval;
    const sopBeltLift = this.sop.active && sopOut ? sopOut.beltHeadLiftM : 0;
    const sopTailLift = this.sop.active && sopOut ? sopOut.beltTailLiftM : 0;
    const sopCarryLift = this.sop.active && sopOut ? sopOut.beltCarryLiftM : 0;
    const sopRetLift = this.sop.active && sopOut ? sopOut.beltRetLiftM : 0;
    const sopSpliceBridge = this.sop.active && sopOut ? sopOut.beltSpliceBridgeT : 0;
    const sopTailSlack = this.sop.active && sopOut ? sopOut.tailSlackM : 0;
    const isDynamic =
      f === 'mis' ||
      f === 'skirt_ride' ||
      f === 'guide' ||
      (f === 'head_wear' && this.faults.head_wear.profile === 'concave') ||
      (f === 'ret' && Math.abs(this.env.beltSpeed) > 0.05);

    if (isDynamic && !force && this.lastBeltGeoT >= 0 && elapsed - this.lastBeltGeoT < 0.032) {
      return;
    }

    const key = isDynamic
      ? ''
      : `${f}|${Math.round(sopTailSlack * 1500)}|${Math.round(sopBeltLift * 1500)}|${Math.round(sopTailLift * 1500)}|${Math.round(sopCarryLift * 1500)}|${Math.round(sopRetLift * 1500)}|${Math.round(sopSpliceBridge * 1500)}|${this.faults.tail_skew.dxL}|${this.faults.tail_skew.dxR}|${this.faults.head_wear.sev}|${this.faults.head_wear.profile}|${this.faults.hard_batch.bogie}|${this.faults.hard_batch.zMM}|${this.faults.hard_batch.sev}|${this.faults.ret.preset}`;

    if (!isDynamic && !force && key === this.lastBeltGeoKey) {
      return;
    }
    this.lastBeltGeoKey = key;
    this.lastBeltGeoT = elapsed;

    const pos = this.beltObj.geo.attributes.position;
    const rings = this.beltObj.rings;
    const isSkew = this.faults.active === 'tail_skew';
    const dxL = (isSkew ? this.faults.tail_skew.dxL * 0.001 : 0) - sopTailSlack;
    const dxR = (isSkew ? this.faults.tail_skew.dxR * 0.001 : 0) - sopTailSlack;
    const dxTailAvg = (dxL + dxR) * 0.5;
    const yawRad = Math.atan2(dxR - dxL, FRAME_W);
    const cosY = Math.cos(yawRad);
    const sinY = Math.sin(yawRad);
    const rIn = DRUM_R + BELT_CLEAR;
    const rOut = DRUM_R + BELT_CLEAR + BELT_THICK;

    const hb = this.faults.hard_batch;
    const isHB = this.faults.active === 'hard_batch';
    const moundX = hb.bogie === 'front' ? -WHEELBASE / 2 : WHEELBASE / 2;
    const moundZ = hb.zMM * 0.001;
    const penM = isHB ? Math.max(0, hb.apexY - (Y_RET_UNDER + this.evalReturnLift(moundX))) : 0;

    for (let i = 0; i < rings.length; i++) {
      const r = rings[i];
      const baseV = i * RING_VERTS;
      const sShift = this.getBeltArcShift(r.x, elapsed);
      const lift = r.zone === 'bottom' ? this.evalReturnLift(r.x) : 0;
      const sag = r.zone === 'bottom' ? this.evalReturnSag(r.x, elapsed) : 0;
      const baseY = r.zone === 'bottom' ? Math.max(Y_CROSSBEAM + 0.004 + BELT_CLEAR + BELT_THICK, r.y + lift - sag) : r.y;

      for (let k = 0; k <= W_SEGS; k++) {
        const sOrig = -BELT_HALF_W + (k / W_SEGS) * (2 * BELT_HALF_W);
        let xIn: number;
        let yIn: number;
        let zIn: number;
        let xOut: number;
        let yOut: number;
        let zOut: number;

        if (r.zone === 'tail') {
          const zLocal = Math.max(-0.468, Math.min(0.468, sOrig + sShift));
          const ang = r.ang ?? 0;
          const ca = Math.cos(ang);
          const sa = Math.sin(ang);
          const lxIn = ca * rIn;
          const lxOut = ca * rOut;
          const tailClear = sopTailLift > 0 ? sopTailLift * Math.max(0, (sa * rIn + DRUM_R) / (2 * DRUM_R)) : 0;
          const tailOpenX = sopTailLift > 0 ? sopTailLift * 0.45 * Math.max(0, ca) : 0;
          xIn = X_TAIL + dxTailAvg + lxIn * cosY + zLocal * sinY + tailOpenX;
          zIn = -lxIn * sinY + zLocal * cosY;
          yIn = Y_DRUM + sa * rIn + tailClear;
          xOut = X_TAIL + dxTailAvg + lxOut * cosY + zLocal * sinY + tailOpenX;
          zOut = -lxOut * sinY + zLocal * cosY;
          yOut = Y_DRUM + sa * rOut + tailClear;
        } else if (r.zone === 'top') {
          const distSplice = Math.abs(r.x - 1.20);
          const bridgeW =
            sopSpliceBridge > 0
              ? (distSplice <= 0.62 ? 1 : 1 - smoothstep(0.62, 1.55, distSplice)) * sopSpliceBridge
              : 0;
          const tp = evalTrough(sOrig + sShift, r.tf * (1 - bridgeW));
          const uT = smoothstep(0, 1, (r.x - (X_TAIL - 0.65)) / 0.65);
          const skewX = uT * (dxTailAvg + tp.z * sinY);
          const headClear = sopBeltLift > 0 ? smoothstep(X_HEAD + 0.85, X_HEAD, r.x) * sopBeltLift : 0;
          const tailClear = sopTailLift > 0 ? smoothstep(X_TAIL - 0.85, X_TAIL, r.x) * sopTailLift : 0;
          const carryClear = sopCarryLift > 0 ? Math.exp(-((r.x + 0.6) * (r.x + 0.6)) / 0.36) * sopCarryLift : 0;
          const bridgeLift = bridgeW * (1.212 - Y_BASE);
          xIn = r.x + skewX;
          xOut = r.x + skewX;
          zIn = tp.z + tp.nz * BELT_CLEAR;
          yIn = tp.y + tp.ny * BELT_CLEAR + headClear + tailClear + carryClear + bridgeLift;
          zOut = tp.z + tp.nz * (BELT_CLEAR + BELT_THICK);
          yOut = tp.y + tp.ny * (BELT_CLEAR + BELT_THICK) + headClear + tailClear + carryClear + bridgeLift;
          if (f === 'skirt_ride' && sopSpliceBridge <= 0.001) {
            const srDir = this.faults.skirt_ride.dir;
            const srSev = this.faults.skirt_ride.sev / 100;
            const xEnv = smoothstep(SKIRT_LEN * 0.5 + 0.55, SKIRT_LEN * 0.5 - 0.12, Math.abs(r.x));
            const uWing = smoothstep(0.12, BELT_HALF_W, sOrig * srDir);
            const climbFrac = smoothstep(0.15, 1.0, srSev);
            const wClimb = xEnv * uWing * climbFrac;
            if (wClimb > 1e-4) {
              const flutter = Math.abs(this.env.beltSpeed) > 0.05 ? 0.005 * Math.sin(elapsed * 9.5 - r.x * 2.4) : 0;
              const targetY = SKIRT_Y_TOP + 0.012 + flutter;
              const lift = Math.max(0, (targetY - yIn) * Math.pow(uWing, 0.72) * xEnv * climbFrac);
              yIn += lift;
              // Constrain rising belt wing strictly on the INNER (material-facing / front) face of the skirtboard
              const skirtInnerZ = SKIRT_Z_SEAL + Math.max(0, yIn - SKIRT_Y_SEAL) * Math.tan(SKIRT_ANGLE) - 0.012;
              const curZInAbs = zIn * srDir;
              if (curZInAbs > skirtInnerZ) {
                const clampBlend = smoothstep(0.0, 0.5, xEnv) * smoothstep(0.0, 0.2, climbFrac);
                const clampedZAbs = curZInAbs + (skirtInnerZ - curZInAbs) * clampBlend;
                zIn = srDir * clampedZAbs;
              }
              // Offset top rubber face inward along the inner skirtboard normal so zero steel z-fighting occurs
              const wallBlend = Math.min(1, uWing * 1.35) * xEnv * climbFrac;
              const crestT = smoothstep(SKIRT_Y_TOP - 0.004, SKIRT_Y_TOP + 0.012, yIn);
              const targetNz = -srDir * (Math.cos(SKIRT_ANGLE) * (1 - crestT) + 0.55 * crestT);
              const targetNy = Math.sin(SKIRT_ANGLE) * (1 - crestT) + 0.835 * crestT;
              const finalNz = tp.nz * (1 - wallBlend) + targetNz * wallBlend;
              const finalNy = tp.ny * (1 - wallBlend) + targetNy * wallBlend;
              const nLen = Math.hypot(finalNz, finalNy) || 1;
              zOut = zIn + (finalNz / nLen) * BELT_THICK;
              yOut = yIn + (finalNy / nLen) * BELT_THICK;
            }
          }
        } else if (r.zone === 'bottom') {
          const zFlat = Math.max(-0.468, Math.min(0.468, sOrig + sShift * 0.72));
          const uT = smoothstep(0, 1, (r.x - (X_TAIL - 0.65)) / 0.65);
          const skewX = uT * (dxTailAvg + zFlat * sinY);
          let hbLift = 0;
          if (penM > 0) {
            const dxH = r.x - moundX;
            const dzH = zFlat - moundZ;
            hbLift = penM * Math.exp(-(dxH * dxH) / 0.045 - (dzH * dzH) / 0.025);
          }
          const retPropLift = sopRetLift > 0 ? Math.exp(-((r.x + 0.1) * (r.x + 0.1)) / 0.36) * sopRetLift : 0;
          xIn = r.x + skewX;
          xOut = r.x + skewX;
          zIn = zFlat;
          zOut = zFlat;
          yIn = baseY + hbLift + retPropLift - BELT_CLEAR;
          yOut = baseY + hbLift + retPropLift - (BELT_CLEAR + BELT_THICK);
        } else {
          const zFlat = Math.max(-0.468, Math.min(0.468, sOrig + sShift * 0.65));
          const headClear = sopBeltLift > 0 ? sopBeltLift * Math.max(0, (r.y - (Y_DRUM - DRUM_R)) / (2 * DRUM_R)) : 0;
          const headOpenX = sopBeltLift > 0 ? sopBeltLift * 0.45 * Math.max(0, -r.nx) : 0;
          xIn = r.x + r.nx * BELT_CLEAR - headOpenX;
          xOut = r.x + r.nx * (BELT_CLEAR + BELT_THICK) - headOpenX;
          zIn = zFlat;
          zOut = zFlat;
          yIn = r.y + r.ny * BELT_CLEAR + headClear;
          yOut = r.y + r.ny * (BELT_CLEAR + BELT_THICK) + headClear;
        }
        pos.setXYZ(baseV + k, xOut, yOut, zOut);
        pos.setXYZ(baseV + (W_SEGS + 1) + (W_SEGS - k), xIn, yIn, zIn);
      }
    }
    pos.needsUpdate = true;
    this.beltObj.geo.computeVertexNormals();
  }

  private stepDEM(dt: number, elapsed: number): void {
    if (
      this.sop.active &&
      this.lastSopEval?.lotoLocked &&
      !this.lastSopEval.completeTestRun
    ) {
      return;
    }
    // Sleep particle DEM & stream mesh updates once belt + shuttle are locked stationary and discharge grains have settled
    const beltStopped = Math.abs(this.env.beltSpeed) < 0.002 && Math.abs(this.env.shuttleVel) < 0.002;
    const demKey = `${this.env.feedRate}|${this.env.culletRatio}|${Math.round(this.env.moisture * 5)}|${Math.round(this.env.matTemp)}|${this.renderMode}|${this.faults.active}`;
    if (beltStopped) {
      this.demIdleSec += dt;
      if (this.demIdleSec > 1.15 && demKey === this.lastDemIdleKey) {
        return;
      }
    } else {
      this.demIdleSec = 0;
    }
    this.lastDemIdleKey = demKey;

    // Advance smooth calm fine-sand continuum + parabolic waterfall first
    this.updateStreamContinuum(dt, elapsed);

    const flowNorm = Math.max(0.06, Math.min(1, this.env.feedRate / 150));
    const activeTotal = Math.round(MAX_ACTIVE_DEM * flowNorm);
    const activeCullet = Math.min(N_CULLET, Math.round(activeTotal * (this.env.culletRatio / 100)));
    const activeSand = Math.min(N_SAND, activeTotal - activeCullet);

    // Newly activated particles when increasing Feed Rate enter strictly from the top of the hopper chute
    for (let i = this.prevActiveSand; i < activeSand; i++) this.spawnInChute(i, false);
    for (let ci = this.prevActiveCullet; ci < activeCullet; ci++) this.spawnInChute(N_SAND + ci, false);
    this.prevActiveSand = activeSand;
    this.prevActiveCullet = activeCullet;

    this.sandMesh.count = activeSand;
    this.culletMesh.count = activeCullet;

    // Visually darken & dampen silica sand color/roughness proportionally with moisture (or FLIR thermal tint)
    this.syncMaterialStreamVisuals();

    const cx = this.conveyor.position.x;
    const vBeltWorld = this.env.beltSpeed + this.env.shuttleVel;
    const vBeltAbs = Math.abs(this.env.beltSpeed);
    const muBelt = 0.68 + Math.min(0.32, this.env.moisture * 0.025);
    const skirtWear = this.partState.skirtboard.wear;
    const tanSkirt = Math.tan(SKIRT_ANGLE);
    // Wet carryback adhesion probability scales cleanly above the 3.0% moisture threshold (saturates near 10%+)
    const excessMoistDem = this.env.moisture > 3.0 ? Math.min(1, (this.env.moisture - 3.0) / 7.0) : 0;
    const stickProb = excessMoistDem * 0.44;

    const isSkew = this.faults.active === 'tail_skew';
    const dxL = isSkew ? this.faults.tail_skew.dxL * 0.001 : 0;
    const dxR = isSkew ? this.faults.tail_skew.dxR * 0.001 : 0;
    const tailXCur = X_TAIL + (dxL + dxR) * 0.5;
    const yawRad = Math.atan2(dxR - dxL, FRAME_W);
    const cosY = Math.cos(yawRad);
    const sinY = Math.sin(yawRad);

    // Calm laminar O(N) integration (2 substeps for fast gravity drops, zero chaos or wild scatter)
    const subSteps = dt > 0.018 ? 2 : 1;
    const h = dt / subSteps;

    for (let step = 0; step < subSteps; step++) {
      for (let pass = 0; pass < 2; pass++) {
        const st = pass === 0 ? 0 : N_SAND;
        const en = pass === 0 ? activeSand : N_SAND + activeCullet;
        for (let i = st; i < en; i++) {
          const isC = i >= N_SAND;
          const state = this.pStateArr[i];

          // State 3: Sticky wet carryback riding underside return strand toward return rollers & bottom frame
          if (state === 3) {
            this.px[i] += (-this.env.beltSpeed + this.env.shuttleVel) * h;
            const lxC = this.px[i] - cx;
            this.py[i] = Y_RET_UNDER + this.evalReturnLift(lxC) - this.evalReturnSag(lxC, elapsed) - this.rad[i];

            const nearReturnRoller =
              (this.returnRollers[0].visible && Math.abs(lxC - TENS_X) < 0.08) ||
              (this.returnRollers[1].visible && Math.abs(lxC - RET_MID_X) < 0.08) ||
              (this.returnRollers[2].visible && Math.abs(lxC - RET_TAIL_X) < 0.08);
            const nearScraperOrBrush = Math.abs(lxC - 0.3) < 0.06 || Math.abs(lxC - (X_HEAD + 0.32)) < 0.07;
            const dropRate = nearReturnRoller
              ? 1.9 * h
              : nearScraperOrBrush
                ? 2.6 * h
                : this.env.moisture <= 3.0
                  ? 3.2 * h
                  : 0.25 * h;

            if (lxC < X_HEAD + 0.02 || lxC > tailXCur - 0.02 || (vBeltAbs > 0.04 && Math.random() < dropRate)) {
              this.pStateArr[i] = 2;
              this.vy[i] = -0.35 - Math.random() * 0.2;
              this.vx[i] = this.env.shuttleVel - this.env.beltSpeed * 0.12;
              this.vz[i] = (Math.random() - 0.5) * 0.06;
            }
            continue;
          }

          // State 1: Calm, settled batch grains & glass cullet gliding smoothly with the fine-sand stream
          if (state === 1) {
            const lx = this.px[i] - cx;
            const sShift = this.getBeltArcShift(lx, elapsed);
            const tf = troughAmtAt(lx);
            const kf = Math.max(0, Math.min(STREAM_BELT_NX - 1, Math.floor((lx - X_HEAD) / STREAM_DX)));
            const streamW = Math.max(0.08, this.streamHalfW[kf]);

            // Smooth traction lock to belt speed (calm cohesive mat)
            const dvx = vBeltWorld - this.vx[i];
            const maxA = muBelt * 28.0 * h;
            this.vx[i] += Math.abs(dvx) <= maxA ? dvx : Math.sign(dvx) * maxA;

            // Gentle, heavily-damped centering inside active stream width (zero wild bouncing or side-spraying)
            const zRel = this.pz[i] - sShift;
            if (Math.abs(zRel) > streamW * 0.94) {
              this.vz[i] -= Math.sign(zRel) * 3.2 * h;
            } else if (Math.abs(zRel) > S_KNUCKLE && tf > 0.05) {
              this.vz[i] -= Math.sign(zRel) * 9.81 * Math.sin(tf * TROUGH_A) * 0.18 * h;
            }
            this.vz[i] *= Math.max(0, 1 - 18 * h);

            this.px[i] += this.vx[i] * h;
            this.pz[i] += this.vz[i] * h;

            const newLx = this.px[i] - cx;
            const targetY =
              this.evalStreamTopY(newLx, this.pz[i], sShift) +
              this.rad[i] * 0.65 +
              this.layerFrac[i] * 0.006 +
              this.faults.bounceY;
            this.py[i] += (targetY - this.py[i]) * Math.min(1, 22 * h);
            this.vy[i] = 0;

            // Skirtboard lateral wall containment
            if (Math.abs(newLx) <= SKIRT_LEN * 0.5) {
              const wZ = SKIRT_Z_SEAL + Math.max(0, this.py[i] - SKIRT_Y_SEAL) * tanSkirt - this.rad[i];
              if (Math.abs(this.pz[i]) > wZ) {
                const lowSideLeak =
                  Math.abs(sShift) > 0.045 && Math.sign(this.pz[i]) === -Math.sign(sShift) && Math.random() < 0.08;
                const srLeak =
                  this.faults.active === 'skirt_ride' &&
                  this.faults.skirt_ride.sev >= 35 &&
                  Math.sign(this.pz[i]) === this.faults.skirt_ride.dir &&
                  Math.random() < 0.14 * (this.faults.skirt_ride.sev / 100);
                const wearLeak = skirtWear > 80 && !isC && Math.random() < 0.025;
                if (!lowSideLeak && !srLeak && !wearLeak) {
                  this.pz[i] = Math.sign(this.pz[i]) * wZ;
                  this.vz[i] = 0;
                } else if (srLeak) {
                  this.vz[i] = this.faults.skirt_ride.dir * (0.28 + Math.random() * 0.26);
                }
              }
            }

            // Calm, tight laminar parabolic launch right off the discharge pulley tangent!
            const pastTail = newLx > tailXCur + this.pz[i] * sinY;
            const pastHead = newLx < X_HEAD;
            if (pastTail || pastHead) {
              this.pStateArr[i] = 2;
              this.vy[i] = -0.04;
              this.vz[i] *= 0.2;
            }
            continue;
          }

          // States 0 (Calm Chute Funnel Pour) & 2 (Laminar Parabolic Discharge / Dropped Carryback)
          const prevPy = this.py[i];
          this.vy[i] -= 9.81 * h;
          this.px[i] += this.vx[i] * h;
          this.py[i] += this.vy[i] * h;
          this.pz[i] += this.vz[i] * h;
          const lx = this.px[i] - cx;

          // Fixed overhead feed chute + rubber boot confinement (seamless down into skirtboard pocket)
          if (state === 0 && this.py[i] >= SKIRT_Y_SEAL + 0.03 && this.py[i] <= 2.08) {
            const tC = Math.max(0, Math.min(1, (this.py[i] - 1.48) / 0.57));
            const mX = 0.25 + tC * 0.16 - this.rad[i];
            const mZ = 0.2 + tC * 0.16 - this.rad[i];
            if (Math.abs(this.px[i]) > mX) {
              this.px[i] = Math.sign(this.px[i]) * mX;
              this.vx[i] *= -0.1;
            }
            if (Math.abs(this.pz[i]) > mZ) {
              this.pz[i] = Math.sign(this.pz[i]) * mZ;
              this.vz[i] *= -0.1;
            }
          }

          // Impermeable swept top-belt catch for falling chute grains (zero center-belt leakage)
          if (state === 0 && lx >= X_HEAD && lx <= tailXCur + this.pz[i] * sinY) {
            const sShift = this.getBeltArcShift(lx, elapsed);
            const tf = troughAmtAt(lx);
            const leftEdgeZ = evalTrough(-BELT_HALF_W + sShift, tf).z;
            const rightEdgeZ = evalTrough(BELT_HALF_W + sShift, tf).z;
            if (this.pz[i] >= leftEdgeZ && this.pz[i] <= rightEdgeZ) {
              const beltFloorY = this.beltSurfaceY(this.pz[i], lx, sShift) + this.rad[i] + this.faults.bounceY;
              const landY = this.evalStreamTopY(lx, this.pz[i], sShift) + this.rad[i] * 0.65 + this.faults.bounceY;
              if (prevPy >= beltFloorY - 0.18 && this.py[i] <= landY) {
                this.py[i] = landY;
                this.vy[i] = 0;
                this.pStateArr[i] = 1;
                this.vx[i] = vBeltWorld * 0.7 + this.vx[i] * 0.3;
                this.vz[i] = (Math.random() - 0.5) * 0.035;
                continue;
              }
            }
          }

          // Pulley drum wrap & wet carryback adhesion + bottom crossbeam interaction + end deflector plates
          if (state === 2 && Math.abs(this.pz[i]) <= 0.48 + this.rad[i]) {
            const curLx = this.px[i] - cx;
            // End discharge deflector plate granular impact + inclined-plane slide (SP81515010: y = 0.30..0.90 m)
            if (Math.abs(curLx) > 3.26 && this.py[i] >= 0.3 && this.py[i] <= 0.9) {
              const dirP = curLx > 0 ? 1 : -1;
              const defActive = dirP > 0 ? this.tailDeflectorGroup.visible : this.headDeflectorGroup.visible;
              if (defActive) {
                const xLimit = this.getDeflectorInnerAbsX(this.py[i]) - this.rad[i];
                if (Math.abs(curLx) > xLimit) {
                  this.px[i] = cx + dirP * xLimit;
                  // Unit inward normal (nx, ny) & downward-inward slope tangent (tx, ty) for 25.4° tilted plate
                  const nx = -dirP * 0.9035;
                  const ny = 0.4286;
                  const tx = -dirP * 0.4286;
                  const ty = -0.9035;
                  const relVx = this.vx[i] - this.env.shuttleVel;
                  const vn = relVx * nx + this.vy[i] * ny;
                  if (vn < 0) {
                    const isCullet = i >= N_SAND;
                    const restitution = isCullet ? 0.22 : 0.08; // glass cullet rebounds slightly more than fine sand
                    const muWall = isCullet ? 0.28 : 0.38;
                    const vt = relVx * tx + this.vy[i] * ty;
                    const vnOut = -restitution * vn;
                    const vtOut = Math.max(0.22, vt - muWall * Math.abs(vn));
                    this.vx[i] = this.env.shuttleVel + vnOut * nx + vtOut * tx;
                    this.vy[i] = vnOut * ny + vtOut * ty;
                    // Subtle lateral scatter on impact, contained by ±0.46 m cheek-plate wings
                    this.vz[i] += (Math.random() - 0.5) * (isCullet ? 0.24 : 0.1) * Math.abs(vn);
                    if (Math.abs(this.pz[i]) > 0.44) {
                      this.pz[i] = Math.sign(this.pz[i]) * 0.44;
                      this.vz[i] *= -0.3;
                    }
                  }
                }
              }
            }
            // Head pulley wrap
            if (curLx < X_HEAD + 0.35) {
              const dx = curLx - X_HEAD;
              const dy = this.py[i] - Y_DRUM;
              const rMin = R_PULLEY_OUT + this.rad[i];
              const d2 = dx * dx + dy * dy;
              if (d2 < rMin * rMin && d2 > 1e-8) {
                const d = Math.sqrt(d2);
                const nx = dx / d;
                const ny = dy / d;
                this.px[i] = cx + X_HEAD + nx * rMin;
                this.py[i] = Y_DRUM + ny * rMin;
                const vtX = this.env.shuttleVel + this.env.beltSpeed * ny;
                const vtY = -this.env.beltSpeed * nx;
                const vn = (this.vx[i] - this.env.shuttleVel) * nx + this.vy[i] * ny;
                if (vn < 0) {
                  this.vx[i] -= vn * nx;
                  this.vy[i] -= vn * ny;
                }
                this.vx[i] += (vtX - this.vx[i]) * Math.min(1, 14 * h);
                this.vy[i] += (vtY - this.vy[i]) * Math.min(1, 14 * h);
                if (ny < -0.55 && stickProb > 0 && Math.random() < stickProb) this.pStateArr[i] = 3;
              }
            }
            // Tail pulley wrap
            if (curLx > tailXCur - 0.35) {
              const rx = curLx - tailXCur;
              const rz = this.pz[i];
              const dxLoc = rx * cosY - rz * sinY;
              const dy = this.py[i] - Y_DRUM;
              const rMin = R_PULLEY_OUT + this.rad[i];
              const d2 = dxLoc * dxLoc + dy * dy;
              if (d2 < rMin * rMin && d2 > 1e-8) {
                const d = Math.sqrt(d2);
                const nxL = dxLoc / d;
                const ny = dy / d;
                const push = rMin - d;
                this.px[i] += nxL * cosY * push;
                this.pz[i] += -nxL * sinY * push;
                this.py[i] = Y_DRUM + ny * rMin;
                const vtX = this.env.shuttleVel + this.env.beltSpeed * ny;
                const vtY = -this.env.beltSpeed * nxL;
                this.vx[i] += (vtX - this.vx[i]) * Math.min(1, 14 * h);
                this.vy[i] += (vtY - this.vy[i]) * Math.min(1, 14 * h);
                if (ny < -0.55 && stickProb > 0 && Math.random() < stickProb) this.pStateArr[i] = 3;
              }
            }
            // Dropped wet carryback grains interact with bottom crossbeams (-2.0, 0.0, +2.0)
            if (this.py[i] <= Y_CROSSBEAM + this.rad[i] && prevPy >= Y_CROSSBEAM - 0.04) {
              const nearBeam =
                Math.abs(curLx + WHEELBASE / 2) < 0.1 ||
                Math.abs(curLx) < 0.1 ||
                Math.abs(curLx - WHEELBASE / 2) < 0.1;
              if (nearBeam) {
                this.py[i] = Y_CROSSBEAM + this.rad[i];
                this.vy[i] = 0;
                this.vx[i] *= 0.85;
                this.vz[i] *= 0.85;
              }
            }
          }

          // Recycle smoothly once discharged into receiving bunker below (interlocked when belt is running)
          if (this.py[i] <= 0.06) {
            if (vBeltAbs > 0.04) {
              this.spawnInChute(i, false);
            } else {
              this.py[i] = this.rad[i];
              this.vy[i] = 0;
              this.vx[i] *= 0.72;
              this.vz[i] *= 0.72;
            }
          } else if (this.py[i] < -1) {
            this.spawnInChute(i, false);
          }
        }
      }
    }

    const sandMatArr = this.sandMesh.instanceMatrix.array as Float32Array;
    for (let i = 0; i < activeSand; i++) {
      const lxP = this.px[i] - cx;
      {
        const dx = lxP - X_HEAD;
        const dy = this.py[i] - Y_DRUM;
        const rMin = R_PULLEY_OUT + this.rad[i];
        const d2 = dx * dx + dy * dy;
        if (d2 < rMin * rMin && d2 > 1e-8) {
          const d = Math.sqrt(d2);
          this.px[i] = cx + X_HEAD + (dx / d) * rMin;
          this.py[i] = Y_DRUM + (dy / d) * rMin;
        }
      }
      {
        const rx = lxP - tailXCur;
        const rz = this.pz[i];
        const dxL2 = rx * cosY - rz * sinY;
        const dy = this.py[i] - Y_DRUM;
        const rMin = R_PULLEY_OUT + this.rad[i];
        const d2 = dxL2 * dxL2 + dy * dy;
        if (d2 < rMin * rMin && d2 > 1e-8) {
          const d = Math.sqrt(d2);
          const push = rMin - d;
          this.px[i] += (dxL2 / d) * cosY * push;
          this.py[i] = Y_DRUM + (dy / d) * rMin;
        }
      }
      const base = i * 16;
      const sc = this.scArr[i];
      sandMatArr[base] = sc;
      sandMatArr[base + 1] = 0;
      sandMatArr[base + 2] = 0;
      sandMatArr[base + 3] = 0;
      sandMatArr[base + 4] = 0;
      sandMatArr[base + 5] = sc;
      sandMatArr[base + 6] = 0;
      sandMatArr[base + 7] = 0;
      sandMatArr[base + 8] = 0;
      sandMatArr[base + 9] = 0;
      sandMatArr[base + 10] = sc;
      sandMatArr[base + 11] = 0;
      sandMatArr[base + 12] = this.px[i];
      sandMatArr[base + 13] = this.py[i];
      sandMatArr[base + 14] = this.pz[i];
      sandMatArr[base + 15] = 1;
    }
    this.sandMesh.instanceMatrix.needsUpdate = true;

    const culMatArr = this.culletMesh.instanceMatrix.array as Float32Array;
    for (let ci = 0; ci < activeCullet; ci++) {
      const i = N_SAND + ci;
      const lxP = this.px[i] - cx;
      {
        const dx = lxP - X_HEAD;
        const dy = this.py[i] - Y_DRUM;
        const rMin = R_PULLEY_OUT + this.rad[i];
        const d2 = dx * dx + dy * dy;
        if (d2 < rMin * rMin && d2 > 1e-8) {
          const d = Math.sqrt(d2);
          this.px[i] = cx + X_HEAD + (dx / d) * rMin;
          this.py[i] = Y_DRUM + (dy / d) * rMin;
        }
      }
      {
        const rx = lxP - tailXCur;
        const rz = this.pz[i];
        const dxL2 = rx * cosY - rz * sinY;
        const dy = this.py[i] - Y_DRUM;
        const rMin = R_PULLEY_OUT + this.rad[i];
        const d2 = dxL2 * dxL2 + dy * dy;
        if (d2 < rMin * rMin && d2 > 1e-8) {
          const d = Math.sqrt(d2);
          const push = rMin - d;
          this.px[i] += (dxL2 / d) * cosY * push;
          this.py[i] = Y_DRUM + (dy / d) * rMin;
        }
      }
      this.tmpQ.set(this.qx[ci], this.qy[ci], this.qz[ci], this.qw[ci]);
      this.dqQ.set(this.wx[ci] * dt * 0.5, this.wy[ci] * dt * 0.5, this.wz[ci] * dt * 0.5, 1).normalize();
      this.tmpQ.multiply(this.dqQ).normalize();
      const qx = (this.qx[ci] = this.tmpQ.x);
      const qy = (this.qy[ci] = this.tmpQ.y);
      const qz = (this.qz[ci] = this.tmpQ.z);
      const qw = (this.qw[ci] = this.tmpQ.w);
      const sc = this.scArr[i];
      const x2 = qx + qx;
      const y2 = qy + qy;
      const z2 = qz + qz;
      const xx = qx * x2;
      const xy = qx * y2;
      const xz = qx * z2;
      const yy = qy * y2;
      const yz = qy * z2;
      const zz = qz * z2;
      const wx2 = qw * x2;
      const wy2 = qw * y2;
      const wz2 = qw * z2;
      const base = ci * 16;
      culMatArr[base] = (1 - (yy + zz)) * sc;
      culMatArr[base + 1] = (xy + wz2) * sc;
      culMatArr[base + 2] = (xz - wy2) * sc;
      culMatArr[base + 3] = 0;
      culMatArr[base + 4] = (xy - wz2) * sc;
      culMatArr[base + 5] = (1 - (xx + zz)) * sc;
      culMatArr[base + 6] = (yz + wx2) * sc;
      culMatArr[base + 7] = 0;
      culMatArr[base + 8] = (xz + wy2) * sc;
      culMatArr[base + 9] = (yz - wx2) * sc;
      culMatArr[base + 10] = (1 - (xx + yy)) * sc;
      culMatArr[base + 11] = 0;
      culMatArr[base + 12] = this.px[i];
      culMatArr[base + 13] = this.py[i];
      culMatArr[base + 14] = this.pz[i];
      culMatArr[base + 15] = 1;
    }
    this.culletMesh.instanceMatrix.needsUpdate = true;
  }

  private animateCapsToTrolley(
    caps: THREE.Group[],
    lt: number,
    originX: number,
    trolleyPos: THREE.Vector3
  ): void {
    caps.forEach((cap, idx) => {
      if (lt <= 0.001) {
        cap.position.set(0, 0, 0);
        cap.rotation.set(0, 0, 0);
        return;
      }
      const upT = Math.min(1, lt / 0.35);
      const carryT = Math.max(0, (lt - 0.35) / 0.65);
      const sideZ = idx === 0 ? -PB_Z : PB_Z;
      const tgtX = trolleyPos.x - originX + (idx === 0 ? -0.11 : 0.11);
      const tgtY = 0.09;
      const tgtZ = trolleyPos.z + 0.50 - sideZ;
      cap.position.set(tgtX * carryT, 0.14 * upT * (1 - carryT) + tgtY * carryT, tgtZ * carryT);
    });
  }

  private stepEngineering(dt: number, elapsed: number): TelemetrySnapshot {
    const simDtH = (dt * this.env.timeScale) / 3600;
    this.env.simHours += simDtH;

    const sopOut = this.sop.update(dt, elapsed);
    this.lastSopEval = sopOut;
    if (this.sop.active) {
      const pId = this.sop.partId;
      const isLotoMaint = sopOut.lotoLocked && !sopOut.completeTestRun;
      // Purge/hide bulk sand & cullet across all LOTO maintenance steps so no stray grains float or litter rails
      const hideSopBulk = isLotoMaint;
      // Reset defaults first before applying active part's transforms
      this.beltObj.mesh.visible = true;
      this.streamMesh.visible = !hideSopBulk;
      this.sandMesh.visible = !hideSopBulk;
      this.culletMesh.visible = !hideSopBulk;
      this.conveyor.position.y = 0;
      this.conveyor.rotation.z = 0;
      this.resetExplodeVisuals();
      this.travelMotorCarrier.position.set(0, 0, 0);
      this.travelMotorCarrier.visible = true;
      this.mastCarrier.position.set(0, 0, 0);
      this.mastCarrier.visible = true;
      const sopExt = sopOut as SopEvaluationOutput & {
        assetPhase?: string;
        headDeflectorVisible?: boolean;
        tailDeflectorVisible?: boolean;
      };
      this.headDeflectorGroup.visible =
        sopExt.headDeflectorVisible ?? !(this.sop.active && (this.sop.partId === 'head_pulley' || this.sop.partId === 'belt'));
      this.tailDeflectorGroup.visible =
        sopExt.tailDeflectorVisible ?? !(this.sop.active && this.sop.partId === 'tail_pulley');
      this.skirtLeftCarrier.position.set(0, SKIRT_Y_TOP, -SKIRT_Z_TOP);
      this.skirtLeftCarrier.visible = true;
      this.skirtReplaceCarrier.position.set(0, SKIRT_Y_TOP, SKIRT_Z_TOP);
      this.skirtReplaceCarrier.visible = true;
      if (this.carryStationCarrier) {
        this.carryStationCarrier.position.set(-0.6, 0, 0);
        this.carryStationCarrier.visible = true;
      }
      if (this.returnRollerCarrier) {
        this.returnRollerCarrier.position.set(0, 0, 0);
        this.returnRollerCarrier.visible = true;
      }
      this.rearWheelsetCarrier.position.set(0, 0, 0);
      this.rearWheelsetCarrier.visible = true;
      this.railSegCarrier.position.set(0, 0, 0);
      this.railSegCarrier.visible = true;
      if (this.guidesTrcCarrier) {
        this.guidesTrcCarrier.position.set(TRC_X, Y_FRAME_TOP, STR_Z);
        this.guidesTrcCarrier.visible = true;
      }

      if (pId === 'head_pulley') {
        if (sopOut.newDrumInHead) {
          this.headDrumCarrier.position.set(0, 0, 0);
          this.headDrumCarrier.visible = true;
          if (!this.sopRestoreApplied) {
            this.sopRestoreApplied = true;
            this.updateHeadPulleyProfile(0, 'concave');
            this.updateHeadLaggingTexture(0, 'concave');
          }
        } else {
          if (this.sopRestoreApplied) {
            this.sopRestoreApplied = false;
            this.updateHeadPulleyProfile(72, 'concave');
            this.updateHeadLaggingTexture(72, 'concave');
          }
          this.headDrumCarrier.position.copy(sopOut.wornDrumOffset);
          this.headDrumCarrier.visible = sopOut.wornDrumVisible;
        }
        this.beltMotorSlideGroup.position.set(0, 0, sopOut.motorSlideZ);
        this.beltMotorSlideGroup.visible = true;
        this.headPedestalMat.emissive.setRGB(0, sopOut.cleanGlow * 0.28, sopOut.cleanGlow * 0.45);
        this.tailPedestalMat.emissive.setHex(0x000000);
        this.animateCapsToTrolley(this.headPbCaps, sopOut.capLiftT, X_HEAD, TROLLEY_POS);
        this.tailDrumCarrier.position.set(0, 0, 0);
        this.tailDrumCarrier.visible = true;
        this.tailRcGroup.position.set(0, 0, 0);
      } else if (pId === 'tail_pulley') {
        if (sopOut.newDrumInTail) {
          this.tailDrumCarrier.position.set(0, 0, 0);
          this.tailDrumCarrier.visible = true;
          if (!this.sopRestoreApplied) {
            this.sopRestoreApplied = true;
            this.setTailShellRealisticMat(this.mats.tailPlain);
          }
        } else {
          if (this.sopRestoreApplied) {
            this.sopRestoreApplied = false;
            this.setTailShellRealisticMat(this.wornTailMat);
          }
          this.tailDrumCarrier.position.copy(sopOut.wornDrumOffset);
          this.tailDrumCarrier.visible = sopOut.wornDrumVisible;
        }
        this.headDrumCarrier.position.set(0, 0, 0);
        this.headDrumCarrier.visible = true;
        this.beltMotorSlideGroup.position.set(0, 0, 0);
        this.beltMotorSlideGroup.visible = true;
        this.headPedestalMat.emissive.setHex(0x000000);
        this.tailPedestalMat.emissive.setRGB(0, sopOut.cleanGlow * 0.28, sopOut.cleanGlow * 0.45);
        const curTailX = X_TAIL - sopOut.tailSlackM;
        this.animateCapsToTrolley(this.tailPbCaps, sopOut.capLiftT, curTailX, TAIL_TROLLEY_POS);
        const rct = sopOut.rcDetachT;
        if (rct <= 0.001) {
          this.tailRcGroup.position.set(0, 0, 0);
        } else {
          const upT = Math.min(1, rct / 0.35);
          const carryT = Math.max(0, (rct - 0.35) / 0.65);
          const tgtX = TAIL_TROLLEY_POS.x - curTailX - 0.28;
          const tgtY = 0.07;
          const tgtZ = TAIL_TROLLEY_POS.z + 0.44 - PB_Z;
          this.tailRcGroup.position.set(tgtX * carryT, 0.12 * upT * (1 - carryT) + tgtY * carryT, tgtZ * carryT);
        }
      } else {
        this.headDrumCarrier.position.set(0, 0, 0);
        this.headDrumCarrier.visible = true;
        this.tailDrumCarrier.position.set(0, 0, 0);
        this.tailDrumCarrier.visible = true;
        this.beltMotorSlideGroup.position.set(0, 0, 0);
        this.beltMotorSlideGroup.visible = true;
        this.headPedestalMat.emissive.setHex(0x000000);
        this.tailPedestalMat.emissive.setHex(0x000000);
        this.tailRcGroup.position.set(0, 0, 0);

        if (sopOut.newPartInConveyor) {
          if (!this.sopRestoreApplied) {
            this.sopRestoreApplied = true;
            this.partState[pId].wear = 0;
            this.partState[pId].corrosion = 0;
            this.partState[pId].temp = this.env.roomTemp;
            this.partState[pId].lifeH = PARTS_SPEC[pId].life;
            if (
              (pId === 'carry_idlers' && this.faults.active === 'jam') ||
              (pId === 'return_rollers' && this.faults.active === 'ret') ||
              (pId === 'wheels' && this.faults.active === 'wheel') ||
              (pId === 'rails' && this.faults.active === 'rail') ||
              (pId === 'guides_trc' && this.faults.active === 'guide') ||
              (pId === 'belt' && (this.faults.active === 'mis' || this.faults.active === 'hard_batch'))
            ) {
              this.setBreakdown('healthy');
            }
          }
        } else if (this.sopRestoreApplied) {
          this.sopRestoreApplied = false;
        }

        if (pId === 'belt') {
          this.conveyor.position.x = sopOut.shuttleParkX;
          this.beltObj.mesh.visible = sopOut.partVisible;
          this.streamMesh.visible = false;
          this.sandMesh.visible = false;
          this.culletMesh.visible = false;
          this.skirtLeftCarrier.position.y = SKIRT_Y_TOP + sopOut.skirtLiftM;
          this.skirtReplaceCarrier.position.y = SKIRT_Y_TOP + sopOut.skirtLiftM;
          this.skirtLeftCarrier.visible = !sopOut.skirtRemoved;
          this.skirtReplaceCarrier.visible = !sopOut.skirtRemoved;
          if (sopOut.newPartInConveyor !== this.sopBeltFreshShown) {
            this.sopBeltFreshShown = sopOut.newPartInConveyor;
            if (sopOut.newPartInConveyor) {
              this.updateBeltTexture(0, this.env.roomTemp, 0, -1, 0);
            } else {
              this.updateBeltTexture(82, 55, this.env.moisture, 0.34, 3.6);
            }
          }
        } else if (pId === 'belt_motor') {
          this.beltMotorSlideGroup.position.copy(sopOut.partOffset);
          this.beltMotorSlideGroup.visible = sopOut.partVisible;
        } else if (pId === 'travel_motor') {
          this.travelMotorCarrier.position.copy(sopOut.partOffset);
          this.travelMotorCarrier.visible = sopOut.partVisible;
        } else if (pId === 'frame') {
          const rotZ = sopOut.partRotZ ?? 0;
          if (Math.abs(rotZ) > 1e-4) {
            const px = -1.72;
            const py = 1.1825;
            const c = Math.cos(rotZ);
            const s = Math.sin(rotZ);
            const rpx = px * c - py * s;
            const rpy = px * s + py * c;
            this.mastCarrier.rotation.set(0, 0, rotZ);
            this.mastCarrier.position.set(
              px - rpx + sopOut.partOffset.x,
              py - rpy + sopOut.partOffset.y,
              sopOut.partOffset.z
            );
          } else {
            this.mastCarrier.rotation.set(0, 0, 0);
            this.mastCarrier.position.copy(sopOut.partOffset);
          }
          this.mastCarrier.visible = sopOut.partVisible;
        } else if (pId === 'skirtboard') {
          this.skirtReplaceCarrier.position.set(
            sopOut.partOffset.x,
            SKIRT_Y_TOP + sopOut.partOffset.y,
            SKIRT_Z_TOP + sopOut.partOffset.z
          );
          this.skirtReplaceCarrier.visible = sopOut.partVisible;
        } else if (pId === 'carry_idlers' && this.carryStationCarrier) {
          this.carryStationCarrier.position.set(
            -0.6 + sopOut.partOffset.x,
            sopOut.partOffset.y,
            sopOut.partOffset.z
          );
          this.carryStationCarrier.visible = sopOut.partVisible;
        } else if (pId === 'return_rollers' && this.returnRollerCarrier) {
          this.returnRollerCarrier.position.copy(sopOut.partOffset);
          this.returnRollerCarrier.visible = sopOut.partVisible;
        } else if (pId === 'wheels') {
          const jackPitch = sopOut.jackRaiseM / 4.0;
          this.conveyor.position.y = sopOut.jackRaiseM * 0.5;
          this.conveyor.rotation.z = jackPitch;
          const wheelJackSub = sopExt.assetPhase
            ? sopExt.assetPhase === 'PRE_EXTRACT'
              ? sopOut.jackRaiseM
              : 0
            : sopOut.newPartInConveyor
              ? 0
              : sopOut.jackRaiseM;
          this.rearWheelsetCarrier.position.set(
            sopOut.partOffset.x,
            sopOut.partOffset.y - wheelJackSub,
            sopOut.partOffset.z
          );
          this.rearWheelsetCarrier.visible = sopOut.partVisible;
        } else if (pId === 'rails') {
          this.conveyor.position.x = sopOut.shuttleParkX;
          this.railSegCarrier.position.copy(sopOut.partOffset);
          this.railSegCarrier.visible = sopOut.partVisible;
        } else if (pId === 'guides_trc' && this.guidesTrcCarrier) {
          this.guidesTrcCarrier.position.set(
            TRC_X + sopOut.partOffset.x,
            Y_FRAME_TOP + sopOut.partOffset.y,
            STR_Z + sopOut.partOffset.z
          );
          this.guidesTrcCarrier.visible = sopOut.partVisible;
        }
      }
    } else {
      this.conveyor.position.y = 0;
      this.conveyor.rotation.z = 0;
      this.beltObj.mesh.visible = true;
      this.streamMesh.visible = true;
      this.sandMesh.visible = true;
      this.culletMesh.visible = true;
      this.headDrumCarrier.position.set(0, 0, 0);
      this.headDrumCarrier.visible = true;
      this.tailDrumCarrier.position.set(0, 0, 0);
      this.tailDrumCarrier.visible = true;
      this.beltMotorSlideGroup.position.set(0, 0, 0);
      this.beltMotorSlideGroup.visible = true;
      this.travelMotorCarrier.position.set(0, 0, 0);
      this.travelMotorCarrier.visible = true;
      this.mastCarrier.position.set(0, 0, 0);
      this.mastCarrier.visible = true;
      this.headDeflectorGroup.visible = true;
      this.tailDeflectorGroup.visible = true;
      this.skirtLeftCarrier.position.set(0, SKIRT_Y_TOP, -SKIRT_Z_TOP);
      this.skirtLeftCarrier.visible = true;
      this.skirtReplaceCarrier.position.set(0, SKIRT_Y_TOP, SKIRT_Z_TOP);
      this.skirtReplaceCarrier.visible = true;
      if (this.carryStationCarrier) {
        this.carryStationCarrier.position.set(-0.6, 0, 0);
        this.carryStationCarrier.visible = true;
      }
      if (this.returnRollerCarrier) {
        this.returnRollerCarrier.position.set(0, 0, 0);
        this.returnRollerCarrier.visible = true;
      }
      this.rearWheelsetCarrier.position.set(0, 0, 0);
      this.rearWheelsetCarrier.visible = true;
      this.railSegCarrier.position.set(0, 0, 0);
      this.railSegCarrier.visible = true;
      if (this.guidesTrcCarrier) {
        this.guidesTrcCarrier.position.set(TRC_X, Y_FRAME_TOP, STR_Z);
        this.guidesTrcCarrier.visible = true;
      }
      this.headPedestalMat.emissive.setHex(0x000000);
      this.tailPedestalMat.emissive.setHex(0x000000);
      this.tailRcGroup.position.set(0, 0, 0);
      this.applyExplodeTransforms(Math.max(0, Math.min(1, this.explodeRatio)));
    }
    this.syncDimensionsVisibility();

    for (let r = 0; r < 3; r++) this.returnRollers[r].visible = !(this.faults.active === 'ret' && this.faults.ret.miss[r]);
    for (let g = 0; g < 4; g++) {
      this.guideRollers[g].visible = !(
        this.faults.active === 'guide' &&
        ((g < 2 && this.faults.guide.front) || (g >= 2 && this.faults.guide.back))
      );
    }
    this.wheelWearMarkers.forEach((m, idx) => {
      m.visible = this.faults.active === 'wheel' && idx === this.faults.wheel.idx;
    });
    const leftRailWorn = this.faults.active === 'rail' && (this.faults.rail.side === 'left' || this.faults.rail.side === 'both');
    const rightRailWorn = this.faults.active === 'rail' && (this.faults.rail.side === 'right' || this.faults.rail.side === 'both');
    this.railWearLeft.visible = leftRailWorn;
    this.railWearRight.visible = rightRailWorn;
    this.railIntactLeft.visible = !leftRailWorn;
    this.railWornLeftMesh.visible = leftRailWorn;
    this.railIntactRightMain.visible = !rightRailWorn;
    this.railWornRightMain.visible = rightRailWorn;
    this.railIntactRightRep.visible = !rightRailWorn;
    this.railWornRightRep.visible = rightRailWorn;

    // Tail Pulley Take-Up Adjuster Kinematics (+ CAD Explode offsets when not in SOP)
    const expE = this.sop.active ? 0 : Math.max(0, Math.min(1, this.explodeRatio));
    const sopSlack = this.sop.active ? sopOut.tailSlackM : 0;
    const dxL = (this.faults.active === 'tail_skew' ? this.faults.tail_skew.dxL * 0.001 : 0) - sopSlack;
    const dxR = (this.faults.active === 'tail_skew' ? this.faults.tail_skew.dxR * 0.001 : 0) - sopSlack;
    const yawRad = Math.atan2(dxR - dxL, FRAME_W);
    this.tailAdjL.position.x = X_TAIL + dxL + EXPLODE.tailX * expE;
    this.tailAdjL.position.z = -PB_Z - EXPLODE.tailAdjZ * expE;
    this.tailAdjR.position.x = X_TAIL + dxR + EXPLODE.tailX * expE;
    this.tailAdjR.position.z = PB_Z + EXPLODE.tailAdjZ * expE;
    this.tailDrumPivot.position.x = X_TAIL + (dxL + dxR) * 0.5;
    this.tailDrumPivot.rotation.y = yawRad;
    this.faults.tail_skew.yawDeg = yawRad * (180 / Math.PI);
    this.faults.tail_skew.diffT = Math.abs(dxR - dxL) * 42;
    this.tailAdjMatL.emissive.setHex(this.faults.active === 'tail_skew' ? 0x0891b2 : 0x000000);
    this.tailAdjMatR.emissive.setHex(this.faults.active === 'tail_skew' ? 0xb45309 : 0x000000);
    const isId = getLang() === 'id';
    if (dxR - dxL > 0.002) {
      this.faults.tail_skew.guideTxt = isId
        ? 'Kencangkan Kiri (-Z) atau Kendurkan Kanan (+Z)'
        : 'Tighten Left (-Z) or Loosen Right (+Z)';
    } else if (dxL - dxR > 0.002) {
      this.faults.tail_skew.guideTxt = isId
        ? 'Kencangkan Kanan (+Z) atau Kendurkan Kiri (-Z)'
        : 'Tighten Right (+Z) or Loosen Left (-Z)';
    } else {
      this.faults.tail_skew.guideTxt = isId ? 'Sejajar (Lurus)' : 'Square (Aligned)';
    }

    // Environmental multipliers coupling every slider parameter to real physics
    const culletFrac = this.env.culletRatio / 100; // 0..0.70
    const moistFrac = Math.max(0, Math.min(1, this.env.moisture / 12)); // 0..1 (saturates near 12%)
    const excessMoist = this.env.moisture > 3.0 ? Math.min(1, (this.env.moisture - 3.0) / 7.0) : 0; // >3% sticky carryback regime
    const alpha = (17.27 * this.env.roomTemp) / (237.7 + this.env.roomTemp) + Math.log(Math.max(0.01, this.env.humidity / 100));
    const dewPt = (237.7 * alpha) / (17.27 - alpha);
    const dewProximity = Math.max(0, Math.min(1, (8 - (this.env.roomTemp - dewPt)) / 8)); // condensation risk 0..1

    // Inertial motor ramp-up/coast-down (LOTO interlock during maintenance SOP)
    let cmdV = this.env.isRunning && !this.faults.plcTripped ? this.env.targetSpeed * this.env.beltDir : 0;
    let cmdTV = this.env.isShuttling && !this.faults.plcTripped ? this.env.shuttleDir * 0.55 : 0;
    if (this.sop.active) {
      if (this.sop.started) {
        const dir = this.sop.partId === 'belt' ? sopOut.testRunDir : this.env.beltDir;
        cmdV = sopOut.completeTestRun ? Math.max(0.85, Math.abs(this.env.targetSpeed)) * dir : 0;
      }
      cmdTV = 0;
    }
    const forceLotoZeroEnergy =
      this.sop.active && sopOut.lotoLocked && !sopOut.completeTestRun;
    if (forceLotoZeroEnergy) {
      this.env.drumSpeed = 0;
      this.env.beltSpeed = 0;
      this.env.shuttleVel = 0;
    } else {
      this.env.drumSpeed += Math.max(-2.2 * dt, Math.min(2.2 * dt, cmdV - this.env.drumSpeed));
      this.env.shuttleVel += Math.max(-0.65 * dt, Math.min(0.65 * dt, cmdTV - this.env.shuttleVel));
    }
    this.conveyor.position.x += this.env.shuttleVel * dt;
    if (this.conveyor.position.x > 1.6) this.env.shuttleDir = -1;
    if (this.conveyor.position.x < -1.6) this.env.shuttleDir = 1;
    const dW = (this.env.shuttleVel * dt) / WHEEL_R;
    this.faults.wheelAng += dW;
    this.spinWheels.forEach((w) => {
      w.rotation.y -= dW;
    });

    const vDrumAbs = Math.abs(this.env.drumSpeed);
    const vTAbs = Math.abs(this.env.shuttleVel);

    // Live integrated burden weight on belt from exact continuum solver (reflects surge waves & stalls dynamically)
    const loadKg = Math.max(8, this.lastBedLoadKg);

    // Wet carryback buildup accumulation on return rollers & bottom crossbeams
    if (vDrumAbs > 0.04) {
      if (excessMoist > 0) {
        const buildRate = excessMoist * (0.14 + 0.16 * (this.env.feedRate / 115)) * (1 + (this.env.timeScale > 1 ? 0.8 : 0));
        this.carrybackRollerFill = Math.min(1, this.carrybackRollerFill + dt * buildRate);
        this.carrybackFrameFill = Math.min(1, this.carrybackFrameFill + dt * buildRate * 0.65);
      } else {
        // Self-cleaning dry running slowly flakes off accumulated return-roller crust
        this.carrybackRollerFill = Math.max(0, this.carrybackRollerFill - dt * 0.06);
        this.carrybackFrameFill = Math.max(0, this.carrybackFrameFill - dt * 0.015);
      }
    }
    this.retCrustMeshes.forEach((cm) => {
      cm.visible = this.carrybackRollerFill > 0.03;
      if (cm.visible) {
        const rSc = 1 + this.carrybackRollerFill * 0.16;
        cm.scale.set(rSc, 1, rSc);
      }
    });
    this.bottomCrustMeshes.forEach((pm) => {
      pm.visible = this.carrybackFrameFill > 0.04;
      if (pm.visible) {
        const s = 0.35 + this.carrybackFrameFill * 0.75;
        pm.scale.set(s, 0.28 + this.carrybackFrameFill * 0.78, s);
      }
    });

    // CEMA Rankine active skirtboard shear (scales nonlinearly with bed height^2), material acceleration force, & carryback drag
    const loadNorm = Math.max(0.1, loadKg / 155);
    const F_acc = vDrumAbs > 0.02 ? ((this.env.feedRate * 1000) / 3600) * Math.abs(this.env.beltSpeed) * 1.4 : 0;
    const F_sb_est =
      vDrumAbs > 0.01
        ? (180 + Math.pow(loadNorm, 1.65) * 380) * (1 + culletFrac * 0.28 + moistFrac * 0.22)
        : 0;
    const F_carryback_drag = vDrumAbs > 0.01 ? this.carrybackRollerFill * 195 + excessMoist * 75 : 0;
    // Reversible drive: pulling away from fixed tail or pushing changes idler flex slightly
    const revDragMult = this.env.beltDir < 0 ? 1.04 : 1.0;
    const Te_req = (0.042 * 9.81 * loadKg + 0.025 * 9.81 * 174 + 340 + F_acc + F_sb_est + F_carryback_drag) * revDragMult;

    // Head Pulley Capstan Friction (coupled to BOTH lagging wear AND wet water-film lubrication)
    const wetMuLoss = this.env.moisture > 5.0 ? Math.min(0.09, ((this.env.moisture - 5.0) / 10.0) * 0.085) : 0;
    const heatGlazeLoss = Math.max(0, (this.env.matTemp - 115) / 65) * 0.04;
    if (this.faults.active === 'head_wear' && vDrumAbs > 0.05) {
      const wN = this.faults.head_wear.sev / 100;
      const mu = Math.max(0.11, 0.38 - wN * 0.23 - wetMuLoss - heatGlazeLoss);
      this.faults.head_wear.mu = mu;
      const Te_max = 1550 * (Math.exp(mu * 3.14) - 1);
      if (Te_req > Te_max) {
        const deficit = Math.min(0.78, (Te_req - Te_max) / Te_req);
        const slipFrac = Math.max(0.05, Math.min(0.8, deficit + 0.08 * Math.sin(elapsed * 9.5) * wN));
        this.env.beltSpeed = this.env.drumSpeed * (1 - slipFrac);
        this.faults.head_wear.slipPct = slipFrac * 100;
        this.faults.head_wear.slipHeatW = Te_max * Math.abs(this.env.drumSpeed - this.env.beltSpeed);
        const tEq = Math.min(220, this.env.roomTemp + 15 + this.faults.head_wear.slipHeatW * 0.095);
        this.faults.head_wear.temp += (tEq - this.faults.head_wear.temp) * Math.min(1, dt * 1.8);
        this.faults.head_wear.rcAlarm = this.faults.head_wear.slipPct > 15;
        if (Math.random() < 0.48)
          this.emitSmoke(this.conveyor.position.x + X_HEAD, Y_DRUM + DRUM_R + 0.02, (Math.random() - 0.5) * 0.5);
      } else {
        this.env.beltSpeed = this.env.drumSpeed;
        this.faults.head_wear.slipPct = 0;
        this.faults.head_wear.slipHeatW = 0;
        this.faults.head_wear.rcAlarm = false;
        this.faults.head_wear.temp += (this.env.roomTemp + 12 - this.faults.head_wear.temp) * Math.min(1, dt * 1.8);
      }
    } else if (vDrumAbs > 0.05) {
      // Even healthy head pulley experiences wet-film micro-slip if moisture & feed load exceed capstan grip!
      const muHealthy = Math.max(0.24, 0.38 - wetMuLoss - heatGlazeLoss);
      this.faults.head_wear.mu = muHealthy;
      const Te_max = 1550 * (Math.exp(muHealthy * 3.14) - 1);
      if (Te_req > Te_max * 0.92 && wetMuLoss > 0.02) {
        const microSlip = Math.min(0.09, Math.max(0, (Te_req - Te_max * 0.92) / Te_req) * 0.45);
        this.env.beltSpeed = this.env.drumSpeed * (1 - microSlip);
        this.faults.head_wear.slipPct = microSlip * 100;
        this.faults.head_wear.slipHeatW = Te_req * Math.abs(this.env.drumSpeed - this.env.beltSpeed);
      } else {
        this.env.beltSpeed = this.env.drumSpeed;
        this.faults.head_wear.slipPct = 0;
        this.faults.head_wear.slipHeatW = 0;
      }
      this.faults.head_wear.rcAlarm = false;
      this.faults.head_wear.temp += (this.env.roomTemp + 8 + this.faults.head_wear.slipHeatW * 0.08 - this.faults.head_wear.temp) * Math.min(1, dt * 1.8);
    } else {
      this.env.beltSpeed = 0;
      this.faults.head_wear.mu = 0.38;
      this.faults.head_wear.slipPct = 0;
      this.faults.head_wear.slipHeatW = 0;
      this.faults.head_wear.rcAlarm = false;
      this.faults.head_wear.temp += (this.env.roomTemp - this.faults.head_wear.temp) * Math.min(1, dt * 1.8);
    }
    this.rcLedMat.color.setHex(this.faults.head_wear.rcAlarm ? 0xef4444 : 0x22c55e);
    this.rcLedMat.emissive.setHex(this.faults.head_wear.rcAlarm && Math.sin(elapsed * 14) > 0 ? 0xef4444 : 0x052e16);

    const vAbs = Math.abs(this.env.beltSpeed);

    // Worn & Jammed Carry Roller
    if (this.faults.active === 'jam' && vAbs > 0.05) {
      const sevN = this.faults.jam.sev / 100;
      const pitchLoadN = (loadKg / 10 + 14) * 9.81;
      const share = this.faults.jam.rol === 0 ? 0.65 : 0.28;
      const Fjam = (0.55 + 0.35 * sevN) * pitchLoadN * share;
      this.faults.jam.dragN = Fjam;
      this.faults.jam.heatW = Fjam * vAbs;
      this.faults.jam.flatMM = 2.0 + sevN * 8.5;
      const tEq = Math.min(285, this.env.roomTemp + this.faults.jam.heatW * 0.38);
      this.faults.jam.temp += (tEq - this.faults.jam.temp) * Math.min(1, dt * 1.8);
      const jr = this.carryRollers[this.faults.jam.st][this.faults.jam.rol];
      if (this.faults.jam.temp > 90 && Math.random() < 0.6) {
        this.emitSmoke(this.conveyor.position.x + jr.localPos.x, jr.localPos.y + CARRY_R, jr.localPos.z);
      }
      if (Math.random() < 0.5 * sevN) {
        this.emitSpark(this.conveyor.position.x + jr.localPos.x, jr.localPos.y + CARRY_R, jr.localPos.z, this.env.beltSpeed * 1.1);
      }
    } else {
      this.faults.jam.dragN = 0;
      this.faults.jam.heatW = 0;
      this.faults.jam.flatMM = this.faults.active === 'jam' ? 2.0 + (this.faults.jam.sev / 100) * 8.5 : 0;
      this.faults.jam.temp += (this.env.roomTemp - this.faults.jam.temp) * Math.min(1, dt * 1.8);
    }
    for (let s = 0; s < 9; s++) {
      for (let r = 0; r < 3; r++) {
        const obj = this.carryRollers[s][r];
        const isJ = this.faults.active === 'jam' && this.faults.jam.st === s && this.faults.jam.rol === r;
        if (isJ) {
          obj.mesh.rotation.y = 0;
          this.applyCarryFlatWear(obj, this.faults.jam.flatMM * 0.001);
          const g = Math.max(0, Math.min(1, (this.faults.jam.temp - 80) / 180));
          obj.mat.emissive.setRGB(g * 1.45, g * g * 0.3, 0);
        } else {
          this.applyCarryFlatWear(obj, 0);
          obj.mat.emissive.setRGB(0, 0, 0);
        }
      }
    }

    // Hardened Batch Buildup on Bottom Structure Steel
    const hb = this.faults.hard_batch;
    const hbMoundX = hb.bogie === 'front' ? -WHEELBASE / 2 : WHEELBASE / 2;
    const hbMoundZ = hb.zMM * 0.001;
    const hbRetY = Y_RET_UNDER + this.evalReturnLift(hbMoundX);
    const hbGapM = hbRetY - Y_CROSSBEAM;
    const hbHeightM = hbGapM - 0.045 + ((hb.sev - 10) / 90) * 0.095;
    hb.apexY = Y_CROSSBEAM + hbHeightM;
    const hbPenM = Math.max(0, hb.apexY - hbRetY);
    hb.penMM = hbPenM * 1000;
    hb.contacting = this.faults.active === 'hard_batch' && hbPenM > 0;
    this.hardBatchGroup.visible = this.faults.active === 'hard_batch';
    if (this.faults.active === 'hard_batch') {
      this.hardBatchGroup.position.set(hbMoundX, Y_CROSSBEAM, hbMoundZ);
      this.hardBatchGroup.scale.set(1, hbHeightM, 1);
    }
    if (hb.contacting && vAbs > 0.05) {
      const Fn = 160 + hb.penMM * 14;
      hb.dragN = Fn * 0.85;
      hb.heatW = hb.dragN * vAbs;
      hb.gougeMM = Math.min(4.5, hb.gougeMM + dt * 0.25 * (hb.sev / 100) * (vAbs / 1.25));
      if (Math.random() < 0.55) this.emitSmoke(this.conveyor.position.x + hbMoundX, hbRetY - 0.01, hbMoundZ);
      if (Math.random() < 0.45) this.emitSpark(this.conveyor.position.x + hbMoundX, hbRetY - 0.01, hbMoundZ, -this.env.beltSpeed * 0.6);
    } else {
      hb.dragN = 0;
      hb.heatW = 0;
      if (this.faults.active !== 'hard_batch') hb.gougeMM = 0;
    }

    // Tracking & TRC Deflection
    this.faults.sShiftMid = this.getBeltArcShift(0, elapsed);
    const absShiftMM = Math.max(Math.abs(this.faults.sShiftMid), Math.abs(this.getBeltArcShift(2.2, elapsed))) * 1000;
    this.faults.guide.snakeMM = this.faults.active === 'guide' ? absShiftMM : 0;
    let maxTrcDeg = 0;
    this.trcArms.forEach((a) => {
      const sLocal = this.getBeltArcShift(a.x, elapsed);
      const outerZ = evalTrough(a.side * BELT_HALF_W + sLocal, 1).z;
      const pen = a.side * outerZ - 0.362;
      const deg = pen > 0 ? Math.min(34, pen * 1150) : 0;
      a.pivot.rotation.x = +a.side * ((deg * Math.PI) / 180);
      if (deg > 0.5 && vAbs > 0.02) a.rollerMesh.rotation.y += a.side * ((this.env.beltSpeed * dt) / 0.022);
      if (deg > 20) {
        const flash = Math.sin(elapsed * 14) > 0;
        a.beaconMat.color.setHex(0xef4444);
        a.beaconMat.emissive.setHex(flash ? 0xdc2626 : 0x450a0a);
      } else if (deg > 12) {
        a.beaconMat.color.setHex(0xf59e0b);
        a.beaconMat.emissive.setHex(0xb45309);
      } else {
        a.beaconMat.color.setHex(0x22c55e);
        a.beaconMat.emissive.setHex(0x052e16);
      }
      if (deg > maxTrcDeg) maxTrcDeg = deg;
    });
    this.faults.mis.trcDeg = maxTrcDeg;
    this.faults.mis.edgeN = absShiftMM > 60 && vAbs > 0.05 ? (absShiftMM - 60) * 18 : 0;
    if (this.faults.active === 'skirt_ride') {
      const sr = this.faults.skirt_ride;
      const srSevN = sr.sev / 100;
      sr.climbMM = Math.round(smoothstep(0.15, 1.0, srSevN) * 195);
      sr.dragN = vAbs > 0.05 ? sr.sev * 6.8 : 0;
      sr.spillTph = vAbs > 0.05 ? this.env.feedRate * 0.14 * srSevN : 0;
      sr.tempC = vAbs > 0.05 ? Math.min(128, this.env.roomTemp + 24 + srSevN * 74) : this.env.roomTemp;
      if (vAbs > 0.05 && sr.sev > 50 && Math.random() < 0.42) {
        const sx = this.conveyor.position.x + (Math.random() - 0.5) * 3.4;
        const sz = sr.dir * (SKIRT_Z_TOP - 0.018);
        this.emitSmoke(sx, SKIRT_Y_TOP + 0.02, sz);
        if (Math.random() < 0.28) {
          this.emitSpark(sx, SKIRT_Y_TOP + 0.02, sz, this.env.beltSpeed * 0.35);
        }
      }
    } else {
      this.faults.skirt_ride.climbMM = 0;
      this.faults.skirt_ride.dragN = 0;
      this.faults.skirt_ride.spillTph = 0;
      this.faults.skirt_ride.tempC = this.env.roomTemp;
    }
    if (absShiftMM > 60 && vAbs > 0.05 && Math.random() < 0.35) {
      const sgn = Math.sign(this.getBeltArcShift(1.5, elapsed));
      this.emitSmoke(this.conveyor.position.x + (Math.random() - 0.5) * 2.5, Y_BASE + 0.16, sgn * 0.44);
      this.emitSpark(this.conveyor.position.x + 1.0, Y_BASE + 0.14, sgn * 0.44, this.env.beltSpeed * 0.4);
    }

    // Vibration baseline driven by belt speed, heavy cullet impact shocks & carryback crust eccentricity
    const culletVib = (vAbs > 0.05 ? culletFrac * (0.45 + 0.5 * (this.env.feedRate / 115)) : 0);
    const carrybackVib = vAbs > 0.05 ? this.carrybackRollerFill * 1.45 : 0;
    let vib = 0.85 + vAbs * 0.48 + culletVib + carrybackVib + this.faults.head_wear.slipPct * 0.08;
    let bY = 0;
    let rX = 0;
    let rY = 0;
    let rZ = 0;
    let latZ = 0;
    let trvExtraKW = 0;

    if (this.faults.active === 'wheel' && vTAbs > 0.02) {
      const fHz = vTAbs / (Math.PI * 2 * WHEEL_R);
      const sev = this.faults.wheel.sev / 100;
      const thump = Math.pow(Math.max(0, Math.sin(this.faults.wheelAng)), 14);
      this.faults.wheel.freqHz = fHz;
      this.faults.wheel.impactG = sev * thump * (vTAbs / 0.55) * 3.8;
      const isFront = this.faults.wheel.idx < 2;
      const isLeft = this.faults.wheel.idx % 2 === 0;
      bY = -thump * 0.015 * sev;
      rX = (isLeft ? 1 : -1) * thump * 0.012 * sev;
      rZ = (isFront ? 1 : -1) * thump * 0.005 * sev;
      vib += (4.5 + thump * 9.5) * sev * (vTAbs / 0.55) * (vTAbs / 0.55);
      trvExtraKW = 0.42 * sev;
      if (thump > 0.72) {
        this.emitSpark(this.conveyor.position.x + (isFront ? -2.0 : 2.0), RAIL_H + 0.01, isLeft ? -RAIL_GAUGE / 2 : RAIL_GAUGE / 2, -this.env.shuttleVel);
      }
    } else {
      this.faults.wheel.freqHz = 0;
      this.faults.wheel.impactG = 0;
    }

    if (this.faults.active === 'rail' && !this.sop.active) {
      const sev = this.faults.rail.sev / 100;
      const zFront = this.sampleRailLateralHunt(this.conveyor.position.x - WHEELBASE * 0.5);
      const zRear = this.sampleRailLateralHunt(this.conveyor.position.x + WHEELBASE * 0.5);
      // Exact rigid-body centerline & yaw so front wheel = zFront and rear wheel = zRear (zero rail penetration)
      latZ = (zFront + zRear) * 0.5;
      rY = Math.atan2(zFront - zRear, WHEELBASE);
      const movingFactor = Math.min(1, vTAbs / 0.18);
      // Subtle lateral body sway when wheel flange contacts the worn inner rail face
      rX = -latZ * 0.08 * movingFactor;
      this.faults.rail.lateralMM = Math.max(Math.abs(zFront), Math.abs(zRear)) * 1000;
      this.faults.rail.yawDeg = rY * (180 / Math.PI);
      this.faults.rail.elevMM = this.faults.rail.lateralMM;
      if (vTAbs > 0.02) {
        vib += (5.2 + Math.abs(rY) * 140) * sev * (vTAbs / 0.55);
        trvExtraKW = 0.58 * sev;
        const contactPeak = Math.max(Math.abs(zFront), Math.abs(zRear)) > sev * 0.0065;
        if (contactPeak && Math.random() < 0.38) {
          const frontHot = Math.abs(zFront) >= Math.abs(zRear);
          const hotZ = frontHot ? zFront : zRear;
          const sparkLeft =
            this.faults.rail.side === 'left'
              ? true
              : this.faults.rail.side === 'right'
                ? false
                : hotZ < 0;
          const railZ = sparkLeft ? -RAIL_GAUGE / 2 : RAIL_GAUGE / 2;
          const innerOff = sparkLeft ? 0.0135 : -0.0135;
          this.emitSpark(
            this.conveyor.position.x + (frontHot ? -WHEELBASE * 0.5 : WHEELBASE * 0.5),
            RAIL_H - 0.01,
            railZ + innerOff,
            -this.env.shuttleVel
          );
        }
      }
    } else {
      this.faults.rail.elevMM = 0;
      this.faults.rail.lateralMM = 0;
      this.faults.rail.yawDeg = 0;
    }

    this.faults.bounceY = bY;
    if (!(this.sop.active && this.sop.partId === 'wheels')) {
      this.conveyor.position.y = bY + EXPLODE.conveyorY * expE;
      this.conveyor.rotation.z = rZ;
    }
    this.conveyor.position.z += (latZ - this.conveyor.position.z) * Math.min(1, dt * 10);
    this.conveyor.rotation.x = rX;
    this.conveyor.rotation.y += (rY - this.conveyor.rotation.y) * Math.min(1, dt * 10);

    // Missing Return Roller
    let retRubN = 0;
    if (this.faults.active === 'ret') {
      const maxSagM = Math.max(this.evalReturnSag(TENS_X, elapsed), this.evalReturnSag(RET_MID_X, elapsed), this.evalReturnSag(RET_TAIL_X, elapsed));
      this.faults.ret.sagMM = Math.min(131, maxSagM * 1000);
      this.faults.ret.rubbing = Y_DRUM - DRUM_R - maxSagM <= Y_CROSSBEAM + 0.008 + BELT_THICK;
      if (this.faults.ret.rubbing && vAbs > 0.05) {
        retRubN = 460;
        vib += 2.2;
        if (Math.random() < 0.3) {
          this.emitSmoke(this.conveyor.position.x, Y_CROSSBEAM + 0.015, 0);
          this.emitSpark(this.conveyor.position.x, Y_CROSSBEAM + 0.015, 0, -this.env.beltSpeed * 0.45);
        }
      }
    } else {
      this.faults.ret.sagMM = 8;
      this.faults.ret.rubbing = false;
    }

    this.faults.vibRMS = vib;
    // Wet rails / condensation + full load weight slightly raise rail travel power
    const travelMassMult = 1 + (this.env.feedRate / 150) * 0.12 + dewProximity * 0.08;
    this.faults.travelPwrKW = vTAbs > 0.01 ? (0.48 * travelMassMult) + trvExtraKW : 0;

    // CEMA Belt Tension + Ambient-Derated SEW Motor Drive Power
    const Te = Te_req + this.faults.jam.dragN + hb.dragN + this.faults.mis.edgeN + this.faults.skirt_ride.dragN + retRubN;
    const motorEff = Math.max(0.79, 0.875 - Math.max(0, this.env.roomTemp - 30) * 0.0018);
    const pwrKW = vDrumAbs > 0.01 ? (Te * vDrumAbs) / 1000 / motorEff : 0;

    const fF = this.env.feedRate / 115;
    const rF = vAbs / 1.25;
    const deltaMatT = Math.max(0, this.env.matTemp - this.env.roomTemp);

    // White thermal steam vapor when hot batch (> 105°C) meets wet moisture (> 3.0%)
    if (this.env.matTemp > 105 && this.env.moisture > 3.0) {
      const steamRate = Math.min(0.45, 0.08 + ((this.env.matTemp - 105) / 75) * excessMoist * 0.38);
      if (Math.random() < steamRate) {
        this.emitSmoke(
          this.conveyor.position.x + (Math.random() - 0.5) * 1.8,
          Y_BELT_TOP + 0.08,
          (Math.random() - 0.5) * 0.34,
          true
        );
      }
    }

    PART_IDS.forEach((id) => {
      const st = this.partState[id];
      const sp = PARTS_SPEC[id];
      let tT = this.env.roomTemp;
      let wearMult = 1.0;

      if (id === 'belt') {
        // Belt conducts batch heat proportionally to feed load, heated by active friction faults
        tT =
          this.env.roomTemp +
          deltaMatT * (0.32 + 0.62 * Math.min(1.25, fF)) +
          (this.faults.active === 'jam' ? 36 : 0) +
          (this.faults.active === 'skirt_ride' ? Math.max(0, this.faults.skirt_ride.tempC - this.env.roomTemp) : 0) +
          (hb.contacting ? 24 : 0) +
          (this.faults.head_wear.slipPct > 5 ? 32 : 0) -
          moistFrac * 6;
        const thermalOver = Math.max(0, st.temp - sp.maxTemp);
        // True Arrhenius exponential degradation (doubling rate per 15°C above EP200 110°C rating)
        const arrheniusMult = thermalOver > 0 ? Math.pow(2, thermalOver / 15) : 1;
        wearMult =
          (1 + culletFrac * 1.45) *
          arrheniusMult *
          (this.faults.active === 'jam' || this.faults.active === 'skirt_ride' || hb.contacting || this.faults.ret.rubbing ? 8 : 1);
      } else if (id === 'head_pulley') {
        tT = Math.max(
          this.env.roomTemp + deltaMatT * (0.14 + 0.12 * fF) + 10 * rF + this.faults.head_wear.slipHeatW * 0.06,
          this.faults.head_wear.temp
        );
        wearMult = (1 + culletFrac * 0.6 + moistFrac * 0.4) * (this.faults.active === 'head_wear' ? 4.5 : 1);
      } else if (id === 'tail_pulley') {
        tT =
          this.env.roomTemp +
          deltaMatT * (0.12 + 0.08 * fF) +
          9 * rF +
          (this.faults.active === 'tail_skew' ? Math.abs(this.faults.tail_skew.yawDeg) * 14 : 0);
        wearMult = (1 + culletFrac * 0.4) * (this.faults.active === 'tail_skew' ? 3.5 : 1);
      } else if (id === 'carry_idlers') {
        tT = Math.max(
          this.env.roomTemp + deltaMatT * (0.18 + 0.14 * fF) + 11 * rF + culletFrac * 9,
          this.faults.active === 'jam' ? this.faults.jam.temp : 0
        );
        wearMult = (1 + culletFrac * 1.3 + fF * 0.4) * (this.faults.active === 'jam' ? 6 : 1);
      } else if (id === 'return_rollers') {
        tT = this.env.roomTemp + deltaMatT * 0.08 + 8 * rF + this.carrybackRollerFill * 18;
        wearMult = 1 + this.carrybackRollerFill * 3.2 + excessMoist * 1.8;
      } else if (id === 'guides_trc') {
        tT = this.env.roomTemp + 4 * rF + (maxTrcDeg > 5 ? maxTrcDeg * 0.9 : 0);
        wearMult = 1 + (maxTrcDeg > 5 ? 4.0 : 0.4) + (this.faults.active === 'guide' ? 3.0 : 0);
      } else if (id === 'skirtboard') {
        tT =
          this.env.roomTemp +
          deltaMatT * (0.48 + 0.25 * Math.min(1.2, fF)) +
          (absShiftMM > 60 ? 22 : 0) +
          (this.faults.active === 'skirt_ride' ? Math.max(0, (this.faults.skirt_ride.tempC - this.env.roomTemp) * 0.85) : 0);
        wearMult =
          (1 + culletFrac * 2.1 + fF * 0.5) *
          (absShiftMM > 60 || this.faults.active === 'skirt_ride' ? 5.5 : 1);
      } else if (id === 'belt_motor') {
        const ambientDerate = 1 + Math.max(0, this.env.roomTemp - 30) * 0.015;
        tT = this.env.roomTemp + (vDrumAbs > 0.01 ? 14 : 2) + pwrKW * 11.5 * ambientDerate;
        wearMult = (1 + (pwrKW / 4.0) * 1.2) * (pwrKW > 3.6 ? 2.5 : 1);
      } else if (id === 'travel_motor') {
        const ambientDerate = 1 + Math.max(0, this.env.roomTemp - 30) * 0.015;
        tT = this.env.roomTemp + (vTAbs > 0.01 ? 10 : 1.5) + this.faults.travelPwrKW * 22 * ambientDerate;
        wearMult = this.env.isShuttling ? 1.4 + (this.faults.active === 'wheel' || this.faults.active === 'rail' ? 3.0 : 0) : 0.1;
      } else if (id === 'wheels') {
        tT = this.env.roomTemp + (vTAbs > 0.01 ? 12 + this.faults.wheel.impactG * 6.5 : 0);
        wearMult = this.env.isShuttling ? 1.2 + (this.faults.active === 'wheel' ? 5.0 : 0) : 0.1;
      } else if (id === 'frame') {
        tT = this.env.roomTemp + deltaMatT * 0.14 + this.carrybackFrameFill * 8;
        wearMult = 0.25 + this.carrybackFrameFill * 1.5;
      } else if (id === 'rails') {
        tT = this.env.roomTemp + (vTAbs > 0.01 ? 6 + this.faults.rail.elevMM * 0.8 : 0);
        wearMult = this.env.isShuttling ? 0.8 + (this.faults.active === 'rail' ? 4.0 : 0) : 0.1;
      }

      // Responsive thermal convergence so slider/fault temperature changes appear immediately on FLIR view
      st.temp += (tT - st.temp) * Math.min(1, dt * 2.8);
      st.wear = Math.min(100, st.wear + 0.005 * (0.25 + fF * (0.25 + 0.75 * rF)) * wearMult * simDtH);

      if (sp.corr) {
        // High humidity condensation (dewProximity) + wet batch splash moisture accelerate steel corrosion
        const corrMult =
          (Math.max(0, this.env.humidity - 45) / 50) * (1 + dewProximity * 1.4) +
          moistFrac * 1.35 +
          (id === 'frame' || id === 'return_rollers' ? this.carrybackFrameFill * 0.9 : 0);
        st.corrosion = Math.min(100, st.corrosion + 0.005 * corrMult * simDtH);
      }
      const deg = Math.min(99.9, Math.max(st.wear, st.corrosion * 0.85));
      st.lifeH = Math.max(0, Math.round(sp.life * (1 - deg / 100)));

      // Live active-fault & environmental stress penalty so Health mode immediately flags at-risk subsystems
      let liveFaultPenalty = 0;
      const af = this.faults.active;
      if (af === 'jam') {
        const s = this.faults.jam.sev;
        if (id === 'carry_idlers') liveFaultPenalty = 38 + s * 0.54;
        else if (id === 'belt') liveFaultPenalty = 24 + s * 0.34;
        else if (id === 'belt_motor') liveFaultPenalty = 14 + s * 0.20;
      } else if (af === 'head_wear') {
        const s = this.faults.head_wear.sev;
        if (id === 'head_pulley') liveFaultPenalty = 34 + s * 0.58;
        else if (id === 'belt') liveFaultPenalty = 18 + Math.min(55, this.faults.head_wear.slipPct * 1.1);
      } else if (af === 'skirt_ride') {
        const s = this.faults.skirt_ride.sev;
        if (id === 'skirtboard' || id === 'belt') liveFaultPenalty = 34 + s * 0.58;
        else if (id === 'guides_trc') liveFaultPenalty = 22 + s * 0.35;
      } else if (af === 'hard_batch') {
        const s = this.faults.hard_batch.sev;
        if (id === 'belt' || id === 'frame') liveFaultPenalty = (hb.contacting ? 36 : 20) + s * 0.52;
      } else if (af === 'wheel') {
        const s = this.faults.wheel.sev;
        if (id === 'wheels') liveFaultPenalty = 34 + s * 0.58;
        else if (id === 'travel_motor' || id === 'rails') liveFaultPenalty = 16 + s * 0.28;
      } else if (af === 'rail') {
        const s = this.faults.rail.sev;
        if (id === 'rails') liveFaultPenalty = 34 + s * 0.58;
        else if (id === 'wheels' || id === 'travel_motor') liveFaultPenalty = 20 + s * 0.32;
      } else if (af === 'ret') {
        if (id === 'return_rollers') liveFaultPenalty = 88;
        else if (id === 'belt' || id === 'frame') liveFaultPenalty = this.faults.ret.rubbing ? 78 : 44;
      } else if (af === 'tail_skew') {
        const yawAbs = Math.abs(this.faults.tail_skew.yawDeg);
        if (id === 'tail_pulley') liveFaultPenalty = 32 + Math.min(60, yawAbs * 22);
        else if (id === 'belt' || id === 'guides_trc') liveFaultPenalty = 20 + Math.min(62, maxTrcDeg * 2.4);
      } else if (af === 'mis') {
        if (id === 'belt' || id === 'guides_trc') liveFaultPenalty = 32 + Math.min(58, maxTrcDeg * 2.2);
        else if (id === 'skirtboard') liveFaultPenalty = absShiftMM > 50 ? 52 : 24;
      } else if (af === 'guide') {
        if (id === 'guides_trc') liveFaultPenalty = 88;
        else if (id === 'belt') liveFaultPenalty = 42 + Math.min(45, this.faults.guide.snakeMM * 0.55);
      }

      // Live environmental stress penalties even when no discrete fault is active
      if (id === 'belt' && st.temp > sp.maxTemp) {
        liveFaultPenalty = Math.max(liveFaultPenalty, Math.min(82, (st.temp - sp.maxTemp) * 1.55));
      }
      if (id === 'return_rollers' && this.carrybackRollerFill > 0.15) {
        liveFaultPenalty = Math.max(liveFaultPenalty, this.carrybackRollerFill * 52);
      }
      if (id === 'frame' && this.carrybackFrameFill > 0.15) {
        liveFaultPenalty = Math.max(liveFaultPenalty, this.carrybackFrameFill * 38);
      }
      if (id === 'belt_motor' && pwrKW > 3.4) {
        liveFaultPenalty = Math.max(liveFaultPenalty, Math.min(72, (pwrKW - 3.4) * 60));
      }
      if (sp.corr && dewProximity > 0.72) {
        liveFaultPenalty = Math.max(liveFaultPenalty, (dewProximity - 0.72) * 110);
      }

      tempToFlir(st.temp, this.thermalMats[id].emissive);
      this.thermalMats[id].color.copy(this.thermalMats[id].emissive).multiplyScalar(0.58);

      const visualDeg = Math.min(99.9, Math.max(deg, liveFaultPenalty));
      healthToColor(100 - visualDeg, this.healthMats[id].emissive);
      this.healthMats[id].color.copy(this.healthMats[id].emissive).multiplyScalar(0.58);
    });

    this.mats.frame.color.copy(this.baseFrameCol).lerp(this.rustCol, (this.partState.frame.corrosion / 100) * 0.7);
    this.mats.rail.color.copy(this.baseRailCol).lerp(this.rustCol, (this.partState.rails.corrosion / 100) * 0.7);

    if (this.faults.autoTrip && !this.faults.plcTripped) {
      if (this.faults.jam.temp > 180) {
        this.faults.plcTripped = true;
        this.faults.tripReason = isId ? 'PLC TRIP: IDLER MACET >180°C' : 'PLC TRIP: SEIZED IDLER >180°C';
      } else if (this.faults.head_wear.rcAlarm) {
        this.faults.plcTripped = true;
        this.faults.tripReason = isId ? 'PLC TRIP: SENSOR RC UNDERSPEED (>15% SLIP)' : 'PLC TRIP: RC UNDERSPEED (>15% SLIP)';
      } else if (maxTrcDeg > 20 || (this.faults.active === 'skirt_ride' && this.faults.skirt_ride.sev >= 75)) {
        this.faults.plcTripped = true;
        this.faults.tripReason =
          this.faults.active === 'skirt_ride'
            ? isId
              ? 'PLC TRIP: SABUK NAIK KE SKIRTBOARD (PARAH)'
              : 'PLC TRIP: BELT CLIMBING SKIRTBOARD (SEVERE)'
            : isId
              ? 'PLC TRIP: TRC TAHAP-2 MELESET (>20°)'
              : 'PLC TRIP: TRC STAGE-2 MISALIGN (>20°)';
      } else if (pwrKW > 4.2) {
        this.faults.plcTripped = true;
        this.faults.tripReason = isId ? 'PLC TRIP: BEBAN LEBIH MOTOR 4,0 kW' : 'PLC TRIP: 4.0 kW MOTOR OVERLOAD';
      } else if (this.partState.belt.temp > 155) {
        this.faults.plcTripped = true;
        this.faults.tripReason = isId ? 'PLC TRIP: SUHU SABUK MELEBIHI BATAS (>155°C)' : 'PLC TRIP: BELT THERMAL OVERLIMIT (>155°C)';
      }
    }

    let alertMsg = '';
    if (this.faults.plcTripped) alertMsg = this.faults.tripReason;
    else if (this.faults.active === 'jam' && this.faults.jam.temp > 90) {
      alertMsg = isId
        ? `ROLLER MACET & AUS ST#${this.faults.jam.st + 1} (${this.faults.jam.temp.toFixed(0)}°C • AUS ${this.faults.jam.flatMM.toFixed(1)} mm)`
        : `WORN SEIZED ROLLER ST#${this.faults.jam.st + 1} (${this.faults.jam.temp.toFixed(0)}°C • FLAT ${this.faults.jam.flatMM.toFixed(1)} mm)`;
    } else if (this.faults.active === 'hard_batch' && hb.contacting) {
      alertMsg = isId
        ? `KERAK BATCH MENGGORES SABUK (GORES ${hb.gougeMM.toFixed(1)} mm • +${hb.dragN.toFixed(0)} N)`
        : `HARDENED BATCH SCRAPING BELT (GOUGE ${hb.gougeMM.toFixed(1)} mm • +${hb.dragN.toFixed(0)} N)`;
    } else if (this.faults.active === 'tail_skew' && Math.abs(this.faults.tail_skew.yawDeg) > 0.3) {
      alertMsg = isId
        ? `TAIL PULLEY MIRING ${this.faults.tail_skew.yawDeg.toFixed(2)}° • TRC ${maxTrcDeg.toFixed(0)}°`
        : `TAIL PULLEY SKEWED ${this.faults.tail_skew.yawDeg.toFixed(2)}° • TRC ${maxTrcDeg.toFixed(0)}°`;
    } else if (this.faults.active === 'head_wear' && this.faults.head_wear.slipPct > 2) {
      alertMsg = isId
        ? `HEAD PULLEY SLIP (${this.faults.head_wear.slipPct.toFixed(0)}% • RC ${this.faults.head_wear.rcAlarm ? 'ALARM UNDERSPEED' : 'PERINGATAN'})`
        : `HEAD PULLEY SLIPPING (${this.faults.head_wear.slipPct.toFixed(0)}% • RC ${this.faults.head_wear.rcAlarm ? 'UNDERSPEED ALARM' : 'WARN'})`;
    } else if (this.faults.active === 'mis' && maxTrcDeg > 10) {
      alertMsg = isId
        ? `KELURUSAN TRC ${maxTrcDeg > 20 ? 'TRIP TAHAP-2' : 'PERINGATAN TAHAP-1'} (${maxTrcDeg.toFixed(1)}°)`
        : `TRC ALIGNMENT ${maxTrcDeg > 20 ? 'STAGE-2 TRIP' : 'STAGE-1 WARN'} (${maxTrcDeg.toFixed(1)}°)`;
    } else if (this.faults.active === 'skirt_ride') {
      const sr = this.faults.skirt_ride;
      alertMsg = isId
        ? `SABUK NAIK KE SKIRTBOARD ${sr.dir > 0 ? 'KANAN (+Z)' : 'KIRI (-Z)'} (+${sr.climbMM} mm • TUMPAH ${sr.spillTph.toFixed(1)} t/h)`
        : `BELT CLIMBING ${sr.dir > 0 ? 'RIGHT (+Z)' : 'LEFT (-Z)'} SKIRTBOARD (+${sr.climbMM} mm • SPILL ${sr.spillTph.toFixed(1)} t/h)`;
    } else if (this.faults.active === 'wheel' && vTAbs > 0.02) {
      alertMsg = isId
        ? `TUMBUKAN RODA FLAT-SPOT (${this.faults.wheel.freqHz.toFixed(2)} Hz • ${this.faults.vibRMS.toFixed(1)} mm/s)`
        : `WHEEL FLAT-SPOT SHOCK (${this.faults.wheel.freqHz.toFixed(2)} Hz • ${this.faults.vibRMS.toFixed(1)} mm/s)`;
    } else if (this.faults.active === 'rail' && vTAbs > 0.02) {
      alertMsg = isId
        ? `REL SISI DALAM AUS — GERAK ZIGZAG (±${this.faults.rail.lateralMM.toFixed(1)} mm • ${this.faults.rail.yawDeg.toFixed(2)}°)`
        : `RAIL INNER-SIDE WEAR — ZIGZAG HUNTING (±${this.faults.rail.lateralMM.toFixed(1)} mm • ${this.faults.rail.yawDeg.toFixed(2)}°)`;
    } else if (this.faults.active === 'ret' && this.faults.ret.rubbing) {
      alertMsg = isId
        ? `SABUK BALIK MENGGESEK RANGKA (LENDUTAN ${this.faults.ret.sagMM.toFixed(0)} mm)`
        : `RETURN BELT RUBBING CROSSBEAM (SAG ${this.faults.ret.sagMM.toFixed(0)} mm)`;
    } else if (this.faults.active === 'guide' && vAbs > 0.05) {
      alertMsg = isId
        ? `SABUK BERAYUN TANPA GUIDE ROLLER (±${this.faults.guide.snakeMM.toFixed(0)} mm)`
        : `UNRESTRAINED BELT SNAKING (±${this.faults.guide.snakeMM.toFixed(0)} mm)`;
    } else if (this.partState.belt.temp > 110) {
      alertMsg = isId
        ? `SUHU SABUK EP200 MELEBIHI BATAS (${this.partState.belt.temp.toFixed(0)}°C > BATAS 110°C)`
        : `EP200 BELT THERMAL EXCEEDANCE (${this.partState.belt.temp.toFixed(0)}°C > 110°C LIMIT)`;
    } else if (this.env.moisture > 3.0 && this.carrybackRollerFill > 0.25) {
      alertMsg = isId
        ? `PENUMPUKAN KERAK BASAH DI RETURN ROLLER & RANGKA (LEMBAP ${this.env.moisture.toFixed(1)}% • +${F_carryback_drag.toFixed(0)} N)`
        : `WET CARRYBACK BUILDUP ON RETURN ROLLERS & FRAME (${this.env.moisture.toFixed(1)}% MOIST • +${F_carryback_drag.toFixed(0)} N)`;
    } else if (dewProximity > 0.72) {
      alertMsg = isId
        ? `RISIKO KONDENSASI (TITIK EMBUN ${dewPt.toFixed(1)}°C • KOROSI DIPERCEPAT)`
        : `CONDENSATION RISK (DEW PT ${dewPt.toFixed(1)}°C • CORROSION ACCELERATED)`;
    }

    const activeMeta = FAULT_META.find((m) => m.id === this.faults.active)!;
    const sopLabel =
      this.sop.active && !sopOut.completeTestRun
        ? sopOut.lotoLocked
          ? isId
            ? 'LOTO TERKUNCI'
            : 'LOTO LOCKED OUT'
          : isId
            ? 'SOP PERAWATAN'
            : 'SOP MAINTENANCE'
        : activeMeta.label;
    if (this.sop.active && sopOut.lotoLocked && !this.faults.plcTripped) {
      const partName = (isId ? PART_COPY_ID[this.sop.partId].name : PARTS_SPEC[this.sop.partId].name).toUpperCase();
      alertMsg = isId
        ? `LOTO AKTIF — PENGGANTIAN ${partName} SEDANG BERLANGSUNG (ENERGI NOL)`
        : `LOTO ACTIVE — ${partName} REPLACEMENT IN PROGRESS (ZERO ENERGY)`;
    }
    return {
      feedRate: this.env.feedRate,
      beltSpeedAbs: vAbs,
      slipPct: this.faults.head_wear.slipPct,
      teKN: Te / 1000,
      pwrKW,
      vibRMS: this.faults.vibRMS,
      dewPt,
      simHours: this.env.simHours,
      activeFault: this.faults.active,
      activeFaultLabel: sopLabel,
      plcTripped: this.faults.plcTripped,
      alertMsg
    };
  }

  public update(dt: number, elapsed: number): TelemetrySnapshot {
    const snap = this.stepEngineering(dt, elapsed);
    this.updateBeltGeometry(elapsed);
    this.stepDEM(dt, elapsed);

    if (this.smokeActive) {
      let anyAlive = false;
      for (let i = 0; i < NUM_SMOKE; i++) {
        const s = this.smokePool[i];
        if (s.life < s.max) {
          anyAlive = true;
          s.life += dt;
          s.x += s.vx * dt;
          s.y += s.vy * dt;
          s.z += s.vz * dt;
          this.dummy.position.set(s.x, s.y, s.z);
          this.dummy.scale.setScalar(0.5 + (s.life / s.max) * 2.0);
        } else {
          this.dummy.position.set(0, -10, 0);
          this.dummy.scale.setScalar(0.001);
        }
        this.dummy.updateMatrix();
        this.smokeMesh.setMatrixAt(i, this.dummy.matrix);
      }
      this.smokeMesh.instanceMatrix.needsUpdate = true;
      this.smokeActive = anyAlive;
    }

    if (this.sparkActive) {
      let anyAlive = false;
      for (let i = 0; i < NUM_SPARKS; i++) {
        const p = this.sparkPool[i];
        if (p.life < p.max) {
          anyAlive = true;
          p.life += dt;
          p.vy -= 9.81 * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.z += p.vz * dt;
          this.dummy.position.set(p.x, p.y, p.z);
          this.dummy.scale.setScalar(1 - p.life / p.max);
        } else {
          this.dummy.position.set(0, -10, 0);
          this.dummy.scale.setScalar(0.001);
        }
        this.dummy.updateMatrix();
        this.sparkMesh.setMatrixAt(i, this.dummy.matrix);
      }
      this.sparkMesh.instanceMatrix.needsUpdate = true;
      this.sparkActive = anyAlive;
    }

    const dsDrum = this.env.drumSpeed * dt;
    const dsBelt = this.env.beltSpeed * dt;
    if (Math.abs(dsDrum) > 1e-6) this.headSpinGroup.rotation.y -= dsDrum / DRUM_R;
    if (Math.abs(dsBelt) > 1e-6) {
      this.beltMap.offset.y -= (dsBelt / this.beltObj.totalPerim) * this.beltObj.uvRepeatV;
      this.streamTex.offset.y -= Math.abs(dsBelt) * 2.8;
      this.tailSpinGroup.rotation.y -= dsBelt / DRUM_R;
      for (let s = 0; s < 9; s++) {
        for (let r = 0; r < 3; r++) {
          if (!(this.faults.active === 'jam' && this.faults.jam.st === s && this.faults.jam.rol === r)) {
            this.carryRollers[s][r].mesh.rotation.y -= dsBelt / CARRY_R;
          }
        }
      }
      this.spinReturn.forEach((item) => {
        item.mesh.rotation.y += dsBelt / item.r;
      });
    }

    if (elapsed - this.lastTexT > 0.35 && !(this.sop.active && this.sop.partId === 'belt')) {
      this.lastTexT = elapsed;
      const scU =
        this.faults.active === 'hard_batch' && this.faults.hard_batch.gougeMM > 0.05
          ? Math.max(0.08, Math.min(0.92, 0.5 + (this.faults.hard_batch.zMM * 0.001) / (2 * BELT_HALF_W)))
          : -1;
      const texKey = `${Math.round(this.partState.belt.wear)}|${Math.round(this.partState.belt.temp)}|${Math.round(this.env.moisture * 5)}|${scU.toFixed(2)}|${Math.round(this.faults.hard_batch.gougeMM * 5)}`;
      if (texKey !== this.lastBeltTexKey) {
        this.lastBeltTexKey = texKey;
        this.updateBeltTexture(this.partState.belt.wear, this.partState.belt.temp, this.env.moisture, scU, this.faults.hard_batch.gougeMM);
      }
    }

    return snap;
  }
}
