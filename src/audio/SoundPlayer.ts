import type { WinLevel } from '../config/celebration';
import { scheduleSound, startSpinHum, type SoundName } from './sounds';

const MASTER_VOLUME = 0.7;
const STORAGE_KEY = 'space-slot:muted';
/** Separación mínima entre monedas: más seguidas, serían un ruido continuo. */
const COIN_GAP_S = 0.075;

const WIN_SOUNDS: Readonly<Record<WinLevel, SoundName>> = {
  normal: 'winNormal',
  big: 'winBig',
  jackpot: 'winJackpot',
};

interface Output {
  context: AudioContext;
  master: GainNode;
}

/**
 * Reproduce los efectos del juego. Los navegadores no dejan sonar nada hasta que el jugador
 * toca algo, así que el audio se crea con la primera pulsación. Antes de eso, no hace nada.
 */
export class SoundPlayer {
  private output: Output | null = null;
  private isMuted = readMuted();
  private spinning = false;
  private stopHum: ((at: number) => void) | null = null;
  private winOutput: GainNode | null = null;
  private lastCoin = 0;

  get muted(): boolean {
    return this.isMuted;
  }

  /** Hay que llamarla dentro de una pulsación. También recupera el audio si se interrumpió. */
  unlock(): void {
    this.output ??= createOutput(this.isMuted);
    this.resume();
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
    saveMuted(this.isMuted);
    if (!this.output) return;
    const { context, master } = this.output;
    master.gain.setTargetAtTime(this.isMuted ? 0 : MASTER_VOLUME, context.currentTime, 0.015);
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
  }

  stopWin(): void {
    if (!this.output || !this.winOutput) return;
    this.winOutput.gain.setTargetAtTime(0, this.output.context.currentTime, 0.04);
    this.winOutput = null;
  }
}

function createOutput(muted: boolean): Output | null {
  try {
    const context = new AudioContext();
    const master = new GainNode(context, { gain: muted ? 0 : MASTER_VOLUME });
    // El compresor evita que se sature cuando coinciden varios efectos.
    master.connect(new DynamicsCompressorNode(context)).connect(context.destination);
    return { context, master };
  } catch (error) {
    console.warn('[sonido] No disponible: el juego sigue sin audio', error);
    return null;
  }
}

/** En navegación privada el almacenamiento puede estar bloqueado: se juega igual. */
function readMuted(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function saveMuted(muted: boolean): void {
  try {
    localStorage.setItem(STORAGE_KEY, muted ? '1' : '0');
  } catch {
    // Sin almacenamiento, la preferencia dura lo que dure la partida.
  }
}
