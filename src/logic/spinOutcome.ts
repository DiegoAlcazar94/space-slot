import type { SymbolId } from '../config/symbols';
import type { Rng } from './rng';
import { visibleSymbols, type ReelStrip } from './strip';

export interface SpinOutcome {
  /** Parada de cada rueda: la posición de su tira que queda en la fila superior. */
  stops: number[];
  /** Símbolos visibles por rueda, de arriba abajo. */
  grid: SymbolId[][];
}

/** Decide una tirada completa: una parada al azar por rueda. No sabe nada de la animación. */
export function drawOutcome(rng: Rng, strips: readonly ReelStrip[], rows: number): SpinOutcome {
  const stops = strips.map((strip) => rng.nextInt(strip.length));
  const grid = strips.map((strip, reel) => visibleSymbols(strip, stops[reel]!, rows));
  return { stops, grid };
}
