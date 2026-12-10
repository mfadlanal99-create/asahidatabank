import * as THREE from 'three';

export function makeLatheFromPoints(
  pts: Array<[number, number]>,
  segments = 56
): THREE.LatheGeometry {
  const vecs = pts.map(([r, y]) => new THREE.Vector2(r, y));
  const geo = new THREE.LatheGeometry(vecs, segments);
  geo.computeVertexNormals();
  return geo;
}

export function makeAnnularRing(
  outerR: number,
  innerR: number,
  height: number,
  segments = 56,
  bevel = 0.008
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, outerR, 0, Math.PI * 2, false);
  if (innerR > 0.002) {
    const hole = new THREE.Path();
    hole.absarc(0, 0, innerR, 0, Math.PI * 2, true);
    shape.holes.push(hole);
  }
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: segments
  });
  geo.rotateX(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Watertight C-shaped cylindrical shell segment spanning [startAngle..endAngle] (CCW in XZ plane,
 * where angle 0 = +X). Used for the Pulley Box cylindrical wall with open belt-entry cutout window.
 */
export function makeAnnularArc(
  outerR: number,
  innerR: number,
  height: number,
  startAngle: number,
  endAngle: number,
  segments = 56
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(Math.cos(startAngle) * outerR, Math.sin(startAngle) * outerR);
  shape.absarc(0, 0, outerR, startAngle, endAngle, false);
  shape.lineTo(Math.cos(endAngle) * innerR, Math.sin(endAngle) * innerR);
  shape.absarc(0, 0, innerR, endAngle, startAngle, true);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: false,
    curveSegments: segments
  });
  geo.rotateX(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Coaxial cylindrical outer casing with an eccentrically offset internal circular bore
 * (exact geometry of Rotex Eccentric Coupling-1, Eccentric Coupling-2, and Pivot Rotex cover!).
 */
export function makeEccentricBoreCylinder(
  outerR: number,
  boreR: number,
  boreOffsetX: number,
  height: number,
  segments = 56,
  bevel = 0.008
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, outerR, 0, Math.PI * 2, false);
  if (boreR > 0.002) {
    const hole = new THREE.Path();
    hole.absarc(boreOffsetX, 0, boreR, 0, Math.PI * 2, true);
    shape.holes.push(hole);
  }
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: segments
  });
  geo.rotateX(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a planar 2D cross-section cut-face polygon lying on Z = zOffset (Section A-A plane)
 * so sliced housing walls appear solid hatched steel rather than hollow shells.
 */
export function makeSectionCapPolygon(
  ptsXY: Array<[number, number]>,
  material: THREE.Material,
  zOffset = -0.002
): THREE.Mesh {
  const shape = new THREE.Shape();
  ptsXY.forEach(([x, y], idx) => {
    if (idx === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  });
  shape.closePath();
  const geo = new THREE.ShapeGeometry(shape);
  // Normalize UVs to world units so 45-degree hatch scale is uniform across all parts
  const pos = geo.attributes.position;
  const uvs = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    uvs[i * 2] = pos.getX(i) * 0.85;
    uvs[i * 2 + 1] = pos.getY(i) * 0.85;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  const mesh = new THREE.Mesh(geo, material);
  mesh.position.z = zOffset;
  return mesh;
}

export function addHexBoltCircle(
  parent: THREE.Object3D,
  count: number,
  bcdRadius: number,
  y: number,
  headRadius: number,
  headHeight: number,
  material: THREE.Material,
  washerMat?: THREE.Material,
  angleOffset = 0,
  socketCap = true,
  pointDown = false
): THREE.Group {
  const grp = new THREE.Group();
  const headGeo = socketCap
    ? new THREE.CylinderGeometry(headRadius, headRadius, headHeight, 20)
    : new THREE.CylinderGeometry(headRadius, headRadius, headHeight, 6);
  const washerGeo = new THREE.CylinderGeometry(
    headRadius * 1.38,
    headRadius * 1.38,
    headHeight * 0.24,
    20
  );
  const socketHoleGeo = new THREE.CylinderGeometry(
    headRadius * 0.54,
    headRadius * 0.54,
    headHeight * 0.35,
    6
  );

  const dir = pointDown ? -1 : 1;

  for (let i = 0; i < count; i++) {
    const a = angleOffset + (i / count) * Math.PI * 2;
    const bx = Math.cos(a) * bcdRadius;
    const bz = Math.sin(a) * bcdRadius;

    if (washerMat) {
      const w = new THREE.Mesh(washerGeo, washerMat);
      w.position.set(bx, y + dir * headHeight * 0.12, bz);
      w.castShadow = true;
      grp.add(w);
    }

    const head = new THREE.Mesh(headGeo, material);
    head.position.set(
      bx,
      y + dir * (headHeight * 0.5 + (washerMat ? headHeight * 0.24 : 0)),
      bz
    );
    head.rotation.y = a;
    head.castShadow = true;
    grp.add(head);

    if (socketCap) {
      const hex = new THREE.Mesh(socketHoleGeo, material);
      hex.position.set(bx, head.position.y + dir * headHeight * 0.35, bz);
      grp.add(hex);
    }
  }
  parent.add(grp);
  return grp;
}

export interface BearingBuildResult {
  group: THREE.Group;
  cageGroup: THREE.Group;
  outerMesh: THREE.Mesh;
}

export function buildPrecisionBearing(opts: {
  boreR: number;
  outerR: number;
  width: number;
  kind: 'nf410_roller' | '6410z_ball' | '1310z_self_aligning';
  outerRaceMat: THREE.Material;
  innerRaceMat: THREE.Material;
  cageMat: THREE.Material;
  shieldMat: THREE.Material;
}): BearingBuildResult {
  const { boreR, outerR, width, kind, outerRaceMat, innerRaceMat, cageMat, shieldMat } = opts;
  const group = new THREE.Group();
  const cageGroup = new THREE.Group();
  const halfW = width * 0.5;
  const pitchR = (boreR + outerR) * 0.5;

  const innerWall = Math.max(0.045, (outerR - boreR) * 0.24);
  const innerOuterR = boreR + innerWall;
  const innerPts: Array<[number, number]> = [
    [boreR, -halfW + 0.012],
    [boreR + 0.012, -halfW],
    [innerOuterR - 0.01, -halfW],
    [innerOuterR, -halfW + 0.012],
    [innerOuterR, halfW - 0.012],
    [innerOuterR - 0.01, halfW],
    [boreR + 0.012, halfW],
    [boreR, halfW - 0.012],
    [boreR, -halfW + 0.012]
  ];
  const innerMesh = new THREE.Mesh(makeLatheFromPoints(innerPts, 48), innerRaceMat);
  innerMesh.castShadow = true;
  group.add(innerMesh);

  const outerWall = Math.max(0.05, (outerR - boreR) * 0.26);
  const outerInnerR = outerR - outerWall;
  const outerPts: Array<[number, number]> = [
    [outerInnerR, -halfW + 0.012],
    [outerInnerR + 0.01, -halfW],
    [outerR - 0.012, -halfW],
    [outerR, -halfW + 0.012],
    [outerR, halfW - 0.012],
    [outerR - 0.012, halfW],
    [outerInnerR + 0.01, halfW],
    [outerInnerR, halfW - 0.012],
    [outerInnerR, -halfW + 0.012]
  ];
  const outerMesh = new THREE.Mesh(makeLatheFromPoints(outerPts, 48), outerRaceMat);
  outerMesh.castShadow = true;
  group.add(outerMesh);

  if (kind === '6410z_ball' || kind === '1310z_self_aligning') {
    const shieldGeo = makeAnnularRing(outerInnerR + 0.008, innerOuterR + 0.01, 0.012, 42, 0);
    const topShield = new THREE.Mesh(shieldGeo, shieldMat);
    topShield.position.y = halfW - 0.018;
    group.add(topShield);
  }

  const radialClearance = (outerInnerR - innerOuterR) * 0.92;
  if (kind === 'nf410_roller') {
    const count = 12;
    const rollerR = radialClearance * 0.46;
    const rollerH = width * 0.64;
    const rollerGeo = new THREE.CylinderGeometry(rollerR, rollerR, rollerH, 18);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const roller = new THREE.Mesh(rollerGeo, innerRaceMat);
      roller.position.set(Math.cos(a) * pitchR, 0, Math.sin(a) * pitchR);
      cageGroup.add(roller);
    }
    const cageRingGeo = makeAnnularRing(pitchR + 0.032, pitchR - 0.032, 0.024, 36, 0);
    const cageTop = new THREE.Mesh(cageRingGeo, cageMat);
    cageTop.position.y = halfW * 0.62;
    const cageBot = new THREE.Mesh(cageRingGeo, cageMat);
    cageBot.position.y = -halfW * 0.62 - 0.024;
    cageGroup.add(cageTop, cageBot);
  } else if (kind === '6410z_ball') {
    const count = 10;
    const ballR = radialClearance * 0.48;
    const ballGeo = new THREE.SphereGeometry(ballR, 18, 14);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const ball = new THREE.Mesh(ballGeo, innerRaceMat);
      ball.position.set(Math.cos(a) * pitchR, -0.008, Math.sin(a) * pitchR);
      cageGroup.add(ball);
    }
    const cageRing = new THREE.Mesh(
      new THREE.TorusGeometry(pitchR, ballR * 0.4, 10, 36),
      cageMat
    );
    cageRing.rotation.x = Math.PI / 2;
    cageGroup.add(cageRing);
  } else {
    const count = 12;
    const ballR = radialClearance * 0.36;
    const ballGeo = new THREE.SphereGeometry(ballR, 16, 12);
    for (let row = 0; row < 2; row++) {
      const yOff = row === 0 ? -width * 0.19 : width * 0.16;
      const rowAngle = row === 0 ? 0 : Math.PI / count;
      for (let i = 0; i < count; i++) {
        const a = rowAngle + (i / count) * Math.PI * 2;
        const ball = new THREE.Mesh(ballGeo, innerRaceMat);
        ball.position.set(Math.cos(a) * pitchR, yOff, Math.sin(a) * pitchR);
        cageGroup.add(ball);
      }
    }
    const cageRibbon = new THREE.Mesh(
      new THREE.TorusGeometry(pitchR, ballR * 0.36, 10, 36),
      cageMat
    );
    cageRibbon.rotation.x = Math.PI / 2;
    cageGroup.add(cageRibbon);
  }

  group.add(cageGroup);
  return { group, cageGroup, outerMesh };
}

