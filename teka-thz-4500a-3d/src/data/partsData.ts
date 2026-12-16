import type { Lang } from '../i18n';

export type PartId =
  | 'tank_frame'
  | 'wear_floor'
  | 'wear_walls'
  | 'hood_fixed'
  | 'folding_segment'
  | 'inspection_flap'
  | 'rotor_hub'
  | 'mixing_arms'
  | 'mixing_paddles'
  | 'wall_scrapers'
  | 'drive_motor'
  | 'fluid_coupling'
  | 'cardan_shaft'
  | 'transmission'
  | 'discharge_slide'
  | 'discharge_protector'
  | 'hydraulics_integrated'
  | 'separate_hydraulic_unit';

export type PartCategory = 'tank' | 'hood' | 'rotor' | 'drive' | 'discharge';

export interface PartSpec {
  id: PartId;
  calloutNumber: number;
  name: string;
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
  requiresOpenHood?: boolean;
  requiresUnderside?: boolean;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  hint: string;
  targetPartId: PartId;
  explanation: string;
}

export const CATEGORY_LABELS: Record<PartCategory, string> = {
  tank: 'Mixing Tank & Liners',
  hood: 'Protective Hood & Safety',
  rotor: 'Rotor & Mixing Tools',
  drive: 'Drive & Transmission',
  discharge: 'Discharge & Hydraulics'
};

export const CATEGORY_LABELS_ID: Record<PartCategory, string> = {
  tank: 'Tangki Pencampur & Pelapis Aus',
  hood: 'Tudung Pelindung & Keselamatan',
  rotor: 'Rotor & Alat Pencampur',
  drive: 'Penggerak & Transmisi',
  discharge: 'Pembuangan & Hidraulik'
};

export function getCategoryLabel(category: PartCategory, lang: Lang): string {
  return lang === 'id' ? CATEGORY_LABELS_ID[category] : CATEGORY_LABELS[category];
}

