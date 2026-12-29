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
import { FAULT_IMPACT_DATA } from '../data/faultImpactData';
import type { PaintTheme } from '../scene/materials';
import type { QualityPreset, StudioScene } from '../scene/StudioScene';
import {
  PART_SOP_META,
  getSopSteps,
  type SopUiSnapshot
} from '../sim/HeadPulleyReplacementSOP';
import type { DimensionGroup, DimensionLevel } from '../sim/ShuttleDimensions';
import {
  FAULT_COPY_ID,
  getLang,
  PART_COPY_ID,
  setLang,
  SOP_HEADLINE_ID,
  subscribeLang,
  translateManualRef,
  translateSpecLabel,
  translateSpecValue,
  UI_COPY,
  type Lang,
  type UiCopy
} from '../i18n';
import { getLocalizedSopStep } from '../i18nSop';
import type { RenderMode, ShuttleConveyorTwin, TelemetrySnapshot } from '../sim/ShuttleConveyorTwin';

type WorkbenchTab = 'parts' | 'breakdown' | 'display';
type RightSubTab = 'specs' | 'service';
type CategoryFilter = 'all' | PartCategory;

export class AppController {
  private readonly root: HTMLElement;
  private readonly conveyor: ShuttleConveyorTwin;
  private readonly studio: StudioScene;

  private wbTab: WorkbenchTab = 'parts';
  private lang: Lang = getLang();
  private subTab: RightSubTab = 'specs';
  private catFilter: CategoryFilter = 'all';
  private selectedId: PartId | null = 'head_pulley';
  private isolatedId: PartId | null = null;
  private activePresetId: CameraPresetId | null = 'iso';
  private searchTerm = '';
  private pinsVisible = true;
  private dimsVisible = false;
  private dimGroup: DimensionGroup = 'key';
  private dimLevel: DimensionLevel = 'general';
  private pinsBeforeDims = true;
  private wbCollapsed = true;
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
  private dimsBtnEl!: HTMLButtonElement;
  private dimsChkEl!: HTMLInputElement;
  private dimLegendEl!: HTMLDivElement;
  private dimTitleBlockEl!: HTMLDivElement;
  private ctrlBarEl!: HTMLElement;
  private sopDockEl!: HTMLDivElement;
  private sopStoryEl!: HTMLDivElement;
  private sopAutoCam = true;
  private sopFullscreenActive = false;
  private lastSopDomKey = '';

  private lastDiagHtml = '';
  private lastDiagBadge = '';
  private lastImpactKey = '';

  constructor(root: HTMLElement, conveyor: ShuttleConveyorTwin, studio: StudioScene) {
    this.root = root;
    this.conveyor = conveyor;
    this.studio = studio;

    document.body.classList.add('wb-collapsed');
    this.renderShell();
    this.bindStudioCallbacks();
    this.bindUIEvents();
    this.bindKeyboardShortcuts();
    this.renderFaultGrid();
    this.renderContextualControls();
    this.updateDiagnosisCard();
    this.updateImpactCard();
    this.selectPart('head_pulley', false, false);
    this.setWorkbenchCollapsed(true);
    subscribeLang((nextLang) => {
      this.lang = nextLang;
      this.applyLanguage();
    });
  }

  private get t(): UiCopy {
    return UI_COPY[this.lang];
  }

  private getPartCopy(part: PartSpec): { name: string; summary: string; maintenance: string[]; safetyNote: string } {
    if (this.lang === 'id') return PART_COPY_ID[part.id];
    return {
      name: part.name,
      summary: part.summary,
      maintenance: part.maintenance,
      safetyNote: part.safetyNote
    };
  }

  private getFaultCopy(id: FaultId): { label: string; sub: string } {
    if (this.lang === 'id') return FAULT_COPY_ID[id];
    const fm = FAULT_META.find((m) => m.id === id)!;
    return { label: fm.label, sub: fm.sub };
  }

  private applyLanguage(): void {
    const t = this.t;
    const setTxt = (sel: string, val: string) => {
      const el = this.root.querySelector(sel);
      if (el) el.textContent = val;
    };
    const isId = this.lang === 'id';

    setTxt('.brand-title', isId ? 'Monitoring Mesin' : 'Machine Monitoring');
    setTxt('.brand-sub', t.brandSub);
    setTxt('#lbl-md-title', isId ? 'Detail Mesin' : 'Machine Details');
    setTxt('#lbl-md-type-k', isId ? 'Tipe Mesin' : 'Machine Type');
    setTxt('#lbl-md-id-k', isId ? 'ID Mesin' : 'Machine ID');
    setTxt('#lbl-md-spd-k', isId ? 'Kec. Sabuk' : 'Belt Speed');
    setTxt('#lbl-dash-proc-title', isId ? 'Monitoring Proses' : 'Process Monitoring');
    setTxt('#lbl-dash-maint-title', isId ? 'Perawatan Prediktif' : 'Predictive Maintenance');
    setTxt('#lbl-dash-risk-sub', isId ? 'Risiko Kegagalan' : 'Failure Risk');
    setTxt('#lbl-dash-est-k', isId ? 'Est. Perawatan' : 'Est. Maintenance');
    setTxt('#lbl-dash-prob-k', isId ? 'Prob. Gangguan' : 'Failure Probability');
    setTxt('#lbl-dash-stat-title', 'Status');
    setTxt('#lbl-dash-temp-k', isId ? 'Suhu Sabuk' : 'Temperature');
    setTxt('#lbl-dash-te-k', isId ? 'Tegangan' : 'Tension');
    setTxt('#lbl-dash-pwr-k', isId ? 'Daya Motor' : 'Motor Power');
    setTxt('#lbl-dash-vib-k', isId ? 'Getaran' : 'Vibration');
    this.root.querySelectorAll<HTMLButtonElement>('[data-preset]').forEach((b) => {
      const id = b.dataset.preset as CameraPresetId;
      if (t.camPresets[id]) b.textContent = t.camPresets[id];
    });
    this.root.querySelectorAll<HTMLButtonElement>('[data-mode]').forEach((b) => {
      const id = b.dataset.mode as keyof UiCopy['modes'];
      if (t.modes[id]) b.textContent = t.modes[id];
    });
    this.root.querySelectorAll<HTMLButtonElement>('[data-lang]').forEach((b) => {
      b.classList.toggle('active', b.dataset.lang === this.lang);
    });
    const langSeg = this.root.querySelector('.lang-seg') as HTMLElement | null;
    if (langSeg) langSeg.title = t.langTitle;

    this.pinsBtnEl.title = t.pinsTitle;
    setTxt('#lbl-pins-btn', this.pinsVisible ? t.pinsOn : t.pinsOff);
    this.dimsBtnEl.title = t.dimsTitle;
    setTxt('#lbl-dims-btn', this.dimsVisible ? t.dimsOn : t.dimsOff);
    setTxt('#lbl-dim-legend', t.dimLegend);
    this.root.querySelectorAll<HTMLButtonElement>('[data-dim-level]').forEach((b) => {
      const l = b.dataset.dimLevel as DimensionLevel;
      if (t.dimLevels[l]) b.textContent = t.dimLevels[l];
    });
    this.root.querySelectorAll<HTMLButtonElement>('[data-dim-group]').forEach((b) => {
      const g = b.dataset.dimGroup as DimensionGroup;
      if (t.dimGroups[g]) b.textContent = t.dimGroups[g];
    });
    const panelBtn = this.root.querySelector('#btn-wb-expand') as HTMLButtonElement | null;
    if (panelBtn) {
      panelBtn.title = t.panelTitle;
      setTxt('#lbl-panel-btn', t.panelBtn);
    }

    setTxt('#lbl-tel-flow', t.tel.flow);
    setTxt('#lbl-tel-beltv', t.tel.beltV);
    setTxt('#lbl-tel-slip', t.tel.slip);
    setTxt('#lbl-tel-te', t.tel.te);
    setTxt('#lbl-tel-pwr', t.tel.pwr);
    setTxt('#lbl-tel-vib', t.tel.vib);
    setTxt('#btn-plc-reset', t.tel.resetPlc);

    setTxt('#lbl-cb-drive', t.dock.drive);
    setTxt('#lbl-cb-speed', t.dock.beltSpeed);
    setTxt('#lbl-cb-shuttle', t.dock.shuttleTravel);
    setTxt('#lbl-cb-explode', t.dock.explodedView);
    this.syncRunButtons();
    this.syncShuttleButtons();
    const dirBtn = this.root.querySelector('#dock-btn-dir') as HTMLButtonElement | null;
    if (dirBtn) dirBtn.textContent = this.conveyor.env.beltDir > 0 ? t.dock.fwd : t.dock.rev;

    setTxt('#lbl-tab-parts', t.tabs.parts);
    setTxt('#lbl-tab-breakdown', t.tabs.breakdown);
    setTxt('#lbl-tab-display', t.tabs.display);

    const searchInput = this.root.querySelector('#part-search') as HTMLInputElement | null;
    if (searchInput) searchInput.placeholder = t.searchPlaceholder;
    this.root.querySelectorAll<HTMLButtonElement>('[data-cat]').forEach((b) => {
      const c = b.dataset.cat as CategoryFilter;
      if (t.catPills[c]) b.textContent = t.catPills[c];
    });

    const interlockBtn = this.root.querySelector('#btn-interlock') as HTMLButtonElement | null;
    if (interlockBtn) {
      interlockBtn.textContent = this.conveyor.faults.autoTrip ? t.breakdown.modeAutoTrip : t.breakdown.modeObserve;
    }
    setTxt('#btn-focus-fault', t.breakdown.focusFault);
    setTxt('#lbl-bd-select', t.breakdown.selectTitle);
    setTxt('#lbl-bd-diag', t.breakdown.liveDiagnosis);
    setTxt('#lbl-bd-impact', t.breakdown.impactTitle);
    setTxt('#dim-tb-doc', t.dimTitleBlock.docTitle);
    setTxt('#dim-tb-badge', t.dimTitleBlock.verifiedTag);
    setTxt('#dim-tb-belt', t.dimTitleBlock.beltLine);
    setTxt('#dim-tb-gauge', t.dimTitleBlock.gaugeLine);
    setTxt('#dim-tb-drive', t.dimTitleBlock.driveLine);

    setTxt('#lbl-disp-view', t.display.viewAndExplode);
    setTxt('#lbl-disp-explode', t.display.explode);
    setTxt('#lbl-disp-app', t.display.appearanceQuality);
    setTxt('#lbl-disp-paint', t.display.paintFinish);
    setTxt('#opt-paint-grey', t.display.paintGrey);
    setTxt('#opt-paint-orange', t.display.paintOrange);
    setTxt('#opt-paint-blue', t.display.paintBlue);
    setTxt('#lbl-disp-shadow', t.display.shadowQuality);
    setTxt('#opt-q-eco', t.display.shadowEco);
    setTxt('#opt-q-bal', t.display.shadowBalanced);
    setTxt('#opt-q-high', t.display.shadowHigh);
    setTxt('#lbl-disp-pins', t.display.showPins);
    setTxt('#lbl-disp-dims', t.display.showDims);
    setTxt('#lbl-disp-env', t.display.processEnv);
    setTxt('#lbl-sl-feed', t.display.feedRate);
    setTxt('#lbl-sl-cullet', t.display.culletRatio);
    setTxt('#val-cullet', `${this.conveyor.env.culletRatio}% ${t.display.culletUnit}`);
    setTxt('#lbl-sl-mtemp', t.display.materialTemp);
    setTxt('#lbl-sl-rtemp', t.display.roomTemp);
    setTxt('#lbl-sl-moist', t.display.materialMoisture);
    setTxt('#lbl-sl-humid', t.display.ambientHumidity);
    setTxt('#lbl-disp-time', t.display.timeAccel);
    setTxt('#lbl-env-dew', t.display.dewPoint);
    setTxt('#lbl-env-cb', t.display.carrybackThreshold);
    setTxt('#val-env-cb', t.display.carrybackValue);
    setTxt('#lbl-env-ep', t.display.ep200Limit);
    setTxt('#val-env-ep', t.display.ep200Value);
    setTxt('#btn-reset-wear', t.display.resetWear);
    setTxt('#lbl-hl-good', t.display.healthGood);
    setTxt('#lbl-hl-crit', t.display.healthCritical);
    this.updateSimClockReadout(this.conveyor.env.simHours);

    this.lastDiagHtml = '';
    this.lastDiagBadge = '';
    this.lastImpactKey = '';
    this.lastSopDomKey = '';
    this.renderPartsList();
    this.renderInspector(this.selectedId ? PARTS_SPEC[this.selectedId] : null);
    this.renderFaultGrid();
    this.renderContextualControls();
    this.updateDiagnosisCard();
    this.updateImpactCard();
    if (this.conveyor.sop.active) {
      this.renderSopDock(this.conveyor.sop.getUiSnapshot());
    }
  }

