import type { PayingSymbolId } from './symbols';

/**
 * Premio por 3 símbolos iguales en una línea, en veces la apuesta de esa línea. Las líneas
 * devuelven un 69,62 %, las tiradas gratis un 14,40 %, los bonos un 7,51 % y el bote un 4 %: en
 * total, un 95,53 %. Cualquier cambio lo altera: compruébalo con `npm run simulate`.
 */
export const PAYTABLE: Readonly<Record<PayingSymbolId, number>> = {
  martian: 500,
  saucer: 100,
  'ray-gun': 40,
  ace: 32,
  king: 20,
  queen: 12,
  jack: 6,
};
