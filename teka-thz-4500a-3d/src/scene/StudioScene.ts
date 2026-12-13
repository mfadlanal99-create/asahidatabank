import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { CSS2DObject, CSS2DRenderer } from 'three/examples/jsm/renderers/CSS2DRenderer.js';
import { MIXER_PARTS, type PartId } from '../data/partsData';
import type { TekaMixerAssembly } from '../mixer/TekaMixerAssembly';

export type QualityPreset = 'eco' | 'balanced' | 'high';

export interface CameraPreset {
  id: string;
  label: string;
  pos: [number, number, number];
  target: [number, number, number];
}

export const CAMERA_PRESETS: CameraPreset[] = [
  { id: 'overview', label: 'Overview', pos: [-4.75, 3.15, 5.55], target: [-0.2, 1.0, 0.15] },
  { id: 'inside', label: 'Inside', pos: [0.95, 3.05, 2.45], target: [0, 1.15, 0] },
  { id: 'underside', label: 'Under', pos: [-0.95, 0.16, 1.95], target: [-0.35, 0.62, 0] },
  { id: 'discharge', label: 'Gate', pos: [2.3, 0.45, 3.6], target: [0.9, 0.75, 1.5] },
  { id: 'top', label: 'Top', pos: [0.01, 5.3, 0.01], target: [0, 1.15, 0] }
];

export class StudioScene {
  public readonly scene = new THREE.Scene();
  public readonly camera: THREE.PerspectiveCamera;
  public readonly renderer: THREE.WebGLRenderer;
  public readonly labelRenderer: CSS2DRenderer;
  public readonly controls: OrbitControls;

  private readonly mixer: TekaMixerAssembly;
  private readonly container: HTMLElement;
  private readonly raycaster = new THREE.Raycaster();
  private readonly occlusionRaycaster = new THREE.Raycaster();
  private readonly pointer = new THREE.Vector2();
  private readonly pinObjects = new Map<
    PartId,
    { obj: CSS2DObject; el: HTMLButtonElement; basePos: THREE.Vector3; offset: THREE.Vector3 }
  >();

  private keyLight!: THREE.DirectionalLight;
  private quality: QualityPreset = 'balanced';
  private selectedId: PartId | null = null;
  private pointerDownPos = { x: 0, y: 0 };
  private isDragging = false;
  private needsRender = true;
  private shadowDirty = true;

  private lastHoverCheckMs = 0;
  private lastOcclusionCheckMs = 0;
  private lastCamPos = new THREE.Vector3();

  private camAnim: {
    active: boolean;
    fromPos: THREE.Vector3;
    toPos: THREE.Vector3;
    fromTarget: THREE.Vector3;
    toTarget: THREE.Vector3;
    t: number;
  } | null = null;

  private pinsVisible = true;
  private readonly embedSelect: boolean;
  private rafId = 0;
  private paused = false;
  private started = false;
  private lastShadowUpdateMs = 0;
  private resizeObs?: ResizeObserver;
  private lastTimeMs = performance.now();
  private fpsSmooth = 60;

  public onSelectPart?: (id: PartId | null) => void;
  public onHoverPart?: (id: PartId | null, screenX: number, screenY: number) => void;
  public onFrameTick?: (stats: { drawCalls: number; fps: number }) => void;
  public onCameraManualMove?: () => void;

