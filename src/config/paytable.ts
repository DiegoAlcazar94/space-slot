import type { SymbolId } from './symbols';

/**
 * Premio por 3 símbolos iguales en una línea, en veces la apuesta de esa línea.
 * Cuanto más raro es el símbolo, más paga. Con estos valores el RTP es del 95,49 %:
 * cualquier cambio lo altera, así que compruébalo con `npm run simulate`.
 */
export const PAYTABLE: Readonly<Record<SymbolId, number>> = {
  martian: 500,
  saucer: 200,
  'ray-gun': 100,
  helmet: 30,
  rocket: 12,
  planet: 6,
};
