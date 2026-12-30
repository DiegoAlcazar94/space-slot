import type { PayingSymbolId } from './symbols';

/**
 * Premio por 3 símbolos iguales en una línea, en veces la apuesta de esa línea.
 * Cuanto más raro es el símbolo, más paga. Las líneas devuelven un 68,79 %, las
 * tiradas gratis un 14,23 %, los bonos un 8,47 % y el bote un 4 %: en total, un 95,50 %. Cualquier cambio lo altera: compruébalo con
 * `npm run simulate`.
 */
export const PAYTABLE: Readonly<Record<PayingSymbolId, number>> = {
  martian: 500,
  saucer: 100,
  'ray-gun': 40,
  helmet: 12,
  rocket: 8,
  planet: 6,
};
