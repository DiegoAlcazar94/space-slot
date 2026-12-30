import { JACKPOT_ODDS, JACKPOT_PER_MILLE, JACKPOT_SEED } from '../config/jackpot';
import type { Rng } from './rng';

const UNITS = 1000;

/** Bote progresivo: crece con cada apuesta y puede tocar en cualquier tirada pagada. */
export class Jackpot {
  /** En milésimas de crédito: con decimales, los redondeos acabarían descuadrando el bote. */
  private units: number;

  /** `units` es el valor guardado de una partida anterior. */
  constructor(units = 0) {
    this.units = Math.max(units, JACKPOT_SEED * UNITS);
  }

  get state(): number {
    return this.units;
  }

  get amount(): number {
    return this.units / UNITS;
  }

  /** Suma la parte de esta apuesta y sortea el bote. Devuelve los créditos ganados, o 0. */
  play(rng: Rng, totalBet: number): number {
    this.units += totalBet * JACKPOT_PER_MILLE;
    if (rng.nextInt(JACKPOT_ODDS) < JACKPOT_ODDS - totalBet) return 0;
    // Se pagan créditos enteros. La fracción que sobra se queda en el bote siguiente.
    const fraction = this.units % UNITS;
    const prize = (this.units - fraction) / UNITS;
    this.units = JACKPOT_SEED * UNITS + fraction;
    return prize;
  }
}
