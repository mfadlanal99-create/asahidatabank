import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

interface ShardNode {
  mesh: THREE.Object3D;
  basePos: THREE.Vector3;
  baseRot: THREE.Euler;
  orbitAxis: THREE.Vector3;
  orbitSpeed: number;
  spinSpeed: THREE.Vector3;
  floatAmp: number;
  floatFreq: number;
  phase: number;
}

export function ChaoticMetalSculpture() {
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = hostRef.current;
    if (!container) return;

    const width = container.clientWidth || 540;
    const height = container.clientHeight || 520;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 60);
    camera.position.set(0, 0.2, 8.2);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    // Metallic studio reflections
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.035).texture;
    pmrem.dispose();

    // Dramatic Valorant lighting: crisp white key + hot crimson rim + cold steel underfill
    const ambient = new THREE.AmbientLight(0x94a3b8, 0.35);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff1e6, 2.6);
    keyLight.position.set(5.5, 6.5, 5.2);
    scene.add(keyLight);

    const crimsonRim = new THREE.DirectionalLight(0xff4655, 3.2);
    crimsonRim.position.set(-5.8, -1.2, -3.6);
    scene.add(crimsonRim);

    const topCrimson = new THREE.PointLight(0xff4655, 5.5, 14);
    topCrimson.position.set(2.4, 3.2, 2.2);
    scene.add(topCrimson);

    const steelFill = new THREE.DirectionalLight(0x60a5fa, 1.35);
    steelFill.position.set(-4.2, 4.0, 3.8);
    scene.add(steelFill);

    // PBR Industrial Metallic Materials
    const darkTitanium = new THREE.MeshStandardMaterial({
      color: 0x1e2936,
      metalness: 0.92,
      roughness: 0.24,
    });
    const machinedChrome = new THREE.MeshStandardMaterial({
      color: 0xd8dee6,
      metalness: 0.96,
      roughness: 0.14,
    });
    const gunmetalSteel = new THREE.MeshStandardMaterial({
      color: 0x4b5868,
      metalness: 0.9,
      roughness: 0.3,
    });
    const crimsonAlloy = new THREE.MeshStandardMaterial({
      color: 0xff4655,
      metalness: 0.78,
      roughness: 0.22,
      emissive: 0x8f111f,
      emissiveIntensity: 0.55,
    });
    const wireframeMat = new THREE.LineBasicMaterial({
      color: 0xece8e1,
      transparent: true,
      opacity: 0.22,
    });

    const cluster = new THREE.Group();
    scene.add(cluster);

    // 1. Fractured Metallic Core (Counter-rotating armored shells + glowing Valorant core)
    const coreGroup = new THREE.Group();
    cluster.add(coreGroup);

    const coreDiamond = new THREE.Mesh(new THREE.OctahedronGeometry(0.68, 0), crimsonAlloy);
    coreDiamond.scale.set(0.85, 1.35, 0.85);
    coreGroup.add(coreDiamond);

    const shellGeoA = new THREE.IcosahedronGeometry(1.12, 0);
    const shellA = new THREE.Mesh(shellGeoA, darkTitanium);
    shellA.scale.set(1.05, 0.72, 1.05);
    coreGroup.add(shellA);

    const shellWire = new THREE.LineSegments(new THREE.EdgesGeometry(shellGeoA), wireframeMat);
    shellWire.scale.set(1.18, 0.82, 1.18);
    coreGroup.add(shellWire);

    // 2. Eccentric Slotted Metal Gyro Rings
    const ringGroupA = new THREE.Group();
    const ringGroupB = new THREE.Group();
    const ringGroupC = new THREE.Group();
    cluster.add(ringGroupA, ringGroupB, ringGroupC);

    const ringSpecs = [
      { group: ringGroupA, r: 2.05, tube: 0.045, mat: machinedChrome, tilt: [0.55, 0.2, 0.85] as const },
      { group: ringGroupB, r: 2.45, tube: 0.055, mat: darkTitanium, tilt: [-0.82, 0.45, -0.32] as const },
      { group: ringGroupC, r: 2.85, tube: 0.025, mat: crimsonAlloy, tilt: [0.22, -0.95, 0.62] as const },
    ];

    for (const rs of ringSpecs) {
      rs.group.rotation.set(rs.tilt[0], rs.tilt[1], rs.tilt[2]);
      const arcMesh = new THREE.Mesh(new THREE.TorusGeometry(rs.r, rs.tube, 8, 48, Math.PI * 1.48), rs.mat);
      rs.group.add(arcMesh);

      const counterArc = new THREE.Mesh(
        new THREE.TorusGeometry(rs.r + 0.09, rs.tube * 0.55, 6, 32, Math.PI * 0.52),
        gunmetalSteel
      );
      counterArc.rotation.z = Math.PI * 1.56;
      rs.group.add(counterArc);

      // Structural brackets clamped along the ring
      for (let i = 0; i < 4; i++) {
        const ang = (i / 4) * Math.PI * 1.4;
        const lug = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, 0.16), machinedChrome);
        lug.position.set(Math.cos(ang) * rs.r, Math.sin(ang) * rs.r, 0);
        lug.rotation.z = ang;
        rs.group.add(lug);
      }
    }

    // 3. Asymmetric Chaotic Interlocking Metal Girders, Blades, & Struts
    const shardsGroup = new THREE.Group();
    cluster.add(shardsGroup);

    const bladeShape = new THREE.Shape();
    bladeShape.moveTo(-0.08, -0.72);
    bladeShape.lineTo(0.11, -0.54);
    bladeShape.lineTo(0.06, 0.72);
    bladeShape.lineTo(-0.12, 0.44);
    bladeShape.closePath();

    const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
      depth: 0.07,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.015,
      bevelSegments: 2,
    });
    bladeGeo.center();

    const girderGeo = new THREE.BoxGeometry(0.12, 1.45, 0.12);
    const plateGeo = new THREE.BoxGeometry(0.46, 0.78, 0.06);
    const pistonGeo = new THREE.CylinderGeometry(0.045, 0.045, 1.35, 10);
    const polyShardGeo = new THREE.TetrahedronGeometry(0.28, 0);

    // Deterministic seeded chaos so every frame stays balanced & sharp
    const pseudoRand = (seed: number) => {
      const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
      return x - Math.floor(x);
    };

    const shards: ShardNode[] = [];
    const totalShards = 34;

    for (let i = 0; i < totalShards; i++) {
      const r1 = pseudoRand(i * 3 + 1);
      const r2 = pseudoRand(i * 3 + 2);
      const r3 = pseudoRand(i * 3 + 3);
      const r4 = pseudoRand(i * 5 + 7);

      const kind = i % 5;
      let geo: THREE.BufferGeometry = girderGeo;
      let mat: THREE.Material = darkTitanium;

      if (kind === 0) {
        geo = bladeGeo;
        mat = i % 10 === 0 ? crimsonAlloy : machinedChrome;
      } else if (kind === 1) {
        geo = girderGeo;
        mat = darkTitanium;
      } else if (kind === 2) {
        geo = plateGeo;
        mat = gunmetalSteel;
      } else if (kind === 3) {
        geo = pistonGeo;
        mat = machinedChrome;
      } else {
        geo = polyShardGeo;
        mat = r4 > 0.65 ? crimsonAlloy : gunmetalSteel;
      }

      const mesh = new THREE.Mesh(geo, mat);
      const scale = 0.68 + r4 * 0.75;
      mesh.scale.set(scale, scale * (0.85 + r1 * 0.65), scale);

      // Add subtle edge wireframe on dark structural plates & girders
      if (kind === 1 || kind === 2) {
        const edge = new THREE.LineSegments(new THREE.EdgesGeometry(geo), wireframeMat);
        mesh.add(edge);
      }

      const theta = r1 * Math.PI * 2;
      const phi = Math.acos(2 * r2 - 1);
      const radius = 1.25 + r3 * 1.45;
      const basePos = new THREE.Vector3(
        radius * Math.sin(phi) * Math.cos(theta),
        radius * Math.cos(phi) * 0.92,
        radius * Math.sin(phi) * Math.sin(theta)
      );

      mesh.position.copy(basePos);
      const baseRot = new THREE.Euler(r1 * Math.PI * 2, r2 * Math.PI * 2, r3 * Math.PI * 2);
      mesh.rotation.copy(baseRot);
      shardsGroup.add(mesh);

      const orbitAxis = new THREE.Vector3(r2 - 0.5, r3 - 0.5, r1 - 0.5).normalize();
      shards.push({
        mesh,
        basePos,
        baseRot,
        orbitAxis,
        orbitSpeed: (r4 - 0.5) * 0.36,
        spinSpeed: new THREE.Vector3((r1 - 0.5) * 0.75, (r2 - 0.5) * 0.75, (r3 - 0.5) * 0.75),
        floatAmp: 0.08 + r2 * 0.16,
        floatFreq: 0.9 + r3 * 1.5,
        phase: r1 * Math.PI * 2,
      });
    }

    // Mouse parallax tracking
    const targetTilt = { x: 0, y: 0 };
    const currentTilt = { x: 0, y: 0 };
    const onPointerMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      const ny = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;
      targetTilt.y = nx * 0.28;
      targetTilt.x = ny * 0.2;
    };
    window.addEventListener("mousemove", onPointerMove);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 540;
      const h = container.clientHeight || 520;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObs =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(handleResize) : null;
    resizeObs?.observe(container);

    let rafId = 0;
    const startMs = performance.now();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = (performance.now() - startMs) / 1000;

      currentTilt.x += (targetTilt.x - currentTilt.x) * 0.06;
      currentTilt.y += (targetTilt.y - currentTilt.y) * 0.06;

      // Global tectonic drift + mouse response
      cluster.rotation.y = t * 0.22 + currentTilt.y;
      cluster.rotation.x = Math.sin(t * 0.4) * 0.12 + currentTilt.x;

      // Core fracture pulse
      coreDiamond.rotation.y = -t * 1.1;
      coreDiamond.rotation.x = t * 0.65;
      shellA.rotation.x = -t * 0.35;
      shellA.rotation.y = t * 0.48;
      shellWire.rotation.copy(shellA.rotation);
      const pulse = 1 + Math.sin(t * 2.4) * 0.06;
      coreDiamond.scale.set(0.85 * pulse, 1.35 * pulse, 0.85 * pulse);

      // Eccentric metallic gyro rings
      ringGroupA.rotation.z += 0.0085;
      ringGroupB.rotation.x -= 0.0062;
      ringGroupC.rotation.y += 0.011;

      // Individual chaotic shard turbulence
      for (const s of shards) {
        const radialOffset = Math.sin(t * s.floatFreq + s.phase) * s.floatAmp;
        const pos = s.basePos.clone().applyAxisAngle(s.orbitAxis, t * s.orbitSpeed);
        pos.addScaledVector(pos.clone().normalize(), radialOffset);
        s.mesh.position.copy(pos);

        s.mesh.rotation.x = s.baseRot.x + t * s.spinSpeed.x;
        s.mesh.rotation.y = s.baseRot.y + t * s.spinSpeed.y;
        s.mesh.rotation.z = s.baseRot.z + t * s.spinSpeed.z;
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", onPointerMove);
      resizeObs?.disconnect();
      if (scene.environment) scene.environment.dispose();
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh || (obj as THREE.LineSegments).isLineSegments) {
          const m = obj as THREE.Mesh;
          m.geometry?.dispose();
          if (Array.isArray(m.material)) {
            m.material.forEach((mat) => mat.dispose());
          } else {
            m.material?.dispose();
          }
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={hostRef}
      style={{
        width: "100%",
        height: "100%",
        minHeight: 420,
        position: "relative",
      }}
      aria-label="3D Chaotic Metal Structure"
    />
  );
}