  private renderShell(): void {
    const t = this.t;
    const cats: Array<{ id: CategoryFilter; label: string }> = [
      { id: 'all', label: t.catPills.all },
      { id: 'belt_pulleys', label: t.catPills.belt_pulleys },
      { id: 'idlers', label: t.catPills.idlers },
      { id: 'frame_chute', label: t.catPills.frame_chute },
      { id: 'drive_rails', label: t.catPills.drive_rails }
    ];

    const isId = this.lang === 'id';
    // Build 20-segment SVG arc gauge for Predictive Maintenance card
    const arcTicks = Array.from({ length: 20 }, (_, i) => {
      const deg = -180 + (i / 19) * 180;
      const rad = (deg * Math.PI) / 180;
      const r1 = 56;
      const r2 = 70;
      const x1 = 80 + r1 * Math.cos(rad);
      const y1 = 78 + r1 * Math.sin(rad);
      const x2 = 80 + r2 * Math.cos(rad);
      const y2 = 78 + r2 * Math.sin(rad);
      return `<line class="arc-tick" data-idx="${i}" x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#e5e7eb" stroke-width="5.5" stroke-linecap="round"/>`;
    }).join('');

    // Build 12-column x 6-row bar matrix for Status card
    const matrixCols = Array.from({ length: 12 }, (_, c) => {
      const bars = Array.from({ length: 6 }, (__, r) => `<span class="mx-cell" data-c="${c}" data-r="${5 - r}"></span>`).join('');
      return `<div class="mx-col">${bars}</div>`;
    }).join('');

    this.root.innerHTML = `
      <div class="hud-shell">
        <header class="app-bar">
          <div class="ab-brand">
            <span class="brand-title">${isId ? 'Monitoring Mesin' : 'Machine Monitoring'}</span>
            <span class="ab-divider"></span>
            <span class="brand-sub">${t.brandSub}</span>
          </div>

          <div class="ab-center">
            <div class="seg-group" role="group" aria-label="Camera Presets">
              ${CAMERA_PRESETS.map(
                (p) =>
                  `<button type="button" class="cam-btn ${p.id === 'iso' ? 'active' : ''}" data-preset="${p.id}">${t.camPresets[p.id]}</button>`
              ).join('')}
            </div>
            <div class="seg-group" role="group" aria-label="Render Mode">
              <button type="button" class="cam-btn active" data-mode="realistic">${t.modes.realistic}</button>
              <button type="button" class="cam-btn" data-mode="thermal">${t.modes.thermal}</button>
              <button type="button" class="cam-btn" data-mode="health">${t.modes.health}</button>
              <button type="button" class="cam-btn" data-mode="xray">${t.modes.xray}</button>
            </div>
          </div>

          <div class="ab-right">
            <div class="lang-seg" role="group" aria-label="Language" title="${t.langTitle}">
              <button type="button" class="lang-btn ${this.lang === 'id' ? 'active' : ''}" data-lang="id">ID</button>
              <button type="button" class="lang-btn ${this.lang === 'en' ? 'active' : ''}" data-lang="en">EN</button>
            </div>
            <button type="button" class="ab-btn" id="btn-dims-toggle" title="${t.dimsTitle}">
              <span class="ab-btn-dim-dot"></span><span id="lbl-dims-btn">${t.dimsOff}</span>
            </button>
            <button type="button" class="ab-btn active" id="btn-pins-toggle" title="${t.pinsTitle}">
              <span class="ab-btn-pin-dot"></span><span id="lbl-pins-btn">${t.pinsOn}</span>
            </button>
            <button type="button" class="ab-btn" id="btn-wb-expand" title="${t.panelTitle}">
              <span class="ab-btn-icon"></span><span id="lbl-panel-btn">${t.panelBtn}</span>
            </button>
          </div>
        </header>

        <div class="stage-zone">
          <!-- Top-Left Floating Machine Details Card (Reference Style) -->
          <div id="machine-details-card" class="md-card">
            <div class="md-head">
              <span id="md-status-pill" class="status-dot-pill ok"><span class="sd-dot"></span><span id="md-status-txt">${isId ? 'Aktif' : 'Active'}</span></span>
              <button type="button" id="btn-card-details" class="card-arrow-btn" title="${t.tabs.parts}">↗</button>
            </div>
            <div id="lbl-md-title" class="md-title">${isId ? 'Detail Mesin' : 'Machine Details'}</div>
            <div class="md-rows">
              <div class="md-row"><span id="lbl-md-type-k" class="md-k">${isId ? 'Tipe Mesin' : 'Machine Type'}</span><span class="md-v">Shuttle Conveyor</span></div>
              <div class="md-row"><span id="lbl-md-id-k" class="md-k">${isId ? 'ID Mesin' : 'Machine ID'}</span><span class="md-v mono">SP81515010</span></div>
              <div class="md-row"><span id="lbl-md-spd-k" class="md-k">${isId ? 'Kec. Sabuk' : 'Belt Speed'}</span><span id="tel-spd" class="md-v mono">1.25 m/s</span></div>
            </div>
          </div>

          <div class="stage-top-stack">
            <div id="alert-banner" class="alert-banner hidden">
              <span class="alert-dot"></span>
              <span id="alert-text"></span>
              <button type="button" id="btn-plc-reset" class="plc-reset-btn hidden">${t.tel.resetPlc}</button>
            </div>

            <div id="dim-legend-badge" class="dim-toolbar hidden" role="toolbar" aria-label="Dimension Filter">
              <div class="dim-toolbar-title">
                <span class="dim-legend-dot"></span>
                <span id="lbl-dim-legend">${t.dimLegend}</span>
              </div>
              <div class="dim-level-seg" role="group" aria-label="Dimension Detail Level">
                ${(['general', 'detail'] as DimensionLevel[])
                  .map(
                    (l) =>
                      `<button type="button" class="dim-lvl-btn ${l === 'general' ? 'active' : ''}" data-dim-level="${l}">${t.dimLevels[l]}</button>`
                  )
                  .join('')}
              </div>
              <div class="dim-toolbar-divider"></div>
              <div class="dim-toolbar-seg">
                ${(['key', 'length', 'width', 'height', 'parts', 'all'] as DimensionGroup[])
                  .map(
                    (g) =>
                      `<button type="button" class="dim-grp-btn ${g === 'key' ? 'active' : ''}" data-dim-group="${g}">${t.dimGroups[g]}</button>`
                  )
                  .join('')}
              </div>
            </div>
          </div>

          <!-- Right-Edge Vertical Studio Controls (Reference Style) -->
          <div id="stage-tools-rail" class="stage-tools-rail">
            <button type="button" id="btn-rail-reset" class="rail-circle-btn" title="${t.camPresets.iso}">↗</button>
            <button type="button" id="btn-rail-zoomin" class="rail-circle-btn" title="Zoom In">+</button>
            <button type="button" id="btn-rail-zoomout" class="rail-circle-btn" title="Zoom Out">−</button>
            <button type="button" id="btn-rail-explode" class="rail-circle-btn" title="${t.dock.explodedView}">◫</button>
          </div>

          <div id="dim-title-block" class="dim-title-block hidden" aria-label="SP81515010 Drawing Title Block">
            <div class="dim-tb-head">
              <span id="dim-tb-doc" class="dim-tb-doc">${t.dimTitleBlock.docTitle}</span>
              <span id="dim-tb-badge" class="dim-tb-badge">${t.dimTitleBlock.verifiedTag}</span>
            </div>
            <div class="dim-tb-lines">
              <div id="dim-tb-belt" class="dim-tb-line">${t.dimTitleBlock.beltLine}</div>
              <div id="dim-tb-gauge" class="dim-tb-line">${t.dimTitleBlock.gaugeLine}</div>
              <div id="dim-tb-drive" class="dim-tb-line">${t.dimTitleBlock.driveLine}</div>
            </div>
          </div>

          <div id="thermal-legend" class="thermal-legend hidden">
            <span style="color:#dc2626">260°C</span>
            <div class="thermal-bar"></div>
            <span style="color:#007aff">20°C</span>
          </div>

          <div id="health-legend" class="health-legend hidden">
            <div class="hl-cap hl-cap-good">
              <span class="hl-pct">100%</span>
              <span id="lbl-hl-good" class="hl-lbl">${t.display.healthGood}</span>
            </div>
            <div class="health-bar"></div>
            <div class="hl-cap hl-cap-crit">
              <span id="lbl-hl-crit" class="hl-lbl">${t.display.healthCritical}</span>
              <span class="hl-pct">0%</span>
            </div>
          </div>

          <!-- 3-Card Clean Executive Bottom Dashboard (Reference Layout) -->
          <div class="dash-deck" id="ctrl-bar">
            <!-- CARD 1: Process Monitoring -->
            <div class="dash-card">
              <div class="dc-head">
                <span id="lbl-dash-proc-title" class="dc-title">${isId ? 'Monitoring Proses' : 'Process Monitoring'}</span>
                <button type="button" id="btn-card-process" class="card-arrow-btn" title="${t.tabs.display}">↗</button>
              </div>
              <div class="dc-proc-hero">
                <div class="dc-big-num"><span id="tel-flow">115</span><small>t/h</small></div>
                <div class="dc-proc-actions">
                  <button type="button" id="dock-btn-run" class="run-btn running">${t.dock.stop}</button>
                  <button type="button" id="dock-btn-shuttle" class="dock-chip-btn">${t.dock.shuttleOff}</button>
                  <button type="button" id="dock-btn-dir" class="dock-chip-btn">${t.dock.fwd}</button>
                </div>
              </div>
              <div class="dc-grad-slider-wrap">
                <div class="dc-slider-meta">
                  <span><span class="dot-o"></span><span id="lbl-cb-speed">${t.dock.beltSpeed}</span> <strong id="lbl-speed-dock">1.25</strong> m/s</span>
                  <span><span class="dot-b"></span><span id="lbl-cb-explode">${t.dock.explodedView}</span> <strong id="lbl-explode-dock">0%</strong></span>
                </div>
                <div class="dc-dual-sliders">
                  <input type="range" id="rng-speed-dock" class="grad-range" min="0" max="2.5" step="0.05" value="1.25" title="${t.dock.beltSpeed}" />
                  <input type="range" id="rng-explode-dock" class="grad-range grad-range-blue" min="0" max="100" value="0" title="${t.dock.explodedView}" />
                </div>
                <strong id="lbl-speed-slider" style="display:none">1.25</strong>
              </div>
              <div class="dc-insight-pill">
                <span class="dc-spark">✦</span>
                <span id="dash-insight-text" class="dc-insight-txt">${isId ? 'Sistem beroperasi normal · Aliran batch stabil' : 'System nominal · Batch flow stable'}</span>
                <span id="sim-clock" class="clock-readout">${this.lang === 'id' ? '0.0 jam' : '0.0 h'}</span>
              </div>
            </div>

            <!-- CARD 2: Predictive Maintenance -->
            <div class="dash-card dash-card-center">
              <div class="dc-head">
                <span id="lbl-dash-maint-title" class="dc-title">${isId ? 'Perawatan Prediktif' : 'Predictive Maintenance'}</span>
                <button type="button" id="btn-card-maint" class="card-arrow-btn" title="${t.tabs.breakdown}">↗</button>
              </div>
              <div class="dc-arc-wrap">
                <svg id="dash-arc-svg" class="dc-arc-svg" viewBox="0 0 160 88" aria-hidden="true">
                  ${arcTicks}
                </svg>
                <div class="dc-arc-center">
                  <div id="dash-risk-pct" class="dc-arc-val">8%</div>
                  <div id="lbl-dash-risk-sub" class="dc-arc-sub">${isId ? 'Risiko Kegagalan' : 'Failure Risk'}</div>
                </div>
              </div>
              <div class="dc-maint-foot">
                <div class="dc-mf-col">
                  <span id="lbl-dash-est-k" class="dc-mf-k">${isId ? 'Est. Perawatan' : 'Est. Maintenance'}</span>
                  <strong id="dash-est-maint" class="dc-mf-v">±180 ${isId ? 'hari' : 'days'}</strong>
                </div>
                <div class="dc-mf-col">
                  <span id="lbl-dash-prob-k" class="dc-mf-k">${isId ? 'Prob. Gangguan' : 'Failure Probability'}</span>
                  <strong id="dash-fail-prob" class="dc-mf-v">8%</strong>
                </div>
              </div>
            </div>

            <!-- CARD 3: Status -->
            <div class="dash-card">
              <div class="dc-head">
                <span id="lbl-dash-stat-title" class="dc-title">Status</span>
                <span id="tel-fault-pill" class="status-dot-pill ok"><span class="sd-dot"></span><span id="tel-fault-txt">${t.tel.healthy}</span></span>
              </div>
              <div id="dash-status-matrix" class="dc-matrix">${matrixCols}</div>
              <div class="dc-stat-rows">
                <div class="dc-stat-row"><span id="lbl-dash-temp-k" class="dc-sk">${isId ? 'Suhu Sabuk' : 'Temperature'}</span><span id="dash-stat-temp" class="dc-sv">52°C</span></div>
                <div class="dc-stat-row"><span id="lbl-dash-te-k" class="dc-sk">${isId ? 'Tegangan' : 'Tension'}</span><span id="tel-te" class="dc-sv">0.81 kN</span></div>
                <div class="dc-stat-row"><span id="lbl-dash-pwr-k" class="dc-sk">${isId ? 'Daya Motor' : 'Motor Power'}</span><span id="tel-pwr" class="dc-sv">1.16 kW</span></div>
                <div class="dc-stat-row"><span id="lbl-dash-vib-k" class="dc-sk">${isId ? 'Getaran' : 'Vibration'}</span><span id="tel-vib" class="dc-sv">1.7 mm/s</span></div>
              </div>
              <span id="tel-slip" style="display:none">0.0%</span>
            </div>
          </div>

          <div id="sop-story-card" class="sop-story-card hidden"></div>
          <div id="sop-dock" class="sop-dock hidden"></div>
        </div>

        <aside class="workbench">
          <div class="wb-header">
            <div class="wb-tabs">
              <button type="button" class="wb-tab active" data-wbtab="parts"><span id="lbl-tab-parts">${t.tabs.parts}</span> <span class="wb-count">${CONVEYOR_PARTS.length}</span></button>
              <button type="button" class="wb-tab" data-wbtab="breakdown"><span id="lbl-tab-breakdown">${t.tabs.breakdown}</span></button>
              <button type="button" class="wb-tab" data-wbtab="display"><span id="lbl-tab-display">${t.tabs.display}</span></button>
            </div>
          </div>

          <!-- TAB 1: PARTS DIRECTORY & INSPECTOR (UNIFIED WITH TEKA & ROTEX) -->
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

          <!-- TAB 2: BREAKDOWN SIMULATOR -->
          <div class="wb-pane" id="wbpane-breakdown" style="display:none">
            <div class="settings-scroll">
              <div class="wb-action-row">
                <button type="button" id="btn-interlock" class="tac-btn warn">${t.breakdown.modeObserve}</button>
                <button type="button" id="btn-focus-fault" class="tac-btn accent">${t.breakdown.focusFault}</button>
              </div>

              <div id="lbl-bd-select" class="opt-title">${t.breakdown.selectTitle}</div>
              <div id="fault-grid" class="fault-grid"></div>
              <div id="fault-controls-box" class="wb-box"></div>

              <div class="wb-box">
                <div class="wb-box-head">
                  <span id="lbl-bd-diag" class="wb-box-title">${t.breakdown.liveDiagnosis}</span>
                  <span id="diag-badge" class="diag-badge">${t.breakdown.badgeNominal}</span>
                </div>
                <div id="diag-metrics" style="display:flex;flex-direction:column;gap:5px"></div>
              </div>

              <div id="impact-card" class="wb-box impact-card">
                <div class="wb-box-head">
                  <span id="lbl-bd-impact" class="wb-box-title">${t.breakdown.impactTitle}</span>
                  <span id="impact-risk-badge" class="risk-badge risk-low">NORMAL</span>
                </div>
                <div id="impact-body"></div>
              </div>
            </div>
          </div>

          <!-- TAB 3: DISPLAY, APPEARANCE & ENVIRONMENT -->
          <div class="wb-pane" id="wbpane-display" style="display:none">
            <div class="settings-scroll">
              <div class="opt-group">
                <div id="lbl-disp-view" class="opt-title">${t.display.viewAndExplode}</div>
                <div class="seg-row seg-row-4">
                  <button type="button" data-mode="realistic" class="active">${t.modes.realistic}</button>
                  <button type="button" data-mode="thermal">${t.modes.thermal}</button>
                  <button type="button" data-mode="health">${t.modes.health}</button>
                  <button type="button" data-mode="xray">${t.modes.xray}</button>
                </div>
                <label class="wb-slider-row">
                  <span><span id="lbl-disp-explode">${t.display.explode}</span> <strong id="lbl-explode">0%</strong></span>
                  <input type="range" id="rng-explode" min="0" max="100" value="0" />
                </label>
              </div>

              <div class="opt-group">
                <div id="lbl-disp-app" class="opt-title">${t.display.appearanceQuality}</div>
                <label class="select-row">
                  <span id="lbl-disp-paint">${t.display.paintFinish}</span>
                  <select id="sel-paint">
                    <option id="opt-paint-orange" value="teka_classic" selected>${t.display.paintOrange}</option>
                    <option id="opt-paint-grey" value="teka_modern">${t.display.paintGrey}</option>
                    <option id="opt-paint-blue" value="plant_blue">${t.display.paintBlue}</option>
                  </select>
                </label>
                <label class="select-row">
                  <span id="lbl-disp-shadow">${t.display.shadowQuality}</span>
                  <select id="sel-quality">
                    <option id="opt-q-eco" value="eco">${t.display.shadowEco}</option>
                    <option id="opt-q-bal" value="balanced" selected>${t.display.shadowBalanced}</option>
                    <option id="opt-q-high" value="high">${t.display.shadowHigh}</option>
                  </select>
                </label>
                <label class="chk-row"><input type="checkbox" id="chk-pins" checked /><span id="lbl-disp-pins">${t.display.showPins}</span></label>
                <label class="chk-row"><input type="checkbox" id="chk-dims" /><span id="lbl-disp-dims">${t.display.showDims}</span></label>
              </div>

              <div class="opt-group">
                <div id="lbl-disp-env" class="opt-title">${t.display.processEnv}</div>
                <div class="wb-slider-block">
                  <div class="wb-slider-head"><span id="lbl-sl-feed">${t.display.feedRate}</span><strong id="val-feed" class="mono">115 t/h</strong></div>
                  <input id="sl-feed" type="range" min="20" max="150" step="5" value="115" />
                </div>
                <div class="wb-slider-block">
                  <div class="wb-slider-head"><span id="lbl-sl-cullet">${t.display.culletRatio}</span><strong id="val-cullet" class="mono">30% ${t.display.culletUnit}</strong></div>
                  <input id="sl-cullet" type="range" min="0" max="70" step="5" value="30" />
                </div>
                <div class="wb-slider-block">
                  <div class="wb-slider-head"><span id="lbl-sl-mtemp">${t.display.materialTemp}</span><strong id="val-mtemp" class="mono">80°C</strong></div>
                  <input id="sl-mtemp" type="range" min="20" max="180" step="1" value="80" />
                </div>
                <div class="wb-slider-block">
                  <div class="wb-slider-head"><span id="lbl-sl-rtemp">${t.display.roomTemp}</span><strong id="val-rtemp" class="mono">30°C</strong></div>
                  <input id="sl-rtemp" type="range" min="10" max="60" step="1" value="30" />
                </div>
                <div class="wb-slider-block">
                  <div class="wb-slider-head"><span id="lbl-sl-moist">${t.display.materialMoisture}</span><strong id="val-moist" class="mono">0.8%</strong></div>
                  <input id="sl-moist" type="range" min="0" max="25" step="0.2" value="0.8" />
                </div>
                <div class="wb-slider-block">
                  <div class="wb-slider-head"><span id="lbl-sl-humid">${t.display.ambientHumidity}</span><strong id="val-humid" class="mono">60%</strong></div>
                  <input id="sl-humid" type="range" min="15" max="95" step="1" value="60" />
                </div>
              </div>

              <div class="opt-group">
                <div id="lbl-disp-time" class="opt-title">${t.display.timeAccel}</div>
                <div class="grid-4">
                  <button type="button" data-ts="1" class="ts-btn tac-btn active">1×</button>
                  <button type="button" data-ts="100" class="ts-btn tac-btn">100×</button>
                  <button type="button" data-ts="2000" class="ts-btn tac-btn">2000×</button>
                  <button type="button" data-ts="15000" class="ts-btn tac-btn">15000×</button>
                </div>
                <div class="wb-box" style="margin-top:4px">
                  <div class="diag-row"><span id="lbl-env-dew" style="color:var(--ink-muted)">${t.display.dewPoint}</span><strong id="env-dew">21.3°C</strong></div>
                  <div class="diag-row"><span id="lbl-env-cb" style="color:var(--ink-muted)">${t.display.carrybackThreshold}</span><span id="val-env-cb">${t.display.carrybackValue}</span></div>
                  <div class="diag-row"><span id="lbl-env-ep" style="color:var(--ink-muted)">${t.display.ep200Limit}</span><strong id="val-env-ep">${t.display.ep200Value}</strong></div>
                </div>
                <button type="button" id="btn-reset-wear" class="small-btn" style="width:100%;padding:7px">${t.display.resetWear}</button>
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
    this.dimsBtnEl = this.root.querySelector('#btn-dims-toggle')!;
    this.dimsChkEl = this.root.querySelector('#chk-dims')!;
    this.dimLegendEl = this.root.querySelector('#dim-legend-badge')!;
    this.dimTitleBlockEl = this.root.querySelector('#dim-title-block')!;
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
      this.tooltipEl.textContent = `${sp.pin}. ${this.getPartCopy(sp).name}`;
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
    this.root.querySelectorAll<HTMLButtonElement>('[data-lang]').forEach((btn) => {
      btn.addEventListener('click', () => {
        setLang(btn.dataset.lang as Lang);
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
    this.dimsBtnEl.addEventListener('click', () => this.setDimensionsVisible(!this.dimsVisible));
    this.dimsChkEl.addEventListener('change', () => this.setDimensionsVisible(this.dimsChkEl.checked));
    this.root.querySelectorAll<HTMLButtonElement>('[data-dim-level]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.setDimensionLevel(btn.dataset.dimLevel as DimensionLevel);
      });
    });
    this.root.querySelectorAll<HTMLButtonElement>('[data-dim-group]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.setDimensionGroup(btn.dataset.dimGroup as DimensionGroup);
      });
    });

    this.root.querySelector('#btn-wb-expand')?.addEventListener('click', () => {
      this.setWorkbenchCollapsed(!this.wbCollapsed);
    });

    // Reference-style Card Arrow & Right-Edge Studio Rail Controls
    this.root.querySelector('#btn-card-details')?.addEventListener('click', () => {
      this.setWorkbenchCollapsed(false);
      this.setWorkbenchTab('parts');
    });
    this.root.querySelector('#btn-card-process')?.addEventListener('click', () => {
      this.setWorkbenchCollapsed(false);
      this.setWorkbenchTab('display');
    });
    this.root.querySelector('#btn-card-maint')?.addEventListener('click', () => {
      this.setWorkbenchCollapsed(false);
      this.setWorkbenchTab('breakdown');
    });
    this.root.querySelector('#btn-rail-reset')?.addEventListener('click', () => {
      this.applyCameraPreset('iso');
    });
    this.root.querySelector('#btn-rail-zoomin')?.addEventListener('click', () => {
      this.studio.zoomBy(0.8);
    });
    this.root.querySelector('#btn-rail-zoomout')?.addEventListener('click', () => {
      this.studio.zoomBy(1.25);
    });
    this.root.querySelector('#btn-rail-explode')?.addEventListener('click', () => {
      const next = this.conveyor.explodeRatio > 0.1 ? 0 : 75;
      this.conveyor.explodeRatio = next / 100;
      const dEl = this.root.querySelector('#rng-explode-dock') as HTMLInputElement | null;
      const pEl = this.root.querySelector('#rng-explode') as HTMLInputElement | null;
      if (dEl) dEl.value = String(next);
      if (pEl) pEl.value = String(next);
      const ld = this.root.querySelector('#lbl-explode-dock');
      const lp = this.root.querySelector('#lbl-explode');
      if (ld) ld.textContent = `${next}%`;
      if (lp) lp.textContent = `${next}%`;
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
      dirBtn.textContent = this.conveyor.env.beltDir > 0 ? this.t.dock.fwd : this.t.dock.rev;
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
      const el = document.getElementById(id) as HTMLInputElement | null;
      if (!el) return;
      el.value = String(this.conveyor.env[key]);
      const vElInit = document.getElementById(vid);
      if (vElInit) vElInit.textContent = fmt(this.conveyor.env[key]);
      el.addEventListener('input', () => {
        const val = parseFloat(el.value);
        this.conveyor.env[key] = val;
        const vEl = document.getElementById(vid);
        if (vEl) vEl.textContent = fmt(val);
        if (key === 'feedRate') {
          const flowEl = document.getElementById('tel-flow');
          if (flowEl) flowEl.textContent = `${val} t/h`;
        }
        if (key === 'roomTemp' || key === 'humidity') {
          this.updateDewPointReadout();
        }
        this.refreshPartLiveStats();
        this.updateDiagnosisCard();
      });
    };
    bindSl('sl-feed', 'feedRate', 'val-feed', (v) => `${v} t/h`);
    bindSl('sl-cullet', 'culletRatio', 'val-cullet', (v) => `${v}% ${this.t.display.culletUnit}`);
    bindSl('sl-mtemp', 'matTemp', 'val-mtemp', (v) => `${v}°C`);
    bindSl('sl-rtemp', 'roomTemp', 'val-rtemp', (v) => `${v}°C`);
    bindSl('sl-moist', 'moisture', 'val-moist', (v) => `${v.toFixed(1)}%`);
    bindSl('sl-humid', 'humidity', 'val-humid', (v) => `${v}%`);
    this.updateDewPointReadout();

    this.root.querySelectorAll<HTMLButtonElement>('.ts-btn').forEach((b) => {
      b.addEventListener('click', () => {
        this.conveyor.env.timeScale = parseInt(b.dataset.ts || '1', 10);
        this.root.querySelectorAll<HTMLButtonElement>('.ts-btn').forEach((x) => x.classList.toggle('active', x === b));
        this.refreshPartLiveStats();
      });
    });

    this.root.querySelector('#btn-reset-wear')?.addEventListener('click', () => {
      this.conveyor.resetWear();
      this.updateSimClockReadout(0);
      this.refreshPartLiveStats();
      this.updateDiagnosisCard();
    });

    this.root.querySelector('#btn-interlock')?.addEventListener('click', (e) => {
      this.conveyor.faults.autoTrip = !this.conveyor.faults.autoTrip;
      const btn = e.currentTarget as HTMLButtonElement;
      btn.textContent = this.conveyor.faults.autoTrip ? this.t.breakdown.modeAutoTrip : this.t.breakdown.modeObserve;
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
      } else if (e.key.toLowerCase() === 'd') {
        this.setDimensionsVisible(!this.dimsVisible);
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
    this.runBtnEl.textContent = running ? this.t.dock.stop : this.t.dock.run;
    this.runBtnEl.classList.toggle('running', running);
  }

  private syncShuttleButtons(): void {
    const on = this.conveyor.env.isShuttling;
    this.shuttleBtnEl.textContent = on ? this.t.dock.shuttleOn : this.t.dock.shuttleOff;
    this.shuttleBtnEl.classList.toggle('active', on);
  }

  private setPinsVisible(visible: boolean): void {
    this.pinsVisible = visible;
    this.pinsBtnEl.classList.toggle('active', visible);
    const lbl = this.root.querySelector('#lbl-pins-btn');
    if (lbl) lbl.textContent = visible ? this.t.pinsOn : this.t.pinsOff;
    this.pinsChkEl.checked = visible;
    this.studio.setPinsVisible(visible);
  }

  private setDimensionsVisible(visible: boolean): void {
    if (visible === this.dimsVisible) return;
    this.dimsVisible = visible;
    this.dimsBtnEl.classList.toggle('active', visible);
    const lbl = this.root.querySelector('#lbl-dims-btn');
    if (lbl) lbl.textContent = visible ? this.t.dimsOn : this.t.dimsOff;
    this.dimsChkEl.checked = visible;
    this.dimLegendEl.classList.toggle('hidden', !visible);
    this.dimTitleBlockEl.classList.toggle('hidden', !visible || this.sopFullscreenActive);
    if (visible) {
      this.pinsBeforeDims = this.pinsVisible;
      if (this.pinsVisible) this.setPinsVisible(false);
    } else if (this.pinsBeforeDims) {
      this.setPinsVisible(true);
    }
    this.conveyor.setDimensionLevel(this.dimLevel);
    this.conveyor.setDimensionGroup(this.dimGroup);
    this.conveyor.setDimensionsVisible(visible);
    this.studio.refreshLabels();
  }

  private setDimensionLevel(level: DimensionLevel): void {
    this.dimLevel = level;
    this.root.querySelectorAll<HTMLButtonElement>('[data-dim-level]').forEach((b) => {
      b.classList.toggle('active', b.dataset.dimLevel === level);
    });
    this.conveyor.setDimensionLevel(level);
    this.studio.refreshLabels();
  }

  private setDimensionGroup(group: DimensionGroup): void {
    this.dimGroup = group;
    this.root.querySelectorAll<HTMLButtonElement>('[data-dim-group]').forEach((b) => {
      b.classList.toggle('active', b.dataset.dimGroup === group);
    });
    this.conveyor.setDimensionGroup(group);
    this.studio.refreshLabels();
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
        <span class="dir-active-name">${this.getPartCopy(part).name}</span>
      </span>
      <span class="dir-active-cta">${this.t.detailsCta}</span>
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
    document.getElementById('health-legend')?.classList.toggle('hidden', mode !== 'health');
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
        (p) => {
          if (p.category !== cat) return false;
          if (!this.searchTerm) return true;
          const loc = this.getPartCopy(p);
          return (
            p.name.toLowerCase().includes(this.searchTerm) ||
            loc.name.toLowerCase().includes(this.searchTerm) ||
            p.material.toLowerCase().includes(this.searchTerm) ||
            p.props.toLowerCase().includes(this.searchTerm) ||
            p.summary.toLowerCase().includes(this.searchTerm) ||
            loc.summary.toLowerCase().includes(this.searchTerm)
          );
        }
      );
      if (items.length === 0) continue;
      html.push(`<div class="cat-header">${this.t.catHeaders[cat] ?? CATEGORY_LABELS[cat]}</div>`);
      for (const p of items) {
        const active = p.id === this.selectedId ? 'active' : '';
        html.push(`
          <button type="button" class="part-item ${active}" data-partid="${p.id}">
            <span class="num">${String(p.pin).padStart(2, '0')}</span>
            <span class="label">${this.getPartCopy(p).name}</span>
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
    const t = this.t;
    if (!part) {
      this.inspectorEl.innerHTML = `
        <div class="insp-empty">
          ${t.inspEmpty}
        </div>
      `;
      return;
    }

    const isIsolated = this.isolatedId === part.id;
    const st = this.conveyor.partState[part.id];
    const partIdx = CONVEYOR_PARTS.findIndex((p) => p.id === part.id);
    const loc = this.getPartCopy(part);
    const stepCount = getSopSteps(part.id).length;

    this.inspectorEl.innerHTML = `
      <div class="insp-nav">
        <button type="button" id="btn-back-parts" class="insp-back-btn">${t.allPartsBack}</button>
        <div class="insp-step-group">
          <button type="button" id="btn-prev-part" class="insp-nav-arrow" title="${t.prevTitle}">&#8249;</button>
          <span class="insp-pos-label">${partIdx + 1} / ${CONVEYOR_PARTS.length}</span>
          <button type="button" id="btn-next-part" class="insp-nav-arrow" title="${t.nextTitle}">&#8250;</button>
        </div>
      </div>

      <div class="insp-top">
        <div class="insp-hero-card">
          <div class="insp-header">
            <div class="insp-callout">${part.pin}</div>
            <div class="insp-titles">
              <span class="insp-cat">${t.catHeaders[part.category] ?? CATEGORY_LABELS[part.category]}</span>
              <h2>${loc.name}</h2>
              <div class="manual-ref">${translateManualRef(part.manualRef, this.lang)}</div>
            </div>
          </div>

          <div class="insp-actions">
            <button type="button" id="btn-focus-part" class="small-btn primary">${t.focusView}</button>
            <button type="button" id="btn-isolate-part" class="small-btn ${isIsolated ? 'active' : ''}">
              ${isIsolated ? t.showAll : t.isolate}
            </button>
          </div>
          <button type="button" id="btn-start-sop" class="sop-launch-btn ${this.conveyor.sop.active && this.conveyor.sop.partId === part.id ? 'active' : ''}">
            <span class="sop-launch-dot"></span>
            <span>${this.conveyor.sop.active && this.conveyor.sop.partId === part.id ? t.sopActiveBtn : t.sopLaunchBtn}</span>
            <span class="sop-trial-tag">${t.sopCrewSteps(stepCount)}</span>
          </button>
        </div>

        <div class="sub-tabs">
          <button type="button" class="sub-tab ${this.subTab === 'specs' ? 'active' : ''}" data-rtab="specs">${t.subTabs.specs}</button>
          <button type="button" class="sub-tab ${this.subTab === 'service' ? 'active' : ''}" data-rtab="service">${t.subTabs.service}</button>
        </div>
      </div>

      <div class="insp-body">
        ${
          this.subTab === 'specs'
            ? `
              <div class="insp-section-label">${t.overview}</div>
              <div class="insp-summary-card">
                <p class="insp-summary">${loc.summary}</p>
              </div>
              <div class="grid-2">
                <div class="metric-card">
                  <div class="metric-label">${t.liveTemp}</div>
                  <div id="pi-temp" class="metric-val">${st.temp.toFixed(1)} °C</div>
                  <div class="metric-sub">${t.limitLabel(part.maxTemp)}</div>
                </div>
                <div class="metric-card">
                  <div class="metric-label">${t.estLifeLeft}</div>
                  <div id="pi-life" class="metric-val" style="color:var(--ok)">${st.lifeH.toLocaleString()} ${this.lang === 'id' ? 'jam' : 'h'}</div>
                  <div id="pi-wear-line" class="metric-sub">${t.wearCorrLine(st.wear, st.corrosion)}</div>
                </div>
              </div>
              <div class="insp-section-label">${t.techSpecs}</div>
              <dl class="specs-table">
                ${part.specs.map((s) => `<dt>${translateSpecLabel(s.label, this.lang)}</dt><dd>${translateSpecValue(s.value, this.lang)}</dd>`).join('')}
              </dl>
            `
            : `
              <div class="insp-section-label">${t.maintChecklist}</div>
              <div class="maint-card">
                <ul class="maint-list">
                  ${loc.maintenance.map((m) => `<li>${m}</li>`).join('')}
                </ul>
              </div>
              <div class="safety-box">
                <strong>${t.safetyProtocol}</strong>
                <p>${loc.safetyNote}</p>
              </div>
              <div class="insp-section-label" style="margin-top:8px">${t.sopSectionTitle(stepCount)}</div>
              <div class="maint-card sop-preview-card">
                <div class="sop-preview-btns">
                  <button type="button" id="btn-sop-auto" class="small-btn primary">${t.watchAutoDemo}</button>
                  <button type="button" id="btn-sop-guided" class="small-btn">${t.interactiveMode}</button>
                </div>
                <ol class="sop-mini-steps">
                  ${getSopSteps(part.id)
                    .map((stItem) => {
                      const locStep = getLocalizedSopStep(part.id, stItem, this.lang);
                      return `<li><strong>${locStep.shortLabel}:</strong> ${locStep.title}</li>`;
                    })
                    .join('')}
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
        this.dimLegendEl.classList.toggle('hidden', !this.dimsVisible);
        this.dimTitleBlockEl.classList.toggle('hidden', !this.dimsVisible);
        this.studio.refreshLabels();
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
      this.dimLegendEl.classList.add('hidden');
      this.dimTitleBlockEl.classList.add('hidden');
      window.setTimeout(() => this.studio.handleResize(), 260);
    }