export const MIXER_PARTS: PartSpec[] = [
  {
    id: 'tank_frame',
    calloutNumber: 1,
    name: 'Mixing Tank & Box Frame',
    manualRef: 'Sec. 3.2, 4.3.1 · Fig. 25, Fig. 26 #2, Fig. 60 #1',
    category: 'tank',
    summary:
      'Stationary steel-sheet ring trough with a completely flat floor for fast, residue-free discharge, integrated onto a welded central box-girder cradle with sloped underside aprons.',
    specs: [
      { label: 'Model', value: 'TEKA THZ 4500 A' },
      { label: 'Max Filling', value: '4,500 L (~7,200 kg)' },
      { label: 'Concrete Output', value: '3.0 m³ / batch' },
      { label: 'Pan Diameter', value: '3,460 mm' },
      { label: 'Dry Weight', value: '~10,300 kg' }
    ],
    maintenance: [
      'Keep the outer-wall Nameplate clean and legible; operating without a nameplate is prohibited.',
      'Retighten visible M6–M30 grade 8.8+ structural bolts to torque spec (M20 = 280 Nm, M24 = 480 Nm).',
      'Wash out concrete residue daily and leave the discharge gate open after shift end.'
    ],
    safetyNote:
      'Switch main isolator to "0" and lock out before entering the pan or servicing underside components.',
    explodeOffset: [0, 0, 0],
    pinAnchor: [-1.45, 1.22, 0.96],
    cameraPose: { pos: [-3.4, 2.25, 3.5], target: [0, 1.15, 0] }
  },
  {
    id: 'wear_floor',
    calloutNumber: 2,
    name: 'Floor Wear Liner Segments',
    manualRef: 'Sec. 10.1.7, 10.1.7.2 · Fig. 52, Fig. 53 #3–4',
    category: 'tank',
    summary:
      'Replaceable segmental floor wear tiles made of chill-cast iron or Hardox steel, fastened by countersunk bolts with raised wear ridges flanking the discharge opening.',
    specs: [
      { label: 'Material', value: 'Chill-Cast Iron / Hardox' },
      { label: 'Fastening', value: 'Countersunk bolts & nuts' },
      { label: 'Wear Limit', value: 'Bolt heads flush w/ surface' },
      { label: 'Paddle Gap', value: '1–2 mm parallel' }
    ],
    maintenance: [
      'Check every working day for spalling or worn countersunk screw heads (Fig. 52 "Schleißgrenze").',
      'Replace immediately once wear plates wear flush with countersunk screw heads.',
      'Start disassembly and re-alignment on either side of the discharge slide.'
    ],
    safetyNote:
      'Never operate with loose or proud floor liner segments—paddles can snag and shatter.',
    explodeOffset: [0, 0.25, 0],
    pinAnchor: [-0.95, 0.94, 0.62],
    cameraPose: { pos: [1.1, 2.85, 2.3], target: [-0.2, 0.95, 0.2] },
    requiresOpenHood: true
  },
  {
    id: 'wear_walls',
    calloutNumber: 3,
    name: 'Outer & Inner Wall Wear Liners',
    manualRef: 'Sec. 10.1.7.1, 10.1.7.3 · Fig. 53 #1–2',
    category: 'tank',
    summary:
      'Curved replaceable abrasion liners protecting both the outer cylindrical pan shell (bolted segments) and the central rotor core cylinder (tack-welded steel arcs).',
    specs: [
      { label: 'Outer Wall', value: '16 bolted cast/steel arcs' },
      { label: 'Inner Core', value: '8 tack-welded steel arcs' },
      { label: 'Scraper Gap', value: '1–2 mm wall clearance' }
    ],
    maintenance: [
      'Inspect daily for wear-through and verify zero step offset at vertical joints.',
      'Outer segments: unbolt through the exterior pan wall and install flush.',
      'Inner segments: grind off tack welds, clamp flush to central ring, and re-tack.'
    ],
    safetyNote:
      'Eliminate any edge offset between adjacent wall liners before running wall scrapers.',
    explodeOffset: [0, 0.45, 0],
    pinAnchor: [1.54, 1.24, 0.68],
    cameraPose: { pos: [-1.4, 2.75, 2.2], target: [0.4, 1.15, 0.1] },
    requiresOpenHood: true
  },
  {
    id: 'hood_fixed',
    calloutNumber: 4,
    name: 'Fixed Protective Hood & Water Ring',
    manualRef: 'Sec. 4.3.2, 13.1, 13.3 · Fig. 26 #6, Fig. 65, Fig. 69',
    category: 'hood',
    summary:
      'Stationary dust-tight conical steel hood with an unobstructed flat top deck, flanged aggregate/venting collars, and internal circular water dosing ring pipe with 12 brass spray nozzles.',
    specs: [
      { label: 'Profile', value: 'Dust-tight conical frustum' },
      { label: 'Top Collars', value: 'Flanged inlet & dust vent' },
      { label: 'Water Dosing', value: 'Internal ring + 12 nozzles' }
    ],
    maintenance: [
      'Connect site fresh-water supply using a flexible hose section to isolate vibration.',
      'Inspect water nozzles regularly for scale buildup to maintain uniform batch wetting.',
      'Keep dust venting collar and optional filter air bag unobstructed.'
    ],
    safetyNote:
      'Never open hood flaps while hot steam injection or high-pressure cleaning is active.',
    explodeOffset: [0, 0.85, 0],
    pinAnchor: [-0.88, 1.88, -0.82],
    cameraPose: { pos: [-3.1, 2.65, -2.5], target: [-0.2, 1.65, -0.2] }
  },
  {
    id: 'folding_segment',
    calloutNumber: 5,
    name: 'Folding Segment, Winch & Interlock',
    manualRef: 'Sec. 2.12.1, 2.13.1 · Fig. 19–21, Fig. 26 #3',
    category: 'hood',
    summary:
      'Chord-hinged gullwing cleaning & service cover lifted via a side-mounted manual winch, secured open by a steel safety chain, and monitored by an electrical safety cutoff switch.',
    specs: [
      { label: 'Lifting Aid', value: 'Side winch + safety chain' },
      { label: 'Perimeter Lock', value: 'Quick fasteners & brackets' },
      { label: 'Safety Circuit', value: 'Interlock trips motor >3°' }
    ],
    maintenance: [
      'Test the safety interlock switch weekly—opening the cover must immediately trip the drive.',
      'Clean hardened cement dust from chord hinges and toggle latches, then grease pins.',
      'Press the control-panel acknowledgement button after closing before restarting.'
    ],
    safetyNote:
      'DANGER: Always hook the safety chain into the retaining lug when opened to prevent hood drop!',
    explodeOffset: [0, 1.0, 0.25],
    pinAnchor: [-0.42, 1.8, 1.52],
    cameraPose: { pos: [-2.2, 2.45, 3.1], target: [-0.1, 1.65, 0.5] }
  },
  {
    id: 'inspection_flap',
    calloutNumber: 6,
    name: 'Inspection Flap & Protective Grille',
    manualRef: 'Sec. 2.13.2 · Fig. 22, Fig. 26 #4',
    category: 'hood',
    summary:
      'Flush hinged sight hatch on the conical hood slope allowing safe visual observation of the mix through a permanently bolted steel wire-mesh protective grille.',
    specs: [
      { label: 'Safety Guard', value: 'Bolted steel wire-mesh' },
      { label: 'Mount', value: 'Flush on folding hood slope' },
      { label: 'Operator PPE', value: 'Safety goggles required' }
    ],
    maintenance: [
      'Verify all four protective-grille mounting bolts are tight prior to each shift.',
      'Keep hatch gasket and hinge pin clean of mortar buildup.'
    ],
    safetyNote:
      'CAUTION: Never unbolt the wire-mesh grille or poke rods through it during mixer operation!',
    explodeOffset: [0, 1.12, 0.4],
    pinAnchor: [0.68, 1.77, 1.42],
    cameraPose: { pos: [1.65, 2.2, 2.75], target: [0.62, 1.72, 1.3] }
  },
  {
    id: 'rotor_hub',
    calloutNumber: 7,
    name: 'Central Rotor & Spring Positioning',
    manualRef: 'Sec. 4.3.4, 7.7.1, 10.1.1, 13.4 · Fig. 42, 48, 50, 70',
    category: 'rotor',
    summary:
      'Heavy fabricated central rotor turret housing the 210 mm preload helical coil springs, adjusting rings, bronze arm bushings, progressive central grease reservoir, and conical dust cover.',
    specs: [
      { label: 'Spring Preload', value: '210 mm coil length' },
      { label: 'Arm Bearings', value: 'Greased bushings + seals' },
      { label: 'Lubrication', value: 'Every 50 h (KP 2 K-30)' },
      { label: 'Central Lube', value: 'Progressive pump (Fig. 70)' }
    ],
    maintenance: [
      'Lubricate arm bearings every 50 operating hours with KP 2 K-30 lithium grease.',
      'Regrease the contact lip of the conical rotor cover and inspect its rubber dust seal.',
      'Replace arm bearing bushings and scraper seal rings whenever arms are pulled.'
    ],
    safetyNote:
      'Back off spring preload screws gradually before extracting plug bolts or top mixing arms.',
    explodeOffset: [0, 0.7, 0],
    pinAnchor: [0, 1.44, 0],
    cameraPose: { pos: [0.5, 2.85, 2.15], target: [0, 1.22, 0] },
    requiresOpenHood: true
  },
  {
    id: 'mixing_arms',
    calloutNumber: 8,
    name: 'Spring-Mounted Mixing Arms & Sleeves',
    manualRef: 'Sec. 7.7.1, 10.1.1–10.1.3, 10.1.7.5 · Fig. 48, 49, 55',
    category: 'rotor',
    summary:
      'Seven staggered swept two-piece forged arms (horizontal top arm + bolted lower shank) sweeping every annular track, shielded against aggregate abrasion by amber PUR wear sleeves.',
    specs: [
      { label: 'Layout', value: '7 staggered radial zones' },
      { label: 'Splice Joint', value: 'Bolted clamp + backing plate' },
      { label: 'Run-In Torque', value: 'Retighten after first 5 h' },
      { label: 'Shank Guard', value: 'Contoured PUR wear sleeve' }
    ],
    maintenance: [
      'CRITICAL: Retighten top-to-bottom arm clamp bolts after the first 5 operating hours.',
      'Set vertical arm posture via adjustment screw #4 and radial track via plug bolts #3.',
      'Press replacement PUR wear sleeves over the lower shank and lock rear retainers.'
    ],
    safetyNote:
      'Unchecked bolt relaxation after initial 5-hour run-in risks paddle impact with floor plates.',
    explodeOffset: [0, 0.6, 0],
    pinAnchor: [-0.88, 1.24, 0.35],
    cameraPose: { pos: [-1.4, 2.65, 2.05], target: [-0.35, 1.15, 0.1] },
    requiresOpenHood: true
  },
  {
    id: 'mixing_paddles',
    calloutNumber: 9,
    name: 'Hard-Cast Mixing Paddles',
    manualRef: 'Sec. 4.3.4, 7.7.1, 10.1.6 · Fig. 26 #1, Fig. 42 #2, Fig. 51',
    category: 'rotor',
    summary:
      'Concave chill-cast W4 / carbide-coated plow blades mounted with T-head bolts and a water-soaked intermediate paper bedding pad at alternating angles to generate intense 3D flow.',
    specs: [
      { label: 'Alloy', value: 'Hard Cast W4 / Carbide opt.' },
      { label: 'Floor Gap', value: '1–2 mm parallel clearance' },
      { label: 'Fasteners', value: 'T-head bolts + paper layer' }
    ],
    maintenance: [
      'Inspect all paddles daily for wear or edge cracking; replace worn blades promptly.',
      'Place a water-soaked intermediate paper pad between arm foot and new paddle.',
      'Adjust slotted holes to 1–2 mm floor gap and retighten nuts after 5 operating hours.'
    ],
    safetyNote:
      'Jog/rotate rotor after adjustment with discharge gate both closed and open to verify clearance.',
    explodeOffset: [0, 0.45, 0],
    pinAnchor: [0.82, 1.0, 0.68],
    cameraPose: { pos: [1.5, 2.35, 1.95], target: [0.45, 1.0, 0.35] },
    requiresOpenHood: true
  },
  {
    id: 'wall_scrapers',
    calloutNumber: 10,
    name: 'Outer & Inner Wall Scrapers',
    manualRef: 'Sec. 7.7.1, 10.1.2 · Fig. 43, Fig. 48 #1',
    category: 'rotor',
    summary:
      'Swept outer boomerang scraper arm and inner core scraper blade that wipe mortar clean from vertical wall liners and direct batch material into the discharge stream.',
    specs: [
      { label: 'Outer Wall Gap', value: '1–2 mm across 360° sweep' },
      { label: 'Inner Wall Gap', value: '1–2 mm from core liner' },
      { label: 'Check Interval', value: 'Daily visual & gap check' }
    ],
    maintenance: [
      'Set 1–2 mm clearance at multiple rotor azimuths to account for minor shell tolerances.',
      'Check daily for blade wear and retighten slotted mounting clamps.'
    ],
    safetyNote:
      'Lock out main power switch before entering or reaching into the trough to adjust scrapers.',
    explodeOffset: [0, 0.55, 0],
    pinAnchor: [1.38, 1.15, -0.62],
    cameraPose: { pos: [2.0, 2.55, 1.65], target: [0.75, 1.1, -0.25] },
    requiresOpenHood: true
  },
  {
    id: 'drive_motor',
    calloutNumber: 11,
    name: 'Main Drive Motor (110 kW)',
    manualRef: 'Sec. 4.3.3, 4.3.3.1, 7.2 · Fig. 26 #9, Fig. 27 #1, Fig. 38',
    category: 'drive',
    summary:
      'Full-scale horizontally foot-mounted 110 kW IEC 315M/L TEFC electric motor on a cantilevered steel saddle beside the pan, protected by series DIN 44081/44082 PTC winding thermistors.',
    specs: [
      { label: 'Rated Power', value: '110 kW (THZ 4500 A)' },
      { label: 'Thermal Sensor', value: 'PTC DIN 44081 (≤2.5 V DC)' },
      { label: 'Bearing Grease', value: 'KP 2 K-30 lithium soap' }
    ],
    maintenance: [
      'Verify motor rotational direction against the yellow arrow decal before commissioning.',
      'Never apply external voltage (>2.5 V test limit) across PTC thermistor leads.',
      'Keep stator cooling fins clean and mask electrical enclosures prior to washdown.'
    ],
    safetyNote:
      'After an emergency stop under load, discharge partial concrete via hand pump before restarting.',
    explodeOffset: [-0.75, -0.1, 0],
    pinAnchor: [-2.14, 0.72, 0.32],
    cameraPose: { pos: [-3.25, 0.95, 2.05], target: [-2.05, 0.64, 0] },
    requiresUnderside: false
  },
  {
    id: 'fluid_coupling',
    calloutNumber: 12,
    name: 'Voith Turbo Coupling & Speed Sensor',
    manualRef: 'Sec. 2.13.5, 4.3.3.3–4 · Fig. 27 #2–3, Fig. 28',
    category: 'drive',
    summary:
      'Optional Voith TVV / TVVS hydrodynamic fluid coupling with stepped annular delay chamber for shock-free soft start under full 4,500 L load, fitted with fusible plugs and inductive speed sensor.',
    specs: [
      { label: 'Model Type', value: 'Voith TVV / TVVS Hydrodynamic' },
      { label: 'Delay Chamber', value: 'Stepped annular soft-start' },
      { label: 'Safety Devices', value: 'Fusible plugs + inductive sensor' }
    ],
    maintenance: [
      'Verify inductive speed/thermal sensor gap so slip or overheating trips the controller.',
      'Inspect perforated coupling guard and check Voith oil fill / fusible plugs per schedule.'
    ],
    safetyNote:
      'Never run the drive train with the fluid coupling protective bellhousing removed.',
    explodeOffset: [-0.42, -0.15, 0],
    pinAnchor: [-1.52, 0.64, 0.22],
    cameraPose: { pos: [-2.05, 0.38, 1.45], target: [-1.52, 0.64, 0] },
    requiresUnderside: true
  },
  {
    id: 'cardan_shaft',
    calloutNumber: 13,
    name: 'Cardan Shaft & Swing-Out Guard',
    manualRef: 'Sec. 2.13.4, 4.3.3.2, 10.3 · Fig. 24, Fig. 26 #10, Fig. 27 #4–5',
    category: 'drive',
    summary:
      'Double universal-joint driveshaft transmitting torque from the motor/turbo coupling to the central gearbox input pinion inside a sheet-metal box with a hinged bottom grease door.',
    specs: [
      { label: 'Joint Type', value: 'Double U-joint + slip spline' },
      { label: 'Protection', value: 'Folded box w/ swing bottom' },
      { label: 'Lubrication', value: 'Every 50 h (KP 2 K-30)' }
    ],
    maintenance: [
      'Isolate and lock out power, then swing open the hinged bottom plate of the guard box.',
      'Grease both U-joint cross nipples every 50 operating hours with KP 2 K-30 grease.',
      'Latch and bolt the bottom cover tightly before restoring power.'
    ],
    safetyNote:
      'DANGER: High-speed rotating shaft—never open or run with the bottom guard unlatched!',
    explodeOffset: [-0.18, -0.25, 0],
    pinAnchor: [-0.86, 0.64, 0.14],
    cameraPose: { pos: [-1.25, 0.24, 1.65], target: [-0.86, 0.62, 0] },
    requiresUnderside: true
  },
  {
    id: 'transmission',
    calloutNumber: 14,
    name: 'Central Transmission, Vent & Dipstick',
    manualRef: 'Sec. 7.5, 7.6, 10.2.1–2 · Fig. 26 #11, 40, 41, 60–61',
    category: 'drive',
    summary:
      'Compact central bevel-planetary gearbox mounted inside the circular underside frame bay, featuring input cooling fan, permanent brass vent nozzle, drain plug, and side-routed oil dipstick.',
    specs: [
      { label: 'Oil Volume', value: '67 litres (THZ 4500 A)' },
      { label: 'Oil Grade', value: 'CLP 220 / SAE 85W-90' },
      { label: 'Oil Changes', value: '100 h first, then 1,500 h' },
      { label: 'Level Check', value: 'Daily via side dipstick' }
    ],
    maintenance: [
      'BEFORE START-UP: Remove rubber cap on brass vent nozzle (Fig. 40) and open 2 turns permanently!',
      'Check oil level daily at standstill via the side-accessible oil dipstick (Fig. 60 #7).',
      'Change 67 L oil and filter at 100 h and every 1,500 h; never mix oil grades or flush.'
    ],
    safetyNote:
      'Allow gearbox oil to cool before draining; keep venting nozzle permanently open in service.',
    explodeOffset: [0, -0.38, 0],
    pinAnchor: [0, 0.52, 0.25],
    cameraPose: { pos: [0.45, 0.22, -1.65], target: [0.05, 0.58, -0.1] },
    requiresUnderside: true
  },
  {
    id: 'discharge_slide',
    calloutNumber: 15,
    name: 'Rotary Discharge Slide & Swivel Drive',
    manualRef: 'Sec. 4.3.5, 7.7.2–3, 10.2.5 · Fig. 26 #8, 44–46, 54, 64',
    category: 'discharge',
    summary:
      'Flush pivot-centred floor gate in the outer-wall corner of the trough: closed, its hard cast-iron lid sits exactly level with the floor liners; opening, a vertical hydraulic swivel drive swings it straight out through a low slot in the pan wall into the discharge protector.',
    specs: [
      { label: 'Stroke Angle', value: '0° closed · 30°–120° open' },
      { label: 'Lid Height', value: 'Flush with floor liner (Sec. 7.7.3)' },
      { label: 'M24 Clamp Torque', value: '510 Nm (SW 36, Sec. 7.7.3)' },
      { label: 'Swivel Lube', value: 'Daily grease (KP 2 K-30)' }
    ],
    maintenance: [
      'Grease the discharge swivel drive daily via its copper lubrication line.',
      'Bleed air via the two top brass vent screws (Fig. 64 #1) after oil changes.',
      'Level gate flush with floor plates using bottom A/F 12 screws; torque M24 nuts to 510 Nm.'
    ],
    safetyNote:
      'DANGER: Severe shearing/crushing hazard—lock out main switch before adjusting gate or seals.',
    explodeOffset: [0.3, 0.35, 0.45],
    pinAnchor: [0.97, 0.95, 1.08],
    cameraPose: { pos: [1.45, 2.95, 3.0], target: [0.95, 0.9, 1.1] },
    requiresOpenHood: true
  },
  {
    id: 'discharge_protector',
    calloutNumber: 16,
    name: 'Discharge Protector & Limit Switches',
    manualRef: 'Sec. 2.13.3, 7.3, 7.7.2 · Fig. 23, Fig. 26 #7, 39, 44–45',
    category: 'discharge',
    summary:
      'Compact D-shaped steel guard enclosing the outward swing arc of the rotary discharge slide, housing the discharge ring collar and 3 adjustable limit switches (Closed, Partial, Open).',
    specs: [
      { label: 'Position Sensors', value: 'Closed · Partial · Full Open' },
      { label: 'Partial Range', value: 'Stepless 30°–120° bracket' },
      { label: 'Function Check', value: 'Weekly switch test' }
    ],
    maintenance: [
      'Set limit switches so the gate decelerates cleanly without striking mechanical stops.',
      'Verify Closed, Partial, and Open switch signals weekly at the plant control desk.'
    ],
    safetyNote:
      'Operating the mixer without the discharge protector mounted is strictly forbidden!',
    explodeOffset: [0.45, -0.3, 0.75],
    pinAnchor: [1.06, 0.97, 1.99],
    cameraPose: { pos: [2.6, 1.35, 3.7], target: [0.95, 0.78, 1.65] }
  },
  {
    id: 'hydraulics_integrated',
    calloutNumber: 17,
    name: 'PTO Gear Pump, Filter & Manual Pump',
    manualRef: 'Sec. 4.3.5, 9.3, 10.2.2–4 · Fig. 47, 60–63',
    category: 'discharge',
    summary:
      'Standard THZ 4500 A shared-oil hydraulic circuit: gearbox-driven gear pump, canister suction filter, 100 bar Cetop solenoid valve + PRV, and emergency manual hand pump with lever.',
    specs: [
      { label: 'System Pressure', value: '100 bar (125 bar max)' },
      { label: 'Gauge Port', value: 'G ¼" on valve baseplate' },
      { label: 'Power-Loss Open', value: 'Hold coil pin + pump lever' }
    ],
    maintenance: [
      'Verify 100 bar operating pressure every 200 hours; regulate at the brass PRV screw.',
      'Replace canister filter element & seals (Fig. 62) at 100 h and every 1,500 h.',
      'Emergency discharge (Fig. 47): depress solenoid override pin while pumping hand lever.'
    ],
    safetyNote:
      'Relieve hydraulic pressure and let oil cool before unscrewing the filter housing cover.',
    explodeOffset: [0.25, -0.25, -0.3],
    pinAnchor: [0.2, 0.58, -0.68],
    cameraPose: { pos: [0.85, 0.25, -1.65], target: [0.2, 0.58, -0.62] },
    requiresUnderside: true
  },
  {
    id: 'separate_hydraulic_unit',
    calloutNumber: 18,
    name: 'Separate Hydraulic Unit (Fig. 68 Opt.)',
    manualRef: 'Sec. 4.3.5, 13.2 · Fig. 26 #12, Fig. 67–68',
    category: 'discharge',
    summary:
      'Optional independent hydraulic power unit tucked under the pan overhang on an L-bracket (#3): oil reservoir with sight glass (#8), upright electric pump motor (#4), return filter + clog indicator (#6, #9), Cetop valve (#10), PRV (#11), 0–160 bar gauge (#2), and hand pump (#12).',
    specs: [
      { label: 'Fluid Spec', value: 'HLP 68 / HLP 100 oil' },
      { label: 'Service Interval', value: '100 h first, then 1,500 h' },
      { label: 'Pump Layout', value: 'Vertical TEFC motor on tank' },
      { label: 'Gauges', value: '0–160 bar dial + sight glass' }
    ],
    maintenance: [
      'Inspect front oil-level sight glass (#8) daily and check green filter clog indicator (#9).',
      'Keep side blind screw plug (#5) permanently closed.',
      'Change HLP 68/100 hydraulic oil at 100 operating hours, then every 1,500 hours.'
    ],
    safetyNote:
      'Inspect twin high-pressure hoses (#1) regularly for abrasion, leaks, or fitting damage.',
    explodeOffset: [0, -0.25, 0.55],
    pinAnchor: [-0.26, 0.54, 0.92],
    cameraPose: { pos: [-0.45, 0.38, 1.95], target: [-0.26, 0.52, 0.77] },
    requiresUnderside: true
  }
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    prompt:
      'Power fails with 3.0 m³ of mixed concrete inside the pan. Which assembly contains the solenoid override pin and manual hand pump lever used to open the discharge gate?',
    hint: 'Check the PTO hydraulic valve block and hand pump beside the central gearbox.',
    targetPartId: 'hydraulics_integrated',
    explanation:
      'Sec. 9.3 (Fig. 47): Hold down the left/right solenoid control bolt while pumping the integrated manual hand lever to open the discharge.'
  },
  {
    id: 'q2',
    prompt:
      'Before initial start-up, you must remove a rubber cap from a brass nozzle and unscrew it ~2 turns—leaving it permanently open. Click that assembly.',
    hint: 'Inspect the central bevel-planetary gearbox inside the underside frame bay.',
    targetPartId: 'transmission',
    explanation:
      'Sec. 7.5 (Fig. 40): The central transmission venting nozzle must have its cap removed and be opened ~2 turns permanently.'
  },
  {
    id: 'q3',
    prompt:
      'During daily pan inspection, countersunk screw heads sit flush with the metal plates ("Schleißgrenze"). Which wear component must be replaced immediately?',
    hint: 'Open the hood and inspect the tiled plates covering the flat trough bottom.',
    targetPartId: 'wear_floor',
    explanation:
      'Sec. 10.1.7 (Fig. 52): When countersunk bolt heads form a level plane with the floor wear liner, the wear limit is reached.'
  },
  {
    id: 'q4',
    prompt:
      'Installed with a water-soaked paper layer and set to a 1–2 mm parallel floor gap, their T-head bolts must be retightened after 5 hours. Click them.',
    hint: 'They are the curved plow blades mounted at the bottom of the 7 mixing arms.',
    targetPartId: 'mixing_paddles',
    explanation:
      'Sec. 7.7.1 & 10.1.6 (Fig. 51): Hard-cast mixing paddles use an intermediate paper pad and T-head bolts at a 1–2 mm floor gap.'
  },
  {
    id: 'q5',
    prompt:
      'Which chord-hinged cover must be locked open with a safety chain and immediately cuts power to the 110 kW drive motor via an interlock switch when lifted?',
    hint: 'It is the large gullwing service cover on the front of the protective hood.',
    targetPartId: 'folding_segment',
    explanation:
      'Sec. 2.12.1 & 2.13.1 (Fig. 19–21): The folding segment uses a manual winch, safety chain lug, and electrical safety interlock switch.'
  },
  {
    id: 'q6',
    prompt:
      'Every 50 operating hours you swing down the bottom door of a sheet-metal tunnel beneath the mixer to grease U-joint cross nipples with KP 2 K-30. Click it.',
    hint: 'It connects the Voith turbo coupling to the central gearbox input shaft.',
    targetPartId: 'cardan_shaft',
    explanation:
      'Sec. 2.13.4 & 10.3 (Fig. 24): The cardan shaft runs inside a swing-bottom guard box and needs KP 2 K-30 grease every 50 hours.'
  },
  {
    id: 'q7',
    prompt:
      'Which compact D-shaped guard houses the adjustable Closed, Partial (30°–120°), and Full Open discharge position switches?',
    hint: 'Look at the curved housing on the front-right underside rim of the pan.',
    targetPartId: 'discharge_protector',
    explanation:
      'Sec. 7.3 & 7.7.2 (Fig. 39, 44–45): The discharge protector encloses the gate swing arc and carries the 3 limit switches.'
  },
  {
    id: 'q8',
    prompt:
      'To level the discharge gate flush with the pan floor, you loosen 4 M24 clamp nuts (510 Nm) on a crimp ring and turn two A/F 12 screws. Click this assembly.',
    hint: 'It is the rotary sector gate and vertical hydraulic swivel cylinder.',
    targetPartId: 'discharge_slide',
    explanation:
      'Sec. 7.7.3 (Fig. 46): The rotary discharge slide mounts on a hydraulic swivel drive with crimp ring and 510 Nm M24 clamp bolts.'
  },
  {
    id: 'q9',
    prompt:
      'Which central rotating turret contains the 210 mm preload coil springs, bronze arm bushings, and progressive central grease reservoir?',
    hint: 'Located at the center of the mixing pan beneath the conical rotor dust cover.',
    targetPartId: 'rotor_hub',
    explanation:
      'Sec. 7.7.1 & 10.1.1 (Fig. 42, 48, 70): The central rotor case houses the 210 mm springs, bushings, and central lube unit.'
  },
  {
    id: 'q10',
    prompt:
      'Which flush sloped hatch lets operators observe the batch while running, protected by a permanently bolted wire-mesh guard?',
    hint: 'Built flush into the front-right slope of the folding hood segment.',
    targetPartId: 'inspection_flap',
    explanation:
      'Sec. 2.13.2 (Fig. 22): The inspection flap opens over a screwed-down wire-mesh safety grille.'
  },
  {
    id: 'q11',
    prompt:
      'Which hydrodynamic drive component uses a stepped annular delay chamber, fusible plugs, and an inductive rotation sensor to soft-start the mixer under full load?',
    hint: 'Mounted coaxially between the 110 kW drive motor and the cardan shaft.',
    targetPartId: 'fluid_coupling',
    explanation:
      'Sec. 4.3.3.3–4 (Fig. 27–28): The Voith turbo fluid coupling provides shock-free soft startup and overload slip protection.'
  },
  {
    id: 'q12',
    prompt:
      'Identify the optional standalone power pack (Fig. 68) featuring an upright top-mounted pump motor, oil sight glass, clog indicator, and 0–160 bar gauge.',
    hint: 'Tucked under the front underside overhang on an L-shaped steel bracket.',
    targetPartId: 'separate_hydraulic_unit',
    explanation:
      'Sec. 13.2.2 (Fig. 68): The separate hydraulic unit carries its own tank, vertical motor, filter, Cetop valve, PRV, gauge, and hand pump.'
  }
];

