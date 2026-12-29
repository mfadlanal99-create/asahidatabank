import * as THREE from 'three';
import type { PartId } from '../data/partsData';

export type SopPartId = PartId;
export type SopPlaybackMode = 'auto' | 'interactive';

export interface SopStepSpec {
  stepIndex: number;
  title: string;
  shortLabel: string;
  phaseTag: string;
  durationSec: number;
  tools: string[];
  torqueSpec: string;
  safetyCheck: string;
  description: string;
  actionLabel: string;
  cameraPose: { pos: [number, number, number]; target: [number, number, number] };
}

export interface PartSopConfig {
  partId: SopPartId;
  headline: string;
  gantryX: number;
  gantryYaw: number;
  gantryVisible: boolean;
  useJack: boolean;
  trolleyPos: THREE.Vector3;
  lotoPos: THREE.Vector3;
  stagedCamera: { pos: [number, number, number]; target: [number, number, number] };
  cargoKind:
    | 'head_drum'
    | 'tail_drum'
    | 'belt_roll'
    | 'mast'
    | 'skirt'
    | 'carry_station'
    | 'return_roller'
    | 'belt_motor'
    | 'travel_motor'
    | 'wheelset'
    | 'rail_seg'
    | 'guides_trc';
}

export const TROLLEY_POS = new THREE.Vector3(-2.90, 0, 2.62);
export const TAIL_TROLLEY_POS = new THREE.Vector3(2.90, 0, 2.62);
export const LOTO_POS = new THREE.Vector3(-4.15, 0, -1.25);
export const TAIL_LOTO_POS = new THREE.Vector3(4.15, 0, -1.25);

export const HEAD_PULLEY_SOP_STEPS: SopStepSpec[] = [
  {
    stepIndex: 0,
    title: 'Apply LOTO & Buddy Zero-Energy Check',
    shortLabel: 'LOTO',
    phaseTag: 'SAFETY LOCKOUT · 2 CREW',
    durationSec: 6.2,
    tools: ['Red LOTO Padlock', 'SOP Checklist'],
    torqueSpec: '0 VAC Verified · 2-Person Sign-Off',
    safetyCheck: 'Lead locks drive isolator & performs pull-test while Partner verifies 0.00 m/s belt state.',
    description:
      'Lead Technician walks to the Drive-Side MCC Isolator to switch OFF and lock the red LOTO padlock, while Partner verifies zero motion and signs off the checklist.',
    actionLabel: 'Execute LOTO Lockout',
    cameraPose: { pos: [-5.65, 2.35, -3.25], target: [-3.35, 0.88, -0.55] }
  },
  {
    stepIndex: 1,
    title: 'Back Off Both Tail Take-Up Screws Evenly',
    shortLabel: 'Slack Belt',
    phaseTag: 'TENSION RELIEF · 2 CREW',
    durationSec: 7.4,
    tools: ['2× 30 mm Ratchet Wrenches'],
    torqueSpec: 'Retract 75 mm Evenly (L & R)',
    safetyCheck: 'Both technicians ratchet left & right take-up hex nuts in sync to prevent tail-drum skew.',
    description:
      'Lead (+Z) and Partner (-Z) move to opposite sides of the tail take-up and ratchet both adjuster nuts evenly, sliding the tail pulley 75 mm inward.',
    actionLabel: 'Relieve Belt Tension',
    cameraPose: { pos: [3.85, 2.30, 3.15], target: [2.55, 0.72, 0.0] }
  },
  {
    stepIndex: 2,
    title: 'Unbolt Bearing Caps & Slide SEW Gearbox',
    shortLabel: 'Disassemble',
    phaseTag: 'MECHANICAL STRIP · 2 CREW',
    durationSec: 7.2,
    tools: ['2× 24 mm Ratchet Wrenches', '19 mm Spanner'],
    torqueSpec: '4× M16 Cap Bolts + Torque Arm',
    safetyCheck: 'Partner braces both hands on the SEW KA77 hollow-shaft reducer to slide it clear of the drive journal.',
    description:
      'Lead unbolts and lifts the front (+Z) SNL plummer-block cap while Partner unbolts the drive-side (-Z) cap and slides the SEW KA77 gearbox clear.',
    actionLabel: 'Unbolt Caps & Decouple',
    cameraPose: { pos: [-6.15, 2.85, 4.95], target: [-2.85, 0.85, 0.35] }
  },
  {
    stepIndex: 3,
    title: 'Axial Extract & Overhead Gantry Hoist',
    shortLabel: 'Extract',
    phaseTag: 'GANTRY RIGGING · 2 CREW',
    durationSec: 8.2,
    tools: ['Overhead A-Frame Gantry', '1T Chain Block', 'Journal Slings'],
    torqueSpec: 'Drum Mass ~98 kg · Axial Clear',
    safetyCheck: 'Confirm head discharge deflector is removed (X = -3.32..-3.60 m) and pull drum axially out +Z; Partner operates hand-chain outside load path.',
    description:
      'Lead guides the worn Ø400 pulley axially out the open +Z side of the belt loop (head deflector removed) while Partner hoists it onto the trolley.',
    actionLabel: 'Extract & Hoist Pulley',
    cameraPose: { pos: [-6.15, 2.75, 4.45], target: [-2.95, 0.95, 0.85] }
  },
  {
    stepIndex: 4,
    title: 'Clean Both Bearing Saddles & Inspect Seats',
    shortLabel: 'Prep Seats',
    phaseTag: 'INSPECTION · 2 CREW',
    durationSec: 6.2,
    tools: ['2× Brass Wire Brushes', 'Lint-Free Cloth'],
    torqueSpec: 'Saddle Flatness <= 0.15 mm',
    safetyCheck: 'Confirm zero cullet dust or burrs remain inside either cast-iron lower bearing pedestal.',
    description:
      'Lead (+Z) and Partner (-Z) simultaneously scrub and wipe both cast-iron lower plummer-block saddles and inspect bearing seat flatness.',
    actionLabel: 'Clean Bearing Seats',
    cameraPose: { pos: [-4.95, 2.25, 3.45], target: [-3.0, 0.72, 0.15] }
  },
  {
    stepIndex: 5,
    title: 'Gantry Hoist & Seat New OEM Head Pulley',
    shortLabel: 'Install OEM',
    phaseTag: 'PRECISION FIT · 2 CREW',
    durationSec: 8.2,
    tools: ['Overhead A-Frame Gantry', '1T Chain Block'],
    torqueSpec: 'Q345B + 12 mm Fresh Lagging',
    safetyCheck: 'With head discharge deflector still clear (X = -3.32..-3.60 m), guide drum axially and seat Ø64 mm journals without pinching V-seals.',
    description:
      'Partner operates the overhead chain hoist to lift the fresh OEM pulley off the trolley while Lead guides it axially into the open belt loop.',
    actionLabel: 'Install New OEM Pulley',
    cameraPose: { pos: [-6.15, 2.75, 4.45], target: [-2.95, 0.95, 0.85] }
  },
  {
    stepIndex: 6,
    title: 'Torque Caps, Re-Tension, Clear LOTO & Test',
    shortLabel: 'Torque/Test',
    phaseTag: 'RECOMMISSION · 2 CREW',
    durationSec: 10.2,
    tools: ['2× Calibrated Torque Wrenches', '30 mm Wrenches'],
    torqueSpec: 'M16 Cap Bolts @ 180 N·m',
    safetyCheck: 'Both technicians confirm tools cleared and stand outside rail boundary before test spin.',
    description:
      'Crew torques bearing caps to 180 N·m with two-handed pulls, re-tensions both tail screws, removes LOTO padlock, and observes a live 1.25 m/s test run.',
    actionLabel: 'Torque, Clear LOTO & Test',
    cameraPose: { pos: [-5.75, 2.55, 3.85], target: [-2.85, 0.82, 0.15] }
  }
];

