import {
  CATEGORY_LABELS,
  MIXER_PARTS,
  QUIZ_QUESTIONS,
  type PartCategory,
  type PartId,
  type PartSpec,
  type QuizQuestion
} from '../data/partsData';
import type { TekaMixerAssembly, ViewMode } from '../mixer/TekaMixerAssembly';
import type { PaintTheme } from '../scene/materials';
import { CAMERA_PRESETS, type QualityPreset, type StudioScene } from '../scene/StudioScene';

type WorkbenchTab = 'parts' | 'display' | 'quiz';
type RightSubTab = 'specs' | 'service';
type CategoryFilter = 'all' | PartCategory;

export class AppController {
  private readonly root: HTMLElement;
  private readonly mixer: TekaMixerAssembly;
  private readonly studio: StudioScene;

  private wbTab: WorkbenchTab = 'parts';
  private subTab: RightSubTab = 'specs';
  private catFilter: CategoryFilter = 'all';
  private selectedId: PartId | null = 'tank_frame';
  private isolatedId: PartId | null = null;
  private activePresetId: string | null = 'overview';
  private searchTerm = '';
  private pinsVisible = true;
  private wbCollapsed = false;

  private quizDeck: QuizQuestion[] = [];
  private quizIdx = 0;
  private quizScore = 0;
  private quizAnswered = false;
  private quizFeedback: { correct: boolean; message: string } | null = null;

  private tooltipEl!: HTMLDivElement;
  private rpmReadoutEl!: HTMLElement;
  private interlockBannerEl!: HTMLElement;
  private partListEl!: HTMLElement;
  private inspectorEl!: HTMLElement;
  private quizPanelEl!: HTMLElement;
  private gateStatusEl!: HTMLElement;
  private runBtnEl!: HTMLButtonElement;

  constructor(root: HTMLElement, mixer: TekaMixerAssembly, studio: StudioScene) {
    this.root = root;
    this.mixer = mixer;
    this.studio = studio;

    document.body.classList.remove('wb-collapsed');
    this.renderShell();
    this.bindStudioCallbacks();
    this.bindKeyboardShortcuts();
    this.selectPart('tank_frame', false);
  }

