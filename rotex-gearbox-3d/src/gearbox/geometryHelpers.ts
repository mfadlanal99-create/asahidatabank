import * as THREE from 'three';

export function makeLatheFromPoints(
  pts: Array<[number, number]>,
  segments = 48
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
  segments = 48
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
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelSegments: 2,
    curveSegments: segments
  });
  geo.rotateX(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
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
  socketCap = false
): THREE.Group {
  const grp = new THREE.Group();
  const headGeo = socketCap
    ? new THREE.CylinderGeometry(headRadius, headRadius, headHeight, 20)
    : new THREE.CylinderGeometry(headRadius, headRadius, headHeight, 6);
  const washerGeo = new THREE.CylinderGeometry(headRadius * 1.45, headRadius * 1.45, headHeight * 0.28, 20);
  const socketHoleGeo = new THREE.CylinderGeometry(headRadius * 0.56, headRadius * 0.56, headHeight * 0.45, 6);

  for (let i = 0; i < count; i++) {
    const a = angleOffset + (i / count) * Math.PI * 2;
    const bx = Math.cos(a) * bcdRadius;
    const bz = Math.sin(a) * bcdRadius;

    if (washerMat) {
      const w = new THREE.Mesh(washerGeo, washerMat);
      w.position.set(bx, y + headHeight * 0.14, bz);
      w.castShadow = true;
      grp.add(w);
    }

    const head = new THREE.Mesh(headGeo, material);
    head.position.set(bx, y + headHeight * 0.5 + (washerMat ? headHeight * 0.28 : 0), bz);
    head.rotation.y = a;
    head.castShadow = true;
    grp.add(head);

    if (socketCap) {
      const hex = new THREE.Mesh(socketHoleGeo, material);
      hex.position.set(bx, head.position.y + headHeight * 0.34, bz);
      grp.add(hex);
    }
  }
  parent.add(grp);
  return grp;
}

export interface BearingBuildResult {
  group: THREE.Group;
  cageGroup: THREE.Group;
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

  // Inner race (chamfered)
  const innerWall = Math.max(0.045, (outerR - boreR) * 0.24);
  const innerOuterR = boreR + innerWall;
  const innerPts: Array<[number, number]> = [
    [boreR, -halfW + 0.015],
    [boreR + 0.015, -halfW],
    [innerOuterR - 0.01, -halfW],
    [innerOuterR, -halfW + 0.015],
    [innerOuterR, halfW - 0.015],
    [innerOuterR - 0.01, halfW],
    [boreR + 0.015, halfW],
    [boreR, halfW - 0.015],
    [boreR, -halfW + 0.015]
  ];
  const innerMesh = new THREE.Mesh(makeLatheFromPoints(innerPts, 48), innerRaceMat);
  innerMesh.castShadow = true;
  group.add(innerMesh);

  // Outer race (marked as shell/housing cuttable for Section A-A)
  const outerWall = Math.max(0.05, (outerR - boreR) * 0.26);
  const outerInnerR = outerR - outerWall;
  const outerPts: Array<[number, number]> = [
    [outerInnerR, -halfW + 0.015],
    [outerInnerR + 0.012, -halfW],
    [outerR - 0.015, -halfW],
    [outerR, -halfW + 0.015],
    [outerR, halfW - 0.015],
    [outerR - 0.015, halfW],
    [outerInnerR + 0.012, halfW],
    [outerInnerR, halfW - 0.015],
    [outerInnerR, -halfW + 0.015]
  ];
  const outerMesh = new THREE.Mesh(makeLatheFromPoints(outerPts, 48), outerRaceMat);
  outerMesh.castShadow = true;
  group.add(outerMesh);

  // Optional single-side or double Z-shield
  if (kind === '6410z_ball' || kind === '1310z_self_aligning') {
    const shieldGeo = makeAnnularRing(outerInnerR + 0.01, innerOuterR + 0.012, 0.014, 42);
    const topShield = new THREE.Mesh(shieldGeo, shieldMat);
    topShield.position.y = halfW - 0.022;
    group.add(topShield);
  }

