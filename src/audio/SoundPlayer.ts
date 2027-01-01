import type { WinLevel } from '../config/celebration';
import { renderMusic } from './music';
import { scheduleSound, startSpinHum, type SoundName } from './sounds';

const MASTER_VOLUME = 0.7;
/** La música acompaña: queda por debajo de los efectos, y más aún durante un premio. */
const MUSIC_VOLUME = 0.4;
const MUSIC_VOLUME_DURING_WIN = 0.1;

const MUTED_KEY = 'space-slot:muted';
const MUSIC_OFF_KEY = 'space-slot:music-off';
/** Separación mínima entre monedas: más seguidas, serían un ruido continuo. */
const COIN_GAP_S = 0.075;

const WIN_SOUNDS: Readonly<Record<WinLevel, SoundName>> = {
  normal: 'winNormal',
  big: 'winBig',
  mega: 'winBig',
  epic: 'winJackpot',
};

interface Output {
  context: AudioContext;
  master: GainNode;
  music: GainNode;
}

/**
 * Reproduce los efectos del juego. Los navegadores no dejan sonar nada hasta que el jugador
 * toca algo, así que el audio se crea con la primera pulsación. Antes de eso, no hace nada.
 */
export class SoundPlayer {
  private output: Output | null = null;
  private isMuted = readFlag(MUTED_KEY);
  private isMusicOn = !readFlag(MUSIC_OFF_KEY);
  private musicRequested = false;
  private spinning = false;
  private stopHum: ((at: number) => void) | null = null;
  private winOutput: GainNode | null = null;
  private lastCoin = 0;

  get muted(): boolean {
    return this.isMuted;
  }

  /** Si la música se oye de verdad: con todo en silencio, tampoco hay música. */
  get musicAudible(): boolean {
    return this.isMusicOn && !this.isMuted;
  }

  /** Hay que llamarla dentro de una pulsación. También recupera el audio si se interrumpió. */
  unlock(): void {
    this.output ??= createOutput(this.isMuted);
    this.resume();
    if (this.isMusicOn) void this.loadMusic();
  }

  suspend(): void {
    void this.output?.context.suspend().catch(() => {});
  }

  resume(): void {
    void this.output?.context.resume().catch(() => {});
  }

  /** Cambia el silencio y lo recuerda para la próxima visita. */
  toggleMuted(): void {
    this.isMuted = !this.isMuted;
    saveFlag(MUTED_KEY, this.isMuted);
    if (!this.output) return;
    const { context, master } = this.output;
    master.gain.setTargetAtTime(this.isMuted ? 0 : MASTER_VOLUME, context.currentTime, 0.015);
  }

  /** Pedir música con todo en silencio devuelve también el sonido: si no, no se oiría nada. */
  toggleMusic(): void {
    this.isMusicOn = !this.musicAudible;
    saveFlag(MUSIC_OFF_KEY, !this.isMusicOn);
    if (this.isMusicOn && this.isMuted) this.toggleMuted();
    if (this.isMusicOn) void this.loadMusic();
    this.refreshMusicVolume();
  }

  /** La prepara una sola vez y la deja sonando en bucle; después solo cambia su volumen. */
  private async loadMusic(): Promise<void> {
    if (!this.output || this.musicRequested) return;
    this.musicRequested = true;
    const { context, music } = this.output;
    try {
      const buffer = await renderMusic();
      const source = new AudioBufferSourceNode(context, { buffer, loop: true });
      source.connect(music);
      source.start();
      this.refreshMusicVolume();
    } catch (error) {
      console.warn('[sonido] Sin música: el juego sigue igual', error);
    }
  }

  private refreshMusicVolume(): void {
    if (!this.output) return;
    const { context, music } = this.output;
    const volume = this.winOutput ? MUSIC_VOLUME_DURING_WIN : MUSIC_VOLUME;
    music.gain.setTargetAtTime(this.isMusicOn ? volume : 0, context.currentTime, 0.15);
  }

  /**
   * La salida, solo si está en marcha. Lo que se programara con el audio en pausa sonaría
   * después todo junto: es mejor perderlo.
   */
  private get running(): Output | null {
    return this.output?.context.state === 'running' ? this.output : null;
  }

  play(name: SoundName, pitch = 1): void {
    if (!this.running) return;
    const { context, master } = this.running;
    scheduleSound(master, name, context.currentTime, pitch);
  }

  /** La primera tirada es la que enciende el audio, así que espera a que esté listo. */
  async startSpin(): Promise<void> {
    this.stopSpin();
    this.spinning = true;
    try {
      await this.output?.context.resume();
    } catch {
      return;
    }
    if (!this.spinning || this.stopHum || !this.running) return;
    this.play('spinStart');
    this.stopHum = startSpinHum(this.running.master, this.running.context.currentTime);
  }

  stopSpin(): void {
    this.spinning = false;
    if (this.output) this.stopHum?.(this.output.context.currentTime);
    this.stopHum = null;
  }

  coin(): void {
    if (!this.running) return;
    const now = this.running.context.currentTime;
    if (now - this.lastCoin < COIN_GAP_S) return;
    this.lastCoin = now;
    this.play('coin');
  }

  startWin(level: WinLevel): void {
    this.stopWin();
    if (!this.running) return;
    const { context, master } = this.running;
    // Con su propio volumen, la melodía se puede cortar si el jugador cierra el cartel.
    this.winOutput = new GainNode(context);
    this.winOutput.connect(master);
    scheduleSound(this.winOutput, WIN_SOUNDS[level], context.currentTime);
    this.refreshMusicVolume();
  }

  stopWin(): void {
    if (!this.output || !this.winOutput) return;
    this.winOutput.gain.setTargetAtTime(0, this.output.context.currentTime, 0.04);
    this.winOutput = null;
    this.refreshMusicVolume();
  }
}

function createOutput(muted: boolean): Output | null {
  try {
    const context = new AudioContext();
    const master = new GainNode(context, { gain: muted ? 0 : MASTER_VOLUME });
    // El compresor evita que se sature cuando coinciden varios efectos.
    master.connect(new DynamicsCompressorNode(context)).connect(context.destination);
    const music = new GainNode(context, { gain: 0 });
    music.connect(master);
    return { context, master, music };
  } catch (error) {
    console.warn('[sonido] No disponible: el juego sigue sin audio', error);
    return null;
  }
}

/** En navegación privada el almacenamiento puede estar bloqueado: se juega igual. */
function readFlag(key: string): boolean {
  try {
    return localStorage.getItem(key) === '1';
  } catch {
    return false;
  }
}

function saveFlag(key: string, value: boolean): void {
  try {
    localStorage.setItem(key, value ? '1' : '0');
  } catch {
    // Sin almacenamiento, la preferencia dura lo que dure la partida.
  }
}
