import * as THREE from 'three';
import type { MaterialPalette } from '../scene/materials';
import {
  MIXER_CONSTANTS,
  createBoltRing,
  createCurvedWallSegment,
  createHelicalSpring,
  createHexBolt,
  createHorizontalAnnularSector,
  optimizeStaticGroup,
  tagPart
} from './geometryHelpers';

export interface RotorAndToolsResult {
  rotorSpinGroup: THREE.Group;
  rotorHubGroup: THREE.Group;
  rotorCoverMesh: THREE.Group;
  mixingArmsGroup: THREE.Group;
  mixingPaddlesGroup: THREE.Group;
  wallScrapersGroup: THREE.Group;
  concreteBatchGroup: THREE.Group;
}

function createConcavePaddleAssembly(mats: MaterialPalette): THREE.Group {
  const grp = new THREE.Group();
  const arcRadius = 0.21;
  const arcAngle = 0.88;
  const bladeH = 0.14;
  const bladeT = 0.02;

  const bladeShape = new THREE.Shape();
  const segs = 9;
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const a = -arcAngle / 2 + t * arcAngle;
    const x = Math.sin(a) * arcRadius;
    const y = (1 - Math.cos(a)) * arcRadius;
    if (i === 0) bladeShape.moveTo(x, y);
    else bladeShape.lineTo(x, y);
  }
  for (let i = segs; i >= 0; i--) {
    const t = i / segs;
    const a = -arcAngle / 2 + t * arcAngle;
    const x = Math.sin(a) * (arcRadius + bladeT);
    const y = (1 - Math.cos(a)) * (arcRadius + bladeT) + bladeT * 0.55;
    bladeShape.lineTo(x, y);
  }
  bladeShape.closePath();

  const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
    depth: bladeH,
    bevelEnabled: true,
    bevelThickness: 0.003,
    bevelSize: 0.003,
    bevelSegments: 2
  });
  bladeGeo.rotateX(-Math.PI / 2);
  // Orient concave scoop toward +Z (direction of rotor rotation) and convex back toward -Z
  bladeGeo.rotateY(Math.PI);
  const blade = new THREE.Mesh(bladeGeo, mats.hardCastIron);
  blade.position.y = 0.002;
  grp.add(blade);

  const paperPad = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.095, 0.007), mats.tanPaper);
  paperPad.position.set(0, 0.075, -0.004);
  const backBracket = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.11, 0.02), mats.anthracite);
  backBracket.position.set(0, 0.09, -0.016);
  grp.add(paperPad, backBracket);

  [-0.032, 0.032].forEach((bx) => {
    const tb = createHexBolt(0.009, 0.038, mats.machinedSteel);
    tb.rotation.x = Math.PI / 2;
    tb.position.set(bx, 0.075, -0.018);
    grp.add(tb);
  });

  return grp;
}

