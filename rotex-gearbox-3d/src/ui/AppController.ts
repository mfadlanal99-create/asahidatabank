import {
  getCategoryLabel,
  getLocalizedPart,
  ROTEX_PARTS,
  type PartCategory,
  type PartId
} from '../data/partsData';
import type { RotexGearboxAssembly, ViewMode } from '../gearbox/RotexGearboxAssembly';
import { getLang, onLangChange, setLang, UI_TEXT, type Lang } from '../i18n';
import type { PaintTheme } from '../scene/materials';
import { CAMERA_PRESETS, type QualityPreset, type StudioScene } from '../scene/StudioScene';

type WorkbenchTab = 'parts' | 'display';
type RightSubTab = 'specs' | 'service';
type CategoryFilter = 'all' | PartCategory;

export class AppController {
  private readonly root: HTMLElement;
  private readonly gearbox: RotexGearboxAssembly;
  private readonly studio: StudioScene;

  private lang: Lang = getLang();
  private wbTab: WorkbenchTab = 'parts';
  private subTab: RightSubTab = 'specs';
  private catFilter: CategoryFilter = 'all';
  private selectedId: PartId | null = null;
  private isolatedId: PartId | null = null;
  private activePresetId: string | null = 'overview';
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
  private rpmValEl!: HTMLElement;
  private pinsBtnEl!: HTMLButtonElement;
  private pinsChkEl!: HTMLInputElement;

  constructor(root: HTMLElement, gearbox: RotexGearboxAssembly, studio: StudioScene) {
    this.root = root;
    this.gearbox = gearbox;
    this.studio = studio;
    document.body.classList.remove('wb-collapsed');
    document.title = UI_TEXT[this.lang].pageTitle;
    this.renderShell();
    this.bindEvents();
    this.bindKeyboardShortcuts();
    this.renderEmptyOrSelectedInspector();

    onLangChange((nextLang) => {
      this.lang = nextLang;
      this.applyLanguage();
    });
  }

