import type { SymbolId } from '../config/symbols';
import { symbolAt, type ReelStrip } from '../logic/strip';

/**
 * Cinta que recorre una rueda en un giro, de abajo arriba: lo que se ve ahora, `fillerRows`
 * símbolos de paso, el resultado y uno más, que asoma por arriba durante el rebote.
 *
 * Los símbolos de paso son los que preceden al resultado en la tira real. Hay un salto justo
 * después de lo visible: así la duración del giro no depende de la parada que haya tocado.
 */
export function buildSpinTape(
  visible: readonly SymbolId[],
  strip: ReelStrip,
  stop: number,
  fillerRows: number,
): SymbolId[] {
  const tape = [...visible].reverse();
  for (let offset = visible.length - 1 + fillerRows; offset >= -1; offset--) {
    tape.push(symbolAt(strip, stop + offset));
  }
  return tape;
}
