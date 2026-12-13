export type PartId =
  | 'taper_shaft'
  | 'eccentric_coupling_2'
  | 'pivot_rotex'
  | 'pivot_bearing'
  | 'eccentric_coupling_1'
  | 'special_nut'
  | 'housing_2'
  | 'tutup_box'
  | 'cover_top'
  | 'shaft_driving'
  | 'cover_1'
  | 'house_bearing_modif'
  | 'dudukan_housing'
  | 'pulley_driven'
  | 'stopper_pulley';

export type PartCategory = 'upper_eccentric' | 'bearings' | 'housing' | 'lower_drive';

export interface PartSpec {
  id: PartId;
  calloutNumber: number;
  name: string;
  drawingLabel: string;
  manualRef: string;
  category: PartCategory;
  summary: string;
  specs: Array<{ label: string; value: string }>;
  maintenance: string[];
  safetyNote: string;
  explodeOffset: [number, number, number];
  pinAnchor: [number, number, number];
  cameraPose: {
    pos: [number, number, number];
    target: [number, number, number];
  };
  requiresSection?: boolean;
}

export const CATEGORY_LABELS: Record<PartCategory, string> = {
  upper_eccentric: 'Taper & Eccentric Turret',
  bearings: 'Rolling Bearings',
  housing: 'Cylindrical Box & Covers',
  lower_drive: 'Drive Shaft, Pulley & Stopper'
};

