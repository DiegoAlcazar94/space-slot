import { describe, expect, it } from 'vitest';
import { VISIBLE_ROWS } from '../config/layout';
import { REEL_STRIPS } from '../config/reelStrips';
import type { SymbolId } from '../config/symbols';
import { visibleSymbols } from './strip';
import { hasTension } from './tension';

const last: SymbolId[] = ['planet', 'rocket', 'helmet'];

describe('hasTension', () => {
  it('salta con dos portales, estén en la fila que estén', () => {
    expect(hasTension([['portal', 'planet', 'rocket'], ['planet', 'rocket', 'portal'], last])).toBe(true);
    expect(hasTension([['portal', 'planet', 'rocket'], ['planet', 'rocket', 'helmet'], last])).toBe(false);
  });

  it('salta con dos símbolos caros en una línea, también con comodín', () => {
    expect(hasTension([['planet', 'martian', 'rocket'], ['rocket', 'martian', 'planet'], last])).toBe(true);
    expect(hasTension([['saucer', 'planet', 'rocket'], ['rocket', 'wild', 'helmet'], last])).toBe(true);
  });

  it('no salta con premios pequeños ni con símbolos que no están en línea', () => {
    expect(hasTension([['planet', 'rocket', 'helmet'], ['planet', 'rocket', 'helmet'], last])).toBe(false);
    expect(hasTension([['saucer', 'planet', 'rocket'], ['helmet', 'rocket', 'saucer'], last])).toBe(false);
  });

  it('no depende de lo que vaya a salir en la última rueda', () => {
    const first: SymbolId[][] = [['planet', 'martian', 'rocket'], ['rocket', 'martian', 'planet']];
    for (const end of [last, ['planet', 'martian', 'rocket'] as SymbolId[]]) {
      expect(hasTension([...first, end])).toBe(true);
    }
  });

  it('es especial: ocurre entre 1 de cada 5 y 1 de cada 10 tiradas', () => {
    const [first, second] = REEL_STRIPS;
    let count = 0;
    first!.forEach((_, a) =>
      second!.forEach((__, b) => {
        const grid = [visibleSymbols(first!, a, VISIBLE_ROWS), visibleSymbols(second!, b, VISIBLE_ROWS), last];
        if (hasTension(grid)) count++;
      }),
    );
    const chance = count / (first!.length * second!.length);
    expect(chance).toBeGreaterThan(0.1);
    expect(chance).toBeLessThan(0.2);
  });
});