    this.ctrlBarEl.classList.add('hidden');
    this.sopDockEl.classList.remove('hidden');
    this.sopStoryEl.classList.remove('hidden');

    const domKey = `${this.lang}|${snap.partId}|${snap.started}|${snap.stepIndex}|${snap.playing}|${snap.mode}|${snap.speedMult}|${snap.awaitingUserAction}|${snap.completed}|${this.sopAutoCam}|${this.wbCollapsed}`;
    if (domKey !== this.lastSopDomKey) {
      this.lastSopDomKey = domKey;
      const tSop = this.t.sop;
      const stepsList = getSopSteps(snap.partId).map((item) => getLocalizedSopStep(snap.partId, item, this.lang));
      const partHeading = this.lang === 'id' ? SOP_HEADLINE_ID[snap.partId] : PART_SOP_META[snap.partId].headline;
      const st = getLocalizedSopStep(snap.partId, snap.step, this.lang);
      const primaryLabel = !snap.started
        ? tSop.startSopBtn
        : snap.completed
          ? tSop.replaySopBtn
          : snap.mode === 'interactive' && snap.awaitingUserAction
            ? st.actionLabel
            : snap.playing
              ? tSop.pauseBtn
              : tSop.playStepBtn;

      this.sopStoryEl.innerHTML = !snap.started
        ? `
          <div class="sop-story-head">
            <span class="sop-story-badge">${tSop.stagedBadge}</span>
            <span class="sop-story-step">${tSop.readyLabel}</span>
          </div>
          <h3 class="sop-story-title">${partHeading}</h3>
          <p class="sop-story-desc">
            ${tSop.stagedDesc}
          </p>
          <button type="button" id="sop-story-start-btn" class="sop-primary-btn pulse" style="width:100%;padding:9px 14px">
            ${tSop.startCrewBtn}
          </button>
        `
        : `
          <div class="sop-story-head">
            <span class="sop-story-badge">${st.phaseTag}</span>
            <span class="sop-story-step">${tSop.stepWord} ${String(snap.stepIndex + 1).padStart(2, '0')} / ${String(snap.totalSteps).padStart(2, '0')}</span>
          </div>
          <h3 class="sop-story-title">${st.title}</h3>
          <p class="sop-story-desc">${st.description}</p>
          <div class="sop-story-grid">
            <div class="sop-story-cell">
              <span class="sop-story-k">${tSop.toolsLabel}</span>
              <strong class="sop-story-v">${st.tools.join(', ')}</strong>
            </div>
            <div class="sop-story-cell">
              <span class="sop-story-k">${tSop.specLabel}</span>
              <strong class="sop-story-v mono">${st.torqueSpec}</strong>
            </div>
          </div>
          <div class="sop-story-safety">
            <span class="sop-safety-label">${tSop.safetyLabel}</span>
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
              <button type="button" data-sop-mode="auto" class="${snap.mode === 'auto' ? 'active' : ''}">${tSop.autoMode}</button>
              <button type="button" data-sop-mode="interactive" class="${snap.mode === 'interactive' ? 'active' : ''}">${tSop.interactiveMode}</button>
            </div>
            <button type="button" id="sop-btn-speed" class="sop-chip">${snap.speedMult}×</button>
            <button type="button" id="sop-btn-cam" class="sop-chip ${this.sopAutoCam ? 'active' : ''}" title="${tSop.autoCamTitle}">${tSop.autoCam}</button>
            <button type="button" id="sop-btn-panel" class="sop-chip ${!this.wbCollapsed ? 'active' : ''}" title="${tSop.panelTitle}">${tSop.panelBtn}</button>
          </div>

          <div class="sop-controls-col">
            <button type="button" id="sop-btn-prev" class="sop-nav-btn" ${!snap.started || snap.stepIndex === 0 ? 'disabled' : ''}>${tSop.prevBtn}</button>
            <button type="button" id="sop-btn-primary" class="sop-primary-btn ${!snap.started || (snap.awaitingUserAction && snap.mode === 'interactive') ? 'pulse' : ''}">${primaryLabel}</button>
            <button type="button" id="sop-btn-next" class="sop-nav-btn" ${snap.started && snap.stepIndex === snap.totalSteps - 1 ? 'disabled' : ''}>${tSop.nextBtn}</button>
            <button type="button" id="sop-btn-exit" class="sop-exit-btn" title="${tSop.exitTitle}">${tSop.exitBtn}</button>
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
    if (lEl) lEl.textContent = `${st.lifeH.toLocaleString()} ${this.lang === 'id' ? 'jam' : 'h'}`;
    if (wEl) wEl.textContent = this.t.wearCorrLine(st.wear, st.corrosion);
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
    this.updateImpactCard();
  }

  private renderFaultGrid(): void {
    const faultGrid = document.getElementById('fault-grid');
    if (!faultGrid) return;
    faultGrid.innerHTML = '';
    FAULT_META.forEach((fm) => {
      const isAct = this.conveyor.faults.active === fm.id;
      const isHealthy = fm.id === 'healthy';
      const fCopy = this.getFaultCopy(fm.id);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'fault-btn' + (isAct ? (isHealthy ? ' active-healthy' : ' active-fault') : '');
      btn.innerHTML = `
        <div class="fault-left">
          <span class="fault-dot"></span>
          <div>
            <div class="fault-title">${fCopy.label}</div>
            <div class="fault-sub">${fCopy.sub}</div>
          </div>
        </div>
        ${isAct ? `<span class="fault-tag">${this.t.breakdown.activeTag}</span>` : ''}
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

    const isId = this.lang === 'id';
    if (f === 'healthy') {
      box.innerHTML = `<div style="font-size:11px;color:var(--ok);line-height:1.45">${this.t.breakdown.healthySummary}</div>`;
    } else if (f === 'jam') {
      box.innerHTML = `
        <div class="wb-box-title" style="color:#ea580c">${isId ? 'Carry Roller Aus &amp; Macet' : 'Worn &amp; Jammed Carry Roller'}</div>
        <div class="grid-2">
          <select id="ctrl-jam-st" class="wb-select">
            ${Array.from({ length: 9 }, (_, i) => `<option value="${i}" ${faults.jam.st === i ? 'selected' : ''}>${isId ? `Stasiun #${i + 1}` : `Station #${i + 1}`}</option>`).join('')}
          </select>
          <select id="ctrl-jam-rol" class="wb-select">
            <option value="0" ${faults.jam.rol === 0 ? 'selected' : ''}>${isId ? 'Roller Tengah' : 'Center Roll'}</option>
            <option value="1" ${faults.jam.rol === 1 ? 'selected' : ''}>${isId ? 'Sayap Kiri (-Z)' : 'Left Wing (-Z)'}</option>
            <option value="2" ${faults.jam.rol === 2 ? 'selected' : ''}>${isId ? 'Sayap Kanan (+Z)' : 'Right Wing (+Z)'}</option>
          </select>
        </div>
        <div class="wb-slider-block">
          <div class="wb-slider-head"><span>${isId ? 'Tingkat Keausan Rata' : 'Flat-Chord Wear Severity'}</span><strong id="ctrl-jam-v" class="mono">${faults.jam.sev}%</strong></div>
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
        <div class="wb-box-title" style="color:var(--warn)">${isId ? 'Kerak Batch Keras di Rangka Bawah' : 'Hardened Batch on Bottom Steel'}</div>
        <select id="ctrl-hb-loc" class="wb-select">
          <option value="front" ${faults.hard_batch.bogie === 'front' ? 'selected' : ''}>${isId ? 'Palang Poros Depan (X = -2,0 m)' : 'Front Axle Crossbeam (X = -2.0 m)'}</option>
          <option value="rear" ${faults.hard_batch.bogie === 'rear' ? 'selected' : ''}>${isId ? 'Palang Poros Belakang (X = +2,0 m)' : 'Rear Axle Crossbeam (X = +2.0 m)'}</option>
        </select>
        <div class="wb-slider-block">
          <div class="wb-slider-head"><span>${isId ? 'Posisi Lateral (Z)' : 'Lateral Position (Z)'}</span><strong id="ctrl-hb-zv" class="mono">${faults.hard_batch.zMM} mm</strong></div>
          <input id="ctrl-hb-z" type="range" min="-280" max="280" step="10" value="${faults.hard_batch.zMM}" />
        </div>
        <div class="wb-slider-block">
          <div class="wb-slider-head"><span>${isId ? 'Ketebalan Kerak (≥50% Menyentuh)' : 'Buildup Severity (≥50% Contact)'}</span><strong id="ctrl-hb-sv" class="mono">${faults.hard_batch.sev}%</strong></div>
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
          <span class="wb-box-title">${isId ? 'Baut Ulir Take-Up Tail Pulley' : 'Tail Take-Up Adjuster Screws'}</span>
          <button type="button" id="ctrl-ts-q" class="plc-reset-btn" style="background:#0891b2">${isId ? 'Balik Arah' : 'Flip Skew'}</button>
        </div>
        <div class="wb-slider-block">
          <div class="wb-slider-head"><span>${isId ? 'Pengatur Kiri (-Z)' : 'Left Adjuster (-Z)'}</span><strong id="ctrl-ts-lv" class="mono">${faults.tail_skew.dxL} mm</strong></div>
          <input id="ctrl-ts-l" type="range" min="-40" max="40" step="2" value="${faults.tail_skew.dxL}" />
        </div>
        <div class="wb-slider-block">
          <div class="wb-slider-head"><span>${isId ? 'Pengatur Kanan (+Z)' : 'Right Adjuster (+Z)'}</span><strong id="ctrl-ts-rv" class="mono">${faults.tail_skew.dxR} mm</strong></div>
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
        <div class="wb-box-title" style="color:var(--warn)">${isId ? 'Head Pulley Aus (Crowned)' : 'Worn Head Pulley (Crowned)'}</div>
        <select id="ctrl-hw-p" class="wb-select">
          <option value="concave" ${faults.head_wear.profile === 'concave' ? 'selected' : ''}>${isId ? 'Aus Gundul &amp; Cekung di Tengah' : 'Bald &amp; Concave Center Groove'}</option>
          <option value="asym" ${faults.head_wear.profile === 'asym' ? 'selected' : ''}>${isId ? 'Aus Mahkota Tidak Simetris (Miring)' : 'Asymmetric Crown Wear (Taper)'}</option>
        </select>
        <div class="wb-slider-block">
          <div class="wb-slider-head"><span>${isId ? 'Keausan Mahkota &amp; Lagging' : 'Crown &amp; Lagging Wear'}</span><strong id="ctrl-hw-v" class="mono">${faults.head_wear.sev}%</strong></div>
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
        <div class="wb-box-title" style="color:var(--accent)">${isId ? 'Sabuk Meleset (Misalignment)' : 'General Belt Misalignment'}</div>
        <div class="grid-2">
          <button type="button" id="ctrl-mis-l" class="tac-btn ${faults.mis.dir < 0 ? 'active' : ''}">${isId ? 'Geser Kiri (-Z)' : 'Drift Left (-Z)'}</button>
          <button type="button" id="ctrl-mis-r" class="tac-btn ${faults.mis.dir > 0 ? 'active' : ''}">${isId ? 'Geser Kanan (+Z)' : 'Drift Right (+Z)'}</button>
        </div>
        <div class="wb-slider-block">
          <div class="wb-slider-head"><span>${isId ? 'Tingkat Pergeseran' : 'Offset Severity'}</span><strong id="ctrl-mis-v" class="mono">${faults.mis.sev}%</strong></div>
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
    } else if (f === 'skirt_ride') {
      box.innerHTML = `
        <div class="wb-box-title" style="color:var(--accent)">${isId ? 'Sabuk Naik ke Skirtboard' : 'Belt Climbing Skirtboard'}</div>
        <div class="grid-2">
          <button type="button" id="ctrl-sr-l" class="tac-btn ${faults.skirt_ride.dir < 0 ? 'active' : ''}">${isId ? 'Sisi Kiri (-Z)' : 'Left Side (-Z)'}</button>
          <button type="button" id="ctrl-sr-r" class="tac-btn ${faults.skirt_ride.dir > 0 ? 'active' : ''}">${isId ? 'Sisi Kanan (+Z)' : 'Right Side (+Z)'}</button>
        </div>
        <div class="wb-slider-block">
          <div class="wb-slider-head"><span>${isId ? 'Tingkat Kenaikan' : 'Climb Severity'}</span><strong id="ctrl-sr-v" class="mono">${faults.skirt_ride.sev}%</strong></div>
          <input id="ctrl-sr-sl" type="range" min="20" max="100" step="5" value="${faults.skirt_ride.sev}" />
        </div>`;
      (document.getElementById('ctrl-sr-l') as HTMLButtonElement).onclick = () => {
        faults.skirt_ride.dir = -1;
        this.renderContextualControls();
        const pose = this.conveyor.getFaultCameraPose();
        this.studio.flyTo(pose.pos, pose.tgt);
      };
      (document.getElementById('ctrl-sr-r') as HTMLButtonElement).onclick = () => {
        faults.skirt_ride.dir = 1;
        this.renderContextualControls();
        const pose = this.conveyor.getFaultCameraPose();
        this.studio.flyTo(pose.pos, pose.tgt);
      };
      (document.getElementById('ctrl-sr-sl') as HTMLInputElement).oninput = (e) => {
        faults.skirt_ride.sev = parseInt((e.target as HTMLInputElement).value, 10);
        document.getElementById('ctrl-sr-v')!.textContent = `${faults.skirt_ride.sev}%`;
      };
    } else if (f === 'wheel') {
      box.innerHTML = `
        <div class="wb-box-title" style="color:var(--warn)">${isId ? 'Roda Rel Aus (Ø240)' : 'Worn Rail Wheel (Ø240)'}</div>
        <select id="ctrl-wh-idx" class="wb-select">
          <option value="0" ${faults.wheel.idx === 0 ? 'selected' : ''}>${isId ? 'Roda Depan-Kiri' : 'Front-Left Wheel'}</option>
          <option value="1" ${faults.wheel.idx === 1 ? 'selected' : ''}>${isId ? 'Roda Depan-Kanan' : 'Front-Right Wheel'}</option>
          <option value="2" ${faults.wheel.idx === 2 ? 'selected' : ''}>${isId ? 'Roda Belakang-Kiri' : 'Rear-Left Wheel'}</option>
          <option value="3" ${faults.wheel.idx === 3 ? 'selected' : ''}>${isId ? 'Roda Belakang-Kanan' : 'Rear-Right Wheel'}</option>
        </select>
        <div class="wb-slider-block">
          <div class="wb-slider-head"><span>${isId ? 'Tingkat Flat-Spot' : 'Flat-Spot Severity'}</span><strong id="ctrl-wh-v" class="mono">${faults.wheel.sev}%</strong></div>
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
        <div class="wb-box-title" style="color:var(--warn)">${isId ? 'Rel Vignoles Aus (Sisi Dalam)' : 'Worn Vignoles Rail (Inner Side)'}</div>
        <select id="ctrl-rl-side" class="wb-select">
          <option value="both" ${faults.rail.side === 'both' ? 'selected' : ''}>${isId ? 'Kedua Rel Sisi Dalam (1.480 mm)' : 'Both Inner Rails (1480 mm)'}</option>
          <option value="left" ${faults.rail.side === 'left' ? 'selected' : ''}>${isId ? 'Rel Kiri Sisi Dalam (-Z)' : 'Left Rail Inner Side (-Z)'}</option>
          <option value="right" ${faults.rail.side === 'right' ? 'selected' : ''}>${isId ? 'Rel Kanan Sisi Dalam (+Z)' : 'Right Rail Inner Side (+Z)'}</option>
        </select>
        <div class="wb-slider-block">
          <div class="wb-slider-head"><span>${isId ? 'Tingkat Keausan Sisi Dalam' : 'Inner-Side Wear Severity'}</span><strong id="ctrl-rl-v" class="mono">${faults.rail.sev}%</strong></div>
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
        <div class="wb-box-title" style="color:#7c3aed">${isId ? 'Return Roller Dilepas' : 'Removed Return Roller(s)'}</div>
        <select id="ctrl-ret-p" class="wb-select">
          <option value="head" ${faults.ret.preset === 'head' ? 'selected' : ''}>${isId ? '#1 Return Roller Tensioner (X=-2,20 m)' : '#1 Tensioner Return Roller (X=-2.20 m)'}</option>
          <option value="mid" ${faults.ret.preset === 'mid' ? 'selected' : ''}>${isId ? '#2 Return Roller Tengah (X=-0,10 m)' : '#2 Center Return Roller (X=-0.10 m)'}</option>
          <option value="tail" ${faults.ret.preset === 'tail' ? 'selected' : ''}>${isId ? '#3 Return Roller Tail (X=+2,00 m)' : '#3 Tail Return Roller (X=+2.00 m)'}</option>
          <option value="all" ${faults.ret.preset === 'all' ? 'selected' : ''}>${isId ? 'Ketiga Return Roller Dilepas' : 'All 3 Return Rollers Removed'}</option>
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
      box.innerHTML = `<div style="font-size:11px;color:var(--ink-2);line-height:1.45">${
        isId
          ? 'Keempat roller pengarah vertikal Ø38×130 dilepas. Sabuk mengalami ayunan menyamping (snaking) tanpa penahan.'
          : 'All 4 small Ø38×130 vertical guide rollers removed. Belt undergoes unrestrained lateral snaking oscillation.'
      }</div>`;
    }
  }

