import { STARS_PER_BONUS } from '../config/bonus';
import { LINE_BETS } from '../config/credits';
import type { SavedGame } from './SlotGame';

/** Sube si cambia el formato: una partida de otra versión no se intenta leer. */
const VERSION = 1;

export function serializeGame(game: SavedGame): string {
  return JSON.stringify({ version: VERSION, ...game });
}

/** Recupera una partida, o `undefined` si falta, está dañada o contiene valores imposibles. */
export function parseGame(text: string | null): SavedGame | undefined {
  if (!text) return undefined;
  try {
    const data = JSON.parse(text) as SavedGame & { version: number };
    const { version, credits, lineBetIndex, meter, freeSpins, jackpot } = data;
    const { starBets, pending } = meter;
    const { left, played, won } = freeSpins;
    const maxBet = Math.max(...LINE_BETS);
    const isValid =
      version === VERSION &&
      [credits, jackpot, left, played, won].every(isCount) &&
      LINE_BETS[lineBetIndex] !== undefined &&
      Array.isArray(starBets) &&
      starBets.length < STARS_PER_BONUS &&
      starBets.every((bet) => LINE_BETS.includes(bet)) &&
      Array.isArray(pending) &&
      pending.every((value) => typeof value === 'number' && value > 0 && value <= maxBet);
    if (!isValid) return undefined;
    return {
      credits,
      lineBetIndex,
      meter: { starBets, pending },
      freeSpins: { left, played, won },
      jackpot,
    };
  } catch {
    return undefined;
  }
}

function isCount(value: unknown): boolean {
  return Number.isSafeInteger(value) && (value as number) >= 0;
}