export function buildHelicalThread(
  radius: number,
  height: number,
  turns: number,
  leftHand: boolean,
  material: THREE.Material
): THREE.Mesh {
  const pts: THREE.Vector3[] = [];
  const totalSteps = Math.max(48, Math.round(turns * 24));
  const dir = leftHand ? -1 : 1;
  for (let i = 0; i <= totalSteps; i++) {
    const t = i / totalSteps;
    const angle = dir * t * turns * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(angle) * radius, t * height, Math.sin(angle) * radius));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  const tubeGeo = new THREE.TubeGeometry(
    curve,
    totalSteps,
    Math.min(0.013, height / (turns * 3.2)),
    6,
    false
  );
  const mesh = new THREE.Mesh(tubeGeo, material);
  mesh.castShadow = true;
  return mesh;
}

/**
 * Precision KM10 slotted locknut with 4 recessed C-spanner notches cut into its OD (no protruding blocks)
 * + MB tab lock washer underneath.
 */
export function buildSlottedLockNut(
  innerR: number,
  outerR: number,
  height: number,
  material: THREE.Material,
  washerMat: THREE.Material
): THREE.Group {
  const grp = new THREE.Group();

  const washer = new THREE.Mesh(
    makeAnnularRing(outerR * 1.05, innerR * 0.99, 0.018, 40, 0.003),
    washerMat
  );
  grp.add(washer);

  // Build slotted circular perimeter (4 cut-in radial slots around circumference)
  const shape = new THREE.Shape();
  const notchHalfAngle = 0.13;
  const notchR = outerR * 0.87;
  for (let i = 0; i < 4; i++) {
    const centerA = (i * Math.PI) / 2;
    const prevEnd = centerA - Math.PI / 2 + notchHalfAngle;
    const notchStart = centerA - notchHalfAngle;
    const notchEnd = centerA + notchHalfAngle;
    if (i === 0) {
      shape.moveTo(Math.cos(prevEnd) * outerR, Math.sin(prevEnd) * outerR);
    }
    shape.absarc(0, 0, outerR, prevEnd, notchStart, false);
    shape.lineTo(Math.cos(notchStart) * notchR, Math.sin(notchStart) * notchR);
    shape.absarc(0, 0, notchR, notchStart, notchEnd, false);
    shape.lineTo(Math.cos(notchEnd) * outerR, Math.sin(notchEnd) * outerR);
  }
  shape.closePath();

  const hole = new THREE.Path();
  hole.absarc(0, 0, innerR, 0, Math.PI * 2, true);
  shape.holes.push(hole);

  const nutGeo = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.006,
    bevelSegments: 2,
    curveSegments: 48
  });
  nutGeo.rotateX(-Math.PI / 2);
  nutGeo.computeVertexNormals();

  const nutMesh = new THREE.Mesh(nutGeo, material);
  nutMesh.position.y = 0.02;
  nutMesh.castShadow = true;
  grp.add(nutMesh);

  return grp;
}

