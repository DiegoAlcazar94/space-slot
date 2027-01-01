import { CELEBRATIONS, type WinLevel } from '../config/celebration';

export function winLevel(totalWin: number, totalBet: number): WinLevel {
  const bets = totalWin / totalBet;
  if (bets >= CELEBRATIONS.epic.minBets) return 'epic';
  if (bets >= CELEBRATIONS.mega.minBets) return 'mega';
  if (bets >= CELEBRATIONS.big.minBets) return 'big';
  return 'normal';
}

/**
 * Contador que sube de 0 al premio y luego espera un momento. Solo es presentación: los
 * créditos ya están pagados, así que saltárselo nunca cambia el resultado.
 */
export class WinCounter {
  readonly level: WinLevel;
  private elapsed = 0;

  constructor(
    readonly total: number,
    totalBet: number,
  ) {
    this.level = winLevel(total, totalBet);
  }

  /** Créditos que se enseñan en este momento. Frena al acercarse al final. */
  get shown(): number {
    const progress = Math.min(1, this.elapsed / CELEBRATIONS[this.level].countMs);
    return Math.round(this.total * (1 - (1 - progress) ** 2));
  }

  get isCounting(): boolean {
    return this.elapsed < CELEBRATIONS[this.level].countMs;
  }

  get isDone(): boolean {
    const { countMs, holdMs } = CELEBRATIONS[this.level];
    return this.elapsed >= countMs + holdMs;
  }

  advance(deltaMS: number): void {
    this.elapsed += deltaMS;
  }

  /** La primera vez enseña ya la cifra final; la segunda, termina. */
  skip(): void {
    const { countMs, holdMs } = CELEBRATIONS[this.level];
    this.elapsed = this.isCounting ? countMs : countMs + holdMs;
  }
}
