export type WinLevel = 'normal' | 'big' | 'mega' | 'epic';
/** Los niveles que abren cartel. */
export type BannerLevel = Exclude<WinLevel, 'normal'>;

/** Cuánto se queda en pantalla un aviso, como el de las tiradas gratis. */
export const ANNOUNCEMENT_MS = 2200;

/** Cuánto se enseña cada línea cuando hay varias premiadas. */
export const LINE_TURN_MS = 1400;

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

/**
 * Cuanto mayor es el premio, más larga y vistosa es la celebración. Con una línea basta: tres
 * pistolas son un gran premio, tres platillos un mega y tres marcianos un épico. Salen, de media,
 * cada 49, 154 y 835 tiradas pagadas, contando las gratis que dan.
 */
export const CELEBRATIONS: Readonly<Record<WinLevel, Celebration>> = {
  normal: { minBets: 0, countMs: 700, holdMs: 0, burstCoins: 12, rainPerSecond: 0 },
  big: { minBets: 8, countMs: 1800, holdMs: 1000, burstCoins: 20, rainPerSecond: 0 },
  mega: { minBets: 20, countMs: 3300, holdMs: 1800, burstCoins: 30, rainPerSecond: 30 },
  epic: { minBets: 100, countMs: 5500, holdMs: 2800, burstCoins: 50, rainPerSecond: 60 },
};
