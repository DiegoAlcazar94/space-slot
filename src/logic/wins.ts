import type { Payline } from '../config/paylines';
import type { SymbolId } from '../config/symbols';

export interface LineWin {
  /** Posición de la línea en la lista de líneas del juego. */
  line: number;
  symbol: SymbolId;
  amount: number;
}

/** Busca las líneas con el mismo símbolo en todas las ruedas. `grid` va por rueda y fila. */
export function findWins(
  grid: readonly (readonly SymbolId[])[],
  paylines: readonly Payline[],
  paytable: Readonly<Record<SymbolId, number>>,
  lineBet: number,
): LineWin[] {
  const wins: LineWin[] = [];
  paylines.forEach((rows, line) => {
    const symbols = rows.map((row, reel) => grid[reel]?.[row]);
    const symbol = symbols[0];
    if (symbol !== undefined && symbols.every((other) => other === symbol)) {
      wins.push({ line, symbol, amount: paytable[symbol] * lineBet });
    }
  });
  return wins;
}
