import { describe, expect, it } from 'vitest';
import { REEL_COUNT, VISIBLE_ROWS } from '../config/layout';
import { PAYLINES } from '../config/paylines';
import { PAYTABLE } from '../config/paytable';
import type { SymbolId } from '../config/symbols';
import { findWins } from './wins';

/** Escribe la pantalla por filas, como se ve, y la convierte a ruedas. */
const screen = (...rows: SymbolId[][]): SymbolId[][] =>
  rows[0]!.map((_, reel) => rows.map((row) => row[reel]!));

const wins = (grid: SymbolId[][], lineBet = 1) => findWins(grid, PAYLINES, PAYTABLE, lineBet);

describe('líneas de premio', () => {
  it('son distintas y caben en la pantalla', () => {
    expect(new Set(PAYLINES.map(String)).size).toBe(PAYLINES.length);
    for (const line of PAYLINES) {
      expect(line).toHaveLength(REEL_COUNT);
      for (const row of line) expect(row >= 0 && row < VISIBLE_ROWS).toBe(true);
    }
  });
});

describe('findWins', () => {
  it('no paga sin 3 iguales en línea', () => {
    expect(
      wins(screen(['star', 'star', 'moon'], ['moon', 'ufo', 'star'], ['ufo', 'comet', 'comet'])),
    ).toEqual([]);
  });

  it('paga una horizontal y multiplica por la apuesta de línea', () => {
    const grid = screen(['star', 'ufo', 'moon'], ['rocket', 'rocket', 'rocket'], ['moon', 'star', 'ufo']);
    expect(wins(grid, 5)).toEqual([{ line: 0, symbol: 'rocket', amount: PAYTABLE.rocket * 5 }]);
  });

  it('paga las dos diagonales a la vez', () => {
    const grid = screen(['moon', 'ufo', 'moon'], ['star', 'moon', 'comet'], ['moon', 'star', 'moon']);
    expect(wins(grid)).toEqual([
      { line: 3, symbol: 'moon', amount: PAYTABLE.moon },
      { line: 4, symbol: 'moon', amount: PAYTABLE.moon },
    ]);
  });

  it('paga las tres horizontales con símbolos distintos', () => {
    const grid = screen(['star', 'star', 'star'], ['ufo', 'ufo', 'ufo'], ['comet', 'comet', 'comet']);
    expect(wins(grid).map((win) => win.amount)).toEqual([
      PAYTABLE.ufo,
      PAYTABLE.star,
      PAYTABLE.comet,
    ]);
  });
});