  private updateDiagnosisCard(): void {
    const faults = this.conveyor.faults;
    const f = faults.active;
    const badge = document.getElementById('diag-badge');
    const metrics = document.getElementById('diag-metrics');
    if (!badge || !metrics) return;

    const badgeText =
      f === 'healthy'
        ? this.t.breakdown.badgeNominal
        : faults.plcTripped
          ? this.t.breakdown.badgeTrip
          : this.t.breakdown.badgeFault;
    if (badgeText !== this.lastDiagBadge) {
      this.lastDiagBadge = badgeText;
      badge.textContent = badgeText;
      badge.className = f === 'healthy' ? 'diag-badge' : 'diag-badge fault';
    }

    const isId = this.lang === 'id';
    let html = '';
    if (f === 'healthy') {
      html = `
        <div class="diag-row"><span style="color:var(--ink-muted)">${isId ? 'Getaran ISO 20816' : 'ISO 20816 Vib'}</span><span style="color:var(--ok)">${faults.vibRMS.toFixed(1)} mm/s (${isId ? 'Zona A' : 'Zone A'})</span></div>
        <div class="diag-row"><span style="color:var(--ink-muted)">${isId ? 'Kelurusan Sabuk' : 'Belt Tracking'}</span><span style="color:var(--ok)">${isId ? '0,0 mm Terpusat' : '0.0 mm Centered'}</span></div>`;
    } else if (f === 'jam') {
      html = `
        <div class="diag-row"><span style="color:var(--ink-muted)">${isId ? 'Suhu Roller' : 'Roller Temp'}</span><strong>${faults.jam.temp.toFixed(1)} °C</strong></div>
        <div class="diag-row"><span style="color:var(--ink-muted)">${isId ? 'Aus Rata' : 'Flat-Chord Wear'}</span><strong>${faults.jam.flatMM.toFixed(1)} mm</strong></div>
        <div class="diag-row"><span style="color:var(--ink-muted)">${isId ? 'Gaya Gesek' : 'Sliding Drag'}</span><span style="color:var(--accent)">+${faults.jam.dragN.toFixed(0)} N (${faults.jam.heatW.toFixed(0)} W)</span></div>`;
    } else if (f === 'hard_batch') {
      const hb = faults.hard_batch;
      html = `
        <div class="diag-row"><span style="color:var(--ink-muted)">${isId ? 'Kontak Sabuk' : 'Belt Contact'}</span><strong style="color:${hb.contacting ? 'var(--accent)' : 'var(--ok)'}">${hb.contacting ? `${isId ? 'MENGGORES' : 'SCRAPING'} (+${hb.penMM.toFixed(1)} mm)` : isId ? 'AMAN' : 'CLEAR'}</strong></div>
        <div class="diag-row"><span style="color:var(--ink-muted)">${isId ? 'Kedalaman Goresan' : 'Belt Gouge Depth'}</span><strong style="color:var(--accent)">${hb.gougeMM.toFixed(2)} mm</strong></div>
        <div class="diag-row"><span style="color:var(--ink-muted)">${isId ? 'Hambatan Gesek' : 'Scraping Drag'}</span><span>+${hb.dragN.toFixed(0)} N (${hb.heatW.toFixed(0)} W)</span></div>`;
    } else if (f === 'tail_skew') {
      html = `
        <div class="diag-row"><span style="color:var(--ink-muted)">${isId ? 'Kemiringan Pulley' : 'Pulley Yaw'}</span><strong>${faults.tail_skew.yawDeg.toFixed(2)}°</strong></div>
        <div class="diag-row"><span style="color:var(--ink-muted)">${isId ? 'Sakelar TRC' : 'TRC Switch'}</span><span>${faults.mis.trcDeg.toFixed(1)}°</span></div>
        <div style="font-size:10px;color:var(--ok);padding-top:4px;border-top:1px solid var(--wb-border)">${isId ? 'Saran' : 'Fix'}: ${faults.tail_skew.guideTxt}</div>`;
    } else if (f === 'head_wear') {
      html = `
        <div class="diag-row"><span style="color:var(--ink-muted)">${isId ? 'Koef. Lagging μ' : 'Lagging μ'}</span><strong>${faults.head_wear.mu.toFixed(2)} (Nom 0.38)</strong></div>
        <div class="diag-row"><span style="color:var(--ink-muted)">${isId ? 'Slip Kapstan' : 'Capstan Slip'}</span><strong style="color:var(--accent)">${faults.head_wear.slipPct.toFixed(1)}% (${faults.head_wear.slipHeatW.toFixed(0)} W)</strong></div>
        <div class="diag-row"><span style="color:var(--ink-muted)">${isId ? 'Sensor RC' : 'RC Sensor'}</span><strong style="color:${faults.head_wear.rcAlarm ? 'var(--accent)' : 'var(--ok)'}">${faults.head_wear.rcAlarm ? (isId ? 'ALARM UNDERSPEED' : 'UNDERSPEED ALARM') : 'NORMAL'}</strong></div>`;
    } else if (f === 'mis') {
      html = `
        <div class="diag-row"><span style="color:var(--ink-muted)">${isId ? 'Pergeseran Sabuk' : 'Arc Shift'}</span><strong style="color:var(--accent)">${(faults.sShiftMid * 1000).toFixed(0)} mm</strong></div>
        <div class="diag-row"><span style="color:var(--ink-muted)">${isId ? 'Sakelar TRC' : 'TRC Switch'}</span><span>${faults.mis.trcDeg.toFixed(1)}°</span></div>
        <div class="diag-row"><span style="color:var(--ink-muted)">${isId ? 'Gesekan Tepi' : 'Edge Rub Drag'}</span><span style="color:var(--accent)">+${faults.mis.edgeN.toFixed(0)} N</span></div>`;
    } else if (f === 'skirt_ride') {
      const sr = faults.skirt_ride;
      html = `
        <div class="diag-row"><span style="color:var(--ink-muted)">${isId ? 'Ketinggian Naik' : 'Climb Height'}</span><strong style="color:var(--accent)">+${sr.climbMM} mm</strong></div>
        <div class="diag-row"><span style="color:var(--ink-muted)">${isId ? 'Gesekan Tepi Skirt' : 'Skirt Rub Drag'}</span><strong style="color:var(--accent)">+${sr.dragN.toFixed(0)} N</strong></div>
        <div class="diag-row"><span style="color:var(--ink-muted)">${isId ? 'Tumpahan Material' : 'Edge Spillage'}</span><span>${sr.spillTph.toFixed(1)} t/h</span></div>
        <div class="diag-row"><span style="color:var(--ink-muted)">${isId ? 'Sakelar TRC' : 'TRC Switch'}</span><span>${faults.mis.trcDeg.toFixed(1)}°</span></div>`;
    } else if (f === 'wheel') {
      html = `
        <div class="diag-row"><span style="color:var(--ink-muted)">${isId ? 'Frekuensi Tumbukan' : 'Impact Freq'}</span><strong>${faults.wheel.freqHz.toFixed(2)} Hz</strong></div>
        <div class="diag-row"><span style="color:var(--ink-muted)">${isId ? 'Getaran RMS' : 'Vib RMS'}</span><span style="color:var(--accent)">${faults.vibRMS.toFixed(1)} mm/s</span></div>
        <div class="diag-row"><span style="color:var(--ink-muted)">${isId ? 'Motor Travel' : 'Travel Motor'}</span><span>${faults.travelPwrKW.toFixed(2)} kW</span></div>`;
    } else if (f === 'rail') {
      html = `
        <div class="diag-row"><span style="color:var(--ink-muted)">${isId ? 'Simpangan Zigzag' : 'Zigzag Sway'}</span><strong style="color:var(--accent)">±${faults.rail.lateralMM.toFixed(1)} mm</strong></div>
        <div class="diag-row"><span style="color:var(--ink-muted)">${isId ? 'Sudut Yaw Shuttle' : 'Shuttle Yaw'}</span><strong>${faults.rail.yawDeg.toFixed(2)}°</strong></div>
        <div class="diag-row"><span style="color:var(--ink-muted)">${isId ? 'Getaran RMS' : 'Vib RMS'}</span><span style="color:var(--accent)">${faults.vibRMS.toFixed(1)} mm/s</span></div>
        <div class="diag-row"><span style="color:var(--ink-muted)">${isId ? 'Motor Travel' : 'Travel Motor'}</span><span>${faults.travelPwrKW.toFixed(2)} kW</span></div>`;
    } else if (f === 'ret') {
      html = `
        <div class="diag-row"><span style="color:var(--ink-muted)">${isId ? 'Bentang Tanpa Penopang' : 'Unsupported Span'}</span><strong>${faults.ret.spanM.toFixed(2)} m</strong></div>
        <div class="diag-row"><span style="color:var(--ink-muted)">${isId ? 'Lendutan Sabuk' : 'Catenary Sag'}</span><span>${faults.ret.sagMM.toFixed(0)} mm</span></div>
        <div class="diag-row"><span style="color:var(--ink-muted)">${isId ? 'Gesekan Rangka' : 'Crossbeam Rub'}</span><strong style="color:${faults.ret.rubbing ? 'var(--accent)' : 'var(--ok)'}">${faults.ret.rubbing ? (isId ? 'MENGGESEK' : 'CONTACTING') : isId ? 'AMAN' : 'CLEAR'}</strong></div>`;
    } else if (f === 'guide') {
      html = `
        <div class="diag-row"><span style="color:var(--ink-muted)">${isId ? 'Ayunan Sabuk' : 'Snaking Drift'}</span><strong>±${faults.guide.snakeMM.toFixed(0)} mm</strong></div>
        <div class="diag-row"><span style="color:var(--ink-muted)">${isId ? 'Sakelar TRC' : 'TRC Switch'}</span><span>${faults.mis.trcDeg.toFixed(1)}°</span></div>`;
    }

    if (html !== this.lastDiagHtml) {
      this.lastDiagHtml = html;
      metrics.innerHTML = html;
    }
  }

