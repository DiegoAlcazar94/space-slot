import { ESCAPE_CONSOLATION, ESCAPE_DOORS, ESCAPE_PRIZES } from '../config/escape';
import type { Rng } from './rng';

/**
 * Fuga de la nave: en cada piso se elige una escotilla. Si está libre, el premio sube y se puede
 * salir con él o seguir. El marciano se esconde antes de elegir y no cambia de sitio.
 */
export class EscapeGame {
  private readonly martians: readonly number[];
  private passed = 0;
  private state: 'playing' | 'caught' | 'out' = 'playing';

  /** `lineBet` es la apuesta por línea con la que se ganó el bono. */
  constructor(
    rng: Rng,
    private readonly lineBet: number,
  ) {
    this.martians = ESCAPE_PRIZES.map(() => rng.nextInt(ESCAPE_DOORS));
  }

  /** Pisos superados. */
  get floor(): number {
    return this.passed;
  }

  get isOver(): boolean {
    return this.state !== 'playing';
  }

  get isCaught(): boolean {
    return this.state === 'caught';
  }

  /** Antes del primer piso no hay nada que cobrar. */
  get canLeave(): boolean {
    return !this.isOver && this.passed > 0;
  }

  /** Créditos que se lleva el jugador si termina ahora. */
  get total(): number {
    const times = this.isCaught ? ESCAPE_CONSOLATION : (ESCAPE_PRIZES[this.passed - 1] ?? 0);
    return Math.round(times * this.lineBet);
  }

  /** Abre una escotilla y dice dónde estaba el marciano. Superar el último piso termina la fuga. */
  open(door: number): { martian: number; safe: boolean } {
    if (this.isOver || !Number.isInteger(door) || door < 0 || door >= ESCAPE_DOORS) {
      throw new Error(`No se puede abrir la escotilla ${door}`);
    }
    const martian = this.martians[this.passed]!;
    const safe = door !== martian;
    if (safe) this.passed++;
    if (!safe) this.state = 'caught';
    else if (this.passed === ESCAPE_PRIZES.length) this.state = 'out';
    return { martian, safe };
  }

  leave(): void {
    if (!this.canLeave) throw new Error('Todavía no se puede salir');
    this.state = 'out';
  }
}
