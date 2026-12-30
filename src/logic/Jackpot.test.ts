import { describe, expect, it } from 'vitest';
import { JACKPOT_ODDS, JACKPOT_SEED } from '../config/jackpot';
import { Jackpot } from './Jackpot';
import { createSeededRng, type Rng } from './rng';

const always = (value: number): Rng => ({ nextInt: () => value });

describe('Jackpot', () => {
  it('crece un 1,5 % de cada apuesta mientras no toca', () => {
    const jackpot = new Jackpot();
    for (let i = 0; i < 100; i++) expect(jackpot.play(always(0), 10)).toBe(0);
    expect(jackpot.amount).toBe(JACKPOT_SEED + 15);
  });

  it('paga créditos enteros y guarda la fracción para el siguiente', () => {
    const jackpot = new Jackpot();
    for (let i = 0; i < 10; i++) jackpot.play(always(0), 10);
    expect(jackpot.play(always(JACKPOT_ODDS - 1), 10)).toBe(JACKPOT_SEED + 1);
    expect(jackpot.amount).toBeCloseTo(JACKPOT_SEED + 0.65, 9);
  });

  it.each([5, 10, 50])('con apuesta %i, la probabilidad es proporcional', (bet) => {
    const jackpot = new Jackpot();
    expect(jackpot.play(always(JACKPOT_ODDS - bet - 1), bet)).toBe(0);
    expect(jackpot.play(always(JACKPOT_ODDS - bet), bet)).toBeGreaterThan(0);
  });

  it('devuelve de media el 4 % de lo apostado', () => {
    const jackpot = new Jackpot();
    const rng = createSeededRng(11);
    const spins = 2_000_000;
    let won = 0;
    for (let i = 0; i < spins; i++) won += jackpot.play(rng, 50);
    expect(won / (spins * 50)).toBeCloseTo(0.04, 2);
  });
});