  private renderShell(): void {
    const cats: Array<{ id: CategoryFilter; label: string }> = [
      { id: 'all', label: 'All' },
      { id: 'tank', label: 'Tank' },
      { id: 'hood', label: 'Hood' },
      { id: 'rotor', label: 'Rotor' },
      { id: 'drive', label: 'Drive' },
      { id: 'discharge', label: 'Gate' }
    ];

    this.root.innerHTML = `
      <div class="hud-shell">
        <header class="app-bar">
          <div class="ab-brand">
            <span class="teka-mark">UNIT // 01</span>
            <span class="brand-title">TEKA THZ 4500 A</span>
            <span class="ab-divider"></span>
            <span class="brand-sub">4,500 L · 3.0 m³ · 110 kW</span>
          </div>

          <div class="ab-center">
            <div class="seg-group" role="group" aria-label="Camera">
              ${CAMERA_PRESETS.map(
                (p) =>
                  `<button type="button" class="cam-btn ${p.id === 'overview' ? 'active' : ''}" data-preset="${p.id}">${p.label}</button>`
              ).join('')}
            </div>
            <div class="seg-group" role="group" aria-label="Render mode">
              <button type="button" class="cam-btn active" data-view="solid">Solid</button>
              <button type="button" class="cam-btn" data-view="open_hood">Open Hood</button>
              <button type="button" class="cam-btn" data-view="xray">X-Ray</button>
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
          <div class="ctrl-bar">
            <div class="cb-group">
              <span class="cb-label">Drive</span>
              <div class="cb-row">
                <button type="button" id="btn-run" class="run-btn">Run</button>
                <div class="rpm-readout"><span id="lbl-rpm">0.0</span><small>RPM</small></div>
                <span id="interlock-banner" class="interlock-flag" style="display:none">INTERLOCK</span>
              </div>
            </div>

            <div class="cb-group">
              <span class="cb-label">Folding Hood</span>
              <div class="cb-row">
                <label class="dock-slider">
                  <input type="range" id="rng-fold" min="0" max="65" value="0" />
                  <strong id="lbl-fold">0°</strong>
                </label>
                <label class="dock-check">
                  <input type="checkbox" id="chk-insp" /><span>Hatch</span>
                </label>
              </div>
            </div>

            <div class="cb-group">
              <span class="cb-label">Discharge Gate</span>
              <div class="cb-row">
                <label class="dock-slider">
                  <input type="range" id="rng-dis" min="0" max="85" value="0" />
                  <strong id="lbl-dis">0°</strong>
                </label>
                <span id="gate-status" class="gate-state">CLOSED</span>
              </div>
            </div>

            <div class="cb-group">
              <span class="cb-label">Load</span>
              <div class="cb-row">
                <label class="dock-check">
                  <input type="checkbox" id="chk-dock-concrete" /><span>Concrete batch</span>
                </label>
              </div>
            </div>

            <div class="cb-hints">
              <span><kbd>Space</kbd> Run</span>
              <span><kbd>1–5</kbd> Camera</span>
              <span><kbd>P</kbd> Pins</span>
              <span><kbd>←</kbd><kbd>→</kbd> Part</span>
            </div>
          </div>
        </div>

        <aside class="workbench">
          <div class="wb-header">
            <div class="wb-tabs">
              <button type="button" class="wb-tab active" data-wbtab="parts">Parts <span class="wb-count">${MIXER_PARTS.length}</span></button>
              <button type="button" class="wb-tab" data-wbtab="display">Display</button>
            </div>
          </div>

          <div class="wb-pane" id="wbpane-parts">
            <div class="dir-section">
              <div class="dir-controls">
                <input type="search" id="part-search" placeholder="Search assemblies, Fig., spec..." />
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
            </div>

            <div class="insp-section" id="inspector-content"></div>
          </div>

          <div class="wb-pane" id="wbpane-display" style="display:none">
            <div class="settings-scroll">
              <div class="opt-group">
                <div class="opt-title">View Mode &amp; Explode</div>
                <div class="seg-row">
                  <button type="button" data-view="solid" class="active">Solid</button>
                  <button type="button" data-view="open_hood">Open Hood</button>
                  <button type="button" data-view="xray">X-Ray</button>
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
                <div class="opt-title">Inspection Cutaways</div>
                <label class="chk-row"><input type="checkbox" id="chk-cover" checked /><span>Rotor Dust Cover</span></label>
                <label class="chk-row"><input type="checkbox" id="chk-hideguard" /><span>Hide Coupling Guard</span></label>
                <label class="chk-row"><input type="checkbox" id="chk-cardan" /><span>Open Cardan Grease Door</span></label>
                <label class="chk-row"><input type="checkbox" id="chk-disghost" /><span>Ghost Discharge Protector</span></label>
              </div>

              <div class="opt-group">
                <div class="opt-title">Equipment Options</div>
                <label class="chk-row"><input type="checkbox" id="chk-coupling" checked /><span>Voith Turbo Coupling</span></label>
                <label class="chk-row"><input type="checkbox" id="chk-sepunit" checked /><span>Separate Hydraulic Unit (#12)</span></label>
                <label class="chk-row"><input type="checkbox" id="chk-concrete" /><span>3.0 m³ Wet Concrete Batch</span></label>
                <label class="chk-row"><input type="checkbox" id="chk-stand" /><span>Plant Subframe Girders</span></label>
              </div>
            </div>
          </div>

          <div class="wb-pane" id="wbpane-quiz" style="display:none">
            <div class="quiz-scroll" id="quiz-content"></div>
          </div>
        </aside>

        <div id="hover-tooltip" class="hover-tooltip" style="display:none"></div>
      </div>
    `;

    this.tooltipEl = this.root.querySelector('#hover-tooltip')!;
    this.rpmReadoutEl = this.root.querySelector('#lbl-rpm')!;
    this.interlockBannerEl = this.root.querySelector('#interlock-banner')!;
    this.partListEl = this.root.querySelector('#parts-list')!;
    this.inspectorEl = this.root.querySelector('#inspector-content')!;
    this.quizPanelEl = this.root.querySelector('#quiz-content')!;
    this.gateStatusEl = this.root.querySelector('#gate-status')!;
    this.runBtnEl = this.root.querySelector('#btn-run')!;

    this.renderPartsList();
    this.bindUIEvents();
  }

