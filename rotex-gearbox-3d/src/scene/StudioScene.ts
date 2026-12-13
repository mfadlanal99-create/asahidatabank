import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { CSS2DObject, CSS2DRenderer } from 'three/examples/jsm/renderers/CSS2DRenderer.js';
import { ROTEX_PARTS, type PartId } from '../data/partsData';
import type { RotexGearboxAssembly } from '../gearbox/RotexGearboxAssembly';

export type QualityPreset = 'eco' | 'balanced' | 'high';

export interface CameraPreset {
  id: string;
  label: string;
  pos: [number, number, number];
  target: [number, number, number];
}

export const CAMERA_PRESETS: CameraPreset[] = [
  { id: 'overview', label: 'Overview', pos: [9.15, 5.75, 9.75], target: [0, 3.05, 0] },
  { id: 'front', label: 'Belt Portal', pos: [9.15, 3.05, 0.05], target: [0, 2.95, 0] },
  { id: 'section', label: 'Sec A-A', pos: [0.0, 3.25, 11.65], target: [0, 3.2, 0] },
  { id: 'taper', label: 'Turret', pos: [3.45, 6.1, 3.85], target: [0.21, 5.45, 0] },
  { id: 'underside', label: 'Under', pos: [3.55, -2.6, 3.75], target: [0, 0.25, 0] }
];

export class StudioScene {
  public readonly scene = new THREE.Scene();
  public readonly camera: THREE.PerspectiveCamera;
  public readonly renderer: THREE.WebGLRenderer;
  public readonly labelRenderer: CSS2DRenderer;
  public readonly controls: OrbitControls;

  private readonly gearbox: RotexGearboxAssembly;
  private readonly container: HTMLElement;
  private readonly raycaster = new THREE.Raycaster();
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
  private pinsVisible = true;
  private readonly embedSelect: boolean;
  private rafId = 0;
  private paused = false;
  private started = false;
  private needsRender = true;
  private shadowDirty = true;
  private lastShadowUpdateMs = 0;
  private lastHoverCheckMs = 0;
  private lastExplodeRatio = -1;
  private lastIsolatedPart: PartId | null | undefined = undefined;
  private resizeObs?: ResizeObserver;
  private lastTimeMs = performance.now();

  private camAnim: {
    active: boolean;
    fromPos: THREE.Vector3;
    toPos: THREE.Vector3;
    fromTarget: THREE.Vector3;
    toTarget: THREE.Vector3;
    t: number;
  } | null = null;

  public onSelectPart?: (id: PartId | null) => void;
  public onHoverPart?: (id: PartId | null, screenX: number, screenY: number) => void;
  public onCameraManualMove?: () => void;

  constructor(
    container: HTMLElement,
    gearbox: RotexGearboxAssembly,
    options?: { embedSelect?: boolean }
  ) {
    this.container = container;
    this.gearbox = gearbox;
    this.embedSelect = Boolean(options?.embedSelect);

    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;

    const bgHex = 0x6e7e94;
    this.scene.background = new THREE.Color(bgHex);
    this.scene.fog = new THREE.Fog(bgHex, 26, 54);

    this.camera = new THREE.PerspectiveCamera(this.embedSelect ? 36 : 40, w / h, 0.1, 80);
    if (this.embedSelect) {
      this.camera.position.set(10.4, 6.5, 11.0);
    } else {
      this.camera.position.set(9.15, 5.75, 9.75);
    }

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      stencil: false,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(w, h);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.localClippingEnabled = true;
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
    this.controls.target.set(0, this.embedSelect ? 3.05 : 3.15, 0);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.enableZoom = true;
    this.controls.zoomSpeed = 1.05;
    this.controls.minDistance = 1.8;
    this.controls.maxDistance = 45.0;
    this.controls.maxPolarAngle = Math.PI * 0.96;

    if (this.embedSelect) {
      this.controls.autoRotate = true;
      this.controls.autoRotateSpeed = 1.15;
    }

    this.setupLighting();
    this.setupFloorDatum();

    this.scene.add(this.gearbox.root);
    if (!this.embedSelect) {
      this.createPartPins();
    } else {
      this.setPinsVisible(false);
    }
    this.setQuality('balanced');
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
    this.keyLight.shadow.camera.far = 30;
    const d = 6.5;
    this.keyLight.shadow.camera.left = -d;
    this.keyLight.shadow.camera.right = d;
    this.keyLight.shadow.camera.top = 9.5;
    this.keyLight.shadow.camera.bottom = -2.5;
    this.keyLight.shadow.bias = -0.0005;
    this.scene.add(this.keyLight);

    const fill = new THREE.DirectionalLight(0xbfdbfe, 0.8);
    fill.position.set(-5.5, 4.0, -4.5);
    this.scene.add(fill);

    const underFill = new THREE.DirectionalLight(0xe2e8f0, 0.9);
    underFill.position.set(-1.5, -2.5, -1.5);
    this.scene.add(underFill);

    const undersidePoint = new THREE.PointLight(0xe2e8f0, 1.35, 10);
    undersidePoint.position.set(0.8, -2.2, 1.5);
    this.scene.add(undersidePoint);
  }

