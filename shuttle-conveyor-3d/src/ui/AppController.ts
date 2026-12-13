import {
  CAMERA_PRESETS,
  CATEGORY_LABELS,
  CONVEYOR_PARTS,
  FAULT_META,
  PART_IDS,
  PARTS_SPEC,
  type CameraPresetId,
  type FaultId,
  type PartCategory,
  type PartId,
  type PartSpec
} from '../data/partsData';
import type { PaintTheme } from '../scene/materials';
import type { QualityPreset, StudioScene } from '../scene/StudioScene';
import {
  PART_SOP_META,
  getSopSteps,
  type SopUiSnapshot
} from '../sim/HeadPulleyReplacementSOP';
import type { RenderMode, ShuttleConveyorTwin, TelemetrySnapshot } from '../sim/ShuttleConveyorTwin';

type WorkbenchTab = 'parts' | 'breakdown' | 'display';
type RightSubTab = 'specs' | 'service';
type CategoryFilter = 'all' | PartCategory;

export class AppController {
  private readonly root: HTMLElement;
  private readonly conveyor: ShuttleConveyorTwin;
  private readonly studio: StudioScene;

  private wbTab: WorkbenchTab = 'parts';
  private subTab: RightSubTab = 'specs';
  private catFilter: CategoryFilter = 'all';
  private selectedId: PartId | null = 'head_pulley';
  private isolatedId: PartId | null = null;
  private activePresetId: CameraPresetId | null = 'iso';
  private searchTerm = '';
  private pinsVisible = true;
  private wbCollapsed = false;
  private detailOpen = false;

  private tooltipEl!: HTMLDivElement;
  private partsPaneEl!: HTMLElement;
  private partListEl!: HTMLElement;
  private dirActiveBarEl!: HTMLButtonElement;
  private inspectorEl!: HTMLElement;
  private runBtnEl!: HTMLButtonElement;
  private shuttleBtnEl!: HTMLButtonElement;
  private speedReadoutEl!: HTMLElement;
  private clockReadoutEl!: HTMLElement;
  private pinsBtnEl!: HTMLButtonElement;
  private pinsChkEl!: HTMLInputElement;
  private ctrlBarEl!: HTMLElement;
  private sopDockEl!: HTMLDivElement;
  private sopStoryEl!: HTMLDivElement;
  private sopAutoCam = true;
  private sopFullscreenActive = false;
  private lastSopDomKey = '';

  private lastDiagHtml = '';
  private lastDiagBadge = '';

  constructor(root: HTMLElement, conveyor: ShuttleConveyorTwin, studio: StudioScene) {
    this.root = root;
    this.conveyor = conveyor;
    this.studio = studio;

    document.body.classList.remove('wb-collapsed');
    this.renderShell();
    this.bindStudioCallbacks();
    this.bindUIEvents();
    this.bindKeyboardShortcuts();
    this.renderFaultGrid();
    this.renderContextualControls();
    this.selectPart('head_pulley', false, false);
  }

