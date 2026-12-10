import {
  CATEGORY_LABELS,
  ROTEX_PARTS,
  type PartCategory,
  type PartId
} from '../data/partsData';
import type { RotexGearboxAssembly, ViewMode } from '../gearbox/RotexGearboxAssembly';
import type { FinishTheme } from '../scene/materials';
import { CAMERA_PRESETS, type StudioScene } from '../scene/StudioScene';

type WorkbenchTab = 'parts' | 'display';

export class AppController {
  private readonly root: HTMLElement;
  private readonly gearbox: RotexGearboxAssembly;
  private readonly studio: StudioScene;

  private wbTab: WorkbenchTab = 'parts';
  private catFilter: 'all' | PartCategory = 'all';
  private selectedId: PartId | null = null;
  private isolatedId: PartId | null = null;
  private searchTerm = '';
  private pinsVisible = true;
  private secDimsVisible = true;
  private wbCollapsed = false;

  private tooltipEl!: HTMLDivElement;
  private partListEl!: HTMLElement;
  private inspectorEl!: HTMLElement;
  private runBtnEl!: HTMLButtonElement;
  private rpmValEl!: HTMLElement;

  constructor(root: HTMLElement, gearbox: RotexGearboxAssembly, studio: StudioScene) {
    this.root = root;
    this.gearbox = gearbox;
    this.studio = studio;
    this.renderShell();
    this.bindEvents();
    this.selectPart(null, false);
  }

