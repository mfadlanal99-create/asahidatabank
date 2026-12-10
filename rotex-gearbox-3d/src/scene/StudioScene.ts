import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { CSS2DObject, CSS2DRenderer } from 'three/examples/jsm/renderers/CSS2DRenderer.js';
import { ROTEX_PARTS, type PartId } from '../data/partsData';
import type { RotexGearboxAssembly } from '../gearbox/RotexGearboxAssembly';

export interface CameraPreset {
  id: string;
  label: string;
  pos: [number, number, number];
  target: [number, number, number];
}

export const CAMERA_PRESETS: CameraPreset[] = [
  { id: 'overview', label: 'Iso View', pos: [7.65, 5.15, 8.25], target: [0, 3.15, 0] },
  { id: 'front', label: 'Belt Portal', pos: [8.85, 3.05, 0.05], target: [0, 2.95, 0] },
  { id: 'section', label: 'Sec A-A', pos: [0.0, 3.25, 11.45], target: [0, 3.2, 0] },
  { id: 'taper', label: 'Taper Turret', pos: [3.25, 6.05, 3.65], target: [0.21, 5.45, 0] },
  { id: 'underside', label: 'Under / Skids', pos: [3.45, -2.55, 3.65], target: [0, 0.25, 0] }
];

const SECTION_AA_DIMS: Array<{ label: string; pos: [number, number, number] }> = [
  { label: '36.84 · shaft tapper', pos: [0.95, 6.68, 0.04] },
  { label: 'Ø50', pos: [0.9, 5.82, 0.04] },
  { label: 'Ø60 · tutup atas', pos: [1.08, 5.38, 0.04] },
  { label: 'Ø110 · 1310Z', pos: [1.45, 5.04, 0.04] },
  { label: '(39.38) · nut tapper', pos: [-1.15, 4.78, 0.04] },
  { label: 'pulley eccentric atas', pos: [2.1, 4.62, 0.04] },
  { label: '36.53 · nut shaft', pos: [1.95, 4.2, 0.04] },
  { label: '138', pos: [-1.85, 4.1, 0.04] },
  { label: '124 · 6410Z', pos: [-1.62, 3.74, 0.04] },
  { label: '340 · Tutup Box', pos: [-2.85, 3.4, 0.04] },
  { label: 'Ø90 collar · 51.05', pos: [1.18, 3.07, 0.04] },
  { label: '68-72 · 42 (cover)', pos: [-1.38, 2.66, 0.04] },
  { label: '38.81 · NF410 · flange modif', pos: [1.58, 2.14, 0.04] },
  { label: '344 (shaft)', pos: [-2.95, 2.65, 0.04] },
  { label: '197', pos: [-2.72, 2.02, 0.04] },
  { label: '316 · pulley box', pos: [-2.75, 1.45, 0.04] },
  { label: '85', pos: [-1.72, 1.38, 0.04] },
  { label: '32.12 / 24.63', pos: [0.86, 1.5, 0.04] },
  { label: 'Ø277.62 · pulley', pos: [1.85, 1.12, 0.04] },
  { label: '47', pos: [-1.72, 0.4, 0.04] },
  { label: 'stopper plate · ulir kiri', pos: [0.0, 0.45, 0.04] }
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
  private readonly secDimObjects: Array<{ obj: CSS2DObject; el: HTMLDivElement }> = [];

  private selectedId: PartId | null = null;
  private pointerDownPos = { x: 0, y: 0 };
  private isDragging = false;
  private pinsVisible = true;
  private secDimsVisible = true;
  private readonly embedSelect: boolean;
  private rafId = 0;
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

    const bgHex = this.embedSelect ? 0x0f1923 : 0x14171c;
    this.scene.background = new THREE.Color(bgHex);
    this.scene.fog = new THREE.Fog(bgHex, 18, 36);

    this.camera = new THREE.PerspectiveCamera(this.embedSelect ? 36 : 37, w / h, 0.1, 80);
    if (this.embedSelect) {
      this.camera.position.set(7.85, 5.15, 8.35);
    } else {
      this.camera.position.set(7.65, 5.15, 8.25);
    }

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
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
    this.controls.target.set(0, 3.15, 0);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.minDistance = 2.0;
    this.controls.maxDistance = 20.0;
    // Allow full underside inspection of L-angle skids, Ø115.7 mm circular bore & Stopper Pulley (#15)
    this.controls.maxPolarAngle = Math.PI * 0.96;

    if (this.embedSelect) {
      this.controls.autoRotate = true;
      this.controls.autoRotateSpeed = 1.05;
    }

    this.setupLighting();
    this.setupFloorDatum();

    this.scene.add(this.gearbox.root);
    if (!this.embedSelect) {
      this.createPartPins();
      this.createSectionDimensionTags();
    }

    this.bindEvents();
  }

  private setupLighting(): void {
    const hemi = new THREE.HemisphereLight(0xdce7f5, 0x1e2732, 0.78);
    this.scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfff6ea, 2.35);
    key.position.set(8.5, 11.5, 7.5);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 32;
    key.shadow.camera.left = -6.0;
    key.shadow.camera.right = 6.0;
    key.shadow.camera.top = 9.5;
    key.shadow.camera.bottom = -2.5;
    key.shadow.bias = -0.0005;
    this.scene.add(key);

    const fill = new THREE.DirectionalLight(0x88b4e6, 0.98);
    fill.position.set(-7.5, 4.8, 4.8);
    this.scene.add(fill);

    const rim = new THREE.DirectionalLight(0xff5a3c, 0.68);
    rim.position.set(-5.2, 6.8, -8.2);
    this.scene.add(rim);

    // Underside inspection light illuminating L-angle skids, Ø115.7 mm bore & Stopper Pulley (#15)
    const underFill = new THREE.PointLight(0xe2e8f0, 1.6, 12);
    underFill.position.set(0.8, -2.4, 1.8);
    this.scene.add(underFill);
  }

  private setupFloorDatum(): void {
    // Annular outer floor ring sitting below the -50 mm (-0.50) L-angle skids,
    // leaving center r < 2.65 completely open for unobstructed underside inspection!
    const floorGeo = new THREE.RingGeometry(2.65, 9.8, 64);
    const floorMat = new THREE.MeshStandardMaterial({
      color: this.embedSelect ? 0x0b131c : 0x12161c,
      metalness: 0.35,
      roughness: 0.78,
      side: THREE.DoubleSide
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.515;
    floor.receiveShadow = true;
    this.scene.add(floor);

    const accentRing = new THREE.Mesh(
      new THREE.RingGeometry(2.62, 2.66, 64),
      new THREE.MeshBasicMaterial({
        color: this.embedSelect ? 0xff4655 : 0x3b4958,
        transparent: true,
        opacity: 0.55,
        side: THREE.DoubleSide
      })
    );
    accentRing.rotation.x = -Math.PI / 2;
    accentRing.position.y = -0.512;
    this.scene.add(accentRing);
  }

  private createPartPins(): void {
    for (const part of ROTEX_PARTS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pin-marker';
      btn.textContent = String(part.calloutNumber);
      btn.title = part.name;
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

  private createSectionDimensionTags(): void {
    for (const d of SECTION_AA_DIMS) {
      const el = document.createElement('div');
      el.className = 'sec-dim-tag';
      el.textContent = d.label;
      const obj = new CSS2DObject(el);
      obj.position.set(...d.pos);
      obj.visible = false;
      this.scene.add(obj);
      this.secDimObjects.push({ obj, el });
    }
  }

  public setPinsVisible(visible: boolean): void {
    this.pinsVisible = visible;
    for (const item of this.pinObjects.values()) {
      item.obj.visible = visible;
    }
  }

  public setSectionDimsVisible(visible: boolean): void {
    this.secDimsVisible = visible;
  }

  public setSelectedPart(id: PartId | null): void {
    this.selectedId = id;
    for (const [pid, item] of this.pinObjects.entries()) {
      item.el.classList.toggle('active', pid === id);
    }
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
  }

  private bindEvents(): void {
    this.resizeObs = new ResizeObserver(() => this.handleResize());
    this.resizeObs.observe(this.container);

    const dom = this.renderer.domElement;
    dom.addEventListener('pointerdown', (e) => {
      this.pointerDownPos = { x: e.clientX, y: e.clientY };
      this.isDragging = false;
      this.camAnim = null;
      this.onCameraManualMove?.();
    });

    dom.addEventListener('pointermove', (e) => {
      const dx = e.clientX - this.pointerDownPos.x;
      const dy = e.clientY - this.pointerDownPos.y;
      if (dx * dx + dy * dy > 16) this.isDragging = true;

      if (this.embedSelect || !this.onHoverPart) return;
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
      if (this.embedSelect || this.isDragging || e.button !== 0) return;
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
    });
  }

  public handleResize(): void {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    if (w <= 0 || h <= 0) return;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.labelRenderer.setSize(w, h);
  }

  public start(): void {
    this.lastTimeMs = performance.now();
    const tick = (now: number) => {
      this.rafId = requestAnimationFrame(tick);
      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTimeMs) / 1000));
      this.lastTimeMs = now;

      this.gearbox.update(dt);

      if (this.camAnim?.active) {
        this.camAnim.t = Math.min(1, this.camAnim.t + dt * 2.8);
        const ease = 1 - Math.pow(1 - this.camAnim.t, 3);
        this.camera.position.lerpVectors(this.camAnim.fromPos, this.camAnim.toPos, ease);
        this.controls.target.lerpVectors(this.camAnim.fromTarget, this.camAnim.toTarget, ease);
        if (this.camAnim.t >= 1) this.camAnim.active = false;
      }

      if (!this.embedSelect) {
        const exp = this.gearbox.state.explodeRatio;
        const isolated = this.gearbox.state.isolatedPart;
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
        const showSecDims =
          this.secDimsVisible &&
          this.gearbox.state.viewMode === 'section_aa' &&
          exp < 0.05 &&
          isolated === null;
        for (const d of this.secDimObjects) {
          d.obj.visible = showSecDims;
        }
      }

      this.controls.update();
      this.renderer.render(this.scene, this.camera);
      this.labelRenderer.render(this.scene, this.camera);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  public dispose(): void {
    cancelAnimationFrame(this.rafId);
    this.resizeObs?.disconnect();
    this.controls.dispose();
    this.renderer.dispose();
  }
}