/**
 * Circular plate/flange with 4 integrated rounded radial bolting ears at 45°, 135°, 225°, 315°
 * (exact geometry of 8. Tutup Box in 2D Assy Rotex Top View D6 & Isometric A6).
 */
export function makeFourEarCircularLid(
  outerR: number,
  innerR: number,
  earReachR: number,
  earHalfWidth: number,
  earHoleR: number,
  height: number,
  bevel = 0.005
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const earAngles = [Math.PI * 0.25, Math.PI * 0.75, Math.PI * 1.25, Math.PI * 1.75];
  const deltaA = Math.asin(Math.min(0.95, earHalfWidth / outerR));
  const tipCenterR = earReachR - earHalfWidth;

  for (let i = 0; i < 4; i++) {
    const a = earAngles[i];
    const prevEnd = (i === 0 ? earAngles[3] - Math.PI * 2 : earAngles[i - 1]) + deltaA;
    const earStart = a - deltaA;
    const earEnd = a + deltaA;

    if (i === 0) {
      shape.moveTo(Math.cos(prevEnd) * outerR, Math.sin(prevEnd) * outerR);
    }
    shape.absarc(0, 0, outerR, prevEnd, earStart, false);

    // Tangential straight sides out to rounded semi-circular ear tip
    const cx = Math.cos(a) * tipCenterR;
    const cy = Math.sin(a) * tipCenterR;
    shape.absarc(cx, cy, earHalfWidth, a - Math.PI * 0.5, a + Math.PI * 0.5, false);
    shape.lineTo(Math.cos(earEnd) * outerR, Math.sin(earEnd) * outerR);

    if (earHoleR > 0.002) {
      const eh = new THREE.Path();
      eh.absarc(cx, cy, earHoleR, 0, Math.PI * 2, true);
      shape.holes.push(eh);
    }
  }
  shape.closePath();

  if (innerR > 0.002) {
    const centerHole = new THREE.Path();
    centerHole.absarc(0, 0, innerR, 0, Math.PI * 2, true);
    shape.holes.push(centerHole);
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: 56
  });
  geo.rotateX(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

/**
 * U-shaped radial bolting lug block welded onto the upper exterior of Pulley Box at 45° diagonals
 * (matching 2D Assy Rotex Top View D6, Front View C6, Top-Iso A6 & Bottom-Iso A5).
 */
export function makeWeldedCylinderEar(
  cylOuterR: number,
  earReachR: number,
  earHalfWidth: number,
  earHoleR: number,
  height: number,
  angle: number
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const rootR = cylOuterR - 0.03;
  const tipCenterR = earReachR - earHalfWidth;

  // Build in local +X then rotate by angle
  shape.moveTo(rootR, -earHalfWidth);
  shape.lineTo(tipCenterR, -earHalfWidth);
  shape.absarc(tipCenterR, 0, earHalfWidth, -Math.PI * 0.5, Math.PI * 0.5, false);
  shape.lineTo(rootR, earHalfWidth);
  shape.closePath();

  if (earHoleR > 0.002) {
    const hole = new THREE.Path();
    hole.absarc(tipCenterR, 0, earHoleR, 0, Math.PI * 2, true);
    shape.holes.push(hole);
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.004,
    bevelSegments: 2,
    curveSegments: 24
  });
  geo.rotateX(-Math.PI / 2);
  geo.rotateY(-angle);
  geo.computeVertexNormals();
  return geo;
}

