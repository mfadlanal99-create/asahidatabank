import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { CSS2DObject, CSS2DRenderer } from 'three/examples/jsm/renderers/CSS2DRenderer.js';
import { CONVEYOR_PARTS, type PartId } from '../data/partsData';
import type { ShuttleConveyorTwin, TelemetrySnapshot } from '../sim/ShuttleConveyorTwin';

export type QualityPreset = 'eco' | 'balanced' | 'high';

export class StudioScene {
  public readonly scene = new THREE.Scene();
  public readonly camera: THREE.PerspectiveCamera;
  public readonly renderer: THREE.WebGLRenderer;
  public readonly labelRenderer: CSS2DRenderer;
  public readonly controls: OrbitControls;

  private readonly conveyor: ShuttleConveyorTwin;
  private readonly container: HTMLElement;
  private readonly raycaster = new THREE.Raycaster();
  private readonly occlusionRaycaster = new THREE.Raycaster();
  private readonly pointer = new THREE.Vector2();
  private readonly tmpDir = new THREE.Vector3();
  private readonly pinObjects = new Map<
    PartId,
    { obj: CSS2DObject; el: HTMLButtonElement }
  >();

  private keyLight!: THREE.DirectionalLight;
  private floorGrid!: THREE.GridHelper;
  private floorRings: THREE.Mesh[] = [];
  private quality: QualityPreset = 'balanced';
  private selectedId: PartId | null = 'head_pulley';
  private pointerDownPos = { x: 0, y: 0 };
  private isDragging = false;
  private pinsVisible = true;
  private readonly embedSelect: boolean;
  private rafId = 0;
  private paused = false;
  private started = false;
  private shadowDirty = true;
  private lastShadowUpdateMs = 0;
  private lastExplodeRatio = 0;
  private lastSopActive = false;
  private lastCamPos = new THREE.Vector3(999, 999, 999);
  private resizeObs?: ResizeObserver;
  private lastClockMs = performance.now();
  private elapsed = 0;
  private lastTelemetryEmit = 0;
  private lastHoverCheckMs = 0;
  private lastOcclusionCheckMs = 0;
  private firstFrameSent = false;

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
  public onTelemetry?: (snap: TelemetrySnapshot) => void;
  public onFirstFrame?: () => void;