  private renderShell(): void {
    const t = UI_TEXT[this.lang];
    const cats: Array<{ id: CategoryFilter; label: string }> = [
      { id: 'all', label: t.catPills.all },
      { id: 'upper_eccentric', label: t.catPills.upper_eccentric },
      { id: 'bearings', label: t.catPills.bearings },
      { id: 'housing', label: t.catPills.housing },
      { id: 'lower_drive', label: t.catPills.lower_drive }
    ];

    this.root.innerHTML = `
      <div class="hud-shell">
        <header class="app-bar">
          <div class="ab-brand">
            <span class="brand-title" id="lbl-brand-title">${t.brandTitle}</span>
            <span class="ab-divider"></span>
            <span class="brand-sub" id="lbl-brand-sub">${t.brandSub}</span>
          </div>

          <div class="ab-center">
            <div class="seg-group" id="grp-camera-presets" role="group" aria-label="${t.ariaCameraPresets}">
              ${CAMERA_PRESETS.map(
                (p) =>
                  `<button type="button" class="cam-btn ${p.id === 'overview' ? 'active' : ''}" data-preset="${p.id}">${t.presets[p.id] ?? p.label}</button>`
              ).join('')}
            </div>
            <div class="seg-group" id="grp-render-mode" role="group" aria-label="${t.ariaRenderMode}">
              <button type="button" class="cam-btn active" data-view="solid">${t.viewModes.solid}</button>
              <button type="button" class="cam-btn" data-view="section_aa">${t.viewModes.section_aa}</button>
              <button type="button" class="cam-btn" data-view="xray">${t.viewModes.xray}</button>
            </div>
          </div>

          <div class="ab-right">
            <div class="lang-seg" id="grp-lang-toggle" role="group" aria-label="${t.ariaLanguage}">
              <button type="button" class="lang-btn ${this.lang === 'id' ? 'active' : ''}" data-lang="id">ID</button>
              <button type="button" class="lang-btn ${this.lang === 'en' ? 'active' : ''}" data-lang="en">EN</button>
            </div>
            <button type="button" class="ab-btn active" id="btn-pins-toggle" title="${t.pinsTitle}">
              <span class="ab-btn-pin-dot"></span><span id="lbl-pins-btn">${t.pinsOn}</span>
            </button>
            <button type="button" class="ab-btn active" id="btn-wb-expand" title="${t.panelTitle}">
              <span class="ab-btn-icon"></span><span id="lbl-panel-btn">${t.panelLabel}</span>
            </button>
          </div>
        </header>

        <div class="stage-zone">
          <div class="ctrl-bar">
            <div class="cb-group">
              <span class="cb-label" id="lbl-drive">${t.driveLabel}</span>
              <div class="cb-row">
                <button type="button" id="btn-run" class="run-btn running">${t.stopBtn}</button>
                <div class="rpm-readout"><span id="lbl-rpm">240</span><small id="lbl-rpm-unit">${t.rpmUnit}</small></div>
              </div>
            </div>

            <div class="cb-group">
              <span class="cb-label" id="lbl-input-speed">${t.inputSpeedLabel}</span>
              <div class="cb-row">
                <label class="dock-slider">
                  <input type="range" id="rng-rpm" min="30" max="480" value="240" />
                  <strong id="lbl-rpm-slider">240</strong>
                </label>
              </div>
            </div>

            <div class="cb-group">
              <span class="cb-label" id="lbl-exploded-view">${t.explodedViewLabel}</span>
              <div class="cb-row">
                <label class="dock-slider">
                  <input type="range" id="rng-explode-dock" min="0" max="100" value="0" />
                  <strong id="lbl-explode-dock">0%</strong>
                </label>
              </div>
            </div>

            <div class="cb-group">
              <span class="cb-label" id="lbl-overlays">${t.overlaysLabel}</span>
              <div class="cb-row">
                <label class="dock-check">
                  <input type="checkbox" id="chk-orbit" checked /><span id="lbl-orbit-ring">${t.orbitRingLabel}</span>
                </label>
                <label class="dock-check">
                  <input type="checkbox" id="chk-belts" /><span id="lbl-vbelts">${t.vBeltsLabel}</span>
                </label>
              </div>
            </div>
          </div>
        </div>

        <aside class="workbench">
          <div class="wb-header">
            <div class="wb-tabs">
              <button type="button" class="wb-tab active" data-wbtab="parts"><span id="lbl-tab-parts">${t.tabParts}</span> <span class="wb-count">${ROTEX_PARTS.length}</span></button>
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
                  <button type="button" data-view="solid" class="active">${t.viewModes.solid}</button>
                  <button type="button" data-view="section_aa">${t.viewModes.section_aa}</button>
                  <button type="button" data-view="xray">${t.viewModes.xray}</button>
                </div>
                <label class="wb-slider-row">
                  <span><em id="lbl-explode-caption" style="font-style:normal">${t.explodeSliderLabel}</em> <strong id="lbl-explode">0%</strong></span>
                  <input type="range" id="rng-explode" min="0" max="100" value="0" />
                </label>
              </div>

              <div class="opt-group">
                <div class="opt-title" id="lbl-opt-appearance">${t.optAppearanceQuality}</div>
                <label class="select-row">
                  <span id="lbl-paint-finish">${t.paintFinishLabel}</span>
                  <select id="sel-theme">
                    <option value="teka_modern" selected>${t.paintOptions.teka_modern}</option>
                    <option value="teka_classic">${t.paintOptions.teka_classic}</option>
                    <option value="plant_blue">${t.paintOptions.plant_blue}</option>
                  </select>
                </label>
                <label class="select-row">
                  <span id="lbl-shadow-quality">${t.shadowQualityLabel}</span>
                  <select id="sel-quality">
                    <option value="eco">${t.qualityOptions.eco}</option>
                    <option value="balanced" selected>${t.qualityOptions.balanced}</option>
                    <option value="high">${t.qualityOptions.high}</option>
                  </select>
                </label>
                <label class="chk-row"><input type="checkbox" id="chk-pins" checked /><span id="lbl-chk-pins">${t.chkShowPins}</span></label>
                <label class="chk-row"><input type="checkbox" id="chk-orbit-disp" checked /><span id="lbl-chk-orbit">${t.chkOrbitRing}</span></label>
                <label class="chk-row"><input type="checkbox" id="chk-belts-disp" /><span id="lbl-chk-belts">${t.chkVBelts}</span></label>
              </div>

              <div class="opt-group">
                <div class="opt-title" id="lbl-opt-drawing-specs">${t.optDrawingSpecs}</div>
                <dl class="specs-table" id="drawing-specs-table">
                  ${t.drawingSpecs.map((s) => `<dt>${s.label}</dt><dd>${s.value}</dd>`).join('')}
                </dl>
              </div>
            </div>
          </div>
        </aside>

        <div class="hover-tooltip" id="hover-tooltip" style="display:none"></div>
      </div>
    `;

    this.tooltipEl = this.root.querySelector('#hover-tooltip')!;
    this.partsPaneEl = this.root.querySelector('#wbpane-parts')!;
    this.partListEl = this.root.querySelector('#parts-list')!;
    this.dirActiveBarEl = this.root.querySelector('#dir-active-bar')!;
    this.inspectorEl = this.root.querySelector('#inspector-content')!;
    this.runBtnEl = this.root.querySelector('#btn-run')!;
    this.rpmValEl = this.root.querySelector('#lbl-rpm')!;
    this.pinsBtnEl = this.root.querySelector('#btn-pins-toggle')!;
    this.pinsChkEl = this.root.querySelector('#chk-pins')!;

    this.dirActiveBarEl.addEventListener('click', () => {
      if (this.selectedId) {
        this.setDetailOpen(true);
      }
    });

    this.renderPartList();
  }