/**
 * L-angle structural mounting skid (280 × 50 × 50 × 6 mm with R10 rounded bottom corners)
 * welded underneath Dudukan Housing Modif (matching Section A-A bottom profile & Bottom Iso A5).
 */
export function buildLAngleMountingSkid(
  lengthX: number,
  depthY: number,
  flangeZ: number,
  thickness: number,
  cornerR: number,
  inwardSignZ: 1 | -1,
  material: THREE.Material
): THREE.Group {
  const grp = new THREE.Group();
  const halfL = lengthX * 0.5;

  // Vertical web in XY with rounded bottom corners
  const webShape = new THREE.Shape();
  webShape.moveTo(-halfL, 0);
  webShape.lineTo(halfL, 0);
  webShape.lineTo(halfL, -depthY + cornerR);
  webShape.absarc(halfL - cornerR, -depthY + cornerR, cornerR, 0, -Math.PI * 0.5, true);
  webShape.lineTo(-halfL + cornerR, -depthY);
  webShape.absarc(-halfL + cornerR, -depthY + cornerR, cornerR, -Math.PI * 0.5, -Math.PI, true);
  webShape.lineTo(-halfL, 0);
  webShape.closePath();

  const webGeo = new THREE.ExtrudeGeometry(webShape, {
    depth: thickness,
    bevelEnabled: false,
    curveSegments: 16
  });
  if (inwardSignZ < 0) {
    webGeo.translate(0, 0, -thickness);
  }
  webGeo.computeVertexNormals();
  const webMesh = new THREE.Mesh(webGeo, material);
  webMesh.castShadow = true;
  webMesh.receiveShadow = true;
  grp.add(webMesh);

  // Horizontal top flange welded against base plate underside (Y = -thickness .. 0)
  const flangeGeo = new THREE.BoxGeometry(lengthX, thickness, flangeZ - thickness);
  const flangeMesh = new THREE.Mesh(flangeGeo, material);
  flangeMesh.position.set(
    0,
    -thickness * 0.5,
    inwardSignZ * (thickness + (flangeZ - thickness) * 0.5)
  );
  flangeMesh.castShadow = true;
  flangeMesh.receiveShadow = true;
  grp.add(flangeMesh);

  return grp;
}

