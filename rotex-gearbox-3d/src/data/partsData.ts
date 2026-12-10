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
  isSectionCut?: boolean;
}

export const CATEGORY_LABELS: Record<PartCategory, string> = {
  upper_eccentric: 'Taper & Eccentric Head',
  bearings: 'Rolling Bearings',
  housing: 'Housings, Covers & Base',
  lower_drive: 'Input Shaft, Pulley & Stopper'
};

// Coordinate convention: 1 unit = 100 mm (e.g., 344 mm = 3.44 units, Ø316 mm = Ø3.16 units).
// Base sits at y = 0.00; primary drive axis is X=0, Z=0. Eccentric throw e = 0.19 units (19 mm = 38 mm orbit).
export const ROTEX_PARTS: PartSpec[] = [
  {
    id: 'taper_shaft',
    calloutNumber: 1,
    name: '1. Taper Shaft Simplified',
    drawingLabel: 'shaft tapper (Ø50 / 36.84)',
    manualRef: '2D Assy Rotex #1 · Sec. A-A "shaft tapper"',
    category: 'upper_eccentric',
    summary:
      'Precision-ground output taper spindle coupling the eccentric head to the Rotex gyratory screen frame. Rides eccentrically (38 mm orbital throw) inside the 1310Z self-aligning pivot bearing.',
    specs: [
      { label: 'Journal Ø', value: 'Ø50.00 mm (k6 fit)' },
      { label: 'Top Neck', value: '36.84 mm Taper + Key' },
      { label: 'Material', value: 'S45C / SCM440 Hardened' },
      { label: 'Eccentric Throw', value: 'e = 19.0 mm (38 mm orbit)' }
    ],
    maintenance: [
      'Inspect conical taper surface for fretting corrosion or galling before seating screen frame hub.',
      'Check feather keyway edges and top locking thread condition prior to torqueing Special Nut (#6).'
    ],
    safetyNote: 'Support overhead screen yoke with rigging hoist before unbolting Taper Shaft.',
    explodeOffset: [0, 2.35, 0],
    pinAnchor: [0.22, 4.95, 0.2],
    cameraPose: { pos: [2.25, 4.95, 2.75], target: [0.18, 4.25, 0] }
  },
  {
    id: 'eccentric_coupling_2',
    calloutNumber: 2,
    name: '2. Eccentric Coupling-2',
    drawingLabel: 'pulley eccentric atas (Ø110 / 39.38)',
    manualRef: '2D Assy Rotex #2 · Sec. A-A "pulley eccentric atas"',
    category: 'upper_eccentric',
    summary:
      'Upper eccentric cam and dynamic counterweight plate bolted atop Eccentric Coupling-1. Precision-bored off-center to house Pivot Rotex (#3) and Pivot Bearing (#4).',
    specs: [
      { label: 'Outer Ø / Pocket', value: 'Ø110.0 mm / 39.38 mm' },
      { label: 'Step Height', value: '51.05 mm stack' },
      { label: 'Material', value: 'SS41 CNC Machined' },
      { label: 'Balance', value: 'Phase-indexed counterweight' }
    ],
    maintenance: [
      'Verify alignment dowel pins and coupling bolt torque evenly to prevent dynamic unbalance vibration.',
      'Keep mating faces between Coupling-1 and Coupling-2 bur-free and oil-clean.'
    ],
    safetyNote: 'Match-mark orientation relative to Eccentric Coupling-1 before disassembly.',
    explodeOffset: [0, 1.55, 0],
    pinAnchor: [0.58, 3.68, 0.25],
    cameraPose: { pos: [2.5, 4.05, 2.95], target: [0.1, 3.5, 0] },
    isSectionCut: true
  },
  {
    id: 'pivot_rotex',
    calloutNumber: 3,
    name: '3. Pivot Rotex Simplified',
    drawingLabel: 'pivot sleeve & seal collar (Ø60 / Ø50)',
    manualRef: '2D Assy Rotex #3 · Sec. A-A collar sleeve',
    category: 'upper_eccentric',
    summary:
      'Hardened eccentric pivot sleeve and upper dust-seal cap anchoring the Taper Shaft outer boss inside the eccentric housing bore.',
    specs: [
      { label: 'Collar Ø', value: 'Ø60.0 mm flange / Ø50.0 bore' },
      { label: 'Material', value: 'SS41 / S45C Sleeve' },
      { label: 'Seal Interface', value: 'Labyrinth lip seal' }
    ],
    maintenance: [
      'Inspect elastomer dust seal lip for cracks; purge old grease when servicing top bearing.',
      'Check axial clearance along collar shoulder (39.38 mm stack).'
    ],
    safetyNote: 'Never reuse damaged circlips or deformed labyrinth seal rings.',
    explodeOffset: [0, 1.85, 0],
    pinAnchor: [-0.25, 3.85, 0.35],
    cameraPose: { pos: [-2.1, 4.25, 2.6], target: [0.1, 3.7, 0] },
    isSectionCut: true
  },
  {
    id: 'pivot_bearing',
    calloutNumber: 4,
    name: '4. Pivot Bearing (SKF 1310Z / 6310)',
    drawingLabel: 'bearing 1310Z / SKF 6310 tutup atas',
    manualRef: '2D Assy Rotex #4 (SKF 6310) · Sec. A-A "bearing 1310Z tutup atas"',
    category: 'bearings',
    summary:
      'Upper eccentric pivot bearing (50 × 110 × 27 mm). Self-aligning 1310Z double-row / 6310 shielded configuration accommodates slight screen frame deflection during gyratory orbit.',
    specs: [
      { label: 'Bearing Code', value: 'SKF 1310Z / 6310-Z' },
      { label: 'Bore × OD × W', value: '50 × 110 × 27 mm' },
      { label: 'Shield', value: 'Single/Dual Z-Shield' },
      { label: 'Lubrication', value: 'EP2 Lithium Complex Grease' }
    ],
    maintenance: [
      'Listen for high-frequency brinelling noise with stethoscope during hot run.',
      'Heat inner ring by induction heater (max 110 °C) when press-fitting onto Taper Shaft.'
    ],
    safetyNote: 'Replace bearing in matched pairs if radial play exceeds 0.08 mm.',
    explodeOffset: [0, 1.72, 0],
    pinAnchor: [0.19, 3.65, -0.45],
    cameraPose: { pos: [2.05, 4.1, 2.35], target: [0.19, 3.65, 0] }
  },
  {
    id: 'eccentric_coupling_1',
    calloutNumber: 5,
    name: '5. Eccentric Coupling-1',
    drawingLabel: 'pulley eccentric bawah (36.53)',
    manualRef: '2D Assy Rotex #5 · Sec. A-A "pulley eccentric bawah"',
    category: 'upper_eccentric',
    summary:
      'Lower eccentric drive flange keyed onto the main Driving Shaft (#10), converting coaxial motor pulley rotation into the offset orbital throw carrying Coupling-2.',
    specs: [
      { label: 'Height Step', value: '36.53 mm flange shoulder' },
      { label: 'Counterweight', value: 'Integrated eccentric lobe' },
      { label: 'Material', value: 'SS41 Steel Billet' }
    ],
    maintenance: [
      'Inspect drive key fit in hub bore for backlash.',
      'Clean counterweight flange faces and verify runout < 0.03 mm on assembly.'
    ],
    safetyNote: 'Wear impact gloves; eccentric mass center is asymmetric.',
    explodeOffset: [0, 1.15, 0],
    pinAnchor: [-0.55, 3.3, 0.25],
    cameraPose: { pos: [-2.45, 3.7, 2.85], target: [0, 3.25, 0] },
    isSectionCut: true
  },
  {
    id: 'special_nut',
    calloutNumber: 6,
    name: '6. Special Nut Simplified',
    drawingLabel: 'nut tapper + nut shaft (KM10 Locknut)',
    manualRef: '2D Assy Rotex #6 · Sec. A-A "nut tapper" & "nut shaft"',
    category: 'upper_eccentric',
    summary:
      'Slotted KM-series precision shaft locknut and tabbed lock washer securing the Taper Shaft shoulder and upper eccentric bearing preload.',
    specs: [
      { label: 'Thread', value: 'M50 × 1.5 Metric Fine' },
      { label: 'Retention', value: '4-Slot KM + Tab Washer' },
      { label: 'Material', value: 'S45C Carbon Steel' }
    ],
    maintenance: [
      'Always bend a fresh lock-washer tang into the matching radial nut slot after tightening.',
      'Tighten using calibrated C-hook spanner wrench—never hammer with cold chisel.'
    ],
    safetyNote: 'Verify lock-washer tang engagement visually before gearbox commissioning.',
    explodeOffset: [0, 2.65, 0],
    pinAnchor: [0.35, 4.18, 0.1],
    cameraPose: { pos: [1.85, 4.5, 2.1], target: [0.19, 4.15, 0] }
  },
  {
    id: 'housing_2',
    calloutNumber: 7,
    name: '7. Housing 2 & Upper SKF 6410Z',
    drawingLabel: 'bearing 6410Z tutup atas + collar (38.81 / 90)',
    manualRef: '2D Assy Rotex #7 · Sec. A-A "bearing 6410Z tutup atas"',
    category: 'bearings',
    summary:
      'Heavy-series deep-groove ball bearing (SKF 6410Z, 50 × 130 × 31 mm) housed inside upper cylindrical Housing 2 with radial collar support against overturning moments.',
    specs: [
      { label: 'Bearing Code', value: 'SKF 6410-Z (Heavy Series)' },
      { label: 'Bore × OD × W', value: '50 × 130 × 31 mm' },
      { label: 'Housing Step', value: '90.0 mm / 38.81 mm collar' },
      { label: 'Static Rating C0', value: '49.0 kN' }
    ],
    maintenance: [
      'Flush housing bore and re-pack 6410Z cavity with clean NLGI #2 polyurea grease every 4,000 hrs.',
      'Check Z-shield clearance for zero rubbing against housing shoulder.'
    ],
    safetyNote: 'Protect machined H7 bearing bore from scratches during extraction.',
    explodeOffset: [0, 0.85, 0],
    pinAnchor: [0.76, 2.86, 0.3],
    cameraPose: { pos: [2.65, 3.25, 3.05], target: [0, 2.85, 0] },
    isSectionCut: true
  },
  {
    id: 'tutup_box',
    calloutNumber: 8,
    name: '8. Tutup Box (Upper Drum Cap)',
    drawingLabel: 'tutup box flange plate (124 / 138 / Ø316)',
    manualRef: '2D Assy Rotex #8 · Sec. A-A (124 / 138 / 340 mm)',
    category: 'housing',
    summary:
      'Stepped circular SS41 steel deck plate closing the cylindrical Pulley Box chamber, featuring a machined central pilot bore that centers House Bearing Modif (#12).',
    specs: [
      { label: 'Outer Diameter', value: 'Ø316.0 mm' },
      { label: 'Deck Elevation', value: '197.0 / 340.0 mm ref' },
      { label: 'Material', value: 'SS41 Structural Steel' },
      { label: 'Fasteners', value: '8× M12 Hex Flange Bolts' }
    ],
    maintenance: [
      'Inspect paper/RTV gasket interface on top of Pulley Box to block silica & cullet dust ingress.',
      'Torque 8× M12 perimeter cap bolts in star pattern to 78 Nm.'
    ],
    safetyNote: 'Isolate belt drive motor before lifting Tutup Box.',
    explodeOffset: [0, 0.55, 0],
    pinAnchor: [-1.42, 2.38, 0.48],
    cameraPose: { pos: [-3.4, 2.9, 3.65], target: [0, 2.3, 0] },
    isSectionCut: true
  },
  {
    id: 'cover_top',
    calloutNumber: 9,
    name: '9. Cover (Upper Retainer)',
    drawingLabel: 'cover bearing cap (124 step)',
    manualRef: '2D Assy Rotex #9 · Sec. A-A "cover"',
    category: 'housing',
    summary:
      'Bolted annular bearing retainer cap clamping the outer race of Upper SKF 6410Z inside Housing 2 with radial seal groove.',
    specs: [
      { label: 'Bolt Pattern', value: '6× M10 Socket Cap Screws' },
      { label: 'Sealing', value: 'TC50×72×10 Radial Lip' },
      { label: 'Material', value: 'SS41 Turned Plate' }
    ],
    maintenance: [
      'Verify axial shim pack thickness so outer ring sits with 0.05 mm clamping preload.',
      'Apply medium-strength threadlocker on M10 retainer screws.'
    ],
    safetyNote: 'Check lip seal spring retention before sliding Cover onto shaft.',
    explodeOffset: [0, 1.05, 0],
    pinAnchor: [-0.82, 3.08, 0.25],
    cameraPose: { pos: [-2.6, 3.45, 2.75], target: [0, 3.0, 0] },
    isSectionCut: true
  },
  {
    id: 'shaft_driving',
    calloutNumber: 10,
    name: '10. Shaft Driving Rotex Modif',
    drawingLabel: 'shaft modifikasi (Ø50 / 38.81 / 24.63)',
    manualRef: '2D Assy Rotex #10 · Sec. A-A "shaft modifikasi"',
    category: 'lower_drive',
    summary:
      'Main hardened vertical drive spindle passing from the lower V-belt Pulley (#14) and left-hand Stopper (#15) upward through bearings NF410/6410 into Eccentric Coupling-1.',
    specs: [
      { label: 'Bearing Journals', value: 'Ø50.00 mm g6 Ground' },
      { label: 'Lower Tip Thread', value: 'Left-Hand ("Ulir Kiri")' },
      { label: 'Shoulder Steps', value: '24.63 / 32.12 / 38.81 mm' },
      { label: 'Material', value: 'S45C Induction Hardened' }
    ],
    maintenance: [
      'Measure dial-indicator TIR runout across both bearing journals (max 0.02 mm).',
      'Inspect bottom LH stopper threads and parallel keyway for shear deformation.'
    ],
    safetyNote: 'Remember lower stopper thread is LEFT-HANDED (clockwise tightens if looking down, CCW unscrews opposite RH bolt).',
    explodeOffset: [0, -0.45, 0],
    pinAnchor: [0.06, 2.15, 0.3],
    cameraPose: { pos: [2.45, 2.25, 3.1], target: [0, 2.0, 0] }
  },
  {
    id: 'cover_1',
    calloutNumber: 11,
    name: '11. Cover 1 (Lower Bearing Cap)',
    drawingLabel: 'cover 1 lower pedestal cap',
    manualRef: '2D Assy Rotex #11 · Sec. A-A (68–72 / 42 mm)',
    category: 'housing',
    summary:
      'Lower bearing housing retainer ring clamping the lower NF410 / SKF 6410 bearing outer race inside House Bearing Modif (#12) and protecting against belt chamber debris.',
    specs: [
      { label: 'Mount Offset', value: '42.0 mm flange neck' },
      { label: 'Bolt Circle', value: '6× M10 Hex Bolts' },
      { label: 'Material', value: 'SS41 Steel' }
    ],
    maintenance: [
      'Check bolt tightness whenever belt tension is adjusted.',
      'Ensure oil/grease drain relief stays clear.'
    ],
    safetyNote: 'Support lower shaft before removing Cover 1.',
    explodeOffset: [0, 0.72, 0],
    pinAnchor: [0.76, 2.52, -0.25],
    cameraPose: { pos: [2.5, 2.8, 2.65], target: [0, 2.5, 0] },
    isSectionCut: true
  },
  {
    id: 'house_bearing_modif',
    calloutNumber: 12,
    name: '12. House Bearing Modif + NF410',
    drawingLabel: 'flange modifikasi + bearing NF410 / SKF 6410',
    manualRef: '2D Assy Rotex #12 · Sec. A-A "flange modifikasi" + "bearing NF410"',
    category: 'bearings',
    summary:
      'Modified heavy bearing pedestal bolted atop Tutup Box, housing lower cylindrical roller bearing NF410 / SKF 6410 (50 × 110 × 27 mm) to absorb radial V-belt tension loads.',
    specs: [
      { label: 'Drawing Ref', value: 'NF410 Roller / SKF 6410' },
      { label: 'Pedestal Span', value: '68–72 mm neck · 90 mm collar' },
      { label: 'Flange Mount', value: '6× M12 Grade 8.8 Bolts' },
      { label: 'Radial Role', value: 'Supports V-belt side pull' }
    ],
    maintenance: [
      'Inspect NF410 cylindrical rollers and raceways for spalling caused by excessive V-belt over-tension.',
      'Verify flange spigot concentricity within 0.05 mm to Tutup Box pilot.'
    ],
    safetyNote: 'Use jacking screws if fitted to separate flange modifikasi from Tutup Box.',
    explodeOffset: [0, 0.35, 0],
    pinAnchor: [-0.88, 2.6, 0.25],
    cameraPose: { pos: [-2.8, 2.9, 2.8], target: [0, 2.55, 0] },
    isSectionCut: true
  },
  {
    id: 'dudukan_housing',
    calloutNumber: 13,
    name: '13. Dudukan Housing Modif & Pulley Box',
    drawingLabel: 'pulley box + dudukan (344 × Ø316 / 277.62 ID)',
    manualRef: '2D Assy Rotex #13 · Sec. A-A "pulley box" (316 / 277.62 / 344 mm)',
    category: 'housing',
    summary:
      'Heavy fabricated SS41 cylindrical drum and square louvered mounting base with 4 anchor bolt pads, central underside cutout, and 5-slot ventilation windows for belt entry and heat dissipation.',
    specs: [
      { label: 'Outer Drum / ID', value: 'Ø316.0 mm OD / Ø277.62 mm ID' },
      { label: 'Total Stack', value: '344.0 mm (47 / 85 / 197 steps)' },
      { label: 'Base Plate', value: '4× Corner Anchor Pads + Louvers' },
      { label: 'Material', value: 'SS41 Welded Fabrication' }
    ],
    maintenance: [
      'Inspect weld toes between square Dudukan base, diagonal corner gussets, and cylindrical drum for fatigue cracks.',
      'Clear glass batch dust out of the 5 horizontal cooling slots regularly.'
    ],
    safetyNote: 'Belt guard louvers must remain undamaged; never reach through belt window while running.',
    explodeOffset: [0, -0.25, 0],
    pinAnchor: [-1.72, 1.15, 1.15],
    cameraPose: { pos: [-4.15, 2.15, 4.4], target: [0, 1.35, 0] },
    isSectionCut: true
  },
  {
    id: 'pulley_driven',
    calloutNumber: 14,
    name: '14. Pulley Driven (4-Groove V-Sheave)',
    drawingLabel: 'pulley 4-alur V-belt (24.63 / 32.12)',
    manualRef: '2D Assy Rotex "Pulley Driven" · Sec. A-A "pulley"',
    category: 'lower_drive',
    summary:
      '4-groove B-section cast-iron/steel V-belt driven pulley enclosed within the 277.62 mm Pulley Box cavity, transferring motor torque directly to Shaft Driving Rotex Modif.',
    specs: [
      { label: 'Outer Diameter', value: 'Ø236.0 mm (fits Ø277.62 cavity)' },
      { label: 'Belt Grooves', value: '4× V-Belt Grooves' },
      { label: 'Hub Steps', value: '24.63 mm web / 32.12 mm hub' },
      { label: 'Height', value: '85.0 mm rim width' }
    ],
    maintenance: [
      'Check V-groove sidewall wear with sheave gauge; glazed grooves slip and overheat.',
      'Replace all 4 V-belts as a matched factory set and align motor sheave coplanar within 1.5 mm.'
    ],
    safetyNote: 'Lock out main motor breaker (LOTO) before reaching under Dudukan Housing to tension belts.',
    explodeOffset: [0, -1.05, 0],
    pinAnchor: [1.18, 1.25, 0.2],
    cameraPose: { pos: [3.2, 1.35, 3.25], target: [0, 1.2, 0] },
    isSectionCut: true
  },
  {
    id: 'stopper_pulley',
    calloutNumber: 15,
    name: '15. Stopper Pulley & Ulir Kiri',
    drawingLabel: 'stopper plate · ulir kiri untuk stopper',
    manualRef: '2D Assy Rotex #15 · Sec. A-A "stopper plate / ulir kiri"',
    category: 'lower_drive',
    summary:
      'Axial pulley retaining plate and left-hand threaded locking bolt ("ulir kiri untuk stopper") preventing downward axial slip of the 4-groove driven pulley under belt vibration.',
    specs: [
      { label: 'Thread Hand', value: 'LEFT-HAND ("ULIR KIRI")' },
      { label: 'Plate Height', value: '47.0 mm base clearance zone' },
      { label: 'Retention', value: 'Self-tightening vs rotation' },
      { label: 'Material', value: 'SS41 Plate + Hardened Bolt' }
    ],
    maintenance: [
      'CAUTION: Left-hand thread loosens in opposite direction to standard right-hand fasteners.',
      'Clean LH threads with wire brush and check stopper plate flatness prior to reassembly.'
    ],
    safetyNote: 'Mark LH-THREAD ("ULIR KIRI") punch arrow on stopper head to prevent stripped threads by technicians.',
    explodeOffset: [0, -1.75, 0],
    pinAnchor: [0.0, 0.56, 0.25],
    cameraPose: { pos: [1.9, 0.32, 2.55], target: [0, 0.72, 0] }
  }
];

export const PARTS_BY_ID: Record<PartId, PartSpec> = ROTEX_PARTS.reduce(
  (acc, part) => {
    acc[part.id] = part;
    return acc;
  },
  {} as Record<PartId, PartSpec>
);