  private renderShell(): void {
    const cats: Array<{ id: 'all' | PartCategory; label: string }> = [
      { id: 'all', label: 'All (15)' },
      { id: 'upper_eccentric', label: 'Taper & Eccentric' },
      { id: 'bearings', label: 'Bearings' },
      { id: 'housing', label: 'Casing' },
      { id: 'lower_drive', label: 'Drive & Stopper' }
    ];

    this.root.innerHTML = `
      <div class="hud-shell">
        <header class="app-bar">
          <div class="ab-brand">
            <span class="brand-mark">ASAHI MODIF</span>
            <span class="brand-title">ROTEX GEARBOX 2D ASSY</span>
            <span class="brand-sub">SS41 · 316 H × Ø459 Box · Ø277.62 Pulley · Sec A-A</span>
          </div>

          <div class="ab-center">
            <div class="seg-group" role="group" aria-label="Camera Presets">
              ${CAMERA_PRESETS.map(
                (p) =>
                  `<button type="button" class="cam-btn ${p.id === 'overview' ? 'active' : ''}" data-preset="${p.id}">${p.label}</button>`
              ).join('')}
            </div>
            <div class="seg-group" role="group" aria-label="Render Mode">
              <button type="button" class="cam-btn active" data-view="solid">Solid</button>
              <button type="button" class="cam-btn" data-view="section_aa">Section A-A</button>
              <button type="button" class="cam-btn" data-view="xray">X-Ray</button>
            </div>
          </div>

          <div class="ab-right">
            <button type="button" class="ab-btn active" id="btn-secdims" title="Toggle Section A-A Dimension Callouts">Dims ON</button>
            <button type="button" class="ab-btn active" id="btn-pins">Pins ON</button>
            <button type="button" class="ab-btn" id="btn-panel">Panel</button>
          </div>
        </header>

        <div class="ctrl-bar">
          <div class="cb-group">
            <span class="cb-label">Drive Motor</span>
            <div class="cb-row">
              <button type="button" id="btn-run" class="run-btn">RUNNING</button>
              <span id="lbl-rpm" class="rpm-readout">240 RPM</span>
            </div>
          </div>

          <div class="cb-group">
            <span class="cb-label">Input Speed</span>
            <div class="cb-row">
              <label class="dock-slider">
                <input type="range" id="rng-rpm" min="30" max="480" value="240" />
              </label>
            </div>
          </div>

          <div class="cb-group">
            <span class="cb-label">Exploded View</span>
            <div class="cb-row">
              <label class="dock-slider">
                <input type="range" id="rng-explode" min="0" max="100" value="0" />
                <strong id="lbl-explode">0%</strong>
              </label>
            </div>
          </div>

          <div class="cb-group">
            <span class="cb-label">Finish</span>
            <div class="cb-row">
              <select id="sel-theme" style="background:#171c24;color:#f1f5f9;border:1px solid #2a303a;padding:4px 8px;border-radius:3px;font-size:11px;">
                <option value="industrial_slate">Industrial Slate</option>
                <option value="machined_raw">Machined SS41</option>
                <option value="asahi_teal">Asahi Plant Teal</option>
              </select>
            </div>
          </div>

          <div class="cb-group">
            <span class="cb-label">Overlays</span>
            <div class="cb-row">
              <button type="button" id="btn-orbit" class="ab-btn active">Orbit Ring</button>
              <button type="button" id="btn-belts" class="ab-btn">V-Belts</button>
            </div>
          </div>
        </div>

        <aside class="workbench">
          <div class="wb-tabs">
            <button type="button" class="wb-tab active" data-wbtab="parts">BOM Parts (1–15)</button>
            <button type="button" class="wb-tab" data-wbtab="display">Drawing Specs</button>
          </div>
          <div class="wb-body" id="wb-parts-pane">
            <input type="search" id="part-search" class="part-search" placeholder="Filter by part name, SKF 6410Z, NF410, ulir kiri..." />
            <div class="seg-group" style="flex-wrap:wrap;width:100%;">
              ${cats
                .map(
                  (c) =>
                    `<button type="button" class="cam-btn ${c.id === 'all' ? 'active' : ''}" data-cat="${c.id}" style="font-size:10px;padding:4px 7px;">${c.label}</button>`
                )
                .join('')}
            </div>
            <div class="part-list" id="part-list"></div>
            <div id="inspector-host"></div>
          </div>
          <div class="wb-body" id="wb-display-pane" style="display:none;">
            <div class="inspector-card">
              <div class="insp-ref">PT. ASAHIMAS FLAT GLASS, Tbk · 17/01/2013</div>
              <div class="insp-title">2D Assy Rotex & Section A-A Architecture</div>
              <p class="insp-summary">
                1:1 metric CAD reconstruction from PT. Asahimas SECTION A-A (Scale 1:5, SS41) and 2D Assy Rotex (Scale 1:20, Items 1–15).
              </p>
              <div class="spec-grid">
                <div class="spec-cell"><small>Pulley Box</small><strong>316 H × Ø459 OD</strong></div>
                <div class="spec-cell"><small>Pulley Driven</small><strong>Ø277.62 (47 Base)</strong></div>
                <div class="spec-cell"><small>Tutup Box</small><strong>340 H + 4× Lugs</strong></div>
                <div class="spec-cell"><small>Shaft Modif</small><strong>344 L · Ø90 Collar</strong></div>
                <div class="spec-cell"><small>Turret Throw</small><strong>+20.73 mm (138/124)</strong></div>
                <div class="spec-cell"><small>Shaft Tapper</small><strong>Ø50 → 36.84 + Pin</strong></div>
              </div>
              <div class="safety-box">
                <strong>Underside L-Skids &amp; Ulir Kiri:</strong><br/>
                Select "Under / Skids" to view the two L 50×50×6 mounting skids (280 mm), the Ø115.7 mm circular bottom bore, and Stopper Pulley (#15) with LEFT-HAND ("ulir kiri") locking thread.
              </div>
            </div>
          </div>
        </aside>
        <div class="hover-tooltip" id="hover-tooltip"></div>
      </div>
    `;

    this.tooltipEl = document.getElementById('hover-tooltip') as HTMLDivElement;
    this.partListEl = document.getElementById('part-list')!;
    this.inspectorEl = document.getElementById('inspector-host')!;
    this.runBtnEl = document.getElementById('btn-run') as HTMLButtonElement;
    this.rpmValEl = document.getElementById('lbl-rpm')!;

    this.renderPartList();
  }