  private bindStudioCallbacks(): void {
    this.studio.onSelectPart = (id) => {
      if (this.wbTab === 'quiz' && !this.quizAnswered) {
        if (id) this.submitQuizAnswer(id);
        return;
      }
      if (id) {
        if (this.wbCollapsed) this.setWorkbenchCollapsed(false);
        if (this.wbTab !== 'parts') this.setWorkbenchTab('parts');
        this.selectPart(id, false);
      } else {
        this.selectedId = null;
        this.mixer.setSelectedPart(null);
        this.studio.updatePinSelection(null);
        this.renderPartsList();
      }
    };

    this.studio.onHoverPart = (id, x, y) => {
      if (!id || !this.pinsVisible) {
        this.tooltipEl.style.display = 'none';
        return;
      }
      const part = MIXER_PARTS.find((p) => p.id === id);
      if (!part) return;
      this.tooltipEl.textContent = `${part.calloutNumber}. ${part.name}`;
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

    this.studio.onFrameTick = () => {
      this.rpmReadoutEl.textContent = this.mixer.state.rpm.toFixed(1);
      this.interlockBannerEl.style.display = this.mixer.state.interlockTripped
        ? 'inline-block'
        : 'none';
      this.runBtnEl.textContent = this.mixer.state.running ? 'Stop' : 'Run';
      this.runBtnEl.classList.toggle('running', this.mixer.state.running);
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

    this.root.querySelectorAll<HTMLButtonElement>('[data-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.applyCameraPreset(btn.dataset.preset!);
      });
    });

