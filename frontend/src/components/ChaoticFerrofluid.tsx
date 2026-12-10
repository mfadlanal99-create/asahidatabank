import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";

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
  // Smooth magnetic attraction zone facing the cursor
  float magnetCone = smoothstep(0.08, 0.98, align);
  float apexPull = pow(max(0.0, align), 3.6);

  // 1. Calm, slow viscous liquid swell (gentle heavy oil motion)
  float slowWave = snoise(dir * 1.35 + vec3(uTime * 0.16, -uTime * 0.13, uTime * 0.11));
  float surfaceUndulation = slowWave * 0.065;

  // 2. Smooth, orderly Rosensweig magnetic lobes concentrated under cursor magnet
  vec3 spikeCoord = dir * 3.85 + vec3(uTime * 0.14, -uTime * 0.11, uTime * 0.15) - cDir * 0.35;
  float lobeA = snoise(spikeCoord);
  float lobeB = snoise(dir * 5.2 - vec3(uTime * 0.18, uTime * 0.12, -uTime * 0.14));

  // Rounded-base smooth conical ferrofluid peaks (never harsh jagged noise)
  float smoothPeaks = pow(clamp(lobeA * 0.5 + 0.5, 0.0, 1.0), 3.1) * 0.72
                    + pow(clamp(lobeB * 0.5 + 0.5, 0.0, 1.0), 3.6) * 0.42;

  float idlePresence = 0.085;
  float spikeHeight = smoothPeaks * (idlePresence + magnetCone * (0.46 + uCursorEnergy * 0.18) * uCursorStrength);

  // Smooth magnetic mound leaning gently toward the cursor position
  float magneticPull = (magnetCone * 0.24 + apexPull * 0.32) * uCursorStrength;

  vec3 displaced = dir * (baseRadius + surfaceUndulation + spikeHeight);
  displaced += cDir * (magneticPull + spikeHeight * magnetCone * 0.24 * uCursorStrength);
  return displaced;
}
`;

export function ChaoticFerrofluid() {
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = hostRef.current;
    if (!container) return;

    const width = container.clientWidth || 540;
    const height = container.clientHeight || 520;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 60);
    camera.position.set(0, 0.08, 7.2);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    // Subtle dark studio environment so glossy clearcoat highlights edge contours without turning silver
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    // Crisp rim lighting calibrated for pure jet-black glossy ferrofluid
    const keyLight = new THREE.DirectionalLight(0xf1f5f9, 1.9);
    keyLight.position.set(5.0, 5.8, 3.6);
    scene.add(keyLight);

    const coolEdge = new THREE.DirectionalLight(0x94a3b8, 1.05);
    coolEdge.position.set(-5.2, 2.6, -2.8);
    scene.add(coolEdge);

    const underRim = new THREE.DirectionalLight(0x475569, 0.65);
    underRim.position.set(0.0, -5.0, -2.5);
    scene.add(underRim);

    // Soft crimson magnetic reflection following the cursor
    const cursorGlossLight = new THREE.PointLight(0xff4655, 3.2, 9.5);
    cursorGlossLight.position.set(1.4, 0.8, 3.4);
    scene.add(cursorGlossLight);

    const ferroUniforms = {
      uTime: { value: 0 },
      uCursorDir: { value: new THREE.Vector3(0.4, 0.25, 0.88).normalize() },
      uCursorStrength: { value: 0.22 },
      uCursorEnergy: { value: 0.0 },
    };

    // Pure jet-black dielectric/obsidian liquid ferrofluid (glossy clearcoat, dark body)
    const ferroMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x010102,
      metalness: 0.14,
      roughness: 0.09,
      clearcoat: 1.0,
      clearcoatRoughness: 0.035,
      reflectivity: 0.92,
      envMapIntensity: 0.45,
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
float _eps = 0.022;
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

    const rawCoreGeo = new THREE.IcosahedronGeometry(1.52, 42);
    const coreGeo = mergeVertices(rawCoreGeo);
    rawCoreGeo.dispose();

    const ferroCore = new THREE.Mesh(coreGeo, ferroMaterial);
    cluster.add(ferroCore);

    // Smooth cursor tracking state
    const targetCursorLocal = new THREE.Vector3(0.9, 0.4, 2.2);
    const currentCursorLocal = new THREE.Vector3(0.9, 0.4, 2.2);
    const prevCursorScreen = { x: 0, y: 0, initialized: false };
    let cursorStrengthTarget = 0.22;
    let cursorStrength = 0.22;
    let cursorEnergyTarget = 0.0;
    let cursorEnergy = 0.0;
    let pointerActiveRecently = 0;

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const magnetPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -2.0);
    const planeHit = new THREE.Vector3();

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);

      pointerNdc.set(THREE.MathUtils.clamp(nx, -1.5, 1.35), THREE.MathUtils.clamp(ny, -1.35, 1.35));
      raycaster.setFromCamera(pointerNdc, camera);
      if (raycaster.ray.intersectPlane(magnetPlane, planeHit)) {
        const clampedLen = Math.min(2.9, planeHit.length());
        targetCursorLocal.copy(planeHit).normalize().multiplyScalar(Math.max(1.8, clampedLen));
        targetCursorLocal.z = Math.max(1.0, targetCursorLocal.z);
      }

      if (prevCursorScreen.initialized) {
        const dx = e.clientX - prevCursorScreen.x;
        const dy = e.clientY - prevCursorScreen.y;
        const dist = Math.hypot(dx, dy);
        cursorEnergyTarget = Math.min(0.85, cursorEnergyTarget + dist * 0.006);
      }
      prevCursorScreen.x = e.clientX;
      prevCursorScreen.y = e.clientY;
      prevCursorScreen.initialized = true;

      cursorStrengthTarget = 1.0;
      pointerActiveRecently = performance.now();
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });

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
    let prevMs = startMs;
    const tmpDirNorm = new THREE.Vector3();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const nowMs = performance.now();
      const dt = Math.min(0.033, Math.max(0.001, (nowMs - prevMs) / 1000));
      prevMs = nowMs;
      const t = (nowMs - startMs) / 1000;

      const idleSeconds = (nowMs - pointerActiveRecently) / 1000;
      if (pointerActiveRecently === 0 || idleSeconds > 3.2) {
        // Serene idle magnetic drift
        targetCursorLocal.set(
          Math.sin(t * 0.28) * 1.15,
          Math.cos(t * 0.22) * 0.85,
          2.05
        );
        cursorStrengthTarget = 0.24;
      } else if (idleSeconds > 0.8) {
        cursorStrengthTarget = 0.72;
      }

      // Viscous fluid damping so attraction feels silky and heavy, never twitchy
      cursorEnergyTarget = Math.max(0.0, cursorEnergyTarget * Math.pow(0.25, dt));
      cursorEnergy += (cursorEnergyTarget - cursorEnergy) * Math.min(1, dt * 4.2);
      cursorStrength += (cursorStrengthTarget - cursorStrength) * Math.min(1, dt * 3.4);
      currentCursorLocal.lerp(targetCursorLocal, Math.min(1, dt * 4.5));

      // Gentle magnetic lean toward cursor
      cluster.position.x += (currentCursorLocal.x * 0.065 - cluster.position.x) * Math.min(1, dt * 3.2);
      cluster.position.y +=
        (currentCursorLocal.y * 0.065 + Math.sin(t * 0.75) * 0.035 - cluster.position.y) * Math.min(1, dt * 3.2);

      tmpDirNorm.copy(currentCursorLocal).normalize();
      ferroUniforms.uTime.value = t;
      ferroUniforms.uCursorDir.value.copy(tmpDirNorm);
      ferroUniforms.uCursorStrength.value = cursorStrength;
      ferroUniforms.uCursorEnergy.value = cursorEnergy;

      cursorGlossLight.position.set(
        currentCursorLocal.x * 1.15,
        currentCursorLocal.y * 1.15,
        Math.max(2.6, currentCursorLocal.z + 1.4)
      );
      cursorGlossLight.intensity = 1.4 + cursorStrength * 2.2;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      resizeObs?.disconnect();
      if (scene.environment) scene.environment.dispose();
      coreGeo.dispose();
      ferroMaterial.dispose();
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
        minHeight: 440,
        position: "relative",
        cursor: "crosshair",
      }}
      aria-label="Calm black 3D ferrofluid attracted to cursor movement"
    />
  );
}
