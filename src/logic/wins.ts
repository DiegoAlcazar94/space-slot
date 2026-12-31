import type { Payline } from '../config/paylines';
import { PAYING_SYMBOL_IDS, type PayingSymbolId, type SymbolId } from '../config/symbols';

export type Paytable = Readonly<Record<PayingSymbolId, number>>;

export interface LineWin {
  /** Posición de la línea en la lista de líneas del juego. */
  line: number;
  /** Símbolo que se paga: el que completan los comodines, si los hay. */
  symbol: PayingSymbolId;
  amount: number;
}

/**
 * Busca las líneas con el mismo símbolo en todas las ruedas. El comodín vale por cualquiera
 * que tenga premio. `grid` va por rueda y fila.
 */
export function findWins(
  grid: readonly (readonly SymbolId[])[],
  paylines: readonly Payline[],
  paytable: Paytable,
  lineBet: number,
): LineWin[] {
  const wins: LineWin[] = [];
  paylines.forEach((rows, line) => {
    const symbol = lineSymbol(rows.map((row, reel) => grid[reel]?.[row]));
    if (symbol) wins.push({ line, symbol, amount: paytable[symbol] * lineBet });
  });
  return wins;
}

/** Símbolo que paga una línea, o `undefined` si no hay premio. */
export function lineSymbol(symbols: readonly (SymbolId | undefined)[]): PayingSymbolId | undefined {
  const base = symbols.find((symbol) => symbol !== 'wild');
  // Una línea entera de comodines vale por el símbolo que más paga.
  if (base === undefined) return symbols.includes(undefined) ? undefined : PAYING_SYMBOL_IDS[0];
  if (!symbols.every((symbol) => symbol === base || symbol === 'wild')) return undefined;
  return PAYING_SYMBOL_IDS.find((id) => id === base);
}