  private bindEvents(): void {
    this.studio.onSelectPart = (id) => {
      if (id) {
        this.selectPart(id, true);
      } else {
        this.selectPart(null, false);
      }
    };

    this.studio.onHoverPart = (id, x, y) => {
      if (!id) {
        this.tooltipEl.style.display = 'none';
        return;
      }
      const p = this.gearbox.getPartSpec(id);
      this.tooltipEl.textContent = p.name;
      this.tooltipEl.style.left = `${x + 14}px`;
      this.tooltipEl.style.top = `${y - 12}px`;
      this.tooltipEl.style.display = 'block';
    };

    this.root.querySelectorAll<HTMLButtonElement>('[data-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const presetId = btn.dataset.preset!;
        const p = CAMERA_PRESETS.find((x) => x.id === presetId);
        if (!p) return;
        this.root.querySelectorAll('[data-preset]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        if (presetId === 'section') {
          this.setViewMode('section_aa', false);
        } else if (this.gearbox.state.viewMode === 'section_aa' && presetId !== 'taper') {
          this.setViewMode('solid', false);
        }
        this.studio.flyTo(p.pos, p.target);
      });
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-view]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.setViewMode(btn.dataset.view as ViewMode, true);
      });
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-wbtab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.wbTab = btn.dataset.wbtab as WorkbenchTab;
        this.root.querySelectorAll('[data-wbtab]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById('wb-parts-pane')!.style.display =
          this.wbTab === 'parts' ? 'flex' : 'none';
        document.getElementById('wb-display-pane')!.style.display =
          this.wbTab === 'display' ? 'flex' : 'none';
      });
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.catFilter = btn.dataset.cat as 'all' | PartCategory;
        this.root.querySelectorAll('[data-cat]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        this.renderPartList();
      });
    });

    const search = document.getElementById('part-search') as HTMLInputElement;
    search.addEventListener('input', () => {
      this.searchTerm = search.value.trim().toLowerCase();
      this.renderPartList();
    });

    this.runBtnEl.addEventListener('click', () => {
      this.gearbox.state.running = !this.gearbox.state.running;
      this.runBtnEl.textContent = this.gearbox.state.running ? 'RUNNING' : 'STOPPED';
      this.runBtnEl.classList.toggle('stopped', !this.gearbox.state.running);
    });

    const rngRpm = document.getElementById('rng-rpm') as HTMLInputElement;
    rngRpm.addEventListener('input', () => {
      this.gearbox.state.rpm = Number(rngRpm.value);
      this.rpmValEl.textContent = `${rngRpm.value} RPM`;
    });

    const rngExplode = document.getElementById('rng-explode') as HTMLInputElement;
    const lblExplode = document.getElementById('lbl-explode')!;
    rngExplode.addEventListener('input', () => {
      const pct = Number(rngExplode.value);
      this.gearbox.state.explodeRatio = pct / 100;
      lblExplode.textContent = `${pct}%`;
    });

    const selTheme = document.getElementById('sel-theme') as HTMLSelectElement;
    selTheme.addEventListener('change', () => {
      this.gearbox.setTheme(selTheme.value as FinishTheme);
    });

    const btnOrbit = document.getElementById('btn-orbit')!;
    btnOrbit.addEventListener('click', () => {
      this.gearbox.state.orbitRingVisible = !this.gearbox.state.orbitRingVisible;
      btnOrbit.classList.toggle('active', this.gearbox.state.orbitRingVisible);
      this.gearbox.applyVisibilityToggles();
    });

    const btnBelts = document.getElementById('btn-belts')!;
    btnBelts.addEventListener('click', () => {
      this.gearbox.state.beltsVisible = !this.gearbox.state.beltsVisible;
      btnBelts.classList.toggle('active', this.gearbox.state.beltsVisible);
      this.gearbox.applyVisibilityToggles();
    });

    const btnSecDims = document.getElementById('btn-secdims')!;
    btnSecDims.addEventListener('click', () => {
      this.secDimsVisible = !this.secDimsVisible;
      btnSecDims.classList.toggle('active', this.secDimsVisible);
      btnSecDims.textContent = this.secDimsVisible ? 'Dims ON' : 'Dims OFF';
      this.studio.setSectionDimsVisible(this.secDimsVisible);
    });

    const btnPins = document.getElementById('btn-pins')!;
    btnPins.addEventListener('click', () => {
      this.pinsVisible = !this.pinsVisible;
      btnPins.classList.toggle('active', this.pinsVisible);
      btnPins.textContent = this.pinsVisible ? 'Pins ON' : 'Pins OFF';
      this.studio.setPinsVisible(this.pinsVisible);
    });

    const btnPanel = document.getElementById('btn-panel')!;
    btnPanel.addEventListener('click', () => {
      this.wbCollapsed = !this.wbCollapsed;
      document.body.classList.toggle('wb-collapsed', this.wbCollapsed);
      window.setTimeout(() => this.studio.handleResize(), 220);
    });
  }

  private syncRunState(running: boolean): void {
    this.gearbox.state.running = running;
    this.runBtnEl.textContent = running ? 'RUNNING' : 'STOPPED';
    this.runBtnEl.classList.toggle('stopped', !running);
  }

  private setViewMode(mode: ViewMode, autoFly = false): void {
    if (mode === 'section_aa') {
      // Pause at driveAngle = 0 so +20.73 mm eccentric throw & full hatched caps align 1:1 with Section A-A blueprint
      this.syncRunState(false);
    } else if (!this.gearbox.state.running) {
      this.syncRunState(true);
    }
    this.gearbox.setViewMode(mode);
    this.root.querySelectorAll<HTMLButtonElement>('[data-view]').forEach((b) => {
      b.classList.toggle('active', b.dataset.view === mode);
    });
    if (autoFly && mode === 'section_aa') {
      const secPreset = CAMERA_PRESETS.find((p) => p.id === 'section');
      if (secPreset) {
        this.root.querySelectorAll('[data-preset]').forEach((b) => {
          b.classList.toggle('active', (b as HTMLElement).dataset.preset === 'section');
        });
        this.studio.flyTo(secPreset.pos, secPreset.target);
      }
    }
  }

  private renderPartList(): void {
    const filtered = ROTEX_PARTS.filter((p) => {
      if (this.catFilter !== 'all' && p.category !== this.catFilter) return false;
      if (!this.searchTerm) return true;
      return (
        p.name.toLowerCase().includes(this.searchTerm) ||
        p.drawingLabel.toLowerCase().includes(this.searchTerm) ||
        p.summary.toLowerCase().includes(this.searchTerm)
      );
    });

    this.partListEl.innerHTML = filtered
      .map(
        (p) => `
        <button type="button" class="part-item ${p.id === this.selectedId ? 'active' : ''}" data-partid="${p.id}">
          <span class="part-num">#${p.calloutNumber}</span>
          <span>${p.name.replace(/^\d+\.\s*/, '')}</span>
        </button>`
      )
      .join('');

    this.partListEl.querySelectorAll<HTMLButtonElement>('[data-partid]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.selectPart(btn.dataset.partid as PartId, true);
      });
    });
  }

  private selectPart(id: PartId | null, fly: boolean): void {
    this.selectedId = id;
    if (fly && id) {
      const p = this.gearbox.getPartSpec(id);
      if (p.requiresSection && this.gearbox.state.viewMode === 'solid') {
        this.setViewMode('section_aa');
      }
    }
    this.gearbox.setSelectedPart(id);
    this.studio.setSelectedPart(id);
    this.renderPartList();

    if (!id) {
      this.inspectorEl.innerHTML = `<div class="inspector-card"><div class="insp-summary">Click any numbered pin or gearbox component to inspect dimensions and maintenance notes.</div></div>`;
      return;
    }

    const p = this.gearbox.getPartSpec(id);
    if (fly) {
      this.studio.flyTo(p.cameraPose.pos, p.cameraPose.target);
    }

    const isIsolated = this.isolatedId === id;
    this.inspectorEl.innerHTML = `
      <div class="inspector-card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <span class="insp-ref">${p.manualRef}</span>
          <button type="button" id="btn-isolate" class="ab-btn ${isIsolated ? 'active' : ''}" style="padding:3px 8px;font-size:10px;">
            ${isIsolated ? 'Show All' : 'Isolate'}
          </button>
        </div>
        <div class="insp-title">${p.name}</div>
        <div style="font-family:var(--font-mono);font-size:10.5px;color:#94a3b8;">${p.drawingLabel}</div>
        <p class="insp-summary">${p.summary}</p>
        <div class="spec-grid">
          ${p.specs
            .map(
              (s) => `
              <div class="spec-cell">
                <small>${s.label}</small>
                <strong>${s.value}</strong>
              </div>`
            )
            .join('')}
        </div>
        <div>
          <div class="cb-label" style="margin-bottom:4px;">Maintenance & Service (${CATEGORY_LABELS[p.category]})</div>
          <ul class="maint-list">
            ${p.maintenance.map((m) => `<li>${m}</li>`).join('')}
          </ul>
        </div>
        <div class="safety-box"><strong>Safety / Fitment:</strong> ${p.safetyNote}</div>
      </div>
    `;

    document.getElementById('btn-isolate')?.addEventListener('click', () => {
      this.isolatedId = this.isolatedId === id ? null : id;
      this.gearbox.state.isolatedPart = this.isolatedId;
      this.gearbox.applyVisibilityToggles();
      this.selectPart(id, false);
    });
  }
}
