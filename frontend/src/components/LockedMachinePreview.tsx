import { useEffect, useRef } from "react";
import * as THREE from "three";

interface LockedMachinePreviewProps {
  machineId: string;
}

export function LockedMachinePreview({ machineId }: LockedMachinePreviewProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = hostRef.current;
    if (!container) return;

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 420;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 50);
    camera.position.set(3.8, 2.3, 4.5);
    camera.lookAt(0, 0.55, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const ghostFill = new THREE.MeshBasicMaterial({
      color: 0xdbeafe,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
    });
    const ghostAccentFill = new THREE.MeshBasicMaterial({
      color: 0x007aff,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
    });
    const wireBone = new THREE.LineBasicMaterial({
      color: 0x475569,
      transparent: true,
      opacity: 0.42,
    });
    const wireCrimson = new THREE.LineBasicMaterial({
      color: 0x007aff,
      transparent: true,
      opacity: 0.72,
    });

    const addPart = (
      parent: THREE.Object3D,
      geo: THREE.BufferGeometry,
      accent = false
    ): THREE.Group => {
      const holder = new THREE.Group();
      const mesh = new THREE.Mesh(geo, accent ? ghostAccentFill : ghostFill);
      const edges = new THREE.LineSegments(
        new THREE.EdgesGeometry(geo, 22),
        accent ? wireCrimson : wireBone
      );
      holder.add(mesh, edges);
      parent.add(holder);
      return holder;
    };

    // Subtle iOS 27 studio floor ring & soft blueprint grid
    const ringGeo = new THREE.RingGeometry(1.78, 1.81, 64);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x007aff,
      transparent: true,
      opacity: 0.34,
      side: THREE.DoubleSide,
    });
    const floorRing = new THREE.Mesh(ringGeo, ringMat);
    floorRing.rotation.x = -Math.PI / 2;
    floorRing.position.y = -0.35;
    scene.add(floorRing);

    const polarGrid = new THREE.PolarGridHelper(1.72, 12, 4, 48, 0x94a3b8, 0xcbd5e1);
    polarGrid.position.y = -0.36;
    scene.add(polarGrid);

    const root = new THREE.Group();
    scene.add(root);

    const animatedParts: Array<{ obj: THREE.Object3D; axis: "x" | "z"; speed: number }> = [];

    if (machineId === "cullet-crusher") {
      // Base structural skid
      const skid = addPart(root, new THREE.BoxGeometry(2.2, 0.16, 1.65));
      skid.position.y = -0.22;

      // Crusher chamber housing
      const chamber = addPart(root, new THREE.BoxGeometry(1.45, 0.92, 1.25));
      chamber.position.y = 0.32;

      // Flared inlet hopper chute (4-sided frustum)
      const chute = addPart(root, new THREE.CylinderGeometry(1.08, 0.72, 0.78, 4), true);
      chute.rotation.y = Math.PI / 4;
      chute.position.y = 1.17;

      // Twin counter-rotating crusher shafts + toothed rings
      for (const side of [-0.3, 0.3]) {
        const rotorGroup = new THREE.Group();
        rotorGroup.position.set(side, 0.34, 0);
        root.add(rotorGroup);

        const shaft = addPart(rotorGroup, new THREE.CylinderGeometry(0.11, 0.11, 1.5, 10), true);
        shaft.rotation.x = Math.PI / 2;

        for (let r = -2; r <= 2; r++) {
          const disc = addPart(rotorGroup, new THREE.CylinderGeometry(0.24, 0.24, 0.09, 8), true);
          disc.rotation.x = Math.PI / 2;
          disc.position.z = r * 0.22;
        }
        animatedParts.push({ obj: rotorGroup, axis: "z", speed: side < 0 ? 0.65 : -0.65 });
      }

      // Drive motor & gearbox block on side
      const motor = addPart(root, new THREE.CylinderGeometry(0.22, 0.22, 0.65, 14), true);
      motor.rotation.z = Math.PI / 2;
      motor.position.set(-1.12, 0.34, 0.25);
    } else if (machineId === "weigh-hopper") {
      // Structural 4-post support tower
      const frameY = 0.65;
      for (const sx of [-0.95, 0.95]) {
        for (const sz of [-0.95, 0.95]) {
          const leg = addPart(root, new THREE.BoxGeometry(0.1, 2.0, 0.1));
          leg.position.set(sx, frameY, sz);

          // Load-cell mounting bracket pads
          const loadCell = addPart(root, new THREE.BoxGeometry(0.22, 0.12, 0.22), true);
          loadCell.position.set(sx * 0.85, 1.05, sz * 0.85);
        }
      }
      const topFrame = addPart(root, new THREE.BoxGeometry(2.05, 0.1, 2.05));
      topFrame.position.y = 1.65;

      // Upper cylindrical weigh bin + lower discharge cone
      const bin = addPart(root, new THREE.CylinderGeometry(0.84, 0.84, 0.78, 12));
      bin.position.y = 1.02;

      const cone = addPart(root, new THREE.CylinderGeometry(0.84, 0.24, 0.75, 12), true);
      cone.position.y = 0.26;

      // Discharge butterfly/clam-shell gate assembly
      const gate = addPart(root, new THREE.BoxGeometry(0.56, 0.24, 0.56), true);
      gate.position.y = -0.22;
      animatedParts.push({ obj: gate, axis: "x", speed: 0.3 });
    } else {
      // Belt Conveyor: tilted truss + pulleys + idler rollers
      const conveyorAssembly = new THREE.Group();
      conveyorAssembly.position.y = 0.55;
      conveyorAssembly.rotation.z = 0.26;
      root.add(conveyorAssembly);

      // Side channel truss rails
      for (const sz of [-0.46, 0.46]) {
        const rail = addPart(conveyorAssembly, new THREE.BoxGeometry(3.3, 0.22, 0.08));
        rail.position.z = sz;
      }

      // Belt span silhouette
      const belt = addPart(conveyorAssembly, new THREE.BoxGeometry(3.25, 0.06, 0.78), true);
      belt.position.y = 0.12;

      // Head & tail pulleys
      for (const sx of [-1.62, 1.62]) {
        const pulley = addPart(conveyorAssembly, new THREE.CylinderGeometry(0.18, 0.18, 0.92, 14), true);
        pulley.rotation.x = Math.PI / 2;
        pulley.position.x = sx;
        animatedParts.push({ obj: pulley, axis: "z", speed: 0.9 });
      }

      // Carry rollers along span
      for (let rx = -1.1; rx <= 1.11; rx += 0.55) {
        const roller = addPart(conveyorAssembly, new THREE.CylinderGeometry(0.06, 0.06, 0.84, 8));
        roller.rotation.x = Math.PI / 2;
        roller.position.set(rx, 0.07, 0);
        animatedParts.push({ obj: roller, axis: "z", speed: 1.5 });
      }

      // Vertical support A-legs
      const frontLeg = addPart(root, new THREE.BoxGeometry(0.12, 1.25, 0.85));
      frontLeg.position.set(0.85, 0.28, 0);
      const rearLeg = addPart(root, new THREE.BoxGeometry(0.12, 0.62, 0.85));
      rearLeg.position.set(-0.95, -0.02, 0);
    }

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 420;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObs =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(handleResize) : null;
    resizeObs?.observe(container);

    let rafId = 0;
    const startMs = performance.now();
    let prevMs = startMs;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const nowMs = performance.now();
      const dt = Math.min(0.033, Math.max(0.001, (nowMs - prevMs) / 1000));
      prevMs = nowMs;
      const t = (nowMs - startMs) / 1000;

      root.rotation.y = t * 0.26;
      root.position.y = Math.sin(t * 1.15) * 0.04;

      for (const item of animatedParts) {
        if (item.axis === "z") {
          item.obj.rotation.z += item.speed * dt;
        } else {
          item.obj.rotation.x = Math.sin(t * 1.4) * item.speed;
        }
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObs?.disconnect();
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
      ringGeo.dispose();
      ringMat.dispose();
      ghostFill.dispose();
      ghostAccentFill.dispose();
      wireBone.dispose();
      wireCrimson.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [machineId]);

  return (
    <div
      ref={hostRef}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
      }}
      aria-label={`Wireframe 3D CAD preview for ${machineId}`}
    />
  );
}
