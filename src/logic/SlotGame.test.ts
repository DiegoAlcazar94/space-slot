import { describe, expect, it } from 'vitest';
import { BONUS_SHOTS, STARS_PER_BONUS } from '../config/bonus';
import { LINE_BETS, STARTING_BALANCE } from '../config/credits';
import { JACKPOT_ODDS, JACKPOT_SEED } from '../config/jackpot';
import { PAYTABLE } from '../config/paytable';
import { REEL_STRIPS } from '../config/reelStrips';
import type { SymbolId } from '../config/symbols';
import { createSeededRng, type Rng } from './rng';
import { SlotGame } from './SlotGame';

/** RNG que siempre deja las ruedas en las mismas paradas y nunca da el bote. */
function fixedRng(stops: readonly number[]): Rng {
  let calls = 0;
  return { nextInt: (max) => (max === JACKPOT_ODDS ? 0 : stops[calls++ % stops.length]! % max) };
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

  it('las tiradas con premio dan un bono, y el bono se cobra', () => {
    const game = new SlotGame(fixedRng(stopsWithTopRow('planet', 'planet', 'planet')));
    expect(() => game.startBonus()).toThrow('bonos');
    for (let i = 1; i < STARS_PER_BONUS; i++) expect(game.spin().bonusEarned).toBe(false);
    expect(game.spin().bonusEarned).toBe(true);
    expect(game.nextBonusValue).toBe(game.lineBet);

    const before = game.balance;
    const bonus = game.startBonus();
    expect(game.bonuses).toBe(0);
    expect(() => game.startBonus()).toThrow('en juego');
    for (let target = 0; target < BONUS_SHOTS; target++) game.shootBonus(target);
    expect(bonus.total).toBeGreaterThan(0);
    expect(game.balance).toBe(before + bonus.total);
    expect(() => game.shootBonus(5)).toThrow('platillo');
  });

  it('la fuga de la nave gasta un bono y se cobra una sola vez, al terminar', () => {
    const game = new SlotGame(fixedRng(stopsWithTopRow('planet', 'planet', 'planet')));
    for (let i = 0; i < STARS_PER_BONUS; i++) game.spin();
    const before = game.balance;
    const escape = game.startEscape();
    expect(game.bonuses).toBe(0);
    expect(() => game.startBonus()).toThrow('en juego');

    // Prueba escotillas hasta pasar un piso o encontrar al marciano.
    const { safe } = game.openDoor(1);
    if (safe) {
      expect(game.balance).toBe(before);
      game.leaveEscape();
    }
    expect(escape.total).toBeGreaterThan(0);
    expect(game.balance).toBe(before + escape.total);
    expect(() => game.leaveEscape()).toThrow('salir');
    expect(game.balance).toBe(before + escape.total);
  });

  it('el bote se paga aunque no haya línea, y no da estrella', () => {
    const lucky: Rng = { nextInt: (max) => (max === JACKPOT_ODDS ? max - 1 : 0) };
    const game = new SlotGame(lucky);
    const round = game.spin();
    expect(round.wins).toEqual([]);
    expect(round.jackpot).toBe(JACKPOT_SEED);
    expect(round.totalWin).toBe(JACKPOT_SEED);
    expect(game.balance).toBe(990 + JACKPOT_SEED);
    expect(game.stars).toBe(0);
  });

  it('doblar suma o resta justo lo que hay en juego', () => {
    const game = new SlotGame(fixedRng(stopsWithTopRow('planet', 'planet', 'planet')));
    expect(() => game.startDouble()).toThrow('doblar');
    const { totalWin } = game.spin();
    const balance = game.balance;
    expect(game.doubleOffer).toBe(totalWin);

    const double = game.startDouble();
    expect(game.doubleOffer).toBe(0);
    let expected = balance;
    while (!double.isOver) {
      const stake = double.amount;
      expected += game.pickCard(0) ? stake : -stake;
      expect(game.balance).toBe(expected);
    }
    expect(() => game.pickCard(0)).toThrow('doblar');
  });

  it('solo se puede doblar el último premio', () => {
    const game = new SlotGame(fixedRng(stopsWithTopRow('planet', 'planet', 'planet')));
    game.spin();
    game.changeBet(1);
    expect(game.doubleOffer).toBe(0);
  });

  it('una tirada sin premio no da estrella', () => {
    const game = new SlotGame(fixedRng(LOSING_STOPS));
    game.spin();
    expect(game.stars).toBe(0);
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
      const bet = game.freeSpins > 0 ? 0 : game.totalBet;
      expected += game.spin().totalWin - bet;
      if (game.balance !== expected || game.balance < 0) throw new Error(`Descuadre en ${i}`);
      game.changeBet(i % 3 === 0 ? 1 : -1);
    }
    expect(game.balance).toBe(expected);
  });
});