  constructor(container: HTMLElement, mixer: TekaMixerAssembly, options?: { embedSelect?: boolean }) {
    this.container = container;
    this.mixer = mixer;
    this.embedSelect = Boolean(options?.embedSelect);

    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;

    const bgHex = 0x6e7e94;
    this.scene.background = new THREE.Color(bgHex);
    this.scene.fog = new THREE.Fog(bgHex, 26, 54);

    this.camera = new THREE.PerspectiveCamera(this.embedSelect ? 36 : 40, w / h, 0.1, 80);
    if (this.embedSelect) {
      this.camera.position.set(-4.45, 2.75, 5.05);
    } else {
      this.camera.position.set(-4.75, 3.15, 5.55);
    }

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      stencil: false,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(w, h);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    container.appendChild(this.renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    this.labelRenderer = new CSS2DRenderer();
    this.labelRenderer.setSize(w, h);
    this.labelRenderer.domElement.style.position = 'absolute';
    this.labelRenderer.domElement.style.top = '0';
    this.labelRenderer.domElement.style.left = '0';
    this.labelRenderer.domElement.style.pointerEvents = 'none';
    container.appendChild(this.labelRenderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.set(this.embedSelect ? -0.1 : -0.2, 1.0, this.embedSelect ? 0.08 : 0.15);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.minDistance = 1.6;
    this.controls.maxDistance = 24.0;
    this.controls.maxPolarAngle = Math.PI * 0.49;
    this.controls.autoRotate = this.embedSelect;
    this.controls.autoRotateSpeed = 1.15;
    this.controls.update();

    this.setupLighting();
    this.setupFloor();
    this.scene.add(this.mixer.root);
    this.buildCalloutPins();
    if (this.embedSelect) {
      this.setPinsVisible(false);
    }
    this.setQuality(this.embedSelect ? 'balanced' : 'balanced');
    if (this.embedSelect) {
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    }
    this.bindEvents();
  }

  private setupLighting(): void {
    const hemi = new THREE.HemisphereLight(0xf8fafc, 0x64748b, 0.9);
    this.scene.add(hemi);

    this.keyLight = new THREE.DirectionalLight(0xfffaf0, 1.95);
    this.keyLight.position.set(5.5, 8.5, 5.5);
    this.keyLight.castShadow = true;
    this.keyLight.shadow.camera.near = 1;
    this.keyLight.shadow.camera.far = 22;
    const d = 4.2;
    this.keyLight.shadow.camera.left = -d;
    this.keyLight.shadow.camera.right = d;
    this.keyLight.shadow.camera.top = d;
    this.keyLight.shadow.camera.bottom = -d;
    this.keyLight.shadow.bias = -0.0005;
    this.scene.add(this.keyLight);

    const fill = new THREE.DirectionalLight(0xbfdbfe, 0.8);
    fill.position.set(-5.5, 4.0, -4.5);
    this.scene.add(fill);

    const underFill = new THREE.DirectionalLight(0xe2e8f0, 0.85);
    underFill.position.set(-1.5, -2.5, -1.5);
    this.scene.add(underFill);

    const panInteriorLight = new THREE.PointLight(0xfffaf0, 1.9, 5);
    panInteriorLight.position.set(0.25, 2.1, 0.35);
    this.scene.add(panInteriorLight);
  }

  private setupFloor(): void {
    const floorGeo = new THREE.CircleGeometry(18, 48);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x384354,
      roughness: 0.92,
      metalness: 0.06
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.scene.add(floor);

    const grid = new THREE.GridHelper(18, 36, 0x26303f, 0x303b4d);
    grid.position.y = 0.002;
    this.scene.add(grid);

    if (this.embedSelect) {
      const innerRing = new THREE.Mesh(
        new THREE.RingGeometry(2.28, 2.33, 64),
        new THREE.MeshBasicMaterial({
          color: 0x38bdf8,
          transparent: true,
          opacity: 0.55,
          side: THREE.DoubleSide
        })
      );
      innerRing.rotation.x = -Math.PI / 2;
      innerRing.position.y = 0.004;
      this.scene.add(innerRing);

      const outerRing = new THREE.Mesh(
        new THREE.RingGeometry(2.65, 2.67, 64),
        new THREE.MeshBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.3,
          side: THREE.DoubleSide
        })
      );
      outerRing.rotation.x = -Math.PI / 2;
      outerRing.position.y = 0.004;
      this.scene.add(outerRing);

      const rimLight = new THREE.DirectionalLight(0x60a5fa, 0.65);
      rimLight.position.set(4.5, 2.6, -5.2);
      this.scene.add(rimLight);
    }
  }

