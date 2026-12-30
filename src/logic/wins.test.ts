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

describe('comodín', () => {
  const others = [['planet', 'saucer', 'rocket'], ['rocket', 'helmet', 'ray-gun']] as SymbolId[][];
  const middle = (...row: SymbolId[]) => wins(screen(others[0]!, row, others[1]!)).filter((win) => win.line === 0);

  it('completa la línea con el símbolo de los demás', () => {
    expect(middle('saucer', 'wild', 'saucer')).toEqual([{ line: 0, symbol: 'saucer', amount: PAYTABLE.saucer }]);
    expect(middle('wild', 'planet', 'wild')).toEqual([{ line: 0, symbol: 'planet', amount: PAYTABLE.planet }]);
  });

  it('no arregla una línea con dos símbolos distintos', () => {
    expect(middle('saucer', 'wild', 'planet')).toEqual([]);
  });

  it('tres comodines pagan como el mejor símbolo', () => {
    expect(middle('wild', 'wild', 'wild')).toEqual([{ line: 0, symbol: 'martian', amount: PAYTABLE.martian }]);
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
