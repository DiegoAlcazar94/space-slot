import { BONUS_BOARD, BONUS_SHOTS, STARS_PER_BONUS } from '../config/bonus';
import { FREE_SPIN_MULTIPLIER, FREE_SPINS } from '../config/freeSpins';
import { PAYLINES, type Payline } from '../config/paylines';
import { PAYTABLE } from '../config/paytable';
import { REEL_STRIPS } from '../config/reelStrips';
import type { ReelStrip } from '../logic/strip';
import type { Paytable } from '../logic/wins';

export interface BonusModel {
  starsPerBonus: number;
  shots: number;
  /** Premios escondidos, en veces la apuesta por línea. */
  board: readonly number[];
}

export interface FreeSpinsModel {
  /** Tiradas que dan 3 portales. */
  count: number;
  multiplier: number;
}

/** Todo lo que determina las matemáticas de una slot. */
export interface MathModel {
  strips: readonly ReelStrip[];
  paylines: readonly Payline[];
  paytable: Paytable;
  bonus?: BonusModel;
  freeSpins?: FreeSpinsModel;
}

/** El modelo con el que se juega. */
export const GAME_MODEL: MathModel = {
  strips: REEL_STRIPS,
  paylines: PAYLINES,
  paytable: PAYTABLE,
  bonus: { starsPerBonus: STARS_PER_BONUS, shots: BONUS_SHOTS, board: BONUS_BOARD },
  freeSpins: { count: FREE_SPINS, multiplier: FREE_SPIN_MULTIPLIER },
};
