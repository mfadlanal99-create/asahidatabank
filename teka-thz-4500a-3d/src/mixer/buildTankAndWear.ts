import * as THREE from 'three';
import type { MaterialPalette } from '../scene/materials';
import {
  MIXER_CONSTANTS,
  betaInRange,
  computeGateOutline,
  computeWallSlotBetas,
  createBoltRing,
  createCurvedWallSegment,
  createFloorWithGateNotch,
  createHexBolt,
  createHorizontalAnnularSector,
  createIBeam,
  optimizeStaticGroup,
  pointInPolygon,
  tagPart
} from './geometryHelpers';

export interface TankAndWearResult {
  tankFrameGroup: THREE.Group;
  supportStandGroup: THREE.Group;
  wearFloorGroup: THREE.Group;
  wearWallsGroup: THREE.Group;
}

export function buildTankAndWear(mats: MaterialPalette): TankAndWearResult {
  const C = MIXER_CONSTANTS;
  const tankFrameGroup = new THREE.Group();
  const supportStandGroup = new THREE.Group();
  const wearFloorGroup = new THREE.Group();
  const wearWallsGroup = new THREE.Group();

  // =========================================================================
  // 1. CYLINDRICAL MIXING TANK SHELL WITH LOW DISCHARGE SLOT (Fig. 26 #2, Fig. 44-45)
  // =========================================================================
  // The rotary gate lid swings out through a 58 mm slot at the bottom of the outer wall;
  // the upper wall bridges continuously above it. Shape alpha = -world beta.
  const slot = computeWallSlotBetas();
  const slotTopY = 0.918;
  const alphaSlotStart = -slot.betaMin;
  const alphaSlotEnd = -slot.betaMax + Math.PI * 2;

  const tankHeight = C.tankRimY - C.floorSteelBottom; // 0.64 m
  const outerWallUpper = createCurvedWallSegment(
    C.tankInnerRadius,
    C.tankOuterRadius,
    0,
    Math.PI * 2 - 0.0001,
    C.tankRimY - slotTopY,
    mats.bodyMain,
    64
  );
  outerWallUpper.position.y = slotTopY;
  const outerWallLower = createCurvedWallSegment(
    C.tankInnerRadius,
    C.tankOuterRadius,
    alphaSlotStart,
    alphaSlotEnd,
    slotTopY - C.floorSteelBottom,
    mats.bodyMain,
    64
  );
  outerWallLower.position.y = C.floorSteelBottom;
  tankFrameGroup.add(outerWallUpper, outerWallLower);
  void tankHeight;

  // Flush exterior wear-plate bolt pairs + 4 compact crane lifting lugs
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    [C.floorSteelBottom + 0.16, C.floorSteelBottom + 0.46].forEach((by) => {
      const b = createHexBolt(0.0065, 0.01, mats.machinedSteel);
      b.rotation.z = Math.PI / 2;
      b.rotation.y = a;
      b.position.set(
        Math.cos(a) * (C.tankOuterRadius + 0.003),
        by,
        -Math.sin(a) * (C.tankOuterRadius + 0.003)
      );
      tankFrameGroup.add(b);
    });

    if (i % 4 === 2) {
      const lug = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.085, 0.02), mats.bodyMain);
      lug.position.set(
        Math.cos(a) * (C.tankOuterRadius + 0.032),
        C.tankRimY - 0.055,
        -Math.sin(a) * (C.tankOuterRadius + 0.032)
      );
      lug.rotation.y = a;
      tankFrameGroup.add(lug);
    }
  }

  // Top & Bottom L-angle flange rings (bottomFlange stays >= floorSteelBottom so underside slide clears 100%!)
  const topFlange = createHorizontalAnnularSector(
    C.tankInnerRadius,
    C.tankOuterRadius + 0.046,
    0,
    Math.PI * 2 - 0.0001,
    0.022,
    mats.anthracite,
    64
  );
  topFlange.position.y = C.tankRimY - 0.018;
  tankFrameGroup.add(topFlange);

  const bottomFlange = createHorizontalAnnularSector(
    C.tankOuterRadius - 0.005,
    C.tankOuterRadius + 0.038,
    alphaSlotStart,
    alphaSlotEnd,
    0.022,
    mats.anthracite,
    64
  );
  bottomFlange.position.y = C.floorSteelBottom;
  tankFrameGroup.add(bottomFlange);

  // Stationary inner central core ring (stops at coreTopY = 1.215m, cleanly BELOW rotating rotor case & mixing arms!)
  const coreWall = createCurvedWallSegment(
    C.coreInnerRadius,
    C.coreOuterRadius,
    0,
    Math.PI * 2 - 0.0001,
    C.coreTopY - C.floorSteelBottom,
    mats.tekaGrey,
    40
  );
  coreWall.position.y = C.floorSteelBottom;
  tankFrameGroup.add(coreWall);

  // Flat steel trough floor plate with the discharge-gate D-notch cut into its outer edge
  const mainFloor = createFloorWithGateNotch(
    C.tankOuterRadius,
    C.coreInnerRadius,
    C.floorSteelTop - C.floorSteelBottom,
    mats.anthracite
  );
  mainFloor.position.y = C.floorSteelBottom;
  tankFrameGroup.add(mainFloor);

  // Stencil Teka badge + Nameplate (Fig. 25) + Warning decal
  const brandAngle = -0.62 * Math.PI;
  const brandDecal = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.13), mats.tekaLogo);
  const br = C.tankOuterRadius + 0.005;
  brandDecal.position.set(Math.cos(brandAngle) * br, C.floorSteelBottom + 0.34, -Math.sin(brandAngle) * br);
  brandDecal.rotation.y = brandAngle + Math.PI / 2;
  tankFrameGroup.add(brandDecal);

  const npAngle = 0.72 * Math.PI;
  const nameplate = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.14, 0.008), mats.nameplate);
  const npR = C.tankOuterRadius + 0.005;
  nameplate.position.set(Math.cos(npAngle) * npR, C.floorSteelBottom + 0.32, -Math.sin(npAngle) * npR);
  nameplate.rotation.y = npAngle + Math.PI / 2;
  tankFrameGroup.add(nameplate);

  const warnAngle = -0.45 * Math.PI;
  const warnDecal = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.11), mats.warningCrush);
  warnDecal.position.set(
    Math.cos(warnAngle) * (C.tankOuterRadius + 0.005),
    C.floorSteelBottom + 0.34,
    -Math.sin(warnAngle) * (C.tankOuterRadius + 0.005)
  );
  warnDecal.rotation.y = warnAngle + Math.PI / 2;
  tankFrameGroup.add(warnDecal);

  // =========================================================================
  // 2. OPEN-OVERHANG CENTRAL BOX-GIRDER CRADLE (exact Fig. 26 bottom — zero collision!)
  // =========================================================================
  // Compact 1.16 x 1.16 m central gearbox box frame (fh = 0.58m), leaving outer pan overhang 100% open
  // for the internal discharge swivel drive (r=0.88), motor (-X), and separate hydraulic unit (+Z)!
  const frameH = C.boxFrameTop - C.boxFrameBottom; // 0.42 m
  const frameMidY = (C.boxFrameTop + C.boxFrameBottom) / 2;
  const fh = 0.58;
  const wallT = 0.036;

  const frontWall = new THREE.Mesh(new THREE.BoxGeometry(fh * 2, frameH, wallT), mats.bodyMain);
  frontWall.position.set(0, frameMidY, fh);
  const backWall = frontWall.clone();
  backWall.position.set(0, frameMidY, -fh);
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(wallT, frameH, fh * 2), mats.bodyMain);
  rightWall.position.set(fh, frameMidY, 0);

  // Left wall (-X) has central portal opening (z in [-0.17, +0.17]) for Cardan shaft
  const leftTop = new THREE.Mesh(new THREE.BoxGeometry(wallT, 0.09, fh * 2), mats.bodyMain);
  leftTop.position.set(-fh, C.boxFrameTop - 0.045, 0);
  const leftFlankA = new THREE.Mesh(new THREE.BoxGeometry(wallT, frameH - 0.09, 0.41), mats.bodyMain);
  leftFlankA.position.set(-fh, C.boxFrameBottom + (frameH - 0.09) / 2, 0.375);
  const leftFlankB = leftFlankA.clone();
  leftFlankB.position.z = -0.375;

  // Bottom deck around central circular gearbox opening (R_hole = 0.40m)
  const bottomBoxDeck = createHorizontalAnnularSector(
    0.4,
    0.58,
    0,
    Math.PI * 2 - 0.0001,
    0.02,
    mats.tekaGrey,
    32
  );
  bottomBoxDeck.position.y = C.boxFrameBottom;

  tankFrameGroup.add(
    frontWall,
    backWall,
    rightWall,
    leftTop,
    leftFlankA,
    leftFlankB,
    bottomBoxDeck,
    createBoltRing(12, 0.45, C.boxFrameBottom - 0.005, 0.008, 0.014, mats.machinedSteel)
  );

  // 4 thin vertical diagonal gusset ribs under pan floor at safe non-colliding azimuths
  [0.65 * Math.PI, -0.75 * Math.PI, 0.18 * Math.PI].forEach((ga) => {
    const gusset = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.16, 0.024), mats.bodyMain);
    gusset.position.set(Math.cos(ga) * 1.18, C.floorSteelBottom - 0.08, -Math.sin(ga) * 1.18);
    gusset.rotation.y = ga;
    tankFrameGroup.add(gusset);
  });

  // Cantilevered IEC 315 motor mounting saddle welded from -X box wall (-0.58) out to -2.52
  [-0.254, 0.254].forEach((mz) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.06, 0.095), mats.anthracite);
    rail.position.set(-1.55, 0.295, mz);
    const hanger = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.14, 0.032), mats.bodyMain);
    hanger.position.set(-1.16, 0.39, mz);
    tankFrameGroup.add(rail, hanger);
  });
  const motorEndWeb = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.14, 0.6), mats.bodyMain);
  motorEndWeb.position.set(-2.53, 0.33, 0);
  tankFrameGroup.add(motorEndWeb);

  // 4 Corner Mounting Pads under central box frame
  [
    [-fh, -fh],
    [fh, -fh],
    [-fh, fh],
    [fh, fh]
  ].forEach(([px, pz]) => {
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.024, 0.16), mats.anthracite);
    pad.position.set(px, C.boxFrameBottom - 0.012, pz);
    tankFrameGroup.add(pad);
  });

  // =========================================================================
  // 3. OPTIONAL PLANT STEEL SUBFRAME GIRDERS (Off by default)
  // =========================================================================
  [-fh, fh].forEach((zPos) => {
    const girder = createIBeam(3.1, 0.22, 0.16, 0.018, mats.structuralBeam);
    girder.position.set(0, C.boxFrameBottom - 0.13, zPos);
    supportStandGroup.add(girder);
  });
  supportStandGroup.visible = false;

  tagPart(tankFrameGroup, 'tank_frame');
  optimizeStaticGroup(tankFrameGroup, true);
  tagPart(supportStandGroup, 'tank_frame', true);
  optimizeStaticGroup(supportStandGroup, true);

  // =========================================================================
  // 4. FLOOR WEAR LINER (Fig. 52, Fig. 53 #3-4) — notched exactly for the flush discharge gate lid
  // =========================================================================
  const linerThick = C.wearFloorTop - C.floorSteelTop;
  const linerOuterR = C.tankInnerRadius - 0.02; // 1.69 m
  const wearFloor = createFloorWithGateNotch(
    linerOuterR,
    C.coreOuterRadius + 0.02,
    linerThick,
    mats.wornFloorIron
  );
  wearFloor.position.y = C.floorSteelTop;
  wearFloorGroup.add(wearFloor);

  // Segment joints + countersunk bolts, skipped wherever they would fall inside the gate notch
  const notchKeepOut = computeGateOutline(1.76, C.gateRMin - 0.02, C.gateRMax + 0.03, C.gatePStart - 0.05).points;
  const inNotch = (x: number, z: number) => pointInPolygon(x, z, notchKeepOut);
  const jointMat = mats.anthracite;
  const floorSegCount = 16;
  const rIn = C.coreOuterRadius + 0.02;
  const rMidJoint = 1.183;
  for (let i = 0; i < floorSegCount; i++) {
    const a = (i / floorSegCount) * Math.PI * 2;
    const pieces = 12;
    for (let k = 0; k < pieces; k++) {
      const r0 = rIn + (k / pieces) * (linerOuterR - rIn);
      const r1 = rIn + ((k + 1) / pieces) * (linerOuterR - rIn);
      const rm = (r0 + r1) * 0.5;
      const x = Math.cos(a) * rm;
      const z = Math.sin(a) * rm;
      if (inNotch(x, z)) continue;
      const joint = new THREE.Mesh(new THREE.BoxGeometry(r1 - r0, 0.0015, 0.007), jointMat);
      joint.position.set(x, C.wearFloorTop + 0.0004, z);
      joint.rotation.y = -a;
      joint.userData.noShadow = true;
      wearFloorGroup.add(joint);
    }

    const aMid = a + Math.PI / floorSegCount;
    [(rIn + rMidJoint) * 0.5, (rMidJoint + linerOuterR) * 0.5].forEach((rb) => {
      const x = Math.cos(aMid) * rb;
      const z = Math.sin(aMid) * rb;
      if (inNotch(x, z)) return;
      const bolt = new THREE.Mesh(
        new THREE.CylinderGeometry(0.013, 0.01, 0.004, 10),
        mats.machinedSteel
      );
      bolt.position.set(x, C.wearFloorTop + 0.001, z);
      bolt.userData.noShadow = true;
      wearFloorGroup.add(bolt);
    });
  }
  const ringPieces = 96;
  for (let k = 0; k < ringPieces; k++) {
    const a = ((k + 0.5) / ringPieces) * Math.PI * 2;
    const x = Math.cos(a) * rMidJoint;
    const z = Math.sin(a) * rMidJoint;
    if (inNotch(x, z)) continue;
    const joint = new THREE.Mesh(
      new THREE.BoxGeometry(0.007, 0.0015, (Math.PI * 2 * rMidJoint) / ringPieces),
      jointMat
    );
    joint.position.set(x, C.wearFloorTop + 0.0004, z);
    joint.rotation.y = -a;
    joint.userData.noShadow = true;
    wearFloorGroup.add(joint);
  }
  tagPart(wearFloorGroup, 'wear_floor');
  optimizeStaticGroup(wearFloorGroup, false);

  // =========================================================================
  // 5. OUTER & INNER WALL WEAR LINERS (Fig. 53 #1-2)
  // =========================================================================
  const outerWallSegs = 16;
  const wallH = C.tankRimY - 0.04 - C.wearFloorTop;
  for (let i = 0; i < outerWallSegs; i++) {
    const a0 = (i / outerWallSegs) * Math.PI * 2 + 0.006;
    const a1 = ((i + 1) / outerWallSegs) * Math.PI * 2 - 0.006;
    const plate = createCurvedWallSegment(
      C.tankInnerRadius - 0.018,
      C.tankInnerRadius - 0.002,
      a0,
      a1,
      wallH,
      mats.hardCastIron,
      10
    );
    plate.position.y = C.wearFloorTop;
    // Liner plates above the discharge slot start at the slot top so the lid passes underneath
    let overSlot = false;
    for (let t = 0; t <= 8; t++) {
      if (betaInRange(-(a0 + (t / 8) * (a1 - a0)), slot.betaMin, slot.betaMax)) overSlot = true;
    }
    if (overSlot) {
      plate.scale.y = (wallH - (slotTopY - C.wearFloorTop)) / wallH;
      plate.position.y = slotTopY;
    }
    wearWallsGroup.add(plate);
  }

  const innerWallSegs = 8;
  const innerWallH = C.coreTopY - 0.005 - C.wearFloorTop; // Tops at 1.21m, cleanly below rotating rotor case!
  for (let i = 0; i < innerWallSegs; i++) {
    const a0 = (i / innerWallSegs) * Math.PI * 2 + 0.008;
    const a1 = ((i + 1) / innerWallSegs) * Math.PI * 2 - 0.008;
    const plate = createCurvedWallSegment(
      C.coreOuterRadius + 0.002,
      C.coreOuterRadius + 0.016,
      a0,
      a1,
      innerWallH,
      mats.hardCastIron,
      10
    );
    plate.position.y = C.wearFloorTop;
    wearWallsGroup.add(plate);
  }
  tagPart(wearWallsGroup, 'wear_walls');
  optimizeStaticGroup(wearWallsGroup, false);

  return { tankFrameGroup, supportStandGroup, wearFloorGroup, wearWallsGroup };
}
