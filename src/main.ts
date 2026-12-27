import { Application } from 'pixi.js';
import { createCryptoRng, createSeededRng, type Rng } from './logic/rng';
import { SlotGame } from './logic/SlotGame';
import { GameScene } from './scenes/GameScene';
import { Starfield } from './scenes/Starfield';

/** En desarrollo, abrir el juego con `?seed=42` repite siempre las mismas tiradas. */
function chooseRng(): Rng {
  const seed = new URLSearchParams(window.location.search).get('seed');
  if (import.meta.env.DEV && seed) return createSeededRng(Number(seed));
  return createCryptoRng();
}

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
  const scene = new GameScene(new SlotGame(chooseRng()));
  app.stage.addChild(starfield, scene);

  const layout = (): void => {
    starfield.layout(app.screen.width, app.screen.height);
    scene.layout(app.screen.width, app.screen.height);
  };
  layout();
  app.renderer.on('resize', layout);

  app.ticker.add((ticker) => {
    starfield.update(ticker.deltaMS);
    scene.update(ticker.deltaMS);
  });

  window.addEventListener('keydown', (event) => {
    if (event.code !== 'Space') return;
    event.preventDefault();
    if (!event.repeat) void scene.act();
  });
}

start().catch((error: unknown) => {
  console.error('No se pudo iniciar el juego', error);
});
