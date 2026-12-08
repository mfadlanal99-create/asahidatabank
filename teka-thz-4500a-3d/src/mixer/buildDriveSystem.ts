import * as THREE from 'three';
import type { MaterialPalette } from '../scene/materials';
import {
  MIXER_CONSTANTS,
  createBoltRing,
  createHexBolt,
  optimizeStaticGroup,
  tagPart
} from './geometryHelpers';

export interface DriveSystemResult {
  driveMotorGroup: THREE.Group;
  fluidCouplingGroup: THREE.Group;
  couplingSpinGroup: THREE.Group;
  couplingGuardGroup: THREE.Group;
  cardanShaftGroup: THREE.Group;
  cardanSpinGroup: THREE.Group;
  cardanGuardPivot: THREE.Group;
  transmissionGroup: THREE.Group;
  transmissionFanGroup: THREE.Group;
}

export function buildDriveSystem(mats: MaterialPalette): DriveSystemResult {
  const C = MIXER_CONSTANTS;
  // Drive axis centered neatly inside underslung frame (y = 0.64 m)
  const driveAxisY = C.boxFrameBottom + 0.2;

  const driveMotorGroup = new THREE.Group();
  const fluidCouplingGroup = new THREE.Group();
  const couplingSpinGroup = new THREE.Group();
  const couplingGuardGroup = new THREE.Group();
  const cardanShaftGroup = new THREE.Group();
  const cardanSpinGroup = new THREE.Group();
  const cardanGuardPivot = new THREE.Group();
  const transmissionGroup = new THREE.Group();
  const transmissionFanGroup = new THREE.Group();

  // =========================================================================
  // 1. FULL-SCALE 110 kW TEFC DRIVE MOTOR (IEC 315M/L) ON CANTILEVERED FRAME
  // =========================================================================
  const motorCenterX = -2.14; // Protrudes cleanly outside R=1.73m pan rim like real THZ 4500 A
  const stator = new THREE.Mesh(
    new THREE.CylinderGeometry(0.275, 0.275, 0.62, 24),
    mats.motorBlue
  );
  stator.rotation.z = Math.PI / 2;
  stator.position.set(motorCenterX, driveAxisY, 0);
  driveMotorGroup.add(stator);

  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.022, 0.008), mats.motorBlue);
    fin.position.set(motorCenterX, driveAxisY + Math.cos(a) * 0.284, Math.sin(a) * 0.284);
    fin.rotation.x = -a;
    fin.userData.noShadow = true;
    driveMotorGroup.add(fin);
  }

  const fanCowl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.245, 0.22, 22),
    mats.motorBlue
  );
  fanCowl.rotation.z = Math.PI / 2;
  fanCowl.position.set(motorCenterX - 0.42, driveAxisY, 0);
  const fanGrille = new THREE.Mesh(new THREE.CircleGeometry(0.24, 18), mats.wireMesh);
  fanGrille.rotation.y = -Math.PI / 2;
  fanGrille.position.set(motorCenterX - 0.531, driveAxisY, 0);

  const frontBell = new THREE.Mesh(
    new THREE.CylinderGeometry(0.265, 0.155, 0.12, 22),
    mats.motorBlue
  );
  frontBell.rotation.z = Math.PI / 2;
  frontBell.position.set(motorCenterX + 0.37, driveAxisY, 0);

  // 80 mm IEC 315 output drive shaft bridging into the Voith coupling
  const motorOutputShaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.042, 0.042, 0.16, 14),
    mats.machinedSteel
  );
  motorOutputShaft.rotation.z = Math.PI / 2;
  motorOutputShaft.position.set(motorCenterX + 0.49, driveAxisY, 0);

  // Cast IEC 315 B3 mounting feet (508 mm track width, H = 315 mm center height)
  [-0.254, 0.254].forEach((fz) => {
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.045, 0.11), mats.anthracite);
    foot.position.set(motorCenterX, driveAxisY - 0.292, fz);
    [-0.21, 0.21].forEach((fx) => {
      const mb = createHexBolt(0.014, 0.032, mats.machinedSteel);
      mb.position.set(motorCenterX + fx, driveAxisY - 0.262, fz);
      driveMotorGroup.add(mb);
    });
    driveMotorGroup.add(foot);
  });

  // Top-mounted cast PTC Terminal Box + brass cable glands + lifting eyebolt (IEC 315)
  const termBox = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.18, 0.2), mats.motorBlue);
  termBox.position.set(motorCenterX + 0.06, driveAxisY + 0.35, 0.04);
  const gland = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.06, 8), mats.brass);
  gland.rotation.x = Math.PI / 2;
  gland.position.set(motorCenterX + 0.06, driveAxisY + 0.33, 0.15);
  const eyebolt = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.01, 6, 12), mats.machinedSteel);
  eyebolt.position.set(motorCenterX - 0.16, driveAxisY + 0.325, 0);

  const dirArrow = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.09), mats.rotationArrow);
  dirArrow.position.set(motorCenterX - 0.1, driveAxisY - 0.04, 0.298);

  driveMotorGroup.add(
    fanCowl,
    fanGrille,
    frontBell,
    motorOutputShaft,
    termBox,
    gland,
    eyebolt,
    dirArrow
  );
  tagPart(driveMotorGroup, 'drive_motor');
  optimizeStaticGroup(driveMotorGroup, true);

  // =========================================================================
  // 2. VOITH TVVS HYDRODYNAMIC TURBO COUPLING + SENSOR + GUARD (Fig. 27-28)
  // =========================================================================
  const couplingX = -1.52;
  couplingSpinGroup.position.set(couplingX, driveAxisY, 0);

  const torusCenter = new THREE.Mesh(
    new THREE.CylinderGeometry(0.152, 0.152, 0.075, 22),
    mats.castAluminum
  );
  torusCenter.rotation.z = Math.PI / 2;
  const torusLeft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.148, 0.09, 0.042, 22),
    mats.castAluminum
  );
  torusLeft.rotation.z = Math.PI / 2;
  torusLeft.position.x = -0.058;
  const torusRight = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.148, 0.042, 22),
    mats.castAluminum
  );
  torusRight.rotation.z = Math.PI / 2;
  torusRight.position.x = 0.058;

  // Stepped Voith TVVS annular delay chamber
  const delayChamber = new THREE.Mesh(
    new THREE.CylinderGeometry(0.096, 0.096, 0.065, 18),
    mats.motorBlue
  );
  delayChamber.rotation.z = Math.PI / 2;
  delayChamber.position.x = -0.1;

  const outputHub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.078, 0.078, 0.05, 16),
    mats.anthracite
  );
  outputHub.rotation.z = Math.PI / 2;
  outputHub.position.x = 0.095;

  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.014, 0.008), mats.castAluminum);
    rib.position.set(0, Math.cos(a) * 0.154, Math.sin(a) * 0.154);
    rib.rotation.x = -a;
    couplingSpinGroup.add(rib);

    const bolt = createHexBolt(0.006, 0.022, mats.machinedSteel);
    bolt.rotation.z = Math.PI / 2;
    bolt.position.set(0, Math.cos(a) * 0.136, Math.sin(a) * 0.136);
    couplingSpinGroup.add(bolt);
  }

  [0, Math.PI].forEach((pa) => {
    const fusePlug = createHexBolt(0.01, 0.02, mats.safetyRed);
    fusePlug.position.set(0.02, Math.cos(pa) * 0.158, Math.sin(pa) * 0.158);
    fusePlug.rotation.x = -pa;
    couplingSpinGroup.add(fusePlug);
  });
  const triggerCam = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.018, 0.016), mats.machinedSteel);
  triggerCam.position.set(-0.03, 0, 0.162);

  couplingSpinGroup.add(torusCenter, torusLeft, torusRight, delayChamber, outputHub, triggerCam);
  tagPart(couplingSpinGroup, 'fluid_coupling');
  optimizeStaticGroup(couplingSpinGroup, false);

  // Inductive Rotation/Temperature Sensor on L-bracket (Fig. 28 #3)
  const sensorGroup = new THREE.Group();
  const sensorBracket = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.025, 0.1), mats.anthracite);
  sensorBracket.position.set(couplingX - 0.03, driveAxisY - 0.05, 0.21);
  const sensorProbe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.013, 0.013, 0.075, 10),
    mats.brass
  );
  sensorProbe.rotation.x = Math.PI / 2;
  sensorProbe.position.set(couplingX - 0.03, driveAxisY, 0.205);
  const sensorLed = new THREE.Mesh(new THREE.SphereGeometry(0.01, 8, 8), mats.safetyGreen);
  sensorLed.position.set(couplingX - 0.03, driveAxisY + 0.016, 0.238);
  const voithTag = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.042), mats.voithLabel);
  voithTag.position.set(couplingX - 0.03, driveAxisY - 0.095, 0.215);
  sensorGroup.add(sensorBracket, sensorProbe, sensorLed, voithTag);
  tagPart(sensorGroup, 'fluid_coupling');
  optimizeStaticGroup(sensorGroup, false);

  // Sleek Bellhousing Guard with perforated inspection drum (Fig. 27 #2)
  const guardDrum = new THREE.Mesh(
    new THREE.CylinderGeometry(0.188, 0.188, 0.21, 22, 1, true),
    mats.perforatedGuard
  );
  guardDrum.rotation.z = Math.PI / 2;
  guardDrum.position.set(couplingX, driveAxisY, 0);
  const guardFlangeL = new THREE.Mesh(
    new THREE.TorusGeometry(0.188, 0.011, 6, 22),
    mats.bodyMain
  );
  guardFlangeL.rotation.y = Math.PI / 2;
  guardFlangeL.position.set(couplingX - 0.105, driveAxisY, 0);
  const guardFlangeR = guardFlangeL.clone();
  guardFlangeR.position.x = couplingX + 0.105;
  couplingGuardGroup.add(guardDrum, guardFlangeL, guardFlangeR);
  tagPart(couplingGuardGroup, 'fluid_coupling');
  optimizeStaticGroup(couplingGuardGroup, false);

  fluidCouplingGroup.add(couplingSpinGroup, sensorGroup, couplingGuardGroup);

  // =========================================================================
  // 3. CARDAN SHAFT & FOLDED SHEET-METAL PROTECTIVE BOX (Fig. 24, Fig. 26 #10)
  // =========================================================================
  // Spans x = -1.40 to -0.32 (1.08 m driveline under pan)
  const cardanCenterX = -0.86;
  cardanSpinGroup.position.set(cardanCenterX, driveAxisY, 0);
  const shaftTube = new THREE.Mesh(
    new THREE.CylinderGeometry(0.042, 0.042, 0.86, 14),
    mats.machinedSteel
  );
  shaftTube.rotation.z = Math.PI / 2;
  const gaiter = new THREE.Mesh(
    new THREE.CylinderGeometry(0.054, 0.054, 0.11, 14),
    mats.rubberBlack
  );
  gaiter.rotation.z = Math.PI / 2;

  [-0.47, 0.47].forEach((ux) => {
    const yoke = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.115, 0.095), mats.anthracite);
    yoke.position.x = ux;
    const crossVert = new THREE.Mesh(
      new THREE.CylinderGeometry(0.015, 0.015, 0.095, 8),
      mats.machinedSteel
    );
    crossVert.position.x = ux;
    const greaseNipple = new THREE.Mesh(
      new THREE.CylinderGeometry(0.005, 0.007, 0.022, 6),
      mats.brass
    );
    greaseNipple.rotation.x = Math.PI / 2;
    greaseNipple.position.set(ux, 0, 0.048);
    cardanSpinGroup.add(yoke, crossVert, greaseNipple);
  });

  const flangeLeft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.092, 0.092, 0.024, 14),
    mats.machinedSteel
  );
  flangeLeft.rotation.z = Math.PI / 2;
  flangeLeft.position.x = -0.52;
  const flangeRight = flangeLeft.clone();
  flangeRight.position.x = 0.52;
  cardanSpinGroup.add(shaftTube, gaiter, flangeLeft, flangeRight);
  tagPart(cardanSpinGroup, 'cardan_shaft');
  optimizeStaticGroup(cardanSpinGroup, false);

  // Body-colored folded sheet-metal tunnel guard (exact Fig. 24 & Fig. 26 #10 — NOT bright yellow block!)
  const cardanStaticBox = new THREE.Group();
  const boxTop = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.014, 0.23), mats.bodyMain);
  boxTop.position.set(cardanCenterX, driveAxisY + 0.115, 0);
  const boxSideF = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.23, 0.014), mats.bodyMain);
  boxSideF.position.set(cardanCenterX, driveAxisY, 0.115);
  const boxSideB = boxSideF.clone();
  boxSideB.position.z = -0.115;
  cardanStaticBox.add(boxTop, boxSideF, boxSideB);
  tagPart(cardanStaticBox, 'cardan_shaft');
  optimizeStaticGroup(cardanStaticBox, false);

  cardanGuardPivot.position.set(cardanCenterX, driveAxisY - 0.115, -0.11);
  const boxBottom = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.014, 0.22), mats.tekaGrey);
  boxBottom.position.set(0, 0, 0.11);
  boxBottom.userData.dynamicMesh = true;
  cardanGuardPivot.add(boxBottom);
  tagPart(cardanGuardPivot, 'cardan_shaft');

  cardanShaftGroup.add(cardanSpinGroup, cardanStaticBox, cardanGuardPivot);

  // =========================================================================
  // 4. REALISTIC CAST-IRON BEVEL-PLANETARY TRANSMISSION (Fig. 26 #11, Fig. 60-61)
  // =========================================================================
  // Top mounting flange bolted to underside of pan core (y = 0.835..0.86)
  const topMountFlange = new THREE.Mesh(
    new THREE.CylinderGeometry(0.47, 0.47, 0.026, 28),
    mats.hardCastIron
  );
  topMountFlange.position.set(0, 0.847, 0);

  // Upper planetary ring-gear drum (y = 0.69..0.835)
  const upperDrum = new THREE.Mesh(
    new THREE.CylinderGeometry(0.41, 0.425, 0.145, 28),
    mats.hardCastIron
  );
  upperDrum.position.set(0, 0.762, 0);

  // Mid split-line bolted flange (y = 0.675..0.695)
  const midFlange = new THREE.Mesh(
    new THREE.CylinderGeometry(0.445, 0.445, 0.022, 28),
    mats.anthracite
  );
  midFlange.position.set(0, 0.684, 0);

  // Heavy cast-iron bevel-stage center housing around horizontal input pinion (y = 0.51..0.68)
  const bevelBlock = new THREE.Mesh(
    new THREE.BoxGeometry(0.54, 0.18, 0.52),
    mats.hardCastIron
  );
  bevelBlock.position.set(0, 0.595, 0);
  const bevelCoreDrum = new THREE.Mesh(
    new THREE.CylinderGeometry(0.35, 0.32, 0.19, 24),
    mats.hardCastIron
  );
  bevelCoreDrum.position.set(0, 0.59, 0);

  // Side inspection / bearing end covers on +X, +Z, -Z faces of bevel housing
  const rearEndCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.145, 0.145, 0.03, 18),
    mats.anthracite
  );
  rearEndCap.rotation.z = Math.PI / 2;
  rearEndCap.position.set(0.28, driveAxisY - 0.02, 0);

  [1, -1].forEach((sz) => {
    const sideCover = new THREE.Mesh(
      new THREE.CylinderGeometry(0.155, 0.155, 0.026, 18),
      mats.anthracite
    );
    sideCover.rotation.x = Math.PI / 2;
    sideCover.position.set(0, 0.595, sz * 0.265);
    transmissionGroup.add(sideCover);
  });

  // Lower tapered oil sump + external cooling fins (y = 0.41..0.51)
  const lowerCase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.31, 0.255, 0.11, 24),
    mats.hardCastIron
  );
  lowerCase.position.set(0, 0.46, 0);

  // 12 radial cast stiffening ribs on upper planetary & lower sump
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const upperRib = new THREE.Mesh(
      new THREE.BoxGeometry(0.024, 0.135, 0.048),
      mats.hardCastIron
    );
    upperRib.position.set(Math.cos(a) * 0.425, 0.76, Math.sin(a) * 0.425);
    upperRib.rotation.y = -a;
    const lowerRib = new THREE.Mesh(
      new THREE.BoxGeometry(0.022, 0.1, 0.042),
      mats.hardCastIron
    );
    lowerRib.position.set(Math.cos(a) * 0.285, 0.46, Math.sin(a) * 0.285);
    lowerRib.rotation.y = -a;
    transmissionGroup.add(upperRib, lowerRib);
  }

  // Heavy circular bottom sump inspection cover + 16-bolt ring + brass magnetic drain plug
  const bottomCover = new THREE.Mesh(
    new THREE.CylinderGeometry(0.245, 0.245, 0.022, 24),
    mats.anthracite
  );
  bottomCover.position.set(0, 0.398, 0);
  const drainPlug = createHexBolt(0.022, 0.028, mats.brass);
  drainPlug.position.set(0, 0.382, 0);

  // Flanged input pinion bearing snout + 8-bolt retainer collar
  const inputSnout = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.135, 0.17, 18),
    mats.hardCastIron
  );
  inputSnout.rotation.z = Math.PI / 2;
  inputSnout.position.set(-0.24, driveAxisY, 0);
  const snoutFlange = new THREE.Mesh(
    new THREE.CylinderGeometry(0.155, 0.155, 0.024, 18),
    mats.anthracite
  );
  snoutFlange.rotation.z = Math.PI / 2;
  snoutFlange.position.set(-0.27, driveAxisY, 0);

  // Exposed multi-blade cooling fan on input shaft + protective slotted shroud ring (Fig. 61 #10)
  transmissionFanGroup.position.set(-0.33, driveAxisY, 0);
  for (let i = 0; i < 8; i++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.22, 0.038), mats.machinedSteel);
    blade.rotation.x = (i / 8) * Math.PI * 2;
    blade.userData.dynamicMesh = true;
    transmissionFanGroup.add(blade);
  }
  const fanShroudRing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.145, 0.145, 0.065, 20, 1, true),
    mats.perforatedGuard
  );
  fanShroudRing.rotation.z = Math.PI / 2;
  fanShroudRing.position.set(-0.33, driveAxisY, 0);

  // Brass oil-level sight glass on +Z side cover
  const sightBezel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.032, 0.018, 14),
    mats.brass
  );
  sightBezel.rotation.x = Math.PI / 2;
  sightBezel.position.set(0.09, 0.56, 0.278);
  const sightLens = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.022, 0.02, 12),
    mats.sightGlass
  );
  sightLens.rotation.x = Math.PI / 2;
  sightLens.position.set(0.09, 0.56, 0.28);

  // Brass Venting Nozzle (Fig. 40)
  const ventNozzle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.016, 0.016, 0.075, 10),
    mats.brass
  );
  ventNozzle.rotation.x = Math.PI / 2;
  ventNozzle.position.set(0.18, 0.72, -0.28);

  // Oil Filling Pipe + Sealing Cap + Dipstick routing cleanly under -Z box-frame lip (Fig. 60 #5-7!)
  const fillPipeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.2, 0.46, -0.2),
    new THREE.Vector3(0.32, 0.41, -0.58),
    new THREE.Vector3(0.42, 0.58, -0.72)
  ]);
  const fillPipe = new THREE.Mesh(
    new THREE.TubeGeometry(fillPipeCurve, 10, 0.018, 8, false),
    mats.machinedSteel
  );
  const sealCap = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.032, 10), mats.brass);
  sealCap.position.set(0.42, 0.605, -0.72);
  const dipstickHandle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.018, 0.055, 10),
    mats.safetyYellow
  );
  dipstickHandle.position.set(0.485, 0.595, -0.72);

  transmissionGroup.add(
    topMountFlange,
    upperDrum,
    midFlange,
    bevelBlock,
    bevelCoreDrum,
    rearEndCap,
    lowerCase,
    bottomCover,
    createBoltRing(16, 0.435, 0.832, 0.008, 0.014, mats.machinedSteel),
    createBoltRing(16, 0.415, 0.672, 0.008, 0.014, mats.machinedSteel),
    createBoltRing(16, 0.215, 0.386, 0.007, 0.012, mats.machinedSteel),
    drainPlug,
    inputSnout,
    snoutFlange,
    transmissionFanGroup,
    fanShroudRing,
    sightBezel,
    sightLens,
    ventNozzle,
    fillPipe,
    sealCap,
    dipstickHandle
  );
  tagPart(transmissionGroup, 'transmission');
  optimizeStaticGroup(transmissionGroup, true);

  return {
    driveMotorGroup,
    fluidCouplingGroup,
    couplingSpinGroup,
    couplingGuardGroup,
    cardanShaftGroup,
    cardanSpinGroup,
    cardanGuardPivot,
    transmissionGroup,
    transmissionFanGroup
  };
}
