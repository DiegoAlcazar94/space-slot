import { STARS_PER_BONUS } from '../config/bonus';

export interface BonusMeterState {
  /** Apuesta por línea de cada estrella reunida. */
  starBets: readonly number[];
  /** Valor de cada bono por jugar. */
  pending: readonly number[];
}

/** Guarda las estrellas reunidas y los bonos pendientes de jugar. */
export class BonusMeter {
  private readonly starBets: number[];
  private readonly pending: number[];

  constructor(state: BonusMeterState = { starBets: [], pending: [] }) {
    this.starBets = [...state.starBets];
    this.pending = [...state.pending];
  }

  get state(): BonusMeterState {
    return { starBets: [...this.starBets], pending: [...this.pending] };
  }

  get stars(): number {
    return this.starBets.length;
  }

  get bonuses(): number {
    return this.pending.length;
  }

  /** Apuesta por línea del próximo bono, o `undefined` si no hay ninguno. */
  get nextValue(): number | undefined {
    return this.pending[0];
  }

  /**
   * Suma una estrella y dice si completa un bono. El bono vale la apuesta media de sus
   * estrellas: así no sirve reunirlas apostando poco y subir la apuesta en la última.
   */
  addStar(lineBet: number): boolean {
    this.starBets.push(lineBet);
    if (this.stars < STARS_PER_BONUS) return false;
    this.pending.push(this.starBets.reduce((sum, bet) => sum + bet, 0) / STARS_PER_BONUS);
    this.starBets.length = 0;
    return true;
  }

  /** Gasta el bono más antiguo y devuelve su valor. */
  take(): number {
    const value = this.pending.shift();
    if (value === undefined) throw new Error('No hay bonos');
    return value;
  }
}