  private updateImpactCard(): void {
    const f = this.conveyor.faults.active;
    const key = `${this.lang}|${f}`;
    if (key === this.lastImpactKey) return;

    const badge = document.getElementById('impact-risk-badge');
    const body = document.getElementById('impact-body');
    if (!badge || !body) return;

    this.lastImpactKey = key;
    const rec = FAULT_IMPACT_DATA[f];
    const copy = rec[this.lang];
    const tb = this.t.breakdown;

    badge.textContent = copy.riskLabel;
    badge.className = `risk-badge risk-${rec.risk}`;
    body.innerHTML = `
      <div class="impact-mttr-row">
        <span class="impact-mttr-label">${tb.mttrLabel}</span>
        <strong class="impact-mttr-val">${copy.mttr}</strong>
      </div>
      <div class="impact-rows">
        <div class="impact-item">
          <span class="impact-item-label">${tb.impactLabel}</span>
          <span class="impact-item-text">${copy.impact}</span>
        </div>
        <div class="impact-item">
          <span class="impact-item-label">${tb.rcaLabel}</span>
          <span class="impact-item-text">${copy.rca}</span>
        </div>
        <div class="impact-item">
          <span class="impact-item-label">${tb.pmLabel}</span>
          <span class="impact-item-text pm">${copy.pm}</span>
        </div>
      </div>`;
  }