  private renderShell(): void {
    const cats: Array<{ id: CategoryFilter; label: string }> = [
      { id: 'all', label: 'All' },
      { id: 'belt_pulleys', label: 'Belt' },
      { id: 'idlers', label: 'Idlers' },
      { id: 'frame_chute', label: 'Frame' },
      { id: 'drive_rails', label: 'Drives' }
    ];

    this.root.innerHTML = `
      <div class="hud-shell">
        <header class="app-bar">
          <div class="ab-brand">
            <span class="brand-title">Shuttle Conveyor</span>
            <span class="ab-divider"></span>
            <span class="brand-sub">SP81515010 · 1,480 mm Gauge</span>
          </div>

          <div class="ab-center">
            <div class="seg-group" role="group" aria-label="Camera Presets">
              ${CAMERA_PRESETS.map(
                (p) =>
                  `<button type="button" class="cam-btn ${p.id === 'iso' ? 'active' : ''}" data-preset="${p.id}">${p.label}</button>`
              ).join('')}
            </div>
            <div class="seg-group" role="group" aria-label="Render Mode">
              <button type="button" class="cam-btn active" data-mode="realistic">Solid</button>
              <button type="button" class="cam-btn" data-mode="thermal">Thermal</button>
              <button type="button" class="cam-btn" data-mode="health">Health</button>
              <button type="button" class="cam-btn" data-mode="xray">X-Ray</button>
            </div>
          </div>

          <div class="ab-right">
            <button type="button" class="ab-btn active" id="btn-pins-toggle" title="Toggle 3D callout pins (P)">
              <span class="ab-btn-pin-dot"></span><span id="lbl-pins-btn">Pins ON</span>
            </button>
            <button type="button" class="ab-btn active" id="btn-wb-expand" title="Toggle panel (])">
              <span class="ab-btn-icon"></span>Panel
            </button>
          </div>
        </header>

        <div class="stage-zone">
          <div class="stage-top-stack">
            <div class="tel-strip">
              <div class="tel-kv"><span class="tel-k">FLOW</span><span id="tel-flow" class="tel-v ok">115 t/h</span></div>
              <div class="tel-kv"><span class="tel-k">BELT V</span><span id="tel-spd" class="tel-v cyan">1.25 m/s</span></div>
              <div class="tel-kv"><span class="tel-k">SLIP</span><span id="tel-slip" class="tel-v ok">0.0%</span></div>
              <div class="tel-kv"><span class="tel-k">Te</span><span id="tel-te" class="tel-v cyan">2.18 kN</span></div>
              <div class="tel-kv"><span class="tel-k">PWR</span><span id="tel-pwr" class="tel-v warn">3.16 kW</span></div>
              <div class="tel-kv"><span class="tel-k">VIB</span><span id="tel-vib" class="tel-v ok">1.2 mm/s</span></div>
              <div id="tel-fault-pill" class="tel-pill">HEALTHY</div>
            </div>

            <div id="alert-banner" class="alert-banner hidden">
              <span class="alert-dot"></span>
              <span id="alert-text"></span>
              <button type="button" id="btn-plc-reset" class="plc-reset-btn hidden">Reset PLC Trip</button>
            </div>
          </div>

          <div id="thermal-legend" class="thermal-legend hidden">
            <span style="color:#dc2626">280°C</span>
            <div class="thermal-bar"></div>
            <span style="color:#007aff">20°C</span>
          </div>

          <div class="ctrl-bar" id="ctrl-bar">
            <div class="cb-group">
              <span class="cb-label">Drive</span>
              <div class="cb-row">
                <button type="button" id="dock-btn-run" class="run-btn running">Stop</button>
                <div class="rpm-readout"><span id="lbl-speed-dock">1.25</span><small>m/s</small></div>
              </div>
            </div>

            <div class="cb-group">
              <span class="cb-label">Belt Speed</span>
              <div class="cb-row">
                <label class="dock-slider">
                  <input type="range" id="rng-speed-dock" min="0" max="2.5" step="0.05" value="1.25" />
                  <strong id="lbl-speed-slider">1.25</strong>
                </label>
              </div>
            </div>

            <div class="cb-group">
              <span class="cb-label">Shuttle Travel</span>
              <div class="cb-row">
                <button type="button" id="dock-btn-shuttle" class="dock-chip-btn">Shuttle OFF</button>
                <button type="button" id="dock-btn-dir" class="dock-chip-btn">Fwd →</button>
                <span id="sim-clock" class="clock-readout">0.0 h</span>
              </div>
            </div>

            <div class="cb-group">
              <span class="cb-label">Exploded View</span>
              <div class="cb-row">
                <label class="dock-slider">
                  <input type="range" id="rng-explode-dock" min="0" max="100" value="0" />
                  <strong id="lbl-explode-dock">0%</strong>
                </label>
              </div>
            </div>
          </div>

          <div id="sop-story-card" class="sop-story-card hidden"></div>
          <div id="sop-dock" class="sop-dock hidden"></div>
        </div>

        <aside class="workbench">
          <div class="wb-header">
            <div class="wb-tabs">
              <button type="button" class="wb-tab active" data-wbtab="parts">Parts <span class="wb-count">${CONVEYOR_PARTS.length}</span></button>
              <button type="button" class="wb-tab" data-wbtab="breakdown">Breakdown</button>
              <button type="button" class="wb-tab" data-wbtab="display">Display</button>
            </div>
          </div>

          <!-- TAB 1: PARTS DIRECTORY & INSPECTOR (UNIFIED WITH TEKA & ROTEX) -->
          <div class="wb-pane" id="wbpane-parts">
            <div class="dir-section">
              <div class="dir-controls">
                <input type="search" id="part-search" placeholder="Search assemblies, EP200, SEW, rails..." />
                <div class="cat-row">
                  ${cats
                    .map(
                      (c) =>
                        `<button type="button" class="cat-pill ${c.id === 'all' ? 'active' : ''}" data-cat="${c.id}">${c.label}</button>`
                    )
                    .join('')}
                </div>
              </div>
              <div class="parts-list" id="parts-list"></div>
              <button type="button" class="dir-active-bar" id="dir-active-bar" style="display:none"></button>
            </div>

            <div class="insp-section" id="inspector-content"></div>
          </div>

          <!-- TAB 2: BREAKDOWN SIMULATOR -->
          <div class="wb-pane" id="wbpane-breakdown" style="display:none">
            <div class="settings-scroll">
              <div class="wb-action-row">
                <button type="button" id="btn-interlock" class="tac-btn warn">Mode: Observe</button>
                <button type="button" id="btn-focus-fault" class="tac-btn accent">Focus Fault</button>
              </div>

              <div class="opt-title">Select Breakdown (Exclusive — 1 Active)</div>
              <div id="fault-grid" class="fault-grid"></div>
              <div id="fault-controls-box" class="wb-box"></div>

              <div class="wb-box">
                <div class="wb-box-head">
                  <span class="wb-box-title">Live Physics Diagnosis</span>
                  <span id="diag-badge" class="diag-badge">NOMINAL</span>
                </div>
                <div id="diag-metrics" style="display:flex;flex-direction:column;gap:5px"></div>
              </div>
            </div>
          </div>

          <!-- TAB 3: DISPLAY, APPEARANCE & ENVIRONMENT -->
          <div class="wb-pane" id="wbpane-display" style="display:none">
            <div class="settings-scroll">
              <div class="opt-group">
                <div class="opt-title">View Mode &amp; Explode</div>
                <div class="seg-row seg-row-4">
                  <button type="button" data-mode="realistic" class="active">Solid</button>
                  <button type="button" data-mode="thermal">Thermal</button>
                  <button type="button" data-mode="health">Health</button>
                  <button type="button" data-mode="xray">X-Ray</button>
                </div>
                <label class="wb-slider-row">
                  <span>Explode <strong id="lbl-explode">0%</strong></span>
                  <input type="range" id="rng-explode" min="0" max="100" value="0" />
                </label>
              </div>

              <div class="opt-group">
                <div class="opt-title">Appearance &amp; Quality</div>
                <label class="select-row">
                  <span>Paint Finish</span>
                  <select id="sel-paint">
                    <option value="teka_modern" selected>Factory Grey (7035)</option>
                    <option value="teka_classic">TEKA Orange (2004)</option>
                    <option value="plant_blue">Plant Blue (5015)</option>
                  </select>
                </label>
                <label class="select-row">
                  <span>Shadow Quality</span>
                  <select id="sel-quality">
                    <option value="eco">Eco (Battery)</option>
                    <option value="balanced" selected>Balanced</option>
                    <option value="high">High (2K)</option>
                  </select>
                </label>
                <label class="chk-row"><input type="checkbox" id="chk-pins" checked /><span>Show 3D Callout Pins</span></label>
              </div>

              <div class="opt-group">
                <div class="opt-title">Process &amp; Environment</div>
                <div class="wb-slider-block">
                  <div class="wb-slider-head"><span>Feed Rate</span><strong id="val-feed" class="mono">115 t/h</strong></div>
                  <input id="sl-feed" type="range" min="20" max="150" step="5" value="115" />
                </div>
                <div class="wb-slider-block">
                  <div class="wb-slider-head"><span>Cullet Ratio</span><strong id="val-cullet" class="mono">30% Cullet</strong></div>
                  <input id="sl-cullet" type="range" min="0" max="70" step="5" value="30" />
                </div>
                <div class="wb-slider-block">
                  <div class="wb-slider-head"><span>Material Temp</span><strong id="val-mtemp" class="mono">80°C</strong></div>
                  <input id="sl-mtemp" type="range" min="20" max="180" step="1" value="80" />
                </div>
                <div class="wb-slider-block">
                  <div class="wb-slider-head"><span>Room Temp</span><strong id="val-rtemp" class="mono">30°C</strong></div>
                  <input id="sl-rtemp" type="range" min="10" max="60" step="1" value="30" />
                </div>
                <div class="wb-slider-block">
                  <div class="wb-slider-head"><span>Material Moisture</span><strong id="val-moist" class="mono">0.8%</strong></div>
                  <input id="sl-moist" type="range" min="0" max="25" step="0.2" value="0.8" />
                </div>
                <div class="wb-slider-block">
                  <div class="wb-slider-head"><span>Ambient Humidity</span><strong id="val-humid" class="mono">60%</strong></div>
                  <input id="sl-humid" type="range" min="15" max="95" step="1" value="60" />
                </div>
              </div>

              <div class="opt-group">
                <div class="opt-title">Time Acceleration &amp; Conditions</div>
                <div class="grid-4">
                  <button type="button" data-ts="1" class="ts-btn tac-btn active">1×</button>
                  <button type="button" data-ts="100" class="ts-btn tac-btn">100×</button>
                  <button type="button" data-ts="2000" class="ts-btn tac-btn">2000×</button>
                  <button type="button" data-ts="15000" class="ts-btn tac-btn">15000×</button>
                </div>
                <div class="wb-box" style="margin-top:4px">
                  <div class="diag-row"><span style="color:var(--ink-muted)">Dew Point</span><strong id="env-dew">21.3°C</strong></div>
                  <div class="diag-row"><span style="color:var(--ink-muted)">Carryback Threshold</span><span>&gt; 3.0% Moisture</span></div>
                  <div class="diag-row"><span style="color:var(--ink-muted)">EP200 Thermal Limit</span><strong>110°C Max</strong></div>
                </div>
                <button type="button" id="btn-reset-wear" class="small-btn" style="width:100%;padding:7px">Reset Cumulative Wear &amp; Clock</button>
              </div>
            </div>
          </div>
        </aside>

        <div id="hover-tooltip" class="hover-tooltip" style="display:none"></div>
      </div>
    `;

    this.tooltipEl = this.root.querySelector('#hover-tooltip')!;
    this.partsPaneEl = this.root.querySelector('#wbpane-parts')!;
    this.partListEl = this.root.querySelector('#parts-list')!;
    this.dirActiveBarEl = this.root.querySelector('#dir-active-bar')!;
    this.inspectorEl = this.root.querySelector('#inspector-content')!;
    this.runBtnEl = this.root.querySelector('#dock-btn-run')!;
    this.shuttleBtnEl = this.root.querySelector('#dock-btn-shuttle')!;
    this.speedReadoutEl = this.root.querySelector('#lbl-speed-dock')!;
    this.clockReadoutEl = this.root.querySelector('#sim-clock')!;
    this.pinsBtnEl = this.root.querySelector('#btn-pins-toggle')!;
    this.pinsChkEl = this.root.querySelector('#chk-pins')!;
    this.ctrlBarEl = this.root.querySelector('#ctrl-bar')!;
    this.sopDockEl = this.root.querySelector('#sop-dock')!;
    this.sopStoryEl = this.root.querySelector('#sop-story-card')!;

    this.dirActiveBarEl.addEventListener('click', () => {
      if (this.selectedId) {
        this.setDetailOpen(true);
      }
    });

    this.renderPartsList();
  }

  private bindStudioCallbacks(): void {
    this.studio.onSelectPart = (id) => {
      if (id) {
        if (this.wbCollapsed) this.setWorkbenchCollapsed(false);
        if (this.wbTab !== 'parts') this.setWorkbenchTab('parts');
        this.selectPart(id, false, true);
      } else {
        this.selectedId = null;
        this.conveyor.setSelectedPart(null);
        this.studio.setSelectedPart(null);
        this.setDetailOpen(false);
        this.renderPartsList();
        this.renderInspector(null);
      }
    };

    this.studio.onHoverPart = (id, x, y) => {
      if (!id || !this.pinsVisible || this.conveyor.sop.active) {
        this.tooltipEl.style.display = 'none';
        return;
      }
      const sp = PARTS_SPEC[id];
      this.tooltipEl.textContent = `${sp.pin}. ${sp.name}`;
      this.tooltipEl.style.display = 'block';
      this.tooltipEl.style.left = `${Math.min(x + 12, window.innerWidth - 260)}px`;
      this.tooltipEl.style.top = `${Math.min(y + 12, window.innerHeight - 40)}px`;
    };

    this.studio.onCameraManualMove = () => {
      if (this.activePresetId) {
        this.activePresetId = null;
        this.syncPresetButtons();
      }
    };

    this.studio.onTelemetry = (snap) => {
      this.updateTelemetry(snap);
      this.updateDiagnosisCard();
      this.refreshPartLiveStats();
    };

    this.conveyor.sop.onStateChanged = (snap) => {
      this.renderSopDock(snap);
    };

    this.conveyor.sop.onCameraRequest = (pose) => {
      if (!this.sopAutoCam) return;
      const cx = this.conveyor.getShuttleOffsetX();
      this.activePresetId = null;
      this.syncPresetButtons();
      this.studio.flyTo([pose.pos[0] + cx, pose.pos[1], pose.pos[2]], [pose.target[0] + cx, pose.target[1], pose.target[2]]);
    };
  }

