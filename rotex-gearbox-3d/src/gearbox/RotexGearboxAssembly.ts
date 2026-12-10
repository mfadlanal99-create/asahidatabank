import * as THREE from 'three';
import { PARTS_BY_ID, ROTEX_PARTS, type PartId } from '../data/partsData';
import { MaterialLibrary, type FinishTheme } from '../scene/materials';
import {
  addHexBoltCircle,
  buildHelicalThread,
  buildPrecisionBearing,
  buildSlottedLockNut,
  makeAnnularRing,
  makeLatheFromPoints
} from './geometryHelpers';

export type ViewMode = 'solid' | 'section_aa' | 'xray';

interface PartEntry {
  specId: PartId;
  group: THREE.Group;
  basePos: THREE.Vector3;
  explodeVec: THREE.Vector3;
  meshes: THREE.Mesh[];
  sectionShells: THREE.Mesh[];
  originalMats: Map<THREE.Mesh, THREE.Material>;
}

export class RotexGearboxAssembly {
  public readonly root = new THREE.Group();
  public readonly materials = new MaterialLibrary();
  public readonly sectionPlane = new THREE.Plane(new THREE.Vector3(0, 0, -1), 0);

  public readonly state = {
    running: true,
    rpm: 240,
    explodeRatio: 0,
    viewMode: 'solid' as ViewMode,
    finishTheme: 'industrial_slate' as FinishTheme,
    selectedPart: null as PartId | null,
    isolatedPart: null as PartId | null,
    orbitRingVisible: true
  };

  private readonly partMap = new Map<PartId, PartEntry>();
  private readonly rotatingDriveHub = new THREE.Group();
  private readonly eccentricPivotOrigin = new THREE.Group();
  private readonly taperShaftGroup = new THREE.Group();
  private readonly bearingCages: Array<{ grp: THREE.Group; ratio: number }> = [];
  private readonly highlightClones: THREE.Material[] = [];
  private readonly orbitTrailMesh: THREE.LineLoop;
  private readonly orbitLaserDot: THREE.Mesh;

  private driveAngle = 0;
  private readonly ECCENTRIC_THROW = 0.19; // 19.0 mm radial offset (38 mm gyratory circle)

  constructor() {
    this.buildDudukanAndPulleyBox();
    this.buildLowerDriveShaftPulleyAndStopper();
    this.buildTutupBoxAndCovers();
    this.buildBearingsAndModifHousings();
    this.buildEccentricCouplingsAndTaperHead();

    // Subtle holographic gyratory throw path ring above the taper shaft tip
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i < 64; i++) {
      const a = (i / 64) * Math.PI * 2;
      pts.push(
        new THREE.Vector3(
          Math.cos(a) * this.ECCENTRIC_THROW,
          5.62,
          Math.sin(a) * this.ECCENTRIC_THROW
        )
      );
    }
    const orbitGeo = new THREE.BufferGeometry().setFromPoints(pts);
    const orbitMat = new THREE.LineBasicMaterial({
      color: 0xff5a3c,
      transparent: true,
      opacity: 0.78
    });
    this.orbitTrailMesh = new THREE.LineLoop(orbitGeo, orbitMat);
    this.root.add(this.orbitTrailMesh);

    this.orbitLaserDot = new THREE.Mesh(
      new THREE.SphereGeometry(0.032, 12, 10),
      new THREE.MeshBasicMaterial({ color: 0xff5a3c })
    );
    this.orbitLaserDot.position.set(this.ECCENTRIC_THROW, 5.62, 0);
    this.root.add(this.orbitLaserDot);

    this.root.add(this.rotatingDriveHub);

