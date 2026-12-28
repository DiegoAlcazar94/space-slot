import { describe, expect, it } from 'vitest';
import { LINE_BETS, STARTING_BALANCE } from '../config/credits';
import { PAYTABLE } from '../config/paytable';
import { REEL_STRIPS } from '../config/reelStrips';
import type { SymbolId } from '../config/symbols';
import { createSeededRng, type Rng } from './rng';
import { SlotGame } from './SlotGame';

/** RNG que siempre deja las ruedas en las mismas paradas. */
function fixedRng(stops: readonly number[]): Rng {
  let calls = 0;
  return { nextInt: () => stops[calls++ % stops.length]! };
}

const stopsWithTopRow = (...symbols: SymbolId[]) =>
  symbols.map((symbol, reel) => REEL_STRIPS[reel]!.indexOf(symbol));

const LOSING_STOPS = [0, 0, 0];

describe('SlotGame', () => {
  it('empieza con el saldo inicial y apuesta 2 créditos en 5 líneas', () => {
    const game = new SlotGame(fixedRng(LOSING_STOPS));
    expect(game.balance).toBe(STARTING_BALANCE);
    expect(game.totalBet).toBe(10);
  });

  it('descuenta la apuesta cuando no hay premio', () => {
    const game = new SlotGame(fixedRng(LOSING_STOPS));
    const round = game.spin();
    expect(round.totalWin).toBe(0);
    expect(round.balanceAfterBet).toBe(990);
    expect(game.balance).toBe(990);
  });

  it('paga el premio después de descontar la apuesta', () => {
    const game = new SlotGame(fixedRng(stopsWithTopRow('martian', 'martian', 'martian')));
    const round = game.spin();
    expect(round.wins).toContainEqual({ line: 1, symbol: 'martian', amount: PAYTABLE.martian * 2 });
    expect(round.balanceAfterBet).toBe(990);
    expect(game.balance).toBe(990 + round.totalWin);
  });

  it('cambia la apuesta sin salirse de los límites', () => {
    const game = new SlotGame(fixedRng(LOSING_STOPS));
    for (let i = 0; i < 10; i++) game.changeBet(1);
    expect(game.lineBet).toBe(LINE_BETS.at(-1));
    expect(game.canChangeBet(1)).toBe(false);
    for (let i = 0; i < 10; i++) game.changeBet(-1);
    expect(game.lineBet).toBe(LINE_BETS[0]);
    expect(game.canChangeBet(-1)).toBe(false);
  });

  it('no deja tirar ni recargar cuando no toca', () => {
    const game = new SlotGame(fixedRng(LOSING_STOPS));
    for (let i = 0; i < 99; i++) game.spin();
    expect(game.balance).toBe(10);

    game.changeBet(1);
    expect(game.canSpin).toBe(false);
    expect(game.isBroke).toBe(false);
    expect(() => game.spin()).toThrow('saldo');
    game.refill();
    expect(game.balance).toBe(10);

    game.changeBet(-1);
    game.spin();
    expect(game.isBroke).toBe(true);
    game.refill();
    expect(game.balance).toBe(STARTING_BALANCE);
  });

  it('las cuentas cuadran y el saldo nunca es negativo', () => {
    const game = new SlotGame(createSeededRng(99));
    let expected = game.balance;
    for (let i = 0; i < 20_000; i++) {
      if (game.isBroke) {
        game.refill();
        expected = STARTING_BALANCE;
      }
      while (!game.canSpin) game.changeBet(-1);
      const bet = game.totalBet;
      expected += game.spin().totalWin - bet;
      if (game.balance !== expected || game.balance < 0) throw new Error(`Descuadre en ${i}`);
      game.changeBet(i % 3 === 0 ? 1 : -1);
    }
    expect(game.balance).toBe(expected);
  });
});
