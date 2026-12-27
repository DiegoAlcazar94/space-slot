import type { SymbolId } from './symbols';

/**
 * Premio por 3 símbolos iguales en una línea, en veces la apuesta de esa línea.
 * Cuanto más raro es el símbolo, más paga. Valores provisionales hasta el paso de matemáticas.
 */
export const PAYTABLE: Readonly<Record<SymbolId, number>> = {
  rocket: 250,
  ufo: 100,
  planet: 40,
  comet: 30,
  moon: 16,
  star: 9,
};
