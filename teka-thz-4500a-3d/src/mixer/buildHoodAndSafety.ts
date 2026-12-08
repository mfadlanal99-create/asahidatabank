import * as THREE from 'three';
import type { MaterialPalette } from '../scene/materials';
import {
  MIXER_CONSTANTS,
  createChainLinkMesh,
  createHexBolt,
  optimizeStaticGroup,
  tagPart
} from './geometryHelpers';

export interface HoodAndSafetyResult {
  hoodFixedGroup: THREE.Group;
  foldingSegmentGroup: THREE.Group;
  foldingHingePivot: THREE.Group;
  inspectionFlapPivot: THREE.Group;
  safetySwitchLed: THREE.Mesh;
  winchCableMesh: THREE.Mesh;
  winchAnchorWorld: THREE.Vector3;
  foldLugLocal: THREE.Vector3;
  safetyChainGroup: THREE.Group;
}

function createConicalBand(
  rBottom: number,
  rTop: number,
  height: number,
  thetaStart: number,
  thetaLength: number,
  wallThick: number,
  material: THREE.Material
): THREE.Group {
  const grp = new THREE.Group();
  const doubleMat = (material as THREE.MeshStandardMaterial).clone();
  doubleMat.side = THREE.DoubleSide;
  const outer = new THREE.Mesh(
    new THREE.CylinderGeometry(rTop, rBottom, height, 36, 1, true, thetaStart, thetaLength),
    doubleMat
  );
  const inner = new THREE.Mesh(
    new THREE.CylinderGeometry(
      rTop - wallThick,
      rBottom - wallThick,
      height,
      36,
      1,
      true,
      thetaStart,
      thetaLength
    ),
    doubleMat
  );
  grp.add(outer, inner);
  return grp;
}

/**
 * Flat roof plate of radius rTop split along the straight chord z = zChord (the folding-segment hinge line).
 * isFrontCap = true  -> only the small front lunar cap (z >= zChord) carried by the Folding Segment.
 * isFrontCap = false -> the large fixed deck (z <= zChord) belonging to the stationary Protective Hood.
 * Shape y maps to world -z after rotateX(-PI/2).
 */
function createChordDeck(
  rTop: number,
  halfAngle: number,
  isFrontCap: boolean,
  material: THREE.Material
): THREE.Mesh {
  const shape = new THREE.Shape();
  const xC = rTop * Math.sin(halfAngle);
  const zC = rTop * Math.cos(halfAngle);
  if (isFrontCap) {
    shape.moveTo(-xC, -zC);
    shape.absarc(0, 0, rTop, 1.5 * Math.PI - halfAngle, 1.5 * Math.PI + halfAngle, false);
    shape.lineTo(-xC, -zC);
  } else {
    shape.moveTo(xC, -zC);
    shape.absarc(0, 0, rTop, halfAngle - 0.5 * Math.PI, 1.5 * Math.PI - halfAngle, false);
    shape.lineTo(xC, -zC);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.018,
    bevelEnabled: false,
    curveSegments: 36
  });
  geo.rotateX(-Math.PI / 2);
  return new THREE.Mesh(geo, material);
}