  private bindUIEvents(): void {
    this.root.querySelectorAll<HTMLButtonElement>('[data-wbtab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.setWorkbenchTab(btn.dataset.wbtab as WorkbenchTab);
      });
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.catFilter = btn.dataset.cat as CategoryFilter;
        this.root.querySelectorAll<HTMLButtonElement>('[data-cat]').forEach((b) => {
          b.classList.toggle('active', b.dataset.cat === this.catFilter);
        });
        this.renderPartsList();
      });
    });

    const searchInput = this.root.querySelector('#part-search') as HTMLInputElement;
    searchInput.addEventListener('input', () => {
      this.searchTerm = searchInput.value.trim().toLowerCase();
      this.renderPartsList();
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.applyCameraPreset(btn.dataset.preset as CameraPresetId);
      });
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.setRenderMode(btn.dataset.mode as RenderMode);
      });
    });

    this.pinsBtnEl.addEventListener('click', () => this.setPinsVisible(!this.pinsVisible));
    this.pinsChkEl.addEventListener('change', () => this.setPinsVisible(this.pinsChkEl.checked));

    this.root.querySelector('#btn-wb-expand')?.addEventListener('click', () => {
      this.setWorkbenchCollapsed(!this.wbCollapsed);
    });

    this.runBtnEl.addEventListener('click', () => {
      this.conveyor.env.isRunning = !this.conveyor.env.isRunning;
      this.syncRunButtons();
    });

    this.shuttleBtnEl.addEventListener('click', () => {
      this.conveyor.env.isShuttling = !this.conveyor.env.isShuttling;
      this.syncShuttleButtons();
    });

    const dirBtn = this.root.querySelector('#dock-btn-dir') as HTMLButtonElement;
    dirBtn.addEventListener('click', () => {
      this.conveyor.env.beltDir = this.conveyor.env.beltDir === 1 ? -1 : 1;
      dirBtn.textContent = this.conveyor.env.beltDir > 0 ? 'Fwd →' : '← Rev';
    });

    const rngSpeed = this.root.querySelector('#rng-speed-dock') as HTMLInputElement;
    const lblSpeedSlider = this.root.querySelector('#lbl-speed-slider')!;
    rngSpeed.addEventListener('input', () => {
      const v = parseFloat(rngSpeed.value);
      this.conveyor.env.targetSpeed = v;
      lblSpeedSlider.textContent = v.toFixed(2);
    });

    const rngExplodeDock = this.root.querySelector('#rng-explode-dock') as HTMLInputElement;
    const lblExplodeDock = this.root.querySelector('#lbl-explode-dock')!;
    const rngExplode = this.root.querySelector('#rng-explode') as HTMLInputElement;
    const lblExplode = this.root.querySelector('#lbl-explode')!;
    const syncExplode = (pct: number) => {
      this.conveyor.explodeRatio = pct / 100;
      rngExplodeDock.value = String(pct);
      rngExplode.value = String(pct);
      lblExplodeDock.textContent = `${pct}%`;
      lblExplode.textContent = `${pct}%`;
    };
    rngExplodeDock.addEventListener('input', () => syncExplode(Number(rngExplodeDock.value)));
    rngExplode.addEventListener('input', () => syncExplode(Number(rngExplode.value)));

    const selPaint = this.root.querySelector('#sel-paint') as HTMLSelectElement;
    selPaint.addEventListener('change', () => {
      this.conveyor.setPaintTheme(selPaint.value as PaintTheme);
    });

    const selQuality = this.root.querySelector('#sel-quality') as HTMLSelectElement;
    selQuality.addEventListener('change', () => {
      this.studio.setQuality(selQuality.value as QualityPreset);
    });

    const bindSl = (
      id: string,
      key: 'feedRate' | 'culletRatio' | 'matTemp' | 'roomTemp' | 'moisture' | 'humidity',
      vid: string,
      fmt: (v: number) => string
    ) => {
      const el = document.getElementById(id) as HTMLInputElement;
      el.addEventListener('input', () => {
        const val = parseFloat(el.value);
        this.conveyor.env[key] = val;
        const vEl = document.getElementById(vid);
        if (vEl) vEl.textContent = fmt(val);
      });
    };
    bindSl('sl-feed', 'feedRate', 'val-feed', (v) => `${v} t/h`);
    bindSl('sl-cullet', 'culletRatio', 'val-cullet', (v) => `${v}% Cullet`);
    bindSl('sl-mtemp', 'matTemp', 'val-mtemp', (v) => `${v}°C`);
    bindSl('sl-rtemp', 'roomTemp', 'val-rtemp', (v) => `${v}°C`);
    bindSl('sl-moist', 'moisture', 'val-moist', (v) => `${v.toFixed(1)}%`);
    bindSl('sl-humid', 'humidity', 'val-humid', (v) => `${v}%`);

    this.root.querySelectorAll<HTMLButtonElement>('.ts-btn').forEach((b) => {
      b.addEventListener('click', () => {
        this.conveyor.env.timeScale = parseInt(b.dataset.ts || '1', 10);
        this.root.querySelectorAll<HTMLButtonElement>('.ts-btn').forEach((x) => x.classList.toggle('active', x === b));
      });
    });

    this.root.querySelector('#btn-reset-wear')?.addEventListener('click', () => {
      this.conveyor.resetWear();
      this.refreshPartLiveStats();
    });

    this.root.querySelector('#btn-interlock')?.addEventListener('click', (e) => {
      this.conveyor.faults.autoTrip = !this.conveyor.faults.autoTrip;
      const btn = e.currentTarget as HTMLButtonElement;
      btn.textContent = this.conveyor.faults.autoTrip ? 'Mode: Auto-Trip' : 'Mode: Observe';
      btn.className = this.conveyor.faults.autoTrip ? 'tac-btn accent' : 'tac-btn warn';
    });

    this.root.querySelector('#btn-plc-reset')?.addEventListener('click', () => {
      this.conveyor.faults.plcTripped = false;
      this.conveyor.faults.tripReason = '';
    });

    this.root.querySelector('#btn-focus-fault')?.addEventListener('click', () => {
      const pose = this.conveyor.getFaultCameraPose();
      this.studio.flyTo(pose.pos, pose.tgt);
    });
  }

  private bindKeyboardShortcuts(): void {
    window.addEventListener('keydown', (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;

      if (e.key === 'Escape' && this.isolatedId) {
        this.isolatedId = null;
        this.conveyor.setIsolatedPart(null);
        if (this.selectedId) this.renderInspector(PARTS_SPEC[this.selectedId]);
      } else if (e.key === ' ') {
        e.preventDefault();
        this.conveyor.env.isRunning = !this.conveyor.env.isRunning;
        this.syncRunButtons();
      } else if (e.key.toLowerCase() === 'p') {
        this.setPinsVisible(!this.pinsVisible);
      } else if (e.key.toLowerCase() === 's') {
        this.conveyor.env.isShuttling = !this.conveyor.env.isShuttling;
        this.syncShuttleButtons();
      } else if (['1', '2', '3', '4', '5', '6'].includes(e.key)) {
        const preset = CAMERA_PRESETS[Number(e.key) - 1];
        if (preset) this.applyCameraPreset(preset.id);
      } else if (e.key === 'ArrowLeft') {
        this.stepPart(-1);
      } else if (e.key === 'ArrowRight') {
        this.stepPart(1);
      } else if (e.key === ']') {
        this.setWorkbenchCollapsed(!this.wbCollapsed);
      }
    });
  }

  private syncRunButtons(): void {
    const running = this.conveyor.env.isRunning;
    this.runBtnEl.textContent = running ? 'Stop' : 'Run';
    this.runBtnEl.classList.toggle('running', running);
  }

  private syncShuttleButtons(): void {
    const on = this.conveyor.env.isShuttling;
    this.shuttleBtnEl.textContent = on ? 'Shuttle ON' : 'Shuttle OFF';
    this.shuttleBtnEl.classList.toggle('active', on);
  }

  private setPinsVisible(visible: boolean): void {
    this.pinsVisible = visible;
    this.pinsBtnEl.classList.toggle('active', visible);
    const lbl = this.root.querySelector('#lbl-pins-btn');
    if (lbl) lbl.textContent = visible ? 'Pins ON' : 'Pins OFF';
    this.pinsChkEl.checked = visible;
    this.studio.setPinsVisible(visible);
  }

  private setWorkbenchCollapsed(collapsed: boolean): void {
    this.wbCollapsed = collapsed;
    document.body.classList.toggle('wb-collapsed', collapsed);
    this.root.querySelector('#btn-wb-expand')?.classList.toggle('active', !collapsed);
    window.setTimeout(() => this.studio.handleResize(), 220);
  }

  private setDetailOpen(open: boolean): void {
    this.detailOpen = open;
    this.partsPaneEl.classList.toggle('detail-open', open);
    this.updateDirActiveBar();
  }

  private updateDirActiveBar(): void {
    if (!this.dirActiveBarEl) return;
    if (!this.selectedId || this.detailOpen) {
      this.dirActiveBarEl.style.display = 'none';
      return;
    }
    const part = PARTS_SPEC[this.selectedId];
    if (!part) {
      this.dirActiveBarEl.style.display = 'none';
      return;
    }
    this.dirActiveBarEl.style.display = 'flex';
    this.dirActiveBarEl.innerHTML = `
      <span class="dir-active-meta">
        <span class="dir-active-num">${String(part.pin).padStart(2, '0')}</span>
        <span class="dir-active-name">${part.name}</span>
      </span>
      <span class="dir-active-cta">Details &#8250;</span>
    `;
  }

  private setWorkbenchTab(next: WorkbenchTab): void {
    if (next === 'parts' && this.wbTab === 'parts' && this.detailOpen) {
      this.setDetailOpen(false);
      return;
    }
    this.wbTab = next;
    this.root.querySelectorAll<HTMLButtonElement>('[data-wbtab]').forEach((b) => {
      b.classList.toggle('active', b.dataset.wbtab === next);
    });
    (this.root.querySelector('#wbpane-parts') as HTMLElement).style.display =
      next === 'parts' ? 'flex' : 'none';
    (this.root.querySelector('#wbpane-breakdown') as HTMLElement).style.display =
      next === 'breakdown' ? 'flex' : 'none';
    (this.root.querySelector('#wbpane-display') as HTMLElement).style.display =
      next === 'display' ? 'flex' : 'none';
  }

  private setRenderMode(mode: RenderMode): void {
    this.conveyor.setRenderMode(mode);
    document.getElementById('thermal-legend')?.classList.toggle('hidden', mode !== 'thermal');
    this.root.querySelectorAll<HTMLButtonElement>('[data-mode]').forEach((b) => {
      b.classList.toggle('active', b.dataset.mode === mode);
    });
  }

  private applyCameraPreset(presetId: CameraPresetId): void {
    const p = CAMERA_PRESETS.find((x) => x.id === presetId);
    if (!p) return;
    this.activePresetId = p.id;
    this.syncPresetButtons();
    this.studio.flyTo(p.pos, p.tgt);
  }

  private syncPresetButtons(): void {
    this.root.querySelectorAll<HTMLButtonElement>('[data-preset]').forEach((b) => {
      b.classList.toggle('active', b.dataset.preset === this.activePresetId);
    });
  }

  private stepPart(delta: number): void {
    const curIdx = this.selectedId ? PART_IDS.indexOf(this.selectedId) : 0;
    const nextIdx = (curIdx + delta + PART_IDS.length) % PART_IDS.length;
    this.selectPart(PART_IDS[nextIdx], true);
  }

  private selectPart(id: PartId, fly: boolean, openDetail = true): void {
    this.selectedId = id;
    this.conveyor.setSelectedPart(id);
    this.studio.setSelectedPart(id);
    this.renderPartsList();
    this.renderInspector(PARTS_SPEC[id]);
    this.setDetailOpen(openDetail);

    const activeEl = this.partListEl.querySelector(`[data-partid="${id}"]`);
    activeEl?.scrollIntoView({ block: 'nearest' });

    if (fly) {
      const p = PARTS_SPEC[id];
      this.activePresetId = null;
      this.syncPresetButtons();
      this.studio.flyTo(p.cameraPose.pos, p.cameraPose.target);
    }
  }

  private renderPartsList(): void {
    const allCats: PartCategory[] = ['belt_pulleys', 'idlers', 'frame_chute', 'drive_rails'];
    const categories = this.catFilter === 'all' ? allCats : [this.catFilter];
    const html: string[] = [];

    for (const cat of categories) {
      const items = CONVEYOR_PARTS.filter(
        (p) =>
          p.category === cat &&
          (!this.searchTerm ||
            p.name.toLowerCase().includes(this.searchTerm) ||
            p.material.toLowerCase().includes(this.searchTerm) ||
            p.props.toLowerCase().includes(this.searchTerm) ||
            p.summary.toLowerCase().includes(this.searchTerm))
      );
      if (items.length === 0) continue;
      html.push(`<div class="cat-header">${CATEGORY_LABELS[cat]}</div>`);
      for (const p of items) {
        const active = p.id === this.selectedId ? 'active' : '';
        html.push(`
          <button type="button" class="part-item ${active}" data-partid="${p.id}">
            <span class="num">${String(p.pin).padStart(2, '0')}</span>
            <span class="label">${p.name}</span>
            <span class="chev">&#8250;</span>
          </button>
        `);
      }
    }

    this.partListEl.innerHTML = html.join('');
    this.partListEl.querySelectorAll<HTMLButtonElement>('[data-partid]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.selectPart(btn.dataset.partid as PartId, true, true);
      });
    });
    this.updateDirActiveBar();
  }

  private renderInspector(part: PartSpec | null): void {
    if (!part) {
      this.inspectorEl.innerHTML = `
        <div class="insp-empty">
          Click any numbered pin or 3D conveyor component to inspect engineering specifications, live thermal state, and maintenance protocols.
        </div>
      `;
      return;
    }

    const isIsolated = this.isolatedId === part.id;
    const st = this.conveyor.partState[part.id];
    const partIdx = CONVEYOR_PARTS.findIndex((p) => p.id === part.id);

    this.inspectorEl.innerHTML = `
      <div class="insp-nav">
        <button type="button" id="btn-back-parts" class="insp-back-btn">&#8249; All Parts</button>
        <div class="insp-step-group">
          <button type="button" id="btn-prev-part" class="insp-nav-arrow" title="Previous">&#8249;</button>
          <span class="insp-pos-label">${partIdx + 1} / ${CONVEYOR_PARTS.length}</span>
          <button type="button" id="btn-next-part" class="insp-nav-arrow" title="Next">&#8250;</button>
        </div>
      </div>

      <div class="insp-top">
        <div class="insp-hero-card">
          <div class="insp-header">
            <div class="insp-callout">${part.pin}</div>
            <div class="insp-titles">
              <span class="insp-cat">${CATEGORY_LABELS[part.category]}</span>
              <h2>${part.name}</h2>
              <div class="manual-ref">${part.manualRef}</div>
            </div>
          </div>

          <div class="insp-actions">
            <button type="button" id="btn-focus-part" class="small-btn primary">Focus View</button>
            <button type="button" id="btn-isolate-part" class="small-btn ${isIsolated ? 'active' : ''}">
              ${isIsolated ? 'Show All' : 'Isolate'}
            </button>
          </div>
          <button type="button" id="btn-start-sop" class="sop-launch-btn ${this.conveyor.sop.active && this.conveyor.sop.partId === part.id ? 'active' : ''}">
            <span class="sop-launch-dot"></span>
            <span>${this.conveyor.sop.active && this.conveyor.sop.partId === part.id ? 'Replacement SOP Active' : '3D Part Replacement SOP'}</span>
            <span class="sop-trial-tag">2 CREW · ${getSopSteps(part.id).length} STEPS</span>
          </button>
        </div>

        <div class="sub-tabs">
          <button type="button" class="sub-tab ${this.subTab === 'specs' ? 'active' : ''}" data-rtab="specs">Specifications</button>
          <button type="button" class="sub-tab ${this.subTab === 'service' ? 'active' : ''}" data-rtab="service">Maintenance &amp; Safety</button>
        </div>
      </div>

      <div class="insp-body">
        ${
          this.subTab === 'specs'
            ? `
              <div class="insp-section-label">Overview</div>
              <div class="insp-summary-card">
                <p class="insp-summary">${part.summary}</p>
              </div>
              <div class="grid-2">
                <div class="metric-card">
                  <div class="metric-label">Live Temp</div>
                  <div id="pi-temp" class="metric-val">${st.temp.toFixed(1)} °C</div>
                  <div class="metric-sub">Limit ${part.maxTemp} °C</div>
                </div>
                <div class="metric-card">
                  <div class="metric-label">Est. Life Left</div>
                  <div id="pi-life" class="metric-val" style="color:var(--ok)">${st.lifeH.toLocaleString()} h</div>
                  <div id="pi-wear-line" class="metric-sub">Wear ${st.wear.toFixed(1)}% · Corr ${st.corrosion.toFixed(1)}%</div>
                </div>
              </div>
              <div class="insp-section-label">Technical Specifications</div>
              <dl class="specs-table">
                ${part.specs.map((s) => `<dt>${s.label}</dt><dd>${s.value}</dd>`).join('')}
              </dl>
            `
            : `
              <div class="insp-section-label">Maintenance Checklist</div>
              <div class="maint-card">
                <ul class="maint-list">
                  ${part.maintenance.map((m) => `<li>${m}</li>`).join('')}
                </ul>
              </div>
              <div class="safety-box">
                <strong>Safety Protocol</strong>
                <p>${part.safetyNote}</p>
              </div>
              <div class="insp-section-label" style="margin-top:8px">3D Technician Replacement SOP (${getSopSteps(part.id).length} Steps)</div>
              <div class="maint-card sop-preview-card">
                <div class="sop-preview-btns">
                  <button type="button" id="btn-sop-auto" class="small-btn primary">Watch Auto Demo</button>
                  <button type="button" id="btn-sop-guided" class="small-btn">Interactive Mode</button>
                </div>
                <ol class="sop-mini-steps">
                  ${getSopSteps(part.id).map((stItem) => `<li><strong>${stItem.shortLabel}:</strong> ${stItem.title}</li>`).join('')}
                </ol>
              </div>
            `
        }
      </div>
    `;

    this.inspectorEl.querySelector('#btn-back-parts')?.addEventListener('click', () => {
      this.setDetailOpen(false);
    });
    this.inspectorEl.querySelector('#btn-prev-part')?.addEventListener('click', () => this.stepPart(-1));
    this.inspectorEl.querySelector('#btn-next-part')?.addEventListener('click', () => this.stepPart(1));

    this.inspectorEl.querySelectorAll<HTMLButtonElement>('[data-rtab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.subTab = btn.dataset.rtab as RightSubTab;
        this.renderInspector(part);
      });
    });

    this.inspectorEl.querySelector('#btn-focus-part')?.addEventListener('click', () => {
      this.activePresetId = null;
      this.syncPresetButtons();
      this.studio.flyTo(part.cameraPose.pos, part.cameraPose.target);
    });

    this.inspectorEl.querySelector('#btn-isolate-part')?.addEventListener('click', () => {
      this.isolatedId = this.isolatedId === part.id ? null : part.id;
      this.conveyor.setIsolatedPart(this.isolatedId);
      this.renderInspector(part);
    });

    this.inspectorEl.querySelector('#btn-start-sop')?.addEventListener('click', () => {
      if (this.conveyor.sop.active && this.conveyor.sop.partId === part.id) {
        this.conveyor.stopReplacementSOP();
        this.setWorkbenchCollapsed(false);
      } else {
        this.conveyor.startPartReplacementSOP(part.id, 'auto');
        this.setWorkbenchCollapsed(true);
      }
      this.renderInspector(part);
    });

    this.inspectorEl.querySelector('#btn-sop-auto')?.addEventListener('click', () => {
      this.conveyor.startPartReplacementSOP(part.id, 'auto');
      this.setWorkbenchCollapsed(true);
      this.renderInspector(part);
    });

    this.inspectorEl.querySelector('#btn-sop-guided')?.addEventListener('click', () => {
      this.conveyor.startPartReplacementSOP(part.id, 'interactive');
      this.setWorkbenchCollapsed(true);
      this.renderInspector(part);
    });
  }

  private renderSopDock(snap: SopUiSnapshot): void {
    if (!snap.active) {
      if (this.sopFullscreenActive) {
        this.sopFullscreenActive = false;
        document.body.classList.remove('sop-fullscreen');
        this.setWorkbenchCollapsed(false);
        this.studio.setPinsVisible(this.pinsVisible);
        window.setTimeout(() => this.studio.handleResize(), 260);
      }
      this.ctrlBarEl.classList.remove('hidden');
      this.sopDockEl.classList.add('hidden');
      this.sopStoryEl.classList.add('hidden');
      this.lastSopDomKey = '';
      if (this.selectedId) {
        const b = this.inspectorEl.querySelector('#btn-start-sop');
        b?.classList.remove('active');
      }
      return;
    }

    if (!this.sopFullscreenActive) {
      this.sopFullscreenActive = true;
      this.tooltipEl.style.display = 'none';
      document.body.classList.add('sop-fullscreen');
      this.setWorkbenchCollapsed(true);
      this.studio.setPinsVisible(false);
      window.setTimeout(() => this.studio.handleResize(), 260);
    }

    this.ctrlBarEl.classList.add('hidden');
    this.sopDockEl.classList.remove('hidden');
    this.sopStoryEl.classList.remove('hidden');

    const domKey = `${snap.partId}|${snap.started}|${snap.stepIndex}|${snap.playing}|${snap.mode}|${snap.speedMult}|${snap.awaitingUserAction}|${snap.completed}|${this.sopAutoCam}|${this.wbCollapsed}`;
    if (domKey !== this.lastSopDomKey) {
      this.lastSopDomKey = domKey;
      const stepsList = getSopSteps(snap.partId);
      const partHeading = PART_SOP_META[snap.partId].headline;
      const st = snap.step;
      const primaryLabel = !snap.started
        ? '▶ Start SOP'
        : snap.completed
          ? 'Replay SOP'
          : snap.mode === 'interactive' && snap.awaitingUserAction
            ? st.actionLabel
            : snap.playing
              ? 'Pause'
              : 'Play Step';

      this.sopStoryEl.innerHTML = !snap.started
        ? `
          <div class="sop-story-head">
            <span class="sop-story-badge">STAGED · 2-PERSON CREW</span>
            <span class="sop-story-step">READY</span>
          </div>
          <h3 class="sop-story-title">${partHeading}</h3>
          <p class="sop-story-desc">
            Lead Millwright (White Hat) and Partner Rigger (Yellow Hat) are staged beneath the Overhead A-Frame Gantry Crane. Click Start to begin character movement.
          </p>
          <button type="button" id="sop-story-start-btn" class="sop-primary-btn pulse" style="width:100%;padding:9px 14px">
            ▶ Start Replacement Crew
          </button>
        `
        : `
          <div class="sop-story-head">
            <span class="sop-story-badge">${st.phaseTag}</span>
            <span class="sop-story-step">STEP ${String(snap.stepIndex + 1).padStart(2, '0')} / ${String(snap.totalSteps).padStart(2, '0')}</span>
          </div>
          <h3 class="sop-story-title">${st.title}</h3>
          <p class="sop-story-desc">${st.description}</p>
          <div class="sop-story-grid">
            <div class="sop-story-cell">
              <span class="sop-story-k">Tools</span>
              <strong class="sop-story-v">${st.tools.join(', ')}</strong>
            </div>
            <div class="sop-story-cell">
              <span class="sop-story-k">Spec</span>
              <strong class="sop-story-v mono">${st.torqueSpec}</strong>
            </div>
          </div>
          <div class="sop-story-safety">
            <span class="sop-safety-label">SAFETY</span>
            <p>${st.safetyCheck}</p>
          </div>
        `;

      this.sopStoryEl.querySelector('#sop-story-start-btn')?.addEventListener('click', () => {
        this.conveyor.sop.beginWork();
      });

      this.sopDockEl.innerHTML = `
        <div class="sop-pills-row">
          ${stepsList.map((item, idx) => {
            const cls =
              !snap.started
                ? ''
                : idx === snap.stepIndex && snap.completed
                  ? 'done'
                  : idx < snap.stepIndex
                    ? 'done'
                    : idx === snap.stepIndex
                      ? 'active'
                      : '';
            return `<button type="button" class="sop-step-pill ${cls}" data-sop-idx="${idx}"><span>${idx + 1}</span>${item.shortLabel}</button>`;
          }).join('')}
        </div>

        <div class="sop-bar-row">
          <div class="sop-meta-right">
            <div class="sop-mode-seg">
              <button type="button" data-sop-mode="auto" class="${snap.mode === 'auto' ? 'active' : ''}">Auto</button>
              <button type="button" data-sop-mode="interactive" class="${snap.mode === 'interactive' ? 'active' : ''}">Interactive</button>
            </div>
            <button type="button" id="sop-btn-speed" class="sop-chip">${snap.speedMult}×</button>
            <button type="button" id="sop-btn-cam" class="sop-chip ${this.sopAutoCam ? 'active' : ''}" title="Auto-Frame Active Station">Auto-Cam</button>
            <button type="button" id="sop-btn-panel" class="sop-chip ${!this.wbCollapsed ? 'active' : ''}" title="Toggle Inspector Panel">Panel</button>
          </div>

          <div class="sop-controls-col">
            <button type="button" id="sop-btn-prev" class="sop-nav-btn" ${!snap.started || snap.stepIndex === 0 ? 'disabled' : ''}>‹ Prev</button>
            <button type="button" id="sop-btn-primary" class="sop-primary-btn ${!snap.started || (snap.awaitingUserAction && snap.mode === 'interactive') ? 'pulse' : ''}">${primaryLabel}</button>
            <button type="button" id="sop-btn-next" class="sop-nav-btn" ${snap.started && snap.stepIndex === snap.totalSteps - 1 ? 'disabled' : ''}>Next ›</button>
            <button type="button" id="sop-btn-exit" class="sop-exit-btn" title="Exit Maintenance SOP">✕ Exit</button>
          </div>
        </div>

        <div class="sop-progress-track">
          <div id="sop-progress-fill" class="sop-progress-fill" style="transform:scaleX(${snap.stepProgress.toFixed(4)})"></div>
        </div>
      `;

      this.sopDockEl.querySelectorAll<HTMLButtonElement>('[data-sop-mode]').forEach((b) => {
        b.addEventListener('click', () => {
          this.conveyor.sop.setMode(b.dataset.sopMode as 'auto' | 'interactive');
        });
      });

      this.sopDockEl.querySelectorAll<HTMLButtonElement>('[data-sop-idx]').forEach((b) => {
        b.addEventListener('click', () => {
          this.conveyor.sop.goToStep(Number(b.dataset.sopIdx));
        });
      });

      this.sopDockEl.querySelector('#sop-btn-speed')?.addEventListener('click', () => {
        this.conveyor.sop.setSpeed(snap.speedMult === 1 ? 2 : 1);
      });

      this.sopDockEl.querySelector('#sop-btn-cam')?.addEventListener('click', () => {
        this.sopAutoCam = !this.sopAutoCam;
        if (this.sopAutoCam) {
          const cx = this.conveyor.getShuttleOffsetX();
          const pose = snap.step.cameraPose;
          this.studio.flyTo([pose.pos[0] + cx, pose.pos[1], pose.pos[2]], [pose.target[0] + cx, pose.target[1], pose.target[2]]);
        }
        this.renderSopDock(this.conveyor.sop.getUiSnapshot());
      });

      this.sopDockEl.querySelector('#sop-btn-panel')?.addEventListener('click', () => {
        this.setWorkbenchCollapsed(!this.wbCollapsed);
        this.renderSopDock(this.conveyor.sop.getUiSnapshot());
      });

      this.sopDockEl.querySelector('#sop-btn-exit')?.addEventListener('click', () => {
        this.conveyor.stopReplacementSOP();
        if (this.selectedId) this.renderInspector(PARTS_SPEC[this.selectedId]);
      });

      this.sopDockEl.querySelector('#sop-btn-prev')?.addEventListener('click', () => {
        this.conveyor.sop.goToStep(snap.stepIndex - 1);
      });

      this.sopDockEl.querySelector('#sop-btn-next')?.addEventListener('click', () => {
        this.conveyor.sop.goToStep(snap.stepIndex + 1);
      });

      this.sopDockEl.querySelector('#sop-btn-primary')?.addEventListener('click', () => {
        if (snap.mode === 'interactive' && snap.awaitingUserAction) {
          this.conveyor.sop.triggerInteractiveStep();
        } else {
          this.conveyor.sop.togglePlay();
        }
      });
    } else {
      const fill = this.sopDockEl.querySelector<HTMLElement>('#sop-progress-fill');
      if (fill) fill.style.transform = `scaleX(${snap.stepProgress.toFixed(4)})`;
    }
  }

  private refreshPartLiveStats(): void {
    if (!this.selectedId || this.subTab !== 'specs') return;
    const st = this.conveyor.partState[this.selectedId];
    const tEl = document.getElementById('pi-temp');
    const lEl = document.getElementById('pi-life');
    const wEl = document.getElementById('pi-wear-line');
    if (tEl) tEl.textContent = `${st.temp.toFixed(1)} °C`;
    if (lEl) lEl.textContent = `${st.lifeH.toLocaleString()} h`;
    if (wEl) wEl.textContent = `Wear ${st.wear.toFixed(1)}% · Corr ${st.corrosion.toFixed(1)}%`;
  }

  private selectBreakdown(id: FaultId): void {
    this.conveyor.setBreakdown(id);
    if (id === 'wheel' || id === 'rail') {
      this.syncShuttleButtons();
    }
    if (id !== 'healthy') {
      const pose = this.conveyor.getFaultCameraPose();
      this.studio.flyTo(pose.pos, pose.tgt);
    }
    this.renderFaultGrid();
    this.renderContextualControls();
    this.updateDiagnosisCard();
  }

  private renderFaultGrid(): void {
    const faultGrid = document.getElementById('fault-grid');
    if (!faultGrid) return;
    faultGrid.innerHTML = '';
    FAULT_META.forEach((fm) => {
      const isAct = this.conveyor.faults.active === fm.id;
      const isHealthy = fm.id === 'healthy';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'fault-btn' + (isAct ? (isHealthy ? ' active-healthy' : ' active-fault') : '');
      btn.innerHTML = `
        <div class="fault-left">
          <span class="fault-dot"></span>
          <div>
            <div class="fault-title">${fm.label}</div>
            <div class="fault-sub">${fm.sub}</div>
          </div>
        </div>
        ${isAct ? `<span class="fault-tag">ACTIVE</span>` : ''}
      `;
      btn.addEventListener('click', () => this.selectBreakdown(fm.id));
      faultGrid.appendChild(btn);
    });
  }

  private renderContextualControls(): void {
    const box = document.getElementById('fault-controls-box');
    if (!box) return;
    const faults = this.conveyor.faults;
    const f = faults.active;
    const flyFault = () => {
      const pose = this.conveyor.getFaultCameraPose();
      this.studio.flyTo(pose.pos, pose.tgt);
    };

    if (f === 'healthy') {
      box.innerHTML = `<div style="font-size:11px;color:var(--ok);line-height:1.45">All 27 carrying idlers, crowned lagged head pulley, aligned tail pulley, 3 Ø110 return rollers, 4 guide rollers, Ø240 wheels, and 1480 mm rails are nominal.</div>`;
    } else if (f === 'jam') {
      box.innerHTML = `
        <div class="wb-box-title" style="color:#ea580c">Worn &amp; Jammed Carry Roller</div>
        <div class="grid-2">
          <select id="ctrl-jam-st" class="wb-select">
            ${Array.from({ length: 9 }, (_, i) => `<option value="${i}" ${faults.jam.st === i ? 'selected' : ''}>Station #${i + 1}</option>`).join('')}
          </select>
          <select id="ctrl-jam-rol" class="wb-select">
            <option value="0" ${faults.jam.rol === 0 ? 'selected' : ''}>Center Roll</option>
            <option value="1" ${faults.jam.rol === 1 ? 'selected' : ''}>Left Wing (-Z)</option>
            <option value="2" ${faults.jam.rol === 2 ? 'selected' : ''}>Right Wing (+Z)</option>
          </select>
        </div>
        <div class="wb-slider-block">
          <div class="wb-slider-head"><span>Flat-Chord Wear Severity</span><strong id="ctrl-jam-v" class="mono">${faults.jam.sev}%</strong></div>
          <input id="ctrl-jam-sl" type="range" min="10" max="100" step="5" value="${faults.jam.sev}" />
        </div>`;
      (document.getElementById('ctrl-jam-st') as HTMLSelectElement).onchange = (e) => {
        faults.jam.st = parseInt((e.target as HTMLSelectElement).value, 10);
        flyFault();
      };
      (document.getElementById('ctrl-jam-rol') as HTMLSelectElement).onchange = (e) => {
        faults.jam.rol = parseInt((e.target as HTMLSelectElement).value, 10);
        flyFault();
      };
      (document.getElementById('ctrl-jam-sl') as HTMLInputElement).oninput = (e) => {
        faults.jam.sev = parseInt((e.target as HTMLInputElement).value, 10);
        document.getElementById('ctrl-jam-v')!.textContent = `${faults.jam.sev}%`;
      };
    } else if (f === 'hard_batch') {
      box.innerHTML = `
        <div class="wb-box-title" style="color:var(--warn)">Hardened Batch on Bottom Steel</div>
        <select id="ctrl-hb-loc" class="wb-select">
          <option value="front" ${faults.hard_batch.bogie === 'front' ? 'selected' : ''}>Front Axle Crossbeam (X = -2.0 m)</option>
          <option value="rear" ${faults.hard_batch.bogie === 'rear' ? 'selected' : ''}>Rear Axle Crossbeam (X = +2.0 m)</option>
        </select>
        <div class="wb-slider-block">
          <div class="wb-slider-head"><span>Lateral Position (Z)</span><strong id="ctrl-hb-zv" class="mono">${faults.hard_batch.zMM} mm</strong></div>
          <input id="ctrl-hb-z" type="range" min="-280" max="280" step="10" value="${faults.hard_batch.zMM}" />
        </div>
        <div class="wb-slider-block">
          <div class="wb-slider-head"><span>Buildup Severity (≥50% Contact)</span><strong id="ctrl-hb-sv" class="mono">${faults.hard_batch.sev}%</strong></div>
          <input id="ctrl-hb-s" type="range" min="10" max="100" step="5" value="${faults.hard_batch.sev}" />
        </div>`;
      (document.getElementById('ctrl-hb-loc') as HTMLSelectElement).onchange = (e) => {
        faults.hard_batch.bogie = (e.target as HTMLSelectElement).value as 'front' | 'rear';
        flyFault();
      };
      (document.getElementById('ctrl-hb-z') as HTMLInputElement).oninput = (e) => {
        faults.hard_batch.zMM = parseInt((e.target as HTMLInputElement).value, 10);
        document.getElementById('ctrl-hb-zv')!.textContent = `${faults.hard_batch.zMM} mm`;
      };
      (document.getElementById('ctrl-hb-s') as HTMLInputElement).oninput = (e) => {
        faults.hard_batch.sev = parseInt((e.target as HTMLInputElement).value, 10);
        document.getElementById('ctrl-hb-sv')!.textContent = `${faults.hard_batch.sev}%`;
      };
    } else if (f === 'tail_skew') {
      box.innerHTML = `
        <div class="wb-box-head">
          <span class="wb-box-title">Tail Take-Up Adjuster Screws</span>
          <button type="button" id="ctrl-ts-q" class="plc-reset-btn" style="background:#0891b2">Flip Skew</button>
        </div>
        <div class="wb-slider-block">
          <div class="wb-slider-head"><span>Left Adjuster (-Z)</span><strong id="ctrl-ts-lv" class="mono">${faults.tail_skew.dxL} mm</strong></div>
          <input id="ctrl-ts-l" type="range" min="-40" max="40" step="2" value="${faults.tail_skew.dxL}" />
        </div>
        <div class="wb-slider-block">
          <div class="wb-slider-head"><span>Right Adjuster (+Z)</span><strong id="ctrl-ts-rv" class="mono">${faults.tail_skew.dxR} mm</strong></div>
          <input id="ctrl-ts-r" type="range" min="-40" max="40" step="2" value="${faults.tail_skew.dxR}" />
        </div>`;
      (document.getElementById('ctrl-ts-l') as HTMLInputElement).oninput = (e) => {
        faults.tail_skew.dxL = parseInt((e.target as HTMLInputElement).value, 10);
        document.getElementById('ctrl-ts-lv')!.textContent = `${faults.tail_skew.dxL} mm`;
      };
      (document.getElementById('ctrl-ts-r') as HTMLInputElement).oninput = (e) => {
        faults.tail_skew.dxR = parseInt((e.target as HTMLInputElement).value, 10);
        document.getElementById('ctrl-ts-rv')!.textContent = `${faults.tail_skew.dxR} mm`;
      };
      (document.getElementById('ctrl-ts-q') as HTMLButtonElement).onclick = () => {
        const tmp = faults.tail_skew.dxL;
        faults.tail_skew.dxL = faults.tail_skew.dxR;
        faults.tail_skew.dxR = tmp;
        this.renderContextualControls();
      };
    } else if (f === 'head_wear') {
      box.innerHTML = `
        <div class="wb-box-title" style="color:var(--warn)">Worn Head Pulley (Crowned)</div>
        <select id="ctrl-hw-p" class="wb-select">
          <option value="concave" ${faults.head_wear.profile === 'concave' ? 'selected' : ''}>Bald &amp; Concave Center Groove</option>
          <option value="asym" ${faults.head_wear.profile === 'asym' ? 'selected' : ''}>Asymmetric Crown Wear (Taper)</option>
        </select>
        <div class="wb-slider-block">
          <div class="wb-slider-head"><span>Crown &amp; Lagging Wear</span><strong id="ctrl-hw-v" class="mono">${faults.head_wear.sev}%</strong></div>
          <input id="ctrl-hw-sl" type="range" min="10" max="100" step="5" value="${faults.head_wear.sev}" />
        </div>`;
      (document.getElementById('ctrl-hw-p') as HTMLSelectElement).onchange = (e) => {
        faults.head_wear.profile = (e.target as HTMLSelectElement).value as 'concave' | 'asym';
        this.conveyor.updateHeadPulleyProfile(faults.head_wear.sev, faults.head_wear.profile);
        this.conveyor.updateHeadLaggingTexture(faults.head_wear.sev, faults.head_wear.profile);
      };
      (document.getElementById('ctrl-hw-sl') as HTMLInputElement).oninput = (e) => {
        faults.head_wear.sev = parseInt((e.target as HTMLInputElement).value, 10);
        document.getElementById('ctrl-hw-v')!.textContent = `${faults.head_wear.sev}%`;
        this.conveyor.updateHeadPulleyProfile(faults.head_wear.sev, faults.head_wear.profile);
        this.conveyor.updateHeadLaggingTexture(faults.head_wear.sev, faults.head_wear.profile);
      };
    } else if (f === 'mis') {
      box.innerHTML = `
        <div class="wb-box-title" style="color:var(--accent)">General Belt Misalignment</div>
        <div class="grid-2">
          <button type="button" id="ctrl-mis-l" class="tac-btn ${faults.mis.dir < 0 ? 'active' : ''}">Drift Left (-Z)</button>
          <button type="button" id="ctrl-mis-r" class="tac-btn ${faults.mis.dir > 0 ? 'active' : ''}">Drift Right (+Z)</button>
        </div>
        <div class="wb-slider-block">
          <div class="wb-slider-head"><span>Offset Severity</span><strong id="ctrl-mis-v" class="mono">${faults.mis.sev}%</strong></div>
          <input id="ctrl-mis-sl" type="range" min="10" max="100" step="5" value="${faults.mis.sev}" />
        </div>`;
      (document.getElementById('ctrl-mis-l') as HTMLButtonElement).onclick = () => {
        faults.mis.dir = -1;
        this.renderContextualControls();
      };
      (document.getElementById('ctrl-mis-r') as HTMLButtonElement).onclick = () => {
        faults.mis.dir = 1;
        this.renderContextualControls();
      };
      (document.getElementById('ctrl-mis-sl') as HTMLInputElement).oninput = (e) => {
        faults.mis.sev = parseInt((e.target as HTMLInputElement).value, 10);
        document.getElementById('ctrl-mis-v')!.textContent = `${faults.mis.sev}%`;
      };
    } else if (f === 'wheel') {
      box.innerHTML = `
        <div class="wb-box-title" style="color:var(--warn)">Worn Rail Wheel (Ø240)</div>
        <select id="ctrl-wh-idx" class="wb-select">
          <option value="0" ${faults.wheel.idx === 0 ? 'selected' : ''}>Front-Left Wheel</option>
          <option value="1" ${faults.wheel.idx === 1 ? 'selected' : ''}>Front-Right Wheel</option>
          <option value="2" ${faults.wheel.idx === 2 ? 'selected' : ''}>Rear-Left Wheel</option>
          <option value="3" ${faults.wheel.idx === 3 ? 'selected' : ''}>Rear-Right Wheel</option>
        </select>
        <div class="wb-slider-block">
          <div class="wb-slider-head"><span>Flat-Spot Severity</span><strong id="ctrl-wh-v" class="mono">${faults.wheel.sev}%</strong></div>
          <input id="ctrl-wh-sl" type="range" min="10" max="100" step="5" value="${faults.wheel.sev}" />
        </div>`;
      (document.getElementById('ctrl-wh-idx') as HTMLSelectElement).onchange = (e) => {
        faults.wheel.idx = parseInt((e.target as HTMLSelectElement).value, 10);
        flyFault();
      };
      (document.getElementById('ctrl-wh-sl') as HTMLInputElement).oninput = (e) => {
        faults.wheel.sev = parseInt((e.target as HTMLInputElement).value, 10);
        document.getElementById('ctrl-wh-v')!.textContent = `${faults.wheel.sev}%`;
      };
    } else if (f === 'rail') {
      box.innerHTML = `
        <div class="wb-box-title" style="color:var(--warn)">Worn Vignoles Rail</div>
        <select id="ctrl-rl-side" class="wb-select">
          <option value="both" ${faults.rail.side === 'both' ? 'selected' : ''}>Both Rails (1480 mm)</option>
          <option value="left" ${faults.rail.side === 'left' ? 'selected' : ''}>Left Rail (-Z)</option>
          <option value="right" ${faults.rail.side === 'right' ? 'selected' : ''}>Right Rail (+Z)</option>
        </select>
        <div class="wb-slider-block">
          <div class="wb-slider-head"><span>Corrugation Severity</span><strong id="ctrl-rl-v" class="mono">${faults.rail.sev}%</strong></div>
          <input id="ctrl-rl-sl" type="range" min="10" max="100" step="5" value="${faults.rail.sev}" />
        </div>`;
      (document.getElementById('ctrl-rl-side') as HTMLSelectElement).onchange = (e) => {
        faults.rail.side = (e.target as HTMLSelectElement).value as 'both' | 'left' | 'right';
      };
      (document.getElementById('ctrl-rl-sl') as HTMLInputElement).oninput = (e) => {
        faults.rail.sev = parseInt((e.target as HTMLInputElement).value, 10);
        document.getElementById('ctrl-rl-v')!.textContent = `${faults.rail.sev}%`;
      };
    } else if (f === 'ret') {
      box.innerHTML = `
        <div class="wb-box-title" style="color:#7c3aed">Removed Return Roller(s)</div>
        <select id="ctrl-ret-p" class="wb-select">
          <option value="head" ${faults.ret.preset === 'head' ? 'selected' : ''}>#1 Tensioner Return Roller (X=-2.20 m)</option>
          <option value="mid" ${faults.ret.preset === 'mid' ? 'selected' : ''}>#2 Center Return Roller (X=-0.10 m)</option>
          <option value="tail" ${faults.ret.preset === 'tail' ? 'selected' : ''}>#3 Tail Return Roller (X=+2.00 m)</option>
          <option value="all" ${faults.ret.preset === 'all' ? 'selected' : ''}>All 3 Return Rollers Removed</option>
        </select>`;
      (document.getElementById('ctrl-ret-p') as HTMLSelectElement).onchange = (e) => {
        const v = (e.target as HTMLSelectElement).value as 'head' | 'mid' | 'tail' | 'all';
        faults.ret.preset = v;
        if (v === 'head') {
          faults.ret.miss = [true, false, false];
          faults.ret.spanM = 2.9;
        } else if (v === 'mid') {
          faults.ret.miss = [false, true, false];
          faults.ret.spanM = 4.2;
        } else if (v === 'tail') {
          faults.ret.miss = [false, false, true];
          faults.ret.spanM = 3.1;
        } else {
          faults.ret.miss = [true, true, true];
          faults.ret.spanM = 6.0;
        }
      };
    } else if (f === 'guide') {
      box.innerHTML = `<div style="font-size:11px;color:var(--ink-2);line-height:1.45">All 4 small Ø38×130 vertical guide rollers removed. Belt undergoes unrestrained lateral snaking oscillation.</div>`;
    }
  }

  private updateDiagnosisCard(): void {
    const faults = this.conveyor.faults;
    const f = faults.active;
    const badge = document.getElementById('diag-badge');
    const metrics = document.getElementById('diag-metrics');
    if (!badge || !metrics) return;

    const badgeText = f === 'healthy' ? 'NOMINAL' : faults.plcTripped ? 'PLC TRIP' : 'FAULT ACTIVE';
    if (badgeText !== this.lastDiagBadge) {
      this.lastDiagBadge = badgeText;
      badge.textContent = badgeText;
      badge.className = f === 'healthy' ? 'diag-badge' : 'diag-badge fault';
    }

    let html = '';
    if (f === 'healthy') {
      html = `
        <div class="diag-row"><span style="color:var(--ink-muted)">ISO 20816 Vib</span><span style="color:var(--ok)">${faults.vibRMS.toFixed(1)} mm/s (Zone A)</span></div>
        <div class="diag-row"><span style="color:var(--ink-muted)">Belt Tracking</span><span style="color:var(--ok)">0.0 mm Centered</span></div>`;
    } else if (f === 'jam') {
      html = `
        <div class="diag-row"><span style="color:var(--ink-muted)">Roller Temp</span><strong>${faults.jam.temp.toFixed(1)} °C</strong></div>
        <div class="diag-row"><span style="color:var(--ink-muted)">Flat-Chord Wear</span><strong>${faults.jam.flatMM.toFixed(1)} mm</strong></div>
        <div class="diag-row"><span style="color:var(--ink-muted)">Sliding Drag</span><span style="color:var(--accent)">+${faults.jam.dragN.toFixed(0)} N (${faults.jam.heatW.toFixed(0)} W)</span></div>`;
    } else if (f === 'hard_batch') {
      const hb = faults.hard_batch;
      html = `
        <div class="diag-row"><span style="color:var(--ink-muted)">Belt Contact</span><strong style="color:${hb.contacting ? 'var(--accent)' : 'var(--ok)'}">${hb.contacting ? `SCRAPING (+${hb.penMM.toFixed(1)} mm)` : 'CLEAR'}</strong></div>
        <div class="diag-row"><span style="color:var(--ink-muted)">Belt Gouge Depth</span><strong style="color:var(--accent)">${hb.gougeMM.toFixed(2)} mm</strong></div>
        <div class="diag-row"><span style="color:var(--ink-muted)">Scraping Drag</span><span>+${hb.dragN.toFixed(0)} N (${hb.heatW.toFixed(0)} W)</span></div>`;
    } else if (f === 'tail_skew') {
      html = `
        <div class="diag-row"><span style="color:var(--ink-muted)">Pulley Yaw</span><strong>${faults.tail_skew.yawDeg.toFixed(2)}°</strong></div>
        <div class="diag-row"><span style="color:var(--ink-muted)">TRC Switch</span><span>${faults.mis.trcDeg.toFixed(1)}°</span></div>
        <div style="font-size:10px;color:var(--ok);padding-top:4px;border-top:1px solid var(--wb-border)">Fix: ${faults.tail_skew.guideTxt}</div>`;
    } else if (f === 'head_wear') {
      html = `
        <div class="diag-row"><span style="color:var(--ink-muted)">Lagging μ</span><strong>${faults.head_wear.mu.toFixed(2)} (Nom 0.38)</strong></div>
        <div class="diag-row"><span style="color:var(--ink-muted)">Capstan Slip</span><strong style="color:var(--accent)">${faults.head_wear.slipPct.toFixed(1)}% (${faults.head_wear.slipHeatW.toFixed(0)} W)</strong></div>
        <div class="diag-row"><span style="color:var(--ink-muted)">RC Sensor</span><strong style="color:${faults.head_wear.rcAlarm ? 'var(--accent)' : 'var(--ok)'}">${faults.head_wear.rcAlarm ? 'UNDERSPEED ALARM' : 'NORMAL'}</strong></div>`;
    } else if (f === 'mis') {
      html = `
        <div class="diag-row"><span style="color:var(--ink-muted)">Arc Shift</span><strong style="color:var(--accent)">${(faults.sShiftMid * 1000).toFixed(0)} mm</strong></div>
        <div class="diag-row"><span style="color:var(--ink-muted)">TRC Switch</span><span>${faults.mis.trcDeg.toFixed(1)}°</span></div>
        <div class="diag-row"><span style="color:var(--ink-muted)">Edge Rub Drag</span><span style="color:var(--accent)">+${faults.mis.edgeN.toFixed(0)} N</span></div>`;
    } else if (f === 'wheel') {
      html = `
        <div class="diag-row"><span style="color:var(--ink-muted)">Impact Freq</span><strong>${faults.wheel.freqHz.toFixed(2)} Hz</strong></div>
        <div class="diag-row"><span style="color:var(--ink-muted)">Vib RMS</span><span style="color:var(--accent)">${faults.vibRMS.toFixed(1)} mm/s</span></div>
        <div class="diag-row"><span style="color:var(--ink-muted)">Travel Motor</span><span>${faults.travelPwrKW.toFixed(2)} kW</span></div>`;
    } else if (f === 'rail') {
      html = `
        <div class="diag-row"><span style="color:var(--ink-muted)">Heave Amp</span><strong>${faults.rail.elevMM.toFixed(1)} mm</strong></div>
        <div class="diag-row"><span style="color:var(--ink-muted)">Vib RMS</span><span style="color:var(--accent)">${faults.vibRMS.toFixed(1)} mm/s</span></div>
        <div class="diag-row"><span style="color:var(--ink-muted)">Travel Motor</span><span>${faults.travelPwrKW.toFixed(2)} kW</span></div>`;
    } else if (f === 'ret') {
      html = `
        <div class="diag-row"><span style="color:var(--ink-muted)">Unsupported Span</span><strong>${faults.ret.spanM.toFixed(2)} m</strong></div>
        <div class="diag-row"><span style="color:var(--ink-muted)">Catenary Sag</span><span>${faults.ret.sagMM.toFixed(0)} mm</span></div>
        <div class="diag-row"><span style="color:var(--ink-muted)">Crossbeam Rub</span><strong style="color:${faults.ret.rubbing ? 'var(--accent)' : 'var(--ok)'}">${faults.ret.rubbing ? 'CONTACTING' : 'CLEAR'}</strong></div>`;
    } else if (f === 'guide') {
      html = `
        <div class="diag-row"><span style="color:var(--ink-muted)">Snaking Drift</span><strong>±${faults.guide.snakeMM.toFixed(0)} mm</strong></div>
        <div class="diag-row"><span style="color:var(--ink-muted)">TRC Switch</span><span>${faults.mis.trcDeg.toFixed(1)}°</span></div>`;
    }

    if (html !== this.lastDiagHtml) {
      this.lastDiagHtml = html;
      metrics.innerHTML = html;
    }
  }

  private updateTelemetry(s: TelemetrySnapshot): void {
    const set = (id: string, val: string) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };

    set('tel-flow', `${s.feedRate} t/h`);
    set('tel-spd', `${s.beltSpeedAbs.toFixed(2)} m/s`);
    this.speedReadoutEl.textContent = s.beltSpeedAbs.toFixed(2);
    const slipEl = document.getElementById('tel-slip');
    if (slipEl) {
      slipEl.textContent = `${s.slipPct.toFixed(1)}%`;
      slipEl.className = s.slipPct > 10 ? 'tel-v crit' : 'tel-v ok';
    }
    set('tel-te', `${s.teKN.toFixed(2)} kN`);
    set('tel-pwr', `${s.pwrKW.toFixed(2)} kW`);
    set('tel-vib', `${s.vibRMS.toFixed(1)} mm/s`);
    set('env-dew', `${s.dewPt.toFixed(1)}°C`);
    this.clockReadoutEl.textContent = s.simHours < 48 ? `${s.simHours.toFixed(1)} h` : `${(s.simHours / 24).toFixed(1)} d`;

    const fPill = document.getElementById('tel-fault-pill');
    if (fPill) {
      fPill.textContent = s.plcTripped ? 'PLC TRIPPED' : s.activeFaultLabel.toUpperCase();
      const isNominal = s.activeFault === 'healthy' && !s.plcTripped && s.activeFaultLabel === 'Healthy Operation';
      fPill.className = isNominal ? 'tel-pill' : 'tel-pill fault';
    }

    const banner = document.getElementById('alert-banner');
    const rstBtn = document.getElementById('btn-plc-reset');
    const txtEl = document.getElementById('alert-text');
    if (banner && rstBtn && txtEl) {
      if (s.alertMsg) {
        banner.classList.remove('hidden');
        rstBtn.classList.toggle('hidden', !s.plcTripped);
        txtEl.textContent = s.alertMsg;
      } else {
        banner.classList.add('hidden');
        rstBtn.classList.add('hidden');
      }
    }
  }
}