export const TAIL_PULLEY_SOP_STEPS: SopStepSpec[] = [
  {
    stepIndex: 0,
    title: 'Apply LOTO & Verify Tail Zero-Energy',
    shortLabel: 'LOTO',
    phaseTag: 'SAFETY LOCKOUT · 2 CREW',
    durationSec: 6.2,
    tools: ['Red LOTO Padlock', 'SOP Checklist'],
    torqueSpec: '0 VAC Verified · RC Sensor 0 RPM',
    safetyCheck: 'Lead locks local tail isolator & pull-tests while Partner confirms 0 RPM on the Rotary-Check sensor.',
    description:
      'Lead Technician walks to the Tail Field Isolator Pedestal to switch OFF and padlock LOTO, while Partner checks the Rotary-Check speed sensor & signs off.',
    actionLabel: 'Execute LOTO Lockout',
    cameraPose: { pos: [5.65, 2.35, -3.25], target: [3.35, 0.88, -0.55] }
  },
  {
    stepIndex: 1,
    title: 'Back Off Both Tail Take-Up Screws Evenly',
    shortLabel: 'Slack Belt',
    phaseTag: 'TENSION RELIEF · 2 CREW',
    durationSec: 7.4,
    tools: ['2× 30 mm Ratchet Wrenches'],
    torqueSpec: 'Retract 85 mm Evenly (L & R)',
    safetyCheck: 'Both technicians ratchet left & right M24 take-up nuts synchronously to relieve tail wrap tension.',
    description:
      'Lead (-Z) and Partner (+Z) ratchet both tail screw take-up nuts in sync, sliding the tail plummer blocks 85 mm inward to slacken the conveyor belt.',
    actionLabel: 'Relieve Belt Tension',
    cameraPose: { pos: [3.85, 2.30, 3.15], target: [2.55, 0.72, 0.0] }
  },
  {
    stepIndex: 2,
    title: 'Remove RC Sensor & Unbolt Bearing Caps',
    shortLabel: 'Disassemble',
    phaseTag: 'MECHANICAL STRIP · 2 CREW',
    durationSec: 7.2,
    tools: ['2× 24 mm Ratchet Wrenches', '13 mm Spanner'],
    torqueSpec: 'RC Sensor Bracket + 4× M16 Bolts',
    safetyCheck: 'Partner disconnects the +Z Rotary-Check speed sensor before lifting the plummer-block cap onto the trolley.',
    description:
      'Partner unbolts the +Z Rotary-Check sensor bracket and SNL bearing cap while Lead unbolts the -Z SNL bearing cap, staging caps safely on the trolley.',
    actionLabel: 'Unbolt RC Sensor & Caps',
    cameraPose: { pos: [7.25, 2.95, 4.35], target: [2.85, 0.85, 0.35] }
  },
  {
    stepIndex: 3,
    title: 'Axial Extract & Overhead Gantry Hoist',
    shortLabel: 'Extract',
    phaseTag: 'GANTRY RIGGING · 2 CREW',
    durationSec: 8.2,
    tools: ['Overhead A-Frame Gantry', '1T Chain Block', 'Journal Slings'],
    torqueSpec: 'Q345B Drum ~86 kg · Axial Clear',
    safetyCheck: 'Pull drum axially out +Z clear of the tail discharge deflector plate (X = +3.32..+3.60 m); Partner operates hand-chain outside load path.',
    description:
      'Lead guides the cullet-scored Ø400 steel tail drum axially out the open +Z belt loop, clear of the tail deflector plate, while Partner hoists it onto the tail trolley.',
    actionLabel: 'Extract & Hoist Pulley',
    cameraPose: { pos: [6.15, 2.75, 4.45], target: [2.95, 0.95, 0.85] }
  },
  {
    stepIndex: 4,
    title: 'Clean Take-Up Slides & Bearing Saddles',
    shortLabel: 'Prep Seats',
    phaseTag: 'INSPECTION · 2 CREW',
    durationSec: 6.2,
    tools: ['2× Brass Wire Brushes', 'Lint-Free Cloth'],
    torqueSpec: 'Saddle & Slide Clean <= 0.15 mm',
    safetyCheck: 'Remove compacted batch dust and glass fines from both SNL pedestals and screw take-up slide rails.',
    description:
      'Lead (-Z) and Partner (+Z) scrub cullet dust from both lower plummer-block saddles and inspect take-up slide alignment before installing the new drum.',
    actionLabel: 'Clean Seats & Slides',
    cameraPose: { pos: [4.95, 2.25, 3.45], target: [2.95, 0.72, 0.15] }
  },
  {
    stepIndex: 5,
    title: 'Gantry Hoist & Seat New OEM Tail Pulley',
    shortLabel: 'Install OEM',
    phaseTag: 'PRECISION FIT · 2 CREW',
    durationSec: 8.2,
    tools: ['Overhead A-Frame Gantry', '1T Chain Block'],
    torqueSpec: 'Q345B Bare Crowned · Balanced',
    safetyCheck: 'Guide drum axially clear of the tail discharge deflector plate (X = +3.32..+3.60 m) and center Ø64 mm journals without pinching dust seals.',
    description:
      'Partner operates the overhead chain block to lift the fresh OEM Q345B tail pulley off the trolley while Lead guides it axially clear of the tail deflector into the slack loop.',
    actionLabel: 'Install New OEM Pulley',
    cameraPose: { pos: [6.15, 2.75, 4.45], target: [2.95, 0.95, 0.85] }
  },
  {
    stepIndex: 6,
    title: 'Torque Caps, Re-Fit RC Sensor, Tension & Test',
    shortLabel: 'Torque/Test',
    phaseTag: 'RECOMMISSION · 2 CREW',
    durationSec: 10.2,
    tools: ['2× Calibrated Torque Wrenches', '30 mm Wrenches'],
    torqueSpec: 'M16 @ 180 N·m · Square Align',
    safetyCheck: 'Confirm RC speed sensor air-gap, balanced take-up tracking, and clear rail boundary before 1.25 m/s test run.',
    description:
      'Crew torques SNL bearing caps, re-mounts the RC speed sensor, evenly tensions both take-up screws, unlocks LOTO, and verifies square tracking at 1.25 m/s.',
    actionLabel: 'Torque, Tension & Test',
    cameraPose: { pos: [5.75, 2.55, 3.85], target: [2.85, 0.82, 0.15] }
  }
];

