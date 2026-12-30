import { describe, expect, it } from 'vitest';
import { MAX_DOUBLES } from '../config/double';
import { DoubleGame } from './DoubleGame';
import { createSeededRng, type Rng } from './rng';

const firstCardWins: Rng = { nextInt: () => 0 };

describe('DoubleGame', () => {
  it('dobla con cada acierto hasta el máximo de veces', () => {
    const game = new DoubleGame(firstCardWins, 12);
    for (let i = 1; i <= MAX_DOUBLES; i++) {
      expect(game.pick(0)).toBe(true);
      expect(game.amount).toBe(12 * 2 ** i);
    }
    expect(game.isOver).toBe(true);
    expect(() => game.pick(0)).toThrow('doblar');
  });

  it('fallar lo pierde todo y termina', () => {
    const game = new DoubleGame(firstCardWins, 12);
    game.pick(0);
    expect(game.pick(1)).toBe(false);
    expect(game.amount).toBe(0);
    expect(game.isOver).toBe(true);
  });

  it('a la larga ni da ni quita, se doble una vez o hasta el final', () => {
    const rng = createSeededRng(21);
    for (const [times, tolerance] of [[1, 0.02], [MAX_DOUBLES, 0.08]] as const) {
      const games = 100_000;
      let total = 0;
      for (let i = 0; i < games; i++) {
        const game = new DoubleGame(rng, 1);
        for (let n = 0; n < times && !game.isOver; n++) game.pick(i % 2 === 0 ? 0 : 1);
        total += game.amount;
      }
      expect(Math.abs(total / games - 1)).toBeLessThan(tolerance);
    }
  });
});