  private setupFloorDatum(): void {
    // Same circular floor & orthogonal square CAD grid lines as TEKA THZ 4500 A.
    // FrontSide only so orbiting underneath (Under preset) passes cleanly through without obstruction.
    const floorGeo = new THREE.CircleGeometry(18, 48);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x384354,
      roughness: 0.92,
      metalness: 0.06
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.515;
    floor.receiveShadow = true;
    this.scene.add(floor);

    const grid = new THREE.GridHelper(18, 36, 0x26303f, 0x303b4d);
    grid.position.y = -0.513;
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
      innerRing.position.y = -0.51;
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
      outerRing.position.y = -0.51;
      this.scene.add(outerRing);

      const rimLight = new THREE.DirectionalLight(0x60a5fa, 0.65);
      rimLight.position.set(4.5, 2.6, -5.2);
      this.scene.add(rimLight);
    }
  }

  public setQuality(preset: QualityPreset): void {
    this.quality = preset;
    if (preset === 'eco') {
      this.renderer.setPixelRatio(1);
      this.renderer.shadowMap.enabled = false;
      this.keyLight.castShadow = false;
    } else if (preset === 'balanced') {
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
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
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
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
    this.needsRender = true;
    void this.quality;
  }

  public requestRender(markShadowsDirty = false): void {
    this.needsRender = true;
    if (markShadowsDirty) this.shadowDirty = true;
  }

  private createPartPins(): void {
    for (const part of ROTEX_PARTS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'callout-pin';
      // Pure number only — no part name text or native title tooltip on the pin
      btn.textContent = String(part.calloutNumber);
      btn.setAttribute('aria-label', `Pin ${part.calloutNumber}`);
      btn.addEventListener('pointerdown', (e) => e.stopPropagation());
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.onSelectPart?.(part.id);
      });

      const obj = new CSS2DObject(btn);
      const basePos = new THREE.Vector3(...part.pinAnchor);
      const offset = new THREE.Vector3(...part.explodeOffset);
      obj.position.copy(basePos);
      this.scene.add(obj);
      this.pinObjects.set(part.id, { obj, el: btn, basePos, offset });
    }
  }

  public setPinsVisible(visible: boolean): void {
    this.pinsVisible = visible;
    this.labelRenderer.domElement.style.display = visible ? 'block' : 'none';
    for (const item of this.pinObjects.values()) {
      item.obj.visible = visible;
    }
    this.needsRender = true;
  }

  public setSelectedPart(id: PartId | null): void {
    this.selectedId = id;
    for (const [pid, item] of this.pinObjects.entries()) {
      item.el.classList.toggle('active', pid === id);
    }
    this.needsRender = true;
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
    this.needsRender = true;
  }

  private bindEvents(): void {
    this.resizeObs = new ResizeObserver(() => this.handleResize());
    this.resizeObs.observe(this.container);
    document.addEventListener('visibilitychange', this.handleVisibilityChange);

    this.controls.addEventListener('change', () => {
      this.needsRender = true;
    });

    const dom = this.renderer.domElement;
    dom.addEventListener('pointerdown', (e) => {
      this.pointerDownPos = { x: e.clientX, y: e.clientY };
      this.isDragging = true;
      this.camAnim = null;
      this.onCameraManualMove?.();
      this.needsRender = true;
    });

    // Cancel camera fly animation immediately on mouse-wheel zoom so scroll zoom always responds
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
      if (this.embedSelect || this.isDragging || !this.onHoverPart) return;
      const now = performance.now();
      if (now - this.lastHoverCheckMs < 45) return;
      this.lastHoverCheckMs = now;

      const rect = dom.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.pointer, this.camera);
      const hits = this.raycaster.intersectObjects(this.gearbox.getAllPickableMeshes(), false);
      if (hits.length > 0 && hits[0].object.userData.partId) {
        this.onHoverPart(hits[0].object.userData.partId as PartId, e.clientX, e.clientY);
        dom.style.cursor = 'pointer';
      } else {
        this.onHoverPart(null, e.clientX, e.clientY);
        dom.style.cursor = 'grab';
      }
    });

    dom.addEventListener('pointerup', (e) => {
      this.isDragging = false;
      if (this.embedSelect || e.button !== 0) return;
      const dx = e.clientX - this.pointerDownPos.x;
      const dy = e.clientY - this.pointerDownPos.y;
      if (dx * dx + dy * dy > 25) return;
      const rect = dom.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.pointer, this.camera);
      const hits = this.raycaster.intersectObjects(this.gearbox.getAllPickableMeshes(), false);
      if (hits.length > 0 && hits[0].object.userData.partId) {
        this.onSelectPart?.(hits[0].object.userData.partId as PartId);
      } else {
        this.onSelectPart?.(null);
      }
      this.needsRender = true;
    });

    dom.addEventListener('pointerleave', () => {
      this.isDragging = false;
      this.onHoverPart?.(null, 0, 0);
    });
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

  public handleResize(): void {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    if (w <= 0 || h <= 0) return;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.labelRenderer.setSize(w, h);
    this.needsRender = true;
  }

  private tick = (now: number): void => {
    this.rafId = 0;
    if (this.paused || document.hidden) return;
    this.rafId = requestAnimationFrame(this.tick);

    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTimeMs) / 1000));
    this.lastTimeMs = now;

    const isSpinning = this.gearbox.state.running;
    const camMoving = Boolean(this.camAnim?.active);
    const controlsMoved = this.controls.update();
    const expChanged = Math.abs(this.gearbox.state.explodeRatio - this.lastExplodeRatio) > 0.0005;
    const isoChanged = this.gearbox.state.isolatedPart !== this.lastIsolatedPart;

    if (!isSpinning && !camMoving && !controlsMoved && !expChanged && !isoChanged && !this.needsRender) {
      return; // True zero-GPU idle when stopped & stationary!
    }

    this.gearbox.update(dt);

    if (this.camAnim?.active) {
      this.camAnim.t = Math.min(1, this.camAnim.t + dt * 2.8);
      const ease = 1 - Math.pow(1 - this.camAnim.t, 3);
      this.camera.position.lerpVectors(this.camAnim.fromPos, this.camAnim.toPos, ease);
      this.controls.target.lerpVectors(this.camAnim.fromTarget, this.camAnim.toTarget, ease);
      if (this.camAnim.t >= 1) this.camAnim.active = false;
    }

    if (!this.embedSelect && (expChanged || isoChanged)) {
      const exp = this.gearbox.state.explodeRatio;
      const isolated = this.gearbox.state.isolatedPart;
      this.lastExplodeRatio = exp;
      this.lastIsolatedPart = isolated;
      for (const [pid, item] of this.pinObjects.entries()) {
        const partShown = isolated === null || isolated === pid;
        item.obj.visible = this.pinsVisible && partShown;
        if (item.obj.visible) {
          item.obj.position.set(
            item.basePos.x + item.offset.x * exp,
            item.basePos.y + item.offset.y * exp,
            item.basePos.z + item.offset.z * exp
          );
        }
      }
      this.shadowDirty = true;
    }

    if (!this.embedSelect && isSpinning && now - this.lastShadowUpdateMs > 120) {
      this.shadowDirty = true;
    }

    if (this.quality !== 'eco' && this.shadowDirty) {
      this.renderer.shadowMap.needsUpdate = true;
      this.shadowDirty = false;
      this.lastShadowUpdateMs = now;
    }

    this.renderer.render(this.scene, this.camera);
    if (this.pinsVisible && !this.embedSelect && (controlsMoved || camMoving || expChanged || isoChanged || this.needsRender)) {
      this.labelRenderer.render(this.scene, this.camera);
    }
    this.needsRender = false;
  };

  private scheduleNextFrame(): void {
    if (!this.rafId && !this.paused && !document.hidden) {
      this.rafId = requestAnimationFrame(this.tick);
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
    document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    this.resizeObs?.disconnect();
    this.controls.dispose();
    this.renderer.dispose();
  }
}