export function buildRotorAndTools(mats: MaterialPalette): RotorAndToolsResult {
  const C = MIXER_CONSTANTS;
  const rotorSpinGroup = new THREE.Group();
  rotorSpinGroup.position.set(0, C.wearFloorTop, 0); // local y = 0 -> world y = 0.912m

  // Stationary inner wall tops out at C.coreTopY = 1.215m -> local y = 0.303m.
  // Position rotating Rotor Case ABOVE local y = 0.318m so zero rotating parts ever intersect stationary coreWall!
  const rotorBaseY = C.coreTopY - C.wearFloorTop + 0.015; // 0.318 m
  const armAxisY = rotorBaseY + 0.115; // 0.433 m (world y = 1.345m, 13cm above stationary inner wall!)

  const rotorHubGroup = new THREE.Group();
  const rotorCoverMesh = new THREE.Group();
  const mixingArmsGroup = new THREE.Group();
  const mixingPaddlesGroup = new THREE.Group();
  const wallScrapersGroup = new THREE.Group();
  const concreteBatchGroup = new THREE.Group();

  // =========================================================================
  // 1. ROTATING CENTRAL ROTOR TURRET ABOVE INNER CORE WALL (Fig. 26 #5, Fig. 42, 48)
  // =========================================================================
  const drumH = 0.22;
  const hubOuterWall = new THREE.Mesh(
    new THREE.CylinderGeometry(0.62, 0.635, drumH, 28, 1, true),
    mats.tekaGrey.clone()
  );
  (hubOuterWall.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
  hubOuterWall.position.y = rotorBaseY + drumH / 2;

  const hubFloorPlate = new THREE.Mesh(
    new THREE.CylinderGeometry(0.635, 0.635, 0.026, 28),
    mats.anthracite
  );
  hubFloorPlate.position.y = rotorBaseY + 0.013;

  // Vertical drive column descending inside coreInnerRadius (0.635m) to transmission shaft
  const hubDriveColumn = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.26, rotorBaseY + drumH, 22),
    mats.hardCastIron
  );
  hubDriveColumn.position.y = (rotorBaseY + drumH) * 0.5;

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const web = new THREE.Mesh(new THREE.BoxGeometry(0.36, drumH - 0.03, 0.018), mats.tekaGrey);
    web.position.set(Math.cos(a) * 0.43, rotorBaseY + drumH * 0.5, Math.sin(a) * 0.43);
    web.rotation.y = -a;
    rotorHubGroup.add(web);
  }

  const rotorTopY = rotorBaseY + drumH; // 0.538 m
  rotorHubGroup.add(
    hubOuterWall,
    hubFloorPlate,
    hubDriveColumn,
    createBoltRing(12, 0.21, rotorTopY + 0.01, 0.009, 0.016, mats.machinedSteel)
  );

  // Central Lubrication Progressive Unit inside rotor center (Fig. 70)
  const lubeBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.085, 0.085, 0.045, 14),
    mats.anthracite
  );
  lubeBase.position.set(0, rotorTopY + 0.022, 0);
  const lubeRes = new THREE.Mesh(
    new THREE.CylinderGeometry(0.072, 0.072, 0.11, 14),
    mats.sightGlass
  );
  lubeRes.position.set(0, rotorTopY + 0.095, 0);
  const followerPlate = new THREE.Mesh(
    new THREE.CylinderGeometry(0.066, 0.066, 0.016, 12),
    mats.safetyRed
  );
  followerPlate.position.set(0, rotorTopY + 0.08, 0);
  rotorHubGroup.add(lubeBase, lubeRes, followerPlate);

  // Sleek Low-Profile Conical Rotor Dust Cover (world top = 0.912 + 0.68 = 1.592m, well below 1.92m hood!)
  const coverCone = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.655, 0.13, 28),
    mats.bodyMain
  );
  coverCone.position.y = rotorTopY + 0.07;
  const coverSeal = new THREE.Mesh(
    new THREE.TorusGeometry(0.65, 0.011, 6, 28),
    mats.rubberBlack
  );
  coverSeal.rotation.x = Math.PI / 2;
  coverSeal.position.y = rotorTopY + 0.006;
  const coverCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.28, 0.02, 24),
    mats.tekaGrey
  );
  coverCap.position.y = rotorTopY + 0.14;
  rotorCoverMesh.add(coverCone, coverSeal, coverCap);
  rotorCoverMesh.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) o.userData.dynamicMesh = true;
  });
  rotorHubGroup.add(rotorCoverMesh);

  // =========================================================================
  // 2. 7 STAGGERED TURBINE ARMS + 210MM SPRINGS + PADDLES (Strictly inside [0.70m, 1.62m]!)
  // =========================================================================
  const armConfigs = [
    { angle: 0.0, radius: 0.84, paddleTilt: 0.36 },
    { angle: (1 * Math.PI * 2) / 8, radius: 0.97, paddleTilt: -0.34 },
    { angle: (2 * Math.PI * 2) / 8, radius: 1.1, paddleTilt: 0.35 },
    { angle: (3 * Math.PI * 2) / 8, radius: 1.22, paddleTilt: -0.36 },
    { angle: (4 * Math.PI * 2) / 8, radius: 1.34, paddleTilt: 0.34 },
    { angle: (5 * Math.PI * 2) / 8, radius: 1.48, paddleTilt: -0.3 },
    { angle: (6 * Math.PI * 2) / 8, radius: 1.16, paddleTilt: 0.36 }
  ];

  armConfigs.forEach((cfg) => {
    const a = cfg.angle;

    const socketHolder = new THREE.Group();
    socketHolder.rotation.y = -a;

    const bearingBoss = new THREE.Mesh(
      new THREE.CylinderGeometry(0.056, 0.056, 0.11, 14),
      mats.anthracite
    );
    bearingBoss.rotation.z = Math.PI / 2;
    bearingBoss.position.set(0.62, armAxisY, 0);

    const bronzeBushing = new THREE.Mesh(
      new THREE.CylinderGeometry(0.044, 0.044, 0.13, 14),
      mats.brass
    );
    bronzeBushing.rotation.z = Math.PI / 2;
    bronzeBushing.position.set(0.62, armAxisY, 0);

    const spring = createHelicalSpring(0.038, 0.009, 0.21, 6, mats.machinedSteel);
    spring.rotation.z = Math.PI / 2;
    spring.position.set(0.41, armAxisY + 0.015, 0.05);

    const adjRing = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.045, 0.024, 12),
      mats.anthracite
    );
    adjRing.rotation.z = Math.PI / 2;
    adjRing.position.set(0.29, armAxisY + 0.015, 0.05);

    const copperTube = new THREE.Mesh(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(0.08, rotorTopY + 0.02, 0),
          new THREE.Vector3(0.36, rotorTopY - 0.02, 0.02),
          new THREE.Vector3(0.6, armAxisY + 0.04, 0)
        ]),
        8,
        0.0045,
        6,
        false
      ),
      mats.copper
    );
    socketHolder.add(bearingBoss, bronzeBushing, spring, adjRing, copperTube);
    rotorHubGroup.add(socketHolder);

    // Swept Two-Piece Mixing Arm + Bolted Splice + PUR Wear Sleeve
    const armHolder = new THREE.Group();
    armHolder.rotation.y = -a;

    const rTarget = cfg.radius;
    const sweepZ = -0.13;

    const topCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.58, armAxisY, 0),
      new THREE.Vector3(0.58 + (rTarget - 0.58) * 0.48, armAxisY, sweepZ * 0.3),
      new THREE.Vector3(rTarget - 0.03, armAxisY - 0.03, sweepZ * 0.72)
    ]);
    const topArmMesh = new THREE.Mesh(
      new THREE.TubeGeometry(topCurve, 10, 0.032, 8, false),
      mats.anthracite
    );

    const plugBolt = createHexBolt(0.012, 0.075, mats.machinedSteel);
    plugBolt.position.set(0.58 + (rTarget - 0.58) * 0.48, armAxisY + 0.02, sweepZ * 0.3);

    const splicePos = new THREE.Vector3(rTarget - 0.03, armAxisY - 0.04, sweepZ * 0.72);
    const spliceClamp = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.095, 0.088),
      mats.tekaGrey
    );
    spliceClamp.position.copy(splicePos);
    [-0.024, 0.024].forEach((bz) => {
      const sb = createHexBolt(0.0085, 0.098, mats.machinedSteel);
      sb.rotation.z = Math.PI / 2;
      sb.position.set(splicePos.x, splicePos.y, splicePos.z + bz);
      armHolder.add(sb);
    });

    const lowCurve = new THREE.CatmullRomCurve3([
      splicePos.clone(),
      new THREE.Vector3(rTarget - 0.01, 0.22, sweepZ * 0.88),
      new THREE.Vector3(rTarget, 0.07, sweepZ)
    ]);
    const lowerArmMesh = new THREE.Mesh(
      new THREE.TubeGeometry(lowCurve, 8, 0.028, 8, false),
      mats.anthracite
    );

    const sleeveCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(rTarget - 0.014, 0.29, sweepZ * 0.83),
      new THREE.Vector3(rTarget - 0.005, 0.19, sweepZ * 0.91),
      new THREE.Vector3(rTarget, 0.09, sweepZ * 0.98)
    ]);
    const purSleeve = new THREE.Mesh(
      new THREE.TubeGeometry(sleeveCurve, 7, 0.038, 8, false),
      mats.purAmber
    );

    armHolder.add(topArmMesh, plugBolt, spliceClamp, lowerArmMesh, purSleeve);
    mixingArmsGroup.add(armHolder);

    const paddleWorldPos = new THREE.Vector3(rTarget, 0, sweepZ).applyAxisAngle(
      new THREE.Vector3(0, 1, 0),
      -a
    );
    const paddleHolder = createConcavePaddleAssembly(mats);
    paddleHolder.position.set(paddleWorldPos.x, 0.002, paddleWorldPos.z);
    paddleHolder.rotation.y = -a + cfg.paddleTilt;
    mixingPaddlesGroup.add(paddleHolder);
  });

  // =========================================================================
  // 3. CONCENTRIC OUTER & INNER WALL SCRAPERS — STRICTLY INSIDE WEAR LINERS! (Fig. 43)
  // =========================================================================
  // Outer wall wear liner inner radius = C.tankInnerRadius - 0.018 = 1.692m.
  // Build outer scraper blade as a concentric curved arc at r = 1.664..1.686m (6mm inside wear liner everywhere — NEVER protrudes!)
  const scraperAngle = (7 * Math.PI * 2) / 8;
  const outerHolder = new THREE.Group();
  outerHolder.rotation.y = -scraperAngle;

  // Bearing housing on rotor for 8th arm (outer scraper arm)
  const scraperBoss = new THREE.Mesh(
    new THREE.CylinderGeometry(0.056, 0.056, 0.11, 14),
    mats.anthracite
  );
  scraperBoss.rotation.z = Math.PI / 2;
  scraperBoss.position.set(0.62, armAxisY, 0);
  outerHolder.add(scraperBoss);

  // Curved arm ends at (x = 1.62, z = 0) -> max radius 1.62 + 0.028 = 1.648m < 1.686m!
  const outerCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.58, armAxisY, 0),
    new THREE.Vector3(1.14, armAxisY, -0.08),
    new THREE.Vector3(1.58, 0.34, -0.05),
    new THREE.Vector3(1.62, 0.16, 0)
  ]);
  const outerArmMesh = new THREE.Mesh(
    new THREE.TubeGeometry(outerCurve, 14, 0.028, 8, false),
    mats.anthracite
  );

  // Slotted mounting bracket connecting arm at r=1.62 to concentric scraper blade at r=1.686
  const outerBracket = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 0.16, 0.12),
    mats.tekaGrey
  );
  outerBracket.position.set(1.645, 0.16, 0);

  // Concentric curved outer wall scraper blade: EVERY vertex has r <= 1.686m (< 1.692m wear liner!)
  const outerConcentricBlade = createCurvedWallSegment(
    1.666,
    1.686,
    -0.085,
    0.085,
    0.34,
    mats.hardCastIron,
    12
  );
  outerConcentricBlade.position.y = 0.004;

  // Inward-deflecting lower plow wing (r = 1.56..1.67m, strictly inside 1.686m!)
  const outerPlowWing = new THREE.Mesh(
    new THREE.BoxGeometry(0.11, 0.14, 0.018),
    mats.hardCastIron
  );
  outerPlowWing.position.set(1.615, 0.074, 0.09);
  outerPlowWing.rotation.y = -0.45;

  outerHolder.add(outerArmMesh, outerBracket, outerConcentricBlade, outerPlowWing);

  // Inner Wall Scraper: Inner wall wear liner outer radius = 0.660 + 0.016 = 0.676m.
  // Concentric curved inner scraper blade sits at r = 0.682..0.700m (6mm clear outside inner liner, height = 0.28m < 0.303m core height!)
  const innerHolder = new THREE.Group();
  innerHolder.rotation.y = -Math.PI * 0.5;
  const innerDropPost = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.26, 0.045),
    mats.anthracite
  );
  innerDropPost.position.set(0.71, 0.29, 0);
  const innerConcentricBlade = createCurvedWallSegment(
    0.682,
    0.7,
    -0.12,
    0.12,
    0.28,
    mats.hardCastIron,
    10
  );
  innerConcentricBlade.position.y = 0.004;
  innerHolder.add(innerDropPost, innerConcentricBlade);

  wallScrapersGroup.add(outerHolder, innerHolder);

  // =========================================================================
  // 4. OPTIONAL LIVE 3.0 m3 WET CONCRETE BATCH VISUALIZATION
  // =========================================================================
  const concreteRing = createHorizontalAnnularSector(
    C.coreOuterRadius + 0.022,
    C.tankInnerRadius - 0.022,
    0,
    Math.PI * 2 - 0.0001,
    0.24,
    mats.concreteMix,
    48
  );
  concreteBatchGroup.add(concreteRing);
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const r = 0.92 + (i % 3) * 0.24;
    const mound = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), mats.concreteMix);
    mound.scale.set(1.4, 0.3, 1.1);
    mound.position.set(Math.cos(a) * r, 0.23, Math.sin(a) * r);
    concreteBatchGroup.add(mound);
  }
  concreteBatchGroup.visible = false;

  tagPart(rotorHubGroup, 'rotor_hub');
  tagPart(rotorCoverMesh, 'rotor_hub');
  tagPart(mixingArmsGroup, 'mixing_arms');
  tagPart(mixingPaddlesGroup, 'mixing_paddles');
  tagPart(wallScrapersGroup, 'wall_scrapers');
  tagPart(concreteBatchGroup, 'mixing_paddles', true);

  optimizeStaticGroup(rotorHubGroup, false);
  optimizeStaticGroup(rotorCoverMesh, false);
  optimizeStaticGroup(mixingArmsGroup, false);
  optimizeStaticGroup(mixingPaddlesGroup, false);
  optimizeStaticGroup(wallScrapersGroup, false);
  optimizeStaticGroup(concreteBatchGroup, false);

  rotorSpinGroup.add(
    rotorHubGroup,
    mixingArmsGroup,
    mixingPaddlesGroup,
    wallScrapersGroup,
    concreteBatchGroup
  );

  return {
    rotorSpinGroup,
    rotorHubGroup,
    rotorCoverMesh,
    mixingArmsGroup,
    mixingPaddlesGroup,
    wallScrapersGroup,
    concreteBatchGroup
  };
}
