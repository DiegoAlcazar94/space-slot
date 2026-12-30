export type WinLevel = 'normal' | 'big' | 'jackpot';

/** Cuánto se queda en pantalla un aviso, como el de las tiradas gratis. */
export const ANNOUNCEMENT_MS = 2200;

interface Celebration {
  /** Premio mínimo para este nivel, en veces la apuesta total. */
  minBets: number;
  /** Cuánto tarda el contador en llegar al premio. */
  countMs: number;
  /** Cuánto se queda el cartel en pantalla cuando el contador termina. */
  holdMs: number;
  /** Monedas que saltan de la máquina al empezar. */
  burstCoins: number;
  /** Monedas por segundo que llueven mientras dura el contador. */
  rainPerSecond: number;
}

/** Cuanto mayor es el premio, más larga y vistosa es la celebración. */
export const CELEBRATIONS: Readonly<Record<WinLevel, Celebration>> = {
  normal: { minBets: 0, countMs: 700, holdMs: 0, burstCoins: 12, rainPerSecond: 0 },
  big: { minBets: 20, countMs: 2600, holdMs: 1800, burstCoins: 24, rainPerSecond: 28 },
  jackpot: { minBets: 100, countMs: 4500, holdMs: 2500, burstCoins: 40, rainPerSecond: 50 },
};