    this.root.querySelector('#btn-wb-collapse')?.addEventListener('click', () => {
      this.setWorkbenchCollapsed(true);
    });
    this.root.querySelector('#btn-wb-expand')?.addEventListener('click', () => {
      this.setWorkbenchCollapsed(!this.wbCollapsed);
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-view]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.setViewMode(btn.dataset.view as ViewMode);
      });
    });

    const selPaint = this.root.querySelector('#sel-paint') as HTMLSelectElement;
    selPaint.addEventListener('change', () => {
      this.mixer.setPaintTheme(selPaint.value as PaintTheme);
      this.studio.requestRender();
    });

    const selQuality = this.root.querySelector('#sel-quality') as HTMLSelectElement;
    selQuality.addEventListener('change', () => {
      this.studio.setQuality(selQuality.value as QualityPreset);
    });

    const rngExplode = this.root.querySelector('#rng-explode') as HTMLInputElement;
    const lblExplode = this.root.querySelector('#lbl-explode')!;
    rngExplode.addEventListener('input', () => {
      const v = Number(rngExplode.value);
      lblExplode.textContent = `${v}%`;
      this.mixer.state.explodeRatio = v / 100;
      this.studio.requestRender(true);
    });

    const bindChk = (sel: string, fn: (checked: boolean) => void) => {
      const el = this.root.querySelector(sel) as HTMLInputElement;
      el.addEventListener('change', () => {
        fn(el.checked);
        this.studio.requestRender(true);
      });
    };
    const syncPins = (c: boolean) => {
      this.pinsVisible = c;
      const pinsBtn = this.root.querySelector('#btn-pins-toggle');
      const pinsLbl = this.root.querySelector('#lbl-pins-btn');
      const pinsChk = this.root.querySelector('#chk-pins') as HTMLInputElement | null;
      pinsBtn?.classList.toggle('active', c);
      if (pinsLbl) pinsLbl.textContent = c ? 'Pins ON' : 'Pins OFF';
      if (pinsChk) pinsChk.checked = c;
      this.studio.setPinsVisible(c);
    };
    bindChk('#chk-pins', syncPins);
    this.root.querySelector('#btn-pins-toggle')?.addEventListener('click', () => {
      syncPins(!this.pinsVisible);
      this.studio.requestRender(true);
    });
    bindChk('#chk-cover', (c) => {
      this.mixer.state.rotorCoverVisible = c;
      this.mixer.applyVisibilityToggles();
    });
    bindChk('#chk-coupling', (c) => {
      this.mixer.state.fluidCouplingVisible = c;
      this.mixer.applyVisibilityToggles();
    });
    bindChk('#chk-hideguard', (c) => {
      this.mixer.state.couplingGuardVisible = !c;
      this.mixer.applyVisibilityToggles();
    });
    bindChk('#chk-sepunit', (c) => {
      this.mixer.state.separateUnitVisible = c;
      this.mixer.applyVisibilityToggles();
    });
    bindChk('#chk-stand', (c) => {
      this.mixer.state.supportStandVisible = c;
      this.mixer.applyVisibilityToggles();
    });
    bindChk('#chk-cardan', (c) => {
      this.mixer.state.cardanGuardOpen = c;
    });
    bindChk('#chk-disghost', (c) => {
      this.mixer.state.dischargeProtectorGhost = c;
      this.mixer.refreshMaterials();
    });

    const syncConcrete = (c: boolean) => {
      this.mixer.state.concreteBatchVisible = c;
      (this.root.querySelector('#chk-concrete') as HTMLInputElement).checked = c;
      (this.root.querySelector('#chk-dock-concrete') as HTMLInputElement).checked = c;
      this.mixer.applyVisibilityToggles();
    };
    bindChk('#chk-concrete', syncConcrete);
    bindChk('#chk-dock-concrete', syncConcrete);

    const searchEl = this.root.querySelector('#part-search') as HTMLInputElement;
    searchEl.addEventListener('input', () => {
      this.searchTerm = searchEl.value.trim().toLowerCase();
      this.renderPartsList();
    });

    this.runBtnEl.addEventListener('click', () => {
      this.mixer.toggleRunning();
      this.studio.requestRender();
    });

    const rngFold = this.root.querySelector('#rng-fold') as HTMLInputElement;
    rngFold.addEventListener('input', () => {
      this.setFoldingDeg(Number(rngFold.value));
    });

    bindChk('#chk-insp', (c) => {
      this.mixer.state.inspectionOpen = c;
    });

    const rngDis = this.root.querySelector('#rng-dis') as HTMLInputElement;
    rngDis.addEventListener('input', () => {
      this.setDischargeDeg(Number(rngDis.value));
    });
  }

  private bindKeyboardShortcuts(): void {
    window.addEventListener('keydown', (e) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;

      if (e.key === 'Escape' && this.isolatedId) {
        this.isolatedId = null;
        this.mixer.setIsolatedPart(null);
        if (this.selectedId) {
          const p = MIXER_PARTS.find((m) => m.id === this.selectedId);
          if (p) this.renderInspector(p);
        }
        this.studio.requestRender();
      } else if (e.key === ' ') {
        e.preventDefault();
        this.mixer.toggleRunning();
        this.studio.requestRender();
      } else if (e.key.toLowerCase() === 'p') {
        const next = !this.pinsVisible;
        this.pinsVisible = next;
        this.root.querySelector('#btn-pins-toggle')?.classList.toggle('active', next);
        const pinsLbl = this.root.querySelector('#lbl-pins-btn');
        if (pinsLbl) pinsLbl.textContent = next ? 'Pins ON' : 'Pins OFF';
        const pinsChk = this.root.querySelector('#chk-pins') as HTMLInputElement | null;
        if (pinsChk) pinsChk.checked = next;
        this.studio.setPinsVisible(next);
      } else if (['1', '2', '3', '4', '5'].includes(e.key)) {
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

  private setWorkbenchCollapsed(collapsed: boolean): void {
    this.wbCollapsed = collapsed;
    document.body.classList.toggle('wb-collapsed', collapsed);
    this.root.querySelector('#btn-wb-expand')?.classList.toggle('active', !collapsed);
  }

  private setWorkbenchTab(next: WorkbenchTab): void {
    this.wbTab = next;
    this.root.querySelectorAll<HTMLButtonElement>('[data-wbtab]').forEach((b) => {
      b.classList.toggle('active', b.dataset.wbtab === next);
    });

    (this.root.querySelector('#wbpane-parts') as HTMLElement).style.display =
      next === 'parts' ? 'flex' : 'none';
    (this.root.querySelector('#wbpane-display') as HTMLElement).style.display =
      next === 'display' ? 'flex' : 'none';
    (this.root.querySelector('#wbpane-quiz') as HTMLElement).style.display =
      next === 'quiz' ? 'flex' : 'none';

    if (next === 'quiz') {
      this.isolatedId = null;
      this.mixer.setIsolatedPart(null);
      this.studio.setPinsVisible(false);
      this.startQuiz();
    } else {
      this.studio.setPinsVisible(this.pinsVisible);
      if (this.selectedId) {
        const p = MIXER_PARTS.find((m) => m.id === this.selectedId);
        if (p) this.renderInspector(p);
      }
    }
    this.studio.requestRender();
  }

  private applyCameraPreset(presetId: string): void {
    const preset = CAMERA_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    this.activePresetId = preset.id;
    this.syncPresetButtons();
    if (preset.id === 'inside' && this.mixer.state.foldingDeg < 20) {
      this.setFoldingDeg(62);
      this.mixer.state.rotorCoverVisible = false;
      this.mixer.applyVisibilityToggles();
      (this.root.querySelector('#chk-cover') as HTMLInputElement).checked = false;
    }
    this.studio.flyTo(preset.pos, preset.target);
  }

  private syncPresetButtons(): void {
    this.root.querySelectorAll<HTMLButtonElement>('[data-preset]').forEach((b) => {
      b.classList.toggle('active', b.dataset.preset === this.activePresetId);
    });
  }

  private setViewMode(mode: ViewMode): void {
    this.mixer.setViewMode(mode);
    this.root.querySelectorAll<HTMLButtonElement>('[data-view]').forEach((b) => {
      b.classList.toggle('active', b.dataset.view === mode);
    });
    this.syncHoodSlidersFromState();
    this.studio.requestRender(true);
  }

  private setFoldingDeg(deg: number): void {
    this.mixer.state.foldingDeg = deg;
    this.mixer.enforceSafetyInterlock();
    this.syncHoodSlidersFromState();
    this.studio.requestRender(true);
  }

  private setDischargeDeg(deg: number): void {
    this.mixer.state.dischargeDeg = deg;
    const rngDis = this.root.querySelector('#rng-dis') as HTMLInputElement;
    const lblDis = this.root.querySelector('#lbl-dis')!;
    rngDis.value = String(deg);
    lblDis.textContent = `${deg}°`;
    if (deg <= 2) {
      this.gateStatusEl.textContent = 'CLOSED';
      this.gateStatusEl.className = 'gate-state';
    } else if (deg >= 78) {
      this.gateStatusEl.textContent = 'OPEN';
      this.gateStatusEl.className = 'gate-state open';
    } else {
      this.gateStatusEl.textContent = 'PARTIAL';
      this.gateStatusEl.className = 'gate-state partial';
    }
    this.studio.requestRender(true);
  }

  private syncHoodSlidersFromState(): void {
    const rngFold = this.root.querySelector('#rng-fold') as HTMLInputElement;
    const lblFold = this.root.querySelector('#lbl-fold')!;
    const chkCover = this.root.querySelector('#chk-cover') as HTMLInputElement;
    rngFold.value = String(this.mixer.state.foldingDeg);
    lblFold.textContent = `${this.mixer.state.foldingDeg}°`;
    chkCover.checked = this.mixer.state.rotorCoverVisible;
    this.mixer.applyVisibilityToggles();
  }

  private stepPart(delta: number): void {
    const curIdx = this.selectedId
      ? MIXER_PARTS.findIndex((p) => p.id === this.selectedId)
      : 0;
    const nextIdx = (curIdx + delta + MIXER_PARTS.length) % MIXER_PARTS.length;
    this.selectPart(MIXER_PARTS[nextIdx].id, true);
  }

  private focusPart(id: PartId): void {
    const part = MIXER_PARTS.find((p) => p.id === id);
    if (!part) return;
    this.activePresetId = null;
    this.syncPresetButtons();
    if (part.requiresOpenHood && this.mixer.state.foldingDeg < 35) {
      this.setViewMode('open_hood');
    }
    this.studio.flyTo(part.cameraPose.pos, part.cameraPose.target);
  }

  private renderPartsList(): void {
    const allCats: PartCategory[] = ['tank', 'hood', 'rotor', 'drive', 'discharge'];
    const categories = this.catFilter === 'all' ? allCats : [this.catFilter];
    const html: string[] = [];

    for (const cat of categories) {
      const items = MIXER_PARTS.filter(
        (p) =>
          p.category === cat &&
          (!this.searchTerm ||
            p.name.toLowerCase().includes(this.searchTerm) ||
            p.manualRef.toLowerCase().includes(this.searchTerm) ||
            p.summary.toLowerCase().includes(this.searchTerm))
      );
      if (items.length === 0) continue;
      html.push(`<div class="cat-header">${CATEGORY_LABELS[cat]}</div>`);
      for (const p of items) {
        const active = p.id === this.selectedId ? 'active' : '';
        html.push(`
          <button type="button" class="part-item ${active}" data-part="${p.id}">
            <span class="num">${String(p.calloutNumber).padStart(2, '0')}</span>
            <span class="label">${p.name}</span>
          </button>
        `);
      }
    }

    this.partListEl.innerHTML = html.join('');
    this.partListEl.querySelectorAll<HTMLButtonElement>('[data-part]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const partId = btn.dataset.part as PartId;
        if (this.wbTab === 'quiz' && !this.quizAnswered) {
          this.submitQuizAnswer(partId);
          return;
        }
        this.selectPart(partId, true);
      });
    });
  }

  public selectPart(id: PartId, flyCamera: boolean): void {
    const part = MIXER_PARTS.find((p) => p.id === id);
    if (!part) return;

    this.selectedId = id;
    this.mixer.setSelectedPart(id);
    this.studio.updatePinSelection(id);
    this.renderPartsList();
    this.renderInspector(part);
    this.studio.requestRender();

    const activeEl = this.partListEl.querySelector(`[data-part="${id}"]`);
    activeEl?.scrollIntoView({ block: 'nearest' });

    if (flyCamera) {
      this.focusPart(id);
    }
  }

  private renderInspector(part: PartSpec): void {
    const isIsolated = this.isolatedId === part.id;
    this.inspectorEl.innerHTML = `
      <div class="insp-top">
        <div class="insp-header">
          <div class="insp-callout">${part.calloutNumber}</div>
          <div class="insp-titles">
            <span class="insp-cat">${CATEGORY_LABELS[part.category]}</span>
            <h2>${part.name}</h2>
            <div class="manual-ref">${part.manualRef}</div>
          </div>
        </div>

        <div class="insp-actions">
          <button type="button" id="btn-prev-part" class="small-btn" title="Previous">&#8249;</button>
          <button type="button" id="btn-focus-part" class="small-btn primary">Focus View</button>
          <button type="button" id="btn-isolate-part" class="small-btn ${isIsolated ? 'active' : ''}">
            ${isIsolated ? 'Show All' : 'Isolate'}
          </button>
          <button type="button" id="btn-next-part" class="small-btn" title="Next">&#8250;</button>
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
              <p class="insp-summary">${part.summary}</p>
              <dl class="specs-table">
                ${part.specs.map((s) => `<dt>${s.label}</dt><dd>${s.value}</dd>`).join('')}
              </dl>
            `
            : `
              <ul class="maint-list">
                ${part.maintenance.map((m) => `<li>${m}</li>`).join('')}
              </ul>
              <div class="safety-box">
                <strong>Safety Protocol</strong>
                <p>${part.safetyNote}</p>
              </div>
            `
        }
      </div>
    `;

    this.inspectorEl.querySelector('#btn-prev-part')?.addEventListener('click', () => this.stepPart(-1));
    this.inspectorEl.querySelector('#btn-next-part')?.addEventListener('click', () => this.stepPart(1));

    this.inspectorEl.querySelectorAll<HTMLButtonElement>('[data-rtab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.subTab = btn.dataset.rtab as RightSubTab;
        this.renderInspector(part);
      });
    });

    this.inspectorEl.querySelector('#btn-focus-part')?.addEventListener('click', () => {
      this.focusPart(part.id);
    });

    this.inspectorEl.querySelector('#btn-isolate-part')?.addEventListener('click', () => {
      this.isolatedId = this.isolatedId === part.id ? null : part.id;
      this.mixer.setIsolatedPart(this.isolatedId);
      this.studio.requestRender();
      this.renderInspector(part);
    });
  }

  private startQuiz(): void {
    this.quizDeck = [...QUIZ_QUESTIONS].sort(() => Math.random() - 0.5).slice(0, 10);
    this.quizIdx = 0;
    this.quizScore = 0;
    this.quizAnswered = false;
    this.quizFeedback = null;
    this.mixer.setSelectedPart(null);
    this.renderQuiz();
    this.studio.requestRender();
  }

  private submitQuizAnswer(clickedId: PartId): void {
    const q = this.quizDeck[this.quizIdx];
    const correct = clickedId === q.targetPartId;
    this.quizAnswered = true;
    if (correct) this.quizScore++;
    this.mixer.flashPart(clickedId, correct);
    this.studio.requestRender();

    const targetSpec = MIXER_PARTS.find((p) => p.id === q.targetPartId)!;
    const clickedSpec = MIXER_PARTS.find((p) => p.id === clickedId)!;
    this.quizFeedback = {
      correct,
      message: correct
        ? `Correct: #${targetSpec.calloutNumber} ${targetSpec.name}. ${q.explanation}`
        : `Selected "${clickedSpec.name}". Target is #${targetSpec.calloutNumber} ${targetSpec.name}. ${q.explanation}`
    };
    this.renderQuiz();
  }

  private renderQuiz(): void {
    if (this.quizIdx >= this.quizDeck.length) {
      const pct = Math.round((this.quizScore / this.quizDeck.length) * 100);
      this.quizPanelEl.innerHTML = `
        <div class="quiz-card">
          <div class="quiz-progress"><span>ASSESSMENT COMPLETE</span></div>
          <h2>Team Score</h2>
          <div class="quiz-score-big">${this.quizScore} / ${this.quizDeck.length} <span>(${pct}%)</span></div>
          <p class="insp-summary">
            ${
              pct >= 80
                ? 'Good mastery of TEKA THZ 4500 A assemblies, wear limits, and safety interlocks.'
                : 'Review the Maintenance & Safety notes and try another round.'
            }
          </p>
          <button type="button" id="btn-quiz-restart" class="small-btn primary" style="width:100%;padding:9px">Restart Quiz</button>
        </div>
      `;
      this.quizPanelEl
        .querySelector('#btn-quiz-restart')
        ?.addEventListener('click', () => this.startQuiz());
      return;
    }

    const q = this.quizDeck[this.quizIdx];
    const targetSpec = MIXER_PARTS.find((p) => p.id === q.targetPartId)!;

    this.quizPanelEl.innerHTML = `
      <div class="quiz-card">
        <div class="quiz-progress">
          <span>Question ${this.quizIdx + 1} / ${this.quizDeck.length}</span>
          <span>Score: ${this.quizScore}</span>
        </div>
        <div class="quiz-bar"><div style="width:${((this.quizIdx + 1) / this.quizDeck.length) * 100}%"></div></div>

        <h2 class="quiz-prompt">${q.prompt}</h2>
        <p class="quiz-instruction">Click the component directly on the 3D mixer or switch back to Parts.</p>

        <div class="insp-actions" style="grid-template-columns:1fr 1fr">
          <button type="button" id="btn-quiz-hint" class="small-btn">Hint &amp; View</button>
          ${
            this.quizAnswered
              ? `<button type="button" id="btn-quiz-next" class="small-btn primary">Next Question</button>`
              : ''
          }
        </div>

        <div id="quiz-hint-box" class="hint-box" style="display:none">${q.hint}</div>

        ${
          this.quizFeedback
            ? `<div class="quiz-feedback ${this.quizFeedback.correct ? 'ok' : 'err'}">
                 <p>${this.quizFeedback.message}</p>
               </div>`
            : ''
        }
      </div>
    `;

    this.quizPanelEl.querySelector('#btn-quiz-hint')?.addEventListener('click', () => {
      const hb = this.quizPanelEl.querySelector('#quiz-hint-box') as HTMLElement;
      hb.style.display = 'block';
      if (targetSpec.requiresOpenHood && this.mixer.state.foldingDeg < 35) {
        this.setViewMode('open_hood');
      }
      if (targetSpec.requiresUnderside) {
        this.applyCameraPreset('underside');
      }
    });

    this.quizPanelEl.querySelector('#btn-quiz-next')?.addEventListener('click', () => {
      this.quizIdx++;
      this.quizAnswered = false;
      this.quizFeedback = null;
      this.renderQuiz();
    });
  }
}
