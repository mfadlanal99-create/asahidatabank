import './styles/main.css';
import { TekaMixerAssembly } from './mixer/TekaMixerAssembly';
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

const mixer = new TekaMixerAssembly();

if (isSelectEmbed) {
  document.body.classList.add('embed-select');
  const studio = new StudioScene(canvasHost, mixer, { embedSelect: true });
  mixer.state.running = true;

  const applyFocus = (focus: string) => {
    mixer.setViewMode('solid');
    mixer.state.inspectionOpen = false;
    mixer.state.dischargeDeg = 0;
    mixer.state.dischargeProtectorGhost = false;
    mixer.state.couplingGuardVisible = true;
    mixer.state.explodeRatio = 0;

    if (focus === 'drive') {
      mixer.state.foldingDeg = 0;
      mixer.state.running = true;
      mixer.state.couplingGuardVisible = false;
      mixer.setSelectedPart('drive_motor');
      studio.controls.autoRotate = false;
      studio.flyTo([-3.85, 1.35, 2.55], [-1.35, 0.72, 0]);
    } else if (focus === 'gear') {
      mixer.state.running = false;
      mixer.state.foldingDeg = 60;
      mixer.state.rotorCoverVisible = false;
      mixer.enforceSafetyInterlock();
      mixer.setSelectedPart('mixing_arms');
      studio.controls.autoRotate = true;
      studio.controls.autoRotateSpeed = 0.65;
      studio.flyTo([-1.75, 3.05, 2.45], [-0.08, 1.12, 0.05]);
    } else if (focus === 'gate') {
      mixer.state.foldingDeg = 0;
      mixer.state.running = false;
      mixer.state.dischargeDeg = 78;
      mixer.state.dischargeProtectorGhost = true;
      mixer.setSelectedPart('discharge_slide');
      studio.controls.autoRotate = false;
      studio.flyTo([2.45, 1.35, 3.45], [0.85, 0.78, 1.25]);
    } else if (focus === 'safety') {
      mixer.state.foldingDeg = 0;
      mixer.state.running = false;
      mixer.state.inspectionOpen = true;
      mixer.setSelectedPart('inspection_flap');
      studio.controls.autoRotate = false;
      studio.flyTo([2.05, 2.4, 3.05], [0.42, 1.52, 0.82]);
    } else {
      mixer.state.foldingDeg = 0;
      mixer.state.running = true;
      mixer.state.rotorCoverVisible = true;
      mixer.setSelectedPart(null);
      studio.controls.autoRotate = true;
      studio.controls.autoRotateSpeed = 1.15;
      studio.flyTo([-4.45, 2.75, 5.05], [-0.1, 1.0, 0.08]);
    }
    mixer.applyVisibilityToggles();
    studio.requestRender(true);
  };

  let previewActive = false;

  window.addEventListener('message', (ev) => {
    const data = ev.data;
    if (!data || typeof data !== 'object') return;
    if (data.type === 'teka-preview-active') {
      previewActive = Boolean(data.active);
      studio.setPaused(!previewActive);
      if (previewActive) {
        studio.requestRender(false);
      }
    } else if (data.type === 'teka-preview-focus') {
      applyFocus(String(data.focus || 'overview'));
    } else if (data.type === 'teka-preview-view') {
      const mode = data.view === 'open_hood' || data.view === 'xray' ? data.view : 'solid';
      mixer.setViewMode(mode);
      if (mode === 'open_hood') {
        studio.flyTo([-1.8, 3.05, 2.55], [0, 1.1, 0]);
      } else if (mode === 'xray') {
        studio.flyTo([-4.2, 2.65, 4.7], [-0.1, 1.0, 0.08]);
      }
      mixer.applyVisibilityToggles();
      studio.requestRender(true);
    } else if (data.type === 'teka-preview-explode') {
      mixer.state.explodeRatio = Number(data.ratio) > 0 ? 0.55 : 0;
      mixer.setSelectedPart(null);
      studio.requestRender(true);
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
    const upper = e.key.toUpperCase();
    if (['Q', 'E', 'C', 'X', 'R', 'ARROWLEFT', 'ARROWRIGHT', '1', '2', '3', 'ENTER'].includes(upper)) {
      window.parent?.postMessage({ type: 'teka-preview-keydown', key: e.key }, '*');
    }
  });

  // Render warm-up frame so shaders & buffers are hot in GPU memory, then pause until activated
  studio.renderOnce();
  studio.start();
  requestAnimationFrame(() => {
    if (!previewActive) {
      studio.setPaused(true);
    }
    window.parent?.postMessage({ type: 'teka-preview-ready' }, '*');
  });
} else {
  const studio = new StudioScene(canvasHost, mixer);
  new AppController(hudHost, mixer, studio);
  studio.start();
}
