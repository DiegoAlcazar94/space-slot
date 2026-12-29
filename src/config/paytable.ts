import type { SymbolId } from './symbols';

/**
 * Premio por 3 símbolos iguales en una línea, en veces la apuesta de esa línea.
 * Cuanto más raro es el símbolo, más paga. Las líneas devuelven un 87,06 % y los
 * bonos, un 8,39 %: en total, un 95,45 %. Cualquier cambio lo altera: compruébalo con
 * `npm run simulate`.
 */
export const PAYTABLE: Readonly<Record<SymbolId, number>> = {
  martian: 500,
  saucer: 200,
  'ray-gun': 80,
  helmet: 25,
  rocket: 12,
  planet: 6,
};