interface PartTranslation {
  name: string;
  manualRef: string;
  summary: string;
  specs: Array<{ label: string; value: string }>;
  maintenance: string[];
  safetyNote: string;
}

const PARTS_ID: Record<PartId, PartTranslation> = {
  tank_frame: {
    name: 'Tangki Pencampur & Rangka Kotak',
    manualRef: 'Bag. 3.2, 4.3.1 · Gbr. 25, Gbr. 26 #2, Gbr. 60 #1',
    summary:
      'Palung cincin pelat baja stasioner dengan lantai datar sepenuhnya untuk pembuangan cepat tanpa sisa, terintegrasi pada dudukan gelagar kotak pusat las dengan pelindung miring di bagian bawah.',
    specs: [
      { label: 'Model', value: 'TEKA THZ 4500 A' },
      { label: 'Pengisian Maks.', value: '4.500 L (~7.200 kg)' },
      { label: 'Keluaran Beton', value: '3,0 m³ / batch' },
      { label: 'Diameter Panci', value: '3.460 mm' },
      { label: 'Berat Kering', value: '~10.300 kg' }
    ],
    maintenance: [
      'Jaga pelat nama (Nameplate) pada dinding luar tetap bersih dan terbaca; pengoperasian tanpa pelat nama dilarang.',
      'Kencangkan kembali baut struktural M6–M30 kelas 8.8+ yang terlihat sesuai torsi spesifikasi (M20 = 280 Nm, M24 = 480 Nm).',
      'Bilas sisa beton setiap hari dan biarkan pintu pembuangan terbuka setelah giliran kerja berakhir.'
    ],
    safetyNote:
      'Putar sakelar pemutus utama ke posisi "0" dan lakukan penguncian (LOTO) sebelum memasuki panci atau menyervis komponen bagian bawah.'
  },
  wear_floor: {
    name: 'Segmen Pelapis Aus Lantai',
    manualRef: 'Bag. 10.1.7, 10.1.7.2 · Gbr. 52, Gbr. 53 #3–4',
    summary:
      'Ubin pelapis aus lantai tersegmentasi yang dapat diganti dari besi cor dingin (chill-cast) atau baja Hardox, dipasang dengan baut kepala benam dan bibir aus menonjol di sisi bukaan pembuangan.',
    specs: [
      { label: 'Material', value: 'Besi Cor Dingin / Hardox' },
      { label: 'Pengikatan', value: 'Baut kepala benam & mur' },
      { label: 'Batas Aus', value: 'Kepala baut rata permukaan' },
      { label: 'Celah Sudu', value: '1–2 mm sejajar' }
    ],
    maintenance: [
      'Periksa setiap hari kerja terhadap pengelupasan atau kepala sekrup benam yang aus (Gbr. 52 "Schleißgrenze").',
      'Segera ganti begitu pelat aus terkikis rata dengan kepala sekrup benam.',
      'Mulai pembongkaran dan penyetelan ulang dari kedua sisi pintu geser pembuangan.'
    ],
    safetyNote:
      'Jangan pernah mengoperasikan mesin dengan segmen pelapis lantai yang longgar atau menonjol—sudu dapat tersangkut dan pecah.'
  },
  wear_walls: {
    name: 'Pelapis Aus Dinding Luar & Dalam',
    manualRef: 'Bag. 10.1.7.1, 10.1.7.3 · Gbr. 53 #1–2',
    summary:
      'Pelapis abrasi lengkung yang dapat diganti untuk melindungi dinding silinder luar panci (segmen berbaut) dan silinder inti rotor pusat (busur baja las titik).',
    specs: [
      { label: 'Dinding Luar', value: '16 busur cor/baja berbaut' },
      { label: 'Inti Dalam', value: '8 busur baja las titik' },
      { label: 'Celah Pengerik', value: 'Jarak dinding 1–2 mm' }
    ],
    maintenance: [
      'Periksa setiap hari terhadap keausan tembus dan pastikan tidak ada undakan pada sambungan vertikal.',
      'Segmen luar: lepas baut dari dinding luar panci dan pasang rata.',
      'Segmen dalam: gerinda las titik lama, jepit rata ke cincin pusat, lalu las titik kembali.'
    ],
    safetyNote:
      'Hilangkan setiap perbedaan ketinggian tepi antar pelapis dinding sebelum menjalankan pengerik dinding.'
  },
  hood_fixed: {
    name: 'Tudung Pelindung Tetap & Cincin Air',
    manualRef: 'Bag. 4.3.2, 13.1, 13.3 · Gbr. 26 #6, Gbr. 65, Gbr. 69',
    summary:
      'Tudung baja kerucut kedap debu stasioner dengan dek atas datar tanpa halangan, leher flensa pemasukan agregat/ventilasi, serta pipa cincin dosis air melingkar di bagian dalam dengan 12 nosel semprot kuningan.',
    specs: [
      { label: 'Profil', value: 'Kerucut terpancung kedap debu' },
      { label: 'Leher Atas', value: 'Inlet flensa & ventilasi debu' },
      { label: 'Dosis Air', value: 'Cincin internal + 12 nosel' }
    ],
    maintenance: [
      'Sambungkan pasokan air bersih lokasi menggunakan selang fleksibel untuk meredam getaran.',
      'Periksa nosel air secara berkala terhadap kerak agar pembasahan adonan tetap merata.',
      'Jaga leher ventilasi debu dan kantong filter udara opsional bebas dari sumbatan.'
    ],
    safetyNote:
      'Jangan pernah membuka penutup tudung saat injeksi uap panas atau pembersihan bertekanan tinggi sedang aktif.'
  },
  folding_segment: {
    name: 'Segmen Lipat, Derek & Interlock',
    manualRef: 'Bag. 2.12.1, 2.13.1 · Gbr. 19–21, Gbr. 26 #3',
    summary:
      'Penutup pembersihan dan servis berengsel tipe gullwing yang diangkat melalui derek tangan di sisi samping, diamankan dalam posisi terbuka dengan rantai pengaman baja, dan dipantau oleh sakelar pemutus keselamatan listrik.',
    specs: [
      { label: 'Alat Angkat', value: 'Derek samping + rantai pengaman' },
      { label: 'Kunci Keliling', value: 'Pengunci cepat & braket' },
      { label: 'Sirkuit Aman', value: 'Interlock memutus motor >3°' }
    ],
    maintenance: [
      'Uji sakelar interlock keselamatan setiap minggu—membuka penutup harus langsung memutus daya penggerak.',
      'Bersihkan debu semen yang mengeras dari engsel dan kait pengunci, lalu lumasi pinnya.',
      'Tekan tombol konfirmasi pada panel kontrol setelah menutup sebelum menyalakan kembali.'
    ],
    safetyNote:
      'BAHAYA: Selalu kaitkan rantai pengaman ke kuping penahan saat dibuka untuk mencegah tudung terjatuh!'
  },
  inspection_flap: {
    name: 'Palka Inspeksi & Kisi Pelindung',
    manualRef: 'Bag. 2.13.2 · Gbr. 22, Gbr. 26 #4',
    summary:
      'Palka pengamat berengsel rata pada lereng kerucut tudung yang memungkinkan pengamatan visual adonan secara aman melalui kisi pelindung kawat baja yang dibaut permanen.',
    specs: [
      { label: 'Pelindung Aman', value: 'Kisi kawat baja berbaut' },
      { label: 'Pemasangan', value: 'Rata pada lereng tudung lipat' },
      { label: 'APD Operator', value: 'Wajib kacamata pelindung' }
    ],
    maintenance: [
      'Pastikan keempat baut pemasangan kisi pelindung kencang sebelum setiap giliran kerja.',
      'Jaga gasket palka dan pin engsel bersih dari tumpukan mortar.'
    ],
    safetyNote:
      'PERHATIAN: Jangan pernah melepas baut kisi kawat pelindung atau memasukkan batang ke dalamnya saat mixer beroperasi!'
  },
  rotor_hub: {
    name: 'Rotor Pusat & Pengaturan Pegas',
    manualRef: 'Bag. 4.3.4, 7.7.1, 10.1.1, 13.4 · Gbr. 42, 48, 50, 70',
    summary:
      'Menara rotor pusat fabrikasi berat yang menampung pegas koil prabeban 210 mm, cincin penyetel, bushing bantalan lengan perunggu, reservoir gemuk pusat progresif, dan penutup debu kerucut.',
    specs: [
      { label: 'Prabeban Pegas', value: 'Panjang koil 210 mm' },
      { label: 'Bantalan Lengan', value: 'Bushing berpelumas + segel' },
      { label: 'Pelumasan', value: 'Setiap 50 jam (KP 2 K-30)' },
      { label: 'Pelumas Pusat', value: 'Pompa progresif (Gbr. 70)' }
    ],
    maintenance: [
      'Lumasi bantalan lengan setiap 50 jam operasi dengan gemuk litium KP 2 K-30.',
      'Lumasi ulang bibir kontak penutup rotor kerucut dan periksa segel debu karetnya.',
      'Ganti bushing bantalan lengan dan cincin segel pengerik setiap kali lengan dilepas.'
    ],
    safetyNote:
      'Kendurkan sekrup prabeban pegas secara bertahap sebelum mencabut baut pasak atau lengan pencampur atas.'
  },
  mixing_arms: {
    name: 'Lengan Pencampur Berpegas & Selongsong',
    manualRef: 'Bag. 7.7.1, 10.1.1–10.1.3, 10.1.7.5 · Gbr. 48, 49, 55',
    summary:
      'Tujuh lengan tempa dua bagian bersusun (lengan atas horizontal + tangkai bawah berbaut) yang menyapu seluruh jalur melingkar, dilindungi dari abrasi agregat oleh selongsong aus PUR berwarna kuning amber.',
    specs: [
      { label: 'Tata Letak', value: '7 zona radial bersusun' },
      { label: 'Sambungan', value: 'Klem berbaut + pelat penahan' },
      { label: 'Torsi Awal', value: 'Kencangkan ulang setelah 5 jam' },
      { label: 'Pelindung Tangkai', value: 'Selongsong aus PUR berkontur' }
    ],
    maintenance: [
      'KRITIS: Kencangkan kembali baut klem lengan atas-ke-bawah setelah 5 jam operasi pertama.',
      'Setel posisi vertikal lengan melalui sekrup penyetel #4 dan jalur radial melalui baut pasak #3.',
      'Tekan selongsong aus PUR pengganti pada tangkai bawah dan kunci penahan belakang.'
    ],
    safetyNote:
      'Kelonggaran baut yang tidak diperiksa setelah 5 jam operasi awal berisiko menyebabkan benturan sudu dengan pelat lantai.'
  },
  mixing_paddles: {
    name: 'Sudu Pencampur Cor Keras',
    manualRef: 'Bag. 4.3.4, 7.7.1, 10.1.6 · Gbr. 26 #1, Gbr. 42 #2, Gbr. 51',
    summary:
      'Bilah bajak cekung cor dingin W4 / berlapis karbida yang dipasang dengan baut kepala-T dan bantalan kertas perantara basah pada sudut berselang-seling untuk menghasilkan aliran 3D intensif.',
    specs: [
      { label: 'Paduan', value: 'Cor Keras W4 / Opsi Karbida' },
      { label: 'Celah Lantai', value: 'Jarak sejajar 1–2 mm' },
      { label: 'Pengikat', value: 'Baut kepala-T + lapisan kertas' }
    ],
    maintenance: [
      'Periksa semua sudu setiap hari terhadap keausan atau retak tepi; segera ganti bilah yang aus.',
      'Pasang bantalan kertas perantara yang dibasahi air di antara kaki lengan dan sudu baru.',
      'Setel lubang slot ke celah lantai 1–2 mm dan kencangkan kembali mur setelah 5 jam operasi.'
    ],
    safetyNote:
      'Putar rotor perlahan (jog) setelah penyetelan dengan pintu pembuangan tertutup maupun terbuka untuk memastikan jarak bebas.'
  },
  wall_scrapers: {
    name: 'Pengerik Dinding Luar & Dalam',
    manualRef: 'Bag. 7.7.1, 10.1.2 · Gbr. 43, Gbr. 48 #1',
    summary:
      'Lengan pengerik luar berbentuk bumerang dan bilah pengerik inti dalam yang membersihkan mortar dari pelapis dinding vertikal serta mengarahkan adonan ke aliran pembuangan.',
    specs: [
      { label: 'Celah Dinding Luar', value: '1–2 mm sepanjang sapuan 360°' },
      { label: 'Celah Dinding Dalam', value: '1–2 mm dari pelapis inti' },
      { label: 'Interval Cek', value: 'Pemeriksaan visual & celah harian' }
    ],
    maintenance: [
      'Setel jarak bebas 1–2 mm pada beberapa sudut putar rotor untuk mengantisipasi toleransi dinding.',
      'Periksa keausan bilah setiap hari dan kencangkan ulang klem dudukan beralur.'
    ],
    safetyNote:
      'Kunci sakelar daya utama (LOTO) sebelum memasuki atau menjangkau ke dalam palung untuk menyetel pengerik.'
  },
  drive_motor: {
    name: 'Motor Penggerak Utama (110 kW)',
    manualRef: 'Bag. 4.3.3, 4.3.3.1, 7.2 · Gbr. 26 #9, Gbr. 27 #1, Gbr. 38',
    summary:
      'Motor listrik TEFC IEC 315M/L 110 kW dudukan kaki horizontal skala penuh pada sadel baja kantilever di samping panci, dilindungi termistor belitan PTC DIN 44081/44082 seri.',
    specs: [
      { label: 'Daya Nominal', value: '110 kW (THZ 4500 A)' },
      { label: 'Sensor Termal', value: 'PTC DIN 44081 (≤2,5 V DC)' },
      { label: 'Gemuk Bantalan', value: 'Sabun litium KP 2 K-30' }
    ],
    maintenance: [
      'Pastikan arah putaran motor sesuai stiker panah kuning sebelum komisioning.',
      'Jangan pernah memberikan tegangan eksternal (>2,5 V batas uji) pada kabel termistor PTC.',
      'Jaga sirip pendingin stator tetap bersih dan lindungi kotak listrik sebelum pencucian.'
    ],
    safetyNote:
      'Setelah berhenti darurat saat berbeban, keluarkan sebagian beton melalui pompa tangan sebelum menyalakan ulang.'
  },
  fluid_coupling: {
    name: 'Kopling Turbo Voith & Sensor Kecepatan',
    manualRef: 'Bag. 2.13.5, 4.3.3.3–4 · Gbr. 27 #2–3, Gbr. 28',
    summary:
      'Kopling fluida hidrodinamik opsional Voith TVV / TVVS dengan ruang tunda cincin bertingkat untuk start halus bebas hentakan pada beban penuh 4.500 L, dilengkapi sumbat lebur dan sensor kecepatan induktif.',
    specs: [
      { label: 'Tipe Model', value: 'Voith TVV / TVVS Hidrodinamik' },
      { label: 'Ruang Tunda', value: 'Soft-start cincin bertingkat' },
      { label: 'Perangkat Aman', value: 'Sumbat lebur + sensor induktif' }
    ],
    maintenance: [
      'Pastikan celah sensor kecepatan/termal induktif tepat agar selip atau panas berlebih langsung memutus kontroler.',
      'Periksa pelindung kopling berlubang serta cek isi oli Voith dan sumbat lebur sesuai jadwal.'
    ],
    safetyNote:
      'Jangan pernah menjalankan rangkaian penggerak saat rumah pelindung kopling fluida dilepas.'
  },
  cardan_shaft: {
    name: 'Poros Kardan & Pelindung Ayun',
    manualRef: 'Bag. 2.13.4, 4.3.3.2, 10.3 · Gbr. 24, Gbr. 26 #10, Gbr. 27 #4–5',
    summary:
      'Poros penggerak sambungan universal ganda (double U-joint) yang menyalurkan torsi dari motor/kopling turbo ke pinion masukan girboks pusat di dalam kotak pelat baja berpintu pelumasan bawah berengsel.',
    specs: [
      { label: 'Tipe Sambungan', value: 'U-joint ganda + spline geser' },
      { label: 'Perlindungan', value: 'Kotak lipat dgn pintu bawah ayun' },
      { label: 'Pelumasan', value: 'Setiap 50 jam (KP 2 K-30)' }
    ],
    maintenance: [
      'Isolasi dan kunci daya (LOTO), lalu ayunkan terbuka pelat bawah berengsel kotak pelindung.',
      'Lumasi kedua nipel silang U-joint setiap 50 jam operasi dengan gemuk KP 2 K-30.',
      'Kaitkan dan baut penutup bawah dengan kencang sebelum memulihkan daya.'
    ],
    safetyNote:
      'BAHAYA: Poros berputar kecepatan tinggi—jangan pernah membuka atau menjalankan mesin saat pelindung bawah tidak terkunci!'
  },
  transmission: {
    name: 'Transmisi Pusat, Ventilasi & Dipstick',
    manualRef: 'Bag. 7.5, 7.6, 10.2.1–2 · Gbr. 26 #11, 40, 41, 60–61',
    summary:
      'Girboks bevel-planetary pusat ringkas yang terpasang di dalam ruang rangka bawah melingkar, dilengkapi kipas pendingin masukan, nosel ventilasi kuningan permanen, sumbat kuras, dan dipstick oli di sisi samping.',
    specs: [
      { label: 'Volume Oli', value: '67 liter (THZ 4500 A)' },
      { label: 'Kelas Oli', value: 'CLP 220 / SAE 85W-90' },
      { label: 'Ganti Oli', value: '100 jam pertama, lalu tiap 1.500 jam' },
      { label: 'Cek Level', value: 'Harian melalui dipstick samping' }
    ],
    maintenance: [
      'SEBELUM START AWAL: Lepas tutup karet pada nosel ventilasi kuningan (Gbr. 40) dan buka 2 putaran secara permanen!',
      'Periksa level oli setiap hari saat mesin diam melalui dipstick oli di sisi samping (Gbr. 60 #7).',
      'Ganti 67 L oli dan filter pada 100 jam pertama lalu setiap 1.500 jam; jangan mencampur kelas oli atau membilas.'
    ],
    safetyNote:
      'Biarkan oli girboks mendingin sebelum dikuras; pastikan nosel ventilasi selalu terbuka saat beroperasi.'
  },
  discharge_slide: {
    name: 'Pintu Geser Putar & Penggerak Ayun',
    manualRef: 'Bag. 4.3.5, 7.7.2–3, 10.2.5 · Gbr. 26 #8, 44–46, 54, 64',
    summary:
      'Pintu lantai berporos rata di sudut dinding luar palung: saat tertutup, tutup besi cor kerasnya sejajar sempurna dengan pelapis lantai; saat membuka, penggerak ayun hidraulik vertikal mengayunkannya keluar melalui celah rendah dinding panci ke dalam pelindung pembuangan.',
    specs: [
      { label: 'Sudut Bukaan', value: '0° tertutup · 30°–120° terbuka' },
      { label: 'Tinggi Tutup', value: 'Rata pelapis lantai (Bag. 7.7.3)' },
      { label: 'Torsi Klem M24', value: '510 Nm (SW 36, Bag. 7.7.3)' },
      { label: 'Pelumasan Ayun', value: 'Gemuk harian (KP 2 K-30)' }
    ],
    maintenance: [
      'Lumasi penggerak ayun pembuangan setiap hari melalui saluran pelumasan tembaganya.',
      'Buang udara melalui dua sekrup ventilasi kuningan atas (Gbr. 64 #1) setelah penggantian oli.',
      'Ratakan pintu dengan pelat lantai memakai sekrup bawah A/F 12; kencangkan mur M24 ke 510 Nm.'
    ],
    safetyNote:
      'BAHAYA: Risiko terjepit/terpotong berat—kunci sakelar utama sebelum menyetel pintu atau segel.'
  },
  discharge_protector: {
    name: 'Pelindung Pembuangan & Sakelar Batas',
    manualRef: 'Bag. 2.13.3, 7.3, 7.7.2 · Gbr. 23, Gbr. 26 #7, 39, 44–45',
    summary:
      'Pelindung baja berbentuk huruf D yang ringkas untuk menutup busur ayunan keluar pintu geser pembuangan, menampung leher cincin pembuangan serta 3 sakelar batas yang dapat disetel (Tertutup, Sebagian, Terbuka).',
    specs: [
      { label: 'Sensor Posisi', value: 'Tertutup · Sebagian · Penuh' },
      { label: 'Rentang Sebagian', value: 'Braket stepless 30°–120°' },
      { label: 'Uji Fungsi', value: 'Pengujian sakelar mingguan' }
    ],
    maintenance: [
      'Setel sakelar batas agar pintu melambat halus tanpa membentur stopper mekanis.',
      'Verifikasi sinyal sakelar Tertutup, Sebagian, dan Terbuka setiap minggu di meja kontrol pabrik.'
    ],
    safetyNote:
      'Mengoperasikan mixer tanpa pelindung pembuangan terpasang dilarang keras!'
  },
  hydraulics_integrated: {
    name: 'Pompa Roda Gigi PTO, Filter & Pompa Manual',
    manualRef: 'Bag. 4.3.5, 9.3, 10.2.2–4 · Gbr. 47, 60–63',
    summary:
      'Sirkuit hidraulik oli bersama standar THZ 4500 A: pompa roda gigi penggerak girboks, filter isap tabung, katup solenoida Cetop 100 bar + katup pelepas tekanan (PRV), serta pompa tangan darurat bertuas.',
    specs: [
      { label: 'Tekanan Sistem', value: '100 bar (maks. 125 bar)' },
      { label: 'Port Manometer', value: 'G ¼" pada pelat dasar katup' },
      { label: 'Buka Saat Mati Listrik', value: 'Tahan pin koil + pompa tuas' }
    ],
    maintenance: [
      'Pastikan tekanan kerja 100 bar setiap 200 jam; atur pada sekrup PRV kuningan.',
      'Ganti elemen filter tabung & segel (Gbr. 62) pada 100 jam pertama lalu tiap 1.500 jam.',
      'Pembuangan darurat (Gbr. 47): tekan pin override solenoida sambil memompa tuas tangan.'
    ],
    safetyNote:
      'Bebaskan tekanan hidraulik dan biarkan oli dingin sebelum membuka tutup rumah filter.'
  },
  separate_hydraulic_unit: {
    name: 'Unit Hidraulik Terpisah (Opsi Gbr. 68)',
    manualRef: 'Bag. 4.3.5, 13.2 · Gbr. 26 #12, Gbr. 67–68',
    summary:
      'Unit tenaga hidraulik independen opsional yang terpasang di bawah overhang panci pada braket-L (#3): tangki oli dengan kaca pengamat (#8), motor pompa listrik vertikal (#4), filter balik + indikator sumbat (#6, #9), katup Cetop (#10), PRV (#11), manometer 0–160 bar (#2), dan pompa tangan (#12).',
    specs: [
      { label: 'Spesifikasi Fluida', value: 'Oli HLP 68 / HLP 100' },
      { label: 'Interval Servis', value: '100 jam pertama, lalu 1.500 jam' },
      { label: 'Tata Letak Pompa', value: 'Motor TEFC vertikal di atas tangki' },
      { label: 'Indikator', value: 'Manometer 0–160 bar + kaca intip' }
    ],
    maintenance: [
      'Periksa kaca pengamat level oli depan (#8) setiap hari dan cek indikator sumbat filter hijau (#9).',
      'Biarkan sumbat sekrup buta samping (#5) tertutup secara permanen.',
      'Ganti oli hidraulik HLP 68/100 pada 100 jam operasi pertama, lalu setiap 1.500 jam.'
    ],
    safetyNote:
      'Periksa selang tekanan tinggi ganda (#1) secara rutin terhadap abrasi, kebocoran, atau kerusakan fitting.'
  }
};