  private updateDewPointReadout(): void {
    const { roomTemp, humidity } = this.conveyor.env;
    const alpha = (17.27 * roomTemp) / (237.7 + roomTemp) + Math.log(Math.max(0.01, humidity / 100));
    const dewPt = (237.7 * alpha) / (17.27 - alpha);
    const el = document.getElementById('env-dew');
    if (el) el.textContent = `${dewPt.toFixed(1)}°C`;
  }

  private updateSimClockReadout(simHours: number): void {
    if (!this.clockReadoutEl) return;
    const hUnit = this.lang === 'id' ? 'jam' : 'h';
    const dUnit = this.lang === 'id' ? 'hari' : 'd';
    this.clockReadoutEl.textContent =
      simHours < 48 ? `${simHours.toFixed(1)} ${hUnit}` : `${(simHours / 24).toFixed(1)} ${dUnit}`;
  }

  private updateTelemetry(s: TelemetrySnapshot): void {
    const set = (id: string, val: string) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };

    set('tel-flow', `${s.feedRate}`);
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
    set('dash-stat-temp', `${Math.round(this.conveyor.partState.belt.temp)}°C`);
    this.updateSimClockReadout(s.simHours);

    const isNominal = s.activeFault === 'healthy' && !s.plcTripped && s.activeFaultLabel === 'Healthy Operation';
    const isId = this.lang === 'id';

