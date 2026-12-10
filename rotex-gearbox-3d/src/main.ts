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
      studio.flyTo([5.15, 1.85, 1.85], [0.35, 1.25, 0]);
    } else if (focus === 'gear') {
      // True 1:1 hatched Section A-A across Mid-Deck NF410, Ø90 Collar, Housing 2 (6410Z) & +20.73 mm Eccentric Turret
      gearbox.state.running = false;
      gearbox.setViewMode('section_aa');
      gearbox.setSelectedPart(null);
      studio.controls.autoRotate = false;
      studio.flyTo([0.0, 3.25, 11.15], [0, 3.2, 0]);
    } else if (focus === 'gate') {
      // Eccentrically offset upper turret (+20.73 mm), Ø60 collar, conical Taper Shaft & Ø36.84 cotter-pin stud
      gearbox.state.running = true;
      gearbox.setViewMode('solid');
      gearbox.setSelectedPart('taper_shaft');
      studio.controls.autoRotate = true;
      studio.controls.autoRotateSpeed = 0.75;
      studio.flyTo([3.35, 6.05, 3.65], [0.21, 5.45, 0]);
    } else if (focus === 'safety') {
      // Underside Isometric (Drawing 2 Iso A5): 2× L 280×50 skids, Ø115.7 circular bore & Stopper Pulley / Ulir Kiri
      gearbox.state.running = true;
      gearbox.setViewMode('solid');
      gearbox.setSelectedPart('stopper_pulley');
      studio.controls.autoRotate = false;
      studio.flyTo([3.45, -2.45, 3.65], [0, 0.35, 0]);
    } else {
      gearbox.state.running = true;
      gearbox.setViewMode('solid');
      gearbox.setSelectedPart(null);
      studio.controls.autoRotate = true;
      studio.controls.autoRotateSpeed = 1.05;
      studio.flyTo([7.85, 5.15, 8.35], [0, 3.15, 0]);
    }
    gearbox.applyVisibilityToggles();
  };

  window.addEventListener('message', (ev) => {
    const data = ev.data;
    if (!data || typeof data !== 'object') return;
    if (data.type === 'rotex-preview-focus') {
      applyFocus(String(data.focus || 'overview'));
    } else if (data.type === 'rotex-preview-view') {
      const mode =
        data.view === 'section_aa' || data.view === 'xray' ? data.view : 'solid';
      if (mode === 'section_aa') {
        gearbox.state.running = false;
        gearbox.setViewMode('section_aa');
        studio.controls.autoRotate = false;
        studio.flyTo([0.0, 3.25, 11.15], [0, 3.2, 0]);
      } else if (mode === 'xray') {
        gearbox.state.running = true;
        gearbox.setViewMode('xray');
        studio.flyTo([7.55, 4.95, 8.05], [0, 3.15, 0]);
      } else {
        gearbox.state.running = true;
        gearbox.setViewMode('solid');
        studio.controls.autoRotate = true;
        studio.flyTo([7.85, 5.15, 8.35], [0, 3.15, 0]);
      }
      gearbox.applyVisibilityToggles();
    } else if (data.type === 'rotex-preview-explode') {
      gearbox.state.explodeRatio = Number(data.ratio) > 0 ? 0.65 : 0;
      gearbox.setSelectedPart(null);
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
    const upper = e.key.toUpperCase();
    if (
      ['Q', 'E', 'C', 'X', 'R', 'ARROWLEFT', 'ARROWRIGHT', '1', '2', '3', '4', 'ENTER'].includes(
        upper
      )
    ) {
      window.parent?.postMessage({ type: 'rotex-preview-keydown', key: e.key }, '*');
    }
  });

  studio.start();
  requestAnimationFrame(() => {
    window.parent?.postMessage({ type: 'rotex-preview-ready' }, '*');
  });
} else {
  const studio = new StudioScene(canvasHost, gearbox);
  new AppController(hudHost, gearbox, studio);
  studio.start();
}