    // Record base transforms and original materials for highlight / xray / explode
    for (const part of ROTEX_PARTS) {
      const entry = this.partMap.get(part.id);
      if (!entry) continue;
      entry.basePos.copy(entry.group.position);
      entry.explodeVec.set(...part.explodeOffset);
      entry.group.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.userData.partId = part.id;
          entry.meshes.push(mesh);
          entry.originalMats.set(mesh, mesh.material as THREE.Material);
        }
      });
    }
  }

  private registerPartGroup(
    id: PartId,
    parent: THREE.Object3D = this.root,
    sectionShells: THREE.Mesh[] = []
  ): THREE.Group {
    const group = new THREE.Group();
    group.name = id;
    parent.add(group);
    this.partMap.set(id, {
      specId: id,
      group,
      basePos: new THREE.Vector3(),
      explodeVec: new THREE.Vector3(),
      meshes: [],
      sectionShells,
      originalMats: new Map()
    });
    return group;
  }

  private buildDudukanAndPulleyBox(): void {
    const shells: THREE.Mesh[] = [];
    const grp = this.registerPartGroup('dudukan_housing', this.root, shells);

    // 1. Dudukan Housing Modif — square base plate with central rectangular inspection hole (per Bottom View)
    const plateShape = new THREE.Shape();
    const halfW = 1.98;
    plateShape.moveTo(-halfW, -halfW);
    plateShape.lineTo(halfW, -halfW);
    plateShape.lineTo(halfW, halfW);
    plateShape.lineTo(-halfW, halfW);
    plateShape.closePath();

    const centerCutout = new THREE.Path();
    const cw = 1.06;
    centerCutout.moveTo(-cw, -cw);
    centerCutout.lineTo(-cw, cw);
    centerCutout.lineTo(cw, cw);
    centerCutout.lineTo(cw, -cw);
    centerCutout.closePath();
    plateShape.holes.push(centerCutout);

    // 4 corner bolt holes in base plate
    for (const [hx, hz] of [
      [-1.68, -1.68],
      [1.68, -1.68],
      [1.68, 1.68],
      [-1.68, 1.68]
    ]) {
      const boltHole = new THREE.Path();
      boltHole.absarc(hx, hz, 0.085, 0, Math.PI * 2, true);
      plateShape.holes.push(boltHole);
    }

    const basePlateGeo = new THREE.ExtrudeGeometry(plateShape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelSize: 0.015,
      bevelThickness: 0.015,
      bevelSegments: 2
    });
    basePlateGeo.rotateX(-Math.PI / 2);
    basePlateGeo.computeVertexNormals();
    const basePlate = new THREE.Mesh(basePlateGeo, this.materials.baseSteelPaint);
    basePlate.castShadow = true;
    basePlate.receiveShadow = true;
    grp.add(basePlate);
    shells.push(basePlate);

    // Corner M16 anchor hex bolts seated in corners
    for (const [hx, hz] of [
      [-1.68, -1.68],
      [1.68, -1.68],
      [1.68, 1.68],
      [-1.68, 1.68]
    ]) {
      const bolt = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.11, 0.08, 6),
        this.materials.oxideBolt
      );
      bolt.position.set(hx, 0.18, hz);
      grp.add(bolt);
    }

    // 2. Pulley Box lower 47 mm support apron + front/back louvered belt housing box (per 2D Assy Front & Iso)
    // Open box frame with 5 horizontal rectangular cooling/belt slots on front (+Z) and back (-Z) faces
    const wallWidth = 2.66;
    const wallSideX = 1.38;
    const lowerBeamH = 0.28;
    const upperBeamH = 0.24;

    for (const zSign of [-1, 1]) {
      const zPos = zSign * 1.48;
      // Top & bottom horizontal rails of louver frame
      const botRail = new THREE.Mesh(
        new THREE.BoxGeometry(wallWidth, lowerBeamH, 0.14),
        this.materials.housingPaint
      );
      botRail.position.set(0, 0.16 + lowerBeamH * 0.5, zPos);
      botRail.castShadow = true;
      grp.add(botRail);
      shells.push(botRail);

      const topRail = new THREE.Mesh(
        new THREE.BoxGeometry(wallWidth, upperBeamH, 0.14),
        this.materials.housingPaint
      );
      topRail.position.set(0, 1.98, zPos);
      grp.add(topRail);
      shells.push(topRail);

      // Left & right vertical jambs
      for (const xSign of [-1, 1]) {
        const jamb = new THREE.Mesh(
          new THREE.BoxGeometry(0.24, 1.9, 0.16),
          this.materials.housingPaint
        );
        jamb.position.set(xSign * 1.24, 1.12, zPos);
        grp.add(jamb);
        shells.push(jamb);
      }

      // 5 horizontal ventilation/belt guard louver bars across the window
      for (let i = 0; i < 5; i++) {
        const bar = new THREE.Mesh(
          new THREE.BoxGeometry(2.24, 0.085, 0.11),
          this.materials.baseSteelPaint
        );
        bar.position.set(0, 0.68 + i * 0.24, zPos);
        bar.castShadow = true;
        grp.add(bar);
        shells.push(bar);
      }
    }

    // 3. Cylindrical Drum Pulley Box (OD 316 mm = r 1.58, ID 277.62 mm = r 1.388, h = 1.92)
    // Open side cutouts / notches at base clearance 47 mm
    const drumPts: Array<[number, number]> = [
      [1.388, 0.48],
      [1.58, 0.48],
      [1.64, 0.52],
      [1.64, 0.62],
      [1.58, 0.64],
      [1.58, 2.18],
      [1.66, 2.2],
      [1.66, 2.26],
      [1.388, 2.26],
      [1.388, 0.48]
    ];
    const drumMesh = new THREE.Mesh(makeLatheFromPoints(drumPts, 56), this.materials.housingPaint);
    drumMesh.castShadow = true;
    drumMesh.receiveShadow = true;
    grp.add(drumMesh);
    shells.push(drumMesh);

    // Corner diagonal mounting ears & triangular stiffener gusset ribs (as in Top & Bottom views)
    const gussetGeo = new THREE.BoxGeometry(0.1, 0.92, 0.54);
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + Math.PI / 4;
      const g = new THREE.Mesh(gussetGeo, this.materials.baseSteelPaint);
      g.position.set(Math.cos(a) * 1.66, 0.6, Math.sin(a) * 1.66);
      g.rotation.y = -a + Math.PI / 2;
      g.castShadow = true;
      grp.add(g);
      shells.push(g);
    }

    // Diagonal ear mounting brackets at upper-left & bottom-right corners (per Drawing 2 Top View)
    for (const s of [-1, 1]) {
      const ear = new THREE.Mesh(
        new THREE.BoxGeometry(0.56, 0.14, 0.42),
        this.materials.baseSteelPaint
      );
      ear.position.set(s * 1.62, 0.18, s * 1.62);
      ear.rotation.y = Math.PI / 4;
      grp.add(ear);
      shells.push(ear);
    }

    // Authentic PT. ASAHIMAS FLAT GLASS Engraved Nameplate mounted on right drum side
    const plate = new THREE.Mesh(
      new THREE.BoxGeometry(0.025, 0.44, 0.88),
      this.materials.nameplateMat
    );
    plate.position.set(-1.605, 1.48, 0);
    plate.rotation.y = 0;
    grp.add(plate);
    shells.push(plate);
  }

  private buildLowerDriveShaftPulleyAndStopper(): void {
    // Rotating drive spindle + 4-groove pulley + stopper plate + LH thread
    // 10. Shaft Driving Rotex Modif
    const shaftGrp = this.registerPartGroup('shaft_driving', this.rotatingDriveHub);
    const shaftPts: Array<[number, number]> = [
      [0.14, 0.42], // Bottom LH threaded tip
      [0.19, 0.46],
      [0.19, 0.68],
      [0.25, 0.72], // Ø50 mm pulley hub seat
      [0.25, 1.78],
      [0.29, 1.82], // Stepped shoulder
      [0.29, 2.28],
      [0.25, 2.3], // Lower NF410/6410 bearing seat
      [0.25, 2.78],
      [0.27, 2.81], // Middle collar journal
      [0.27, 2.94],
      [0.25, 2.96], // Upper SKF 6410Z seat
      [0.25, 3.36],
      [0.42, 3.38], // Eccentric coupling drive flange head
      [0.42, 3.48],
      [0, 3.48]
    ];
    const shaftMesh = new THREE.Mesh(makeLatheFromPoints(shaftPts, 40), this.materials.hardenedShaft);
    shaftMesh.castShadow = true;
    shaftGrp.add(shaftMesh);

    // Parallel key sitting in pulley drive keyway
    const driveKey = new THREE.Mesh(
      new THREE.BoxGeometry(0.07, 0.72, 0.08),
      this.materials.chromeBearing
    );
    driveKey.position.set(0.24, 1.24, 0);
    shaftGrp.add(driveKey);

    // Helical LH thread detail directly at shaft tip (for visual precision)
    const shaftLHThread = buildHelicalThread(0.15, 0.22, 6, true, this.materials.oxideBolt);
    shaftLHThread.position.y = 0.44;
    shaftGrp.add(shaftLHThread);

    // 14. Pulley Driven (4-Groove V-Belt Sheave per Section A-A: 85 mm tall, Ø236 OD inside Ø277.62 cavity)
    const pulleyShells: THREE.Mesh[] = [];
    const pulleyGrp = this.registerPartGroup('pulley_driven', this.rotatingDriveHub, pulleyShells);

    const rimTop = 1.66;
    const rimBot = 0.82;
    const rimH = rimTop - rimBot;
    const grooveCount = 4;
    const pitch = rimH / (grooveCount + 0.5);

    const pulleyPts: Array<[number, number]> = [
      [0.25, rimBot + 0.06],
      [0.46, rimBot + 0.06],
      [0.46, rimBot + 0.24],
      [0.92, rimBot + 0.24], // Recessed web pocket (24.63 mm)
      [0.96, rimBot + 0.02],
      [1.18, rimBot + 0.02]
    ];
    // Add 4 V-grooves up outer rim
    for (let g = 0; g < grooveCount; g++) {
      const gy0 = rimBot + 0.1 + g * pitch;
      const gyMid = gy0 + pitch * 0.42;
      const gy1 = gy0 + pitch * 0.84;
      pulleyPts.push([1.18, gy0]);
      pulleyPts.push([1.03, gyMid]);
      pulleyPts.push([1.18, gy1]);
    }
    pulleyPts.push(
      [1.18, rimTop - 0.02],
      [0.96, rimTop - 0.02],
      [0.92, rimTop - 0.24],
      [0.46, rimTop - 0.24],
      [0.46, rimTop - 0.04],
      [0.25, rimTop - 0.04],
      [0.25, rimBot + 0.06]
    );

    const pulleyMesh = new THREE.Mesh(
      makeLatheFromPoints(pulleyPts, 52),
      this.materials.pulleyCastIron
    );
    pulleyMesh.castShadow = true;
    pulleyMesh.receiveShadow = true;
    pulleyGrp.add(pulleyMesh);
    pulleyShells.push(pulleyMesh);

    // 4 B-section rubber V-belts seated neatly inside each groove
    for (let g = 0; g < grooveCount; g++) {
      const gyMid = rimBot + 0.1 + g * pitch + pitch * 0.42;
      const belt = new THREE.Mesh(
        new THREE.TorusGeometry(1.11, 0.052, 10, 48),
        this.materials.rubberBelt
      );
      belt.rotation.x = Math.PI / 2;
      belt.position.y = gyMid;
      pulleyGrp.add(belt);
      pulleyShells.push(belt);
    }

    // 15. Stopper Pulley & Ulir Kiri (Left-Hand Threaded Stopper Assembly at bottom)
    const stopperGrp = this.registerPartGroup('stopper_pulley', this.rotatingDriveHub);
    const stopperPlate = new THREE.Mesh(
      makeAnnularRing(0.62, 0.15, 0.11, 36),
      this.materials.machinedSteel
    );
    stopperPlate.position.y = 0.72;
    stopperPlate.castShadow = true;
    stopperGrp.add(stopperPlate);

    // Protruding central left-hand threaded locking nut + flanged washer + countersunk pins
    const stopperNut = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.24, 0.14, 6),
      this.materials.oxideBolt
    );
    stopperNut.position.y = 0.56;
    stopperNut.castShadow = true;
    stopperGrp.add(stopperNut);

    const stopperWasher = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.32, 0.04, 24),
      this.materials.chromeBearing
    );
    stopperWasher.position.y = 0.65;
    stopperGrp.add(stopperWasher);

    addHexBoltCircle(stopperGrp, 2, 0.44, 0.68, 0.042, 0.04, this.materials.oxideBolt);

    // Yellow safety decal collar warning technicians "ULIR KIRI (LH)"
    const lhPlate = new THREE.Mesh(
      new THREE.BoxGeometry(0.34, 0.02, 0.14),
      this.materials.lhWarningMat
    );
    lhPlate.position.set(0, 0.715, 0.44);
    stopperGrp.add(lhPlate);
  }

  private buildTutupBoxAndCovers(): void {
    // 8. Tutup Box (Upper stepped circular lid capping Pulley Box, y = 2.26..2.42)
    const tutupShells: THREE.Mesh[] = [];
    const tutupGrp = this.registerPartGroup('tutup_box', this.root, tutupShells);
    const tutupPts: Array<[number, number]> = [
      [0.68, 2.26],
      [1.64, 2.26],
      [1.64, 2.4],
      [0.98, 2.4],
      [0.98, 2.46],
      [0.68, 2.46],
      [0.68, 2.26]
    ];
    const tutupMesh = new THREE.Mesh(
      makeLatheFromPoints(tutupPts, 52),
      this.materials.housingPaint
    );
    tutupMesh.castShadow = true;
    tutupMesh.receiveShadow = true;
    tutupGrp.add(tutupMesh);
    tutupShells.push(tutupMesh);
    addHexBoltCircle(
      tutupGrp,
      8,
      1.46,
      2.4,
      0.06,
      0.055,
      this.materials.oxideBolt,
      this.materials.machinedSteel
    );

    // 11. Cover 1 (Lower bearing retainer cap clamping lower bearing below House Bearing Modif)
    const c1Shells: THREE.Mesh[] = [];
    const c1Grp = this.registerPartGroup('cover_1', this.root, c1Shells);
    const c1Mesh = new THREE.Mesh(
      makeAnnularRing(0.74, 0.28, 0.09, 44),
      this.materials.machinedSteel
    );
    c1Mesh.position.y = 2.18;
    c1Grp.add(c1Mesh);
    c1Shells.push(c1Mesh);
    addHexBoltCircle(c1Grp, 6, 0.62, 2.13, 0.045, 0.05, this.materials.oxideBolt);

    // 9. Cover (Upper bearing retainer cap clamping Upper SKF 6410Z on top of Housing 2)
    const cTopShells: THREE.Mesh[] = [];
    const cTopGrp = this.registerPartGroup('cover_top', this.root, cTopShells);
    const cTopPts: Array<[number, number]> = [
      [0.27, 3.24],
      [0.86, 3.24],
      [0.86, 3.33],
      [0.44, 3.33],
      [0.44, 3.37],
      [0.27, 3.37],
      [0.27, 3.24]
    ];
    const cTopMesh = new THREE.Mesh(
      makeLatheFromPoints(cTopPts, 44),
      this.materials.machinedSteel
    );
    cTopMesh.castShadow = true;
    cTopGrp.add(cTopMesh);
    cTopShells.push(cTopMesh);
    addHexBoltCircle(
      cTopGrp,
      6,
      0.74,
      3.33,
      0.048,
      0.055,
      this.materials.oxideBolt,
      undefined,
      Math.PI / 6,
      true
    );
  }

  private buildBearingsAndModifHousings(): void {
    // 12. House Bearing Modif Rotex + Lower Bearing NF410 / SKF 6410
    const modShells: THREE.Mesh[] = [];
    const modGrp = this.registerPartGroup('house_bearing_modif', this.root, modShells);
    const modPts: Array<[number, number]> = [
      [0.55, 2.4], // Bore Ø110 mm for NF410
      [0.95, 2.4], // Flanged foot bolted to Tutup Box
      [0.95, 2.54],
      [0.76, 2.56],
      [0.76, 2.84],
      [0.55, 2.84],
      [0.55, 2.4]
    ];
    const modHousingMesh = new THREE.Mesh(
      makeLatheFromPoints(modPts, 48),
      this.materials.housingPaint
    );
    modHousingMesh.castShadow = true;
    modGrp.add(modHousingMesh);
    modShells.push(modHousingMesh);
    addHexBoltCircle(
      modGrp,
      6,
      0.85,
      2.54,
      0.052,
      0.05,
      this.materials.oxideBolt,
      this.materials.machinedSteel
    );

    // Grease nipple zerk fitting on bearing pedestal side
    const zerk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.032, 0.1, 8),
      this.materials.brassCage
    );
    zerk.rotation.z = Math.PI / 2;
    zerk.position.set(0.81, 2.68, 0);
    modGrp.add(zerk);

    // Lower Bearing NF410 / SKF 6410 (Ø50 bore x Ø110 OD)
    const nf410 = buildPrecisionBearing({
      boreR: 0.25,
      outerR: 0.55,
      width: 0.28,
      kind: 'nf410_roller',
      outerRaceMat: this.materials.eccentricSteel,
      innerRaceMat: this.materials.chromeBearing,
      cageMat: this.materials.brassCage,
      shieldMat: this.materials.bearingShield
    });
    nf410.group.position.y = 2.61;
    modGrp.add(nf410.group);
    modShells.push(nf410.group.children[1] as THREE.Mesh); // outer race clippable
    this.bearingCages.push({ grp: nf410.cageGroup, ratio: 0.42 });

    // 7. Housing 2 + Upper Bearing SKF 6410Z + Collar (90 mm / 38.81 mm)
    const h2Shells: THREE.Mesh[] = [];
    const h2Grp = this.registerPartGroup('housing_2', this.root, h2Shells);
    const h2Pts: Array<[number, number]> = [
      [0.64, 2.84], // Heavy outer race bore Ø130 mm (SKF 6410Z)
      [0.86, 2.84],
      [0.86, 3.24],
      [0.64, 3.24],
      [0.64, 2.84]
    ];
    const h2Mesh = new THREE.Mesh(makeLatheFromPoints(h2Pts, 48), this.materials.housingPaint);
    h2Mesh.castShadow = true;
    h2Grp.add(h2Mesh);
    h2Shells.push(h2Mesh);

    const b6410z = buildPrecisionBearing({
      boreR: 0.25,
      outerR: 0.64,
      width: 0.31,
      kind: '6410z_ball',
      outerRaceMat: this.materials.eccentricSteel,
      innerRaceMat: this.materials.chromeBearing,
      cageMat: this.materials.brassCage,
      shieldMat: this.materials.bearingShield
    });
    b6410z.group.position.y = 3.04;
    h2Grp.add(b6410z.group);
    h2Shells.push(b6410z.group.children[1] as THREE.Mesh);
    this.bearingCages.push({ grp: b6410z.cageGroup, ratio: 0.44 });
  }

  private buildEccentricCouplingsAndTaperHead(): void {
    // Everything driven eccentrically rotates with rotatingDriveHub
    // 5. Eccentric Coupling-1 (pulley eccentric bawah, y = 3.38..3.72)
    const c1Shells: THREE.Mesh[] = [];
    const c1Grp = this.registerPartGroup('eccentric_coupling_1', this.rotatingDriveHub, c1Shells);

    // Coaxial base flange bolted atop Shaft Driving Rotex Modif + offset counterweight body
    const baseHub = new THREE.Mesh(
      makeAnnularRing(0.68, 0.02, 0.14, 44),
      this.materials.eccentricSteel
    );
    baseHub.position.y = 3.38;
    baseHub.castShadow = true;
    c1Grp.add(baseHub);
    c1Shells.push(baseHub);
    addHexBoltCircle(c1Grp, 6, 0.33, 3.4, 0.036, 0.04, this.materials.oxideBolt, undefined, 0, true);

    // Eccentric lower collar shifted radially by +ECCENTRIC_THROW (0.19)
    const ecc1Collar = new THREE.Mesh(
      makeAnnularRing(0.76, 0.25, 0.22, 44),
      this.materials.eccentricSteel
    );
    ecc1Collar.position.set(this.ECCENTRIC_THROW, 3.52, 0);
    ecc1Collar.castShadow = true;
    c1Grp.add(ecc1Collar);
    c1Shells.push(ecc1Collar);

    // 2. Eccentric Coupling-2 (pulley eccentric atas, y = 3.74..4.12)
    const c2Shells: THREE.Mesh[] = [];
    const c2Grp = this.registerPartGroup('eccentric_coupling_2', this.rotatingDriveHub, c2Shells);

    // Heavy stepped cylindrical cam housing Pivot Bearing SKF 1310Z at offset (0.19, 0)
    const c2Pts: Array<[number, number]> = [
      [0.55, 3.74], // Ø110 mm bore for SKF 1310Z
      [0.78, 3.74],
      [0.78, 3.98],
      [0.68, 4.0],
      [0.68, 4.12],
      [0.55, 4.12],
      [0.55, 3.74]
    ];
    const c2Mesh = new THREE.Mesh(makeLatheFromPoints(c2Pts, 44), this.materials.machinedSteel);
    c2Mesh.position.set(this.ECCENTRIC_THROW, 0, 0);
    c2Mesh.castShadow = true;
    c2Grp.add(c2Mesh);
    c2Shells.push(c2Mesh);

    // Dynamic semicircular counterweight lobe opposite throw (-X side)
    const cwShape = new THREE.Shape();
    cwShape.absarc(0, 0, 0.88, Math.PI * 0.62, Math.PI * 1.38, false);
    cwShape.closePath();
    const cwGeo = new THREE.ExtrudeGeometry(cwShape, {
      depth: 0.34,
      bevelEnabled: true,
      bevelSize: 0.015,
      bevelThickness: 0.015
    });
    cwGeo.rotateX(-Math.PI / 2);
    const counterweight = new THREE.Mesh(cwGeo, this.materials.baseSteelPaint);
    counterweight.position.set(-0.08, 3.74, 0);
    counterweight.castShadow = true;
    c2Grp.add(counterweight);
    c2Shells.push(counterweight);

    addHexBoltCircle(
      c2Grp,
      6,
      0.66,
      3.98,
      0.036,
      0.04,
      this.materials.oxideBolt,
      undefined,
      0,
      true
    ).position.x = this.ECCENTRIC_THROW;

    // Anchor group sitting directly at the eccentric pivot center (x = +ECCENTRIC_THROW)
    this.eccentricPivotOrigin.position.set(this.ECCENTRIC_THROW, 0, 0);
    this.rotatingDriveHub.add(this.eccentricPivotOrigin);

    // 4. Pivot Bearing (SKF 1310Z / 6310 double-row self-aligning)
    const pbShells: THREE.Mesh[] = [];
    const pbGrp = this.registerPartGroup('pivot_bearing', this.eccentricPivotOrigin, pbShells);
    const pivotBearing = buildPrecisionBearing({
      boreR: 0.25, // Ø50
      outerR: 0.55, // Ø110
      width: 0.27,
      kind: '1310z_self_aligning',
      outerRaceMat: this.materials.eccentricSteel,
      innerRaceMat: this.materials.chromeBearing,
      cageMat: this.materials.brassCage,
      shieldMat: this.materials.bearingShield
    });
    pivotBearing.group.position.y = 3.92;
    pbGrp.add(pivotBearing.group);
    pbShells.push(pivotBearing.group.children[1] as THREE.Mesh);
    this.bearingCages.push({ grp: pivotBearing.cageGroup, ratio: -0.45 });

    // 3. Pivot Rotex Simplified (Upper seal collar & dust cap over 1310Z)
    const pRotexShells: THREE.Mesh[] = [];
    const pRotexGrp = this.registerPartGroup('pivot_rotex', this.eccentricPivotOrigin, pRotexShells);
    const pRotexPts: Array<[number, number]> = [
      [0.252, 4.06],
      [0.58, 4.06],
      [0.58, 4.16],
      [0.34, 4.18],
      [0.34, 4.24],
      [0.252, 4.24],
      [0.252, 4.06]
    ];
    const pRotexMesh = new THREE.Mesh(
      makeLatheFromPoints(pRotexPts, 42),
      this.materials.machinedSteel
    );
    pRotexGrp.add(pRotexMesh);
    pRotexShells.push(pRotexMesh);
    addHexBoltCircle(pRotexGrp, 4, 0.46, 4.16, 0.032, 0.035, this.materials.oxideBolt, undefined, 0, true);

    // Taper Shaft counter-rotation holder inside eccentricPivotOrigin so the Taper Shaft stays non-spinning
    // (or slowly counter-rotates at -angle in update()) as an authentic Rotex gyratory orbital wrist!
    this.eccentricPivotOrigin.add(this.taperShaftGroup);

    // 6. Special Nut Simplified (KM10 slotted locknut + tab washer locking taper shaft)
    const sNutGrp = this.registerPartGroup('special_nut', this.taperShaftGroup);
    const lockNut = buildSlottedLockNut(
      0.245,
      0.34,
      0.11,
      this.materials.oxideBolt,
      this.materials.chromeBearing
    );
    lockNut.position.y = 4.24;
    sNutGrp.add(lockNut);

    // 1. Taper Shaft Simplified (shaft tapper: Ø50 journal -> Ø60 step -> 36.84 conical taper + key)
    const tShaftGrp = this.registerPartGroup('taper_shaft', this.taperShaftGroup);
    const taperPts: Array<[number, number]> = [
      [0, 3.62],
      [0.24, 3.62],
      [0.25, 3.65], // Ø50 seat inside 1310Z
      [0.25, 4.06],
      [0.3, 4.08], // Ø60 collar shoulder
      [0.3, 4.22],
      [0.245, 4.24], // M50 fine thread neck for Special Nut
      [0.245, 4.44],
      [0.25, 4.46], // Base of conical taper (Ø50)
      [0.184, 5.26], // Top of conical taper (36.84 mm)
      [0.16, 5.28],
      [0.16, 5.46], // Upper threaded lock stud
      [0.13, 5.49],
      [0, 5.49]
    ];
    const taperMesh = new THREE.Mesh(
      makeLatheFromPoints(taperPts, 44),
      this.materials.hardenedShaft
    );
    taperMesh.castShadow = true;
    tShaftGrp.add(taperMesh);

    // Helical threads on Special Nut neck & upper Taper Shaft stud
    const nutThreads = buildHelicalThread(0.248, 0.17, 5, false, this.materials.machinedSteel);
    nutThreads.position.y = 4.25;
    tShaftGrp.add(nutThreads);

    const topThreads = buildHelicalThread(0.162, 0.16, 5, false, this.materials.machinedSteel);
    topThreads.position.y = 5.29;
    tShaftGrp.add(topThreads);

    // Fitted steel feather key inlaid along conical taper surface
    const keyGeom = new THREE.BoxGeometry(0.055, 0.56, 0.055);
    const taperKey = new THREE.Mesh(keyGeom, this.materials.chromeBearing);
    taperKey.position.set(0.214, 4.86, 0);
    taperKey.rotation.z = 0.082; // Matches taper slope
    taperKey.castShadow = true;
    tShaftGrp.add(taperKey);

    // Top nut tapper hex crown cap
    const topNut = new THREE.Mesh(
      new THREE.CylinderGeometry(0.23, 0.23, 0.095, 6),
      this.materials.oxideBolt
    );
    topNut.position.y = 5.38;
    tShaftGrp.add(topNut);
  }

  public setTheme(theme: FinishTheme): void {
    this.state.finishTheme = theme;
    this.materials.setTheme(theme);
  }

  public setViewMode(mode: ViewMode): void {
    this.state.viewMode = mode;
    const prevSelected = this.state.selectedPart;
    this.clearHighlightClones();

    // Enable or disable Section A-A Z=0 clipping plane on outer housing shells
    const clipPlanes = mode === 'section_aa' ? [this.sectionPlane] : [];
    for (const entry of this.partMap.values()) {
      for (const mesh of entry.meshes) {
        const orig = entry.originalMats.get(mesh)!;
        if (mode === 'xray') {
          const isOuter = entry.sectionShells.includes(mesh);
          mesh.material = isOuter ? this.materials.xrayGhostMat : orig;
        } else {
          mesh.material = orig;
        }
      }
    }

    for (const mat of this.materials.sectionClippedMats) {
      mat.clippingPlanes = clipPlanes;
      mat.side = mode === 'section_aa' ? THREE.DoubleSide : THREE.FrontSide;
      mat.needsUpdate = true;
    }

    if (prevSelected) {
      this.setSelectedPart(prevSelected);
    }
  }

  private clearHighlightClones(): void {
    for (const entry of this.partMap.values()) {
      for (const mesh of entry.meshes) {
        const orig = entry.originalMats.get(mesh);
        if (!orig) continue;
        if (this.state.viewMode === 'xray') {
          const isOuter = entry.sectionShells.includes(mesh);
          mesh.material = isOuter ? this.materials.xrayGhostMat : orig;
        } else {
          mesh.material = orig;
        }
      }
    }
    while (this.highlightClones.length > 0) {
      this.highlightClones.pop()?.dispose();
    }
  }

  public setSelectedPart(id: PartId | null): void {
    this.state.selectedPart = id;
    this.clearHighlightClones();
    if (!id) return;
    const entry = this.partMap.get(id);
    if (!entry) return;
    const seen = new Map<THREE.Material, THREE.Material>();
    for (const mesh of entry.meshes) {
      const cur = mesh.material as THREE.Material;
      if (!cur || cur === this.materials.xrayGhostMat) continue;
      let cloned = seen.get(cur);
      if (!cloned) {
        cloned = cur.clone();
        if ('emissive' in cloned) {
          (cloned as THREE.MeshStandardMaterial).emissive.setHex(0xff4655);
          (cloned as THREE.MeshStandardMaterial).emissiveIntensity = 0.28;
        }
        seen.set(cur, cloned);
        this.highlightClones.push(cloned);
      }
      mesh.material = cloned;
    }
  }

  public applyVisibilityToggles(): void {
    this.orbitTrailMesh.visible = this.state.orbitRingVisible;
    this.orbitLaserDot.visible = this.state.orbitRingVisible;

    const isolated = this.state.isolatedPart;
    for (const [id, entry] of this.partMap.entries()) {
      entry.group.visible = isolated === null || isolated === id;
    }
  }

  public getAllPickableMeshes(): THREE.Mesh[] {
    const out: THREE.Mesh[] = [];
    for (const entry of this.partMap.values()) {
      if (!entry.group.visible) continue;
      out.push(...entry.meshes);
    }
    return out;
  }

  public getPartSpec(id: PartId) {
    return PARTS_BY_ID[id];
  }

  public update(dt: number): void {
    // Smooth explode interpolation
    for (const entry of this.partMap.values()) {
      const tx = entry.basePos.x + entry.explodeVec.x * this.state.explodeRatio;
      const ty = entry.basePos.y + entry.explodeVec.y * this.state.explodeRatio;
      const tz = entry.basePos.z + entry.explodeVec.z * this.state.explodeRatio;
      entry.group.position.x += (tx - entry.group.position.x) * Math.min(1, dt * 10);
      entry.group.position.y += (ty - entry.group.position.y) * Math.min(1, dt * 10);
      entry.group.position.z += (tz - entry.group.position.z) * Math.min(1, dt * 10);
    }

    if (this.state.running) {
      const omega = (this.state.rpm / 60) * Math.PI * 2;
      this.driveAngle += omega * dt * 0.28; // Clean readable industrial visualization speed
      this.rotatingDriveHub.rotation.y = this.driveAngle;

      // Taper shaft holds constant screen-box orientation while orbiting circularly around centerline!
      this.taperShaftGroup.rotation.y = -this.driveAngle;

      // Bearing roller / ball cages rotate cleanly
      for (const c of this.bearingCages) {
        c.grp.rotation.y = this.driveAngle * c.ratio;
      }

      // Live gyratory throw laser indicator on orbit ring
      this.orbitLaserDot.position.set(
        Math.cos(-this.driveAngle) * this.ECCENTRIC_THROW,
        5.62,
        Math.sin(-this.driveAngle) * this.ECCENTRIC_THROW
      );
    }
  }
}
