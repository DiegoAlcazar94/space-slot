import { Application } from 'pixi.js';
import { hasArt, loadArt, type Art } from './art/loadArt';
import { SoundPlayer } from './audio/SoundPlayer';
import { createCryptoRng, createSeededRng } from './logic/rng';
import { parseGame, serializeGame } from './logic/savedGame';
import { SlotGame } from './logic/SlotGame';
import { Background } from './scenes/Background';
import { BonusScreen } from './scenes/BonusScreen';
import { Characters } from './scenes/Characters';
import { DoubleScreen } from './scenes/DoubleScreen';
import { EscapeScreen } from './scenes/EscapeScreen';
import { GameScene } from './scenes/GameScene';
import { LoadingScreen } from './scenes/LoadingScreen';
import { InfoScreen } from './scenes/InfoScreen';
import { layoutScreen } from './scenes/screenLayout';
import { StartScreen } from './scenes/StartScreen';
import { BonusButton } from './ui/BonusButton';
import { InfoButton } from './ui/InfoButton';
import { MusicButton } from './ui/MusicButton';
import { MuteButton } from './ui/MuteButton';
import { TurboButton } from './ui/TurboButton';

const SAVE_KEY = 'space-slot:game';
const TURBO_KEY = 'space-slot:turbo';

/**
 * Continúa la partida guardada en este navegador. En desarrollo, abrir el juego con `?seed=42`
 * empieza siempre de cero y repite las mismas tiradas, sin tocar lo guardado.
 */
function createGame(): { game: SlotGame; isRestored: boolean } {
  const seed = new URLSearchParams(window.location.search).get('seed');
  if (import.meta.env.DEV && seed) {
    return { game: new SlotGame(createSeededRng(Number(seed))), isRestored: false };
  }
  const saved = parseGame(readItem(SAVE_KEY));
  const game = new SlotGame(createCryptoRng(), {
    saved,
    onChange: (state) => writeItem(SAVE_KEY, serializeGame(state)),
  });
  return { game, isRestored: saved !== undefined };
}

/** En navegación privada el almacenamiento puede estar bloqueado: se juega igual, sin guardar. */
function readItem(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeItem(key: string, text: string): void {
  try {
    localStorage.setItem(key, text);
  } catch {
    // Sin almacenamiento, la partida dura lo que dure la página.
  }
}

/** Espera a las imágenes enseñando el progreso. Sin imágenes, no hay nada que esperar. */
async function loadWithProgress(app: Application): Promise<Art> {
  if (!hasArt) return loadArt(() => {});

  const loading = new LoadingScreen();
  const layout = (): void => loading.layout(app.screen.width, app.screen.height);
  layout();
  app.renderer.on('resize', layout);
  app.stage.addChild(loading);

  const art = await loadArt((progress) => loading.setProgress(progress));
  app.renderer.off('resize', layout);
  loading.destroy({ children: true });
  return art;
}

/** Activa el audio con la primera pulsación y lo pausa al cambiar de pestaña. */
function createSound(): SoundPlayer {
  const sound = new SoundPlayer();
  for (const event of ['pointerup', 'keydown'] as const) {
    window.addEventListener(event, () => sound.unlock(), { capture: true });
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) sound.suspend();
    else sound.resume();
  });
  return sound;
}

