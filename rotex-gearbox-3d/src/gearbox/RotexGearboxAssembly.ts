import * as THREE from 'three';
import { PARTS_BY_ID, ROTEX_PARTS, type PartId } from '../data/partsData';
import { MaterialLibrary, type FinishTheme } from '../scene/materials';
import {
  addHexBoltCircle,
  buildHelicalThread,
  buildLAngleMountingSkid,
  buildPrecisionBearing,
  buildSlottedLockNut,
  makeAnnularArc,
  makeAnnularRing,
  makeCrossBoredCylinder,
  makeEccentricBoreCylinder,
  makeFourEarCircularLid,
  makeLatheFromPoints,
  makeSectionCapPolygon,
  makeWeldedCylinderEar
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
  alignedOnlyCaps: THREE.Mesh[];
  originalMats: Map<THREE.Mesh, THREE.Material>;
}

/**
 * 1:1 Metric CAD Digital Twin of PT. ASAHIMAS FLAT GLASS, Tbk Rotex Gearbox
 * Reconstructed directly from vector CAD drawings:
 *  - Drawing 1: SECTION A-A (Scale 1:5, 17/01/2013, Mat: SS41, ISYROF M.)
 *  - Drawing 2: 2D Assy Rotex (Scale 1:20, BOM Items 1–15, Top/Front/Bottom/Iso views)
 *
 * Exact scale: 1 Three.js unit = 100.0 mm (0.01 unit = 1.0 mm).
 * Datum Y = 0.00: bottom face of 470×470×16 mm Dudukan square base plate (L-skids extend to Y = -0.50).
 * Primary input drive axis: X = 0, Z = 0.
 * Upper eccentric turret offset: X = +0.2073 (+20.73 mm throw -> 41.46 mm gyratory orbit diameter).
 */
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
  private readonly collarStationaryCapHolder = new THREE.Group();
  private readonly vBeltMeshes: THREE.Mesh[] = [];
  private readonly bearingCages: Array<{ grp: THREE.Group; ratio: number }> = [];
  private readonly highlightClones: THREE.Material[] = [];
  private readonly orbitTrailMesh: THREE.LineLoop;
  private readonly orbitLaserDot: THREE.Mesh;

  private driveAngle = 0;
  // Exact 20.73 mm eccentric offset measured from 1:5 CAD vector coordinates
  public readonly ECCENTRIC_THROW = 0.2073;

  constructor() {
    this.buildDudukanAndPulleyBox();
    this.buildDriveShaftPulleyAndStopper();
    this.buildMidDeckBearingPedestal();
    this.buildTutupBoxAndUpperHousing2();
    this.buildEccentricTurretAndTaperShaft();

    // Gyratory orbital path indicator above the Ø36.84 mm Taper Shaft top stud (Y = 7.00 = 700 mm)
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i < 64; i++) {
      const a = (i / 64) * Math.PI * 2;
      pts.push(
        new THREE.Vector3(
          Math.cos(a) * this.ECCENTRIC_THROW,
          7.0,
          Math.sin(a) * this.ECCENTRIC_THROW
        )
      );
    }
    const orbitGeo = new THREE.BufferGeometry().setFromPoints(pts);
    const orbitMat = new THREE.LineBasicMaterial({
      color: 0xff5a3c,
      transparent: true,
      opacity: 0.8
    });
    this.orbitTrailMesh = new THREE.LineLoop(orbitGeo, orbitMat);
    this.root.add(this.orbitTrailMesh);

    this.orbitLaserDot = new THREE.Mesh(
      new THREE.SphereGeometry(0.032, 12, 10),
      new THREE.MeshBasicMaterial({ color: 0xff5a3c })
    );
    this.orbitLaserDot.position.set(this.ECCENTRIC_THROW, 7.0, 0);
    this.root.add(this.orbitLaserDot);

    this.root.add(this.rotatingDriveHub);
    this.root.add(this.pulleyStationaryCapHolder);
    this.root.add(this.collarStationaryCapHolder);

    for (const part of ROTEX_PARTS) {
      const entry = this.partMap.get(part.id);
      if (!entry) continue;
      entry.basePos.copy(entry.group.position);
      entry.explodeVec.set(...part.explodeOffset);
      entry.group.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          if (entry.sectionCaps.includes(mesh) || entry.alignedOnlyCaps.includes(mesh)) return;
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
    sectionCaps: THREE.Mesh[] = [],
    alignedOnlyCaps: THREE.Mesh[] = []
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
      alignedOnlyCaps,
      originalMats: new Map()
    });
    return group;
  }

  /**
   * 13. Dudukan Housing Modif ("pulley box"):
   *   - 470 × 470 × 16 mm square base plate (Y = 0.00..0.16) with central Ø115.7 mm circular hole,
   *     4 corner anchor holes (Ø22 mm at ±195 mm), and 4 inner mounting holes.
   *   - 2 parallel L 50×50×6 mm (280 mm long, R10 rounded bottom corners) structural angle-iron skids
   *     welded underneath at Z = ±150 mm (Y = -0.50..0.00).
   *   - Cylindrical Pulley Box drum: Ø459 mm OD (r = 2.295) × Ø435 mm ID (r = 2.173), height = 316 mm
   *     (Y = 0.16..3.32), with open +X belt-entry portal (280 mm wide × 150 mm tall from base top
   *     Y = 0.16 up to Y = 1.66 with R15 mm rounded upper corners).
   *   - Internal welded horizontal mid-height partition deck at Y = 1.79..1.91 (12 mm thick, 85 mm
   *     above shaft bottom Y = 0.94) + outer weld stiffener ring.
   *   - 4 diagonal 45° welded upper bolting ears (Y = 3.07..3.32) matching Tutup Box tabs.
   */
  private buildDudukanAndPulleyBox(): void {
    const shells: THREE.Mesh[] = [];
    const caps: THREE.Mesh[] = [];
    const grp = this.registerPartGroup('dudukan_housing', this.root, shells, caps);

    // 1. Square Base Plate: 470 × 470 × 16 mm (Y = 0.00..0.16)
    const plateShape = new THREE.Shape();
    const halfW = 2.35; // 470 mm square
    plateShape.moveTo(-halfW, -halfW);
    plateShape.lineTo(halfW, -halfW);
    plateShape.lineTo(halfW, halfW);
    plateShape.lineTo(-halfW, halfW);
    plateShape.closePath();

    // Central Ø115.7 mm circular access bore (per Bottom View B6, Bottom Iso A5 & Section A-A)
    const centerBoreR = 0.5786;
    const centerHole = new THREE.Path();
    centerHole.absarc(0, 0, centerBoreR, 0, Math.PI * 2, true);
    plateShape.holes.push(centerHole);

    // 4 corner anchor bolt holes (Ø22 mm at ±195, ±195 mm)
    for (const [hx, hz] of [
      [-1.95, -1.95],
      [1.95, -1.95],
      [1.95, 1.95],
      [-1.95, 1.95]
    ]) {
      const h = new THREE.Path();
      h.absarc(hx, hz, 0.11, 0, Math.PI * 2, true);
      plateShape.holes.push(h);
    }

    // 4 inner bolt holes around central Ø115.7 mm bore (per Bottom View B6 & Bottom Iso A5)
    for (const [ix, iz] of [
      [-0.68, -0.68],
      [0.68, -0.68],
      [0.68, 0.68],
      [-0.68, 0.68]
    ]) {
      const ih = new THREE.Path();
      ih.absarc(ix, iz, 0.055, 0, Math.PI * 2, true);
      plateShape.holes.push(ih);
    }

    const baseGeo = new THREE.ExtrudeGeometry(plateShape, {
      depth: 0.16,
      bevelEnabled: true,
      bevelSize: 0.007,
      bevelThickness: 0.007,
      bevelSegments: 2,
      curveSegments: 48
    });
    baseGeo.rotateX(-Math.PI / 2);
    baseGeo.computeVertexNormals();

    const basePlate = new THREE.Mesh(baseGeo, this.materials.baseSteelPaint);
    basePlate.castShadow = true;
    basePlate.receiveShadow = true;
    grp.add(basePlate);
    shells.push(basePlate);

    // 2. Two parallel L 50×50×6 mm (280 mm long) underside mounting skids at Z = ±1.50
    const rearSkid = buildLAngleMountingSkid(
      2.8,
      0.5,
      0.5,
      0.06,
      0.1,
      1,
      this.materials.baseSteelPaint
    );
    rearSkid.position.set(0, 0, -1.5);
    grp.add(rearSkid);
    rearSkid.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) shells.push(o as THREE.Mesh);
    });

    const frontSkid = buildLAngleMountingSkid(
      2.8,
      0.5,
      0.5,
      0.06,
      0.1,
      -1,
      this.materials.baseSteelPaint
    );
    frontSkid.position.set(0, 0, 1.5);
    grp.add(frontSkid);
    frontSkid.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) shells.push(o as THREE.Mesh);
    });

    // 3. Cylindrical Pulley Box Drum: Ø459 mm OD (r = 2.295), Ø435 mm ID (r = 2.173), height = 316 mm (Y = 0.16..3.32)
    const rOut = 2.295;
    const rIn = 2.173;
    // Open +X belt-entry portal: 280 mm chord width (halfAngle = asin(1.40 / 2.295) = 0.656 rad = 37.6°)
    // Straight portal sides from base plate top Y = 0.16 up to Y = 1.51, then R15 mm rounded corners to Y = 1.66
    const halfWinRad = Math.asin(1.4 / rOut);

    const lowerPortalWall = new THREE.Mesh(
      makeAnnularArc(rOut, rIn, 1.35, halfWinRad, Math.PI * 2 - halfWinRad, 72),
      this.materials.housingPaint
    );
    lowerPortalWall.position.y = 0.16;
    lowerPortalWall.castShadow = true;
    lowerPortalWall.receiveShadow = true;
    grp.add(lowerPortalWall);
    shells.push(lowerPortalWall);

    // Smooth R15 mm (0.15 unit) rounded upper corners of the +X belt portal (Y = 1.51..1.66)
    const filletSteps = 7;
    const filletR = 0.15;
    const dy = filletR / filletSteps;
    for (let s = 0; s < filletSteps; s++) {
      const t = (s + 0.5) / filletSteps; // 0..1 from Y=1.51 to Y=1.66
      const inset = filletR * (1 - Math.sqrt(Math.max(0, 1 - t * t)));
      const localHalfChord = Math.max(0.02, 1.4 - inset);
      const localHalfAng = Math.asin(Math.min(0.98, localHalfChord / rOut));
      const sliceMesh = new THREE.Mesh(
        makeAnnularArc(rOut, rIn, dy + 0.001, localHalfAng, Math.PI * 2 - localHalfAng, 64),
        this.materials.housingPaint
      );
      sliceMesh.position.y = 1.51 + s * dy;
      sliceMesh.castShadow = true;
      sliceMesh.receiveShadow = true;
      grp.add(sliceMesh);
      shells.push(sliceMesh);
    }

    // Solid 360° upper cylindrical drum wall above portal (Y = 1.66..3.32, height = 166 mm; total = 316 mm)
    const upperDrumWall = new THREE.Mesh(
      makeAnnularRing(rOut, rIn, 1.66, 72, 0),
      this.materials.housingPaint
    );
    upperDrumWall.position.y = 1.66;
    upperDrumWall.castShadow = true;
    upperDrumWall.receiveShadow = true;
    grp.add(upperDrumWall);
    shells.push(upperDrumWall);

    // 4. Internal Welded Horizontal Mid-Height Partition Deck (Y = 1.79..1.91, r = 0.5786..2.173)
    const midDeck = new THREE.Mesh(
      makeAnnularRing(rIn + 0.002, centerBoreR, 0.12, 68, 0),
      this.materials.housingPaint
    );
    midDeck.position.y = 1.79;
    midDeck.castShadow = true;
    midDeck.receiveShadow = true;
    grp.add(midDeck);
    shells.push(midDeck);

    // Perimeter weld backing ring shown in Section A-A at r = 1.59..2.07
    const deckWeldRing = new THREE.Mesh(
      makeAnnularRing(2.074, 1.592, 0.025, 56, 0),
      this.materials.machinedSteel
    );
    deckWeldRing.position.y = 1.775;
    grp.add(deckWeldRing);
    shells.push(deckWeldRing);

    // 5. Four Diagonal 45° Welded Upper Bolting Lugs (Y = 3.07..3.32) per Top View D6, Front C6 & Iso A6
    for (const ang of [Math.PI * 0.25, Math.PI * 0.75, Math.PI * 1.25, Math.PI * 1.75]) {
      const earMesh = new THREE.Mesh(
        makeWeldedCylinderEar(rOut, 2.61, 0.21, 0.065, 0.25, ang),
        this.materials.housingPaint
      );
      earMesh.position.y = 3.07;
      earMesh.castShadow = true;
      grp.add(earMesh);
      shells.push(earMesh);
    }

    // Curved riveted PT. ASAHIMAS nameplate on upper cylindrical drum (-X/-Z quadrant)
    const plateArcGeo = new THREE.CylinderGeometry(
      rOut + 0.007,
      rOut + 0.007,
      0.38,
      20,
      1,
      true,
      Math.PI * 1.18,
      0.38
    );
    const nameplate = new THREE.Mesh(plateArcGeo, this.materials.nameplateMat);
    nameplate.position.y = 2.62;
    grp.add(nameplate);
    shells.push(nameplate);

    // 6. Section A-A Solid 45°-Hatched Cut Caps on Z = 0
    const capLeftBase = makeSectionCapPolygon(
      [
        [-halfW, 0],
        [-centerBoreR, 0],
        [-centerBoreR, 0.16],
        [-halfW, 0.16]
      ],
      this.materials.sectionHatchMat
    );
    const capRightBase = makeSectionCapPolygon(
      [
        [centerBoreR, 0],
        [halfW, 0],
        [halfW, 0.16],
        [centerBoreR, 0.16]
      ],
      this.materials.sectionHatchMat
    );
    // Left (-X) continuous 316 mm cylinder wall (Y = 0.16..3.32)
    const capLeftWall = makeSectionCapPolygon(
      [
        [-rOut, 0.16],
        [-rIn, 0.16],
        [-rIn, 3.32],
        [-rOut, 3.32]
      ],
      this.materials.sectionHatchMat
    );
    // Right (+X) upper cylinder wall above 150 mm open belt portal (Y = 1.66..3.32)
    const capRightUpper = makeSectionCapPolygon(
      [
        [rIn, 1.66],
        [rOut, 1.66],
        [rOut, 3.32],
        [rIn, 3.32]
      ],
      this.materials.sectionHatchMat
    );
    // Internal Mid-Height Partition Deck caps (Y = 1.79..1.91)
    const capDeckLeft = makeSectionCapPolygon(
      [
        [-rIn, 1.79],
        [-centerBoreR, 1.79],
        [-centerBoreR, 1.91],
        [-rIn, 1.91]
      ],
      this.materials.sectionHatchMat
    );
    const capDeckRight = makeSectionCapPolygon(
      [
        [centerBoreR, 1.79],
        [rIn, 1.79],
        [rIn, 1.91],
        [centerBoreR, 1.91]
      ],
      this.materials.sectionHatchMat
    );

    for (const c of [
      capLeftBase,
      capRightBase,
      capLeftWall,
      capRightUpper,
      capDeckLeft,
      capDeckRight
    ]) {
      c.visible = false;
      grp.add(c);
      caps.push(c);
    }
  }

  /**
   * 10. Shaft Driving Rotex Modif ("shaft modifikasi" + Ø90 "collar" + "nut shaft", total length = 344 mm)
   * 14. Pulley Driven ("pulley", exact Ø277.62 mm OD, 5 V-grooves, 47 mm above base plate top)
   * 15. Stopper Pulley ("stopper plate" + "ulir kiri untuk stopper")
   */
  private buildDriveShaftPulleyAndStopper(): void {
    // 10. Shaft Driving Rotex Modif (Y = 0.940..4.380 -> exact 344.0 mm total length!)
    const shaftShells: THREE.Mesh[] = [];
    const shaftCaps: THREE.Mesh[] = [];
    const shaftGrp = this.registerPartGroup(
      'shaft_driving',
      this.rotatingDriveHub,
      shaftShells,
      shaftCaps
    );

    const shaftPts: Array<[number, number]> = [
      [0.055, 0.94], // Blind LH tapped hole mouth ("ulir kiri untuk stopper")
      [0.1232, 0.94], // Ø24.63 mm driven pulley hub journal
      [0.1232, 1.64],
      [0.1606, 1.64], // Ø32.12 mm intermediate step through mid-deck
      [0.1606, 1.984],
      [0.1941, 1.984], // Ø38.81 mm lower NF410 bearing seat
      [0.1941, 2.289],
      [0.2553, 2.289], // Ø51.05 mm heavy center spindle body
      [0.2553, 3.62],
      [0.1941, 3.62], // Ø38.81 mm upper SKF 6410Z bearing seat
      [0.1941, 3.99],
      [0.1827, 3.99], // Ø36.53 mm threaded upper drive journal
      [0.1827, 4.38],
      [0, 4.38]
    ];
    const shaftMesh = new THREE.Mesh(
      makeLatheFromPoints(shaftPts, 48),
      this.materials.hardenedShaft
    );
    shaftMesh.castShadow = true;
    shaftGrp.add(shaftMesh);

    // Parallel key on Ø24.63 mm pulley seat
    const pulleyKey = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.58, 0.055),
      this.materials.chromeBearing
    );
    pulleyKey.position.set(0.125, 1.29, 0);
    shaftGrp.add(pulleyKey);

    // Helical external threads on Ø36.53 mm upper journal (Y = 4.00..4.375)
    const upperShaftThreads = buildHelicalThread(
      0.184,
      0.36,
      9,
      false,
      this.materials.machinedSteel
    );
    upperShaftThreads.position.y = 4.005;
    shaftGrp.add(upperShaftThreads);

    // Ø90.0 mm Spacer Collar ("collar": Y = 2.910..3.230 -> exact 197.0 mm above shaft bottom 0.940!)
    const collarMesh = new THREE.Mesh(
      makeAnnularRing(0.45, 0.256, 0.32, 48, 0.005),
      this.materials.machinedSteel
    );
    collarMesh.position.y = 2.91;
    collarMesh.castShadow = true;
    shaftGrp.add(collarMesh);
    shaftShells.push(collarMesh);

    // Stationary Z=0 Section A-A hatched caps for axisymmetric Ø90 mm Collar
    const colCapL = makeSectionCapPolygon(
      [
        [-0.45, 2.91],
        [-0.256, 2.91],
        [-0.256, 3.23],
        [-0.45, 3.23]
      ],
      this.materials.sectionHatchMat
    );
    const colCapR = makeSectionCapPolygon(
      [
        [0.256, 2.91],
        [0.45, 2.91],
        [0.45, 3.23],
        [0.256, 3.23]
      ],
      this.materials.sectionHatchMat
    );
    colCapL.visible = false;
    colCapR.visible = false;
    this.collarStationaryCapHolder.add(colCapL, colCapR);
    shaftCaps.push(colCapL, colCapR);

    // "nut shaft" (Ø67.0 mm OD sleeve locknut threaded onto Ø36.53 mm top shaft inside Coupling-1)
    const nutShaftMesh = new THREE.Mesh(
      makeAnnularRing(0.335, 0.185, 0.36, 44, 0.004),
      this.materials.oxideBolt
    );
    nutShaftMesh.position.y = 4.015;
    nutShaftMesh.castShadow = true;
    shaftGrp.add(nutShaftMesh);

    // 14. Pulley Driven ("pulley": exact Ø277.62 mm OD = r 1.3881, Y = 0.630..1.640 = 47 mm above base top, 5 V-grooves)
    const pulleyShells: THREE.Mesh[] = [];
    const pulleyCaps: THREE.Mesh[] = [];
    const pulleyGrp = this.registerPartGroup(
      'pulley_driven',
      this.rotatingDriveHub,
      pulleyShells,
      pulleyCaps
    );

    const rimBot = 0.63; // 16 mm base + 47 mm clearance = 63 mm!
    const rimTop = 1.64; // 101 mm tall 5-groove V-sheave
    const rimH = rimTop - rimBot;
    const grooveCount = 5;
    const pitch = (rimH - 0.08) / grooveCount;

    // Exact asymmetric recessed web profile from 1:5 CAD vector coordinates
    const pulleyPts: Array<[number, number]> = [
      [0.124, 0.93], // Central Ø24.63 mm bore bottom face (clamped by stopper plate)
      [0.267, 0.93],
      [0.267, 1.021], // Lower recessed web cavity (Y = 0.63..1.021, r = 0.267..1.136)
      [1.136, 1.021],
      [1.136, rimBot],
      [1.3881, rimBot]
    ];

    for (let g = 0; g < grooveCount; g++) {
      const gy0 = rimBot + 0.04 + g * pitch;
      const gyMid = gy0 + pitch * 0.45;
      const gy1 = gy0 + pitch * 0.9;
      pulleyPts.push([1.3881, gy0]);
      pulleyPts.push([1.225, gyMid]);
      pulleyPts.push([1.3881, gy1]);
    }

    pulleyPts.push(
      [1.3881, rimTop],
      [1.136, rimTop],
      [1.136, 1.249], // Upper recessed web pocket (Y = 1.249..1.64, r = 0.475..1.136)
      [0.475, 1.249],
      [0.475, rimTop],
      [0.124, rimTop],
      [0.124, 0.93]
    );

    const pulleyMesh = new THREE.Mesh(
      makeLatheFromPoints(pulleyPts, 64),
      this.materials.pulleyCastIron
    );
    pulleyMesh.castShadow = true;
    pulleyMesh.receiveShadow = true;
    pulleyGrp.add(pulleyMesh);
    pulleyShells.push(pulleyMesh);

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

    // Optional toggleable 5× C-section rubber V-belts
    for (let g = 0; g < grooveCount; g++) {
      const gyMid = rimBot + 0.04 + g * pitch + pitch * 0.45;
      const belt = new THREE.Mesh(
        new THREE.TorusGeometry(1.315, 0.048, 10, 56),
        this.materials.rubberBelt
      );
      belt.rotation.x = Math.PI / 2;
      belt.position.y = gyMid;
      belt.visible = false;
      pulleyGrp.add(belt);
      pulleyShells.push(belt);
      this.vBeltMeshes.push(belt);
    }

    // 15. Stopper Pulley ("stopper plate" + "ulir kiri untuk stopper")
    const stopperShells: THREE.Mesh[] = [];
    const stopperAlignedCaps: THREE.Mesh[] = [];
    const stopperGrp = this.registerPartGroup(
      'stopper_pulley',
      this.rotatingDriveHub,
      stopperShells,
      [],
      stopperAlignedCaps
    );

    // Stepped cup-shaped stopper plate (OD Ø68.1 mm = r 0.3404, Y = 0.891..1.011)
    const stopperPts: Array<[number, number]> = [
      [0.065, 0.891],
      [0.3404, 0.891],
      [0.3404, 1.011],
      [0.256, 1.011],
      [0.256, 0.93],
      [0.065, 0.93],
      [0.065, 0.891]
    ];
    const stopperPlate = new THREE.Mesh(
      makeLatheFromPoints(stopperPts, 44),
      this.materials.machinedSteel
    );
    stopperPlate.castShadow = true;
    stopperGrp.add(stopperPlate);
    stopperShells.push(stopperPlate);

    // Left-hand ("ulir kiri") central locking bolt threading upward into blind hole in shaft bottom (Y = 0.89..1.34)
    const lhStud = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.055, 0.44, 18),
      this.materials.oxideBolt
    );
    lhStud.position.y = 1.11;
    stopperGrp.add(lhStud);

    const lhThread = buildHelicalThread(0.058, 0.36, 8, true, this.materials.oxideBolt);
    lhThread.position.y = 0.95;
    stopperGrp.add(lhThread);

    const lhBoltHead = new THREE.Mesh(
      new THREE.CylinderGeometry(0.105, 0.105, 0.065, 6),
      this.materials.oxideBolt
    );
    lhBoltHead.position.y = 0.858;
    lhBoltHead.castShadow = true;
    stopperGrp.add(lhBoltHead);

    addHexBoltCircle(
      stopperGrp,
      4,
      0.22,
      0.891,
      0.026,
      0.028,
      this.materials.flangeBoltMat,
      undefined,
      Math.PI / 4,
      true,
      true
    );

    const stCapR = makeSectionCapPolygon(stopperPts.slice(0, -1), this.materials.sectionHatchMat);
    const stCapL = makeSectionCapPolygon(
      stopperPts
        .slice(0, -1)
        .map(([r, y]) => [-r, y] as [number, number])
        .reverse(),
      this.materials.sectionHatchMat
    );
    stCapR.visible = false;
    stCapL.visible = false;
    stopperGrp.add(stCapR, stCapL);
    stopperAlignedCaps.push(stCapR, stCapL);
  }

  /**
   * 12. House Bearing Modif Rotex ("flange modifikasi" + "bearing NF410" / SKF 6410)
   *     Mounted ON TOP OF the Y = 1.91 internal mid-height partition deck inside Pulley Box!
   * 11. Cover 1 ("cover", bolted ON TOP OF flange modifikasi at Y = 2.36..2.621, 42 mm below collar!).
   */
  private buildMidDeckBearingPedestal(): void {
    const modShells: THREE.Mesh[] = [];
    const modCaps: THREE.Mesh[] = [];
    const modGrp = this.registerPartGroup('house_bearing_modif', this.root, modShells, modCaps);

    // Exact stepped profile from 1:5 CAD vector coordinates (Y = 1.91..2.36, base OD Ø248 mm, boss OD Ø163 mm)
    const modProfile: Array<[number, number]> = [
      [0.367, 1.91],
      [1.24, 1.91],
      [1.24, 2.11],
      [0.815, 2.11],
      [0.815, 2.36],
      [0.63, 2.36], // Ø126 mm bearing pocket bore
      [0.63, 1.97],
      [0.367, 1.97],
      [0.367, 1.91]
    ];
    const modMesh = new THREE.Mesh(
      makeLatheFromPoints(modProfile, 56),
      this.materials.machinedSteel
    );
    modMesh.castShadow = true;
    modGrp.add(modMesh);
    modShells.push(modMesh);

    // 6× M10 bolts securing Flange Modifikasi base flange onto mid-height partition deck
    addHexBoltCircle(
      modGrp,
      6,
      1.04,
      2.11,
      0.042,
      0.042,
      this.materials.flangeBoltMat,
      undefined,
      Math.PI / 6,
      true
    );

    const modCapR = makeSectionCapPolygon(modProfile.slice(0, -1), this.materials.sectionHatchMat);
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

    // Lower Bearing NF410 / SKF 6410 (Ø38.81 bore × Ø126 OD × 28 mm W, Y = 2.00..2.28)
    const nf410 = buildPrecisionBearing({
      boreR: 0.1941,
      outerR: 0.63,
      width: 0.28,
      kind: 'nf410_roller',
      outerRaceMat: this.materials.eccentricSteel,
      innerRaceMat: this.materials.chromeBearing,
      cageMat: this.materials.brassCage,
      shieldMat: this.materials.bearingShield
    });
    nf410.group.position.y = 2.14;
    modGrp.add(nf410.group);
    modShells.push(nf410.outerMesh);
    this.bearingCages.push({ grp: nf410.cageGroup, ratio: 0.42 });

    // 11. Cover 1 (stepped circular bearing retainer cap ON TOP OF House Bearing Modif: Y = 2.36..2.621)
    const c1Shells: THREE.Mesh[] = [];
    const c1Caps: THREE.Mesh[] = [];
    const c1Grp = this.registerPartGroup('cover_1', this.root, c1Shells, c1Caps);

    const c1Profile: Array<[number, number]> = [
      [0.261, 2.36],
      [0.815, 2.36],
      [0.815, 2.491], // 2.910 (collar) - 2.491 = 0.419 = exact 42 mm dimension!
      [0.368, 2.491],
      [0.368, 2.621], // Raised central seal boss
      [0.261, 2.621],
      [0.261, 2.36]
    ];
    const c1Mesh = new THREE.Mesh(
      makeLatheFromPoints(c1Profile, 52),
      this.materials.housingPaint
    );
    c1Mesh.castShadow = true;
    c1Grp.add(c1Mesh);
    c1Shells.push(c1Mesh);

    addHexBoltCircle(c1Grp, 6, 0.72, 2.491, 0.036, 0.036, this.materials.flangeBoltMat, undefined, 0, true);

    const c1CapR = makeSectionCapPolygon(c1Profile.slice(0, -1), this.materials.sectionHatchMat);
    const c1CapL = makeSectionCapPolygon(
      c1Profile
        .slice(0, -1)
        .map(([r, y]) => [-r, y] as [number, number])
        .reverse(),
      this.materials.sectionHatchMat
    );
    c1CapR.visible = false;
    c1CapL.visible = false;
    c1Grp.add(c1CapR, c1CapL);
    c1Caps.push(c1CapR, c1CapL);
  }

  /**
   * 8. Tutup Box (Ø459 mm top lid at Y = 3.32..3.40 = 340 mm datum, pilot spigot Y = 3.24..3.32, + 4 diagonal bolting ears)
   * 7. Housing 2 (Y = 3.14..3.93 -> exact 124 mm below 4.38, Ø254 base flange, Ø177 barrel + SKF 6410Z tutup atas)
   * 9. Cover (Ø158 mm upper bearing retainer ring at Y = 3.891..3.990)
   */
  private buildTutupBoxAndUpperHousing2(): void {
    // 8. Tutup Box
    const tutupShells: THREE.Mesh[] = [];
    const tutupCaps: THREE.Mesh[] = [];
    const tutupGrp = this.registerPartGroup('tutup_box', this.root, tutupShells, tutupCaps);

    // Top circular plate (Ø459 mm = r 2.295, thickness 8 mm: Y = 3.32..3.40) with 4 diagonal 45° rounded ears
    const lidGeo = makeFourEarCircularLid(2.295, 0.5786, 2.61, 0.21, 0.065, 0.08, 0.004);
    const lidMesh = new THREE.Mesh(lidGeo, this.materials.housingPaint);
    lidMesh.position.y = 3.32;
    lidMesh.castShadow = true;
    lidMesh.receiveShadow = true;
    tutupGrp.add(lidMesh);
    tutupShells.push(lidMesh);

    // Lower locating spigot ring piloting into Ø435 mm Pulley Box ID (r = 1.75..2.172, Y = 3.24..3.32)
    const spigotRing = new THREE.Mesh(
      makeAnnularRing(2.172, 1.75, 0.08, 64, 0),
      this.materials.machinedSteel
    );
    spigotRing.position.y = 3.24;
    tutupGrp.add(spigotRing);
    tutupShells.push(spigotRing);

    // 4× M12 hex bolts clamping the 4 diagonal Tutup Box ears onto the 4 Pulley Box lugs
    addHexBoltCircle(
      tutupGrp,
      4,
      2.4,
      3.4,
      0.055,
      0.052,
      this.materials.flangeBoltMat,
      this.materials.flangeWasherMat,
      Math.PI * 0.25,
      false
    );

    const tCapL = makeSectionCapPolygon(
      [
        [-2.295, 3.32],
        [-2.172, 3.32],
        [-2.172, 3.24],
        [-1.75, 3.24],
        [-1.75, 3.32],
        [-0.5786, 3.32],
        [-0.5786, 3.4],
        [-2.295, 3.4]
      ],
      this.materials.sectionHatchMat
    );
    const tCapR = makeSectionCapPolygon(
      [
        [0.5786, 3.32],
        [1.75, 3.32],
        [1.75, 3.24],
        [2.172, 3.24],
        [2.172, 3.32],
        [2.295, 3.32],
        [2.295, 3.4],
        [0.5786, 3.4]
      ],
      this.materials.sectionHatchMat
    );
    tCapL.visible = false;
    tCapR.visible = false;
    tutupGrp.add(tCapL, tCapR);
    tutupCaps.push(tCapL, tCapR);

    // 7. Housing 2 (lower lip Y = 3.140 -> 4.380 - 3.140 = exact 124.0 mm!, Ø254 base flange, Ø177.1 barrel)
    const h2Shells: THREE.Mesh[] = [];
    const h2Caps: THREE.Mesh[] = [];
    const h2Grp = this.registerPartGroup('housing_2', this.root, h2Shells, h2Caps);

    const h2Profile: Array<[number, number]> = [
      [0.405, 3.14], // Lower seal/pilot lip below Tutup Box (exact bottom datum of 124 mm!)
      [0.578, 3.14],
      [0.578, 3.4],
      [1.27, 3.4], // Ø254.0 mm (10") wide bolted base flange on Tutup Box
      [1.27, 3.75],
      [0.8855, 3.75], // Ø177.1 mm cylindrical upper turret barrel
      [0.8855, 3.891],
      [0.845, 3.891],
      [0.845, 3.93],
      [0.63, 3.93], // Ø126 mm bearing bore for 6410Z
      [0.63, 3.551],
      [0.443, 3.551],
      [0.443, 3.4],
      [0.405, 3.4],
      [0.405, 3.14]
    ];
    const h2Mesh = new THREE.Mesh(makeLatheFromPoints(h2Profile, 60), this.materials.housingPaint);
    h2Mesh.castShadow = true;
    h2Mesh.receiveShadow = true;
    h2Grp.add(h2Mesh);
    h2Shells.push(h2Mesh);

    addHexBoltCircle(
      h2Grp,
      6,
      1.08,
      3.75,
      0.048,
      0.048,
      this.materials.flangeBoltMat,
      undefined,
      0,
      true
    );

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

    // Upper Bearing SKF 6410Z ("bearing 6410Z tutup atas": Ø38.81 bore × Ø126 OD × 28 mm W at Y = 3.63..3.91)
    const b6410z = buildPrecisionBearing({
      boreR: 0.1941,
      outerR: 0.63,
      width: 0.28,
      kind: '6410z_ball',
      outerRaceMat: this.materials.eccentricSteel,
      innerRaceMat: this.materials.chromeBearing,
      cageMat: this.materials.brassCage,
      shieldMat: this.materials.bearingShield
    });
    b6410z.group.position.y = 3.77;
    h2Grp.add(b6410z.group);
    h2Shells.push(b6410z.outerMesh);
    this.bearingCages.push({ grp: b6410z.cageGroup, ratio: 0.44 });

    // 9. Cover (upper bearing retainer cap on Housing 2: OD Ø158 mm = r 0.789, Y = 3.891..3.990)
    const cTopShells: THREE.Mesh[] = [];
    const cTopCaps: THREE.Mesh[] = [];
    const cTopGrp = this.registerPartGroup('cover_top', this.root, cTopShells, cTopCaps);

    const cTopProfile: Array<[number, number]> = [
      [0.4, 3.93],
      [0.789, 3.93],
      [0.789, 3.99],
      [0.4, 3.99],
      [0.4, 3.93]
    ];
    const cTopMesh = new THREE.Mesh(
      makeLatheFromPoints(cTopProfile, 52),
      this.materials.machinedSteel
    );
    cTopMesh.castShadow = true;
    cTopGrp.add(cTopMesh);
    cTopShells.push(cTopMesh);

    addHexBoltCircle(
      cTopGrp,
      6,
      0.7,
      3.99,
      0.036,
      0.036,
      this.materials.flangeBoltMat,
      undefined,
      Math.PI / 6,
      true
    );

    const ctCapL = makeSectionCapPolygon(
      [
        [-0.789, 3.93],
        [-0.4, 3.93],
        [-0.4, 3.99],
        [-0.789, 3.99]
      ],
      this.materials.sectionHatchMat
    );
    const ctCapR = makeSectionCapPolygon(
      [
        [0.4, 3.93],
        [0.789, 3.93],
        [0.789, 3.99],
        [0.4, 3.99]
      ],
      this.materials.sectionHatchMat
    );
    ctCapL.visible = false;
    ctCapR.visible = false;
    cTopGrp.add(ctCapL, ctCapR);
    cTopCaps.push(ctCapL, ctCapR);
  }

  /**
   * True +20.73 mm Eccentrically Offset Upper Turret (exact match to Section A-A & Top View D6):
   * 5. Eccentric Coupling-1 ("pulley eccentric bawah": coaxial lower neck -> +20.73 mm eccentric Ø235.1 mm flange)
   * 2. Eccentric Coupling-2 ("pulley eccentric atas": centered at +20.73 mm, Ø236 -> Ø146 -> Ø136, 138 mm step, Ø110 bore)
   * 4. Pivot Bearing ("bearing 1310Z tutup atas" / SKF 6310: 50 × 110 × 28 mm at +20.73 mm)
   * 3. Pivot Rotex Simplified ("tutup atas": Ø136 flange + 6× M8 bolts + Ø60.15 seal collar at +20.73 mm)
   * 6. Special Nut Simplified ("nut tapper": 39.38 mm bore slotted nut under 1310Z at +20.73 mm)
   * 1. Taper Shaft Simplified ("shaft tapper": Ø50 journal -> conical taper -> Ø36.84 threaded stud + cotter-pin cross-hole)
   */
  private buildEccentricTurretAndTaperShaft(): void {
    const e = this.ECCENTRIC_THROW; // +0.2073 (+20.73 mm)

    // 5. Eccentric Coupling-1 ("pulley eccentric bawah")
    const c1Shells: THREE.Mesh[] = [];
    const c1AlignedCaps: THREE.Mesh[] = [];
    const c1Grp = this.registerPartGroup(
      'eccentric_coupling_1',
      this.rotatingDriveHub,
      c1Shells,
      [],
      c1AlignedCaps
    );

    // Lower coaxial neck centered on X = 0 (rOut = 0.896, rIn = 0.336 around nut shaft, Y = 4.015..4.120)
    const c1Neck = new THREE.Mesh(
      makeAnnularRing(0.896, 0.336, 0.105, 56, 0.004),
      this.materials.eccentricSteel
    );
    c1Neck.position.y = 4.015;
    c1Neck.castShadow = true;
    c1Grp.add(c1Neck);
    c1Shells.push(c1Neck);

    // Upper Ø235.1 mm (r = 1.1756) flange centered at X = +e (+0.2073), with bore at X = 0 (boreOffsetX = -e)!
    const c1Disk = new THREE.Mesh(
      makeEccentricBoreCylinder(1.1756, 0.336, -e, 0.26, 60, 0.005),
      this.materials.eccentricSteel
    );
    c1Disk.position.set(e, 4.12, 0);
    c1Disk.castShadow = true;
    c1Grp.add(c1Disk);
    c1Shells.push(c1Disk);

    // Outer interlocking spigot rim lip at Y = 4.38..4.44 (r = 0.907..1.1756 around +e)
    const c1RimLip = new THREE.Mesh(
      makeAnnularRing(1.1756, 0.907, 0.06, 56, 0),
      this.materials.eccentricSteel
    );
    c1RimLip.position.set(e, 4.38, 0);
    c1Grp.add(c1RimLip);
    c1Shells.push(c1RimLip);

    // Aligned Z=0 hatched section caps for Coupling-1 (X = -0.968..+1.383!)
    const c1CapL = makeSectionCapPolygon(
      [
        [-0.896, 4.015],
        [-0.336, 4.015],
        [-0.336, 4.38],
        [-0.7, 4.38],
        [-0.7, 4.44],
        [-0.9683, 4.44],
        [-0.9683, 4.12],
        [-0.896, 4.12]
      ],
      this.materials.sectionHatchMat
    );
    const c1CapR = makeSectionCapPolygon(
      [
        [0.336, 4.015],
        [0.896, 4.015],
        [0.896, 4.12],
        [1.3829, 4.12],
        [1.3829, 4.44],
        [1.114, 4.44],
        [1.114, 4.38],
        [0.336, 4.38]
      ],
      this.materials.sectionHatchMat
    );
    c1CapL.visible = false;
    c1CapR.visible = false;
    c1Grp.add(c1CapL, c1CapR);
    c1AlignedCaps.push(c1CapL, c1CapR);

    // Eccentric Pivot Carrier placed at X = +0.2073 (+20.73 mm)
    this.eccentricPivotOrigin.position.set(e, 0, 0);
    this.rotatingDriveHub.add(this.eccentricPivotOrigin);

    // 2. Eccentric Coupling-2 ("pulley eccentric atas": concentric around +e, Y = 4.38..5.181, shoulder at Y = 4.78 = 340+138!)
    const c2Shells: THREE.Mesh[] = [];
    const c2AlignedCaps: THREE.Mesh[] = [];
    const c2Grp = this.registerPartGroup(
      'eccentric_coupling_2',
      this.eccentricPivotOrigin,
      c2Shells,
      [],
      c2AlignedCaps
    );

    // Local coordinates around eccentric centerline (+e):
    const c2Profile: Array<[number, number]> = [
      [0.38, 4.38], // Lower clearance pocket above nut shaft
      [0.906, 4.38],
      [0.906, 4.44],
      [1.18, 4.44], // Ø236.0 mm outer flange mating with Coupling-1
      [1.18, 4.78], // Exact 138.0 mm above Tutup Box (3.40 + 1.38 = 4.78)!
      [0.88, 4.78],
      [0.729, 4.881], // Smooth fillet step to Ø145.8 mm barrel
      [0.729, 5.08],
      [0.68, 5.08], // Ø136.0 mm upper bearing housing rim
      [0.68, 5.181],
      [0.5495, 5.181], // Exact Ø110.0 mm bore for bearing 1310Z!
      [0.5495, 4.851],
      [0.197, 4.851], // Exact (39.38) mm inner floor collar bore!
      [0.197, 4.815],
      [0.48, 4.815], // Recessed underside pocket housing nut tapper
      [0.48, 4.59],
      [0.38, 4.59],
      [0.38, 4.38]
    ];
    const c2Mesh = new THREE.Mesh(
      makeLatheFromPoints(c2Profile, 60),
      this.materials.machinedSteel
    );
    c2Mesh.castShadow = true;
    c2Grp.add(c2Mesh);
    c2Shells.push(c2Mesh);

    // 6× M12 socket cap coupling bolts at BCD r = 1.0304 around +e (puts +X bolt at X = +1.2377 as in Section A-A!)
    addHexBoltCircle(
      c2Grp,
      6,
      1.0304,
      4.78,
      0.052,
      0.055,
      this.materials.flangeBoltMat,
      undefined,
      0,
      true
    );
    // Visible bolt shank piercing flange at +X in Section A-A (local x = +1.0304, Y = 4.19..4.78)
    const frontCouplingBoltShank = new THREE.Mesh(
      new THREE.CylinderGeometry(0.036, 0.036, 0.58, 16),
      this.materials.oxideBolt
    );
    frontCouplingBoltShank.position.set(1.0304, 4.48, 0);
    c2Grp.add(frontCouplingBoltShank);

    const c2CapR = makeSectionCapPolygon(c2Profile.slice(0, -1), this.materials.sectionHatchMat);
    const c2CapL = makeSectionCapPolygon(
      c2Profile
        .slice(0, -1)
        .map(([r, y]) => [-r, y] as [number, number])
        .reverse(),
      this.materials.sectionHatchMat
    );
    c2CapR.visible = false;
    c2CapL.visible = false;
    c2Grp.add(c2CapR, c2CapL);
    c2AlignedCaps.push(c2CapR, c2CapL);

    // 4. Pivot Bearing ("bearing 1310Z tutup atas" / SKF 6310: 50 × 110 × 28 mm at Y = 4.90..5.18)
    const pbShells: THREE.Mesh[] = [];
    const pbGrp = this.registerPartGroup('pivot_bearing', this.eccentricPivotOrigin, pbShells);
    const pivotBearing = buildPrecisionBearing({
      boreR: 0.25,
      outerR: 0.5495,
      width: 0.28,
      kind: '1310z_self_aligning',
      outerRaceMat: this.materials.eccentricSteel,
      innerRaceMat: this.materials.chromeBearing,
      cageMat: this.materials.brassCage,
      shieldMat: this.materials.bearingShield
    });
    pivotBearing.group.position.y = 5.04;
    pbGrp.add(pivotBearing.group);
    pbShells.push(pivotBearing.outerMesh);
    this.bearingCages.push({ grp: pivotBearing.cageGroup, ratio: -0.45 });

    // 3. Pivot Rotex Simplified ("tutup atas": stepped Ø136 retainer flange + 6× M8 bolts + Ø60.15 seal collar)
    const pRotexShells: THREE.Mesh[] = [];
    const pRotexAlignedCaps: THREE.Mesh[] = [];
    const pRotexGrp = this.registerPartGroup(
      'pivot_rotex',
      this.eccentricPivotOrigin,
      pRotexShells,
      [],
      pRotexAlignedCaps
    );

    const pRotexProfile: Array<[number, number]> = [
      [0.253, 5.181],
      [0.68, 5.181], // Ø136.0 mm retainer flange matching Coupling-2 upper rim
      [0.68, 5.265],
      [0.3008, 5.265], // Exact Ø60.15 mm ("Ø60") stepped labyrinth seal collar!
      [0.3008, 5.512],
      [0.253, 5.512], // Surrounds Ø50.0 mm Taper Shaft
      [0.253, 5.181]
    ];
    const pRotexMesh = new THREE.Mesh(
      makeLatheFromPoints(pRotexProfile, 56),
      this.materials.housingPaint
    );
    pRotexMesh.castShadow = true;
    pRotexGrp.add(pRotexMesh);
    pRotexShells.push(pRotexMesh);

    addHexBoltCircle(
      pRotexGrp,
      6,
      0.56,
      5.265,
      0.034,
      0.036,
      this.materials.flangeBoltMat,
      undefined,
      0,
      true
    );

    const prCapR = makeSectionCapPolygon(
      pRotexProfile.slice(0, -1),
      this.materials.sectionHatchMat
    );
    const prCapL = makeSectionCapPolygon(
      pRotexProfile
        .slice(0, -1)
        .map(([r, y]) => [-r, y] as [number, number])
        .reverse(),
      this.materials.sectionHatchMat
    );
    prCapR.visible = false;
    prCapL.visible = false;
    pRotexGrp.add(prCapR, prCapL);
    pRotexAlignedCaps.push(prCapR, prCapL);

    // Orbital Taper Shaft carrier (counter-rotates so screen yoke frame orbits without spinning!)
    this.eccentricPivotOrigin.add(this.taperShaftGroup);

    // 6. Special Nut Simplified ("nut tapper": 4-slot KM locknut inside underside pocket Y = 4.631..4.815, 39.38 mm bore)
    const sNutGrp = this.registerPartGroup('special_nut', this.taperShaftGroup);
    const lockNut = buildSlottedLockNut(
      0.197,
      0.35,
      0.165,
      this.materials.oxideBolt,
      this.materials.chromeBearing
    );
    lockNut.position.y = 4.631;
    sNutGrp.add(lockNut);

    // 1. Taper Shaft Simplified ("shaft tapper": spherical foot -> 39.38 thread -> Ø50 journal -> conical taper -> Ø36.84 threaded stud + cotter cross-hole)
    const tShaftGrp = this.registerPartGroup('taper_shaft', this.taperShaftGroup);
    const taperLowerAndConePts: Array<[number, number]> = [
      [0, 4.595], // Rounded spherical bottom foot per Section A-A
      [0.1, 4.602],
      [0.165, 4.618],
      [0.1969, 4.635], // (39.38) mm lower locknut thread seat
      [0.1969, 4.865],
      [0.25, 4.88], // Exact Ø50.0 mm ground bearing journal through 1310Z & Ø60 collar
      [0.25, 5.512],
      [0.1958, 6.357], // Smooth conical taper (Y = 5.512..6.357)
      [0.1842, 6.365], // Step into Ø36.84 mm (r = 0.1842) top threaded stud
      [0.1842, 6.548],
      [0, 6.548]
    ];
    const taperBodyMesh = new THREE.Mesh(
      makeLatheFromPoints(taperLowerAndConePts, 52),
      this.materials.hardenedShaft
    );
    taperBodyMesh.castShadow = true;
    tShaftGrp.add(taperBodyMesh);

    // Real physical transverse drilled cotter-pin cross-hole segment (Y = 6.548..6.708, centered at Y = 6.628, Ø7.8 mm cross-bore!)
    const crossBoredSeg = new THREE.Mesh(
      makeCrossBoredCylinder(0.1842, 0.16, 0.042, 32),
      this.materials.hardenedShaft
    );
    crossBoredSeg.position.y = 6.628;
    crossBoredSeg.castShadow = true;
    tShaftGrp.add(crossBoredSeg);

    // Subtle dark inner bore sleeve inside cotter-pin hole so cross-hole reads crisply from Section A-A
    const pinBoreLiner = new THREE.Mesh(
      new THREE.CylinderGeometry(0.039, 0.039, 0.362, 20, 1, true),
      this.materials.oxideBolt
    );
    pinBoreLiner.rotation.x = Math.PI / 2;
    pinBoreLiner.position.y = 6.628;
    tShaftGrp.add(pinBoreLiner);

    // Top domed tip above cross-hole (Y = 6.708..6.880, Ø36.84 mm)
    const topTipPts: Array<[number, number]> = [
      [0, 6.708],
      [0.1842, 6.708],
      [0.1842, 6.845],
      [0.155, 6.868],
      [0.08, 6.878],
      [0, 6.88]
    ];
    const topTipMesh = new THREE.Mesh(
      makeLatheFromPoints(topTipPts, 48),
      this.materials.hardenedShaft
    );
    topTipMesh.castShadow = true;
    tShaftGrp.add(topTipMesh);

    // Fine UNF external helical thread ridges on Ø36.84 mm top stud (lower & upper zones around cross-hole)
    const topThreadLower = buildHelicalThread(
      0.185,
      0.17,
      5,
      false,
      this.materials.machinedSteel
    );
    topThreadLower.position.y = 6.37;
    const topThreadUpper = buildHelicalThread(
      0.185,
      0.12,
      3.5,
      false,
      this.materials.machinedSteel
    );
    topThreadUpper.position.y = 6.715;
    tShaftGrp.add(topThreadLower, topThreadUpper);

    // Lower nut tapper helical threads
    const lowerTapperThreads = buildHelicalThread(
      0.198,
      0.21,
      5,
      false,
      this.materials.machinedSteel
    );
    lowerTapperThreads.position.y = 4.64;
    tShaftGrp.add(lowerTapperThreads);
  }

  /**
   * Aligns eccentric throw (+20.73 mm) directly onto +X in the Section A-A plane (Z = 0)
   * so static cutaway inspection matches the PT. Asahimas SECTION A-A blueprint 1:1.
   */
  public alignToSectionPlane(): void {
    this.driveAngle = 0;
    this.rotatingDriveHub.rotation.y = 0;
    this.taperShaftGroup.rotation.y = 0;
    for (const c of this.bearingCages) {
      c.grp.rotation.y = 0;
    }
    this.orbitLaserDot.position.set(this.ECCENTRIC_THROW, 7.0, 0);
    this.applyVisibilityToggles();
  }

  public setTheme(theme: FinishTheme): void {
    this.state.finishTheme = theme;
    this.materials.setTheme(theme);
  }

  public setViewMode(mode: ViewMode): void {
    this.state.viewMode = mode;
    const prevSelected = this.state.selectedPart;
    this.clearHighlightClones();

    if (mode === 'section_aa') {
      this.alignToSectionPlane();
    }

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
    const isAligned = Math.abs(Math.sin(this.driveAngle)) < 0.035;

    for (const [id, entry] of this.partMap.entries()) {
      const partVis = isolated === null || isolated === id;
      entry.group.visible = partVis;
      for (const cap of entry.sectionCaps) {
        cap.visible = showCaps && partVis;
      }
      for (const acap of entry.alignedOnlyCaps) {
        acap.visible = showCaps && partVis && isAligned;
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

    // Sync stationary Z=0 section caps with axisymmetric rotating parts' exploded Y offsets
    const pulleyEntry = this.partMap.get('pulley_driven');
    if (pulleyEntry) {
      this.pulleyStationaryCapHolder.position.y = pulleyEntry.group.position.y;
    }
    const shaftEntry = this.partMap.get('shaft_driving');
    if (shaftEntry) {
      this.collarStationaryCapHolder.position.y = shaftEntry.group.position.y;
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
        7.0,
        Math.sin(-this.driveAngle) * this.ECCENTRIC_THROW
      );

      if (this.state.viewMode === 'section_aa') {
        const isAligned = Math.abs(Math.sin(this.driveAngle)) < 0.035;
        const isolated = this.state.isolatedPart;
        for (const [id, entry] of this.partMap.entries()) {
          const partVis = isolated === null || isolated === id;
          for (const acap of entry.alignedOnlyCaps) {
            acap.visible = partVis && isAligned;
          }
        }
      }
    }
  }
}