export function buildHoodAndSafety(mats: MaterialPalette): HoodAndSafetyResult {
  const C = MIXER_CONSTANTS;
  const collarH = C.hoodCollarY - C.tankRimY; // 0.06 m
  const slopeH = C.hoodTopY - C.hoodCollarY; // 0.36 m
  const slopeMidY = C.hoodCollarY + slopeH / 2;
  const rBottom = C.tankOuterRadius + 0.024;

  // Folding Segment covers ONLY the front service opening (Fig. 21, Fig. 26 #3): ~101deg front arc,
  // hinged on the straight chord where the slope meets the flat roof. The fixed hood owns the other ~259deg
  // plus the whole flat deck behind the chord, so nothing of the door remains inside the opening when lifted.
  // CylinderGeometry theta=0 is +Z (x = r sin(theta), z = r cos(theta)).
  const foldHalf = 0.28 * Math.PI;
  const foldThetaStart = -foldHalf;
  const foldThetaLen = foldHalf * 2;
  const fixedThetaStart = foldHalf;
  const fixedThetaLen = Math.PI * 2 - foldHalf * 2;
  const zHinge = C.hoodTopRadius * Math.cos(foldHalf); // +0.841 m
  const xHinge = C.hoodTopRadius * Math.sin(foldHalf); // 1.017 m

  // =========================================================================
  // 1. REAR 180° FIXED PROTECTIVE HOOD + REAR WATER HEADER (Fig. 26 #6, Sec. 4.3.2)
  // =========================================================================
  const hoodFixedGroup = new THREE.Group();

  const fixedCollar = createConicalBand(
    rBottom,
    rBottom,
    collarH,
    fixedThetaStart,
    fixedThetaLen,
    0.012,
    mats.bodyMain
  );
  fixedCollar.position.y = C.tankRimY + collarH / 2;

  const fixedSlope = createConicalBand(
    rBottom,
    C.hoodTopRadius,
    slopeH,
    fixedThetaStart,
    fixedThetaLen,
    0.012,
    mats.bodyMain
  );
  fixedSlope.position.y = slopeMidY;

  const fixedDeck = createChordDeck(C.hoodTopRadius, foldHalf, false, mats.bodyMain);
  fixedDeck.position.y = C.hoodTopY - 0.016;
  hoodFixedGroup.add(fixedCollar, fixedSlope, fixedDeck);

  // Low-profile flanged Aggregate Inlet Collar & Dust Venting Collar strictly on rear fixed half (z < 0)
  const inletCollar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.25, 0.25, 0.065, 24),
    mats.tekaGrey
  );
  inletCollar.position.set(-0.48, C.hoodTopY + 0.03, -0.58);
  const inletFlange = new THREE.Mesh(
    new THREE.CylinderGeometry(0.29, 0.29, 0.016, 24),
    mats.anthracite
  );
  inletFlange.position.set(-0.48, C.hoodTopY + 0.065, -0.58);

  const ventCollar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.135, 0.135, 0.075, 20),
    mats.tekaGrey
  );
  ventCollar.position.set(0.48, C.hoodTopY + 0.034, -0.6);
  const ventClamp = new THREE.Mesh(
    new THREE.CylinderGeometry(0.155, 0.155, 0.016, 20),
    mats.anthracite
  );
  ventClamp.position.set(0.48, C.hoodTopY + 0.072, -0.6);
  hoodFixedGroup.add(inletCollar, inletFlange, ventCollar, ventClamp);

  // Spaced C-clamp retaining brackets around the fixed rim
  for (let i = 0; i < 8; i++) {
    const t = (i + 0.5) / 8;
    const th = fixedThetaStart + t * fixedThetaLen;
    const clip = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.088, 0.032), mats.anthracite);
    clip.position.set(
      Math.sin(th) * (rBottom + 0.018),
      C.tankRimY + 0.02,
      Math.cos(th) * (rBottom + 0.018)
    );
    clip.rotation.y = th;
    hoodFixedGroup.add(clip);
  }

  // Internal 180° Rear Water Distribution Header + 7 Brass Spray Nozzles (strictly z < -0.06m so nothing overhangs open front!)
  const waterPoints: THREE.Vector3[] = [];
  for (let i = 0; i <= 16; i++) {
    const a = 0.08 * Math.PI + (i / 16) * 0.84 * Math.PI;
    waterPoints.push(new THREE.Vector3(Math.cos(a) * 1.1, C.hoodTopY - 0.08, -Math.sin(a) * 1.1));
  }
  const waterHeader = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(waterPoints), 18, 0.018, 8, false),
    mats.machinedSteel
  );
  hoodFixedGroup.add(waterHeader);

  for (let i = 0; i < 7; i++) {
    const a = 0.12 * Math.PI + (i / 6) * 0.76 * Math.PI;
    const nozzle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.01, 0.016, 0.038, 8),
      mats.brass
    );
    nozzle.position.set(Math.cos(a) * 1.1, C.hoodTopY - 0.108, -Math.sin(a) * 1.1);
    hoodFixedGroup.add(nozzle);
  }
  const waterFeed = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.02, 0.3, 10),
    mats.machinedSteel
  );
  waterFeed.rotation.z = Math.PI / 2;
  waterFeed.position.set(-1.24, C.hoodTopY - 0.08, -0.28);
  hoodFixedGroup.add(waterFeed);

  tagPart(hoodFixedGroup, 'hood_fixed');
  optimizeStaticGroup(hoodFixedGroup, true);

  // =========================================================================
  // 2. FRONT 180° FOLDING SEGMENT WITH ZERO-GAP COAMING WINDOW (Fig. 26 #3, #4)
  // =========================================================================
  const foldingSegmentGroup = new THREE.Group();

  // Straight chord hinge line along X at (y = hoodTopY, z = zHinge), x in [-xHinge, +xHinge]
  const spineLen = xHinge * 2;
  const hingeSpine = new THREE.Mesh(
    new THREE.BoxGeometry(spineLen, 0.026, 0.038),
    mats.anthracite
  );
  hingeSpine.position.set(0, C.hoodTopY + 0.008, zHinge - 0.022);
  foldingSegmentGroup.add(hingeSpine);

  [-0.82, -0.28, 0.28, 0.82].forEach((kx) => {
    const knuckle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.02, 0.08, 12),
      mats.machinedSteel
    );
    knuckle.rotation.z = Math.PI / 2;
    knuckle.position.set(kx, C.hoodTopY + 0.012, zHinge);
    foldingSegmentGroup.add(knuckle);
  });

  // Hinge pivot on the chord line, aligned with global +X axis
  const foldingHingePivot = new THREE.Group();
  foldingHingePivot.position.set(0, C.hoodTopY, zHinge);

  // Inspection window angular & vertical bounds on the front-right slope (well inside the door arc)
  const inspTheta = 0.13 * Math.PI;
  const winHalfTheta = 0.052 * Math.PI; // ~18.7 deg arc
  const winThetaStart = inspTheta - winHalfTheta;
  const winThetaEnd = inspTheta + winHalfTheta;

  const hLower = 0.075;
  const hWindow = 0.21;
  const hUpper = slopeH - hLower - hWindow; // 0.075
  const rAtSlopeY = (y: number) =>
    THREE.MathUtils.lerp(rBottom, C.hoodTopRadius, (y - C.hoodCollarY) / slopeH);

  const foldingContent = new THREE.Group();

  const foldCollar = createConicalBand(
    rBottom,
    rBottom,
    collarH,
    foldThetaStart,
    foldThetaLen,
    0.012,
    mats.bodyMain
  );
  foldCollar.position.y = C.tankRimY + collarH / 2;

  const lowerStrip = createConicalBand(
    rBottom,
    rAtSlopeY(C.hoodCollarY + hLower),
    hLower,
    foldThetaStart,
    foldThetaLen,
    0.012,
    mats.bodyMain
  );
  lowerStrip.position.y = C.hoodCollarY + hLower / 2;

  const upperStrip = createConicalBand(
    rAtSlopeY(C.hoodTopY - hUpper),
    C.hoodTopRadius,
    hUpper,
    foldThetaStart,
    foldThetaLen,
    0.012,
    mats.bodyMain
  );
  upperStrip.position.y = C.hoodTopY - hUpper / 2;

  const leftWing = createConicalBand(
    rAtSlopeY(C.hoodCollarY + hLower),
    rAtSlopeY(C.hoodTopY - hUpper),
    hWindow,
    foldThetaStart,
    winThetaStart - foldThetaStart,
    0.012,
    mats.bodyMain
  );
  leftWing.position.y = C.hoodCollarY + hLower + hWindow / 2;

  const rightWing = createConicalBand(
    rAtSlopeY(C.hoodCollarY + hLower),
    rAtSlopeY(C.hoodTopY - hUpper),
    hWindow,
    winThetaEnd,
    foldThetaStart + foldThetaLen - winThetaEnd,
    0.012,
    mats.bodyMain
  );
  rightWing.position.y = C.hoodCollarY + hLower + hWindow / 2;

  // Small front lunar roof cap only (z >= zHinge) — the rest of the roof is the fixed deck
  const foldDeck = createChordDeck(C.hoodTopRadius, foldHalf, true, mats.bodyMain);
  foldDeck.position.y = C.hoodTopY - 0.016;

  // Front-arc rubber dust gasket (torus arc t = PI/2 - theta, theta in [-foldHalf, +foldHalf])
  const foldDustSeal = new THREE.Mesh(
    new THREE.TorusGeometry(rBottom + 0.004, 0.01, 6, 24, foldThetaLen),
    mats.rubberBlack
  );
  foldDustSeal.rotation.set(Math.PI / 2, 0, Math.PI / 2 - foldHalf);
  foldDustSeal.position.y = C.tankRimY + 0.004;

  // Folded stiffener flange along the chord edge of the door
  const foldChordEdgeRib = new THREE.Mesh(
    new THREE.BoxGeometry(spineLen - 0.04, 0.032, 0.02),
    mats.bodyMain
  );
  foldChordEdgeRib.position.set(0, C.hoodTopY + 0.01, zHinge + 0.018);

  // Radial side flanges closing both cut edges of the door against the fixed hood
  [foldThetaStart, foldThetaStart + foldThetaLen].forEach((th) => {
    const pTop = new THREE.Vector3(Math.sin(th) * C.hoodTopRadius, C.hoodTopY, Math.cos(th) * C.hoodTopRadius);
    const pBot = new THREE.Vector3(Math.sin(th) * rBottom, C.hoodCollarY, Math.cos(th) * rBottom);
    const len = pTop.distanceTo(pBot);
    const flange = new THREE.Mesh(new THREE.BoxGeometry(0.03, len, 0.03), mats.anthracite);
    flange.position.copy(pTop).add(pBot).multiplyScalar(0.5);
    flange.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), pTop.clone().sub(pBot).normalize());
    foldingContent.add(flange);
  });

  foldingContent.add(
    foldCollar,
    lowerStrip,
    upperStrip,
    leftWing,
    rightWing,
    foldDeck,
    foldDustSeal,
    foldChordEdgeRib
  );

  // 4 Perimeter Quick Fasteners & Retaining Brackets along the front door rim (Fig. 20)
  for (let i = 0; i < 4; i++) {
    const t = (i + 0.5) / 4;
    const th = foldThetaStart + t * foldThetaLen;
    const fx = Math.sin(th) * (rBottom + 0.02);
    const fz = Math.cos(th) * (rBottom + 0.02);
    const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.092, 0.034), mats.anthracite);
    bracket.position.set(fx, C.tankRimY + 0.02, fz);
    bracket.rotation.y = th;
    const togglePin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.007, 0.007, 0.078, 6),
      mats.machinedSteel
    );
    togglePin.position.set(fx * 1.012, C.tankRimY + 0.045, fz * 1.012);
    foldingContent.add(bracket, togglePin);
  }

  // Discrete cable lug on left side of folding segment
  const lugTheta = -0.2 * Math.PI;
  const foldLugWorld = new THREE.Vector3(
    Math.sin(lugTheta) * (rBottom - 0.14),
    C.hoodCollarY + 0.14,
    Math.cos(lugTheta) * (rBottom - 0.14)
  );
  const foldLugMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.026, 0.042, 0.026),
    mats.anthracite
  );
  foldLugMesh.position.copy(foldLugWorld);
  foldingContent.add(foldLugMesh);

  // =========================================================================
  // 3. WATERTIGHT ZERO-GAP INSPECTION COAMING, GRILLE & FLAP (Fig. 22, Fig. 26 #4)
  // =========================================================================
  const yWinBot = C.hoodCollarY + hLower;
  const yWinTop = C.hoodTopY - hUpper;
  const rWinBot = rAtSlopeY(yWinBot);
  const rWinTop = rAtSlopeY(yWinTop);
  const rMidSlope = (rWinBot + rWinTop) * 0.5;
  const yMidSlope = (yWinBot + yWinTop) * 0.5;

  // Exact slant length along the cone surface (eliminates 100% of top/bottom gaps!)
  const slantH = Math.hypot(rWinBot - rWinTop, yWinTop - yWinBot); // ~0.329 m
  const chordW = 2 * rWinBot * Math.sin(winHalfTheta) + 0.02; // slightly wider than widest bottom arc so side cheeks seal completely!
  const slopeAngle = Math.atan2(rBottom - C.hoodTopRadius, slopeH);

  const inspectionAnchor = new THREE.Group();
  inspectionAnchor.position.set(
    Math.sin(inspTheta) * rMidSlope,
    yMidSlope,
    Math.cos(inspTheta) * rMidSlope
  );
  inspectionAnchor.rotation.y = inspTheta;

  const slopeFrame = new THREE.Group();
  slopeFrame.rotation.x = -slopeAngle;

  // Deep welded steel coaming sleeve penetrating 4cm inward through the conical cut so ZERO gap is visible from any angle!
  const coamingD = 0.056;
  const coamingT = 0.024;
  const outerW = chordW + coamingT * 2;
  const outerH = slantH + coamingT * 2;

  const topCoam = new THREE.Mesh(
    new THREE.BoxGeometry(outerW, coamingT, coamingD),
    mats.anthracite
  );
  topCoam.position.set(0, (slantH + coamingT) * 0.5, -0.006);
  const botCoam = topCoam.clone();
  botCoam.position.set(0, -(slantH + coamingT) * 0.5, -0.006);

  const leftCoam = new THREE.Mesh(
    new THREE.BoxGeometry(coamingT, outerH, coamingD),
    mats.anthracite
  );
  leftCoam.position.set(-(chordW + coamingT) * 0.5, 0, -0.006);
  const rightCoam = leftCoam.clone();
  rightCoam.position.set((chordW + coamingT) * 0.5, 0, -0.006);

  // Screwed-down wire-mesh protective grille flush inside the coaming throat (Fig. 22 #2)
  const grilleMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(chordW + 0.006, slantH + 0.006),
    mats.wireMesh
  );
  grilleMesh.position.z = 0.012;
  slopeFrame.add(topCoam, botCoam, leftCoam, rightCoam, grilleMesh);

  [
    [-chordW * 0.46, slantH * 0.46],
    [chordW * 0.46, slantH * 0.46],
    [-chordW * 0.46, -slantH * 0.46],
    [chordW * 0.46, -slantH * 0.46]
  ].forEach(([bx, by]) => {
    const b = createHexBolt(0.008, 0.014, mats.machinedSteel);
    b.rotation.x = Math.PI / 2;
    b.position.set(bx, by, 0.022);
    slopeFrame.add(b);
  });

  // Gasketed Flush Inspection Flap Cover hinged along top coaming edge (Fig. 22 #1)
  const inspectionFlapPivot = new THREE.Group();
  inspectionFlapPivot.position.set(0, outerH * 0.5, 0.023);
  const flapPlate = new THREE.Mesh(
    new THREE.BoxGeometry(outerW + 0.012, outerH + 0.012, 0.014),
    mats.bodyMain
  );
  flapPlate.position.set(0, -outerH * 0.5, 0.007);
  const flapGasket = new THREE.Mesh(
    new THREE.BoxGeometry(outerW + 0.004, outerH + 0.004, 0.006),
    mats.rubberBlack
  );
  flapGasket.position.set(0, -outerH * 0.5, 0.001);
  const flapHandle = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.018, 0.028),
    mats.anthracite
  );
  flapHandle.position.set(0, -outerH + 0.04, 0.024);
  inspectionFlapPivot.add(flapPlate, flapGasket, flapHandle);
  slopeFrame.add(inspectionFlapPivot);

  inspectionAnchor.add(slopeFrame);
  foldingContent.add(inspectionAnchor);
  tagPart(inspectionAnchor, 'inspection_flap');

  // Shift foldingContent relative to the chord hinge pivot (0, hoodTopY, zHinge)
  const pivotOrigin = new THREE.Vector3(0, C.hoodTopY, zHinge);
  const foldLugLocal = foldLugWorld.clone().sub(pivotOrigin);
  foldingContent.position.sub(pivotOrigin);
  foldingHingePivot.add(foldingContent);
  foldingSegmentGroup.add(foldingHingePivot);

  // Compact Manual Winch on the fixed deck beside the left hinge end (Fig. 21)
  const winchPos = new THREE.Vector3(-xHinge + 0.02, C.hoodTopY + 0.08, zHinge - 0.32);
  const winchBracket = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 0.06), mats.anthracite);
  winchBracket.position.set(winchPos.x, C.hoodTopY + 0.03, winchPos.z);
  const winchDrum = new THREE.Mesh(
    new THREE.CylinderGeometry(0.042, 0.042, 0.065, 14),
    mats.tekaGrey
  );
  winchDrum.rotation.z = Math.PI / 2;
  winchDrum.position.copy(winchPos);
  const winchCrank = new THREE.Mesh(
    new THREE.BoxGeometry(0.012, 0.13, 0.012),
    mats.machinedSteel
  );
  winchCrank.position.set(winchPos.x - 0.042, winchPos.y + 0.04, winchPos.z);

  const winchAnchorWorld = winchPos.clone();
  const winchCableMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0035, 0.0035, 1, 6),
    mats.machinedSteel
  );
  foldingSegmentGroup.add(winchBracket, winchDrum, winchCrank, winchCableMesh);

  // Linked Steel Safety Chain from fixed-deck lug up to the opened door (Fig. 21 #5)
  const safetyChainGroup = createChainLinkMesh(
    new THREE.Vector3(xHinge - 0.16, C.hoodTopY + 0.3, zHinge + 0.12),
    new THREE.Vector3(xHinge - 0.16, C.hoodTopY + 0.03, zHinge - 0.12),
    8,
    mats.machinedSteel
  );
  foldingSegmentGroup.add(safetyChainGroup);

  // Electrical Safety Interlock Switch on the fixed deck at the right hinge end (Fig. 19)
  const switchBox = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.075, 0.05), mats.tekaOrange);
  switchBox.position.set(xHinge - 0.06, C.hoodTopY + 0.04, zHinge - 0.07);
  const safetySwitchLed = new THREE.Mesh(
    new THREE.SphereGeometry(0.013, 10, 10),
    new THREE.MeshStandardMaterial({
      color: 0x22c55e,
      emissive: 0x22c55e,
      emissiveIntensity: 1.5
    })
  );
  safetySwitchLed.position.set(xHinge - 0.06, C.hoodTopY + 0.088, zHinge - 0.07);
  foldingSegmentGroup.add(switchBox, safetySwitchLed);

  tagPart(foldingSegmentGroup, 'folding_segment');
  tagPart(inspectionAnchor, 'inspection_flap');

  inspectionFlapPivot.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) o.userData.dynamicMesh = true;
  });
  optimizeStaticGroup(foldingContent, true);

  winchCableMesh.userData.dynamicMesh = true;
  safetySwitchLed.userData.dynamicMesh = true;
  safetyChainGroup.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) o.userData.dynamicMesh = true;
  });
  foldingHingePivot.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) o.userData.dynamicMesh = true;
  });
  optimizeStaticGroup(foldingSegmentGroup, false);

  return {
    hoodFixedGroup,
    foldingSegmentGroup,
    foldingHingePivot,
    inspectionFlapPivot,
    safetySwitchLed,
    winchCableMesh,
    winchAnchorWorld,
    foldLugLocal,
    safetyChainGroup
  };
}
