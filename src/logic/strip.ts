import type { SymbolId } from '../config/symbols';

/** Tira circular de símbolos de una rueda, de arriba abajo. */
export type ReelStrip = readonly SymbolId[];

/** Símbolo en una posición de la tira. Admite cualquier entero: al acabar, vuelve a empezar. */
export function symbolAt(strip: ReelStrip, index: number): SymbolId {
  const symbol = strip[((index % strip.length) + strip.length) % strip.length];
  if (symbol === undefined) throw new RangeError(`Posición no válida: ${index}`);
  return symbol;
}

/** Símbolos que se ven, de arriba abajo, cuando la parada `stop` queda en la fila superior. */
export function visibleSymbols(strip: ReelStrip, stop: number, rows: number): SymbolId[] {
  return Array.from({ length: rows }, (_, row) => symbolAt(strip, stop + row));
}
