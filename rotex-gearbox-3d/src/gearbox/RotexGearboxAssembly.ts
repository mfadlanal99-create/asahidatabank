import * as THREE from 'three';
import { PARTS_BY_ID, ROTEX_PARTS, type PartId } from '../data/partsData';
import { MaterialLibrary, type FinishTheme } from '../scene/materials';
import {
  addHexBoltCircle,
  buildHelicalThread,
  buildPrecisionBearing,
  buildSlottedLockNut,
  makeAnnularArc,
  makeAnnularRing,
  makeEccentricBoreCylinder,
  makeLatheFromPoints,
  makeSectionCapPolygon
} from './geometryHelpers';

export type ViewMode = 'solid' | 'section_aa' | 'xray';

interface PartEntry {
  specId: PartId;
  group: THREE.Group;
  basePos: THREE.Vector3;
  explodeVec: THREE.Vector3;
  meshes: THREE.Mesh[];
  sectionShells: THREE.Mesh[];
  sectionCaps: THREE.Mesh[];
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
    orbitRingVisible: true,
    beltsVisible: false
  };

  private readonly partMap = new Map<PartId, PartEntry>();
  private readonly rotatingDriveHub = new THREE.Group();
  private readonly eccentricPivotOrigin = new THREE.Group();
  private readonly taperShaftGroup = new THREE.Group();
  private readonly pulleyStationaryCapHolder = new THREE.Group();
  private readonly vBeltMeshes: THREE.Mesh[] = [];
  private readonly bearingCages: Array<{ grp: THREE.Group; ratio: number }> = [];
  private readonly highlightClones: THREE.Material[] = [];
  private readonly orbitTrailMesh: THREE.LineLoop;
  private readonly orbitLaserDot: THREE.Mesh;

  private driveAngle = 0;
  // 14.0 mm radial offset (28.0 mm circular throw) keeps the Ø110 mm 1310Z bearing pocket
  // completely enclosed inside the pure cylindrical Ø148 mm Eccentric Coupling-2 outer sleeve!
  private readonly ECCENTRIC_THROW = 0.14;

  constructor() {
    this.buildDudukanAndCylindricalPulleyBox();
    this.buildLowerDriveShaftPulleyAndStopper();
    this.buildInternalLowerBearingPedestal();
    this.buildTutupBoxAndUpperTurret();
    this.buildEccentricCouplingsAndTaperHead();

    // Subtle gyratory orbital path indicator above the conical Taper Shaft tip
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i < 64; i++) {
      const a = (i / 64) * Math.PI * 2;
      pts.push(
        new THREE.Vector3(
          Math.cos(a) * this.ECCENTRIC_THROW,
          5.08,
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
      new THREE.SphereGeometry(0.028, 12, 10),
      new THREE.MeshBasicMaterial({ color: 0xff5a3c })
    );
    this.orbitLaserDot.position.set(this.ECCENTRIC_THROW, 5.08, 0);
    this.root.add(this.orbitLaserDot);

    this.root.add(this.rotatingDriveHub);
    this.root.add(this.pulleyStationaryCapHolder);

    for (const part of ROTEX_PARTS) {
      const entry = this.partMap.get(part.id);
      if (!entry) continue;
      entry.basePos.copy(entry.group.position);
      entry.explodeVec.set(...part.explodeOffset);
      entry.group.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          if (entry.sectionCaps.includes(mesh)) return;
          mesh.userData.partId = part.id;
          entry.meshes.push(mesh);
          entry.originalMats.set(mesh, mesh.material as THREE.Material);
        }
      });
    }

    this.applyVisibilityToggles();
  }

  private registerPartGroup(
    id: PartId,
    parent: THREE.Object3D = this.root,
    sectionShells: THREE.Mesh[] = [],
    sectionCaps: THREE.Mesh[] = []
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
      sectionCaps,
      originalMats: new Map()
    });
    return group;
  }

  /**
   * 13. Dudukan Housing Modif (flat square base plate with 4 corner holes + central rectangular cutout)
   *     + Pulley Box (smooth Ø316 mm OD / Ø277.62 mm ID vertical cylinder with single 85 mm × 104°
   *     belt-entry cutout window on the +X side starting 47 mm above the bottom face).
   */
  private buildDudukanAndCylindricalPulleyBox(): void {
    const shells: THREE.Mesh[] = [];
    const caps: THREE.Mesh[] = [];
    const grp = this.registerPartGroup('dudukan_housing', this.root, shells, caps);

    // 1. Flat Square Base Plate: 348 × 348 × 14 mm (y = 0.00..0.14)
    const plateShape = new THREE.Shape();
    const halfW = 1.74; // 348 mm square
    plateShape.moveTo(-halfW, -halfW);
    plateShape.lineTo(halfW, -halfW);
    plateShape.lineTo(halfW, halfW);
    plateShape.lineTo(-halfW, halfW);
    plateShape.closePath();

    // Rectangular central underside access cutout (per Drawing 2 Bottom View B6 & Iso A5)
    const cutout = new THREE.Path();
    const cx = 0.86; // 172 mm wide
    const cz = 1.22; // 244 mm long
    cutout.moveTo(-cx, -cz);
    cutout.lineTo(-cx, cz);
    cutout.lineTo(cx, cz);
    cutout.lineTo(cx, -cz);
    cutout.closePath();
    plateShape.holes.push(cutout);

    // 4 open corner anchor bolt holes (Ø18 mm)
    for (const [hx, hz] of [
      [-1.46, -1.46],
      [1.46, -1.46],
      [1.46, 1.46],
      [-1.46, 1.46]
    ]) {
      const h = new THREE.Path();
      h.absarc(hx, hz, 0.09, 0, Math.PI * 2, true);
      plateShape.holes.push(h);
    }

    // 2 diagonal dowel/locator holes (per Top View D6)
    for (const [dx, dz] of [
      [-1.18, 1.46],
      [1.18, -1.46]
    ]) {
      const dh = new THREE.Path();
      dh.absarc(dx, dz, 0.052, 0, Math.PI * 2, true);
      plateShape.holes.push(dh);
    }

    const baseGeo = new THREE.ExtrudeGeometry(plateShape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelSize: 0.008,
      bevelThickness: 0.008,
      bevelSegments: 2
    });
    baseGeo.rotateX(-Math.PI / 2);
    baseGeo.computeVertexNormals();

    const basePlate = new THREE.Mesh(baseGeo, this.materials.baseSteelPaint);
    basePlate.castShadow = true;
    basePlate.receiveShadow = true;
    grp.add(basePlate);
    shells.push(basePlate);

    // 2. Smooth Cylindrical Pulley Box (OD 316 mm = r 1.58, ID 277.62 mm = r 1.3881, y = 0.14..2.11)
    const rOut = 1.58;
    const rIn = 1.3881;

    // 2a. Lower 360° solid cylindrical skirt up to y = 0.47 (47 mm above bottom face)
    const lowerRing = new THREE.Mesh(
      makeAnnularRing(rOut, rIn, 0.33, 64, 0),
      this.materials.housingPaint
    );
    lowerRing.position.y = 0.14;
    lowerRing.castShadow = true;
    lowerRing.receiveShadow = true;
    grp.add(lowerRing);
    shells.push(lowerRing);

    // 2b. Middle C-arc cylinder wall (y = 0.47..1.32, height = 85 mm) with 104° open belt cutout on +X
    const halfWinRad = (52 * Math.PI) / 180;
    const midWindowedWall = new THREE.Mesh(
      makeAnnularArc(rOut, rIn, 0.85, halfWinRad, Math.PI * 2 - halfWinRad, 64),
      this.materials.housingPaint
    );
    midWindowedWall.position.y = 0.47;
    midWindowedWall.castShadow = true;
    midWindowedWall.receiveShadow = true;
    grp.add(midWindowedWall);
    shells.push(midWindowedWall);

    // 2c. Upper 360° solid cylindrical drum wall (y = 1.32..2.11, height = 79 mm; total drum height = 197 mm)
    const upperRing = new THREE.Mesh(
      makeAnnularRing(rOut, rIn, 0.79, 64, 0),
      this.materials.housingPaint
    );
    upperRing.position.y = 1.32;
    upperRing.castShadow = true;
    upperRing.receiveShadow = true;
    grp.add(upperRing);
    shells.push(upperRing);

    // Subtle curved riveted PT. ASAHIMAS nameplate hugging the cylindrical drum (-X/-Z quadrant)
    const plateArcGeo = new THREE.CylinderGeometry(
      rOut + 0.006,
      rOut + 0.006,
      0.32,
      20,
      1,
      true,
      Math.PI * 1.18,
      0.42
    );
    const nameplate = new THREE.Mesh(plateArcGeo, this.materials.nameplateMat);
    nameplate.position.y = 1.72;
    grp.add(nameplate);
    shells.push(nameplate);

    // Section A-A solid hatched cut caps on Z = 0
    const capLeftBase = makeSectionCapPolygon(
      [
        [-halfW, 0],
        [-cx, 0],
        [-cx, 0.14],
        [-halfW, 0.14]
      ],
      this.materials.sectionHatchMat
    );
    const capRightBase = makeSectionCapPolygon(
      [
        [cx, 0],
        [halfW, 0],
        [halfW, 0.14],
        [cx, 0.14]
      ],
      this.materials.sectionHatchMat
    );
    // Left (-X) continuous cylinder wall from y = 0.14 to 2.11
    const capLeftWall = makeSectionCapPolygon(
      [
        [-rOut, 0.14],
        [-rIn, 0.14],
        [-rIn, 2.11],
        [-rOut, 2.11]
      ],
      this.materials.sectionHatchMat
    );
    // Right (+X) notched cylinder wall: lower 0.14..0.47 and upper 1.32..2.11 (open 85 mm window in between!)
    const capRightLower = makeSectionCapPolygon(
      [
        [rIn, 0.14],
        [rOut, 0.14],
        [rOut, 0.47],
        [rIn, 0.47]
      ],
      this.materials.sectionHatchMat
    );
    const capRightUpper = makeSectionCapPolygon(
      [
        [rIn, 1.32],
        [rOut, 1.32],
        [rOut, 2.11],
        [rIn, 2.11]
      ],
      this.materials.sectionHatchMat
    );

    for (const c of [capLeftBase, capRightBase, capLeftWall, capRightLower, capRightUpper]) {
      c.visible = false;
      grp.add(c);
      caps.push(c);
    }
  }

  /**
   * 10. Shaft Driving Rotex Modif + 14. Pulley Driven (7-groove V-sheave behind 85 mm window)
   *     + 15. Stopper Pulley & Ulir Kiri (accessible through rectangular bottom cutout).
   */
  private buildLowerDriveShaftPulleyAndStopper(): void {
    // 10. Shaft Driving Rotex Modif (coaxial X=0, Z=0)
    const shaftGrp = this.registerPartGroup('shaft_driving', this.rotatingDriveHub);
    const shaftPts: Array<[number, number]> = [
      [0, 0.34],
      [0.14, 0.34], // Bottom LH threaded stopper stub ("ulir kiri")
      [0.16, 0.36],
      [0.16, 0.51],
      [0.25, 0.53], // Ø50.0 mm Pulley Driven hub seat
      [0.25, 1.38],
      [0.28, 1.4], // Lower bearing shoulder spacer
      [0.28, 1.54],
      [0.25, 1.55], // Ø50.0 mm lower NF410 / SKF 6410 journal
      [0.25, 1.84],
      [0.31, 1.86], // Stepped internal spacer collar (38.81 / 51.05 mm)
      [0.31, 2.46],
      [0.25, 2.48], // Ø50.0 mm upper SKF 6410Z journal
      [0.25, 2.98],
      [0.38, 3.0], // Top drive flange head into Eccentric Coupling-1
      [0.38, 3.1],
      [0, 3.1]
    ];
    const shaftMesh = new THREE.Mesh(
      makeLatheFromPoints(shaftPts, 44),
      this.materials.hardenedShaft
    );
    shaftMesh.castShadow = true;
    shaftGrp.add(shaftMesh);

    const driveKey = new THREE.Mesh(
      new THREE.BoxGeometry(0.065, 0.72, 0.075),
      this.materials.chromeBearing
    );
    driveKey.position.set(0.245, 0.94, 0);
    shaftGrp.add(driveKey);

    const lhThread = buildHelicalThread(0.162, 0.14, 5, true, this.materials.oxideBolt);
    lhThread.position.y = 0.36;
    shaftGrp.add(lhThread);

    // 14. Pulley Driven (Ø244 mm = r 1.22, y = 0.52..1.37 = 85 mm tall, 7 crisp V-grooves)
    const pulleyShells: THREE.Mesh[] = [];
    const pulleyCaps: THREE.Mesh[] = [];
    const pulleyGrp = this.registerPartGroup(
      'pulley_driven',
      this.rotatingDriveHub,
      pulleyShells,
      pulleyCaps
    );

    const rimBot = 0.52;
    const rimTop = 1.37;
    const rimH = rimTop - rimBot; // 0.85 (85 mm)
    const grooveCount = 7;
    const pitch = (rimH - 0.08) / grooveCount;

    const pulleyPts: Array<[number, number]> = [
      [0.25, rimBot + 0.02],
      [0.45, rimBot + 0.02], // 32.12 mm central hub face
      [0.45, rimBot + 0.246], // 24.63 mm recessed web pocket
      [0.98, rimBot + 0.246],
      [1.02, rimBot],
      [1.22, rimBot]
    ];

    for (let g = 0; g < grooveCount; g++) {
      const gy0 = rimBot + 0.04 + g * pitch;
      const gyMid = gy0 + pitch * 0.44;
      const gy1 = gy0 + pitch * 0.88;
      pulleyPts.push([1.22, gy0]);
      pulleyPts.push([1.08, gyMid]);
      pulleyPts.push([1.22, gy1]);
    }

    pulleyPts.push(
      [1.22, rimTop],
      [1.02, rimTop],
      [0.98, rimTop - 0.246],
      [0.45, rimTop - 0.246],
      [0.45, rimTop - 0.02],
      [0.25, rimTop - 0.02],
      [0.25, rimBot + 0.02]
    );

    const pulleyMesh = new THREE.Mesh(
      makeLatheFromPoints(pulleyPts, 60),
      this.materials.pulleyCastIron
    );
    pulleyMesh.castShadow = true;
    pulleyMesh.receiveShadow = true;
    pulleyGrp.add(pulleyMesh);
    pulleyShells.push(pulleyMesh);

    // Stationary Z=0 Section A-A hatched caps for the axisymmetric Pulley Driven!
    const rightCapPts: Array<[number, number]> = pulleyPts
      .slice(0, -1)
      .map(([r, y]): [number, number] => [r, y]);
    const leftCapPts: Array<[number, number]> = pulleyPts
      .slice(0, -1)
      .map(([r, y]): [number, number] => [-r, y])
      .reverse();
    const pCapR = makeSectionCapPolygon(rightCapPts, this.materials.sectionHatchMat);
    const pCapL = makeSectionCapPolygon(leftCapPts, this.materials.sectionHatchMat);
    pCapR.visible = false;
    pCapL.visible = false;
    this.pulleyStationaryCapHolder.add(pCapR, pCapL);
    pulleyCaps.push(pCapR, pCapL);

    // Optional toggleable B-section rubber V-belts
    for (let g = 0; g < grooveCount; g++) {
      const gyMid = rimBot + 0.04 + g * pitch + pitch * 0.44;
      const belt = new THREE.Mesh(
        new THREE.TorusGeometry(1.16, 0.036, 10, 52),
        this.materials.rubberBelt
      );
      belt.rotation.x = Math.PI / 2;
      belt.position.y = gyMid;
      belt.visible = false;
      pulleyGrp.add(belt);
      pulleyShells.push(belt);
      this.vBeltMeshes.push(belt);
    }

    // 15. Stopper Pulley & Ulir Kiri (4-bolt circular bottom retaining plate + central LH hex bolt)
    const stopperGrp = this.registerPartGroup('stopper_pulley', this.rotatingDriveHub);
    const stopperPlate = new THREE.Mesh(
      makeAnnularRing(0.64, 0.16, 0.09, 44, 0.005),
      this.materials.machinedSteel
    );
    stopperPlate.position.y = 0.43;
    stopperPlate.castShadow = true;
    stopperGrp.add(stopperPlate);

    // 4 bottom socket screws matching Drawing 2 Bottom View (B6) & Underside Iso (A5)
    addHexBoltCircle(
      stopperGrp,
      4,
      0.44,
      0.43,
      0.04,
      0.042,
      this.materials.oxideBolt,
      undefined,
      Math.PI / 4,
      true,
      true
    );

    const lhWasher = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.28, 0.025, 28),
      this.materials.chromeBearing
    );
    lhWasher.position.y = 0.415;
    stopperGrp.add(lhWasher);

    const lhBoltHead = new THREE.Mesh(
      new THREE.CylinderGeometry(0.21, 0.21, 0.095, 6),
      this.materials.oxideBolt
    );
    lhBoltHead.position.y = 0.355;
    lhBoltHead.castShadow = true;
    stopperGrp.add(lhBoltHead);
  }

  /**
   * 12. House Bearing Modif Rotex ("flange modifikasi", 68-72 / 42 mm drop INSIDE upper Pulley Box)
   *     + Lower Bearing NF410 / SKF 6410 + 11. Cover 1.
   */
  private buildInternalLowerBearingPedestal(): void {
    const modShells: THREE.Mesh[] = [];
    const modCaps: THREE.Mesh[] = [];
    const modGrp = this.registerPartGroup('house_bearing_modif', this.root, modShells, modCaps);

    // Internal flanged diaphragm piloting inside Ø277.62 mm (r = 1.387) Pulley Box beneath Tutup Box
    const modProfile: Array<[number, number]> = [
      [0.36, 2.11],
      [1.386, 2.11],
      [1.386, 1.96],
      [0.84, 1.96],
      [0.84, 1.54], // 68-72 mm drop from top deck
      [0.55, 1.54], // Ø110 mm bore for NF410 / SKF 6410 (42 mm pocket)
      [0.55, 1.83],
      [0.36, 1.83],
      [0.36, 2.11]
    ];
    const modMesh = new THREE.Mesh(
      makeLatheFromPoints(modProfile, 56),
      this.materials.machinedSteel
    );
    modMesh.castShadow = true;
    modGrp.add(modMesh);
    modShells.push(modMesh);

    const modCapR = makeSectionCapPolygon(
      modProfile.slice(0, -1),
      this.materials.sectionHatchMat
    );
    const modCapL = makeSectionCapPolygon(
      modProfile
        .slice(0, -1)
        .map(([r, y]) => [-r, y] as [number, number])
        .reverse(),
      this.materials.sectionHatchMat
    );
    modCapR.visible = false;
    modCapL.visible = false;
    modGrp.add(modCapR, modCapL);
    modCaps.push(modCapR, modCapL);

    // Lower Bearing NF410 / SKF 6410 (50 × 110 × 27 mm) seated inside internal pedestal
    const nf410 = buildPrecisionBearing({
      boreR: 0.25,
      outerR: 0.55,
      width: 0.27,
      kind: 'nf410_roller',
      outerRaceMat: this.materials.eccentricSteel,
      innerRaceMat: this.materials.chromeBearing,
      cageMat: this.materials.brassCage,
      shieldMat: this.materials.bearingShield
    });
    nf410.group.position.y = 1.685;
    modGrp.add(nf410.group);
    modShells.push(nf410.outerMesh);
    this.bearingCages.push({ grp: nf410.cageGroup, ratio: 0.42 });

    // 11. Cover 1 (annular lower bearing retainer cap clamped underneath House Bearing Modif)
    const c1Shells: THREE.Mesh[] = [];
    const c1Caps: THREE.Mesh[] = [];
    const c1Grp = this.registerPartGroup('cover_1', this.root, c1Shells, c1Caps);
    const c1Mesh = new THREE.Mesh(
      makeAnnularRing(0.84, 0.285, 0.09, 48, 0.005),
      this.materials.housingPaint
    );
    c1Mesh.position.y = 1.45;
    c1Grp.add(c1Mesh);
    c1Shells.push(c1Mesh);

    addHexBoltCircle(
      c1Grp,
      6,
      0.7,
      1.45,
      0.038,
      0.04,
      this.materials.oxideBolt,
      undefined,
      0,
      true,
      true
    );

    const c1CapL = makeSectionCapPolygon(
      [
        [-0.84, 1.45],
        [-0.285, 1.45],
        [-0.285, 1.54],
        [-0.84, 1.54]
      ],
      this.materials.sectionHatchMat
    );
    const c1CapR = makeSectionCapPolygon(
      [
        [0.285, 1.45],
        [0.84, 1.45],
        [0.84, 1.54],
        [0.285, 1.54]
      ],
      this.materials.sectionHatchMat
    );
    c1CapL.visible = false;
    c1CapR.visible = false;
    c1Grp.add(c1CapL, c1CapR);
    c1Caps.push(c1CapL, c1CapR);
  }

  /**
   * 8. Tutup Box (Ø330 mm circular lid capping Ø316 mm drum)
   *    + 7. Housing 2 (concentric R90 = Ø180 mm upper bearing turret + SKF 6410Z)
   *    + 9. Cover (Ø180 mm bolted upper retainer cap).
   */
  private buildTutupBoxAndUpperTurret(): void {
    // 8. Tutup Box (y = 2.11..2.27, slight outer flange lip Ø330 mm = r 1.65 per C6 & Iso A6)
    const tutupShells: THREE.Mesh[] = [];
    const tutupCaps: THREE.Mesh[] = [];
    const tutupGrp = this.registerPartGroup('tutup_box', this.root, tutupShells, tutupCaps);

    const tutupProfile: Array<[number, number]> = [
      [0.42, 2.11],
      [1.65, 2.11],
      [1.65, 2.27],
      [0.42, 2.27],
      [0.42, 2.11]
    ];
    const tutupMesh = new THREE.Mesh(
      makeLatheFromPoints(tutupProfile, 60),
      this.materials.housingPaint
    );
    tutupMesh.castShadow = true;
    tutupMesh.receiveShadow = true;
    tutupGrp.add(tutupMesh);
    tutupShells.push(tutupMesh);

    // Outer 8× M12 socket cap screws into Pulley Box wall + Inner 6× M10 screws into Flange Modifikasi
    addHexBoltCircle(tutupGrp, 8, 1.48, 2.27, 0.052, 0.048, this.materials.oxideBolt, undefined, 0, true);
    addHexBoltCircle(
      tutupGrp,
      6,
      1.22,
      2.27,
      0.044,
      0.042,
      this.materials.oxideBolt,
      undefined,
      Math.PI / 6,
      true
    );

    const tCapL = makeSectionCapPolygon(
      [
        [-1.65, 2.11],
        [-0.42, 2.11],
        [-0.42, 2.27],
        [-1.65, 2.27]
      ],
      this.materials.sectionHatchMat
    );
    const tCapR = makeSectionCapPolygon(
      [
        [0.42, 2.11],
        [1.65, 2.11],
        [1.65, 2.27],
        [0.42, 2.27]
      ],
      this.materials.sectionHatchMat
    );
    tCapL.visible = false;
    tCapR.visible = false;
    tutupGrp.add(tCapL, tCapR);
    tutupCaps.push(tCapL, tCapR);

    // 7. Housing 2 (Ø216 mm base flange -> R90 = Ø180 mm smooth cylindrical barrel, y = 2.27..2.86)
    const h2Shells: THREE.Mesh[] = [];
    const h2Caps: THREE.Mesh[] = [];
    const h2Grp = this.registerPartGroup('housing_2', this.root, h2Shells, h2Caps);

    const h2Profile: Array<[number, number]> = [
      [0.42, 2.27],
      [1.08, 2.27],
      [1.08, 2.41],
      [0.9, 2.41], // Exact R90 (Ø180 mm) barrel per Drawing 1!
      [0.9, 2.86],
      [0.65, 2.86], // Ø130 mm bore for SKF 6410Z
      [0.65, 2.47],
      [0.42, 2.47],
      [0.42, 2.27]
    ];
    const h2Mesh = new THREE.Mesh(makeLatheFromPoints(h2Profile, 56), this.materials.housingPaint);
    h2Mesh.castShadow = true;
    h2Mesh.receiveShadow = true;
    h2Grp.add(h2Mesh);
    h2Shells.push(h2Mesh);

    addHexBoltCircle(h2Grp, 6, 0.98, 2.41, 0.044, 0.044, this.materials.oxideBolt, undefined, 0, true);

    const h2CapR = makeSectionCapPolygon(h2Profile.slice(0, -1), this.materials.sectionHatchMat);
    const h2CapL = makeSectionCapPolygon(
      h2Profile
        .slice(0, -1)
        .map(([r, y]) => [-r, y] as [number, number])
        .reverse(),
      this.materials.sectionHatchMat
    );
    h2CapR.visible = false;
    h2CapL.visible = false;
    h2Grp.add(h2CapR, h2CapL);
    h2Caps.push(h2CapR, h2CapL);

    // Upper Bearing SKF 6410Z (50 × 130 × 31 mm)
    const b6410z = buildPrecisionBearing({
      boreR: 0.25,
      outerR: 0.65,
      width: 0.31,
      kind: '6410z_ball',
      outerRaceMat: this.materials.eccentricSteel,
      innerRaceMat: this.materials.chromeBearing,
      cageMat: this.materials.brassCage,
      shieldMat: this.materials.bearingShield
    });
    b6410z.group.position.y = 2.66;
    h2Grp.add(b6410z.group);
    h2Shells.push(b6410z.outerMesh);
    this.bearingCages.push({ grp: b6410z.cageGroup, ratio: 0.44 });

    // 9. Cover (Ø180 mm = R90 circular bearing retainer cap, y = 2.86..2.98)
    const cTopShells: THREE.Mesh[] = [];
    const cTopCaps: THREE.Mesh[] = [];
    const cTopGrp = this.registerPartGroup('cover_top', this.root, cTopShells, cTopCaps);

    const cTopProfile: Array<[number, number]> = [
      [0.275, 2.86],
      [0.9, 2.86],
      [0.9, 2.98],
      [0.275, 2.98],
      [0.275, 2.86]
    ];
    const cTopMesh = new THREE.Mesh(
      makeLatheFromPoints(cTopProfile, 56),
      this.materials.machinedSteel
    );
    cTopMesh.castShadow = true;
    cTopGrp.add(cTopMesh);
    cTopShells.push(cTopMesh);

    addHexBoltCircle(
      cTopGrp,
      6,
      0.77,
      2.98,
      0.042,
      0.044,
      this.materials.oxideBolt,
      undefined,
      Math.PI / 6,
      true
    );

    const ctCapL = makeSectionCapPolygon(
      [
        [-0.9, 2.86],
        [-0.275, 2.86],
        [-0.275, 2.98],
        [-0.9, 2.98]
      ],
      this.materials.sectionHatchMat
    );
    const ctCapR = makeSectionCapPolygon(
      [
        [0.275, 2.86],
        [0.9, 2.86],
        [0.9, 2.98],
        [0.275, 2.98]
      ],
      this.materials.sectionHatchMat
    );
    ctCapL.visible = false;
    ctCapR.visible = false;
    cTopGrp.add(ctCapL, ctCapR);
    cTopCaps.push(ctCapL, ctCapR);
  }

  /**
   * Coaxial-exterior / eccentric-bore upper turret:
   * 5. Eccentric Coupling-1 + 2. Eccentric Coupling-2 + 4. Pivot Bearing (SKF 1310Z)
   * + 3. Pivot Rotex (tutup atas) + 6. Special Nut (KM10) + 1. Taper Shaft (Ø50 -> 36.84).
   */
  private buildEccentricCouplingsAndTaperHead(): void {
    // 5. Eccentric Coupling-1 (pulley eccentric bawah: pure coaxial Ø152 mm cylinder, y = 3.00..3.30)
    const c1Shells: THREE.Mesh[] = [];
    const c1Grp = this.registerPartGroup('eccentric_coupling_1', this.rotatingDriveHub, c1Shells);

    const c1Mesh = new THREE.Mesh(
      makeAnnularRing(0.76, 0.24, 0.3, 56, 0.006),
      this.materials.eccentricSteel
    );
    c1Mesh.position.y = 3.0;
    c1Mesh.castShadow = true;
    c1Grp.add(c1Mesh);
    c1Shells.push(c1Mesh);

    addHexBoltCircle(c1Grp, 6, 0.62, 3.3, 0.034, 0.032, this.materials.oxideBolt, undefined, 0, true);

    // 2. Eccentric Coupling-2 (pulley eccentric atas: coaxial Ø148 mm cylinder with +14 mm offset Ø110 mm bore!)
    const c2Shells: THREE.Mesh[] = [];
    const c2Grp = this.registerPartGroup('eccentric_coupling_2', this.rotatingDriveHub, c2Shells);

    const c2Sleeve = new THREE.Mesh(
      makeEccentricBoreCylinder(0.74, 0.55, this.ECCENTRIC_THROW, 0.36, 56, 0.006),
      this.materials.machinedSteel
    );
    c2Sleeve.position.y = 3.3;
    c2Sleeve.castShadow = true;
    c2Grp.add(c2Sleeve);
    c2Shells.push(c2Sleeve);

    // Eccentric floor seat ring supporting Pivot Bearing inside Coupling-2
    const c2Seat = new THREE.Mesh(
      makeEccentricBoreCylinder(0.555, 0.29, 0, 0.045, 48, 0),
      this.materials.eccentricSteel
    );
    c2Seat.position.set(this.ECCENTRIC_THROW, 3.3, 0);
    c2Grp.add(c2Seat);
    c2Shells.push(c2Seat);

    // Eccentric Pivot Carrier at X = +ECCENTRIC_THROW (0.14)
    this.eccentricPivotOrigin.position.set(this.ECCENTRIC_THROW, 0, 0);
    this.rotatingDriveHub.add(this.eccentricPivotOrigin);

    // 4. Pivot Bearing (SKF 1310Z / 6310, 50 × 110 × 27 mm)
    const pbShells: THREE.Mesh[] = [];
    const pbGrp = this.registerPartGroup('pivot_bearing', this.eccentricPivotOrigin, pbShells);
    const pivotBearing = buildPrecisionBearing({
      boreR: 0.25,
      outerR: 0.55,
      width: 0.27,
      kind: '1310z_self_aligning',
      outerRaceMat: this.materials.eccentricSteel,
      innerRaceMat: this.materials.chromeBearing,
      cageMat: this.materials.brassCage,
      shieldMat: this.materials.bearingShield
    });
    pivotBearing.group.position.y = 3.49;
    pbGrp.add(pivotBearing.group);
    pbShells.push(pivotBearing.outerMesh);
    this.bearingCages.push({ grp: pivotBearing.cageGroup, ratio: -0.45 });

    // 3. Pivot Rotex Simplified (coaxial Ø148 mm top retainer cover with eccentric bore + Ø60 seal collar)
    const pRotexShells: THREE.Mesh[] = [];
    // Attach to rotatingDriveHub so outer rim stays coaxial with Coupling-2!
    const pRotexGrp = this.registerPartGroup('pivot_rotex', this.rotatingDriveHub, pRotexShells);

    const topCapPlate = new THREE.Mesh(
      makeEccentricBoreCylinder(0.74, 0.258, this.ECCENTRIC_THROW, 0.085, 56, 0.005),
      this.materials.housingPaint
    );
    topCapPlate.position.y = 3.66;
    topCapPlate.castShadow = true;
    pRotexGrp.add(topCapPlate);
    pRotexShells.push(topCapPlate);

    // Raised Ø60 mm (r = 0.30) dust seal collar around eccentric Taper Shaft
    const sealCollar = new THREE.Mesh(
      makeAnnularRing(0.3, 0.256, 0.06, 44, 0.004),
      this.materials.machinedSteel
    );
    sealCollar.position.set(this.ECCENTRIC_THROW, 3.745, 0);
    pRotexGrp.add(sealCollar);
    pRotexShells.push(sealCollar);

    // 6× M8 socket cap screws around top perimeter (exact match to Iso A6 & Top View D6)
    addHexBoltCircle(
      pRotexGrp,
      6,
      0.64,
      3.745,
      0.032,
      0.036,
      this.materials.oxideBolt,
      undefined,
      0,
      true
    );

    // Orbital Taper Shaft carrier (maintains screen-box non-spinning orientation while orbiting!)
    this.eccentricPivotOrigin.add(this.taperShaftGroup);

    // 6. Special Nut Simplified (4-slot KM10 precision locknut + MB lock washer)
    const sNutGrp = this.registerPartGroup('special_nut', this.taperShaftGroup);
    const lockNut = buildSlottedLockNut(
      0.248,
      0.34,
      0.1,
      this.materials.oxideBolt,
      this.materials.chromeBearing
    );
    lockNut.position.y = 3.805;
    sNutGrp.add(lockNut);

    // 1. Taper Shaft Simplified (Ø50 journal -> M50 thread -> Ø50 to 36.84 conical taper -> clean stepped tang)
    const tShaftGrp = this.registerPartGroup('taper_shaft', this.taperShaftGroup);
    const taperPts: Array<[number, number]> = [
      [0, 3.33],
      [0.24, 3.33],
      [0.25, 3.35], // Ø50.0 mm bearing seat inside 1310Z
      [0.25, 3.8],
      [0.246, 3.81], // M50 × 1.5 fine locknut thread zone
      [0.246, 3.94],
      [0.25, 3.96], // Base of conical taper (Ø50.0 mm)
      [0.1842, 4.76], // Top of conical taper (exact 36.84 mm diameter)
      [0.145, 4.78], // Clean stepped cylindrical spanner/puller tang (per C6 & Iso A6)
      [0.145, 4.94],
      [0.125, 4.96],
      [0.035, 4.96],
      [0, 4.93] // Precision lathe center-drill dimple
    ];
    const taperMesh = new THREE.Mesh(
      makeLatheFromPoints(taperPts, 48),
      this.materials.hardenedShaft
    );
    taperMesh.castShadow = true;
    tShaftGrp.add(taperMesh);

    const nutThreads = buildHelicalThread(0.248, 0.12, 4, false, this.materials.machinedSteel);
    nutThreads.position.y = 3.815;
    tShaftGrp.add(nutThreads);

    // Flush inlaid feather key along conical taper surface
    const taperKey = new THREE.Mesh(
      new THREE.BoxGeometry(0.048, 0.54, 0.052),
      this.materials.chromeBearing
    );
    taperKey.position.set(0.212, 4.36, 0);
    taperKey.rotation.z = 0.082;
    taperKey.castShadow = true;
    tShaftGrp.add(taperKey);
  }

  public setTheme(theme: FinishTheme): void {
    this.state.finishTheme = theme;
    this.materials.setTheme(theme);
  }

  public setViewMode(mode: ViewMode): void {
    this.state.viewMode = mode;
    const prevSelected = this.state.selectedPart;
    this.clearHighlightClones();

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

    this.applyVisibilityToggles();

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

    for (const belt of this.vBeltMeshes) {
      belt.visible = this.state.beltsVisible;
    }

    const isolated = this.state.isolatedPart;
    const showCaps = this.state.viewMode === 'section_aa';
    for (const [id, entry] of this.partMap.entries()) {
      const partVis = isolated === null || isolated === id;
      entry.group.visible = partVis;
      for (const cap of entry.sectionCaps) {
        cap.visible = showCaps && partVis;
      }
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
    for (const entry of this.partMap.values()) {
      const tx = entry.basePos.x + entry.explodeVec.x * this.state.explodeRatio;
      const ty = entry.basePos.y + entry.explodeVec.y * this.state.explodeRatio;
      const tz = entry.basePos.z + entry.explodeVec.z * this.state.explodeRatio;
      entry.group.position.x += (tx - entry.group.position.x) * Math.min(1, dt * 10);
      entry.group.position.y += (ty - entry.group.position.y) * Math.min(1, dt * 10);
      entry.group.position.z += (tz - entry.group.position.z) * Math.min(1, dt * 10);
    }

    // Sync stationary Pulley Driven section cap with pulley's exploded Y position
    const pulleyEntry = this.partMap.get('pulley_driven');
    if (pulleyEntry) {
      this.pulleyStationaryCapHolder.position.y = pulleyEntry.group.position.y;
    }

    if (this.state.running) {
      const omega = (this.state.rpm / 60) * Math.PI * 2;
      this.driveAngle += omega * dt * 0.28;
      this.rotatingDriveHub.rotation.y = this.driveAngle;
      this.taperShaftGroup.rotation.y = -this.driveAngle;

      for (const c of this.bearingCages) {
        c.grp.rotation.y = this.driveAngle * c.ratio;
      }

      this.orbitLaserDot.position.set(
        Math.cos(-this.driveAngle) * this.ECCENTRIC_THROW,
        5.08,
        Math.sin(-this.driveAngle) * this.ECCENTRIC_THROW
      );
    }
  }
}
