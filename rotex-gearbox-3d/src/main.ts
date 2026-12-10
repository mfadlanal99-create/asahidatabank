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
    gearbox.state.running = true;

    if (focus === 'drive') {
      // Frame the open 85 mm side cutout window of the cylindrical Pulley Box & spinning 7-groove sheave
      gearbox.setViewMode('solid');
      gearbox.setSelectedPart('pulley_driven');
      studio.controls.autoRotate = false;
      studio.flyTo([3.65, 1.35, 1.25], [0.25, 0.95, 0]);
    } else if (focus === 'gear') {
      // Live Section A-A across internal Flange Modifikasi (NF410), Housing 2 (6410Z), and Eccentric Turret (1310Z)
      gearbox.setViewMode('section_aa');
      gearbox.setSelectedPart('eccentric_coupling_2');
      studio.controls.autoRotate = false;
      studio.flyTo([0.1, 2.55, 5.15], [0, 2.35, 0]);
    } else if (focus === 'gate') {
      // Coaxial upper eccentric turret, 4-slot KM10 Special Nut, and conical Taper Shaft
      gearbox.setViewMode('solid');
      gearbox.setSelectedPart('taper_shaft');
      studio.controls.autoRotate = true;
      studio.controls.autoRotateSpeed = 0.75;
      studio.flyTo([2.25, 4.45, 2.45], [0.1, 3.85, 0]);
    } else if (focus === 'safety') {
      // Underside Isometric (Drawing 2 Iso A5): rectangular Dudukan cutout + 4-bolt Stopper Pulley & Ulir Kiri
      gearbox.setViewMode('solid');
      gearbox.setSelectedPart('stopper_pulley');
      studio.controls.autoRotate = false;
      studio.flyTo([2.15, -1.55, 2.35], [0, 0.45, 0]);
    } else {
      gearbox.setViewMode('solid');
      gearbox.setSelectedPart(null);
      studio.controls.autoRotate = true;
      studio.controls.autoRotateSpeed = 1.05;
      studio.flyTo([4.65, 3.3, 5.05], [0, 2.25, 0]);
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
      gearbox.setViewMode(mode);
      if (mode === 'section_aa') {
        studio.controls.autoRotate = false;
        studio.flyTo([0.05, 2.55, 5.65], [0, 2.35, 0]);
      } else if (mode === 'xray') {
        studio.flyTo([4.45, 3.2, 4.85], [0, 2.25, 0]);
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
