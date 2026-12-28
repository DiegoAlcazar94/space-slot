import { AUTO_SPIN_PAUSE_MS, AUTO_SPINS } from '../config/autoSpin';

/** Tanda de tiradas automáticas: cuántas quedan y cuándo toca la siguiente. */
export class AutoSpin {
  private left = 0;
  private pause = 0;

  get remaining(): number {
    return this.left;
  }

  get isActive(): boolean {
    return this.left > 0;
  }

  /** La primera tirada sale sin esperar. */
  start(): void {
    this.left = AUTO_SPINS;
    this.pause = 0;
  }

  stop(): void {
    this.left = 0;
  }

  /**
   * Avanza la pausa. Hay que llamarla solo con el juego quieto. Devuelve `true` cuando toca
   * tirar, y entonces ya ha descontado esa tirada.
   */
  isDue(deltaMS: number): boolean {
    if (!this.isActive) return false;
    this.pause -= deltaMS;
    if (this.pause > 0) return false;
    this.left--;
    this.pause = AUTO_SPIN_PAUSE_MS;
    return true;
  }
}