async function start(): Promise<void> {
  const host = document.querySelector<HTMLDivElement>('#game');
  if (!host) throw new Error('No se encuentra el elemento #game');

  // Antes que PixiJS: así, en la primera pulsación, el audio ya existe cuando responde el botón.
  const sound = createSound();

  const app = new Application();
  await app.init({
    background: 0x070b1f,
    resizeTo: host,
    antialias: true,
    autoDensity: true,
    resolution: Math.min(window.devicePixelRatio, 2),
  });
  host.appendChild(app.canvas);

  const art = await loadWithProgress(app);
  const background = new Background(art);
  const characters = new Characters(art);
  const { game, isRestored } = createGame();
  const scene = new GameScene(game, sound, art, () => openDouble());
  if (isRestored) scene.welcomeBack();

  const closeInfo = (): void => {
    info.close();
    sound.play('click');
  };
  const openInfo = (): void => {
    // En la portada no se juega nada, aunque queden tiradas gratis de la partida anterior.
    if (!startScreen.isOpen && !scene.isIdle) return;
    info.open(game.lineBet);
    sound.play('click');
  };
  const info = new InfoScreen(art, closeInfo);
  const infoButton = new InfoButton(openInfo);

  const bonus = new BonusScreen(art, game, sound, {
    onPaid: () => scene.showBonusPaid(),
    onEscape: () => escape.start(),
  });
  const escape = new EscapeScreen(art, game, sound, {
    onPaid: () => scene.showBonusPaid(),
    onClose: () => {
      bonus.open();
      sound.play('click');
    },
  });
  const openBonus = (): void => {
    if (!scene.isIdle) return;
    bonus.open();
    sound.play('click');
  };
  const bonusButton = new BonusButton(openBonus);

  const double = new DoubleScreen(art, game, sound, {
    onChange: () => scene.refreshBalance(),
    onClose: (amount, stake) => {
      scene.showDoubleResult(amount, stake);
      sound.play(amount > stake ? 'winNormal' : 'click');
    },
  });
  const openDouble = (): void => {
    if (!scene.canDouble) return;
    double.open();
    sound.play('click');
  };

  const refreshSoundButtons = (): void => {
    muteButton.setMuted(sound.muted);
    musicButton.setOn(sound.musicAudible);
    startScreen.setMusicOn(sound.musicAudible);
  };
  const toggleMuted = (): void => {
    sound.toggleMuted();
    refreshSoundButtons();
  };
  const toggleMusic = (): void => {
    sound.toggleMusic();
    refreshSoundButtons();
  };
  const muteButton = new MuteButton(sound.muted, toggleMuted);
  const musicButton = new MusicButton(toggleMusic);

  scene.turbo = readItem(TURBO_KEY) === '1';
  const toggleTurbo = (): void => {
    if (startScreen.isOpen) return;
    scene.turbo = !scene.turbo;
    turboButton.setOn(scene.turbo);
    writeItem(TURBO_KEY, scene.turbo ? '1' : '0');
    sound.play('click');
  };
  const turboButton = new TurboButton(scene.turbo, toggleTurbo);

  // La portada tiene sus propios botones de música e información: los de las esquinas esperan.
  const gameOnly = [scene, infoButton, bonusButton, musicButton, turboButton];
  const showGame = (visible: boolean): void => {
    for (const item of gameOnly) item.visible = visible;
  };
  const enterGame = (): void => {
    if (!startScreen.isOpen) return;
    startScreen.close();
    showGame(true);
    sound.play('winNormal');
  };
  const startScreen = new StartScreen(art, {
    onPlay: enterGame,
    onMusic: toggleMusic,
    onInfo: openInfo,
  });
  showGame(false);
  refreshSoundButtons();

  // El altavoz va encima del cartel: se puede silenciar también durante un gran premio.
  app.stage.addChild(
    background,
    characters,
    scene,
    startScreen,
    infoButton,
    bonusButton,
    scene.celebration,
    muteButton,
    musicButton,
    turboButton,
    bonus,
    escape,
    double,
    info,
  );

  const layout = (): void => {
    const { width, height } = app.screen;
    const screen = layoutScreen(width, height, !characters.isEmpty);
    background.layout(width, height);
    characters.layout(screen.characters);
    scene.layout(screen.scene);
    startScreen.layout(screen.scene);
    scene.celebration.layout(width, height, screen.scene);
    info.layout(width, height);
    bonus.layout(width, height);
    escape.layout(width, height);
    double.layout(width, height);
    bonusButton.layout(width);
    infoButton.layout(width);
    muteButton.layout(width);
    musicButton.layout(width);
    turboButton.layout(width);
  };
  layout();
  app.renderer.on('resize', layout);

  app.ticker.add((ticker) => {
    background.update(ticker.deltaMS);
    // Las tiradas gratis pendientes esperan a que se pulse JUGAR.
    if (!startScreen.isOpen) scene.update(ticker.deltaMS);
    startScreen.update(ticker.deltaMS);
    scene.alpha = 1 - startScreen.alpha;
    bonus.update(ticker.deltaMS);
    escape.update(ticker.deltaMS);
    double.update(ticker.deltaMS);
    infoButton.setEnabled(scene.isIdle);
    bonusButton.setEnabled(scene.isIdle);
    // Durante el giro no cambia, para no adelantar que la tirada tiene premio.
    if (!scene.isSpinning) bonusButton.setProgress(game.stars, game.bonuses);
  });

  window.addEventListener('keydown', (event) => {
    if (event.code === 'Space') event.preventDefault();
    if (event.repeat) return;
    if (event.code === 'KeyM') toggleMuted();
    else if (event.code === 'KeyT') toggleTurbo();
    else if (info.visible) {
      // Con la tabla abierta, la barra la cierra: nunca apuesta sin que se vea la máquina.
      if (['Space', 'Escape', 'KeyI'].includes(event.code)) closeInfo();
    } else if (bonus.visible) {
      if (event.code === 'Escape' || event.code === 'KeyB') bonus.close();
      else if (event.code === 'Space') bonus.act();
      else if (/^Digit[1-9]$/.test(event.code)) bonus.pressNumber(Number(event.code.slice(-1)) - 1);
    } else if (escape.visible) {
      if (['Space', 'Enter'].includes(event.code)) escape.act();
      else if (/^Digit[1-3]$/.test(event.code)) escape.open(Number(event.code.slice(-1)) - 1);
    } else if (double.visible) {
      if (['Space', 'Enter', 'Escape'].includes(event.code)) double.act();
      else if (event.code === 'Digit1') double.pick(0);
      else if (event.code === 'Digit2') double.pick(1);
    } else if (event.code === 'KeyI') openInfo();
    else if (startScreen.isOpen) {
      if (['Space', 'Enter'].includes(event.code)) enterGame();
    } else if (event.code === 'KeyB') openBonus();
    else if (event.code === 'KeyD') openDouble();
    else if (event.code === 'Space') scene.act();
  });
}

start().catch((error: unknown) => {
  console.error('No se pudo iniciar el juego', error);
});
