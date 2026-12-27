export type PartId =
  | 'belt'
  | 'head_pulley'
  | 'tail_pulley'
  | 'frame'
  | 'skirtboard'
  | 'carry_idlers'
  | 'return_rollers'
  | 'belt_motor'
  | 'travel_motor'
  | 'wheels'
  | 'rails'
  | 'guides_trc';

export type PartCategory = 'belt_pulleys' | 'idlers' | 'frame_chute' | 'drive_rails';

export const CATEGORY_LABELS: Record<PartCategory, string> = {
  belt_pulleys: 'Belt & Drums',
  idlers: 'Idlers & Guides',
  frame_chute: 'Structure & Skirt',
  drive_rails: 'Drives & Rail Bogie'
};

export interface PartSpec {
  pin: number;
  id: PartId;
  name: string;
  manualRef: string;
  category: PartCategory;
  material: string;
  props: string;
  maxTemp: number;
  warnTemp: number;
  life: number;
  corr: boolean;
  summary: string;
  specs: Array<{ label: string; value: string }>;
  maintenance: string[];
  safetyNote: string;
  anchor: [number, number, number];
  explodeOffset: [number, number, number];
  cameraPose: {
    pos: [number, number, number];
    target: [number, number, number];
  };
}

export const PARTS_SPEC: Record<PartId, PartSpec> = {
  belt: {
    pin: 1,
    id: 'belt',
    name: 'EP200 Rubber Belt (800 mm)',
    manualRef: 'SP81515010 · Sec. 4.1 · DIN-Y EP200/4-Ply',
    category: 'belt_pulleys',
    material: 'EP200/4-Ply DIN-Y SBR/EPDM (65 Shore A)',
    props: 'Max: 110°C · 800 mm × 12 mm · 35° Trough',
    maxTemp: 110,
    warnTemp: 85,
    life: 18000,
    corr: false,
    summary:
      'Heat-resistant 4-ply EP200 polyester-polyamide carcass belt with 65 Shore A EPDM cover operating in a 35° three-roll trough profile along the 6.0 m shuttle frame.',
    specs: [
      { label: 'Specification', value: 'EP200/4-Ply DIN-Y SBR/EPDM' },
      { label: 'Dimensions', value: '800 mm W × 12 mm Thick' },
      { label: 'Trough Angle', value: '35° Carry / Flat Return' },
      { label: 'Thermal Limit', value: '110 °C Max (Warn 85 °C)' }
    ],
    maintenance: [
      'Inspect top cover along center seam for hot cullet scorch marks or hardened batch gouges.',
      'Check cold-spliced step-lap joint integrity and measure cover wear gauge every 1,000 operating hours.'
    ],
    safetyNote: 'Apply 1-man-1-key LOTO on both 4.0 kW belt & 1.5 kW travel drives, try-start verify, and chock rail wheels before touching belt.',
    anchor: [0.4, 0.96, 0.0],
    explodeOffset: [0, 1.44, 0],
    cameraPose: { pos: [-2.6, 2.05, 3.0], target: [0.2, 0.9, 0] }
  },
  head_pulley: {
    pin: 2,
    id: 'head_pulley',
    name: 'Crowned Head Drive Pulley (Ø400)',
    manualRef: 'SP81515010 · Sec. 4.2 · Head Drive Drum',
    category: 'belt_pulleys',
    material: 'Q345B Crowned Shell + Diamond Rubber Lagging',
    props: 'Ø400 × 950 mm · Inward Crown · μ = 0.38 Lagging',
    maxTemp: 110,
    warnTemp: 85,
    life: 32000,
    corr: true,
    summary:
      'Inward-crowned Ø400 × 950 mm heavy-duty steel drive drum bonded with 12 mm diamond-grooved rubber lagging (μ = 0.38) coupled directly to the SEW KA77 4.0 kW helical-bevel drive.',
    specs: [
      { label: 'Drum Size', value: 'Ø400 × 950 mm Face' },
      { label: 'Lagging', value: '12 mm Diamond Rubber (μ=0.38)' },
      { label: 'Crown Profile', value: 'Symmetric Self-Centering' }
    ],
    maintenance: [
      'Monitor lagging groove depth; uneven lagging wear reduces capstan wrap friction and causes slip.',
      'Grease spherical roller pillow-block bearings through Zerk nipples on shift schedule.'
    ],
    safetyNote: 'Keep nip-point guards closed during drive rotation tests.',
    anchor: [-3.0, 0.72, 0.56],
    explodeOffset: [-0.88, 0.46, 0],
    cameraPose: { pos: [-4.45, 1.35, 1.55], target: [-3.0, 0.72, 0] }
  },
  tail_pulley: {
    pin: 3,
    id: 'tail_pulley',
    name: 'Tail Pulley & Screw Take-Up',
    manualRef: 'SP81515010 · Sec. 4.3 · Tension Unit + RC Sensor',
    category: 'belt_pulleys',
    material: 'Q345B Plain Shell + 45# Shaft + M30 Screws',
    props: 'Ø400 × 950 mm · ±40 mm Screw Take-Up + RC Sensor',
    maxTemp: 100,
    warnTemp: 85,
    life: 36000,
    corr: true,
    summary:
      'Plain-faced Ø400 × 950 mm tail return pulley mounted on twin M30 threaded screw take-up frames (±40 mm travel) with inductive zero-speed/underspeed rotation sensor (RC).',
    specs: [
      { label: 'Drum Size', value: 'Ø400 × 950 mm Plain Shell' },
      { label: 'Adjustment', value: 'Twin M30 Screw Take-Up (±40 mm)' },
      { label: 'Protection', value: 'Inductive RC Underspeed Switch' }
    ],
    maintenance: [
      'Verify equal left/right take-up screw thread extension to avoid tail yaw skew and belt drift.',
      'Keep inductive RC proximity sensor target gap at 3–5 mm from pulse disc.'
    ],
    safetyNote: 'Release belt tension gradually when re-squaring tail pillow blocks.',
    anchor: [2.95, 0.72, 0.56],
    explodeOffset: [0.88, 0.46, 0],
    cameraPose: { pos: [4.55, 1.38, 1.45], target: [3.0, 0.75, 0] }
  },
  frame: {
    pin: 4,
    id: 'frame',
    name: 'Main Shuttle Frame & Cable Mast',
    manualRef: 'M005325 Rev B · Q235B Welded Channel Chassis',
    category: 'frame_chute',
    material: 'Q235B Structural Channel + Epoxy Zinc',
    props: '1,150 mm Frame · 1,070 mm Pedestals · 1,945 mm Mast',
    maxTemp: 150,
    warnTemp: 110,
    life: 80000,
    corr: true,
    summary:
      '6.0 m C-channel welded structural shuttle carriage supported on twin 1,070 mm wheel pedestals (4,000 mm wheelbase) with integrated crossbeams and 1,945 mm power-festoon cable mast.',
    specs: [
      { label: 'Center-to-Center', value: '6,000 mm Length' },
      { label: 'Frame Width', value: '1,150 mm C-Channel' },
      { label: 'Wheelbase', value: '4,000 mm · 1,070 mm Pedestals' },
      { label: 'Cable Mast Height', value: '1,945 mm Structural Post' }
    ],
    maintenance: [
      'Wash or scrape hardened glass batch/cullet crust off lower bogie crossbeams every week.',
      'Inspect structural welds at wheel pedestal corners for fatigue cracks.'
    ],
    safetyNote: 'Chock rail wheels before disconnecting travel brake or loosening structural bolts.',
    anchor: [-1.72, 1.48, -0.62],
    explodeOffset: [0, 0.52, -0.8],
    cameraPose: { pos: [-4.85, 2.75, 5.1], target: [0, 0.78, 0] }
  },
  skirtboard: {
    pin: 5,
    id: 'skirtboard',
    name: 'AR400 Skirtboard, Hopper & Seal',
    manualRef: 'SP81515010 · Sec. 5.1 · Fixed Feed Chute & Skirt',
    category: 'frame_chute',
    material: 'Q235B + AR400 Wear Liner + NR/SBR 60A Seal',
    props: '4,300 mm Len · 690 mm Opening · 21.4° Slope',
    maxTemp: 120,
    warnTemp: 90,
    life: 9000,
    corr: true,
    summary:
      'Overhead stationary feed hopper with AR400 replaceable abrasion liners feeding onto a 4,300 mm long sloped Q235B skirtboard trough sealed at belt edges by adjustable NR/SBR 60 Shore A rubber strips.',
    specs: [
      { label: 'Skirt Length', value: '4,300 mm Continuous' },
      { label: 'Liner Plate', value: 'AR400 Quenched & Tempered' },
      { label: 'Edge Seal', value: 'NR/SBR 60 Shore A Rubber' }
    ],
    maintenance: [
      'Adjust clamp bolts to maintain a light kissing contact between rubber seal and running belt.',
      'Check AR400 hopper wear liners for silica-sand grooving or bridged material buildup.'
    ],
    safetyNote: 'Lock out upstream batch feeder gate before clearing clogged hopper throat.',
    anchor: [0.0, 1.65, 0.42],
    explodeOffset: [0, 1.4, 0],
    cameraPose: { pos: [-2.85, 2.65, 3.1], target: [0, 1.35, 0] }
  },
  carry_idlers: {
    pin: 6,
    id: 'carry_idlers',
    name: 'STKM11A Carrying Idlers (27× Ø89)',
    manualRef: 'SP81515010 · Sec. 4.4 · 9× Three-Roll Garland Stations',
    category: 'idlers',
    material: 'STKM11A Seamless Tube + 6204-2RS Bearings',
    props: '9 Stations @ 600 mm · 35° Exact Tangent',
    maxTemp: 105,
    warnTemp: 90,
    life: 25000,
    corr: true,
    summary:
      'Nine 3-roll 35° troughing idler stations (27× Ø89 mm STKM11A steel rollers with sealed 6204-2RS bearings) spaced at 600 mm pitch supporting the loaded batch stream.',
    specs: [
      { label: 'Station Count', value: '9 Stations × 3 Rollers (27 pcs)' },
      { label: 'Pitch / Angle', value: '600 mm Pitch · 35° Wing Angle' },
      { label: 'Shell & Bearing', value: 'Ø89 mm STKM11A · 6204-2RS' }
    ],
    maintenance: [
      'Listen for bearing rumble and scan thermal profile; replace any seized roller immediately before shell flat-spotting.',
      'Remove packed sand fines from wing bracket clearances.'
    ],
    safetyNote: 'Never clear jammed idlers while conveyor belt is moving.',
    anchor: [-0.6, 0.88, 0.42],
    explodeOffset: [0, 0.66, 0],
    cameraPose: { pos: [1.35, 1.55, 1.65], target: [-0.4, 0.88, 0] }
  },
  return_rollers: {
    pin: 7,
    id: 'return_rollers',
    name: 'Return Rollers (3× Ø110×950 mm)',
    manualRef: 'SP81515010 · Sec. 4.5 · Lower Return Run Supports',
    category: 'idlers',
    material: 'Q235B Seamless Tube + 6205-2RS + Ø28 Shaft',
    props: 'X = -2.20 m (Lower Tensioner) · X = -0.10 m & +2.00 m',
    maxTemp: 100,
    warnTemp: 85,
    life: 22000,
    corr: true,
    summary:
      'Three Ø110 × 950 mm flat return support rollers with slotted drop-bracket housings carrying the underside return belt safely clear of lower shuttle crossbeams.',
    specs: [
      { label: 'Roller Count', value: '3× Ø110 × 950 mm Assemblies' },
      { label: 'Bearings / Shaft', value: '6205-2RS on Ø28 mm Shaft' },
      { label: 'Critical Clearance', value: '8–12 mm max catenary sag' }
    ],
    maintenance: [
      'Verify all three return rollers are installed and spinning freely; missing rollers cause catenary sag and steel crossbeam rub.',
      'Check mounting bracket locknuts for vibration loosening.'
    ],
    safetyNote: 'Support return belt strand with a wooden wedge before unbolting roller brackets.',
    anchor: [-0.1, 0.46, 0.5],
    explodeOffset: [0, 0.2, 0],
    cameraPose: { pos: [-0.8, 0.55, 2.55], target: [-0.4, 0.45, 0] }
  },
  belt_motor: {
    pin: 8,
    id: 'belt_motor',
    name: 'SEW KA77 4.0 kW Belt Drive',
    manualRef: 'SP81515010 · Sec. 6.1 · Head Shaft Gearmotor',
    category: 'drive_rails',
    material: 'GG20 Cast Iron + 20MnCr5 Bevel Gears',
    props: 'Left (-Z) Head Mount · Horizontal · Class F',
    maxTemp: 105,
    warnTemp: 90,
    life: 40000,
    corr: true,
    summary:
      'SEW Eurodrive KA77 4.0 kW hollow-shaft helical-bevel gearmotor mounted horizontally on the left (-Z) head pulley extension with integrated torque arm and yellow shaft guard.',
    specs: [
      { label: 'Motor Rating', value: '4.0 kW · 380V / 50Hz · Class F' },
      { label: 'Gear Unit', value: 'SEW KA77 Helical-Bevel' },
      { label: 'Mounting Side', value: 'Head Pulley Left (-Z)' }
    ],
    maintenance: [
      'Inspect synthetic CLP gear oil level through sight plug and check cooling fan shroud intake.',
      'Verify torque-arm rubber bushing integrity during reversing cycles.'
    ],
    safetyNote: 'Reinstall yellow rotating-shaft guard before energizing drive contactor.',
    anchor: [-2.65, 0.72, -0.82],
    explodeOffset: [-0.88, 0.46, -0.68],
    cameraPose: { pos: [-3.95, 1.25, -2.55], target: [-2.65, 0.72, -0.55] }
  },
  travel_motor: {
    pin: 9,
    id: 'travel_motor',
    name: 'SEW KA77 1.5 kW Travel Drive',
    manualRef: 'M005325 Rev B · Sec. 6.2 · Shuttle Rail Propulsion',
    category: 'drive_rails',
    material: 'GG20 Cast Iron + Class F Insulation',
    props: 'Left (-Z) Front Axle · Vertical Upright',
    maxTemp: 105,
    warnTemp: 90,
    life: 45000,
    corr: true,
    summary:
      'Upright 1.5 kW SEW helical-bevel brake gearmotor driving the front Ø240 mm rail axle at 0.55 m/s shuttle travel speed with electromagnetic fail-safe parking brake.',
    specs: [
      { label: 'Motor Rating', value: '1.5 kW Brake Gearmotor' },
      { label: 'Travel Speed', value: '0.55 m/s Reversible' },
      { label: 'Mounting Axis', value: 'Front Axle (-Z) Vertical' }
    ],
    maintenance: [
      'Check brake air-gap clearance and test limit-switch stopping repeatability at both ends of travel.',
      'Clear dust from vertical motor fan cowl.'
    ],
    safetyNote: 'De-energize travel VFD and verify rail end bumpers before entering track pit.',
    anchor: [-2.0, 0.46, -0.92],
    explodeOffset: [0, 0.17, -0.92],
    cameraPose: { pos: [-3.4, 1.05, -2.45], target: [-2.0, 0.45, -0.6] }
  },
  wheels: {
    pin: 10,
    id: 'wheels',
    name: 'Double-Flanged Rail Wheels (Ø240)',
    manualRef: 'M005325 Rev B · Sec. 3.4 · 4× Bogie Wheelsets',
    category: 'drive_rails',
    material: '42CrMo4 Forged Steel (320 HB)',
    props: '4,000 mm Wheelbase · 1,480 mm Rail Gauge',
    maxTemp: 140,
    warnTemp: 100,
    life: 50000,
    corr: true,
    summary:
      'Four forged 42CrMo4 double-flanged steel wheels (Ø240 mm tread, 320 HB hardened) running inside spherical pillow blocks across the 1,480 mm Vignoles crane-rail gauge.',
    specs: [
      { label: 'Tread Diameter', value: 'Ø240 mm Double-Flanged' },
      { label: 'Wheel Material', value: '42CrMo4 Forged (320 HB)' },
      { label: 'Gauge / Wheelbase', value: '1,480 mm × 4,000 mm' }
    ],
    maintenance: [
      'Inspect wheel treads for brake-lock flat spots causing periodic shock thumps.',
      'Check flange thickness and axle pillow-block grease retention.'
    ],
    safetyNote: 'Always place physical rail wheel chocks on both rails when servicing axles.',
    anchor: [2.0, 0.22, 0.74],
    explodeOffset: [0, 0.17, 0],
    cameraPose: { pos: [3.2, 0.55, 2.05], target: [2.0, 0.22, 0.74] }
  },
  rails: {
    pin: 11,
    id: 'rails',
    name: 'Vignoles Steel Rails (1,480 mm)',
    manualRef: 'M005325 Rev B · Sec. 2.1 · Fixed Floor Track',
    category: 'drive_rails',
    material: 'U71Mn High-Manganese Rail Steel',
    props: '1,480 mm C-C · 90 mm Height · 11.4 m Compact Stage Track',
    maxTemp: 150,
    warnTemp: 100,
    life: 90000,
    corr: true,
    summary:
      'Parallel U71Mn high-manganese Vignoles steel rails spaced 1,480 mm center-to-center on bolted tie plates with clip anchors and yellow polyurethane end buffer stops.',
    specs: [
      { label: 'Track Gauge', value: '1,480 mm Center-to-Center' },
      { label: 'Rail Section', value: '90 mm Height U71Mn Steel' },
      { label: 'End Protection', value: 'Dual Yellow Buffer Stops' }
    ],
    maintenance: [
      'Keep rail inner gauge face free of cullet & check for flange-induced side wear causing shuttle zigzag hunting.',
      'Retorque tie-plate anchor clips after shock events.'
    ],
    safetyNote: 'Maintain clear 500 mm walkway beside active shuttle travel rails.',
    anchor: [3.6, 0.08, 0.74],
    explodeOffset: [0, 0, 0.22],
    cameraPose: { pos: [4.6, 0.85, 2.35], target: [3.2, 0.08, 0.74] }
  },
  guides_trc: {
    pin: 12,
    id: 'guides_trc',
    name: 'Edge Guide Rollers & TRC Switch',
    manualRef: 'SP81515010 · Sec. 7.1 · Belt Tracking & Trip Protection',
    category: 'idlers',
    material: 'Hardened Steel Ø38×130 + IP65 Alignment Switch',
    props: '4× Edge Trackers + TRC @ Top Frame (-2.26 m) + Pull-Cord RSW',
    maxTemp: 75,
    warnTemp: 65,
    life: 30000,
    corr: false,
    summary:
      'Four Ø38 × 130 mm hardened steel edge-guide rollers paired with twin IP65 two-stage belt-alignment limit switches (TRC Stage-1 Alarm >12°, Stage-2 Trip >20°) mounted directly atop the 1,150 mm side frame flange at X = -2.26 m, plus full-length emergency pull-cord switch.',
    specs: [
      { label: 'Edge Rollers', value: '4× Ø38 × 130 mm Vertical' },
      { label: 'TRC Location', value: 'X = -2.26 m Top Frame Flange' },
      { label: 'TRC Thresholds', value: 'Stage-1 >12° / Stage-2 >20°' },
      { label: 'Emergency Stop', value: 'Pull-Cord RSW Outboard Web' }
    ],
    maintenance: [
      'Confirm all 4 edge guide rollers turn smoothly without belt-edge notching.',
      'Test TRC lever arm microswitches and green/amber/red beacon interlock quarterly.'
    ],
    safetyNote: 'Never tie or bypass pull-cord trip wires or TRC alignment switches.',
    anchor: [-2.26, 0.92, 0.56],
    explodeOffset: [0, 0.62, 0.38],
    cameraPose: { pos: [-1.15, 1.42, 2.25], target: [-2.26, 0.88, 0.45] }
  }
};