  private buildCalloutPins(): void {
    for (const part of MIXER_PARTS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'callout-pin';
      // Pure number only — no part name text or native title tooltip on the pin
      btn.textContent = String(part.calloutNumber);
      btn.setAttribute('aria-label', `Pin ${part.calloutNumber}`);
      btn.style.pointerEvents = 'auto';
      btn.addEventListener('pointerdown', (e) => e.stopPropagation());
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.onSelectPart?.(part.id);
      });

      const obj = new CSS2DObject(btn);
      const basePos = new THREE.Vector3(...part.pinAnchor);
      obj.position.copy(basePos);
      this.scene.add(obj);

      this.pinObjects.set(part.id, {
        obj,
        el: btn,
        basePos,
        offset: new THREE.Vector3(...part.explodeOffset)
      });
    }
  }

  public setQuality(preset: QualityPreset): void {
    this.quality = preset;
    if (preset === 'eco') {
      this.renderer.setPixelRatio(1);
      this.renderer.shadowMap.enabled = false;
      this.keyLight.castShadow = false;
    } else if (preset === 'balanced') {
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.25));
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFShadowMap;
      this.renderer.shadowMap.autoUpdate = false;
      this.keyLight.castShadow = true;
      if (this.keyLight.shadow.mapSize.x !== 1024) {
        this.keyLight.shadow.mapSize.set(1024, 1024);
        this.keyLight.shadow.map?.dispose();
        this.keyLight.shadow.map = null;
      }
    } else {
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      this.renderer.shadowMap.autoUpdate = false;
      this.keyLight.castShadow = true;
      if (this.keyLight.shadow.mapSize.x !== 2048) {
        this.keyLight.shadow.mapSize.set(2048, 2048);
        this.keyLight.shadow.map?.dispose();
        this.keyLight.shadow.map = null;
      }
    }
    this.shadowDirty = true;
    this.requestRender();
  }

  public requestRender(markShadowsDirty = false): void {
    this.needsRender = true;
    this.lastOcclusionCheckMs = 0;
    this.lastCamPos.set(999, 999, 999);
    if (markShadowsDirty) this.shadowDirty = true;
  }

  public setPinsVisible(visible: boolean): void {
    this.pinsVisible = visible;
    this.labelRenderer.domElement.style.display = visible ? 'block' : 'none';
    this.pinObjects.forEach((p) => {
      p.obj.visible = visible;
    });
    this.requestRender();
  }

  public updatePinSelection(selectedId: PartId | null): void {
    this.selectedId = selectedId;
    this.pinObjects.forEach(({ el }, id) => {
      el.classList.toggle('active', id === selectedId);
    });
    this.requestRender();
  }

  public updatePinReviewed(reviewed: Set<PartId>): void {
    this.pinObjects.forEach(({ el }, id) => {
      el.classList.toggle('reviewed', reviewed.has(id));
    });
  }

  public flyTo(pos: [number, number, number], target: [number, number, number]): void {
    this.camAnim = {
      active: true,
      fromPos: this.camera.position.clone(),
      toPos: new THREE.Vector3(...pos),
      fromTarget: this.controls.target.clone(),
      toTarget: new THREE.Vector3(...target),
      t: 0
    };
    this.requestRender();
  }

  private updatePinOcclusion(): void {
    const camPos = this.camera.position;
    const isXrayOrExploded =
      this.mixer.state.viewMode === 'xray' || this.mixer.state.explodeRatio > 0.15;

    this.pinObjects.forEach((p, id) => {
      if (p.el.style.display === 'none') return;
      if (isXrayOrExploded || id === this.selectedId) {
        p.el.classList.remove('occluded');
        return;
      }

      const dir = p.obj.position.clone().sub(camPos);
      const dist = dir.length();
      if (dist < 0.2) return;

      this.occlusionRaycaster.set(camPos, dir.normalize());
      this.occlusionRaycaster.far = dist - 0.18;
      // Only test against ~6 outer hull meshes instead of full scene graph!
      const hits = this.occlusionRaycaster.intersectObjects(this.mixer.occluderMeshes, false);
      const occluded = hits.some(
        (h) => h.object.visible && h.object.userData.partId !== id
      );
      p.el.classList.toggle('occluded', occluded);
    });
  }

  private pickPartAt(clientX: number, clientY: number): PartId | null {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.mixer.root.children, true);
    for (const hit of hits) {
      if (!hit.object.visible) continue;
      const pid = hit.object.userData.partId as PartId | undefined;
      if (pid) return pid;
    }
    return null;
  }

  private bindEvents(): void {
    const dom = this.renderer.domElement;

    this.controls.addEventListener('change', () => {
      this.needsRender = true;
    });

    dom.addEventListener('pointerdown', (e) => {
      this.isDragging = true;
      this.pointerDownPos = { x: e.clientX, y: e.clientY };
      this.camAnim = null;
      this.onCameraManualMove?.();
      this.needsRender = true;
    });

    dom.addEventListener(
      'wheel',
      () => {
        this.camAnim = null;
        this.onCameraManualMove?.();
        this.needsRender = true;
      },
      { passive: true }
    );

    dom.addEventListener('pointermove', (e) => {
      if (this.embedSelect || this.isDragging) return; // Skip expensive hover raycast while orbiting!
      const now = performance.now();
      if (now - this.lastHoverCheckMs < 40) return;
      this.lastHoverCheckMs = now;

      const hit = this.pickPartAt(e.clientX, e.clientY);
      const prevHover = this.mixer['hoveredPartId'];
      this.mixer.setHoveredPart(hit);
      if (prevHover !== hit) this.needsRender = true;
      dom.style.cursor = hit ? 'pointer' : 'grab';
      this.onHoverPart?.(hit, e.clientX, e.clientY);
    });

    dom.addEventListener('pointerup', (e) => {
      this.isDragging = false;
      const dx = e.clientX - this.pointerDownPos.x;
      const dy = e.clientY - this.pointerDownPos.y;
      if (Math.hypot(dx, dy) < 5) {
        const hit = this.pickPartAt(e.clientX, e.clientY);
        this.onSelectPart?.(hit);
        this.needsRender = true;
      }
    });

    dom.addEventListener('pointerleave', () => {
      this.isDragging = false;
      this.mixer.setHoveredPart(null);
      this.onHoverPart?.(null, 0, 0);
      this.needsRender = true;
    });

    window.addEventListener('resize', this.handleResize);
    document.addEventListener('visibilitychange', this.handleVisibilityChange);
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObs = new ResizeObserver(() => this.handleResize());
      this.resizeObs.observe(this.container);
    }
  }

  private handleVisibilityChange = (): void => {
    if (!this.started) return;
    if (document.hidden) {
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = 0;
      }
    } else if (!this.paused && !this.rafId) {
      this.lastTimeMs = performance.now();
      this.needsRender = true;
      this.scheduleNextFrame();
    }
  };

  public setPaused(paused: boolean): void {
    if (this.paused === paused) return;
    this.paused = paused;
    if (paused) {
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = 0;
      }
    } else if (this.started && !document.hidden && !this.rafId) {
      this.lastTimeMs = performance.now();
      this.needsRender = true;
      this.scheduleNextFrame();
    }
  }

  public renderOnce(): void {
    this.controls.update();
    if (this.quality !== 'eco' && this.shadowDirty) {
      this.renderer.shadowMap.needsUpdate = true;
      this.shadowDirty = false;
    }
    this.renderer.render(this.scene, this.camera);
    if (this.pinsVisible && !this.embedSelect) {
      this.labelRenderer.render(this.scene, this.camera);
    }
    this.needsRender = false;
  }

  private handleResize = (): void => {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.labelRenderer.setSize(w, h);
    this.requestRender();
  };

  private animate = (): void => {
    this.rafId = 0;
    if (this.paused || document.hidden) return;
    this.rafId = requestAnimationFrame(this.animate);

    const now = performance.now();
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTimeMs) / 1000));
    this.lastTimeMs = now;

    const isAnimating = this.mixer.hasActiveAnimation();
    const camMoving = Boolean(this.camAnim && this.camAnim.active);
    const controlsMoved = this.controls.update();

    if (!isAnimating && !camMoving && !controlsMoved && !this.needsRender) {
      return; // True zero-GPU idle when stationary!
    }

    if (dt > 0.001) {
      this.fpsSmooth = THREE.MathUtils.lerp(this.fpsSmooth, 1 / dt, 0.12);
    }

    const geometryMoved = this.mixer.update(dt);
    if (geometryMoved) {
      // In embed preview, shadows stay baked once; in full mode, throttle dynamic shadow updates to 10 Hz
      if (!this.embedSelect && now - this.lastShadowUpdateMs > 100) {
        this.shadowDirty = true;
      }
    }

    if (this.pinsVisible && !this.embedSelect) {
      const ex = this.mixer.state.explodeRatio;
      this.pinObjects.forEach((p, id) => {
        p.obj.position.copy(p.basePos).addScaledVector(p.offset, ex);
        const hiddenOptional =
          (id === 'fluid_coupling' && !this.mixer.state.fluidCouplingVisible) ||
          (id === 'separate_hydraulic_unit' && !this.mixer.state.separateUnitVisible);
        p.obj.visible = !hiddenOptional;
      });
      if (
        now - this.lastOcclusionCheckMs > 150 &&
        (this.lastCamPos.distanceToSquared(this.camera.position) > 0.003 || geometryMoved)
      ) {
        this.lastOcclusionCheckMs = now;
        this.lastCamPos.copy(this.camera.position);
        this.updatePinOcclusion();
      }
    }

    if (this.camAnim && this.camAnim.active) {
      this.camAnim.t = Math.min(1, this.camAnim.t + dt * 2.4);
      const ease = 1 - Math.pow(1 - this.camAnim.t, 3);
      this.camera.position.lerpVectors(this.camAnim.fromPos, this.camAnim.toPos, ease);
      this.controls.target.lerpVectors(this.camAnim.fromTarget, this.camAnim.toTarget, ease);
      if (this.camAnim.t >= 1) this.camAnim.active = false;
    }

    if (this.quality !== 'eco' && this.shadowDirty) {
      this.renderer.shadowMap.needsUpdate = true;
      this.shadowDirty = false;
      this.lastShadowUpdateMs = now;
    }

    this.renderer.render(this.scene, this.camera);
    if (this.pinsVisible && !this.embedSelect && (controlsMoved || camMoving || geometryMoved || this.needsRender)) {
      this.labelRenderer.render(this.scene, this.camera);
    }
    this.needsRender = false;

    if (now - this.lastOcclusionCheckMs >= 0 && Math.floor(now / 200) !== Math.floor((now - dt * 1000) / 200)) {
      this.onFrameTick?.({
        drawCalls: this.renderer.info.render.calls,
        fps: Math.round(this.fpsSmooth)
      });
    }
  };

  private scheduleNextFrame(): void {
    if (!this.rafId && !this.paused && !document.hidden) {
      this.rafId = requestAnimationFrame(this.animate);
    }
  }

  public start(): void {
    this.started = true;
    this.lastTimeMs = performance.now();
    this.scheduleNextFrame();
  }

  public dispose(): void {
    this.started = false;
    cancelAnimationFrame(this.rafId);
    this.rafId = 0;
    window.removeEventListener('resize', this.handleResize);
    document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    this.resizeObs?.disconnect();
    this.controls.dispose();
    this.renderer.dispose();
  }
}