    // Update Top-Left Machine Details status pill
    const mdPill = document.getElementById('md-status-pill');
    const mdTxt = document.getElementById('md-status-txt');
    if (mdPill && mdTxt) {
      mdPill.className = s.plcTripped ? 'status-dot-pill crit' : isNominal ? 'status-dot-pill ok' : 'status-dot-pill warn';
      mdTxt.textContent = s.plcTripped
        ? 'PLC Trip'
        : isNominal
          ? isId
            ? 'Aktif'
            : 'Active'
          : isId
            ? 'Gangguan'
            : 'Alert';
    }

    // Update Card 3 Status Pill
    const fPill = document.getElementById('tel-fault-pill');
    const fTxt = document.getElementById('tel-fault-txt');
    if (fPill && fTxt) {
      fTxt.textContent = s.plcTripped
        ? this.t.tel.plcTripped
        : isNominal
          ? isId
            ? 'Stabil'
            : 'Stable'
          : this.getFaultCopy(s.activeFault).label;
      fPill.className = s.plcTripped ? 'status-dot-pill crit' : isNominal ? 'status-dot-pill ok' : 'status-dot-pill warn';
    }

    // Update Card 1 Insight Pill
    const insightEl = document.getElementById('dash-insight-text');
    if (insightEl) {
      insightEl.textContent = s.alertMsg
        ? s.alertMsg
        : isId
          ? 'Sistem beroperasi normal · Aliran batch stabil'
          : 'System nominal · Batch flow stable';
    }

