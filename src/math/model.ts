import { PAYLINES, type Payline } from '../config/paylines';
import { PAYTABLE } from '../config/paytable';
import { REEL_STRIPS } from '../config/reelStrips';
import type { SymbolId } from '../config/symbols';
import type { ReelStrip } from '../logic/strip';

/** Todo lo que determina las matemáticas de una slot. */
export interface MathModel {
  strips: readonly ReelStrip[];
  paylines: readonly Payline[];
  paytable: Readonly<Record<SymbolId, number>>;
}

/** El modelo con el que se juega. */
export const GAME_MODEL: MathModel = {
  strips: REEL_STRIPS,
  paylines: PAYLINES,
  paytable: PAYTABLE,
};
