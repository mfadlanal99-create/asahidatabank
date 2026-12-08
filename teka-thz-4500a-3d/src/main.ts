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

const mixer = new TekaMixerAssembly();
const studio = new StudioScene(canvasHost, mixer);
new AppController(hudHost, mixer, studio);

studio.start();
