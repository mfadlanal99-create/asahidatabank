import './styles/main.css';
import { RotexGearboxAssembly } from './gearbox/RotexGearboxAssembly';
import { StudioScene } from './scene/StudioScene';
import { AppController } from './ui/AppController';

const app = document.getElementById('app')!;
app.innerHTML = `
  <div id="canvas-host"></div>
  <div id="hud-host"></div>
`;

const canvasHost = document.getElementById('canvas-host')!;
const hudHost = document.getElementById('hud-host')!;

const params = new URLSearchParams(window.location.search);
const isSelectEmbed = params.get('embed') === 'select';

const gearbox = new RotexGearboxAssembly();

if (isSelectEmbed) {
  document.body.classList.add('embed-select');
  const studio = new StudioScene(canvasHost, gearbox, { embedSelect: true });
  gearbox.state.running = true;

  const applyFocus = (focus: string) => {
    gearbox.state.explodeRatio = 0;

    if (focus === 'drive') {
      // Frame the open 280×150 mm side portal of Pulley Box & spinning Ø277.62 mm 5-groove sheave
      gearbox.state.running = true;
      gearbox.setViewMode('solid');
      gearbox.setSelectedPart('pulley_driven');
      studio.controls.autoRotate = false;
      studio.flyTo([6.45, 2.15, 2.45], [0.3, 1.35, 0]);
    } else if (focus === 'gear') {
      // True 1:1 hatched Section A-A across Mid-Deck NF410, Ø90 Collar, Housing 2 (6410Z) & +20.73 mm Eccentric Turret
      gearbox.state.running = false;
      gearbox.setViewMode('section_aa');
      gearbox.setSelectedPart(null);
      studio.controls.autoRotate = false;
      studio.flyTo([0.0, 3.2, 13.85], [0, 3.15, 0]);
    } else if (focus === 'gate') {
      // Eccentrically offset upper turret (+20.73 mm), Ø60 collar, conical Taper Shaft & Ø36.84 cotter-pin stud
      gearbox.state.running = true;
      gearbox.setViewMode('solid');
      gearbox.setSelectedPart('taper_shaft');
      studio.controls.autoRotate = true;
      studio.controls.autoRotateSpeed = 0.75;
      studio.flyTo([4.35, 6.45, 4.75], [0.21, 5.35, 0]);
    } else if (focus === 'safety') {
      // Underside Isometric (Drawing 2 Iso A5): 2× L 280×50 skids, Ø115.7 circular bore & Stopper Pulley / Ulir Kiri
      gearbox.state.running = true;
      gearbox.setViewMode('solid');
      gearbox.setSelectedPart('stopper_pulley');
      studio.controls.autoRotate = false;
      studio.flyTo([4.35, -2.95, 4.55], [0, 0.35, 0]);
    } else {
      gearbox.state.running = true;
      gearbox.setViewMode('solid');
      gearbox.setSelectedPart(null);
      studio.controls.autoRotate = true;
      studio.controls.autoRotateSpeed = 1.05;
      studio.flyTo([10.4, 6.5, 11.0], [0, 3.05, 0]);
    }
    gearbox.applyVisibilityToggles();
  };

  let previewActive = false;

  window.addEventListener('message', (ev) => {
    const data = ev.data;
    if (!data || typeof data !== 'object') return;
    if (data.type === 'rotex-preview-active') {
      previewActive = Boolean(data.active);
      studio.setPaused(!previewActive);
      if (previewActive) {
        studio.requestRender(false);
      }
    } else if (data.type === 'rotex-preview-focus') {
      applyFocus(String(data.focus || 'overview'));
      studio.requestRender(true);
    } else if (data.type === 'rotex-preview-view') {
      const mode =
        data.view === 'section_aa' || data.view === 'xray' ? data.view : 'solid';
      if (mode === 'section_aa') {
        gearbox.state.running = false;
        gearbox.setViewMode('section_aa');
        studio.controls.autoRotate = false;
        studio.flyTo([0.0, 3.2, 13.85], [0, 3.15, 0]);
      } else if (mode === 'xray') {
        gearbox.state.running = true;
        gearbox.setViewMode('xray');
        studio.flyTo([10.0, 6.25, 10.6], [0, 3.05, 0]);
      } else {
        gearbox.state.running = true;
        gearbox.setViewMode('solid');
        studio.controls.autoRotate = true;
        studio.flyTo([10.4, 6.5, 11.0], [0, 3.05, 0]);
      }
      gearbox.applyVisibilityToggles();
      studio.requestRender(true);
    } else if (data.type === 'rotex-preview-explode') {
      gearbox.state.explodeRatio = Number(data.ratio) > 0 ? 0.65 : 0;
      gearbox.setSelectedPart(null);
      studio.requestRender(true);
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
    const upper = e.key.toUpperCase();
    if (
      ['Q', 'E', 'C', 'X', 'R', 'ARROWLEFT', 'ARROWRIGHT', '1', '2', '3', 'ENTER'].includes(
        upper
      )
    ) {
      window.parent?.postMessage({ type: 'rotex-preview-keydown', key: e.key }, '*');
    }
  });

  // Render warm-up frame so shaders & buffers are hot in GPU memory, then pause until activated
  studio.renderOnce();
  studio.start();
  requestAnimationFrame(() => {
    if (!previewActive) {
      studio.setPaused(true);
    }
    window.parent?.postMessage({ type: 'rotex-preview-ready' }, '*');
  });
} else {
  const studio = new StudioScene(canvasHost, gearbox);
  new AppController(hudHost, gearbox, studio);
  studio.start();
}