export const PART_SOP_STEPS: Record<SopPartId, SopStepSpec[]> = {
  belt: [
    {
      stepIndex: 0,
      title: 'Empty Chute, Park Shuttle & Inspect Belt',
      shortLabel: 'Park & Prep',
      phaseTag: 'PREPARATION · 2 CREW',
      durationSec: 6.8,
      tools: ['Work Permit / TBM / JSA', 'Spec Gauge & Camera'],
      torqueSpec: 'EP 200 × 800 mm · 4-Ply DIN-Y',
      safetyCheck: 'Empty belt & feed hopper completely; verify clear rails before parking shuttle into maintenance bay.',
      description:
        'Operator empties belt & feed chute and parks shuttle (+0.65 m) clear of the fixed X = -4.55 m maintenance bay. Partner checks new EP200×800 roll spec & top-cover orientation while Lead inspects wear & take-up marks.',
      actionLabel: 'Park Shuttle & Verify Prep',
      cameraPose: { pos: [-3.35, 2.85, 5.45], target: [-0.35, 0.85, 0.55] }
    },
    {
      stepIndex: 1,
      title: 'Dual LOTO (1 Man 1 Key), Try-Start & Wheel Chocks',
      shortLabel: 'LOTO/Chock',
      phaseTag: 'ENERGY ISOLATION · 2 CREW',
      durationSec: 7.4,
      tools: ['Red LOTO Padlocks', '2× Rail Clamps / Chocks'],
      torqueSpec: '0 VAC · Belt + Travel Panels',
      safetyCheck: 'Lock BOTH belt motor & shuttle drive panels (1 man 1 key), verify try-start zero energy, and chock rear bogie rail wheels.',
      description:
        'Partner applies 1-man-1-key LOTO on both drive panels at X = -4.55 m & executes try-start verification while Lead installs rail clamps / wheel chocks on the rear bogie wheel (X = +2.65 m).',
      actionLabel: 'Execute LOTO & Chock Rail',
      cameraPose: { pos: [-1.25, 4.35, -10.25], target: [-0.95, 0.72, -0.25] }
    },
    {
      stepIndex: 2,
      title: 'Slack Take-Up, Remove Skirts, Clamp & Cut 90°',
      shortLabel: 'Slack/Cut',
      phaseTag: 'DEMOLISH PT.1 · 2 CREW',
      durationSec: 9.2,
      tools: ['2× 30 mm Ratchets', '2× Belt Clamps', 'Belt Cutter'],
      torqueSpec: '85 mm Slack · 90° Square Cut',
      safetyCheck: 'Fully loosen take-up and lock belt clamps on carry run BEFORE cutting worn EP200 belt; wear cut-resistant gloves.',
      description:
        'Crew marks and backs off L & R tail take-up screws evenly (X = +3.226 m, 85 mm), unbolts skirting/scraper guards clear of work bay, locks twin belt clamps, and cuts worn belt squarely at 90°.',
      actionLabel: 'Slack, Clamp & Cut Belt',
      cameraPose: { pos: [4.65, 2.40, 4.05], target: [1.95, 0.80, 0.05] }
    },
    {
      stepIndex: 3,
      title: 'Winch / Gantry Pull Out & Coil Worn Belt',
      shortLabel: 'Strip Belt',
      phaseTag: 'DEMOLISH PT.2 · 2 CREW',
      durationSec: 9.0,
      tools: ['Overhead A-Frame Gantry', 'Chain Block / Tirfor'],
      torqueSpec: 'EP200/4 · 13.4 m Coiled Scrap',
      safetyCheck: 'Release belt clamps progressively & hoist wound scrap coil outside walkways without standing under load.',
      description:
        'Partner operates the overhead chain hoist / winch at X = -4.55 m while Lead guides and neatly coils the parted worn EP200×800 belt off the frame idlers onto the scrap cradle.',
      actionLabel: 'Extract & Coil Old Belt',
      cameraPose: { pos: [-7.05, 2.65, 4.45], target: [-4.05, 0.92, 0.85] }
    },
    {
      stepIndex: 4,
      title: 'Clean Idlers, Check Rollers & Hoist Roll to Stand',
      shortLabel: 'Prep Stand',
      phaseTag: 'INSPECT & RIG · 2 CREW',
      durationSec: 9.0,
      tools: ['Overhead Gantry', 'Wire Brushes', 'Belt Roller Stand'],
      torqueSpec: 'Top Cover UP · Free-Spin Idlers',
      safetyCheck: 'Replace seized rollers before threading; check SWL rigging & confirm thick top cover faces UP on stand.',
      description:
        'Lead cleans cullet fines from carry/return rollers and spin-checks idlers while Partner uses the overhead gantry to hoist the fresh EP200×800 roll onto the inline roller stand.',
      actionLabel: 'Clean Frame & Set Belt Stand',
      cameraPose: { pos: [-7.05, 2.65, 4.35], target: [-3.75, 0.92, 0.75] }
    },
    {
      stepIndex: 5,
      title: 'Thread Fresh EP200 Belt Across Carry, Tail & Return',
      shortLabel: 'Thread Belt',
      phaseTag: 'BELT INSTALL · 2 CREW',
      durationSec: 9.2,
      tools: ['Roller Stand Brake', 'Pulling Sock & Tirfor'],
      torqueSpec: '800 mm Centered · Zero Twist',
      safetyCheck: 'Keep hands clear of carry idler & tail-drum pinch points while drawing fresh EP200 carcass through deck.',
      description:
        'Crew draws the fresh EP200×800 belt smoothly off the inline stand over the head pulley and carry rollers, wraps around tail pulley, and returns it to the splicing bay.',
      actionLabel: 'Thread Fresh EP200 Belt',
      cameraPose: { pos: [2.65, 3.05, 5.85], target: [-1.15, 0.82, 0.10] }
    },
    {
      stepIndex: 6,
      title: 'Cold Splice: Skive Plies, Buff, Solvent & SC2000 Cement',
      shortLabel: 'Cold Splice',
      phaseTag: 'COLD SPLICING · 2 CREW',
      durationSec: 11.4,
      tools: ['Splicing Table & Clamps', 'SC2000 + Hardener', 'Stitch Roller'],
      torqueSpec: '22° 4-Ply Step-Lap · Cold Cure',
      safetyCheck: 'Mandatory organic-vapor respirator & airflow; wait exact tack-dry window on 2 coats SC2000 before rolling stitch consolidation.',
      description:
        'Crew locks belt ends on the splicing bench, performs 90° square cut, 4-ply step skiving, buffing & solvent wash, applies 2 coats SC2000 cold cement + hardener, and stitch-rolls joint flush.',
      actionLabel: 'Execute Cold Splicing Joint',
      cameraPose: { pos: [3.25, 2.25, 2.85], target: [1.20, 1.15, 0.0] }
    },
    {
      stepIndex: 7,
      title: 'Tension L=R, Skirts, Unlock LOTO, 2-Way Test & 5S',
      shortLabel: 'Test & 5S',
      phaseTag: 'RECOMMISSION & 5S · 2 CREW',
      durationSec: 13.0,
      tools: ['30 mm Wrenches', 'IR / Sound Check', 'LOTO Keys'],
      torqueSpec: 'L=R 85 mm · FWD + REV Trial Run',
      safetyCheck: 'Clear tools, remove chocks & unlock personal LOTO keys before Forward & Reverse tracking trial runs and 5S.',
      description:
        'Crew removes bench & clamps, evenly tensions tail take-up screws, refits skirts & guards, clears wheel chocks & LOTO, verifies Forward + Reverse belt tracking, and completes 5S.',
      actionLabel: 'Tension, 2-Way Test & 5S',
      cameraPose: { pos: [-2.95, 2.75, 5.35], target: [0.15, 0.82, 0.15] }
    }
  ],
  head_pulley: HEAD_PULLEY_SOP_STEPS,
  tail_pulley: TAIL_PULLEY_SOP_STEPS,
  frame: [
    {
      stepIndex: 0,
      title: 'Chock Rail Wheels & LOTO Travel Drive',
      shortLabel: 'LOTO/Chock',
      phaseTag: 'SAFETY LOCKOUT · 2 CREW',
      durationSec: 6.0,
      tools: ['2× Rail Wheel Chocks', 'Red LOTO Padlock'],
      torqueSpec: 'Bogie Immobilized · 0 VAC',
      safetyCheck: 'Place polyurethane chocks fore and aft of rear bogie wheels on the -Z rail before unclamping cable mast.',
      description:
        'Lead locks the -Z drive LOTO isolator while Partner sets yellow rail wheel chocks on the -Z Vignoles rail (rear bogie X = +2.00 m) and logs isolation check.',
      actionLabel: 'Chock & Apply LOTO',
      cameraPose: { pos: [-5.15, 2.25, -3.15], target: [-2.65, 0.75, -0.55] }
    },
    {
      stepIndex: 1,
      title: 'Disconnect Festoon Loom & Unbolt Mast Clamps',
      shortLabel: 'Unbolt',
      phaseTag: 'STRUCTURAL STRIP · 2 CREW',
      durationSec: 6.6,
      tools: ['24 mm Socket Wrench', '17 mm Spanner'],
      torqueSpec: '4× M16 C-Channel Clamp Bolts',
      safetyCheck: 'Support 1,945 mm cable mast weight before knocking loose the upper (y = 0.66 m) and lower (y = 0.56 m) -Z web clamps.',
      description:
        'Crew supports the -Z festoon arm, disconnects the power cable junction clip, and backs off the twin dark-steel web clamp plates at X = -1.72 m, Z = -0.591 m.',
      actionLabel: 'Unbolt Mast Clamps',
      cameraPose: { pos: [-4.45, 2.45, -3.45], target: [-1.72, 1.02, -0.60] }
    },
    {
      stepIndex: 2,
      title: 'Gantry Hoist Damaged 1,945 mm Festoon Mast',
      shortLabel: 'Hoist Mast',
      phaseTag: 'GANTRY RIGGING · 2 CREW',
      durationSec: 7.4,
      tools: ['Overhead A-Frame Gantry', 'Nylon Lifting Sling'],
      torqueSpec: 'Mast Mass ~42 kg · Vertical Lift',
      safetyCheck: 'Guide mast clear of the -Z travel drive motor (X = -2.00 m), belt edge rollers, and -Z rail profile while hoisting onto trolley.',
      description:
        'Partner operates the -Z gantry hand-chain while Lead steadies the bent 1,945 mm Q235B festoon mast (Z = -0.613 m) onto the -Z Service Trolley.',
      actionLabel: 'Hoist Damaged Mast',
      cameraPose: { pos: [-4.65, 2.65, -4.15], target: [-1.72, 1.05, -1.15] }
    },
    {
      stepIndex: 3,
      title: 'Wire-Brush Side C-Channel Web & Seat Pad',
      shortLabel: 'Prep Web',
      phaseTag: 'INSPECTION · 2 CREW',
      durationSec: 5.8,
      tools: ['Brass Wire Brush', 'Anti-Corrosion Primer Rag'],
      torqueSpec: 'Web Flatness Verified',
      safetyCheck: 'Remove spalled epoxy-zinc scale and batch fines from the -Z motor-side 1,150 mm C-channel outer web.',
      description:
        'Crew wire-brushes both clamping bosses (y = 0.56 & 0.66 m) along the -Z C-channel web and checks structural welds on the 1,070 mm wheel pedestal.',
      actionLabel: 'Clean & Inspect Frame',
      cameraPose: { pos: [-4.25, 2.25, -3.15], target: [-1.72, 0.68, -0.62] }
    },
    {
      stepIndex: 4,
      title: 'Hoist & Clamp Fresh Epoxy-Zinc Cable Mast',
      shortLabel: 'Fit Mast',
      phaseTag: 'PRECISION FIT · 2 CREW',
      durationSec: 7.4,
      tools: ['Overhead A-Frame Gantry', 'Spirit Level'],
      torqueSpec: 'Plumb Vertical ±0.2°',
      safetyCheck: 'Ensure top 250 mm festoon arm aligns squarely toward -Z (to Z = -0.863 m) outside the clearance envelope.',
      description:
        'Partner lowers the fresh epoxy-zinc coated Q235B cable mast via the -Z gantry while Lead seats both clamp plates onto the -Z channel web at X = -1.72 m.',
      actionLabel: 'Install New Mast',
      cameraPose: { pos: [-4.65, 2.65, -4.15], target: [-1.72, 1.05, -1.15] }
    },
    {
      stepIndex: 5,
      title: 'Torque Clamps, Unchock & Travel Test',
      shortLabel: 'Torque/Test',
      phaseTag: 'RECOMMISSION · 2 CREW',
      durationSec: 7.2,
      tools: ['Calibrated Torque Wrench', 'LOTO Key'],
      torqueSpec: 'M16 Clamp Bolts @ 145 N·m',
      safetyCheck: 'Clear -Z rail wheel chocks and unlock LOTO only after the -Z festoon loop hangs free.',
      description:
        'Crew torques the -Z web clamp plates to 145 N·m, clears rail chocks & LOTO padlock, and verifies clean shuttle travel clearance.',
      actionLabel: 'Torque & Test Travel',
      cameraPose: { pos: [-4.75, 2.55, -3.85], target: [-1.72, 0.92, -0.65] }
    }
  ],
  skirtboard: [
    {
      stepIndex: 0,
      title: 'Lock Out Drives & Isolate Batch Chute Gate',
      shortLabel: 'LOTO/Chute',
      phaseTag: 'SAFETY LOCKOUT · 2 CREW',
      durationSec: 6.0,
      tools: ['Red LOTO Padlock', 'Gate Lock Pin'],
      torqueSpec: '0 VAC · Upstream Chute Closed',
      safetyCheck: 'Confirm zero sand or glass cullet flow from stationary feed hopper throat before loosening skirts.',
      description:
        'Lead padlocks the drive MCC while Partner checks upstream batch feed isolation and inspects the worn +Z skirtboard liner.',
      actionLabel: 'Isolate Chute & LOTO',
      cameraPose: { pos: [-4.85, 2.25, -2.85], target: [-2.10, 0.95, -0.25] }
    },
    {
      stepIndex: 1,
      title: 'Unbolt Skirt Seal Clamp & Worn AR400 Liner',
      shortLabel: 'Unbolt',
      phaseTag: 'DISASSEMBLE · 2 CREW',
      durationSec: 6.4,
      tools: ['2× 19 mm Ratchet Wrenches', 'Pry Bar'],
      torqueSpec: '11× M12 Skirt Clamp Bolts',
      safetyCheck: 'Support heavy 4,300 mm AR400 wear plate before removing final end clamp nuts.',
      description:
        'Lead and Partner work along the +Z skirtboard frame clear of the feed chute, backing off M12 clamp bolts to free the grooved AR400 liner and worn seal.',
      actionLabel: 'Unbolt Worn Liner',
      cameraPose: { pos: [-1.85, 2.15, 3.15], target: [1.15, 0.95, 0.45] }
    },
    {
      stepIndex: 2,
      title: 'Slide Clear of Chute, Hoist Liner & Clean Frame',
      shortLabel: 'Lift/Clean',
      phaseTag: 'GANTRY LIFT · 2 CREW',
      durationSec: 7.4,
      tools: ['Overhead A-Frame Gantry', 'Wire Brush', 'Scraper'],
      torqueSpec: '4.3 m Skirt Panel · Sloped 21.4°',
      safetyCheck: 'Slide skirt liner horizontally out to +Z clear of the stationary feed chute before hoisting onto the trolley.',
      description:
        'Partner slides the worn AR400 liner + rubber seal clear of the feed chute at X = +1.15 m and hoists it onto the trolley while Lead guides it cleanly.',
      actionLabel: 'Lift Skirt & Clean',
      cameraPose: { pos: [-2.45, 2.55, 4.15], target: [1.15, 1.02, 0.95] }
    },
    {
      stepIndex: 3,
      title: 'Hoist & Seat New AR400 Liner + 60A Rubber Seal',
      shortLabel: 'Install OEM',
      phaseTag: 'PRECISION FIT · 2 CREW',
      durationSec: 7.4,
      tools: ['Overhead A-Frame Gantry', 'Alignment Drift Pin'],
      torqueSpec: 'AR400 Liner + NR/SBR 60A Seal',
      safetyCheck: 'Position bottom rubber edge strip gently onto the troughed EP200 belt wing without binding.',
      description:
        'Partner lowers the fresh AR400 wear liner and 60 Shore A sealing strip clear of the chute while Lead aligns the 21.4° skirt gusset holes.',
      actionLabel: 'Install Fresh Liner',
      cameraPose: { pos: [-2.45, 2.55, 4.15], target: [1.15, 1.02, 0.95] }
    },
    {
      stepIndex: 4,
      title: 'Torque Clamp Bar, Set Kiss Contact & Test',
      shortLabel: 'Torque/Test',
      phaseTag: 'RECOMMISSION · 2 CREW',
      durationSec: 7.2,
      tools: ['Calibrated Torque Wrench', 'Feeler Gauge'],
      torqueSpec: 'M12 @ 65 N·m · Zero Skirt Drag',
      safetyCheck: 'Verify zero cullet leakage and light kissing seal pressure along full 4,300 mm before test spin.',
      description:
        'Crew torques clamp bar bolts to 65 N·m, walks around the head end perimeter to clear LOTO, and runs a 1.25 m/s leak-free seal check.',
      actionLabel: 'Torque & Run Test',
      cameraPose: { pos: [-2.15, 2.15, 3.25], target: [1.05, 0.92, 0.45] }
    }
  ],
  carry_idlers: [
    {
      stepIndex: 0,
      title: 'Lock Out Drives & Locate Seized Station #4',
      shortLabel: 'LOTO',
      phaseTag: 'SAFETY LOCKOUT · 2 CREW',
      durationSec: 6.0,
      tools: ['Red LOTO Padlock', 'IR Pyrometer'],
      torqueSpec: '0 VAC · Hot Roller Tagged',
      safetyCheck: 'Lock out belt drive before slipping belt lifter props under troughed carrying strand.',
      description:
        'Lead applies LOTO at the MCC pedestal while Partner tags overheated Station #4 (X = -0.60 m) beside the +Z catwalk.',
      actionLabel: 'Lock Out Conveyor',
      cameraPose: { pos: [-4.95, 2.25, -2.95], target: [-2.10, 0.85, -0.25] }
    },
    {
      stepIndex: 1,
      title: 'Elevate Belt Locally (+65 mm) & Unbolt Station',
      shortLabel: 'Prop/Unbolt',
      phaseTag: 'DISASSEMBLE · 2 CREW',
      durationSec: 6.6,
      tools: ['Belt Lifter Prop', '2× 19 mm Ratchet Wrenches'],
      torqueSpec: '+65 mm Belt Clear · 4× M12 Bolts',
      safetyCheck: 'Confirm timber/steel belt lifter saddle sits securely on C-channel flanges before reaching under belt.',
      description:
        'Crew props the loaded EP200 belt +65 mm above Station #4 and unbolts the transom flange bolts (y = 0.74 m, z = ±0.538 m) on both stringers.',
      actionLabel: 'Prop Belt & Unbolt',
      cameraPose: { pos: [2.15, 2.25, 3.85], target: [-0.6, 0.85, 0.72] }
    },
    {
      stepIndex: 2,
      title: 'Extract Damaged 3-Roll Ø89 mm Garland Station',
      shortLabel: 'Extract',
      phaseTag: 'REMOVAL · 2 CREW',
      durationSec: 6.6,
      tools: ['Lifting Handles', 'Service Trolley'],
      torqueSpec: '3× Ø89 STKM11A · 6204-2RS',
      safetyCheck: 'Slide transom straight out laterally +Z without snagging underside of return-trough wing rollers.',
      description:
        'Lead and Partner lift the flat-spotted 3-roll garland station axially out the +Z side onto the Service Trolley and brush packed fines.',
      actionLabel: 'Extract Worn Station',
      cameraPose: { pos: [2.25, 2.35, 4.15], target: [-0.6, 0.85, 0.85] }
    },
    {
      stepIndex: 3,
      title: 'Slide & Bolt Fresh 35° Carry Idler Station',
      shortLabel: 'Install OEM',
      phaseTag: 'PRECISION FIT · 2 CREW',
      durationSec: 6.4,
      tools: ['Torque Wrench', '35° Trough Gauge'],
      torqueSpec: 'M12 Bolts @ 70 N·m · 600 mm Pitch',
      safetyCheck: 'Check free hand-spin of all three STKM11A rollers before lowering EP200 belt onto cradles.',
      description:
        'Crew slides the fresh 3-roll Ø89 mm station under the elevated belt, aligns the 600 mm transom bolt holes, and seats the rollers cleanly.',
      actionLabel: 'Install Fresh Station',
      cameraPose: { pos: [2.25, 2.35, 4.15], target: [-0.6, 0.85, 0.85] }
    },
    {
      stepIndex: 4,
      title: 'Lower Belt, Torque Transom, Clear LOTO & Test',
      shortLabel: 'Torque/Test',
      phaseTag: 'RECOMMISSION · 2 CREW',
      durationSec: 6.8,
      tools: ['Calibrated Torque Wrench', 'LOTO Key'],
      torqueSpec: 'Free Spin · Smooth Thermal Profile',
      safetyCheck: 'Remove belt prop sticks and clear rail corridor before live 1.25 m/s thermal spin check.',
      description:
        'Crew lowers belt onto Station #4, torques flange bolts to 70 N·m, clears LOTO padlock, and confirms cool smooth roller rotation.',
      actionLabel: 'Lower Belt & Test',
      cameraPose: { pos: [1.35, 1.75, 2.45], target: [-0.6, 0.80, 0.0] }
    }
  ],
  return_rollers: [
    {
      stepIndex: 0,
      title: 'Apply LOTO & Wedge Return Strand Clear',
      shortLabel: 'LOTO/Wedge',
      phaseTag: 'SAFETY LOCKOUT · 2 CREW',
      durationSec: 6.0,
      tools: ['Red LOTO Padlock', 'Hardwood Return Wedge'],
      torqueSpec: '0 VAC · +55 mm Underside Lift',
      safetyCheck: 'Wedge return belt gently against lower web before loosening center return-roller drop brackets.',
      description:
        'Lead isolates and padlocks MCC power while Partner wedges the lower return belt clear of center Ø110 roller (X = -0.10 m, Y = 0.463 m).',
      actionLabel: 'LOTO & Wedge Return Belt',
      cameraPose: { pos: [-4.95, 1.85, -3.15], target: [-1.95, 0.68, -0.35] }
    },
    {
      stepIndex: 1,
      title: 'Unbolt Drop Hangers & Slide Out Worn Ø110 Roller',
      shortLabel: 'Remove',
      phaseTag: 'EXTRACTION · 2 CREW',
      durationSec: 6.4,
      tools: ['2× 17 mm Spanners', 'Service Trolley'],
      torqueSpec: 'Ø110 × 950 mm · 6205-2RS',
      safetyCheck: 'Hold 14 kg roller assembly cleanly as drop-bracket U-caps are unbolted underneath the main frame.',
      description:
        'Partner and Lead unbolt the slotted hanger caps underneath both side channels and slide the encrusted Ø110 return roller onto the trolley.',
      actionLabel: 'Extract Worn Roller',
      cameraPose: { pos: [-2.75, 1.85, 4.75], target: [-0.10, 0.55, 0.75] }
    },
    {
      stepIndex: 2,
      title: 'Clean Bracket Slots & Insert Fresh OEM Roller',
      shortLabel: 'Install OEM',
      phaseTag: 'PRECISION FIT · 2 CREW',
      durationSec: 6.4,
      tools: ['Brass Wire Brush', 'Ø28 Shaft Clips'],
      torqueSpec: '8–12 mm Max Return Catenary Sag',
      safetyCheck: 'Confirm both Ø28 mm shaft flats engage fully inside slotted drop brackets on -Z and +Z sides.',
      description:
        'Crew brushes damp batch cake off the hanger slots, lifts the new Q235B Ø110 roller into position, and secures both U-caps.',
      actionLabel: 'Fit Fresh Return Roller',
      cameraPose: { pos: [-2.75, 1.85, 4.75], target: [-0.10, 0.55, 0.75] }
    },
    {
      stepIndex: 3,
      title: 'Torque Locknuts, Remove Wedge & Spin Test',
      shortLabel: 'Torque/Test',
      phaseTag: 'RECOMMISSION · 2 CREW',
      durationSec: 6.8,
      tools: ['Calibrated Torque Wrench', 'LOTO Key'],
      torqueSpec: 'M10 Locknuts @ 45 N·m · Zero Rub',
      safetyCheck: 'Withdraw hardwood wedge and check full 8–12 mm clearance over lower crossbeams at 1.25 m/s.',
      description:
        'Crew torques drop-hanger locknuts, pulls the belt wedge clear, unlocks LOTO, and verifies smooth return-strand tracking.',
      actionLabel: 'Torque & Run Test',
      cameraPose: { pos: [-2.75, 1.80, 4.65], target: [-0.10, 0.52, 0.72] }
    }
  ],
  belt_motor: [
    {
      stepIndex: 0,
      title: 'Apply LOTO & Lock Drive Feeder Breaker',
      shortLabel: 'LOTO',
      phaseTag: 'ELECTRICAL SAFETY · 2 CREW',
      durationSec: 6.0,
      tools: ['Red LOTO Padlock', 'Voltage Tester'],
      torqueSpec: '0 VAC · 380V / 50Hz Dead',
      safetyCheck: 'Verify zero phase voltage at SEW KA77 terminal box before touching torque arm or shrink disc.',
      description:
        'Lead switches OFF and padlocks the MCC isolator while Partner tests zero energy on the -Z SEW KA77 4.0 kW drive unit.',
      actionLabel: 'Execute Drive LOTO',
      cameraPose: { pos: [-5.35, 2.15, -3.35], target: [-3.15, 0.78, -0.85] }
    },
    {
      stepIndex: 1,
      title: 'Remove Guard, Torque Arm & Loosen Shrink Disc',
      shortLabel: 'Decouple',
      phaseTag: 'MECHANICAL STRIP · 2 CREW',
      durationSec: 6.6,
      tools: ['19 mm & 24 mm Sockets', 'Allen Keys'],
      torqueSpec: 'Torque Arm + Shrink Disc Bolts',
      safetyCheck: 'Keep SEW reducer supported on gantry sling before breaking hollow-shaft shrink-disc grip.',
      description:
        'Crew unbolts the torque-arm strut anchored to the -Z side web and backs off the shrink-disc clamping screws evenly.',
      actionLabel: 'Decouple Shrink Disc',
      cameraPose: { pos: [-5.65, 2.65, -3.65], target: [-2.95, 0.76, -0.78] }
    },
    {
      stepIndex: 2,
      title: 'Gantry Sling & Pull SEW KA77 Off Drive Shaft',
      shortLabel: 'Hoist Unit',
      phaseTag: 'GANTRY HOIST · 2 CREW',
      durationSec: 7.6,
      tools: ['Overhead A-Frame Gantry', '1T Chain Block', 'Eyebolt Sling'],
      torqueSpec: 'Unit Mass ~78 kg · -Z Axial Pull',
      safetyCheck: 'Pull reducer straight along -Z journal axis without cocking brass bronze bushing.',
      description:
        'Lead guides the 4.0 kW SEW helical-bevel unit straight outward along -Z off the Ø64 head shaft while Partner hoists it onto the -Z trolley.',
      actionLabel: 'Hoist Faulty Drive',
      cameraPose: { pos: [-5.55, 2.45, -3.95], target: [-2.95, 0.88, -1.25] }
    },
    {
      stepIndex: 3,
      title: 'Polish Ø64 Head Shaft & Apply Anti-Seize',
      shortLabel: 'Prep Shaft',
      phaseTag: 'PRECISION PREP · 2 CREW',
      durationSec: 5.8,
      tools: ['Emery Cloth', 'MoS2 Anti-Seize'],
      torqueSpec: 'Ø64 mm Journal Burr-Free',
      safetyCheck: 'De-grease shrink-disc clamping outer ring cleanly — apply anti-seize only to hollow bore.',
      description:
        'Crew polishes the cantilevered -Z head pulley shaft stub, inspects the rubber torque-arm bushing, and wipes the mating sleeve.',
      actionLabel: 'Clean Drive Shaft',
      cameraPose: { pos: [-5.95, 2.95, -3.95], target: [-2.95, 0.78, -0.78] }
    },
    {
      stepIndex: 4,
      title: 'Gantry Hoist & Slide Fresh SEW KA77 4.0 kW Unit',
      shortLabel: 'Install OEM',
      phaseTag: 'PRECISION FIT · 2 CREW',
      durationSec: 7.6,
      tools: ['Overhead A-Frame Gantry', '1T Chain Block'],
      torqueSpec: 'SEW KA77 Helical-Bevel Class F',
      safetyCheck: 'Seat hollow shaft completely up to shoulder collar and align torque-arm rubber link squarely.',
      description:
        'Partner operates the -Z gantry chain hoist to lift the new SEW 4.0 kW gearmotor while Lead guides it cleanly onto the head shaft stub.',
      actionLabel: 'Install Fresh Motor',
      cameraPose: { pos: [-5.55, 2.45, -3.95], target: [-2.95, 0.88, -1.25] }
    },
    {
      stepIndex: 5,
      title: 'Torque Shrink Disc, Bolt Torque Arm & Load Test',
      shortLabel: 'Torque/Test',
      phaseTag: 'RECOMMISSION · 2 CREW',
      durationSec: 7.8,
      tools: ['Torque Wrench', 'Star Pattern Bit', 'LOTO Key'],
      torqueSpec: 'Shrink Disc @ 85 N·m Star Sequence',
      safetyCheck: 'Confirm fan shroud clear and yellow rotating-shaft guard seated before energizing 380V test run.',
      description:
        'Crew torques the shrink disc in star sequence, bolts the torque arm, clears LOTO padlock, and runs a 1.25 m/s drive test.',
      actionLabel: 'Torque & Test Drive',
      cameraPose: { pos: [-5.55, 2.55, -3.65], target: [-2.95, 0.76, -0.78] }
    }
  ],
  travel_motor: [
    {
      stepIndex: 0,
      title: 'Chock Rail Wheels & LOTO Travel VFD',
      shortLabel: 'Chock/LOTO',
      phaseTag: 'SAFETY LOCKOUT · 2 CREW',
      durationSec: 6.0,
      tools: ['2× Rail Wheel Chocks', 'Red LOTO Padlock'],
      torqueSpec: '0 VAC · Parking Brake Locked',
      safetyCheck: 'Place wheel chocks tightly fore and aft of rear Ø240 wheels on the -Z rail before uncoupling the vertical travel drive.',
      description:
        'Lead padlocks the -Z LOTO isolator while Partner wedges yellow wheel chocks tightly on the -Z rail (rear bogie X = +2.00 m).',
      actionLabel: 'Chock & Lock VFD',
      cameraPose: { pos: [-4.65, 1.95, -2.95], target: [-2.45, 0.58, -0.80] }
    },
    {
      stepIndex: 1,
      title: 'Unbolt Vertical Torque Bracket & Axle Coupling',
      shortLabel: 'Decouple',
      phaseTag: 'DISASSEMBLE · 2 CREW',
      durationSec: 6.6,
      tools: ['24 mm Socket Wrench', '17 mm Spanner'],
      torqueSpec: 'Axle Shrink Ring + Web Bracket',
      safetyCheck: 'Keep gantry chain taut on top eyebolt before removing torque-arm drop bracket bolts.',
      description:
        'Crew disconnects the junction box conduit, removes the -Z C-channel reaction arm, and frees the front axle coupling.',
      actionLabel: 'Unbolt Travel Drive',
      cameraPose: { pos: [0.65, 2.75, -4.65], target: [-2.45, 0.68, -0.95] }
    },
    {
      stepIndex: 2,
      title: 'Gantry Hoist Upright 1.5 kW SEW Travel Drive',
      shortLabel: 'Hoist Unit',
      phaseTag: 'GANTRY HOIST · 2 CREW',
      durationSec: 7.4,
      tools: ['Overhead A-Frame Gantry', '1T Chain Block'],
      torqueSpec: 'Upright 1.5 kW Brake Unit ~52 kg',
      safetyCheck: 'Clear both the -Z Vignoles rail top and mirrored -Z cable festoon mast (X = -1.72 m) before slewing motor onto the -Z trolley.',
      description:
        'Partner operates the -Z gantry hand-chain while Lead guides the vertical SEW travel brake gearmotor off the axle stub clear of the -Z mast onto the trolley.',
      actionLabel: 'Hoist Travel Motor',
      cameraPose: { pos: [-4.55, 2.25, -3.75], target: [-2.0, 0.68, -1.25] }
    },
    {
      stepIndex: 3,
      title: 'Clean Front Axle Stub & Lower Fresh Brake Drive',
      shortLabel: 'Install OEM',
      phaseTag: 'PRECISION FIT · 2 CREW',
      durationSec: 7.4,
      tools: ['Overhead A-Frame Gantry', 'Spline Brush'],
      torqueSpec: '1.5 kW SEW Brake Gearmotor',
      safetyCheck: 'Clear the -Z cable festoon mast (X = -1.72 m) and align reaction bracket squarely to -Z C-channel web prior to seating coupling.',
      description:
        'Crew wipes the front wheel axle stub clean, lowers the new SEW 1.5 kW brake unit via gantry clear of the -Z mast, and engages the torque bracket.',
      actionLabel: 'Install Fresh Motor',
      cameraPose: { pos: [-4.55, 2.25, -3.75], target: [-2.0, 0.68, -1.25] }
    },
    {
      stepIndex: 4,
      title: 'Torque Bolts, Clear Chocks & 0.55 m/s Travel Test',
      shortLabel: 'Torque/Test',
      phaseTag: 'RECOMMISSION · 2 CREW',
      durationSec: 7.2,
      tools: ['Torque Wrench', 'Brake Air-Gap Feeler'],
      torqueSpec: 'M12 Bolts @ 75 N·m · 0.55 m/s',
      safetyCheck: 'Remove all rail wheel chocks and verify clean brake hold at travel limit switch.',
      description:
        'Crew torques bracket and coupling bolts, clears wheel chocks and LOTO, and observes a reversible rail travel check.',
      actionLabel: 'Torque & Travel Test',
      cameraPose: { pos: [-0.15, 2.35, -3.25], target: [-2.0, 0.58, -0.82] }
    }
  ],
  wheels: [
    {
      stepIndex: 0,
      title: 'Chock Front Bogie & LOTO Travel Drive',
      shortLabel: 'Chock/LOTO',
      phaseTag: 'SAFETY LOCKOUT · 2 CREW',
      durationSec: 6.0,
      tools: ['2× Rail Wheel Chocks', 'Red LOTO Padlock'],
      torqueSpec: 'Front Bogie Chocked · 0 VAC',
      safetyCheck: 'Secure both front rail wheels (X = -2.00 m) fore and aft before placing hydraulic jack under rear pedestal.',
      description:
        'Lead padlocks the LOTO isolator while Partner wedges yellow chocks tightly against the front Ø240 bogie wheels.',
      actionLabel: 'Chock & Isolate Travel',
      cameraPose: { pos: [4.85, 1.95, -2.75], target: [2.65, 0.45, -0.35] }
    },
    {
      stepIndex: 1,
      title: 'Set Hydraulic Bottle Jack & Elevate Rear Frame',
      shortLabel: 'Jack Bogie',
      phaseTag: 'LIFT & CRIB · 2 CREW',
      durationSec: 6.6,
      tools: ['20T Hydraulic Bottle Jack', 'Hardwood Cribbing'],
      torqueSpec: '+45 mm Rear Rail Clearance',
      safetyCheck: 'Seat steel jack pad squarely beneath rear crossbeam boss with cribbing blocks beside pedestal.',
      description:
        'Crew positions the hydraulic bottle jack at the rear bogie crossbeam (X = +2.00 m) and pumps it cleanly until Ø240 flanges clear the rail head.',
      actionLabel: 'Elevate Rear Bogie',
      cameraPose: { pos: [4.85, 2.05, 4.25], target: [2.0, 0.52, 0.78] }
    },
    {
      stepIndex: 2,
      title: 'Unbolt Pedestal Foot Studs & Roll Out Axle',
      shortLabel: 'Extract',
      phaseTag: 'DISASSEMBLE · 2 CREW',
      durationSec: 6.8,
      tools: ['2× 24 mm Ratchet Wrenches', 'Wheelset Cart'],
      torqueSpec: '4× M16 Pedestal Bolts · Ø240 Axle',
      safetyCheck: 'Keep fingers clear of rail flanges while sliding the flat-spotted 42CrMo4 wheelset clear to +Z trolley.',
      description:
        'Lead (-Z) and Partner (+Z) unbolt both inverted plummer-block foot studs and roll the flat-spotted Ø240 axle set onto the Service Trolley.',
      actionLabel: 'Remove Worn Wheelset',
      cameraPose: { pos: [4.95, 2.15, 4.45], target: [2.0, 0.55, 0.85] }
    },
    {
      stepIndex: 3,
      title: 'Inspect Inverted Bearings & Roll New Wheelset',
      shortLabel: 'Install OEM',
      phaseTag: 'PRECISION FIT · 2 CREW',
      durationSec: 6.8,
      tools: ['Brass Wire Brush', 'NLGI-2 Grease Gun'],
      torqueSpec: '42CrMo4 320 HB · 1,480 mm Gauge',
      safetyCheck: 'Align double flanges centered symmetrically on both 90 mm U71Mn rail heads before lowering.',
      description:
        'Crew wipes the inverted SNL mounting plates, rolls the new forged Ø240 42CrMo4 wheelset beneath the pedestals, and starts all studs.',
      actionLabel: 'Seat Fresh Wheelset',
      cameraPose: { pos: [4.95, 2.15, 4.45], target: [2.0, 0.55, 0.85] }
    },
    {
      stepIndex: 4,
      title: 'Torque Foot Studs & Lower Hydraulic Jack',
      shortLabel: 'Lower Jack',
      phaseTag: 'TORQUE DOWN · 2 CREW',
      durationSec: 6.6,
      tools: ['Calibrated Torque Wrench', 'Jack Release Key'],
      torqueSpec: 'M16 Pedestal Studs @ 180 N·m',
      safetyCheck: 'Lower hydraulic bottle jack smoothly and verify full wheel flange seating on both rails.',
      description:
        'Crew torques all inverted bearing foot nuts to 180 N·m, bleeds down the hydraulic jack smoothly, and removes cribbing.',
      actionLabel: 'Torque & Lower Bogie',
      cameraPose: { pos: [4.85, 2.05, 4.25], target: [2.0, 0.52, 0.78] }
    },
    {
      stepIndex: 5,
      title: 'Remove Chocks, Clear LOTO & Travel Check',
      shortLabel: 'Test Run',
      phaseTag: 'RECOMMISSION · 2 CREW',
      durationSec: 6.6,
      tools: ['LOTO Key', 'SOP Checklist'],
      torqueSpec: 'Zero Thump · 0.55 m/s Roll',
      safetyCheck: 'Verify zero wheel chocks remain on either Vignoles rail before live shuttle movement test.',
      description:
        'Crew clears rail chocks and LOTO padlock, then observes quiet vibration-free rolling during shuttle travel and belt test.',
      actionLabel: 'Clear Chocks & Test',
      cameraPose: { pos: [5.05, 2.15, 4.25], target: [2.0, 0.55, 0.75] }
    }
  ],
  rails: [
    {
      stepIndex: 0,
      title: 'Park Shuttle Clear (-X) & LOTO Travel Drive',
      shortLabel: 'Park/LOTO',
      phaseTag: 'SAFETY LOCKOUT · 2 CREW',
      durationSec: 6.0,
      tools: ['Red LOTO Padlock', 'Rail Wheel Chocks'],
      torqueSpec: 'Shuttle Parked Clear + 0 VAC',
      safetyCheck: 'Park shuttle carriage back at X = -1.25 m so +Z tail rail splice zone (X = +2.4..+5.7 m) is unobstructed.',
      description:
        'Shuttle parks clear toward the head end, Partner verifies rail clearance, and Lead wraps around the tail end to apply LOTO at the tail pedestal (+5.15 m).',
      actionLabel: 'Park Shuttle & LOTO',
      cameraPose: { pos: [7.15, 2.35, -3.25], target: [4.25, 0.65, -0.35] }
    },
    {
      stepIndex: 1,
      title: 'Unbolt Tie-Plate Clips & Yellow Buffer Stop',
      shortLabel: 'Unbolt',
      phaseTag: 'TRACK STRIP · 2 CREW',
      durationSec: 6.6,
      tools: ['2× 24 mm Impact/Ratchet', 'Pry Bar'],
      torqueSpec: 'Tie-Plate Clips + End Stop (X = +5.58 m)',
      safetyCheck: 'Mark existing tie-plate elevation shims along X = +2.4..+5.7 m before lifting the inner gauge-face worn rail.',
      description:
        'Lead and Partner unbolt the machined rail anchor clips and yellow buffer stop (X = +5.58 m) along the inner gauge-face worn +Z Vignoles rail segment.',
      actionLabel: 'Unbolt Rail Clips',
      cameraPose: { pos: [7.25, 2.45, 4.45], target: [3.85, 0.35, 0.78] }
    },
    {
      stepIndex: 2,
      title: 'Gantry Lift Inner-Side Worn U71Mn Rail Segment',
      shortLabel: 'Hoist Rail',
      phaseTag: 'GANTRY HOIST · 2 CREW',
      durationSec: 7.4,
      tools: ['Overhead A-Frame Gantry', 'Rail Tongs'],
      torqueSpec: '90 mm U71Mn · 3.3 m Section',
      safetyCheck: 'Keep feet outside crane swing path as the flange-worn inner gauge-face U71Mn rail lifts onto the Service Trolley.',
      description:
        'Partner operates the overhead chain block at X = +4.05 m while Lead guides the 3.3 m inner-side worn rail section cleanly onto the trolley.',
      actionLabel: 'Hoist Worn Rail',
      cameraPose: { pos: [6.65, 2.45, 4.45], target: [3.95, 0.58, 1.15] }
    },
    {
      stepIndex: 3,
      title: 'Brush Tie Plates & Hoist Fresh U71Mn Rail',
      shortLabel: 'Install OEM',
      phaseTag: 'GAUGE & FIT · 2 CREW',
      durationSec: 7.6,
      tools: ['Track Gauge Stick', 'Wire Brush'],
      torqueSpec: '1,480 mm Gauge ±1.0 mm',
      safetyCheck: 'Verify exact 1,480 mm rail-head center gauge across opposite -Z track before torquing clips.',
      description:
        'Crew wire-brushes floor tie plates, lowers the fresh U71Mn high-manganese rail section into clips, and checks 1,480 mm gauge.',
      actionLabel: 'Fit & Gauge New Rail',
      cameraPose: { pos: [6.65, 2.45, 4.45], target: [3.95, 0.58, 1.15] }
    },
    {
      stepIndex: 4,
      title: 'Torque Anchor Clips, Refit Stop & Test Pass',
      shortLabel: 'Torque/Test',
      phaseTag: 'RECOMMISSION · 2 CREW',
      durationSec: 7.2,
      tools: ['Torque Wrench', 'LOTO Key'],
      torqueSpec: 'M16 Anchor Bolts @ 160 N·m',
      safetyCheck: 'Confirm dual yellow buffer stops bolted at X = +5.58 m and chocks cleared before travel test across splice.',
      description:
        'Crew torques rail clips to 160 N·m, bolts the yellow end buffer stop, removes chocks/LOTO, and returns shuttle cleanly.',
      actionLabel: 'Torque & Test Track',
      cameraPose: { pos: [5.85, 1.95, 3.45], target: [3.85, 0.28, 0.68] }
    }
  ],
  guides_trc: [
    {
      stepIndex: 0,
      title: 'Apply LOTO & Isolate Alignment Interlock',
      shortLabel: 'LOTO',
      phaseTag: 'SAFETY LOCKOUT · 2 CREW',
      durationSec: 6.0,
      tools: ['Red LOTO Padlock', 'Multimeter'],
      torqueSpec: '0 VAC + 24 VDC Signal Safe',
      safetyCheck: 'Notify control room before disconnecting the IP65 TRC Stage-2 PLC trip loop.',
      description:
        'Lead padlocks the MCC isolator while Partner opens the TRC alignment terminal housing and inspects the damaged edge guide roller.',
      actionLabel: 'Isolate Safety Switch',
      cameraPose: { pos: [-4.65, 2.05, -2.85], target: [-2.55, 0.82, 0.0] }
    },
    {
      stepIndex: 1,
      title: 'Unbolt Faulty TRC Switch & Ø38 Edge Roller',
      shortLabel: 'Remove TRC',
      phaseTag: 'DISASSEMBLE · 2 CREW',
      durationSec: 6.4,
      tools: ['17 mm & 13 mm Spanners', 'Cable Markers'],
      torqueSpec: 'IP65 Housing + Ø38×130 Bracket',
      safetyCheck: 'Label 2-stage alarm (>12°) & trip (>20°) conductor ferrules cleanly before removing switch.',
      description:
        'Lead and Partner work on the +Z head frame (X = -2.26 m), unbolting the broken TRC alignment switch and seized Ø38 edge tracker onto the trolley.',
      actionLabel: 'Remove TRC & Roller',
      cameraPose: { pos: [-0.30, 2.05, 3.85], target: [-2.26, 0.88, 0.68] }
    },
    {
      stepIndex: 2,
      title: 'Mount Fresh IP65 TRC & Hardened Guide Roller',
      shortLabel: 'Install OEM',
      phaseTag: 'PRECISION FIT · 2 CREW',
      durationSec: 6.4,
      tools: ['M10 Mounting Bolts', 'Torx Screwdriver'],
      torqueSpec: 'Top Flange Square · +5 mm Clearance',
      safetyCheck: 'Maintain 5 mm edge-roller clearance outside nominal centered belt path so edges do not notch.',
      description:
        'Crew cleans the C-channel top flange, mounts the fresh IP65 TRC alignment switch and hardened Ø38×130 edge roller, and terminates ferrules.',
      actionLabel: 'Mount New TRC & Roller',
      cameraPose: { pos: [-0.30, 2.05, 3.85], target: [-2.26, 0.88, 0.68] }
    },
    {
      stepIndex: 3,
      title: 'Calibrate 12°/20° Trip Arm & Tracking Test',
      shortLabel: 'Calibrate',
      phaseTag: 'RECOMMISSION · 2 CREW',
      durationSec: 6.8,
      tools: ['Protractor Bevel', 'LOTO Key'],
      torqueSpec: 'Stage-1 >12° / Stage-2 >20°',
      safetyCheck: 'Verify green TRC beacon healthy and belt runs centered cleanly through new Ø38 guides at 1.25 m/s.',
      description:
        'Partner tests lever deflection calibration while Lead unlocks LOTO padlock and confirms smooth belt tracking at 1.25 m/s.',
      actionLabel: 'Calibrate & Run Test',
      cameraPose: { pos: [-1.15, 1.65, 2.75], target: [-2.26, 0.82, 0.48] }
    }
  ]
};