const QUIZ_QUESTIONS_ID: Record<
  string,
  { prompt: string; hint: string; explanation: string }
> = {
  q1: {
    prompt:
      'Listrik padam saat 3,0 m³ beton aduk masih di dalam panci. Rakitan mana yang memuat pin override solenoida dan tuas pompa tangan manual untuk membuka pintu pembuangan?',
    hint: 'Periksa blok katup hidraulik PTO dan pompa tangan di samping girboks pusat.',
    explanation:
      'Bag. 9.3 (Gbr. 47): Tahan baut kontrol solenoida kiri/kanan sambil memompa tuas tangan manual terintegrasi untuk membuka pembuangan.'
  },
  q2: {
    prompt:
      'Sebelum pengoperasian awal, Anda harus melepas tutup karet dari nosel kuningan dan memutarnya terbuka ~2 putaran secara permanen. Klik rakitan tersebut.',
    hint: 'Periksa girboks bevel-planetary pusat di dalam ruang rangka bawah.',
    explanation:
      'Bag. 7.5 (Gbr. 40): Tutup karet nosel ventilasi transmisi pusat harus dilepas dan dibuka ~2 putaran secara permanen.'
  },
  q3: {
    prompt:
      'Saat inspeksi harian panci, kepala sekrup benam sudah rata dengan pelat logam ("Schleißgrenze"). Komponen aus mana yang harus segera diganti?',
    hint: 'Buka tudung dan periksa pelat ubin yang melapisi dasar palung datar.',
    explanation:
      'Bag. 10.1.7 (Gbr. 52): Ketika kepala baut benam sejajar rata dengan pelapis aus lantai, batas keausan telah tercapai.'
  },
  q4: {
    prompt:
      'Dipasang dengan lapisan kertas basah dan disetel pada celah lantai sejajar 1–2 mm, baut kepala-T-nya harus dikencangkan ulang setelah 5 jam. Klik komponen tersebut.',
    hint: 'Bilah bajak lengkung yang terpasang di bagian bawah ke-7 lengan pencampur.',
    explanation:
      'Bag. 7.7.1 & 10.1.6 (Gbr. 51): Sudu pencampur cor keras menggunakan bantalan kertas perantara dan baut kepala-T dengan celah lantai 1–2 mm.'
  },
  q5: {
    prompt:
      'Penutup berengsel mana yang harus dikunci terbuka dengan rantai pengaman dan langsung memutus daya motor penggerak 110 kW melalui sakelar interlock saat diangkat?',
    hint: 'Penutup servis gullwing besar di bagian depan tudung pelindung.',
    explanation:
      'Bag. 2.12.1 & 2.13.1 (Gbr. 19–21): Segmen lipat menggunakan derek manual, kuping rantai pengaman, dan sakelar interlock keselamatan listrik.'
  },
  q6: {
    prompt:
      'Setiap 50 jam operasi Anda membuka pintu bawah terowongan pelat baja di kolong mixer untuk melumasi nipel silang U-joint dengan KP 2 K-30. Klik komponen tersebut.',
    hint: 'Menghubungkan kopling turbo Voith ke poros masukan girboks pusat.',
    explanation:
      'Bag. 2.13.4 & 10.3 (Gbr. 24): Poros kardan berputar di dalam kotak pelindung berpintu bawah ayun dan memerlukan gemuk KP 2 K-30 tiap 50 jam.'
  },
  q7: {
    prompt:
      'Pelindung berbentuk D ringkas mana yang menampung sakelar posisi pembuangan Tertutup, Sebagian (30°–120°), dan Terbuka Penuh?',
    hint: 'Lihat rumah melengkung di tepi bawah depan-kanan panci.',
    explanation:
      'Bag. 7.3 & 7.7.2 (Gbr. 39, 44–45): Pelindung pembuangan menutup busur ayunan pintu dan menampung 3 sakelar batas.'
  },
  q8: {
    prompt:
      'Untuk meratakan pintu pembuangan sejajar lantai panci, Anda mengendurkan 4 mur klem M24 (510 Nm) pada cincin jepit dan memutar dua sekrup A/F 12. Klik rakitan ini.',
    hint: 'Pintu sektor putar dan silinder ayun hidraulik vertikal.',
    explanation:
      'Bag. 7.7.3 (Gbr. 46): Pintu geser putar terpasang pada penggerak ayun hidraulik dengan cincin jepit dan baut klem M24 bertorsi 510 Nm.'
  },
  q9: {
    prompt:
      'Menara berputar pusat mana yang berisi pegas koil prabeban 210 mm, bushing bantalan lengan perunggu, dan reservoir gemuk pusat progresif?',
    hint: 'Terletak di pusat panci pencampur di bawah penutup debu rotor kerucut.',
    explanation:
      'Bag. 7.7.1 & 10.1.1 (Gbr. 42, 48, 70): Rumah rotor pusat menampung pegas 210 mm, bushing, dan unit pelumasan pusat.'
  },
  q10: {
    prompt:
      'Palka miring rata mana yang memungkinkan operator mengamati adonan saat mesin berjalan, dilindungi oleh kisi kawat baja berbaut permanen?',
    hint: 'Terpasang rata pada lereng kanan-depan segmen tudung lipat.',
    explanation:
      'Bag. 2.13.2 (Gbr. 22): Palka inspeksi terbuka di atas kisi pengaman kawat baja yang dibaut permanen.'
  },
  q11: {
    prompt:
      'Komponen penggerak hidrodinamik mana yang memakai ruang tunda cincin bertingkat, sumbat lebur, dan sensor putaran induktif untuk start halus berbeban penuh?',
    hint: 'Terpasang koaksial di antara motor penggerak 110 kW dan poros kardan.',
    explanation:
      'Bag. 4.3.3.3–4 (Gbr. 27–28): Kopling fluida turbo Voith memberikan start halus bebas hentakan dan perlindungan selip beban berlebih.'
  },
  q12: {
    prompt:
      'Identifikasi unit tenaga mandiri opsional (Gbr. 68) dengan motor pompa vertikal di atas tangki, kaca intip oli, indikator sumbat, dan manometer 0–160 bar.',
    hint: 'Terpasang di bawah overhang depan bagian bawah pada braket baja bentuk-L.',
    explanation:
      'Bag. 13.2.2 (Gbr. 68): Unit hidraulik terpisah memiliki tangki sendiri, motor vertikal, filter, katup Cetop, PRV, manometer, dan pompa tangan.'
  }
};

export function getLocalizedPart(part: PartSpec, lang: Lang): PartSpec {
  if (lang === 'en') return part;
  const tr = PARTS_ID[part.id];
  if (!tr) return part;
  return {
    ...part,
    name: tr.name,
    manualRef: tr.manualRef,
    summary: tr.summary,
    specs: tr.specs,
    maintenance: tr.maintenance,
    safetyNote: tr.safetyNote
  };
}

export function getLocalizedParts(lang: Lang): PartSpec[] {
  return MIXER_PARTS.map((p) => getLocalizedPart(p, lang));
}

export function getLocalizedQuizQuestions(lang: Lang): QuizQuestion[] {
  if (lang === 'en') return QUIZ_QUESTIONS;
  return QUIZ_QUESTIONS.map((q) => {
    const tr = QUIZ_QUESTIONS_ID[q.id];
    return tr ? { ...q, ...tr } : q;
  });
}
