import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";

interface FerroDroplet {
  mesh: THREE.Mesh;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  baseRadius: number;
  swirlAxis: THREE.Vector3;
  orbitRadius: number;
  phase: number;
  chaosFreq: number;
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

varying float vSpikeLevel;
varying float vMagnetPull;

vec3 evalFerrofluid(vec3 basePos, out float outSpike, out float outMagnet) {
  vec3 dir = normalize(basePos);
  float baseRadius = length(basePos);
  vec3 cDir = normalize(uCursorDir);

  float align = dot(dir, cDir);
  float magnetCone = smoothstep(-0.22, 0.96, align);
  float hotCore = pow(max(0.0, align), 4.5);

  // 1. Chaotic viscous surface undulation
  float warpNoise = snoise(dir * 1.65 + vec3(uTime * 0.38, -uTime * 0.31, uTime * 0.27));
  float breath = 1.0 + warpNoise * (0.14 + uCursorEnergy * 0.04);

  // 2. Domain-warped Rosensweig magnetic spikes
  vec3 flowCoord = dir * (2.75 + magnetCone * 1.45)
    + vec3(uTime * 0.52, -uTime * 0.44, uTime * 0.58)
    + cDir * (0.38 * uCursorStrength + uCursorEnergy * 0.28);

  float nA = snoise(flowCoord + vec3(warpNoise * 0.62));
  float nB = snoise(flowCoord * 1.92 - vec3(uTime * 0.78, uTime * 0.49, -uTime * 0.66) + vec3(nA * 0.52));
  float nC = snoise(dir * 5.6 + cDir * (1.2 + uTime * 0.15) + vec3(0.0, uTime * 0.88, -uTime * 0.74));

  float ridgeA = pow(clamp(1.0 - abs(nA), 0.0, 1.0), 3.1);
  float ridgeB = pow(clamp(1.0 - abs(nB), 0.0, 1.0), 2.7);
  float needles = pow(clamp(nC * 0.5 + 0.5, 0.0, 1.0), 2.85);

  // Combine turbulent ridges + focused conical needles near magnetic pole
  float spikeField =
    ridgeA * (0.34 + magnetCone * 0.42 * uCursorStrength) +
    ridgeB * (0.28 + magnetCone * 0.38 * uCursorStrength) +
    needles * (0.24 + magnetCone * (0.78 + uCursorEnergy * 0.42) * uCursorStrength);

  // Stretch liquid lobe & bend spikes directly toward cursor magnet
  float pullReach = (magnetCone * 0.44 + hotCore * 0.56) * uCursorStrength * (1.0 + uCursorEnergy * 0.32);

  vec3 displaced = dir * (baseRadius * breath + spikeField * (0.78 + uCursorEnergy * 0.14));
  displaced += cDir * (pullReach + spikeField * magnetCone * 0.42 * uCursorStrength);

  outSpike = spikeField + pullReach * 0.45;
  outMagnet = magnetCone * uCursorStrength;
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

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 60);
    camera.position.set(0, 0.15, 7.6);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.32;
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    // High-contrast studio IBL reflections so black obsidian ferrofluid gleams vividly
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.028).texture;
    pmrem.dispose();

    const ambient = new THREE.AmbientLight(0x94a3b8, 0.32);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xf8fafc, 3.0);
    keyLight.position.set(4.5, 6.2, 5.8);
    scene.add(keyLight);

    const backSteel = new THREE.DirectionalLight(0x60a5fa, 1.55);
    backSteel.position.set(-5.0, 3.4, -2.5);
    scene.add(backSteel);

    const crimsonRim = new THREE.DirectionalLight(0xff4655, 2.8);
    crimsonRim.position.set(-4.6, -2.8, -3.5);
    scene.add(crimsonRim);

    // Dynamic magnetic light tracks the 3D cursor attractor
    const cursorMagnetLight = new THREE.PointLight(0xff4655, 7.5, 11.5);
    cursorMagnetLight.position.set(1.6, 1.0, 3.6);
    scene.add(cursorMagnetLight);

    const ferroUniforms = {
      uTime: { value: 0 },
      uCursorDir: { value: new THREE.Vector3(0.45, 0.25, 0.85).normalize() },
      uCursorStrength: { value: 0.48 },
      uCursorEnergy: { value: 0.15 },
    };

    const ferroMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x06080c,
      metalness: 0.96,
      roughness: 0.085,
      clearcoat: 1.0,
      clearcoatRoughness: 0.035,
      iridescence: 0.58,
      iridescenceIOR: 1.42,
      envMapIntensity: 1.9,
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
float _s0, _m0, _s1, _m1, _s2, _m2;
vec3 _nDir = normalize(position);
float _rLen = length(position);
vec3 _upRef = abs(_nDir.y) < 0.985 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
vec3 _t1 = normalize(cross(_upRef, _nDir));
vec3 _t2 = cross(_nDir, _t1);
float _eps = 0.02;
vec3 _dp0 = evalFerrofluid(position, _s0, _m0);
vec3 _dp1 = evalFerrofluid(normalize(position + _t1 * _eps) * _rLen, _s1, _m1);
vec3 _dp2 = evalFerrofluid(normalize(position + _t2 * _eps) * _rLen, _s2, _m2);
objectNormal = normalize(cross(_dp1 - _dp0, _dp2 - _dp0));
vSpikeLevel = _s0;
vMagnetPull = _m0;`
        )
        .replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
transformed = _dp0;`
        );

      shader.fragmentShader = shader.fragmentShader
        .replace(
          "#include <common>",
          `#include <common>
varying float vSpikeLevel;
varying float vMagnetPull;`
        )
        .replace(
          "#include <emissivemap_fragment>",
          `#include <emissivemap_fragment>
float tipGlow = smoothstep(0.58, 1.45, vSpikeLevel) * (0.1 + vMagnetPull * 0.62);
totalEmissiveRadiance += vec3(1.0, 0.14, 0.22) * tipGlow;`
        );
    };

    const cluster = new THREE.Group();
    scene.add(cluster);

    // Indexed uniform icosahedral sphere: zero pole pinching, sharp isotropic spikes
    const rawCoreGeo = new THREE.IcosahedronGeometry(1.36, 40);
    const coreGeo = mergeVertices(rawCoreGeo);
    rawCoreGeo.dispose();

    const ferroCore = new THREE.Mesh(coreGeo, ferroMaterial);
    cluster.add(ferroCore);

    // Orbiting chaotic ferrofluid droplets that surge toward cursor attraction
    const dropletMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x080b11,
      metalness: 0.97,
      roughness: 0.06,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      iridescence: 0.5,
      envMapIntensity: 2.0,
    });
    const dropletGeo = new THREE.SphereGeometry(1, 16, 12);

    const pseudoRand = (seed: number) => {
      const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
      return x - Math.floor(x);
    };

    const droplets: FerroDroplet[] = [];
    const dropletCount = 46;
    for (let i = 0; i < dropletCount; i++) {
      const r1 = pseudoRand(i * 3 + 1);
      const r2 = pseudoRand(i * 3 + 2);
      const r3 = pseudoRand(i * 3 + 3);
      const r4 = pseudoRand(i * 5 + 9);

      const theta = r1 * Math.PI * 2;
      const phi = Math.acos(2 * r2 - 1);
      const orbitRadius = 1.78 + r3 * 1.15;

      const pos = new THREE.Vector3(
        orbitRadius * Math.sin(phi) * Math.cos(theta),
        orbitRadius * Math.cos(phi),
        orbitRadius * Math.sin(phi) * Math.sin(theta)
      );

      const baseRadius = 0.035 + r4 * 0.075;
      const mesh = new THREE.Mesh(dropletGeo, dropletMaterial);
      mesh.position.copy(pos);
      mesh.scale.setScalar(baseRadius);
      cluster.add(mesh);

      droplets.push({
        mesh,
        pos,
        vel: new THREE.Vector3((r2 - 0.5) * 1.4, (r3 - 0.5) * 1.4, (r1 - 0.5) * 1.4),
        baseRadius,
        swirlAxis: new THREE.Vector3(r3 - 0.5, r1 - 0.5, r2 - 0.5).normalize(),
        orbitRadius,
        phase: r1 * Math.PI * 2,
        chaosFreq: 1.1 + r4 * 1.9,
      });
    }

    // Subtle magnetic field reticle orbiting cursor attractor point in 3D space
    const reticleRingGeo = new THREE.RingGeometry(0.16, 0.185, 32);
    const reticleMat = new THREE.MeshBasicMaterial({
      color: 0xff4655,
      transparent: true,
      opacity: 0.42,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const magnetReticle = new THREE.Mesh(reticleRingGeo, reticleMat);
    cluster.add(magnetReticle);

    // Cursor tracking state
    const targetCursorLocal = new THREE.Vector3(1.2, 0.65, 2.25);
    const currentCursorLocal = new THREE.Vector3(1.2, 0.65, 2.25);
    const prevCursorScreen = { x: 0, y: 0, initialized: false };
    let cursorStrengthTarget = 0.52;
    let cursorStrength = 0.52;
    let cursorEnergyTarget = 0.12;
    let cursorEnergy = 0.12;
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

      // Clamp gracefully if user moves across the left text column so ferrofluid tracks them smoothly
      pointerNdc.set(THREE.MathUtils.clamp(nx, -1.65, 1.35), THREE.MathUtils.clamp(ny, -1.35, 1.35));
      raycaster.setFromCamera(pointerNdc, camera);
      if (raycaster.ray.intersectPlane(magnetPlane, planeHit)) {
        // Pull along spherical shell near the front hemisphere of the ferrofluid
        const clampedLen = Math.min(3.15, planeHit.length());
        targetCursorLocal.copy(planeHit).normalize().multiplyScalar(Math.max(1.85, clampedLen));
        targetCursorLocal.z = Math.max(0.85, targetCursorLocal.z);
      }

      if (prevCursorScreen.initialized) {
        const dx = e.clientX - prevCursorScreen.x;
        const dy = e.clientY - prevCursorScreen.y;
        const dist = Math.hypot(dx, dy);
        cursorEnergyTarget = Math.min(1.65, cursorEnergyTarget + dist * 0.016);
      }
      prevCursorScreen.x = e.clientX;
      prevCursorScreen.y = e.clientY;
      prevCursorScreen.initialized = true;

      cursorStrengthTarget = 1.05;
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

    const tmpToCursor = new THREE.Vector3();
    const tmpRadial = new THREE.Vector3();
    const tmpCurl = new THREE.Vector3();
    const tmpLook = new THREE.Vector3();
    const tmpDirNorm = new THREE.Vector3();
    const tmpAttractor = new THREE.Vector3();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const nowMs = performance.now();
      const dt = Math.min(0.033, Math.max(0.001, (nowMs - prevMs) / 1000));
      prevMs = nowMs;
      const t = (nowMs - startMs) / 1000;

      const idleSeconds = (nowMs - pointerActiveRecently) / 1000;
      if (pointerActiveRecently === 0 || idleSeconds > 3.5) {
        // Gentle autonomous chaotic wandering attractor when user hasn't moved cursor recently
        targetCursorLocal.set(
          Math.sin(t * 0.72) * 1.95,
          Math.cos(t * 0.56) * 1.45,
          1.75 + Math.sin(t * 0.9) * 0.45
        );
        cursorStrengthTarget = 0.62;
      } else if (idleSeconds > 0.6) {
        cursorStrengthTarget = 0.85;
      }

      cursorEnergyTarget = Math.max(0.14, cursorEnergyTarget * Math.pow(0.22, dt));
      cursorEnergy += (cursorEnergyTarget - cursorEnergy) * Math.min(1, dt * 8.5);
      cursorStrength += (cursorStrengthTarget - cursorStrength) * Math.min(1, dt * 5.2);
      currentCursorLocal.lerp(targetCursorLocal, Math.min(1, dt * 8.0));

      // Subtle global buoyancy + follow toward cursor X/Y
      cluster.position.x += (currentCursorLocal.x * 0.08 - cluster.position.x) * Math.min(1, dt * 4.5);
      cluster.position.y += (currentCursorLocal.y * 0.08 + Math.sin(t * 1.1) * 0.05 - cluster.position.y) * Math.min(1, dt * 4.5);

      // Update shader uniforms in cluster local space
      tmpDirNorm.copy(currentCursorLocal).normalize();
      ferroUniforms.uTime.value = t;
      ferroUniforms.uCursorDir.value.copy(tmpDirNorm);
      ferroUniforms.uCursorStrength.value = cursorStrength;
      ferroUniforms.uCursorEnergy.value = cursorEnergy;

      // Sync cursor magnetic light & subtle ring reticle
      cursorMagnetLight.position.set(
        currentCursorLocal.x * 1.18,
        currentCursorLocal.y * 1.18,
        Math.max(2.4, currentCursorLocal.z + 1.2)
      );
      cursorMagnetLight.intensity = 6.2 + cursorEnergy * 4.8;

      magnetReticle.position.copy(tmpDirNorm).multiplyScalar(2.45 + cursorEnergy * 0.2);
      magnetReticle.lookAt(cluster.localToWorld(tmpLook.set(0, 0, 0)));
      const retScale = 0.85 + cursorEnergy * 0.35 + Math.sin(t * 4.5) * 0.06;
      magnetReticle.scale.setScalar(retScale);
      reticleMat.opacity = 0.14 + cursorStrength * 0.24;

      // Update chaotic ferrofluid droplets attracted toward cursor pole
      tmpAttractor.copy(tmpDirNorm).multiplyScalar(2.05);

      for (const d of droplets) {
        tmpRadial.copy(d.pos).normalize();
        tmpCurl.crossVectors(tmpRadial, d.swirlAxis);
        if (tmpCurl.lengthSq() < 0.0001) {
          tmpCurl.set(0, 1, 0);
        } else {
          tmpCurl.normalize();
        }

        // Chaotic orbital swirl + magnetic cursor pull
        tmpToCursor.subVectors(tmpAttractor, d.pos);
        const distToCursor = Math.max(0.25, tmpToCursor.length());
        tmpToCursor.normalize();

        const swirlForce = 1.9 + cursorEnergy * 1.5;
        const attractForce = (2.1 + cursorEnergy * 2.9) * cursorStrength / (0.65 + distToCursor * 0.45);
        const chaosWobble = Math.sin(t * d.chaosFreq + d.phase) * 0.7;

        d.vel.addScaledVector(tmpCurl, swirlForce * dt);
        d.vel.addScaledVector(tmpToCursor, attractForce * dt);
        d.vel.addScaledVector(tmpRadial, chaosWobble * dt);

        // Keep droplets bounded in magnetic shell around the core
        const r = d.pos.length();
        const targetShell = d.orbitRadius - cursorStrength * 0.22;
        if (r < 1.66) {
          d.vel.addScaledVector(tmpRadial, (1.66 - r) * 16.0 * dt);
        } else {
          d.vel.addScaledVector(tmpRadial, (targetShell - r) * 2.6 * dt);
        }

        d.vel.multiplyScalar(Math.pow(0.28, dt));
        d.pos.addScaledVector(d.vel, dt);
        d.mesh.position.copy(d.pos);

        // Velocity stretch so droplets look fluid in motion
        const speed = d.vel.length();
        if (speed > 0.04) {
          tmpLook.copy(d.pos).add(d.vel);
          d.mesh.lookAt(tmpLook);
        }
        const stretch = 1 + Math.min(1.85, speed * 0.38);
        const squash = 1 / Math.sqrt(stretch);
        d.mesh.scale.set(d.baseRadius * squash, d.baseRadius * squash, d.baseRadius * stretch);
      }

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
      dropletGeo.dispose();
      dropletMaterial.dispose();
      reticleRingGeo.dispose();
      reticleMat.dispose();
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
      aria-label="Interactive 3D Chaotic Ferrofluid attracted to cursor movement"
    />
  );
}
