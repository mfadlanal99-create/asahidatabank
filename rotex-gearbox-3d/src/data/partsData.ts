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
  housing: 'Cylindrical Casing & Covers',
  lower_drive: 'Input Shaft, Pulley & Stopper'
};

// Coordinate scale: 1 unit = 100 mm (e.g. Ø316 mm = 3.16 units, 344 mm = 3.44 units).
// Base plate bottom at y = 0.00; primary input shaft axis at X = 0, Z = 0; eccentric throw e = 0.14 (14 mm).
export const ROTEX_PARTS: PartSpec[] = [
  {
    id: 'taper_shaft',
    calloutNumber: 1,
    name: '1. Taper Shaft Simplified',
    drawingLabel: 'shaft tapper (Ø50 → 36.84 taper)',
    manualRef: '2D Assy Rotex #1 · Sec. A-A "shaft tapper"',
    category: 'upper_eccentric',
    summary:
      'Precision-ground output conical taper spindle coupling the eccentric head to the Rotex gyratory screen frame. Seated off-center inside the 1310Z self-aligning pivot bearing.',
    specs: [
      { label: 'Journal Ø', value: 'Ø50.00 mm (k6 fit)' },
      { label: 'Conical Taper', value: 'Ø50 → 36.84 mm + Key' },
      { label: 'Material', value: 'S45C / SCM440 Hardened' },
      { label: 'Orbital Stroke', value: '28.0 mm Gyratory Circle' }
    ],
    maintenance: [
      'Inspect conical taper surface for fretting corrosion or galling before seating screen drive hub.',
      'Check feather key fit and M50 fine locknut thread condition prior to torqueing Special Nut (#6).'
    ],
    safetyNote: 'Support overhead screen yoke with hoist before unbolting Taper Shaft.',
    explodeOffset: [0, 2.25, 0],
    pinAnchor: [0.22, 4.48, 0.16],
    cameraPose: { pos: [2.15, 4.55, 2.55], target: [0.14, 4.05, 0] }
  },
  {
    id: 'eccentric_coupling_2',
    calloutNumber: 2,
    name: '2. Eccentric Coupling-2',
    drawingLabel: 'pulley eccentric atas (Ø110 bore / 39.38)',
    manualRef: '2D Assy Rotex #2 · Sec. A-A "pulley eccentric atas"',
    category: 'upper_eccentric',
    summary:
      'Upper coaxial cylindrical eccentric housing (39.38 mm height) with an internally offset Ø110 mm bore that seats Pivot Bearing (#4) while its asymmetric wall thickness acts as counterweight.',
    specs: [
      { label: 'Outer / Bore Ø', value: 'Ø148 mm OD / Ø110 mm ID' },
      { label: 'Stack Height', value: '39.38 mm (Drawing Ref)' },
      { label: 'Material', value: 'SS41 Turned Billet' },
      { label: 'Counterbalance', value: 'Eccentric thick-wall mass' }
    ],
    maintenance: [
      'Verify alignment dowels and coupling cap screw torque evenly to prevent unbalance vibration.',
      'Keep mating faces between Coupling-1 and Coupling-2 clean and burr-free.'
    ],
    safetyNote: 'Match-mark angular phase relative to Eccentric Coupling-1 before disassembly.',
    explodeOffset: [0, 1.45, 0],
    pinAnchor: [0.76, 3.48, 0.2],
    cameraPose: { pos: [2.35, 3.85, 2.7], target: [0.05, 3.45, 0] }
  },
  {
    id: 'pivot_rotex',
    calloutNumber: 3,
    name: '3. Pivot Rotex Simplified',
    drawingLabel: 'tutup atas & pivot collar (Ø60 / Ø50)',
    manualRef: '2D Assy Rotex #3 · Sec. A-A "tutup atas"',
    category: 'upper_eccentric',
    summary:
      'Bolted circular top retainer cover and Ø60 mm stepped labyrinth seal collar closing the upper Ø110 mm eccentric bearing pocket around the Taper Shaft.',
    specs: [
      { label: 'Seal Collar Ø', value: 'Ø60.0 mm OD / Ø50.0 ID' },
      { label: 'Fasteners', value: '6× M8 Socket Cap Screws' },
      { label: 'Material', value: 'SS41 Turned Cover' }
    ],
    maintenance: [
      'Inspect upper lip seal against Ø60/Ø50 collar step for grease weepage or dust ingress.',
      'Tighten 6× M8 top retainer screws evenly in star sequence.'
    ],
    safetyNote: 'Replace elastomer lip seal every bearing overhaul.',
    explodeOffset: [0, 1.85, 0],
    pinAnchor: [-0.68, 3.72, 0.24],
    cameraPose: { pos: [-2.15, 4.05, 2.45], target: [0.08, 3.68, 0] }
  },
  {
    id: 'pivot_bearing',
    calloutNumber: 4,
    name: '4. Pivot Bearing (SKF 1310Z / 6310)',
    drawingLabel: 'bearing 1310Z / SKF 6310 tutup atas',
    manualRef: '2D Assy Rotex #4 (SKF 6310) · Sec. A-A "bearing 1310Z"',
    category: 'bearings',
    summary:
      'Upper eccentric pivot bearing (50 × 110 × 27 mm) seated inside Eccentric Coupling-2. Double-row self-aligning 1310Z / shielded 6310 tolerates screen-frame angular deflection.',
    specs: [
      { label: 'Bearing Code', value: 'SKF 1310-Z / 6310-Z' },
      { label: 'Bore × OD × W', value: '50 × 110 × 27 mm' },
      { label: 'Shielding', value: 'Upper Z Dust Shield' },
      { label: 'Grease', value: 'EP2 Lithium Complex' }
    ],
    maintenance: [
      'Monitor upper turret bearing temperature (< 75 °C) and ultrasonic noise trend.',
      'Mount inner ring using induction heater (max 110 °C)—never hammer through balls.'
    ],
    safetyNote: 'Replace if radial internal clearance exceeds 0.08 mm.',
    explodeOffset: [0, 1.65, 0],
    pinAnchor: [0.14, 3.48, -0.45],
    cameraPose: { pos: [0.25, 3.65, 3.2], target: [0.1, 3.48, 0] },
    requiresSection: true
  },
  {
    id: 'eccentric_coupling_1',
    calloutNumber: 5,
    name: '5. Eccentric Coupling-1',
    drawingLabel: 'pulley eccentric bawah (36.53)',
    manualRef: '2D Assy Rotex #5 · Sec. A-A "pulley eccentric bawah"',
    category: 'upper_eccentric',
    summary:
      'Lower coaxial cylindrical coupling flange keyed onto the top of Shaft Driving Rotex Modif (#10), transmitting rotary torque into the upper eccentric bearing carrier (#2).',
    specs: [
      { label: 'Outer Ø / Step', value: 'Ø152 mm / 36.53 mm ref' },
      { label: 'Drive Interface', value: 'Keyed + Bolted Spigot' },
      { label: 'Material', value: 'SS41 Machined Steel' }
    ],
    maintenance: [
      'Check drive keyway and spigot face runout (< 0.03 mm TIR) during rebuild.',
      'Torque coupling screws to specification with medium threadlocker.'
    ],
    safetyNote: 'Support eccentric turret weight before unbolting Coupling-1.',
    explodeOffset: [0, 1.15, 0],
    pinAnchor: [-0.76, 3.16, 0.22],
    cameraPose: { pos: [-2.35, 3.45, 2.65], target: [0, 3.18, 0] }
  },
  {
    id: 'special_nut',
    calloutNumber: 6,
    name: '6. Special Nut Simplified',
    drawingLabel: 'nut tapper & nut shaft (KM10 Locknut)',
    manualRef: '2D Assy Rotex #6 · Sec. A-A "nut tapper / nut shaft"',
    category: 'upper_eccentric',
    summary:
      'Precision 4-slot KM10 shaft locknut and tabbed lock washer clamping the Taper Shaft inner bearing shoulder inside Pivot Bearing 1310Z.',
    specs: [
      { label: 'Thread', value: 'M50 × 1.5 Metric Fine' },
      { label: 'Profile', value: '4 Recessed Spanner Slots' },
      { label: 'Material', value: 'S45C Carbon Steel' }
    ],
    maintenance: [
      'Always bend a new MB washer tab firmly into one of the 4 radial KM slots.',
      'Use proper C-hook spanner wrench; never strike slots with punch or chisel.'
    ],
    safetyNote: 'Confirm lock-washer tang engagement before running drive.',
    explodeOffset: [0, 2.05, 0],
    pinAnchor: [0.46, 3.88, 0.14],
    cameraPose: { pos: [1.75, 4.18, 2.05], target: [0.14, 3.86, 0] }
  },
  {
    id: 'housing_2',
    calloutNumber: 7,
    name: '7. Housing 2 & Bearing SKF 6410Z',
    drawingLabel: 'housing 2 (R90) + bearing 6410Z tutup atas',
    manualRef: '2D Assy Rotex #7 · Sec. A-A "bearing 6410Z" (R90 / 124)',
    category: 'bearings',
    summary:
      'Concentric upper cylindrical bearing turret (R90 = Ø180 mm barrel, Ø216 mm base flange) bolted onto Tutup Box, housing heavy-series deep-groove ball bearing SKF 6410Z (50 × 130 × 31 mm).',
    specs: [
      { label: 'Bearing Code', value: 'SKF 6410-Z (Heavy Series)' },
      { label: 'Bore × OD × W', value: '50 × 130 × 31 mm' },
      { label: 'Turret Barrel', value: 'Ø180.0 mm (R90 Drawing)' },
      { label: 'Base Flange', value: '6× M10 Socket Cap Screws' }
    ],
    maintenance: [
      'Re-grease SKF 6410Z chamber every 4,000 operating hours with NLGI #2 lithium complex grease.',
      'Inspect H7 housing bore for fretting marks when replacing bearing.'
    ],
    safetyNote: 'Verify Z-shield faces upward per Section A-A ("tutup atas").',
    explodeOffset: [0, 0.72, 0],
    pinAnchor: [0.92, 2.62, 0.28],
    cameraPose: { pos: [2.65, 2.95, 2.95], target: [0, 2.62, 0] }
  },
  {
    id: 'tutup_box',
    calloutNumber: 8,
    name: '8. Tutup Box (Upper Cylinder Lid)',
    drawingLabel: 'tutup box circular flange cap (Ø330 / Ø316)',
    manualRef: '2D Assy Rotex #8 · Sec. A-A top drum plate',
    category: 'housing',
    summary:
      'Circular SS41 top cover plate (Ø330 mm outer lip) piloting into the Ø277.62 mm Pulley Box bore, sealing the belt chamber and supporting Housing 2 above and House Bearing Modif below.',
    specs: [
      { label: 'Flange OD', value: 'Ø330 mm (pilots Ø277.62)' },
      { label: 'Elevation', value: '211–227 mm above base' },
      { label: 'Perimeter Bolts', value: '8× M12 Socket Cap Screws' },
      { label: 'Material', value: 'SS41 Steel Plate' }
    ],
    maintenance: [
      'Check spigot fit into Pulley Box ID (277.62 mm) to maintain concentricity between upper and lower bearings.',
      'Torque 8× M12 perimeter screws evenly in cross pattern.'
    ],
    safetyNote: 'Use lifting eye bolts in tapped jacking holes when hoisting Tutup Box.',
    explodeOffset: [0, 0.42, 0],
    pinAnchor: [-1.58, 2.2, 0.42],
    cameraPose: { pos: [-3.35, 2.75, 3.45], target: [0, 2.15, 0] }
  },
  {
    id: 'cover_top',
    calloutNumber: 9,
    name: '9. Cover (Housing 2 Retainer)',
    drawingLabel: 'cover bearing cap (124 mm elevation)',
    manualRef: '2D Assy Rotex #9 · Sec. A-A "cover" (124)',
    category: 'housing',
    summary:
      'Bolted circular bearing retainer plate (Ø180 mm) clamping the outer race of SKF 6410Z inside Housing 2 at the 124 mm upper step.',
    specs: [
      { label: 'Outer Diameter', value: 'Ø180.0 mm (matches R90)' },
      { label: 'Fasteners', value: '6× M10 Socket Cap Screws' },
      { label: 'Shaft Seal', value: 'Radial Oil/Dust Lip Seal' }
    ],
    maintenance: [
      'Verify axial preload shim clearance on SKF 6410Z outer ring before final torque.',
      'Inspect shaft seal lip riding on spacer collar.'
    ],
    safetyNote: 'Protect seal lip from keyway burrs during installation.',
    explodeOffset: [0, 0.94, 0],
    pinAnchor: [0.88, 2.93, -0.2],
    cameraPose: { pos: [2.45, 3.25, 2.65], target: [0, 2.9, 0] }
  },
  {
    id: 'shaft_driving',
    calloutNumber: 10,
    name: '10. Shaft Driving Rotex Modif',
    drawingLabel: 'shaft modifikasi + collar (Ø50 / 38.81 / 51.05)',
    manualRef: '2D Assy Rotex #10 · Sec. A-A "shaft modifikasi"',
    category: 'lower_drive',
    summary:
      'Coaxial vertical input spindle running from the bottom left-hand stopper thread ("ulir kiri") and V-belt pulley upward through NF410, spacer collar, and SKF 6410Z to drive Eccentric Coupling-1.',
    specs: [
      { label: 'Bearing Seats', value: 'Ø50.00 mm g6 Ground' },
      { label: 'Spacer Collar', value: '38.81 / 51.05 mm steps' },
      { label: 'Bottom Tip', value: 'Left-Hand ("Ulir Kiri")' },
      { label: 'Material', value: 'S45C Induction Hardened' }
    ],
    maintenance: [
      'Verify total indicator runout (TIR < 0.02 mm) across both Ø50 mm bearing journals.',
      'Inspect pulley parallel keyway and bottom left-hand threads for wear.'
    ],
    safetyNote: 'Bottom stopper thread is LEFT-HANDED—turn opposite standard RH bolts to loosen.',
    explodeOffset: [0, -0.55, 0],
    pinAnchor: [0.05, 1.95, 0.25],
    cameraPose: { pos: [0.2, 2.15, 4.35], target: [0, 1.85, 0] },
    requiresSection: true
  },
  {
    id: 'cover_1',
    calloutNumber: 11,
    name: '11. Cover 1 (Lower Bearing Cap)',
    drawingLabel: 'cover 1 internal retainer ring',
    manualRef: '2D Assy Rotex #11 · Sec. A-A lower bearing cap',
    category: 'housing',
    summary:
      'Internal annular retainer cap bolted to the underside of House Bearing Modif (#12) right above the driven V-pulley, clamping the lower NF410 / SKF 6410 bearing outer race.',
    specs: [
      { label: 'Location', value: 'Inside Pulley Box above sheave' },
      { label: 'Fasteners', value: '6× M10 Upward Cap Bolts' },
      { label: 'Material', value: 'SS41 Turned Ring' }
    ],
    maintenance: [
      'Check bolt retention and grease seal condition whenever Pulley Driven is removed.',
      'Clean belt rubber dust from lower seal face.'
    ],
    safetyNote: 'Support shaft axially before unbolting Cover 1.',
    explodeOffset: [0, -0.22, 0],
    pinAnchor: [-0.72, 1.48, 0.15],
    cameraPose: { pos: [-0.25, 1.65, 3.85], target: [0, 1.6, 0] },
    requiresSection: true
  },
  {
    id: 'house_bearing_modif',
    calloutNumber: 12,
    name: '12. House Bearing Modif + NF410',
    drawingLabel: 'flange modifikasi (68–72 / 42) + bearing NF410',
    manualRef: '2D Assy Rotex #12 · Sec. A-A "flange modifikasi / bearing NF410"',
    category: 'bearings',
    summary:
      'Internal modified bearing diaphragm pedestal piloting snugly inside the Ø277.62 mm Pulley Box beneath Tutup Box (68–72 mm drop, 42 mm pocket), housing cylindrical roller bearing NF410 / SKF 6410.',
    specs: [
      { label: 'Bearing Code', value: 'NF410 Roller / SKF 6410' },
      { label: 'Pedestal Drop', value: '68–72 mm · 42 mm pocket' },
      { label: 'Outer Pilot', value: 'Ø277.62 mm H7 Drum Fit' },
      { label: 'Role', value: 'Absorbs radial V-belt pull' }
    ],
    maintenance: [
      'Inspect NF410 cylindrical rollers and raceways for spalling from excessive V-belt tension.',
      'Ensure outer flange seats squarely against Tutup Box underside.'
    ],
    safetyNote: 'Do not over-tension V-belts beyond OEM deflection spec.',
    explodeOffset: [0, 0.15, 0],
    pinAnchor: [-1.05, 1.75, 0.15],
    cameraPose: { pos: [-0.2, 1.95, 4.15], target: [0, 1.75, 0] },
    requiresSection: true
  },
  {
    id: 'dudukan_housing',
    calloutNumber: 13,
    name: '13. Dudukan Housing Modif & Pulley Box',
    drawingLabel: 'pulley box (Ø316 / Ø277.62) + square base plate',
    manualRef: '2D Assy Rotex #13 · Sec. A-A "pulley box" (316 / 277.62 / 197 / 85 / 47)',
    category: 'housing',
    summary:
      'Smooth Ø316 mm OD × Ø277.62 mm ID cylindrical steel casing welded onto the flat 348×348 mm square Dudukan base plate (4 corner anchor holes + central rectangular underside cutout), with a single 85 mm × 104° side belt-entry window 47 mm above the base.',
    specs: [
      { label: 'Cylinder OD / ID', value: 'Ø316.0 mm / Ø277.62 mm' },
      { label: 'Belt Window', value: '85 mm tall (47 mm from base)' },
      { label: 'Drum Height', value: '197 mm cylindrical wall' },
      { label: 'Base Plate', value: 'SS41 Square + Bottom Cutout' }
    ],
    maintenance: [
      'Inspect circumferential weld between cylindrical Pulley Box and square Dudukan base plate.',
      'Keep the 85 mm belt cutout window and rectangular underside access slot clear of cullet buildup.'
    ],
    safetyNote: 'Ensure external V-belt guard encloses belt run before energizing motor.',
    explodeOffset: [0, -0.32, 0],
    pinAnchor: [-1.58, 1.15, 0.65],
    cameraPose: { pos: [4.55, 2.55, 4.65], target: [0, 1.35, 0] }
  },
  {
    id: 'pulley_driven',
    calloutNumber: 14,
    name: '14. Pulley Driven (Multi-Groove V-Sheave)',
    drawingLabel: 'pulley V-sheave (85 mm · 24.63 / 32.12 steps)',
    manualRef: '2D Assy Rotex "Pulley Driven" · Sec. A-A "pulley"',
    category: 'lower_drive',
    summary:
      'Precision multi-groove V-belt driven pulley enclosed inside the Ø277.62 mm cylindrical drum directly behind the 85 mm side belt window, keyed onto Shaft Driving Rotex Modif.',
    specs: [
      { label: 'Sheave OD', value: 'Ø244 mm (inside Ø277.62 ID)' },
      { label: 'Rim Width', value: '85.0 mm (7× V-Grooves)' },
      { label: 'Web / Hub Steps', value: '24.63 mm / 32.12 mm' },
      { label: 'Bore', value: 'Ø50.0 mm + Parallel Key' }
    ],
    maintenance: [
      'Inspect V-grooves visibly through the 85 mm cylinder window for sidewall polishing or wear.',
      'Align motor drive sheave coplanar within 1.0 mm using laser or straightedge.'
    ],
    safetyNote: 'Perform LOTO on drive motor before reaching into belt window or bottom cutout.',
    explodeOffset: [0, -1.15, 0],
    pinAnchor: [1.22, 0.92, 0.15],
    cameraPose: { pos: [3.25, 1.2, 2.45], target: [0.3, 0.95, 0] }
  },
  {
    id: 'stopper_pulley',
    calloutNumber: 15,
    name: '15. Stopper Pulley & Ulir Kiri',
    drawingLabel: 'stopper plate · ulir kiri untuk stopper',
    manualRef: '2D Assy Rotex #15 · Sec. A-A "stopper plate / ulir kiri"',
    category: 'lower_drive',
    summary:
      'Circular 4-bolt pulley retaining plate and central left-hand threaded locking bolt ("ulir kiri untuk stopper") accessible from underneath through the rectangular cutout in Dudukan Housing Modif.',
    specs: [
      { label: 'Center Thread', value: 'LEFT-HAND ("ULIR KIRI")' },
      { label: 'Plate Fasteners', value: '4× Bottom Socket Screws' },
      { label: 'Clearance Zone', value: '47.0 mm lower chamber' },
      { label: 'Material', value: 'SS41 Plate + Hardened Bolt' }
    ],
    maintenance: [
      'CAUTION: Central stopper bolt uses a LEFT-HAND thread—turn clockwise (viewed from below) to LOOSEN.',
      'Verify all 4 stopper plate screws are torqued and safety-checked via bottom rectangular cutout.'
    ],
    safetyNote: 'Clearly tag LH thread direction before maintenance team applies impact wrench.',
    explodeOffset: [0, -1.72, 0],
    pinAnchor: [0.0, 0.4, 0.25],
    cameraPose: { pos: [2.05, -0.65, 2.45], target: [0, 0.45, 0] }
  }
];

export const PARTS_BY_ID: Record<PartId, PartSpec> = ROTEX_PARTS.reduce(
  (acc, part) => {
    acc[part.id] = part;
    return acc;
  },
  {} as Record<PartId, PartSpec>
);
