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
      // Lower Pulley Driven & Louvered Pulley Box
      gearbox.setViewMode('section_aa');
      gearbox.setSelectedPart('pulley_driven');
      studio.controls.autoRotate = false;
      studio.flyTo([0.2, 1.5, 4.35], [0, 1.3, 0]);
    } else if (focus === 'gear') {
      // Eccentric Couplings 1 & 2 + Pivot Bearing 1310Z in live Section A-A
      gearbox.setViewMode('section_aa');
      gearbox.setSelectedPart('eccentric_coupling_2');
      studio.controls.autoRotate = false;
      studio.flyTo([0.35, 3.85, 3.35], [0.1, 3.65, 0]);
    } else if (focus === 'gate') {
      // Upper Taper Shaft + KM10 Special Nut + Gyratory Throw
      gearbox.setViewMode('solid');
      gearbox.setSelectedPart('taper_shaft');
      studio.controls.autoRotate = true;
      studio.controls.autoRotateSpeed = 0.7;
      studio.flyTo([2.45, 5.05, 2.75], [0.1, 4.35, 0]);
    } else if (focus === 'safety') {
      // Bottom Stopper Pulley & Left-Hand Ulir Kiri Thread
      gearbox.setViewMode('section_aa');
      gearbox.setSelectedPart('stopper_pulley');
      studio.controls.autoRotate = false;
      studio.flyTo([1.95, 0.35, 3.15], [0, 0.75, 0]);
    } else {
      // Full overview
      gearbox.setViewMode('solid');
      gearbox.setSelectedPart(null);
      studio.controls.autoRotate = true;
      studio.controls.autoRotateSpeed = 1.1;
      studio.flyTo([5.1, 3.65, 5.75], [0, 2.35, 0]);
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
        studio.flyTo([0.2, 2.85, 5.9], [0, 2.4, 0]);
      } else if (mode === 'xray') {
        studio.flyTo([4.6, 3.4, 5.2], [0, 2.35, 0]);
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
