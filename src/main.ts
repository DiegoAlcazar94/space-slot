import { Application } from 'pixi.js';
import { SlotMachine } from './scenes/SlotMachine';
import { Starfield } from './scenes/Starfield';

async function start(): Promise<void> {
  const host = document.querySelector<HTMLDivElement>('#game');
  if (!host) throw new Error('No se encuentra el elemento #game');

  const app = new Application();
  await app.init({
    background: 0x070b1f,
    resizeTo: host,
    antialias: true,
    autoDensity: true,
    resolution: Math.min(window.devicePixelRatio, 2),
  });
  host.appendChild(app.canvas);

  const starfield = new Starfield();
  const machine = new SlotMachine();
  app.stage.addChild(starfield, machine);

  const layout = (): void => {
    starfield.layout(app.screen.width, app.screen.height);
    machine.layout(app.screen.width, app.screen.height);
  };
  layout();
  app.renderer.on('resize', layout);

  app.ticker.add((ticker) => {
    starfield.update(ticker.deltaMS);
    machine.update(ticker.deltaMS);
  });

  window.addEventListener('keydown', (event) => {
    if (event.code !== 'Space') return;
    event.preventDefault();
    if (!event.repeat) void machine.spin();
  });
}

start().catch((error: unknown) => {
  console.error('No se pudo iniciar el juego', error);
});
