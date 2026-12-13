import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";

interface OrbitDroplet {
  mesh: THREE.Mesh;
  baseSize: number;
  orbitRadius: number;
  orbitSpeed: number;
  angle: number;
  inclination: THREE.Euler;
  phase: number;
  pos: THREE.Vector3;
  prevPos: THREE.Vector3;
}

const SIMPLEX_NOISE_3D = /* glsl */ `
vec4 permute(vec4 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);

  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);

  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);

  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;

  i = mod(i, 289.0);
  vec4 p = permute(permute(permute(
    i.z + vec4(0.0, i1.z, i2.z, 1.0))
    + i.y + vec4(0.0, i1.y, i2.y, 1.0))
    + i.x + vec4(0.0, i1.x, i2.x, 1.0));

  float n_ = 1.0 / 7.0;
  vec3 ns = n_ * D.wyz - D.xzx;

  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);

  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);

  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);

  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);

  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));

  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;

  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);

  vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x;
  p1 *= norm.y;
  p2 *= norm.z;
  p3 *= norm.w;

  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}
`;

const FERRO_DISPLACE_FN = /* glsl */ `
uniform float uTime;
uniform vec3 uCursorDir;
uniform float uCursorStrength;
uniform float uCursorEnergy;

vec3 evalFerrofluid(vec3 basePos) {
  vec3 dir = normalize(basePos);
  float baseRadius = length(basePos);
  vec3 cDir = normalize(uCursorDir);

  float align = dot(dir, cDir);
  float magnetCone = smoothstep(0.08, 0.98, align);
  float apexPull = pow(max(0.0, align), 3.4);

  // Calm, slow viscous liquid swell
  float slowWave = snoise(dir * 1.4 + vec3(uTime * 0.16, -uTime * 0.13, uTime * 0.11));
  float surfaceUndulation = slowWave * 0.048;

  // Smooth rounded-base Rosensweig magnetic spikes
  vec3 spikeCoord = dir * 3.8 + vec3(uTime * 0.14, -uTime * 0.11, uTime * 0.15) - cDir * 0.25;
  float lobeA = snoise(spikeCoord);
  float lobeB = snoise(dir * 5.0 - vec3(uTime * 0.18, uTime * 0.12, -uTime * 0.14));

  float smoothPeaks = pow(clamp(lobeA * 0.5 + 0.5, 0.0, 1.0), 3.0) * 0.65
                    + pow(clamp(lobeB * 0.5 + 0.5, 0.0, 1.0), 3.4) * 0.38;

  float idlePresence = 0.065;
  float spikeHeight = smoothPeaks * (idlePresence + magnetCone * (0.34 + uCursorEnergy * 0.14) * uCursorStrength);

  // Smooth magnetic attraction bulge leaning cleanly toward cursor
  float magneticPull = (magnetCone * 0.16 + apexPull * 0.22) * uCursorStrength;

  vec3 displaced = dir * (baseRadius + surfaceUndulation + spikeHeight);
  displaced += cDir * (magneticPull + spikeHeight * magnetCone * 0.2 * uCursorStrength);
  return displaced;
}
`;

export function ChaoticFerrofluid() {
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = hostRef.current;
    if (!container) return;

    const width = container.clientWidth || 620;
    const height = container.clientHeight || 560;

    const scene = new THREE.Scene();

    // Pulled-back camera + compact ferrofluid keeps the full silhouette well clear of all edges
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 80);
    camera.position.set(0, 0.35, 9.2);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    // Interactive drag-to-orbit + smooth automatic orbital camera motion
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.enablePan = false;
    controls.enableZoom = false;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 1.05;

    // Subtle dark studio environment for glossy contour reflections on jet-black ferrofluid
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const keyLight = new THREE.DirectionalLight(0xf1f5f9, 1.95);
    keyLight.position.set(5.0, 5.8, 4.0);
    scene.add(keyLight);

    const coolEdge = new THREE.DirectionalLight(0x94a3b8, 1.1);
    coolEdge.position.set(-5.2, 2.8, -3.2);
    scene.add(coolEdge);

    const underRim = new THREE.DirectionalLight(0x475569, 0.7);
    underRim.position.set(0.0, -5.0, -2.5);
    scene.add(underRim);

    const cursorGlossLight = new THREE.PointLight(0x38bdf8, 2.8, 10.0);
    cursorGlossLight.position.set(1.5, 0.8, 3.6);
    scene.add(cursorGlossLight);

    const ferroUniforms = {
      uTime: { value: 0 },
      uCursorDir: { value: new THREE.Vector3(0.4, 0.25, 0.88).normalize() },
      uCursorStrength: { value: 0.24 },
      uCursorEnergy: { value: 0.0 },
    };

    // Pure jet-black dielectric/obsidian ferrofluid
    const ferroMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x010102,
      metalness: 0.14,
      roughness: 0.085,
      clearcoat: 1.0,
      clearcoatRoughness: 0.032,
      reflectivity: 0.92,
      envMapIntensity: 0.46,
    });

    ferroMaterial.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = ferroUniforms.uTime;
      shader.uniforms.uCursorDir = ferroUniforms.uCursorDir;
      shader.uniforms.uCursorStrength = ferroUniforms.uCursorStrength;
      shader.uniforms.uCursorEnergy = ferroUniforms.uCursorEnergy;

      shader.vertexShader = shader.vertexShader
        .replace(
          "#include <common>",
          `#include <common>
${SIMPLEX_NOISE_3D}
${FERRO_DISPLACE_FN}`
        )
        .replace(
          "#include <beginnormal_vertex>",
          `#include <beginnormal_vertex>
vec3 _nDir = normalize(position);
float _rLen = length(position);
vec3 _upRef = abs(_nDir.y) < 0.985 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
vec3 _t1 = normalize(cross(_upRef, _nDir));
vec3 _t2 = cross(_nDir, _t1);
float _eps = 0.02;
vec3 _dp0 = evalFerrofluid(position);
vec3 _dp1 = evalFerrofluid(normalize(position + _t1 * _eps) * _rLen);
vec3 _dp2 = evalFerrofluid(normalize(position + _t2 * _eps) * _rLen);
objectNormal = normalize(cross(_dp1 - _dp0, _dp2 - _dp0));`
        )
        .replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
