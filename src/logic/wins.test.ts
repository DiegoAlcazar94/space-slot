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
      wins(screen(['planet', 'planet', 'rocket'], ['rocket', 'saucer', 'planet'], ['saucer', 'ray-gun', 'ray-gun'])),
    ).toEqual([]);
  });

  it('paga una horizontal y multiplica por la apuesta de línea', () => {
    const grid = screen(['planet', 'saucer', 'rocket'], ['martian', 'martian', 'martian'], ['rocket', 'planet', 'saucer']);
    expect(wins(grid, 5)).toEqual([{ line: 0, symbol: 'martian', amount: PAYTABLE.martian * 5 }]);
  });

  it('paga las dos diagonales a la vez', () => {
    const grid = screen(['rocket', 'saucer', 'rocket'], ['planet', 'rocket', 'ray-gun'], ['rocket', 'planet', 'rocket']);
    expect(wins(grid)).toEqual([
      { line: 3, symbol: 'rocket', amount: PAYTABLE.rocket },
      { line: 4, symbol: 'rocket', amount: PAYTABLE.rocket },
    ]);
  });

  it('paga las tres horizontales con símbolos distintos', () => {
    const grid = screen(['planet', 'planet', 'planet'], ['saucer', 'saucer', 'saucer'], ['ray-gun', 'ray-gun', 'ray-gun']);
    expect(wins(grid).map((win) => win.amount)).toEqual([
      PAYTABLE.saucer,
      PAYTABLE.planet,
      PAYTABLE['ray-gun'],
    ]);
  });
});
