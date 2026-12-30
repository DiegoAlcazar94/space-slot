import type { PayingSymbolId } from './symbols';

/**
 * Premio por 3 símbolos iguales en una línea, en veces la apuesta de esa línea.
 * Cuanto más raro es el símbolo, más paga. Las líneas devuelven un 85,99 % y los
 * bonos, un 9,67 %: en total, un 95,66 %. Cualquier cambio lo altera: compruébalo con
 * `npm run simulate`.
 */
export const PAYTABLE: Readonly<Record<PayingSymbolId, number>> = {
  martian: 500,
  saucer: 100,
  'ray-gun': 40,
  helmet: 15,
  rocket: 8,
  planet: 6,
};
