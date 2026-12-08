import * as THREE from 'three';
import type { MaterialPalette } from '../scene/materials';
import {
  MIXER_CONSTANTS,
  computeGateOutline,
  createHexBolt,
  createHorizontalAnnularSector,
  createHydraulicFitting,
  createSlabFromWorldOutline,
  optimizeStaticGroup,
  pointInPolygon,
  tagPart
} from './geometryHelpers';

export interface DischargeAndHydraulicsResult {
  dischargeSlideGroup: THREE.Group;
  dischargePivotGroup: THREE.Group;
  dischargeProtectorGroup: THREE.Group;
  dischargeProtectorShells: THREE.Mesh[];
  hydraulicsIntegratedGroup: THREE.Group;
  separateHydraulicGroup: THREE.Group;
  limitSwitchLeds: {
    closed: THREE.Mesh;
    partial: THREE.Mesh;
    open: THREE.Mesh;
  };
}

export function buildDischargeAndHydraulics(
  mats: MaterialPalette
): DischargeAndHydraulicsResult {
  const C = MIXER_CONSTANTS;
  const dischargeSlideGroup = new THREE.Group();
  const dischargePivotGroup = new THREE.Group();
  const dischargeProtectorGroup = new THREE.Group();
  const dischargeProtectorShells: THREE.Mesh[] = [];
  const hydraulicsIntegratedGroup = new THREE.Group();
  const separateHydraulicGroup = new THREE.Group();

  // =========================================================================
  // 1. INTERNAL-PIVOT ROTARY DISCHARGE SLIDE & SWIVEL DRIVE (Sec. 4.3.5, Fig. 44-46, 64)
  // =========================================================================
  // Swivel pivot sits in the outer-wall corner of the discharge opening (Fig. 44-46)
  dischargePivotGroup.position.set(C.pivotX, 0, C.pivotZ);

  // Vertical Hydraulic Swivel Drive bolted under pan floor (y = 0.56 .. 0.855m)
  const swivelHousing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.125, 0.125, 0.25, 20),
    mats.hardCastIron
  );
  swivelHousing.position.set(C.pivotX, 0.7, C.pivotZ);
  const swivelFlange = new THREE.Mesh(
    new THREE.CylinderGeometry(0.165, 0.165, 0.024, 20),
    mats.anthracite
  );
  swivelFlange.position.set(C.pivotX, 0.844, C.pivotZ);

  // Crimp ring + 4 M24 clamp bolts + A/F 12 height-adjustment screws (Fig. 46)
  const crimpRing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.15, 0.15, 0.032, 18),
    mats.machinedSteel
  );
  crimpRing.position.set(C.pivotX, 0.565, C.pivotZ);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const capBolt = createHexBolt(0.012, 0.04, mats.machinedSteel);
    capBolt.position.set(C.pivotX + Math.cos(a) * 0.126, 0.54, C.pivotZ + Math.sin(a) * 0.126);
    dischargeSlideGroup.add(capBolt);
  }
  [-0.055, 0, 0.055].forEach((ox) => {
    const adj = createHexBolt(0.009, 0.032, mats.brass);
    adj.position.set(C.pivotX + ox, 0.54, C.pivotZ);
    dischargeSlideGroup.add(adj);
  });

  // Twin brass vent screws + daily copper grease line (Fig. 64 #1, #3)
  [-0.055, 0.055].forEach((vx) => {
    const vent = createHexBolt(0.009, 0.02, mats.brass);
    vent.position.set(C.pivotX + vx, 0.815, C.pivotZ + 0.12);
    vent.rotation.x = Math.PI / 2;
    dischargeSlideGroup.add(vent);
  });
  const swivelGreaseLine = new THREE.Mesh(
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(C.pivotX + 0.12, 0.72, C.pivotZ),
        new THREE.Vector3(C.pivotX + 0.25, 0.68, C.pivotZ + 0.18),
        new THREE.Vector3(C.pivotX + 0.36, 0.65, C.pivotZ + 0.35)
      ]),
      8,
      0.006,
      6,
      false
    ),
    mats.copper
  );
  dischargeSlideGroup.add(swivelHousing, swivelFlange, crimpRing, swivelGreaseLine);

  // ---------------------------------------------------------------------
  // FLUSH DISCHARGE GATE LID (Sec. 7.7.3: "same height as the trough floor liner")
  // Pivot-centred D-segment whose leading edge is the outer wall: closed it fills the floor notch
  // 100% flush at y = 0.912 m; opening swings it straight out through the wall slot into the protector.
  // Built in pivot-local coordinates inside dischargePivotGroup.
  // ---------------------------------------------------------------------
  const gateHolder = new THREE.Group();
  const lidOutline = computeGateOutline(
    C.tankInnerRadius - 0.023,
    C.gateRMin + 0.003,
    C.gateRMax - 0.003,
    C.gatePStart + 0.005
  ).points;
  const sealOutline = computeGateOutline(
    C.tankInnerRadius - 0.021,
    C.gateRMin + 0.001,
    C.gateRMax - 0.001,
    C.gatePStart + 0.002
  ).points;

  // Steel carrier plate y = 0.858 .. 0.884
  const gateCarrier = createSlabFromWorldOutline(lidOutline, 0.026, mats.anthracite, C.pivotX, C.pivotZ);
  gateCarrier.position.y = 0.858;
  // Black rubber perimeter seal y = 0.884 .. 0.888 (Fig. 54)
  const gateSeal = createSlabFromWorldOutline(sealOutline, 0.004, mats.rubberBlack, C.pivotX, C.pivotZ);
  gateSeal.position.y = 0.884;
  // Hard cast-iron wear liner lid y = 0.888 .. 0.912 — exactly flush with the floor liners
  const gateWearLiner = createSlabFromWorldOutline(lidOutline, 0.024, mats.hardCastIron, C.pivotX, C.pivotZ);
  gateWearLiner.position.y = C.floorSteelTop;

  // Countersunk bolt heads flush with the lid surface
  const boltZone = computeGateOutline(1.63, 0.12, C.gateRMax - 0.07, C.gatePStart + 0.08).points;
  for (let ix = -8; ix <= 8; ix++) {
    for (let iz = -8; iz <= 8; iz++) {
      const wx = C.pivotX + ix * 0.13;
      const wz = C.pivotZ + iz * 0.13;
      if (!pointInPolygon(wx, wz, boltZone)) continue;
      const cb = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.01, 0.004, 10), mats.machinedSteel);
      cb.position.set(wx - C.pivotX, C.wearFloorTop - 0.0015, wz - C.pivotZ);
      gateHolder.add(cb);
    }
  }

  // Swivel shaft hub clamped under the lid apex (below the floor plane)
  const gateHub = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.034, 16), mats.machinedSteel);
  gateHub.position.set(0, 0.84, 0);

  // Switch flag rotating on swivel shaft to actuate the 3 limit switches (Fig. 44-45 #7)
  const switchFlag = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.018, 0.03),
    mats.safetyYellow
  );
  switchFlag.position.set(0.11, 0.64, 0.04);

  gateHolder.add(gateCarrier, gateSeal, gateWearLiner, gateHub, switchFlag);
  tagPart(gateHolder, 'discharge_slide');
  optimizeStaticGroup(gateHolder, false); // merge bolts per material, then keep as moving part
  gateHolder.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) o.userData.dynamicMesh = true;
  });
  dischargePivotGroup.add(gateHolder);
  dischargeSlideGroup.add(dischargePivotGroup);
  tagPart(dischargeSlideGroup, 'discharge_slide');
  optimizeStaticGroup(dischargeSlideGroup, false);

  // =========================================================================
  // 2. PIVOT-CENTRED DISCHARGE PROTECTOR & STATIONARY CHUTE (Fig. 26 #7, Fig. 44-45)
  // =========================================================================
  // Curved guard of radius 0.80 m around the swivel pivot, covering only the arc outside the pan wall.
  // The swung lid (max 0.74 m from the pivot) always stays fully enclosed.
  const protRadius = C.protectorRadius;
  const protBottomY = 0.62;
  const protTopY = 0.932;
  const protHeight = protTopY - protBottomY;
  const protMidY = (protTopY + protBottomY) * 0.5;
  const rAt = (p: number) =>
    Math.hypot(C.pivotX + protRadius * Math.cos(p), C.pivotZ + protRadius * Math.sin(p));
  const solveCross = (sign: number) => {
    let p = C.pivotAngle;
    const step = 0.01;
    while (rAt(p) > C.tankOuterRadius) p += sign * step;
    let outside = p - sign * step;
    let inside = p;
    for (let i = 0; i < 30; i++) {
      const mid = (outside + inside) * 0.5;
      if (rAt(mid) > C.tankOuterRadius) outside = mid;
      else inside = mid;
    }
    return (outside + inside) * 0.5;
  };
  const pHi = solveCross(1);
  const pLo = solveCross(-1);

  const protWall = new THREE.Mesh(
    new THREE.CylinderGeometry(
      protRadius,
      protRadius,
      protHeight,
      32,
      1,
      true,
      Math.PI / 2 - pHi,
      pHi - pLo
    ),
    mats.bodyMain.clone()
  );
  (protWall.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
  protWall.position.set(C.pivotX, protMidY, C.pivotZ);
  protWall.userData.dynamicMesh = true;
  dischargeProtectorShells.push(protWall);

  // Flat roof sealing the exterior pocket (y = 0.920 .. 0.932), clear above the 0.912 m lid
  const roofPts: Array<[number, number]> = [];
  for (let i = 0; i <= 32; i++) {
    const p = pLo + (i / 32) * (pHi - pLo);
    roofPts.push([C.pivotX + protRadius * Math.cos(p), C.pivotZ + protRadius * Math.sin(p)]);
  }
  const bHi = Math.atan2(roofPts[32][1], roofPts[32][0]);
  const bLo = Math.atan2(roofPts[0][1], roofPts[0][0]);
  let dB = bLo - bHi;
  while (dB > Math.PI) dB -= Math.PI * 2;
  while (dB < -Math.PI) dB += Math.PI * 2;
  for (let i = 1; i < 16; i++) {
    const b = bHi + (i / 16) * dB;
    roofPts.push([Math.cos(b) * C.tankOuterRadius, Math.sin(b) * C.tankOuterRadius]);
  }
  const protRoof = createSlabFromWorldOutline(roofPts, 0.012, mats.bodyMain.clone());
  protRoof.position.y = 0.92;
  protRoof.userData.dynamicMesh = true;
  dischargeProtectorShells.push(protRoof);

  // Stationary Discharge Chute directly under the floor opening (top 0.85 m < 0.858 m lid underside)
  const chuteP = C.gatePStart + 0.65;
  const chuteCenter = new THREE.Vector3(
    C.pivotX + 0.48 * Math.cos(chuteP),
    0.745,
    C.pivotZ + 0.48 * Math.sin(chuteP)
  );
  const chuteSkirt = new THREE.Mesh(
    new THREE.CylinderGeometry(0.27, 0.24, 0.21, 24, 1, true),
    mats.tekaGrey.clone()
  );
  (chuteSkirt.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
  chuteSkirt.position.copy(chuteCenter);

  const chuteRing = createHorizontalAnnularSector(
    0.23,
    0.31,
    0,
    Math.PI * 2 - 0.0001,
    0.02,
    mats.bodyMain,
    24
  );
  chuteRing.position.set(chuteCenter.x, 0.62, chuteCenter.z);

  // 3 Adjustable Limit Switches around internal swivel drive (Fig. 39, 44-45)
  const makeLed = (colorHex: number) => {
    const m = new THREE.Mesh(
      new THREE.SphereGeometry(0.016, 10, 10),
      new THREE.MeshStandardMaterial({
        color: colorHex,
        emissive: colorHex,
        emissiveIntensity: 0.25
      })
    );
    m.userData.dynamicMesh = true;
    return m;
  };
  const ledClosed = makeLed(0x22c55e);
  const ledPartial = makeLed(0xf59e0b);
  const ledOpen = makeLed(0x38bdf8);

  const switchOffsets: Array<{ ang: number; led: THREE.Mesh }> = [
    { ang: 0.25, led: ledClosed },
    { ang: 0.95, led: ledPartial },
    { ang: 1.65, led: ledOpen }
  ];
  switchOffsets.forEach(({ ang, led }) => {
    const sx = C.pivotX + Math.cos(ang) * 0.21;
    const sz = C.pivotZ + Math.sin(ang) * 0.21;
    const swBody = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.055, 0.036), mats.tekaOrange);
    swBody.position.set(sx, 0.64, sz);
    led.position.set(sx, 0.682, sz);
    dischargeProtectorGroup.add(swBody, led);
  });

  dischargeProtectorGroup.add(protWall, protRoof, chuteSkirt, chuteRing);
  tagPart(dischargeProtectorGroup, 'discharge_protector');
  optimizeStaticGroup(dischargeProtectorGroup, false);

  // =========================================================================
  // 3. NON-OVERLAPPING INTEGRATED PTO HYDRAULICS (Fig. 47, 60-63)
  // =========================================================================
  // Gear pump & oil filter inside central 0.58m box bay; valve block & manual pump mounted on exterior -Z face (z = -0.66m)!
  const gearPump = new THREE.Mesh(
    new THREE.CylinderGeometry(0.064, 0.064, 0.1, 14),
    mats.hardCastIron
  );
  gearPump.rotation.z = Math.PI / 2;
  gearPump.position.set(0.29, 0.6, -0.22);

  const filterHousing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.06, 0.18, 14),
    mats.tekaOrange
  );
  filterHousing.position.set(0.41, 0.58, -0.36);
  const filterCover = createHexBolt(0.056, 0.025, mats.anthracite);
  filterCover.position.set(0.41, 0.48, -0.36);
  const suctionLine = new THREE.Mesh(
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.41, 0.65, -0.36),
        new THREE.Vector3(0.35, 0.65, -0.28),
        new THREE.Vector3(0.29, 0.61, -0.22)
      ]),
      8,
      0.012,
      6,
      false
    ),
    mats.machinedSteel
  );

  // Exterior service plate on -Z box-frame wall (z = -0.60 .. -0.72) holding Directional Valve + Manual Hand Pump
  const servicePlate = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.18, 0.018), mats.anthracite);
  servicePlate.position.set(0.18, 0.58, -0.608);

  const valveBlock = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.1, 0.095), mats.machinedSteel);
  valveBlock.position.set(0.11, 0.58, -0.665);
  [-0.05, 0.05].forEach((cx) => {
    const coil = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.048, 0.048), mats.rubberBlack);
    coil.position.set(0.11 + cx, 0.648, -0.665);
    hydraulicsIntegratedGroup.add(coil);
  });
  const prvCap = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.042, 10), mats.brass);
  prvCap.rotation.x = Math.PI / 2;
  prvCap.position.set(0.11, 0.58, -0.725);

  const manualPump = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, 0.08), mats.tekaGrey);
  manualPump.position.set(0.27, 0.58, -0.665);
  const pumpLever = new THREE.Mesh(
    new THREE.CylinderGeometry(0.009, 0.009, 0.28, 8),
    mats.machinedSteel
  );
  pumpLever.rotation.z = -0.32;
  pumpLever.position.set(0.32, 0.71, -0.68);
  const pumpGrip = new THREE.Mesh(
    new THREE.CylinderGeometry(0.014, 0.014, 0.08, 8),
    mats.safetyRed
  );
  pumpGrip.rotation.z = -0.32;
  pumpGrip.position.set(0.36, 0.81, -0.68); // Top = 0.85m (< 0.86m pan floor — ZERO overlap!)

  const fitA = createHydraulicFitting(0.012, 0.036, mats.brass);
  fitA.rotation.z = -Math.PI / 2;
  fitA.position.set(0.19, 0.54, -0.665);
  const fitB = createHydraulicFitting(0.012, 0.036, mats.brass);
  fitB.rotation.z = Math.PI / 2;
  fitB.position.set(C.pivotX - 0.12, 0.7, C.pivotZ - 0.02);

  // Hoses routed cleanly OUTSIDE the 0.58m box frame (+X = 0.65m) straight to internal swivel drive!
  const hoseA = new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.19, 0.54, -0.665),
      new THREE.Vector3(0.65, 0.54, -0.62),
      new THREE.Vector3(0.65, 0.62, 0.32),
      new THREE.Vector3(C.pivotX - 0.11, 0.7, C.pivotZ - 0.02)
    ]),
    14,
    0.01,
    6,
    false
  );
  const hoseB = new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.22, 0.51, -0.665),
      new THREE.Vector3(0.67, 0.51, -0.6),
      new THREE.Vector3(0.67, 0.59, 0.34),
      new THREE.Vector3(C.pivotX - 0.11, 0.66, C.pivotZ + 0.03)
    ]),
    14,
    0.01,
    6,
    false
  );
  // Supply line from PTO gear pump dipping cleanly under -Z frame lip (y = 0.41m) to valve block
  const supplyHose = new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.29, 0.55, -0.22),
      new THREE.Vector3(0.2, 0.41, -0.58),
      new THREE.Vector3(0.11, 0.53, -0.665)
    ]),
    10,
    0.01,
    6,
    false
  );

  hydraulicsIntegratedGroup.add(
    gearPump,
    filterHousing,
    filterCover,
    suctionLine,
    servicePlate,
    valveBlock,
    prvCap,
    manualPump,
    pumpLever,
    pumpGrip,
    fitA,
    fitB,
    new THREE.Mesh(hoseA, mats.hydraulicHose),
    new THREE.Mesh(hoseB, mats.hydraulicHose),
    new THREE.Mesh(supplyHose, mats.hydraulicHose)
  );
  tagPart(hydraulicsIntegratedGroup, 'hydraulics_integrated');
  optimizeStaticGroup(hydraulicsIntegratedGroup, false);

  // =========================================================================
  // 4. NON-OVERLAPPING FIG. 68 SEPARATE HYDRAULIC UNIT ON FRONT-LEFT BOX WALL (Fig. 26 #12)
  // =========================================================================
  // Bolted cleanly onto z = +0.58 front box-frame wall at x = -0.26 (35cm clear of -X motor & +X swivel drive, top 0.81m < 0.86m pan floor!)
  const sc = new THREE.Vector3(-0.26, 0.44, 0.77);

  const mountBracket = new THREE.Mesh(
    new THREE.BoxGeometry(0.4, 0.022, 0.32),
    mats.structuralBeam
  );
  mountBracket.position.set(sc.x, sc.y - 0.13, sc.z - 0.02);
  const mountBackWeb = new THREE.Mesh(
    new THREE.BoxGeometry(0.4, 0.32, 0.022),
    mats.structuralBeam
  );
  mountBackWeb.position.set(sc.x, sc.y + 0.02, 0.608);

  const reservoir = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.22, 0.26), mats.tekaGrey);
  reservoir.position.copy(sc);
  const topDeck = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.018, 0.28), mats.anthracite);
  topDeck.position.set(sc.x, sc.y + 0.118, sc.z);
  const drainPlugSep = createHexBolt(0.013, 0.02, mats.brass);
  drainPlugSep.position.set(sc.x + 0.11, sc.y - 0.12, sc.z);
  const blindPlug = createHexBolt(0.011, 0.016, mats.machinedSteel);
  blindPlug.rotation.x = Math.PI / 2;
  blindPlug.position.set(sc.x - 0.1, sc.y - 0.04, sc.z + 0.135);
  const sightGauge = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.13, 0.012), mats.oilSightGauge);
  sightGauge.position.set(sc.x + 0.11, sc.y, sc.z + 0.134);

  // #4 Upright Vertical TEFC Pump Motor (top = 0.44 + 0.365 = 0.805m < 0.86m pan floor — ZERO overlap!)
  const vertMotor = new THREE.Mesh(
    new THREE.CylinderGeometry(0.082, 0.082, 0.19, 16),
    mats.motorBlue
  );
  vertMotor.position.set(sc.x - 0.095, sc.y + 0.22, sc.z - 0.01);
  const vertCowl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.086, 0.08, 0.045, 16),
    mats.motorBlue
  );
  vertCowl.position.set(sc.x - 0.095, sc.y + 0.335, sc.z - 0.01);
  const vertTermBox = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.065, 0.06), mats.motorBlue);
  vertTermBox.position.set(sc.x - 0.095, sc.y + 0.23, sc.z + 0.08);

  const sepFilter = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.04, 0.12, 12),
    mats.tekaOrange
  );
  sepFilter.position.set(sc.x + 0.1, sc.y + 0.185, sc.z - 0.06);
  const clogIndicator = new THREE.Mesh(
    new THREE.CylinderGeometry(0.011, 0.011, 0.026, 8),
    mats.safetyGreen
  );
  clogIndicator.position.set(sc.x + 0.1, sc.y + 0.258, sc.z - 0.06);

  const sepValve = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.072, 0.072), mats.machinedSteel);
  sepValve.position.set(sc.x + 0.045, sc.y + 0.165, sc.z + 0.055);
  const sepCoilA = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.038, 0.038), mats.rubberBlack);
  sepCoilA.position.set(sc.x + 0.045, sc.y + 0.22, sc.z + 0.055);
  const sepPrv = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.036, 8), mats.brass);
  sepPrv.position.set(sc.x + 0.11, sc.y + 0.165, sc.z + 0.055);

  const gaugeBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.038, 0.038, 0.018, 16),
    mats.machinedSteel
  );
  gaugeBody.rotation.x = Math.PI / 2;
  gaugeBody.position.set(sc.x + 0.035, sc.y + 0.285, sc.z + 0.095);
  const gaugeFace = new THREE.Mesh(new THREE.CircleGeometry(0.033, 16), mats.pressureGaugeDial);
  gaugeFace.position.set(sc.x + 0.035, sc.y + 0.285, sc.z + 0.106);

  const sepHandPump = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.068, 0.05), mats.anthracite);
  sepHandPump.position.set(sc.x + 0.14, sc.y + 0.16, sc.z + 0.01);
  const sepLever = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0065, 0.0065, 0.16, 6),
    mats.safetyRed
  );
  sepLever.rotation.z = -0.32;
  sepLever.position.set(sc.x + 0.168, sc.y + 0.25, sc.z + 0.01);
  const sepFiller = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.022, 0.036, 10),
    mats.safetyRed
  );
  sepFiller.position.set(sc.x + 0.01, sc.y + 0.145, sc.z - 0.075);

  const sepHose1 = new THREE.Mesh(
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(sc.x + 0.09, sc.y + 0.165, sc.z + 0.05),
        new THREE.Vector3(0.12, 0.62, 0.76),
        new THREE.Vector3(C.pivotX - 0.12, 0.68, C.pivotZ + 0.04)
      ]),
      10,
      0.01,
      6,
      false
    ),
    mats.hydraulicHose
  );

  separateHydraulicGroup.add(
    mountBracket,
    mountBackWeb,
    reservoir,
    topDeck,
    drainPlugSep,
    blindPlug,
    sightGauge,
    vertMotor,
    vertCowl,
    vertTermBox,
    sepFilter,
    clogIndicator,
    sepValve,
    sepCoilA,
    sepPrv,
    gaugeBody,
    gaugeFace,
    sepHandPump,
    sepLever,
    sepFiller,
    sepHose1
  );
  tagPart(separateHydraulicGroup, 'separate_hydraulic_unit');
  optimizeStaticGroup(separateHydraulicGroup, false);

  return {
    dischargeSlideGroup,
    dischargePivotGroup,
    dischargeProtectorGroup,
    dischargeProtectorShells,
    hydraulicsIntegratedGroup,
    separateHydraulicGroup,
    limitSwitchLeds: {
      closed: ledClosed,
      partial: ledPartial,
      open: ledOpen
    }
  };
}