export const PART_IDS = Object.keys(PARTS_SPEC) as PartId[];
export const CONVEYOR_PARTS: PartSpec[] = PART_IDS.map((id) => PARTS_SPEC[id]);

export type FaultId =
  | 'healthy'
  | 'jam'
  | 'hard_batch'
  | 'tail_skew'
  | 'head_wear'
  | 'mis'
  | 'skirt_ride'
  | 'wheel'
  | 'rail'
  | 'ret'
  | 'guide';

export interface FaultMeta {
  id: FaultId;
  label: string;
  sub: string;
}

export const FAULT_META: FaultMeta[] = [
  { id: 'healthy', label: 'Healthy Operation', sub: 'All subsystems nominal' },
  { id: 'jam', label: 'Worn & Jammed Carry Roller', sub: 'Inward flat chord + overheat' },
  { id: 'hard_batch', label: 'Hardened Batch on Bottom Steel', sub: 'Crust above wheel · scratches belt' },
  { id: 'tail_skew', label: 'Tail Pulley Misalignment', sub: 'Take-up adjuster skew' },
  { id: 'head_wear', label: 'Worn Head Pulley (Crowned)', sub: 'Lagging wear + capstan slip' },
  { id: 'mis', label: 'Belt Misalignment', sub: 'General tracking drift' },
  { id: 'skirt_ride', label: 'Belt Climbing Skirtboard', sub: 'Severe misalignment · edge rides up skirt' },
  { id: 'wheel', label: 'Worn Rail Wheel', sub: 'Ø240 flat-spot impact' },
  { id: 'rail', label: 'Worn Vignoles Rail', sub: 'Inner-side wear · shuttle zigzag' },
  { id: 'ret', label: 'Missing Return Roller', sub: 'CEMA catenary sag & rub' },
  { id: 'guide', label: 'Missing Guide Rollers', sub: 'Ø38 removed · snaking' }
];

export type CameraPresetId = 'iso' | 'side' | 'section' | 'head' | 'tail' | 'underside';

export interface CameraPresetSpec {
  id: CameraPresetId;
  label: string;
  pos: [number, number, number];
  tgt: [number, number, number];
}

export const CAMERA_PRESETS: CameraPresetSpec[] = [
  { id: 'iso', label: 'Overview', pos: [-6.75, 3.65, 7.65], tgt: [0.55, 1.12, 0] },
  { id: 'side', label: 'Side', pos: [0.95, 1.55, 11.4], tgt: [0.95, 1.18, 0] },
  { id: 'section', label: 'Section', pos: [4.2, 0.88, 0.02], tgt: [0, 0.76, 0] },
  { id: 'head', label: 'Head', pos: [-5.15, 1.35, 2.05], tgt: [-3.15, 0.85, -0.25] },
  { id: 'tail', label: 'Tail', pos: [4.45, 1.32, 1.25], tgt: [3.0, 0.75, 0] },
  { id: 'underside', label: 'Under', pos: [-1.25, -1.45, 2.85], tgt: [-0.2, 0.45, 0] }
];