    // Update Card 2 Predictive Maintenance SVG Arc Gauge & Risk %
    let maxDeg = 0;
    let minLifeH = 999999;
    PART_IDS.forEach((pid) => {
      const st = this.conveyor.partState[pid];
      const deg = Math.max(st.wear, st.corrosion * 0.85);
      if (deg > maxDeg) maxDeg = deg;
      if (st.lifeH < minLifeH) minLifeH = st.lifeH;
    });
    const faultBonus = s.plcTripped ? 88 : !isNominal ? 42 + Math.min(36, s.vibRMS * 3.5) : 0;
    const riskPct = Math.round(Math.max(4, Math.min(98, Math.max(maxDeg, faultBonus + maxDeg * 0.25))));
    set('dash-risk-pct', `${riskPct}%`);
    set('dash-fail-prob', `${Math.min(99, Math.round(riskPct * 1.12))}%`);
    const estDays = Math.max(1, Math.round(minLifeH / 24));
    set(
      'dash-est-maint',
      riskPct >= 75
        ? isId
          ? 'Segera (<24 jam)'
          : 'Immediate (<24h)'
        : `±${estDays} ${isId ? 'hari' : 'days'}`
    );
    const activeTicks = Math.max(1, Math.round((riskPct / 100) * 20));
    this.root.querySelectorAll<SVGLineElement>('#dash-arc-svg .arc-tick').forEach((line, idx) => {
      if (idx < activeTicks) {
        const u = idx / 19;
        line.setAttribute('stroke', u < 0.45 ? '#f97316' : u < 0.72 ? '#60a5fa' : '#2563eb');
      } else {
        line.setAttribute('stroke', '#e5e7eb');
      }
    });

    // Update Card 3 Segmented Bar Matrix (reactive to load & vibration)
    const baseLevel = Math.max(1, Math.min(6, Math.round(1.5 + (s.pwrKW / 3.2) * 3.2 + (s.vibRMS / 8) * 1.6)));
    const phase = Math.floor(performance.now() / 320);
    this.root.querySelectorAll<HTMLElement>('#dash-status-matrix .mx-col').forEach((col, c) => {
      const wave = ((c * 3 + phase) % 5 === 0 ? 1 : 0) - ((c * 2 + phase) % 7 === 0 ? 1 : 0);
      const colH = Math.max(1, Math.min(6, baseLevel + wave));
      col.querySelectorAll<HTMLElement>('.mx-cell').forEach((cell) => {
        const r = Number(cell.dataset.r);
        cell.classList.toggle('on', r < colH);
        cell.classList.toggle('crit', !isNominal && r < colH && r >= 4);
      });
    });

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
