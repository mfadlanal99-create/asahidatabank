import './styles/main.css';
import { StudioScene } from './scene/StudioScene';
import { ShuttleConveyorTwin } from './sim/ShuttleConveyorTwin';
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

const conveyor = new ShuttleConveyorTwin();

if (isSelectEmbed) {
  document.body.classList.add('embed-select');
  conveyor.setSelectedPart(null);
  const studio = new StudioScene(canvasHost, conveyor, { embedSelect: true });
  conveyor.env.isRunning = true;

  const applyFocus = (focus: string) => {
    conveyor.explodeRatio = 0;

    if (focus === 'drive') {
      conveyor.setBreakdown('healthy');
      conveyor.setRenderMode('realistic');
      conveyor.env.isShuttling = true;
      studio.controls.autoRotate = false;
      studio.flyTo([-4.6, 1.45, -3.15], [-2.2, 0.65, -0.45]);
    } else if (focus === 'gear') {
      conveyor.setBreakdown('healthy');
      conveyor.setRenderMode('realistic');
      conveyor.env.isShuttling = false;
      studio.controls.autoRotate = false;
      studio.flyTo([2.45, 1.38, 0.38], [0.0, 0.9, 0.0]);
    } else if (focus === 'gate') {
      conveyor.setBreakdown('jam');
      conveyor.setRenderMode('thermal');
      conveyor.env.isShuttling = false;
      studio.controls.autoRotate = false;
      studio.flyTo([0.65, 1.65, 2.05], [-0.6, 0.85, 0.0]);
    } else if (focus === 'safety') {
      conveyor.setBreakdown('mis');
      conveyor.setRenderMode('realistic');
      conveyor.env.isShuttling = false;
      studio.controls.autoRotate = false;
      studio.flyTo([-1.15, 1.48, 2.35], [-2.3, 0.92, 0.45]);
    } else {
      conveyor.setBreakdown('healthy');
      conveyor.setRenderMode('realistic');
      conveyor.setSelectedPart(null);
      conveyor.env.isShuttling = false;
      studio.controls.autoRotate = true;
      studio.controls.autoRotateSpeed = 0.85;
      studio.flyTo([-5.1, 2.85, 5.3], [0, 0.78, 0]);
    }
  };

  let previewActive = false;

  window.addEventListener('message', (ev) => {
    const data = ev.data;
    if (!data || typeof data !== 'object') return;
    if (data.type === 'shuttle-preview-active') {
      previewActive = Boolean(data.active);
      studio.setPaused(!previewActive);
    } else if (data.type === 'shuttle-preview-focus') {
      applyFocus(String(data.focus || 'overview'));
      studio.markShadowsDirty();
    } else if (data.type === 'shuttle-preview-view') {
      if (data.view === 'thermal' || data.view === 'section_aa') {
        conveyor.setBreakdown('jam');
        conveyor.setRenderMode('thermal');
        studio.controls.autoRotate = true;
        studio.controls.autoRotateSpeed = 0.65;
        studio.flyTo([-4.9, 2.7, 5.0], [0, 0.78, 0]);
      } else if (data.view === 'xray') {
        conveyor.setBreakdown('healthy');
        conveyor.setRenderMode('xray');
        studio.controls.autoRotate = true;
        studio.controls.autoRotateSpeed = 0.75;
        studio.flyTo([-5.0, 2.8, 5.2], [0, 0.78, 0]);
      } else {
        conveyor.setBreakdown('healthy');
        conveyor.setRenderMode('realistic');
        studio.controls.autoRotate = true;
        studio.controls.autoRotateSpeed = 0.85;
        studio.flyTo([-5.1, 2.85, 5.3], [0, 0.78, 0]);
      }
      studio.markShadowsDirty();
    } else if (data.type === 'shuttle-preview-explode') {
      conveyor.explodeRatio = Number(data.ratio) > 0 ? 0.65 : 0;
      studio.markShadowsDirty();
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
    const upper = e.key.toUpperCase();
    if (['Q', 'E', 'C', 'X', 'R', 'ARROWLEFT', 'ARROWRIGHT', '1', '2', '3', 'ENTER'].includes(upper)) {
      window.parent?.postMessage({ type: 'shuttle-preview-keydown', key: e.key }, '*');
    }
  });

  // Render warm-up frame so shaders & buffers are hot in GPU memory, then pause until activated
  studio.renderOnce();
  studio.start();
  requestAnimationFrame(() => {
    if (!previewActive) {
      studio.setPaused(true);
    }
    window.parent?.postMessage({ type: 'shuttle-preview-ready' }, '*');
  });
} else {
  const studio = new StudioScene(canvasHost, conveyor);
  new AppController(hudHost, conveyor, studio);
  studio.start();
}
