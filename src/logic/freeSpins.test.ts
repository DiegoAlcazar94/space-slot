import { describe, expect, it } from 'vitest';
import { STARTING_BALANCE } from '../config/credits';
import { FREE_SPIN_MULTIPLIER, FREE_SPINS } from '../config/freeSpins';
import { JACKPOT_ODDS } from '../config/jackpot';
import { PAYTABLE } from '../config/paytable';
import { REEL_STRIPS } from '../config/reelStrips';
import type { SymbolId } from '../config/symbols';
import { FreeSpinsRound, hasPortals } from './freeSpins';
import type { Rng } from './rng';
import { SlotGame } from './SlotGame';

const stopsFor = (symbol: SymbolId): number[] => REEL_STRIPS.map((strip) => strip.indexOf(symbol));

/** RNG que deja las ruedas en las paradas indicadas, tirada a tirada. Al acabar, no hay premio. */
function scriptedRng(...spins: number[][]): Rng {
  const stops = spins.flat();
  return { nextInt: (max) => (max === JACKPOT_ODDS ? 0 : (stops.shift() ?? 0) % max) };
}

describe('portales', () => {
  it('cuentan en cualquier fila, pero hace falta uno por rueda', () => {
    const grid: SymbolId[][] = [
      ['portal', 'planet', 'rocket'],
      ['planet', 'rocket', 'portal'],
      ['helmet', 'portal', 'planet'],
    ];
    expect(hasPortals(grid)).toBe(true);
    expect(hasPortals([...grid.slice(0, 2), ['wild', 'planet', 'rocket']])).toBe(false);
  });
});

describe('ronda de tiradas gratis', () => {
  it('se alarga con más portales y resume el total al acabar', () => {
    const round = new FreeSpinsRound();
    expect(() => round.take()).toThrow('gratis');
    round.award();
    round.take();
    expect(round.settle(10)).toBeUndefined();
    round.award();
    for (let i = 2; i < FREE_SPINS * 2; i++) {
      round.take();
      expect(round.settle(0)).toBeUndefined();
    }
    round.take();
    expect(round.settle(5)).toEqual({ spins: FREE_SPINS * 2, won: 15 });
  });

  it('no cuestan nada, multiplican el premio y bloquean la apuesta', () => {
    const game = new SlotGame(scriptedRng(stopsFor('portal'), stopsFor('saucer')));
    const trigger = game.spin();
    expect(trigger).toMatchObject({ free: false, freeSpinsWon: FREE_SPINS });
    expect(game.freeSpins).toBe(FREE_SPINS);
    expect(game.canChangeBet(1)).toBe(false);
    expect(game.isBroke).toBe(false);

    const before = game.balance;
    expect(before).toBe(STARTING_BALANCE - game.totalBet + trigger.totalWin);
    const free = game.spin();
    expect(free.free).toBe(true);
    expect(free.balanceAfterBet).toBe(before);
    expect(free.jackpot).toBe(0);
    expect(free.wins).toContainEqual({
      line: 1,
      symbol: 'saucer',
      amount: PAYTABLE.saucer * game.lineBet * FREE_SPIN_MULTIPLIER,
    });

    let last = free;
    while (game.freeSpins > 0) last = game.spin();
    expect(last.freeSummary).toEqual({ spins: FREE_SPINS, won: free.totalWin });
    expect(game.balance).toBe(before + free.totalWin);
    expect(game.spin().free).toBe(false);
  });
});