// Exact 1:1 CAD metric scale: 1 Three.js unit = 100.0 mm (0.01 unit = 1.0 mm).
// Base plate bottom at Y = 0.00 (L-angle skids at Y = -0.50..0.00); top of Taper Shaft at Y = 6.88 (688 mm).
// Main driving shaft axis at X = 0, Z = 0; eccentric upper turret offset at X = +0.2073 (+20.73 mm).
export const ROTEX_PARTS: PartSpec[] = [
  {
    id: 'taper_shaft',
    calloutNumber: 1,
    name: 'Taper Shaft',
    drawingLabel: 'BOM #1 · Ø50 journal → conical taper → Ø36.84 thread + cotter hole',
    manualRef: '2D Assy Rotex #1 · Section A-A',
    category: 'upper_eccentric',
    summary:
      'Eccentrically offset (+20.73 mm) output gyratory spindle with spherical bottom foot, (39.38) mm lower locknut thread, Ø50.0 mm bearing journal, precision conical taper, and Ø36.84 mm externally threaded top stud with transverse cotter-pin through-hole.',
    specs: [
      { label: 'Top Thread Stud', value: 'Ø36.84 mm + Cotter Hole' },
      { label: 'Bearing Journal', value: 'Ø50.00 mm (in 1310Z)' },
      { label: 'Lower Thread', value: '(39.38) mm Locknut' },
      { label: 'Eccentric Throw', value: '20.73 mm (41.46 mm Orbit)' }
    ],
    maintenance: [
      'Inspect conical taper surface for fretting before seating overhead Rotex screen drive yoke.',
      'Always install a fresh split cotter pin through the Ø36.84 mm top threaded stud cross-hole.'
    ],
    safetyNote: 'Support screen drive head weight overhead before unthreading top castle nut.',
    explodeOffset: [0, 2.55, 0],
    pinAnchor: [0.39, 6.15, 0.14],
    cameraPose: { pos: [2.75, 6.25, 3.15], target: [0.21, 5.75, 0] }
  },
  {
    id: 'eccentric_coupling_2',
    calloutNumber: 2,
    name: 'Upper Eccentric Coupling',
    drawingLabel: 'BOM #2 · 138 mm step · Ø110 bore · (39.38) inner neck',
    manualRef: '2D Assy Rotex #2 · Section A-A',
    category: 'upper_eccentric',
    summary:
      'Upper stepped eccentric bearing housing centered on the +20.73 mm offset axis (Ø236 mm lower flange at 138 mm above top drum lid stepping to Ø146 / Ø136 mm), enclosing the Ø110.0 mm 1310Z bearing pocket and (39.38) mm inner collar.',
    specs: [
      { label: 'Shoulder Height', value: '138.0 mm above Top Cover' },
      { label: 'Bearing Pocket', value: 'Ø110.0 mm H7 (1310Z)' },
      { label: 'Inner Neck Bore', value: '(39.38) mm Ref' },
      { label: 'Flange OD', value: 'Ø236 mm (6× Cap Screws)' }
    ],
    maintenance: [
      'Verify mating spigot fit and torque all 6 counterbored coupling socket screws evenly.',
      'Inspect Ø110 mm internal bore for fretting wear during 1310Z pivot bearing replacement.'
    ],
    safetyNote: 'Match-mark angular alignment with Lower Eccentric Coupling prior to unbolting.',
    explodeOffset: [0, 1.65, 0],
    pinAnchor: [1.38, 4.65, 0.2],
    cameraPose: { pos: [3.25, 5.05, 3.55], target: [0.21, 4.75, 0] }
  },
  {
    id: 'pivot_rotex',
    calloutNumber: 3,
    name: 'Upper Pivot Retainer Cover',
    drawingLabel: 'BOM #3 · Ø60 seal collar / Ø50 bore',
    manualRef: '2D Assy Rotex #3 · Section A-A (Ø60 / Ø50)',
    category: 'upper_eccentric',
    summary:
      'Bolted circular upper retainer cap (Ø136 mm flange with 6× M8 socket cap screws) and raised Ø60.0 mm stepped labyrinth dust-seal collar closing the Ø110 mm 1310Z pivot bearing chamber around the Ø50 mm Taper Shaft.',
    specs: [
      { label: 'Seal Collar OD', value: 'Ø60.0 mm (around Ø50)' },
      { label: 'Retainer Flange', value: 'Ø136.0 mm (6× M8 Bolts)' },
      { label: 'Centerline', value: '+20.73 mm Eccentric Axis' }
    ],
    maintenance: [
      'Inspect upper rotary lip seal inside the Ø60 mm collar for grease leakage or batch dust ingress.',
      'Tighten 6× M8 retainer cap screws in a cross pattern.'
    ],
    safetyNote: 'Renew dust lip seal on every scheduled bearing overhaul.',
    explodeOffset: [0, 2.1, 0],
    pinAnchor: [-0.45, 5.26, 0.22],
    cameraPose: { pos: [-2.65, 5.55, 3.05], target: [0.21, 5.28, 0] }
  },
  {
    id: 'pivot_bearing',
    calloutNumber: 4,
    name: 'Pivot Bearing (1310Z / SKF 6310)',
    drawingLabel: 'BOM #4 · Top-Shielded 1310Z / SKF 6310 (Ø50 × Ø110)',
    manualRef: '2D Assy Rotex #4 · Section A-A (SKF 6310)',
    category: 'bearings',
    summary:
      'Upper eccentric pivot bearing (50 mm bore × 110 mm OD × 28 mm width) with upward Z dust shield, transmitting circular gyratory motion from Upper Eccentric Coupling into Taper Shaft.',
    specs: [
      { label: 'Bearing Code', value: '1310Z / SKF 6310' },
      { label: 'Bore × OD × W', value: 'Ø50 × Ø110 × 28 mm' },
      { label: 'Shield Orientation', value: 'Z Dust Shield Facing Up' }
    ],
    maintenance: [
      'Ensure the Z metal dust shield faces UPWARD during installation.',
      'Monitor upper turret vibration and bearing temperature (< 75 °C).'
    ],
    safetyNote: 'Heat inner race via induction heater (max 110 °C); never press through rolling balls.',
    explodeOffset: [0, 1.88, 0],
    pinAnchor: [0.75, 5.04, -0.15],
    cameraPose: { pos: [0.35, 5.15, 4.1], target: [0.21, 5.02, 0] },
    requiresSection: true
  },
  {
    id: 'eccentric_coupling_1',
    calloutNumber: 5,
    name: 'Lower Eccentric Coupling',
    drawingLabel: 'BOM #5 · coaxial neck → +20.73 eccentric Ø235 flange',
    manualRef: '2D Assy Rotex #5 · Section A-A',
    category: 'upper_eccentric',
    summary:
      'Lower coaxial-to-eccentric transition coupling seated coaxially on the Ø36.53 mm upper drive shaft and shaft locknut while offsetting its Ø235.1 mm bolted upper flange by +20.73 mm to carry Upper Eccentric Coupling.',
    specs: [
      { label: 'Flange OD', value: 'Ø235.1 mm (+20.73 Offset)' },
      { label: 'Shaft Interface', value: 'Ø36.53 mm + Locknut' },
      { label: 'Top Elevation', value: '438 mm (124 + 314 datum)' }
    ],
    maintenance: [
      'Inspect interlocking outer spigot rim (Ø235 mm) and coaxial bore fit for runout.',
      'Verify shaft locknut torque inside lower hub pocket before bolting Upper Coupling.'
    ],
    safetyNote: 'Support eccentric upper head assembly before loosening coupling screws.',
    explodeOffset: [0, 1.32, 0],
    pinAnchor: [-0.96, 4.25, 0.22],
    cameraPose: { pos: [-3.15, 4.65, 3.45], target: [0.1, 4.28, 0] }
  },
  {
    id: 'special_nut',
    calloutNumber: 6,
    name: 'Taper Shaft Locknut',
    drawingLabel: 'BOM #6 · (39.38) threaded bore · paired with 36.53 shaft nut',
    manualRef: '2D Assy Rotex #6 · Section A-A',
    category: 'upper_eccentric',
    summary:
      'Slotted precision locknut recessed inside the underside pocket of Upper Eccentric Coupling beneath bearing 1310Z, clamping the (39.38) mm lower threaded journal of Taper Shaft.',
    specs: [
      { label: 'Thread Bore', value: '(39.38) mm Taper Foot' },
      { label: 'Location', value: 'Recessed under 1310Z' },
      { label: 'Companion Nut', value: 'Drive Shaft Nut (36.53 mm)' }
    ],
    maintenance: [
      'Tighten taper locknut with C-spanner before mating Upper and Lower Eccentric Couplings.',
      'Engage lock washer tab cleanly into radial slot.'
    ],
    safetyNote: 'Confirm axial clamping of Taper Shaft inner race before closing eccentric coupling.',
    explodeOffset: [0, 1.5, 0],
    pinAnchor: [0.21, 4.72, -0.28],
    cameraPose: { pos: [0.3, 4.78, 3.85], target: [0.21, 4.72, 0] },
    requiresSection: true
  },
  {
    id: 'housing_2',
    calloutNumber: 7,
    name: 'Upper Bearing Housing & 6410Z',
    drawingLabel: 'BOM #7 · Housing 2 (124 datum) + top-shielded bearing 6410Z',
    manualRef: '2D Assy Rotex #7 · Section A-A (SKF 6410-Z)',
    category: 'bearings',
    summary:
      'Concentric upper bearing housing bolted onto Top Drum Cover (Ø254 mm base flange, Ø177 mm barrel, lower pilot lip at 124 mm below shaft top), housing heavy-duty deep-groove ball bearing SKF 6410Z.',
    specs: [
      { label: 'Bearing Code', value: 'SKF 6410-Z (Top Shield)' },
      { label: 'Journal / Bore', value: 'Ø38.81 shaft / Ø126 pocket' },
      { label: 'Base Flange', value: 'Ø254.0 mm (6× Cap Bolts)' },
      { label: 'Height Datum', value: '124.0 mm to shaft top' }
    ],
    maintenance: [
      'Install SKF 6410Z with metal Z dust shield facing UPWARD per Section A-A.',
      'Lubricate with EP2 lithium complex grease every 4,000 operating hours.'
    ],
    safetyNote: 'Check pilot spigot concentricity through Top Drum Cover bore during assembly.',
    explodeOffset: [0, 0.82, 0],
    pinAnchor: [1.18, 3.62, 0.28],
    cameraPose: { pos: [3.45, 3.95, 3.75], target: [0, 3.65, 0] }
  },
  {
    id: 'tutup_box',
    calloutNumber: 8,
    name: 'Main Top Drum Cover (340 H)',
    drawingLabel: 'BOM #8 · Ø459 mm plate + 4 diagonal bolting ears (340 mm)',
    manualRef: '2D Assy Rotex #8 · Section A-A (340 mm datum)',
    category: 'housing',
    summary:
      'Circular SS41 top cover lid (Ø459 mm OD, top face at exact 340.0 mm above base bottom) with lower pilot ring seating inside the Ø435 mm Pulley Box ID and 4 diagonal 45° rounded bolting ears.',
    specs: [
      { label: 'Top Elevation', value: '340.0 mm from base bottom' },
      { label: 'Lid Diameter', value: 'Ø459.0 mm (pilots Ø435)' },
      { label: 'Center Bore', value: 'Ø115.7 mm (Housing 2 seat)' },
      { label: 'Perimeter Ears', value: '4× Diagonal 45° Bolted Lugs' }
    ],
    maintenance: [
      'Ensure underside locating ring seats flush into Pulley Box top rim before tightening the 4 diagonal ear bolts.',
      'Keep upper mounting surface flat and clean under Upper Bearing Housing flange.'
    ],
    safetyNote: 'Lift level to avoid binding pilot ring against cylinder bore.',
    explodeOffset: [0, 0.48, 0],
    pinAnchor: [-2.28, 3.36, 0.45],
    cameraPose: { pos: [-4.65, 3.95, 4.75], target: [0, 3.3, 0] }
  },
  {
    id: 'cover_top',
    calloutNumber: 9,
    name: 'Upper Bearing Retainer Cap',
    drawingLabel: 'BOM #9 · upper 6410Z bearing retainer ring',
    manualRef: '2D Assy Rotex #9 · Section A-A',
    category: 'housing',
    summary:
      'Bolted circular bearing retainer ring (Ø158 mm OD, 6× socket cap screws) clamping the outer race of SKF 6410Z on top of Upper Bearing Housing directly beneath Lower Eccentric Coupling.',
    specs: [
      { label: 'Outer Diameter', value: 'Ø157.8 mm' },
      { label: 'Fasteners', value: '6× Socket Cap Screws' },
      { label: 'Role', value: 'Clamps 6410Z outer race' }
    ],
    maintenance: [
      'Verify axial clamp clearance on 6410Z outer ring and inspect shaft seal lip.',
      'Torque 6× retainer screws evenly.'
    ],
    safetyNote: 'Protect inner seal edge when sliding over Ø36.53 mm shaft threads.',
    explodeOffset: [0, 1.06, 0],
    pinAnchor: [0.78, 3.96, -0.18],
    cameraPose: { pos: [2.85, 4.18, 3.15], target: [0, 3.92, 0] }
  },
  {
    id: 'shaft_driving',
    calloutNumber: 10,
    name: 'Modified Main Drive Shaft & Collar',
    drawingLabel: 'BOM #10 · 344 L · 24.63 / 32.12 / 38.81 / 51.05 / 36.53 + Ø90 collar',
    manualRef: '2D Assy Rotex #10 · Section A-A',
    category: 'lower_drive',
    summary:
      'Primary 344.0 mm vertical modified driving spindle (coaxial X=0, Z=0) stepped across Ø24.63 (pulley), Ø32.12, Ø38.81 (NF410), Ø51.05 (with Ø90 mm collar at 197 mm elevation), Ø38.81 (6410Z), and Ø36.53 mm upper thread + shaft locknut.',
    specs: [
      { label: 'Total Length', value: '344.0 mm (Y = 94..438)' },
      { label: 'Lower Steps', value: 'Ø24.63 → Ø32.12 → Ø38.81' },
      { label: 'Body & Collar', value: 'Ø51.05 shaft · Ø90 collar (197)' },
      { label: 'Upper Journal', value: 'Ø38.81 (6410Z) → Ø36.53' }
    ],
    maintenance: [
      'Check runout (< 0.02 mm TIR) across both Ø38.81 mm bearing journals and Ø24.63 mm pulley seat.',
      'Confirm Ø90 mm spacer collar sits cleanly at 197 mm above shaft bottom (42 mm above mid cover).'
    ],
    safetyNote: 'Bottom blind stopper bore uses a LEFT-HAND thread while top Ø36.53 thread is right-hand.',
    explodeOffset: [0, -0.75, 0],
    pinAnchor: [0.45, 3.05, 0.12],
    cameraPose: { pos: [0.25, 2.95, 5.85], target: [0, 2.75, 0] },
    requiresSection: true
  },
  {
    id: 'cover_1',
    calloutNumber: 11,
    name: 'Mid-Deck Bearing Retainer Cap',
    drawingLabel: 'BOM #11 · Cover 1 on mid bearing flange (42 / 68–72 clearance)',
    manualRef: '2D Assy Rotex #11 · Section A-A (42 / 68–72 mm)',
    category: 'housing',
    summary:
      'Stepped circular bearing retainer cap (Ø163 mm flange + Ø73.5 mm central seal boss) bolted on top of the Mid-Deck Bearing Housing inside Pulley Box, sitting 42 mm below the Ø90 collar (68–72 mm below upper deck).',
    specs: [
      { label: 'Flange / Boss Ø', value: 'Ø163.0 mm / Ø73.5 mm' },
      { label: 'Collar Clearance', value: '42.0 mm below Ø90 collar' },
      { label: 'Deck Clearance', value: '68–72 mm below upper rim' }
    ],
    maintenance: [
      'Inspect grease seal around Ø51.05 mm shaft and torque 6× cap screws onto Mid-Deck Housing.',
      'Verify 42 mm axial clearance beneath the Ø90 mm shaft collar.'
    ],
    safetyNote: 'Access internal retainer bolts by lifting Main Top Drum Cover (#8) off upper drum.',
    explodeOffset: [0, 0.25, 0],
    pinAnchor: [-0.81, 2.45, 0.14],
    cameraPose: { pos: [-0.25, 2.65, 5.25], target: [0, 2.45, 0] },
    requiresSection: true
  },
  {
    id: 'house_bearing_modif',
    calloutNumber: 12,
    name: 'Mid-Deck Bearing Housing & NF410',
    drawingLabel: 'BOM #12 · Modified flange + bearing NF410 / SKF 6410',
    manualRef: '2D Assy Rotex #12 · Section A-A (NF410)',
    category: 'bearings',
    summary:
      'Modified internal bearing housing (Ø248 mm base flange, Ø163 mm upper boss) bolted directly onto the horizontal mid-height partition deck inside Pulley Box right above the driven V-pulley, housing cylindrical roller bearing NF410.',
    specs: [
      { label: 'Bearing Code', value: 'NF410 Roller / SKF 6410' },
      { label: 'Flange / Boss Ø', value: 'Ø248.0 mm / Ø163.0 mm' },
      { label: 'Shaft Journal', value: 'Ø38.81 mm lower seat' },
      { label: 'Mounting', value: 'On Y = 191 mm mid-height deck' }
    ],
    maintenance: [
      'Inspect NF410 cylindrical rollers and raceways for radial V-belt tension wear.',
      'Torque 6× base flange bolts securely onto the internal Pulley Box partition deck.'
    ],
    safetyNote: 'Maintain proper V-belt tension to maximize NF410 service life.',
    explodeOffset: [0, 0.1, 0],
    pinAnchor: [1.18, 2.05, 0.14],
    cameraPose: { pos: [0.25, 2.35, 5.45], target: [0, 2.15, 0] },
    requiresSection: true
  },
  {
    id: 'dudukan_housing',
    calloutNumber: 13,
    name: 'Pulley Box & Base Skid Frame',
    drawingLabel: 'BOM #13 · 316 H × Ø459 OD drum · 470² base · 2× L-skids',
    manualRef: '2D Assy Rotex #13 · Section A-A (316 / 340 / 85 / 47)',
    category: 'housing',
    summary:
      'SS41 welded cylindrical drum (316 mm tall, Ø459 mm OD / Ø435 mm ID) with open +X belt-entry portal down to the 470×470×16 mm square base plate, internal mid-height bearing partition deck (85 mm above shaft tip), Ø115.7 mm circular bottom bore, 4 upper bolting lugs, and 2 parallel L 50×50×6 underside skids.',
    specs: [
      { label: 'Drum Height × OD', value: '316.0 mm H × Ø459 mm OD' },
      { label: 'Belt Portal', value: '280 W × 150 H (to base top)' },
      { label: 'Internal Deck', value: '85 mm above shaft bottom' },
      { label: 'Base & Skids', value: '470×470×16 + 2× L 280×50' }
    ],
    maintenance: [
      'Inspect welds joining the 316 mm cylindrical wall, internal mid-height partition deck, 470×470 base plate, and two L-angle mounting skids.',
      'Keep the open side belt portal and Ø115.7 mm circular bottom bore free of batch/cullet dust.'
    ],
    safetyNote: 'Ensure external V-belt guard is secured before energizing motor.',
    explodeOffset: [0, -0.35, 0],
    pinAnchor: [-2.29, 1.85, 0.85],
    cameraPose: { pos: [6.35, 3.85, 6.45], target: [0, 2.15, 0] }
  },
  {
    id: 'pulley_driven',
    calloutNumber: 14,
    name: 'Driven V-Belt Pulley (Ø277.62)',
    drawingLabel: 'BOM #14 · Ø277.62 mm OD · 5 V-grooves · 47 mm clearance',
    manualRef: '2D Assy Rotex #14 · Section A-A (Ø277.62 / 47)',
    category: 'lower_drive',
    summary:
      '5-groove V-belt driven sheave with exact Ø277.62 mm outer diameter and asymmetric recessed cast web, seated on the Ø24.63 mm lower shaft step inside the lower chamber at 47.0 mm clearance above the base plate.',
    specs: [
      { label: 'Outer Diameter', value: 'Ø277.62 mm (5× V-Grooves)' },
      { label: 'Base Clearance', value: '47.0 mm above base plate' },
      { label: 'Hub Bore', value: 'Ø24.63 mm + Parallel Key' },
      { label: 'Rim Width', value: '101.0 mm (Y = 63..164)' }
    ],
    maintenance: [
      'Check all 5 V-belt grooves through the 280 mm open cylinder portal for sidewall wear.',
      'Verify coplanar sheave alignment within 1.0 mm across belt span.'
    ],
    safetyNote: 'Lock out drive motor before reaching through belt portal.',
    explodeOffset: [0, -1.45, 0],
    pinAnchor: [1.39, 1.14, 0.15],
    cameraPose: { pos: [4.65, 1.55, 2.95], target: [0.35, 1.15, 0] }
  },
  {
    id: 'stopper_pulley',
    calloutNumber: 15,
    name: 'Pulley Stopper Plate & LH Bolt',
    drawingLabel: 'BOM #15 · Stepped cup + Left-Hand stopper bolt (via Ø115.7 bore)',
    manualRef: '2D Assy Rotex #15 · Section A-A (LH Thread)',
    category: 'lower_drive',
    summary:
      'Stepped circular pulley retaining plate (Ø68.1 mm OD) and central LEFT-HAND threaded locking bolt threading into the bottom of Modified Main Drive Shaft, accessible from underneath through the Ø115.7 mm circular base bore between the two L-angle skids.',
    specs: [
      { label: 'Center Thread', value: 'LEFT-HAND (Reverse Thread)' },
      { label: 'Stopper Plate', value: 'Ø68.1 mm stepped cup' },
      { label: 'Bottom Access', value: 'Via Ø115.7 mm circular bore' }
    ],
    maintenance: [
      'CAUTION: Central stopper bolt is LEFT-HAND threaded—turn CLOCKWISE (viewed from underneath) to LOOSEN.',
      'Inspect stopper plate seating through the Ø115.7 mm circular base opening.'
    ],
    safetyNote: 'Tag Left-Hand thread direction clearly before applying wrench from underneath.',
    explodeOffset: [0, -2.05, 0],
    pinAnchor: [0.0, 0.88, 0.22],
    cameraPose: { pos: [2.65, -1.35, 2.95], target: [0, 0.65, 0] }
  }
];

export const PARTS_BY_ID: Record<PartId, PartSpec> = ROTEX_PARTS.reduce(
  (acc, part) => {
    acc[part.id] = part;
    return acc;
  },
  {} as Record<PartId, PartSpec>
);