  private applyLanguage(): void {
    const t = UI_TEXT[this.lang];
    document.title = t.pageTitle;

    const setText = (selector: string, text: string) => {
      const el = this.root.querySelector(selector);
      if (el) el.textContent = text;
    };

    setText('#lbl-brand-title', t.brandTitle);
    setText('#lbl-brand-sub', t.brandSub);

    this.root.querySelector('#grp-camera-presets')?.setAttribute('aria-label', t.ariaCameraPresets);
    this.root.querySelector('#grp-render-mode')?.setAttribute('aria-label', t.ariaRenderMode);
    this.root.querySelector('#grp-lang-toggle')?.setAttribute('aria-label', t.ariaLanguage);

    this.root.querySelectorAll<HTMLButtonElement>('[data-lang]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.lang === this.lang);
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-preset]').forEach((btn) => {
      const id = btn.dataset.preset!;
      if (t.presets[id]) btn.textContent = t.presets[id];
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-view]').forEach((btn) => {
      const view = btn.dataset.view as ViewMode;
      if (t.viewModes[view]) btn.textContent = t.viewModes[view];
    });

    this.pinsBtnEl.title = t.pinsTitle;
    setText('#lbl-pins-btn', this.pinsVisible ? t.pinsOn : t.pinsOff);

    const wbExpandBtn = this.root.querySelector<HTMLButtonElement>('#btn-wb-expand');
    if (wbExpandBtn) wbExpandBtn.title = t.panelTitle;
    setText('#lbl-panel-btn', t.panelLabel);

    setText('#lbl-drive', t.driveLabel);
    this.runBtnEl.textContent = this.gearbox.state.running ? t.stopBtn : t.runBtn;
    setText('#lbl-rpm-unit', t.rpmUnit);
    setText('#lbl-input-speed', t.inputSpeedLabel);
    setText('#lbl-exploded-view', t.explodedViewLabel);
    setText('#lbl-overlays', t.overlaysLabel);
    setText('#lbl-orbit-ring', t.orbitRingLabel);
    setText('#lbl-vbelts', t.vBeltsLabel);

    setText('#lbl-tab-parts', t.tabParts);
    setText('#lbl-tab-display', t.tabDisplay);

    const searchInput = this.root.querySelector<HTMLInputElement>('#part-search');
    if (searchInput) searchInput.placeholder = t.searchPlaceholder;

    this.root.querySelectorAll<HTMLButtonElement>('[data-cat]').forEach((btn) => {
      const cat = btn.dataset.cat as CategoryFilter;
      if (t.catPills[cat]) btn.textContent = t.catPills[cat];
    });

    setText('#lbl-opt-view', t.optViewExplode);
    setText('#lbl-explode-caption', t.explodeSliderLabel);
    setText('#lbl-opt-appearance', t.optAppearanceQuality);
    setText('#lbl-paint-finish', t.paintFinishLabel);

    const selTheme = this.root.querySelector<HTMLSelectElement>('#sel-theme');
    if (selTheme) {
      selTheme.querySelectorAll('option').forEach((opt) => {
        const key = opt.value as PaintTheme;
        if (t.paintOptions[key]) opt.textContent = t.paintOptions[key];
      });
    }

    setText('#lbl-shadow-quality', t.shadowQualityLabel);
    const selQuality = this.root.querySelector<HTMLSelectElement>('#sel-quality');
    if (selQuality) {
      selQuality.querySelectorAll('option').forEach((opt) => {
        const key = opt.value as QualityPreset;
        if (t.qualityOptions[key]) opt.textContent = t.qualityOptions[key];
      });
    }

    setText('#lbl-chk-pins', t.chkShowPins);
    setText('#lbl-chk-orbit', t.chkOrbitRing);
    setText('#lbl-chk-belts', t.chkVBelts);
    setText('#lbl-opt-drawing-specs', t.optDrawingSpecs);

    const drawingSpecsEl = this.root.querySelector('#drawing-specs-table');
    if (drawingSpecsEl) {
      drawingSpecsEl.innerHTML = t.drawingSpecs
        .map((s) => `<dt>${s.label}</dt><dd>${s.value}</dd>`)
        .join('');
    }

    this.renderPartList();
    this.renderEmptyOrSelectedInspector();
  }

  private bindEvents(): void {
    this.studio.onSelectPart = (id) => {
      if (id) {
        if (this.wbCollapsed) this.setWorkbenchCollapsed(false);
        if (this.wbTab !== 'parts') this.setWorkbenchTab('parts');
        this.selectPart(id, false, true);
      } else {
        this.selectedId = null;
        this.gearbox.setSelectedPart(null);
        this.studio.setSelectedPart(null);
        this.setDetailOpen(false);
        this.renderPartList();
        this.renderEmptyOrSelectedInspector();
      }
    };

    this.studio.onHoverPart = (id, x, y) => {
      if (!id || !this.pinsVisible) {
        this.tooltipEl.style.display = 'none';
        return;
      }
      const p = getLocalizedPart(this.gearbox.getPartSpec(id), this.lang);
      this.tooltipEl.textContent = p.name;
      this.tooltipEl.style.left = `${Math.min(x + 14, window.innerWidth - 260)}px`;
      this.tooltipEl.style.top = `${Math.min(y + 12, window.innerHeight - 40)}px`;
      this.tooltipEl.style.display = 'block';
    };

    this.studio.onCameraManualMove = () => {
      if (this.activePresetId) {
        this.activePresetId = null;
        this.syncPresetButtons();
      }
    };

    this.root.querySelectorAll<HTMLButtonElement>('[data-lang]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextLang = btn.dataset.lang as Lang;
        if (nextLang === 'id' || nextLang === 'en') {
          setLang(nextLang);
        }
      });
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.applyCameraPreset(btn.dataset.preset!);
      });
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-view]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.setViewMode(btn.dataset.view as ViewMode, true);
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
        this.root.querySelectorAll('[data-cat]').forEach((b) => {
          b.classList.toggle('active', (b as HTMLElement).dataset.cat === this.catFilter);
        });
        this.renderPartList();
      });
    });

    const search = this.root.querySelector('#part-search') as HTMLInputElement;
    search.addEventListener('input', () => {
      this.searchTerm = search.value.trim().toLowerCase();
      this.renderPartList();
    });

    this.runBtnEl.addEventListener('click', () => {
      this.syncRunState(!this.gearbox.state.running);
    });

    const rngRpm = this.root.querySelector('#rng-rpm') as HTMLInputElement;
    const lblRpmSlider = this.root.querySelector('#lbl-rpm-slider')!;
    rngRpm.addEventListener('input', () => {
      const val = Number(rngRpm.value);
      this.gearbox.state.rpm = val;
      this.rpmValEl.textContent = String(val);
      lblRpmSlider.textContent = String(val);
    });

    const rngExplodeDock = this.root.querySelector('#rng-explode-dock') as HTMLInputElement;
    const lblExplodeDock = this.root.querySelector('#lbl-explode-dock')!;
    const rngExplode = this.root.querySelector('#rng-explode') as HTMLInputElement;
    const lblExplode = this.root.querySelector('#lbl-explode')!;

    const syncExplode = (pct: number) => {
      this.gearbox.state.explodeRatio = pct / 100;
      rngExplodeDock.value = String(pct);
      rngExplode.value = String(pct);
      lblExplodeDock.textContent = `${pct}%`;
      lblExplode.textContent = `${pct}%`;
      this.studio.requestRender(true);
    };
    rngExplodeDock.addEventListener('input', () => syncExplode(Number(rngExplodeDock.value)));
    rngExplode.addEventListener('input', () => syncExplode(Number(rngExplode.value)));

    const selTheme = this.root.querySelector('#sel-theme') as HTMLSelectElement;
    selTheme.addEventListener('change', () => {
      this.gearbox.setTheme(selTheme.value as PaintTheme);
      this.studio.requestRender(false);
    });

    const selQuality = this.root.querySelector('#sel-quality') as HTMLSelectElement;
    selQuality?.addEventListener('change', () => {
      this.studio.setQuality(selQuality.value as QualityPreset);
    });

    const chkOrbit = this.root.querySelector('#chk-orbit') as HTMLInputElement;
    const chkOrbitDisp = this.root.querySelector('#chk-orbit-disp') as HTMLInputElement;
    const syncOrbit = (v: boolean) => {
      this.gearbox.state.orbitRingVisible = v;
      chkOrbit.checked = v;
      chkOrbitDisp.checked = v;
      this.gearbox.applyVisibilityToggles();
      this.studio.requestRender(false);
    };
    chkOrbit.addEventListener('change', () => syncOrbit(chkOrbit.checked));
    chkOrbitDisp.addEventListener('change', () => syncOrbit(chkOrbitDisp.checked));

    const chkBelts = this.root.querySelector('#chk-belts') as HTMLInputElement;
    const chkBeltsDisp = this.root.querySelector('#chk-belts-disp') as HTMLInputElement;
    const syncBelts = (v: boolean) => {
      this.gearbox.state.beltsVisible = v;
      chkBelts.checked = v;
      chkBeltsDisp.checked = v;
      this.gearbox.applyVisibilityToggles();
      this.studio.requestRender(true);
    };
    chkBelts.addEventListener('change', () => syncBelts(chkBelts.checked));
    chkBeltsDisp.addEventListener('change', () => syncBelts(chkBeltsDisp.checked));

    this.pinsBtnEl.addEventListener('click', () => {
      this.setPinsVisible(!this.pinsVisible);
    });
    this.pinsChkEl.addEventListener('change', () => {
      this.setPinsVisible(this.pinsChkEl.checked);
    });

    this.root.querySelector('#btn-wb-expand')?.addEventListener('click', () => {
      this.setWorkbenchCollapsed(!this.wbCollapsed);
    });
  }

  private bindKeyboardShortcuts(): void {
    window.addEventListener('keydown', (e) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;

      if (e.key === 'Escape' && this.isolatedId) {
        this.isolatedId = null;
        this.gearbox.state.isolatedPart = null;
        this.gearbox.applyVisibilityToggles();
        this.renderEmptyOrSelectedInspector();
      } else if (e.key === ' ') {
        e.preventDefault();
        this.syncRunState(!this.gearbox.state.running);
      } else if (e.key.toLowerCase() === 'p') {
        this.setPinsVisible(!this.pinsVisible);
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

  private setPinsVisible(visible: boolean): void {
    this.pinsVisible = visible;
    this.pinsBtnEl.classList.toggle('active', visible);
    const lbl = this.root.querySelector('#lbl-pins-btn');
    const t = UI_TEXT[this.lang];
    if (lbl) lbl.textContent = visible ? t.pinsOn : t.pinsOff;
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
    const part = getLocalizedPart(this.gearbox.getPartSpec(this.selectedId), this.lang);
    const t = UI_TEXT[this.lang];
    this.dirActiveBarEl.style.display = 'flex';
    this.dirActiveBarEl.innerHTML = `
      <span class="dir-active-meta">
        <span class="dir-active-num">${String(part.calloutNumber).padStart(2, '0')}</span>
        <span class="dir-active-name">${part.name.replace(/^\d+\.\s*/, '')}</span>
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
  }

  private applyCameraPreset(presetId: string): void {
    const p = CAMERA_PRESETS.find((x) => x.id === presetId);
    if (!p) return;
    this.activePresetId = p.id;
    this.syncPresetButtons();
    if (presetId === 'section') {
      this.setViewMode('section_aa', false);
    } else if (this.gearbox.state.viewMode === 'section_aa' && presetId !== 'taper') {
      this.setViewMode('solid', false);
    }
    this.studio.flyTo(p.pos, p.target);
  }

  private syncPresetButtons(): void {
    this.root.querySelectorAll<HTMLButtonElement>('[data-preset]').forEach((b) => {
      b.classList.toggle('active', b.dataset.preset === this.activePresetId);
    });
  }

  private syncRunState(running: boolean): void {
    this.gearbox.state.running = running;
    const t = UI_TEXT[this.lang];
    this.runBtnEl.textContent = running ? t.stopBtn : t.runBtn;
    this.runBtnEl.classList.toggle('running', running);
  }

  private setViewMode(mode: ViewMode, autoFly = false): void {
    if (mode === 'section_aa') {
      this.syncRunState(false);
    } else if (!this.gearbox.state.running) {
      this.syncRunState(true);
    }
    this.gearbox.setViewMode(mode);
    this.studio.requestRender(true);
    this.root.querySelectorAll<HTMLButtonElement>('[data-view]').forEach((b) => {
      b.classList.toggle('active', b.dataset.view === mode);
    });
    if (autoFly && mode === 'section_aa') {
      const secPreset = CAMERA_PRESETS.find((p) => p.id === 'section');
      if (secPreset) {
        this.activePresetId = 'section';
        this.syncPresetButtons();
        this.studio.flyTo(secPreset.pos, secPreset.target);
      }
    }
  }

  private stepPart(delta: number): void {
    const curIdx = this.selectedId
      ? ROTEX_PARTS.findIndex((p) => p.id === this.selectedId)
      : 0;
    const nextIdx = (curIdx + delta + ROTEX_PARTS.length) % ROTEX_PARTS.length;
    this.selectPart(ROTEX_PARTS[nextIdx].id, true);
  }

  private focusPart(id: PartId): void {
    const p = this.gearbox.getPartSpec(id);
    if (!p) return;
    this.activePresetId = null;
    this.syncPresetButtons();
    if (p.requiresSection && this.gearbox.state.viewMode === 'solid') {
      this.setViewMode('section_aa', false);
    }
    this.studio.flyTo(p.cameraPose.pos, p.cameraPose.target);
  }

  private renderPartList(): void {
    const allCats: PartCategory[] = ['upper_eccentric', 'bearings', 'housing', 'lower_drive'];
    const categories = this.catFilter === 'all' ? allCats : [this.catFilter];
    const html: string[] = [];

    for (const cat of categories) {
      const items = ROTEX_PARTS.filter((basePart) => {
        if (basePart.category !== cat) return false;
        if (!this.searchTerm) return true;
        const loc = getLocalizedPart(basePart, this.lang);
        return (
          loc.name.toLowerCase().includes(this.searchTerm) ||
          loc.drawingLabel.toLowerCase().includes(this.searchTerm) ||
          loc.summary.toLowerCase().includes(this.searchTerm) ||
          basePart.name.toLowerCase().includes(this.searchTerm) ||
          basePart.drawingLabel.toLowerCase().includes(this.searchTerm) ||
          String(basePart.calloutNumber).includes(this.searchTerm)
        );
      });
      if (items.length === 0) continue;
      html.push(`<div class="cat-header">${getCategoryLabel(cat, this.lang)}</div>`);
      for (const basePart of items) {
        const p = getLocalizedPart(basePart, this.lang);
        const active = p.id === this.selectedId ? 'active' : '';
        html.push(`
          <button type="button" class="part-item ${active}" data-partid="${p.id}">
            <span class="num">${String(p.calloutNumber).padStart(2, '0')}</span>
            <span class="label">${p.name.replace(/^\d+\.\s*/, '')}</span>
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

  private selectPart(id: PartId | null, fly: boolean, openDetail = true): void {
    this.selectedId = id;
    this.gearbox.setSelectedPart(id);
    this.studio.setSelectedPart(id);
    this.renderPartList();
    this.renderEmptyOrSelectedInspector();
    this.setDetailOpen(Boolean(id) && openDetail);

    if (id) {
      const activeEl = this.partListEl.querySelector(`[data-partid="${id}"]`);
      activeEl?.scrollIntoView({ block: 'nearest' });
      if (fly) {
        this.focusPart(id);
      }
    }
  }

  private renderEmptyOrSelectedInspector(): void {
    const t = UI_TEXT[this.lang];

    if (!this.selectedId) {
      this.inspectorEl.innerHTML = `
        <div class="insp-empty">
          ${t.inspectorEmpty}
        </div>
      `;
      return;
    }

    const part = getLocalizedPart(this.gearbox.getPartSpec(this.selectedId), this.lang);
    const isIsolated = this.isolatedId === part.id;
    const partIdx = ROTEX_PARTS.findIndex((p) => p.id === part.id);

    this.inspectorEl.innerHTML = `
      <div class="insp-nav">
        <button type="button" id="btn-back-parts" class="insp-back-btn">&#8249; ${t.backAllParts}</button>
        <div class="insp-step-group">
          <button type="button" id="btn-prev-part" class="insp-nav-arrow" title="${t.prevTooltip}">&#8249;</button>
          <span class="insp-pos-label">${partIdx + 1} / ${ROTEX_PARTS.length}</span>
          <button type="button" id="btn-next-part" class="insp-nav-arrow" title="${t.nextTooltip}">&#8250;</button>
        </div>
      </div>

      <div class="insp-top">
        <div class="insp-hero-card">
          <div class="insp-header">
            <div class="insp-callout">${part.calloutNumber}</div>
            <div class="insp-titles">
              <span class="insp-cat">${getCategoryLabel(part.category, this.lang)}</span>
              <h2>${part.name.replace(/^\d+\.\s*/, '')}</h2>
              <div class="manual-ref">${part.manualRef}</div>
            </div>
          </div>

          <div class="insp-actions">
            <button type="button" id="btn-focus-part" class="small-btn primary">${t.focusViewBtn}</button>
            <button type="button" id="btn-isolate-part" class="small-btn ${isIsolated ? 'active' : ''}">
              ${isIsolated ? t.showAllBtn : t.isolateBtn}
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
              <div class="insp-section-label">${t.sectionOverview}</div>
              <div class="insp-summary-card">
                <p class="insp-summary">${part.summary}</p>
              </div>
              <div class="insp-section-label">${t.sectionTechSpecs}</div>
              <dl class="specs-table">
                ${part.specs.map((s) => `<dt>${s.label}</dt><dd>${s.value}</dd>`).join('')}
              </dl>
            `
            : `
              <div class="insp-section-label">${t.sectionMaintChecklist}</div>
              <div class="maint-card">
                <ul class="maint-list">
                  ${part.maintenance.map((m) => `<li>${m}</li>`).join('')}
                </ul>
              </div>
              <div class="safety-box">
                <strong>${t.safetyProtocolTitle}</strong>
                <p>${part.safetyNote}</p>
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
    this.inspectorEl.querySelector('#btn-focus-part')?.addEventListener('click', () => this.focusPart(part.id));

    this.inspectorEl.querySelectorAll<HTMLButtonElement>('[data-rtab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.subTab = btn.dataset.rtab as RightSubTab;
        this.renderEmptyOrSelectedInspector();
      });
    });

    this.inspectorEl.querySelector('#btn-isolate-part')?.addEventListener('click', () => {
      this.isolatedId = this.isolatedId === part.id ? null : part.id;
      this.gearbox.state.isolatedPart = this.isolatedId;
      this.gearbox.applyVisibilityToggles();
      this.renderEmptyOrSelectedInspector();
    });
  }
}