  // Rolling elements + machined cage inside cageGroup
  const radialClearance = (outerInnerR - innerOuterR) * 0.92;
  if (kind === 'nf410_roller') {
    const count = 12;
    const rollerR = radialClearance * 0.46;
    const rollerH = width * 0.62;
    const rollerGeo = new THREE.CylinderGeometry(rollerR, rollerR, rollerH, 18);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const roller = new THREE.Mesh(rollerGeo, innerRaceMat);
      roller.position.set(Math.cos(a) * pitchR, 0, Math.sin(a) * pitchR);
      cageGroup.add(roller);
    }
    const cageRingGeo = makeAnnularRing(pitchR + 0.035, pitchR - 0.035, 0.028, 36);
    const cageTop = new THREE.Mesh(cageRingGeo, cageMat);
    cageTop.position.y = halfW * 0.62;
    const cageBot = new THREE.Mesh(cageRingGeo, cageMat);
    cageBot.position.y = -halfW * 0.62 - 0.028;
    cageGroup.add(cageTop, cageBot);
  } else if (kind === '6410z_ball') {
    const count = 10;
    const ballR = radialClearance * 0.48;
    const ballGeo = new THREE.SphereGeometry(ballR, 18, 14);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const ball = new THREE.Mesh(ballGeo, innerRaceMat);
      ball.position.set(Math.cos(a) * pitchR, -0.01, Math.sin(a) * pitchR);
      cageGroup.add(ball);
    }
    const cageRing = new THREE.Mesh(
      new THREE.TorusGeometry(pitchR, ballR * 0.42, 10, 36),
      cageMat
    );
    cageRing.rotation.x = Math.PI / 2;
    cageGroup.add(cageRing);
  } else {
    // 1310Z Double-row staggered self-aligning balls
    const count = 12;
    const ballR = radialClearance * 0.36;
    const ballGeo = new THREE.SphereGeometry(ballR, 16, 12);
    for (let row = 0; row < 2; row++) {
      const yOff = row === 0 ? -width * 0.2 : width * 0.16;
      const rowAngle = row === 0 ? 0 : Math.PI / count;
      for (let i = 0; i < count; i++) {
        const a = rowAngle + (i / count) * Math.PI * 2;
        const ball = new THREE.Mesh(ballGeo, innerRaceMat);
        ball.position.set(Math.cos(a) * pitchR, yOff, Math.sin(a) * pitchR);
        cageGroup.add(ball);
      }
    }
    const cageRibbon = new THREE.Mesh(
      new THREE.TorusGeometry(pitchR, ballR * 0.38, 10, 36),
      cageMat
    );
    cageRibbon.rotation.x = Math.PI / 2;
    cageGroup.add(cageRibbon);
  }

  group.add(cageGroup);
  return { group, cageGroup };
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
  const tubeGeo = new THREE.TubeGeometry(curve, totalSteps, Math.min(0.016, height / (turns * 3.1)), 6, false);
  const mesh = new THREE.Mesh(tubeGeo, material);
  mesh.castShadow = true;
  return mesh;
}

export function buildSlottedLockNut(
  innerR: number,
  outerR: number,
  height: number,
  material: THREE.Material,
  washerMat: THREE.Material
): THREE.Group {
  const grp = new THREE.Group();

  // Tab lock washer below nut
  const washer = new THREE.Mesh(makeAnnularRing(outerR * 1.12, innerR * 0.98, 0.022, 36), washerMat);
  grp.add(washer);

  // Main slotted nut body
  const nutBody = new THREE.Mesh(makeAnnularRing(outerR, innerR, height, 40), material);
  nutBody.position.y = 0.022;
  grp.add(nutBody);

  // 4 KM spanner lugs around perimeter so slots are unmistakably readable in 3D
  const lugGeo = new THREE.BoxGeometry(outerR * 0.24, height * 0.85, 0.045);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    const lug = new THREE.Mesh(lugGeo, material);
    lug.position.set(
      Math.cos(a) * (outerR + 0.02),
      0.022 + height * 0.45,
      Math.sin(a) * (outerR + 0.02)
    );
    lug.rotation.y = -a;
    lug.castShadow = true;
    grp.add(lug);
  }

  return grp;
}
