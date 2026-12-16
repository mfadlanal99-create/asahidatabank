import {
  getCategoryLabel,
  getLocalizedPart,
  MIXER_PARTS,
  type PartCategory,
  type PartId,
  type PartSpec
} from '../data/partsData';
import { getLang, getUiText, onLangChange, setLang, type Lang } from '../i18n';
import type { TekaMixerAssembly, ViewMode } from '../mixer/TekaMixerAssembly';
import type { PaintTheme } from '../scene/materials';
import { CAMERA_PRESETS, type QualityPreset, type StudioScene } from '../scene/StudioScene';

type WorkbenchTab = 'parts' | 'display';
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
  private detailOpen = false;
  private lang: Lang = getLang();

  private lastRpmText = '';
  private lastInterlock = false;
  private lastRunning: boolean | null = null;

  private tooltipEl!: HTMLDivElement;
  private rpmReadoutEl!: HTMLElement;
  private interlockBannerEl!: HTMLElement;
  private partsPaneEl!: HTMLElement;
  private partListEl!: HTMLElement;
  private dirActiveBarEl!: HTMLButtonElement;
  private inspectorEl!: HTMLElement;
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
    onLangChange((lang) => this.applyLanguage(lang));
    this.selectPart('tank_frame', false, false);
  }

  private renderShell(): void {
    const t = getUiText(this.lang);
    const cats: Array<{ id: CategoryFilter; label: string }> = [
      { id: 'all', label: t.catAll },
      { id: 'tank', label: t.catTank },
      { id: 'hood', label: t.catHood },
      { id: 'rotor', label: t.catRotor },
      { id: 'drive', label: t.catDrive },
      { id: 'discharge', label: t.catDischarge }
    ];

    this.root.innerHTML = `
      <div class="hud-shell">
        <header class="app-bar">
          <div class="ab-brand">
            <span class="brand-title">TEKA THZ 4500 A</span>
            <span class="ab-divider"></span>
            <span class="brand-sub" id="lbl-brand-sub">${t.brandSub}</span>
          </div>

          <div class="ab-center">
            <div class="seg-group" id="grp-camera" role="group" aria-label="${t.ariaCamera}">
              ${CAMERA_PRESETS.map(
                (p) =>
                  `<button type="button" class="cam-btn ${p.id === 'overview' ? 'active' : ''}" data-preset="${p.id}">${t.presets[p.id] ?? p.label}</button>`
              ).join('')}
            </div>
            <div class="seg-group" id="grp-render" role="group" aria-label="${t.ariaRenderMode}">
              <button type="button" class="cam-btn active" data-view="solid">${t.viewSolid}</button>
              <button type="button" class="cam-btn" data-view="open_hood">${t.viewOpenHood}</button>
              <button type="button" class="cam-btn" data-view="xray">${t.viewXray}</button>
            </div>
          </div>

          <div class="ab-right">
            <div class="seg-group lang-toggle" id="grp-lang" role="group" aria-label="${t.ariaLanguage}">
              <button type="button" class="lang-btn ${this.lang === 'id' ? 'active' : ''}" data-lang="id">ID</button>
              <button type="button" class="lang-btn ${this.lang === 'en' ? 'active' : ''}" data-lang="en">EN</button>
            </div>
            <button type="button" class="ab-btn active" id="btn-pins-toggle" title="${t.pinsTitle}">
              <span class="ab-btn-pin-dot"></span><span id="lbl-pins-btn">${t.pinsOn}</span>
            </button>
            <button type="button" class="ab-btn active" id="btn-wb-expand" title="${t.panelTitle}">
              <span class="ab-btn-icon"></span><span id="lbl-panel-btn">${t.panelBtn}</span>
            </button>
          </div>
        </header>

        <div class="stage-zone">
          <div class="ctrl-bar">
            <div class="cb-group">
              <span class="cb-label" id="lbl-ctrl-drive">${t.ctrlDrive}</span>
              <div class="cb-row">
                <button type="button" id="btn-run" class="run-btn">${t.btnRun}</button>
                <div class="rpm-readout"><span id="lbl-rpm">0.0</span><small>RPM</small></div>
                <span id="interlock-banner" class="interlock-flag" style="display:none">${t.interlock}</span>
              </div>
            </div>

            <div class="cb-group">
              <span class="cb-label" id="lbl-ctrl-hood">${t.ctrlFoldingHood}</span>
              <div class="cb-row">
                <label class="dock-slider">
                  <input type="range" id="rng-fold" min="0" max="65" value="0" />
                  <strong id="lbl-fold">0°</strong>
                </label>
                <label class="dock-check">
                  <input type="checkbox" id="chk-insp" /><span id="lbl-chk-hatch">${t.chkHatch}</span>
                </label>
              </div>
            </div>

            <div class="cb-group">
              <span class="cb-label" id="lbl-ctrl-gate">${t.ctrlDischargeGate}</span>
              <div class="cb-row">
                <label class="dock-slider">
                  <input type="range" id="rng-dis" min="0" max="85" value="0" />
                  <strong id="lbl-dis">0°</strong>
                </label>
                <span id="gate-status" class="gate-state">${t.gateClosed}</span>
              </div>
            </div>

            <div class="cb-group">
              <span class="cb-label" id="lbl-ctrl-load">${t.ctrlLoad}</span>
              <div class="cb-row">
                <label class="dock-check">
                  <input type="checkbox" id="chk-dock-concrete" /><span id="lbl-chk-concrete-dock">${t.chkConcreteBatch}</span>
                </label>
              </div>
            </div>
          </div>
        </div>

        <aside class="workbench">
          <div class="wb-header">
            <div class="wb-tabs">
              <button type="button" class="wb-tab active" data-wbtab="parts"><span id="lbl-tab-parts">${t.tabParts}</span> <span class="wb-count">${MIXER_PARTS.length}</span></button>
              <button type="button" class="wb-tab" data-wbtab="display"><span id="lbl-tab-display">${t.tabDisplay}</span></button>
            </div>
          </div>

          <div class="wb-pane" id="wbpane-parts">
            <div class="dir-section">
              <div class="dir-controls">
                <input type="search" id="part-search" placeholder="${t.searchPlaceholder}" />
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

          <div class="wb-pane" id="wbpane-display" style="display:none">
            <div class="settings-scroll">
              <div class="opt-group">
                <div class="opt-title" id="lbl-opt-view">${t.optViewExplode}</div>
                <div class="seg-row">
                  <button type="button" data-view="solid" class="active">${t.viewSolid}</button>
                  <button type="button" data-view="open_hood">${t.viewOpenHood}</button>
                  <button type="button" data-view="xray">${t.viewXray}</button>
                </div>
                <label class="wb-slider-row">
                  <span><em class="slider-lbl-text" id="lbl-explode-title">${t.lblExplode}</em> <strong id="lbl-explode">0%</strong></span>
                  <input type="range" id="rng-explode" min="0" max="100" value="0" />
                </label>
              </div>

              <div class="opt-group">
                <div class="opt-title" id="lbl-opt-appearance">${t.optAppearanceQuality}</div>
                <label class="select-row">
                  <span id="lbl-paint-finish">${t.lblPaintFinish}</span>
                  <select id="sel-paint">
                    <option value="teka_modern" selected>${t.paintModern}</option>
                    <option value="teka_classic">${t.paintClassic}</option>
                    <option value="plant_blue">${t.paintBlue}</option>
                  </select>
                </label>
                <label class="select-row">
                  <span id="lbl-shadow-quality">${t.lblShadowQuality}</span>
                  <select id="sel-quality">
                    <option value="eco">${t.qualEco}</option>
                    <option value="balanced" selected>${t.qualBalanced}</option>
                    <option value="high">${t.qualHigh}</option>
                  </select>
                </label>
                <label class="chk-row"><input type="checkbox" id="chk-pins" checked /><span id="lbl-chk-pins">${t.chkShowPins}</span></label>
              </div>

              <div class="opt-group">
                <div class="opt-title" id="lbl-opt-cutaways">${t.optCutaways}</div>
                <label class="chk-row"><input type="checkbox" id="chk-cover" checked /><span id="lbl-chk-cover">${t.chkRotorCover}</span></label>
                <label class="chk-row"><input type="checkbox" id="chk-hideguard" /><span id="lbl-chk-hideguard">${t.chkHideGuard}</span></label>
                <label class="chk-row"><input type="checkbox" id="chk-cardan" /><span id="lbl-chk-cardan">${t.chkCardanDoor}</span></label>
                <label class="chk-row"><input type="checkbox" id="chk-disghost" /><span id="lbl-chk-disghost">${t.chkDisGhost}</span></label>
              </div>

              <div class="opt-group">
                <div class="opt-title" id="lbl-opt-equipment">${t.optEquipment}</div>
                <label class="chk-row"><input type="checkbox" id="chk-coupling" checked /><span id="lbl-chk-coupling">${t.chkVoith}</span></label>
                <label class="chk-row"><input type="checkbox" id="chk-sepunit" checked /><span id="lbl-chk-sepunit">${t.chkSepUnit}</span></label>
                <label class="chk-row"><input type="checkbox" id="chk-concrete" /><span id="lbl-chk-concrete">${t.chkWetConcrete}</span></label>
                <label class="chk-row"><input type="checkbox" id="chk-stand" /><span id="lbl-chk-stand">${t.chkSubframe}</span></label>
              </div>
            </div>
          </div>

        </aside>

        <div id="hover-tooltip" class="hover-tooltip" style="display:none"></div>
      </div>
    `;

    this.tooltipEl = this.root.querySelector('#hover-tooltip')!;
    this.rpmReadoutEl = this.root.querySelector('#lbl-rpm')!;
    this.interlockBannerEl = this.root.querySelector('#interlock-banner')!;
    this.partsPaneEl = this.root.querySelector('#wbpane-parts')!;
    this.partListEl = this.root.querySelector('#parts-list')!;
    this.dirActiveBarEl = this.root.querySelector('#dir-active-bar')!;
    this.inspectorEl = this.root.querySelector('#inspector-content')!;
    this.gateStatusEl = this.root.querySelector('#gate-status')!;
    this.runBtnEl = this.root.querySelector('#btn-run')!;

    this.dirActiveBarEl.addEventListener('click', () => {
      if (this.selectedId) {
        this.setDetailOpen(true);
      }
    });

    this.renderPartsList();
    this.bindUIEvents();
  }

  private bindStudioCallbacks(): void {
    this.studio.onSelectPart = (id) => {
      if (id) {
        if (this.wbCollapsed) this.setWorkbenchCollapsed(false);
        if (this.wbTab !== 'parts') this.setWorkbenchTab('parts');
        this.selectPart(id, false, true);
      } else {
        this.selectedId = null;
        this.mixer.setSelectedPart(null);
        this.studio.updatePinSelection(null);
        this.setDetailOpen(false);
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
      const lp = getLocalizedPart(part, this.lang);
      this.tooltipEl.textContent = `${lp.calloutNumber}. ${lp.name}`;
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
      const rpmText = this.mixer.state.rpm.toFixed(1);
      if (rpmText !== this.lastRpmText) {
        this.lastRpmText = rpmText;
        this.rpmReadoutEl.textContent = rpmText;
      }
      const tripped = this.mixer.state.interlockTripped;
      if (tripped !== this.lastInterlock) {
        this.lastInterlock = tripped;
        this.interlockBannerEl.style.display = tripped ? 'inline-block' : 'none';
      }
      const running = this.mixer.state.running;
      if (running !== this.lastRunning) {
        this.lastRunning = running;
        const t = getUiText(this.lang);
        this.runBtnEl.textContent = running ? t.btnStop : t.btnRun;
        this.runBtnEl.classList.toggle('running', running);
      }
    };
  }

  private bindUIEvents(): void {
    this.root.querySelectorAll<HTMLButtonElement>('[data-lang]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = btn.dataset.lang as Lang;
        if (next === 'id' || next === 'en') {
          setLang(next);
        }
      });
    });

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
      const t = getUiText(this.lang);
      const pinsBtn = this.root.querySelector('#btn-pins-toggle');
      const pinsLbl = this.root.querySelector('#lbl-pins-btn');
      const pinsChk = this.root.querySelector('#chk-pins') as HTMLInputElement | null;
      pinsBtn?.classList.toggle('active', c);
      if (pinsLbl) pinsLbl.textContent = c ? t.pinsOn : t.pinsOff;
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
        const t = getUiText(this.lang);
        this.root.querySelector('#btn-pins-toggle')?.classList.toggle('active', next);
        const pinsLbl = this.root.querySelector('#lbl-pins-btn');
        if (pinsLbl) pinsLbl.textContent = next ? t.pinsOn : t.pinsOff;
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

  private applyLanguage(lang: Lang): void {
    this.lang = lang;
    const t = getUiText(lang);

    const setText = (sel: string, text: string) => {
      const el = this.root.querySelector(sel);
      if (el) el.textContent = text;
    };

    this.root.querySelectorAll<HTMLButtonElement>('[data-lang]').forEach((b) => {
      b.classList.toggle('active', b.dataset.lang === lang);
    });

    setText('#lbl-brand-sub', t.brandSub);
    this.root.querySelector('#grp-camera')?.setAttribute('aria-label', t.ariaCamera);
    this.root.querySelector('#grp-render')?.setAttribute('aria-label', t.ariaRenderMode);
    this.root.querySelector('#grp-lang')?.setAttribute('aria-label', t.ariaLanguage);

    this.root.querySelectorAll<HTMLButtonElement>('[data-preset]').forEach((b) => {
      const id = b.dataset.preset;
      if (id && t.presets[id]) b.textContent = t.presets[id];
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-view]').forEach((b) => {
      if (b.dataset.view === 'solid') b.textContent = t.viewSolid;
      else if (b.dataset.view === 'open_hood') b.textContent = t.viewOpenHood;
      else if (b.dataset.view === 'xray') b.textContent = t.viewXray;
    });

    this.root.querySelector('#btn-pins-toggle')?.setAttribute('title', t.pinsTitle);
    setText('#lbl-pins-btn', this.pinsVisible ? t.pinsOn : t.pinsOff);
    this.root.querySelector('#btn-wb-expand')?.setAttribute('title', t.panelTitle);
    setText('#lbl-panel-btn', t.panelBtn);

    setText('#lbl-ctrl-drive', t.ctrlDrive);
    this.runBtnEl.textContent = this.mixer.state.running ? t.btnStop : t.btnRun;
    setText('#interlock-banner', t.interlock);
    setText('#lbl-ctrl-hood', t.ctrlFoldingHood);
    setText('#lbl-chk-hatch', t.chkHatch);
    setText('#lbl-ctrl-gate', t.ctrlDischargeGate);
    this.updateGateStatusText(this.mixer.state.dischargeDeg);
    setText('#lbl-ctrl-load', t.ctrlLoad);
    setText('#lbl-chk-concrete-dock', t.chkConcreteBatch);

    setText('#lbl-tab-parts', t.tabParts);
    setText('#lbl-tab-display', t.tabDisplay);

    const searchEl = this.root.querySelector('#part-search') as HTMLInputElement | null;
    if (searchEl) searchEl.placeholder = t.searchPlaceholder;

    const catMap: Record<CategoryFilter, string> = {
      all: t.catAll,
      tank: t.catTank,
      hood: t.catHood,
      rotor: t.catRotor,
      drive: t.catDrive,
      discharge: t.catDischarge
    };
    this.root.querySelectorAll<HTMLButtonElement>('[data-cat]').forEach((b) => {
      const c = b.dataset.cat as CategoryFilter;
      if (c && catMap[c]) b.textContent = catMap[c];
    });

    setText('#lbl-opt-view', t.optViewExplode);
    setText('#lbl-explode-title', t.lblExplode);
    setText('#lbl-opt-appearance', t.optAppearanceQuality);
    setText('#lbl-paint-finish', t.lblPaintFinish);

    const selPaint = this.root.querySelector('#sel-paint') as HTMLSelectElement | null;
    if (selPaint) {
      const paintLabels: Record<string, string> = {
        teka_modern: t.paintModern,
        teka_classic: t.paintClassic,
        plant_blue: t.paintBlue
      };
      Array.from(selPaint.options).forEach((opt) => {
        if (paintLabels[opt.value]) opt.textContent = paintLabels[opt.value];
      });
    }

    setText('#lbl-shadow-quality', t.lblShadowQuality);
    const selQuality = this.root.querySelector('#sel-quality') as HTMLSelectElement | null;
    if (selQuality) {
      const qualLabels: Record<string, string> = {
        eco: t.qualEco,
        balanced: t.qualBalanced,
        high: t.qualHigh
      };
      Array.from(selQuality.options).forEach((opt) => {
        if (qualLabels[opt.value]) opt.textContent = qualLabels[opt.value];
      });
    }

    setText('#lbl-chk-pins', t.chkShowPins);
    setText('#lbl-opt-cutaways', t.optCutaways);
    setText('#lbl-chk-cover', t.chkRotorCover);
    setText('#lbl-chk-hideguard', t.chkHideGuard);
    setText('#lbl-chk-cardan', t.chkCardanDoor);
    setText('#lbl-chk-disghost', t.chkDisGhost);
    setText('#lbl-opt-equipment', t.optEquipment);
    setText('#lbl-chk-coupling', t.chkVoith);
    setText('#lbl-chk-sepunit', t.chkSepUnit);
    setText('#lbl-chk-concrete', t.chkWetConcrete);
    setText('#lbl-chk-stand', t.chkSubframe);

    this.renderPartsList();
    if (this.selectedId) {
      const p = MIXER_PARTS.find((m) => m.id === this.selectedId);
      if (p) this.renderInspector(p);
    }
  }

  private setWorkbenchCollapsed(collapsed: boolean): void {
    this.wbCollapsed = collapsed;
    document.body.classList.toggle('wb-collapsed', collapsed);
    this.root.querySelector('#btn-wb-expand')?.classList.toggle('active', !collapsed);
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
    const part = MIXER_PARTS.find((p) => p.id === this.selectedId);
    if (!part) {
      this.dirActiveBarEl.style.display = 'none';
      return;
    }
    const lp = getLocalizedPart(part, this.lang);
    const t = getUiText(this.lang);
    this.dirActiveBarEl.style.display = 'flex';
    this.dirActiveBarEl.innerHTML = `
      <span class="dir-active-meta">
        <span class="dir-active-num">${String(lp.calloutNumber).padStart(2, '0')}</span>
        <span class="dir-active-name">${lp.name}</span>
      </span>
      <span class="dir-active-cta">${t.detailsCta} &#8250;</span>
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
    (this.root.querySelector('#wbpane-display') as HTMLElement).style.display =
      next === 'display' ? 'flex' : 'none';

    this.studio.setPinsVisible(this.pinsVisible);
    if (this.selectedId) {
      const p = MIXER_PARTS.find((m) => m.id === this.selectedId);
      if (p) this.renderInspector(p);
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

  private updateGateStatusText(deg: number): void {
    const t = getUiText(this.lang);
    if (deg <= 2) {
      this.gateStatusEl.textContent = t.gateClosed;
      this.gateStatusEl.className = 'gate-state';
    } else if (deg >= 78) {
      this.gateStatusEl.textContent = t.gateOpen;
      this.gateStatusEl.className = 'gate-state open';
    } else {
      this.gateStatusEl.textContent = t.gatePartial;
      this.gateStatusEl.className = 'gate-state partial';
    }
  }

  private setDischargeDeg(deg: number): void {
    this.mixer.state.dischargeDeg = deg;
    const rngDis = this.root.querySelector('#rng-dis') as HTMLInputElement;
    const lblDis = this.root.querySelector('#lbl-dis')!;
    rngDis.value = String(deg);
    lblDis.textContent = `${deg}°`;
    this.updateGateStatusText(deg);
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
      const items = MIXER_PARTS.filter((p) => {
        if (p.category !== cat) return false;
        if (!this.searchTerm) return true;
        const lp = getLocalizedPart(p, this.lang);
        return (
          lp.name.toLowerCase().includes(this.searchTerm) ||
          lp.manualRef.toLowerCase().includes(this.searchTerm) ||
          lp.summary.toLowerCase().includes(this.searchTerm) ||
          p.name.toLowerCase().includes(this.searchTerm) ||
          p.manualRef.toLowerCase().includes(this.searchTerm)
        );
      });
      if (items.length === 0) continue;
      html.push(`<div class="cat-header">${getCategoryLabel(cat, this.lang)}</div>`);
      for (const p of items) {
        const lp = getLocalizedPart(p, this.lang);
        const active = p.id === this.selectedId ? 'active' : '';
        html.push(`
          <button type="button" class="part-item ${active}" data-part="${p.id}">
            <span class="num">${String(lp.calloutNumber).padStart(2, '0')}</span>
            <span class="label">${lp.name}</span>
            <span class="chev">&#8250;</span>
          </button>
        `);
      }
    }

    this.partListEl.innerHTML = html.join('');
    this.partListEl.querySelectorAll<HTMLButtonElement>('[data-part]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const partId = btn.dataset.part as PartId;
        this.selectPart(partId, true, true);
      });
    });
    this.updateDirActiveBar();
  }

  public selectPart(id: PartId, flyCamera: boolean, openDetail = true): void {
    const part = MIXER_PARTS.find((p) => p.id === id);
    if (!part) return;

    this.selectedId = id;
    this.mixer.setSelectedPart(id);
    this.studio.updatePinSelection(id);
    this.renderPartsList();
    this.renderInspector(part);
    this.setDetailOpen(openDetail);
    this.studio.requestRender();

    const activeEl = this.partListEl.querySelector(`[data-part="${id}"]`);
    activeEl?.scrollIntoView({ block: 'nearest' });

    if (flyCamera) {
      this.focusPart(id);
    }
  }

  private renderInspector(part: PartSpec): void {
    const lp = getLocalizedPart(part, this.lang);
    const t = getUiText(this.lang);
    const isIsolated = this.isolatedId === part.id;
    const partIdx = MIXER_PARTS.findIndex((p) => p.id === part.id);
    this.inspectorEl.innerHTML = `
      <div class="insp-nav">
        <button type="button" id="btn-back-parts" class="insp-back-btn">&#8249; ${t.backAllParts}</button>
        <div class="insp-step-group">
          <button type="button" id="btn-prev-part" class="insp-nav-arrow" title="${t.prevTitle}">&#8249;</button>
          <span class="insp-pos-label">${partIdx + 1} / ${MIXER_PARTS.length}</span>
          <button type="button" id="btn-next-part" class="insp-nav-arrow" title="${t.nextTitle}">&#8250;</button>
        </div>
      </div>

      <div class="insp-top">
        <div class="insp-hero-card">
          <div class="insp-header">
            <div class="insp-callout">${lp.calloutNumber}</div>
            <div class="insp-titles">
              <span class="insp-cat">${getCategoryLabel(lp.category, this.lang)}</span>
              <h2>${lp.name}</h2>
              <div class="manual-ref">${lp.manualRef}</div>
            </div>
          </div>

          <div class="insp-actions">
            <button type="button" id="btn-focus-part" class="small-btn primary">${t.btnFocusView}</button>
            <button type="button" id="btn-isolate-part" class="small-btn ${isIsolated ? 'active' : ''}">
              ${isIsolated ? t.btnShowAll : t.btnIsolate}
            </button>
          </div>
        </div>

        <div class="sub-tabs">
          <button type="button" class="sub-tab ${this.subTab === 'specs' ? 'active' : ''}" data-rtab="specs">${t.subTabSpecs}</button>
          <button type="button" class="sub-tab ${this.subTab === 'service' ? 'active' : ''}" data-rtab="service">${t.subTabService}</button>
        </div>
      </div>

      <div class="insp-body">
        ${
          this.subTab === 'specs'
            ? `
              <div class="insp-section-label">${t.secOverview}</div>
              <div class="insp-summary-card">
                <p class="insp-summary">${lp.summary}</p>
              </div>
              <div class="insp-section-label">${t.secTechSpecs}</div>
              <dl class="specs-table">
                ${lp.specs.map((s) => `<dt>${s.label}</dt><dd>${s.value}</dd>`).join('')}
              </dl>
            `
            : `
              <div class="insp-section-label">${t.secMaintChecklist}</div>
              <div class="maint-card">
                <ul class="maint-list">
                  ${lp.maintenance.map((m) => `<li>${m}</li>`).join('')}
                </ul>
              </div>
              <div class="safety-box">
                <strong>${t.secSafetyProtocol}</strong>
                <p>${lp.safetyNote}</p>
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
      this.focusPart(part.id);
    });

    this.inspectorEl.querySelector('#btn-isolate-part')?.addEventListener('click', () => {
      this.isolatedId = this.isolatedId === part.id ? null : part.id;
      this.mixer.setIsolatedPart(this.isolatedId);
      this.studio.requestRender();
      this.renderInspector(part);
    });
  }
}