export const PART_SOP_META: Record<SopPartId, PartSopConfig> = {
  belt: {
    partId: 'belt',
    headline: 'EP 200 × 800 Belt Replacement (Cold Splicing)',
    gantryX: -4.55,
    gantryYaw: 0,
    gantryVisible: true,
    useJack: false,
    trolleyPos: new THREE.Vector3(-4.55, 0, 2.42),
    lotoPos: new THREE.Vector3(-5.65, 0, -1.32),
    stagedCamera: { pos: [-3.35, 2.85, 5.45], target: [-0.35, 0.85, 0.55] },
    cargoKind: 'belt_roll'
  },
  head_pulley: {
    partId: 'head_pulley',
    headline: 'Head Pulley (Ø400) Replacement',
    gantryX: -3.0,
    gantryYaw: 0,
    gantryVisible: true,
    useJack: false,
    trolleyPos: TROLLEY_POS.clone(),
    lotoPos: LOTO_POS.clone(),
    stagedCamera: { pos: [-5.75, 2.75, 4.15], target: [-2.85, 0.98, 0.65] },
    cargoKind: 'head_drum'
  },
  tail_pulley: {
    partId: 'tail_pulley',
    headline: 'Tail Pulley (Ø400) Replacement',
    gantryX: 3.0,
    gantryYaw: 0,
    gantryVisible: true,
    useJack: false,
    trolleyPos: TAIL_TROLLEY_POS.clone(),
    lotoPos: TAIL_LOTO_POS.clone(),
    stagedCamera: { pos: [5.75, 2.75, 4.15], target: [2.85, 0.98, 0.65] },
    cargoKind: 'tail_drum'
  },
  frame: {
    partId: 'frame',
    headline: 'Cable Festoon Mast & Frame Repair',
    gantryX: -1.72,
    gantryYaw: Math.PI,
    gantryVisible: true,
    useJack: false,
    trolleyPos: new THREE.Vector3(-1.72, 0, -2.62),
    lotoPos: LOTO_POS.clone(),
    stagedCamera: { pos: [2.75, 2.65, -3.15], target: [-1.72, 1.05, -1.05] },
    cargoKind: 'mast'
  },
  skirtboard: {
    partId: 'skirtboard',
    headline: 'AR400 Skirtboard Liner & Seal Replacement',
    gantryX: 1.15,
    gantryYaw: 0,
    gantryVisible: true,
    useJack: false,
    trolleyPos: new THREE.Vector3(1.15, 0, 2.62),
    lotoPos: LOTO_POS.clone(),
    stagedCamera: { pos: [-2.45, 2.55, 4.35], target: [1.15, 1.02, 0.75] },
    cargoKind: 'skirt'
  },
  carry_idlers: {
    partId: 'carry_idlers',
    headline: 'Carrying Idler Station #4 (Ø89) Replacement',
    gantryX: -0.6,
    gantryYaw: 0,
    gantryVisible: false,
    useJack: false,
    trolleyPos: new THREE.Vector3(-0.6, 0, 2.55),
    lotoPos: LOTO_POS.clone(),
    stagedCamera: { pos: [2.15, 2.25, 4.15], target: [-0.6, 0.85, 0.85] },
    cargoKind: 'carry_station'
  },
  return_rollers: {
    partId: 'return_rollers',
    headline: 'Return Roller (Ø110 × 950 mm) Replacement',
    gantryX: -0.1,
    gantryYaw: 0,
    gantryVisible: false,
    useJack: false,
    trolleyPos: new THREE.Vector3(-0.1, 0, 2.55),
    lotoPos: LOTO_POS.clone(),
    stagedCamera: { pos: [-2.85, 2.35, 5.45], target: [-0.10, 0.62, 0.72] },
    cargoKind: 'return_roller'
  },
  belt_motor: {
    partId: 'belt_motor',
    headline: 'SEW KA77 4.0 kW Belt Drive Replacement',
    gantryX: -3.0,
    gantryYaw: Math.PI,
    gantryVisible: true,
    useJack: false,
    trolleyPos: new THREE.Vector3(-2.90, 0, -2.62),
    lotoPos: LOTO_POS.clone(),
    stagedCamera: { pos: [-5.65, 2.55, -4.15], target: [-2.85, 0.90, -0.90] },
    cargoKind: 'belt_motor'
  },
  travel_motor: {
    partId: 'travel_motor',
    headline: 'SEW KA77 1.5 kW Travel Drive Replacement',
    gantryX: -2.0,
    gantryYaw: Math.PI,
    gantryVisible: true,
    useJack: false,
    trolleyPos: new THREE.Vector3(-2.0, 0, -2.62),
    lotoPos: LOTO_POS.clone(),
    stagedCamera: { pos: [-4.65, 2.35, -3.95], target: [-2.0, 0.72, -0.95] },
    cargoKind: 'travel_motor'
  },
  wheels: {
    partId: 'wheels',
    headline: 'Double-Flanged Rail Wheelset (Ø240) Replacement',
    gantryX: 2.0,
    gantryYaw: 0,
    gantryVisible: false,
    useJack: true,
    trolleyPos: new THREE.Vector3(2.0, 0, 2.62),
    lotoPos: TAIL_LOTO_POS.clone(),
    stagedCamera: { pos: [4.95, 2.15, 4.35], target: [2.0, 0.55, 0.80] },
    cargoKind: 'wheelset'
  },
  rails: {
    partId: 'rails',
    headline: 'Vignoles Steel Rail Segment (U71Mn) Replacement',
    gantryX: 4.05,
    gantryYaw: 0,
    gantryVisible: true,
    useJack: false,
    trolleyPos: new THREE.Vector3(4.05, 0, 2.62),
    lotoPos: new THREE.Vector3(5.15, 0, -1.25),
    stagedCamera: { pos: [6.65, 2.45, 4.55], target: [3.95, 0.55, 1.05] },
    cargoKind: 'rail_seg'
  },
  guides_trc: {
    partId: 'guides_trc',
    headline: 'TRC Alignment Switch & Edge Roller Replacement',
    gantryX: -2.26,
    gantryYaw: 0,
    gantryVisible: false,
    useJack: false,
    trolleyPos: new THREE.Vector3(-2.26, 0, 2.55),
    lotoPos: LOTO_POS.clone(),
    stagedCamera: { pos: [-0.30, 2.05, 3.85], target: [-2.26, 0.88, 0.68] },
    cargoKind: 'guides_trc'
  }
};

export function getSopSteps(partId: SopPartId): SopStepSpec[] {
  return PART_SOP_STEPS[partId];
}

export function getSopTrolleyPos(partId: SopPartId): THREE.Vector3 {
  return PART_SOP_META[partId].trolleyPos;
}