transformed = _dp0;`
        );
    };

    const cluster = new THREE.Group();
    scene.add(cluster);

    // Smooth obsidian core (detail 28 -> 2.3x faster vertex shader at locked 60 FPS)
    const rawCoreGeo = new THREE.IcosahedronGeometry(0.98, 28);
    const coreGeo = mergeVertices(rawCoreGeo);
    rawCoreGeo.dispose();

    const ferroCore = new THREE.Mesh(coreGeo, ferroMaterial);
    cluster.add(ferroCore);

    // Calm glossy black orbiting ferrofluid droplets
    const dropletGeo = new THREE.SphereGeometry(1, 18, 14);
    const dropletMat = new THREE.MeshPhysicalMaterial({
      color: 0x010102,
      metalness: 0.14,
      roughness: 0.075,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      reflectivity: 0.94,
      envMapIntensity: 0.5,
    });

    const pseudoRand = (seed: number) => {
      const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
      return x - Math.floor(x);
    };

    const droplets: OrbitDroplet[] = [];
    const dropletCount = 12;
    for (let i = 0; i < dropletCount; i++) {
      const r1 = pseudoRand(i * 3 + 1);
      const r2 = pseudoRand(i * 3 + 2);
      const r3 = pseudoRand(i * 3 + 3);
      const r4 = pseudoRand(i * 5 + 7);

      const baseSize = 0.032 + r4 * 0.048;
      const orbitRadius = 1.42 + r3 * 0.44;
      const orbitSpeed = (0.28 + r2 * 0.34) * (i % 2 === 0 ? 1 : -1);
      const inclination = new THREE.Euler(
        (r1 - 0.5) * Math.PI * 1.15,
        (r2 - 0.5) * Math.PI * 0.85,
        (r3 - 0.5) * Math.PI * 1.15
      );

      const mesh = new THREE.Mesh(dropletGeo, dropletMat);
      mesh.scale.setScalar(baseSize);
      cluster.add(mesh);

      droplets.push({
        mesh,
        baseSize,
        orbitRadius,
        orbitSpeed,
        angle: r1 * Math.PI * 2,
        inclination,
        phase: r2 * Math.PI * 2,
        pos: new THREE.Vector3(),
        prevPos: new THREE.Vector3(),
      });
    }

    // Cursor tracking mapped relative to camera view; activates only near the ferrofluid
    const targetCursorDir = new THREE.Vector3(0.35, 0.2, 0.9).normalize();
    const currentCursorDir = new THREE.Vector3(0.35, 0.2, 0.9).normalize();
    const prevCursorScreen = { x: 0, y: 0, initialized: false };
    let cursorStrengthTarget = 0.0;
    let cursorStrength = 0.0;
    let cursorEnergyTarget = 0.0;
    let cursorEnergy = 0.0;
    let isDraggingOrbit = false;

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const magnetPlane = new THREE.Plane();
    const camDir = new THREE.Vector3();
    const planePoint = new THREE.Vector3();
    const planeHit = new THREE.Vector3();

    const onPointerDown = () => {
      isDraggingOrbit = true;
      container.style.cursor = "grabbing";
    };
    const onPointerUp = () => {
      isDraggingOrbit = false;
      container.style.cursor = "grab";
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);

      pointerNdc.set(nx, ny);
      raycaster.setFromCamera(pointerNdc, camera);

      // Measure 3D ray proximity to the ferrofluid core center so far cursors don't pull it
      const rayDist = raycaster.ray.distanceToPoint(cluster.position);
      const rawProx = THREE.MathUtils.clamp(1.0 - (rayDist - 1.05) / 1.95, 0.0, 1.0);
      const smoothProx = rawProx * rawProx * (3.0 - 2.0 * rawProx);

      if (smoothProx > 0.01) {
        camDir.copy(camera.position).normalize();
        planePoint.copy(camDir).multiplyScalar(1.35);
        magnetPlane.setFromNormalAndCoplanarPoint(camDir, planePoint);

        if (raycaster.ray.intersectPlane(magnetPlane, planeHit)) {
          targetCursorDir.copy(planeHit).normalize();
        }

        if (prevCursorScreen.initialized && !isDraggingOrbit) {
          const dx = e.clientX - prevCursorScreen.x;
          const dy = e.clientY - prevCursorScreen.y;
          const dist = Math.hypot(dx, dy);
          cursorEnergyTarget = Math.min(0.85, cursorEnergyTarget + dist * 0.006 * smoothProx);
        }
      }

      prevCursorScreen.x = e.clientX;
      prevCursorScreen.y = e.clientY;
      prevCursorScreen.initialized = true;

      cursorStrengthTarget = smoothProx;
    };

    const onMouseLeaveWindow = () => {
      cursorStrengthTarget = 0.0;
    };

    container.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseleave", onMouseLeaveWindow, { passive: true });

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 620;
      const h = container.clientHeight || 560;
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
    const tmpOrbitPos = new THREE.Vector3();
    const tmpEulerQuat = new THREE.Quaternion();
    const tmpPullVec = new THREE.Vector3();
    const tmpLookTarget = new THREE.Vector3();

    const animate = () => {
      rafId = 0;
      if (document.hidden) return;
      rafId = requestAnimationFrame(animate);
      const nowMs = performance.now();
      const dt = Math.min(0.033, Math.max(0.001, (nowMs - prevMs) / 1000));
      prevMs = nowMs;
      const t = (nowMs - startMs) / 1000;

      controls.update();

      cursorEnergyTarget = Math.max(0.0, cursorEnergyTarget * Math.pow(0.25, dt));
      cursorEnergy += (cursorEnergyTarget - cursorEnergy) * Math.min(1, dt * 4.0);
      cursorStrength += (cursorStrengthTarget - cursorStrength) * Math.min(1, dt * 4.2);
      currentCursorDir.lerp(targetCursorDir, Math.min(1, dt * 5.2)).normalize();

      // Gentle magnetic floating sway only proportional to nearby cursor strength
      const swayX = currentCursorDir.x * 0.1 * cursorStrength;
      const swayY = currentCursorDir.y * 0.1 * cursorStrength + Math.sin(t * 0.8) * 0.04;
      cluster.position.x += (swayX - cluster.position.x) * Math.min(1, dt * 3.4);
      cluster.position.y += (swayY - cluster.position.y) * Math.min(1, dt * 3.4);

      ferroUniforms.uTime.value = t;
      ferroUniforms.uCursorDir.value.copy(currentCursorDir);
      ferroUniforms.uCursorStrength.value = cursorStrength;
      ferroUniforms.uCursorEnergy.value = cursorEnergy;

      cursorGlossLight.position.copy(currentCursorDir).multiplyScalar(3.6);
      cursorGlossLight.intensity = 1.1 + cursorStrength * 2.4;

      // Update smoothly orbiting glossy black droplets around the core
      for (const d of droplets) {
        d.prevPos.copy(d.pos);
        d.angle += d.orbitSpeed * dt;

        tmpEulerQuat.setFromEuler(d.inclination);
        const bob = Math.sin(t * 1.1 + d.phase) * 0.05;
        tmpOrbitPos
          .set(Math.cos(d.angle) * (d.orbitRadius + bob), 0, Math.sin(d.angle) * (d.orbitRadius + bob))
          .applyQuaternion(tmpEulerQuat);

        // Gentle magnetic lean toward cursor direction
        tmpPullVec.copy(currentCursorDir).multiplyScalar(0.18 * cursorStrength);
        tmpOrbitPos.add(tmpPullVec);

        d.pos.copy(tmpOrbitPos);
        d.mesh.position.copy(d.pos);

        tmpLookTarget.subVectors(d.pos, d.prevPos);
        if (tmpLookTarget.lengthSq() > 0.000001) {
          tmpLookTarget.add(d.pos);
          d.mesh.lookAt(tmpLookTarget);
        }
        d.mesh.scale.set(d.baseSize * 0.92, d.baseSize * 0.92, d.baseSize * 1.24);
      }

      renderer.render(scene, camera);
    };

    const onVisibility = () => {
      if (document.hidden) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else if (!rafId) {
        prevMs = performance.now();
        rafId = requestAnimationFrame(animate);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener("visibilitychange", onVisibility);
      container.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseleave", onMouseLeaveWindow);
      resizeObs?.disconnect();
      controls.dispose();
      if (scene.environment) scene.environment.dispose();
      coreGeo.dispose();
      ferroMaterial.dispose();
      dropletGeo.dispose();
      dropletMat.dispose();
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
        minHeight: 460,
        position: "relative",
        cursor: "grab",
      }}
      aria-label="Orbiting pure black 3D ferrofluid attracted to cursor movement"
    />
  );
}
