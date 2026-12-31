import { PAYLINES } from '../config/paylines';
import { PAYTABLE } from '../config/paytable';
import { TENSION_MIN_PAY } from '../config/spin';
import type { SymbolId } from '../config/symbols';
import { hasPortals } from './freeSpins';
import { lineSymbol } from './wins';

/**
 * Dice si a la última rueda le falta un símbolo para un premio grande o para las tiradas gratis.
 *
 * Solo mira las ruedas que ya se han parado, igual que el jugador. Así, frenar la última no
 * adelanta si va a haber premio, y tampoco lo finge cuando es imposible.
 */
export function hasTension(grid: readonly (readonly SymbolId[])[]): boolean {
  const stopped = grid.slice(0, -1);
  if (hasPortals(stopped)) return true;
  return PAYLINES.some((rows) => {
    const symbol = lineSymbol(stopped.map((symbols, reel) => symbols[rows[reel]!]));
    return symbol !== undefined && PAYTABLE[symbol] >= TENSION_MIN_PAY;
  });
}