/**
 * Exact cylindrical shaft segment with a physical transverse drilled through-hole along Z
 * (used for the Ø36.84 mm threaded top stud of 1. Taper Shaft with its cotter-pin cross-hole).
 */
export function makeCrossBoredCylinder(
  radius: number,
  height: number,
  holeRadius: number,
  segmentsX = 32
): THREE.BufferGeometry {
  const halfH = height * 0.5;
  const shape = new THREE.Shape();
  for (let i = 0; i <= segmentsX; i++) {
    const x = -radius + (2 * radius * i) / segmentsX;
    if (i === 0) shape.moveTo(x, -halfH);
    else shape.lineTo(x, -halfH);
  }
  shape.lineTo(radius, halfH);
  for (let i = segmentsX - 1; i >= 0; i--) {
    const x = -radius + (2 * radius * i) / segmentsX;
    shape.lineTo(x, halfH);
  }
  shape.closePath();

  const hole = new THREE.Path();
  hole.absarc(0, 0, holeRadius, 0, Math.PI * 2, true);
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: radius * 2,
    steps: 1,
    bevelEnabled: false,
    curveSegments: 28
  });
  geo.translate(0, 0, -radius);

  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const maxZ = Math.sqrt(Math.max(0, radius * radius - x * x));
    const normZ = radius > 0 ? z / radius : 0;
    pos.setZ(i, normZ * maxZ);
  }
  geo.computeVertexNormals();
  return geo;
}