  constructor(
    container: HTMLElement,
    conveyor: ShuttleConveyorTwin,
    options?: { embedSelect?: boolean }
  ) {
    this.container = container;
    this.conveyor = conveyor;
    this.embedSelect = Boolean(options?.embedSelect);

    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;

    const bgHex = 0xe6e9ef;
    this.scene.background = new THREE.Color(bgHex);
    this.scene.fog = new THREE.Fog(bgHex, 24, 52);

    this.camera = new THREE.PerspectiveCamera(this.embedSelect ? 36 : 38, w / h, 0.08, 80);
    if (this.embedSelect) {
      this.camera.position.set(-5.1, 2.85, 5.3);
    } else {
      this.camera.position.set(-5.85, 2.95, 6.85);
    }

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      stencil: false,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(w, h);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.04;
    container.appendChild(this.renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(this.buildStudioLightbox(), 0.035).texture;
    pmrem.dispose();

    this.labelRenderer = new CSS2DRenderer();
    this.labelRenderer.setSize(w, h);
    this.labelRenderer.domElement.style.position = 'absolute';
    this.labelRenderer.domElement.style.top = '0';
    this.labelRenderer.domElement.style.left = '0';
    this.labelRenderer.domElement.style.pointerEvents = 'none';
    container.appendChild(this.labelRenderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.set(this.embedSelect ? 0 : 0.05, this.embedSelect ? 0.78 : 0.72, 0);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.minDistance = 0.55;
    this.controls.maxDistance = 24.0;
    this.controls.minPolarAngle = 0.01;
    this.controls.maxPolarAngle = Math.PI - 0.01;
    if (this.embedSelect) {
      this.controls.autoRotate = true;
      this.controls.autoRotateSpeed = 0.85;
    }
    this.controls.update();

    this.setupLighting();
    this.setupFloor();
    this.scene.add(this.conveyor.root);

    if (!this.embedSelect) {
      this.buildCalloutPins();
    } else {
      this.setPinsVisible(false);
    }

    this.setQuality('balanced');
    if (this.embedSelect) {
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    }
    this.bindEvents();
  }

  /** High-contrast photographic studio softbox scene for crisp metallic IBL reflections */
  private buildStudioLightbox(): THREE.Scene {
    const env = new RoomEnvironment();
    // Overhead wide key softbox strip
    const topStrip = new THREE.Mesh(
      new THREE.PlaneGeometry(16, 4.5),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(4.2, 4.25, 4.35), side: THREE.DoubleSide })
    );
    topStrip.position.set(0, 7.2, 0.6);
    topStrip.rotation.x = Math.PI / 2;
    env.add(topStrip);

    // Front-left warm studio softbox
    const keyPanel = new THREE.Mesh(
      new THREE.PlaneGeometry(7.5, 4.2),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(3.4, 3.25, 3.0), side: THREE.DoubleSide })
    );
    keyPanel.position.set(-6.5, 4.2, 6.2);
    keyPanel.lookAt(0, 0.8, 0);
    env.add(keyPanel);

    // Rear-right cool rim strip for crisp machined edge highlights
    const rimPanel = new THREE.Mesh(
      new THREE.PlaneGeometry(10.0, 2.4),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 3.0, 3.6), side: THREE.DoubleSide })
    );
    rimPanel.position.set(5.5, 3.4, -6.5);
    rimPanel.lookAt(0, 0.8, 0);
    env.add(rimPanel);

    // Dark studio negative-fill cards (creates authentic dark metallic contrast bands!)
    const negMat = new THREE.MeshBasicMaterial({ color: 0x0b0f16, side: THREE.DoubleSide });
    const negLeft = new THREE.Mesh(new THREE.PlaneGeometry(8, 3.5), negMat);
    negLeft.position.set(-8.5, 1.5, -2.5);
    negLeft.lookAt(0, 0.8, 0);
    const negRight = new THREE.Mesh(new THREE.PlaneGeometry(8, 3.5), negMat);
    negRight.position.set(8.5, 1.5, 3.0);
    negRight.lookAt(0, 0.8, 0);
    env.add(negLeft, negRight);

    return env;
  }

  private setupLighting(): void {
    const hemi = new THREE.HemisphereLight(0xffffff, 0xb8c2d0, 0.82);
    this.scene.add(hemi);

    this.keyLight = new THREE.DirectionalLight(0xfffcf5, 2.15);
    this.keyLight.position.set(4.8, 9.2, 5.6);
    this.keyLight.castShadow = true;
    this.keyLight.shadow.camera.near = 1.5;
    this.keyLight.shadow.camera.far = 22;
    const d = 5.4;
    this.keyLight.shadow.camera.left = -d;
    this.keyLight.shadow.camera.right = d;
    this.keyLight.shadow.camera.top = d;
    this.keyLight.shadow.camera.bottom = -d;
    this.keyLight.shadow.bias = -0.0003;
    this.keyLight.shadow.normalBias = 0.018;
    this.keyLight.shadow.radius = 3.2;
    this.scene.add(this.keyLight);

    const fill = new THREE.DirectionalLight(0xdbeafe, 0.72);
    fill.position.set(-6.0, 4.2, -4.5);
    this.scene.add(fill);

    const rim = new THREE.DirectionalLight(0xffffff, 0.95);
    rim.position.set(-3.2, 3.8, -6.4);
    this.scene.add(rim);

    const underFill = new THREE.DirectionalLight(0xeef2f7, 0.65);
    underFill.position.set(0, -4.5, 1.8);
    this.scene.add(underFill);
  }

  private setupFloor(): void {
    // Darker matte industrial slate-concrete work floor sized to match the 18x18m grid
    const floorGeo = new THREE.PlaneGeometry(18, 18);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x454e5b,
      roughness: 0.92,
      metalness: 0.04
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.002;
    this.scene.add(floor);

    const shadowCatcher = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 18),
      new THREE.ShadowMaterial({ opacity: 0.42, color: 0x0b111c })
    );
    shadowCatcher.rotation.x = -Math.PI / 2;
    shadowCatcher.position.y = 0.0;
    shadowCatcher.receiveShadow = true;
    this.scene.add(shadowCatcher);

    // Subtle architectural drafting hairlines tuned for the darker work floor
    const grid = new THREE.GridHelper(18, 36, 0x677284, 0x596374);
    grid.position.y = 0.001;
    const gridMats = Array.isArray(grid.material) ? grid.material : [grid.material];
    gridMats.forEach((m) => {
      m.transparent = true;
      m.opacity = 0.42;
    });
    this.floorGrid = grid;
    this.scene.add(grid);

    if (this.embedSelect) {
      const innerRing = new THREE.Mesh(
        new THREE.RingGeometry(4.1, 4.16, 72),
        new THREE.MeshBasicMaterial({
          color: 0x38bdf8,
          transparent: true,
          opacity: 0.55,
          side: THREE.FrontSide
        })
      );
      innerRing.rotation.x = -Math.PI / 2;
      innerRing.position.y = 0.004;
      this.scene.add(innerRing);

      const outerRing = new THREE.Mesh(
        new THREE.RingGeometry(4.55, 4.58, 72),
        new THREE.MeshBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.3,
          side: THREE.FrontSide
        })
      );
      outerRing.rotation.x = -Math.PI / 2;
      outerRing.position.y = 0.004;
      this.scene.add(outerRing);
      this.floorRings.push(innerRing, outerRing);

      const rimLight = new THREE.DirectionalLight(0x60a5fa, 0.65);
      rimLight.position.set(4.5, 2.6, -5.2);
      this.scene.add(rimLight);
    }
  }

  private buildCalloutPins(): void {
    for (const part of CONVEYOR_PARTS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'callout-pin';
      btn.textContent = String(part.pin);
      btn.setAttribute('aria-label', `Pin ${part.pin}`);
      btn.style.pointerEvents = 'auto';
      btn.addEventListener('pointerdown', (e) => e.stopPropagation());
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.onSelectPart?.(part.id);
      });

      const obj = new CSS2DObject(btn);
      obj.position.set(...part.anchor);
      this.scene.add(obj);
      this.pinObjects.set(part.id, { obj, el: btn });
    }
  }

  public setQuality(preset: QualityPreset): void {
    this.quality = preset;
    if (preset === 'eco') {
      this.renderer.setPixelRatio(1);
      this.renderer.shadowMap.enabled = false;
      this.keyLight.castShadow = false;
    } else if (preset === 'balanced') {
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
    void this.quality;
  }

  public markShadowsDirty(): void {
    this.shadowDirty = true;
  }

  private syncLabelRendererVisibility(): void {
    const show = (this.pinsVisible || this.conveyor.isDimensionsCurrentlyShown()) && !this.embedSelect;
    this.labelRenderer.domElement.style.display = show ? 'block' : 'none';
  }

  public refreshLabels(): void {
    this.syncLabelRendererVisibility();
    if ((this.pinsVisible || this.conveyor.isDimensionsCurrentlyShown()) && !this.embedSelect) {
      this.labelRenderer.render(this.scene, this.camera);
    }
  }

  public setPinsVisible(visible: boolean): void {
    this.pinsVisible = visible;
    this.syncLabelRendererVisibility();
    this.pinObjects.forEach((p) => {
      p.obj.visible = visible;
    });
    if ((visible || this.conveyor.isDimensionsCurrentlyShown()) && !this.embedSelect) {
      this.labelRenderer.render(this.scene, this.camera);
    }
  }

  public setSelectedPart(id: PartId | null): void {
    this.selectedId = id;
    this.pinObjects.forEach(({ el }, pid) => {
      el.classList.toggle('active', pid === id);
    });
  }

  public zoomBy(factor: number): void {
    const offset = this.camera.position.clone().sub(this.controls.target);
    const nextLen = Math.max(this.controls.minDistance, Math.min(this.controls.maxDistance, offset.length() * factor));
    offset.setLength(nextLen);
    this.camAnim = {
      active: true,
      fromPos: this.camera.position.clone(),
      toPos: this.controls.target.clone().add(offset),
      fromTarget: this.controls.target.clone(),
      toTarget: this.controls.target.clone(),
      t: 0
    };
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

  private updatePinOcclusion(): void {
    const camPos = this.camera.position;
    const isXrayOrExploded =
      this.conveyor.renderMode === 'xray' || this.conveyor.explodeRatio > 0.15;

    this.pinObjects.forEach((p, id) => {
      if (!p.obj.visible) return;
      if (isXrayOrExploded || id === this.selectedId) {
        p.el.classList.remove('occluded');
        return;
      }
      this.tmpDir.copy(p.obj.position).sub(camPos);
      const dist = this.tmpDir.length();
      if (dist < 0.25) return;
      this.occlusionRaycaster.set(camPos, this.tmpDir.normalize());
      this.occlusionRaycaster.far = dist - 0.18;
      const hits = this.occlusionRaycaster.intersectObjects(this.conveyor.occluderMeshes, false);
      const occluded = hits.some((h) => h.object.visible && h.object.userData.partId !== id);
      p.el.classList.toggle('occluded', occluded);
    });
  }

  private pickPartAt(clientX: number, clientY: number): PartId | null {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.conveyor.getPickableMeshes(), false);
    for (const h of hits) {
      if (!h.object.visible) continue;
      if (h.object.userData.partId) return h.object.userData.partId as PartId;
    }
    return null;
  }

  private bindEvents(): void {
    const dom = this.renderer.domElement;

    dom.addEventListener('pointerdown', (e) => {
      this.isDragging = true;
      this.pointerDownPos = { x: e.clientX, y: e.clientY };
      this.camAnim = null;
      this.onCameraManualMove?.();
    });

    dom.addEventListener(
      'wheel',
      () => {
        this.camAnim = null;
        this.onCameraManualMove?.();
      },
      { passive: true }
    );

    dom.addEventListener('pointermove', (e) => {
      if (this.embedSelect || this.isDragging || !this.onHoverPart || this.conveyor.sop.active) return;
      const now = performance.now();
      if (now - this.lastHoverCheckMs < 40) return;
      this.lastHoverCheckMs = now;

      const hit = this.pickPartAt(e.clientX, e.clientY);
      dom.style.cursor = hit ? 'pointer' : 'grab';
      this.onHoverPart(hit, e.clientX, e.clientY);
    });

    dom.addEventListener('pointerup', (e) => {
      this.isDragging = false;
      if (this.embedSelect || e.button !== 0) return;
      const dx = e.clientX - this.pointerDownPos.x;
      const dy = e.clientY - this.pointerDownPos.y;
      if (Math.hypot(dx, dy) < 6) {
        const hit = this.pickPartAt(e.clientX, e.clientY);
        this.onSelectPart?.(hit);
      }
    });

    dom.addEventListener('pointerleave', () => {
      this.isDragging = false;
      this.onHoverPart?.(null, 0, 0);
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
      this.lastClockMs = performance.now();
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
      this.lastClockMs = performance.now();
      this.scheduleNextFrame();
    }
  }

  public renderOnce(): void {
    this.conveyor.update(0.016, this.elapsed);
    this.controls.update();
    if (this.quality !== 'eco' && this.shadowDirty) {
      this.renderer.shadowMap.needsUpdate = true;
      this.shadowDirty = false;
    }
    this.renderer.render(this.scene, this.camera);
    if (this.pinsVisible && !this.embedSelect) {
      this.labelRenderer.render(this.scene, this.camera);
    }
  }

  public handleResize = (): void => {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    if (w <= 0 || h <= 0) return;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.labelRenderer.setSize(w, h);
    if ((this.pinsVisible || this.conveyor.isDimensionsCurrentlyShown()) && !this.embedSelect) {
      this.labelRenderer.render(this.scene, this.camera);
    }
  };

  private tick = (): void => {
    this.rafId = 0;
    if (this.paused || document.hidden) return;
    this.rafId = requestAnimationFrame(this.tick);

    const now = performance.now();
    const dt = Math.min(0.04, Math.max(0.001, (now - this.lastClockMs) / 1000));
    this.lastClockMs = now;
    this.elapsed += dt;

    const snap = this.conveyor.update(dt, this.elapsed);

    if (this.camAnim?.active) {
      this.camAnim.t = Math.min(1, this.camAnim.t + dt * 2.4);
      const ease = 1 - Math.pow(1 - this.camAnim.t, 3);
      this.camera.position.lerpVectors(this.camAnim.fromPos, this.camAnim.toPos, ease);
      this.controls.target.lerpVectors(this.camAnim.fromTarget, this.camAnim.toTarget, ease);
      if (this.camAnim.t >= 1) this.camAnim.active = false;
    }

    if (this.pinsVisible && !this.embedSelect) {
      const isolated = this.conveyor.isolatedPart;
      this.pinObjects.forEach((p, id) => {
        const shown = isolated === null || isolated === id;
        p.obj.visible = shown;
        if (shown) {
          this.conveyor.getPinWorldPosition(id, p.obj.position);
        }
      });
      if (
        now - this.lastOcclusionCheckMs > 180 &&
        (this.lastCamPos.distanceToSquared(this.camera.position) > 0.003 ||
          Math.abs(this.conveyor.env.shuttleVel) > 0.005)
      ) {
        this.lastOcclusionCheckMs = now;
        this.lastCamPos.copy(this.camera.position);
        this.updatePinOcclusion();
      }
    }

    const expChanged = Math.abs(this.conveyor.explodeRatio - this.lastExplodeRatio) > 0.001;
    const shuttleMoved = Math.abs(this.conveyor.env.shuttleVel) > 0.005;
    const sopChanged = this.conveyor.sop.active !== this.lastSopActive;
    if (sopChanged) {
      this.lastSopActive = this.conveyor.sop.active;
      this.shadowDirty = true;
    }
    if (expChanged) {
      this.lastExplodeRatio = this.conveyor.explodeRatio;
      this.shadowDirty = true;
    } else if (!this.embedSelect && shuttleMoved && now - this.lastShadowUpdateMs > 140) {
      this.shadowDirty = true;
    } else if (!this.embedSelect && this.conveyor.sop.active && this.conveyor.sop.playing && now - this.lastShadowUpdateMs > 62) {
      this.shadowDirty = true;
    }

    if (this.quality !== 'eco' && this.shadowDirty) {
      this.renderer.shadowMap.needsUpdate = true;
      this.shadowDirty = false;
      this.lastShadowUpdateMs = now;
    }

    const controlsMoved = this.controls.update();
    const aboveFloor = this.camera.position.y >= 0.02;
    this.floorGrid.visible = aboveFloor;
    for (const ring of this.floorRings) ring.visible = aboveFloor;
    this.renderer.render(this.scene, this.camera);
    const showLabels = (this.pinsVisible || this.conveyor.isDimensionsCurrentlyShown()) && !this.embedSelect;
    this.syncLabelRendererVisibility();
    if (showLabels) {
      const camMoved =
        controlsMoved ||
        Boolean(this.camAnim?.active) ||
        this.lastCamPos.distanceToSquared(this.camera.position) > 1e-6;
      if (camMoved || expChanged || shuttleMoved || !this.firstFrameSent) {
        this.labelRenderer.render(this.scene, this.camera);
      }
    }

    if (!this.firstFrameSent) {
      this.firstFrameSent = true;
      this.onFirstFrame?.();
    }

    if (this.elapsed - this.lastTelemetryEmit > 0.16) {
      this.lastTelemetryEmit = this.elapsed;
      this.onTelemetry?.(snap);
    }
  };

  private scheduleNextFrame(): void {
    if (!this.rafId && !this.paused && !document.hidden) {
      this.rafId = requestAnimationFrame(this.tick);
    }
  }

  public start(): void {
    this.started = true;
    this.lastClockMs = performance.now();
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
