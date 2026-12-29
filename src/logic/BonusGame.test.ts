import { describe, expect, it } from 'vitest';
import { BONUS_BOARD, BONUS_SHOTS } from '../config/bonus';
import { BonusGame } from './BonusGame';
import { createSeededRng } from './rng';

const sum = (values: readonly number[]): number => values.reduce((a, b) => a + b, 0);

describe('BonusGame', () => {
  it('paga la suma de los platillos elegidos y termina al gastar los disparos', () => {
    const game = new BonusGame(createSeededRng(7), 2);
    const prizes = [0, 4, 8].map((target) => game.shoot(target));
    expect(game.total).toBe(sum(prizes));
    expect(game.isOver).toBe(true);
    expect(game.canShoot(1)).toBe(false);
    expect(() => game.shoot(1)).toThrow('platillo');

    const board = game.reveal();
    expect([board[0], board[4], board[8]]).toEqual(prizes);
    expect([...board].sort((a, b) => b - a)).toEqual(BONUS_BOARD.map((times) => times * 2));
  });

  it('no deja repetir platillo, salirse del tablero ni mirar antes de tiempo', () => {
    const game = new BonusGame(createSeededRng(1), 1);
    game.shoot(3);
    for (const target of [3, -1, 9]) expect(() => game.shoot(target)).toThrow('platillo');
    expect(game.shotsLeft).toBe(BONUS_SHOTS - 1);
    expect(() => game.reveal()).toThrow('terminado');
  });

  it('siempre se gana algo: no hay suficientes platillos vacíos para fallar todos', () => {
    expect(BONUS_BOARD.filter((prize) => prize === 0).length).toBeLessThan(BONUS_SHOTS);
  });

  it('ningún platillo es mejor que otro', () => {
    const rng = createSeededRng(5);
    const totals = BONUS_BOARD.map(() => 0);
    const games = 40_000;
    for (let i = 0; i < games; i++) {
      const game = new BonusGame(rng, 1);
      const target = i % totals.length;
      totals[target]! += game.shoot(target);
    }
    const average = sum(BONUS_BOARD) / BONUS_BOARD.length;
    for (const total of totals) {
      expect(Math.abs((total * totals.length) / games - average)).toBeLessThan(0.5);
    }
  });
});
