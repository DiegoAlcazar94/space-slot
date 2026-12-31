import { describe, expect, it } from 'vitest';
import { VISIBLE_ROWS } from '../config/layout';
import { REEL_STRIPS } from '../config/reelStrips';
import type { SymbolId } from '../config/symbols';
import { visibleSymbols } from './strip';
import { hasTension } from './tension';

const last: SymbolId[] = ['jack', 'king', 'ace'];

describe('hasTension', () => {
  it('salta con dos portales, estén en la fila que estén', () => {
    expect(hasTension([['portal', 'jack', 'king'], ['jack', 'king', 'portal'], last])).toBe(true);
    expect(hasTension([['portal', 'jack', 'king'], ['jack', 'king', 'ace'], last])).toBe(false);
  });

  it('salta con dos símbolos caros en una línea, también con comodín', () => {
    expect(hasTension([['jack', 'martian', 'king'], ['king', 'martian', 'jack'], last])).toBe(true);
    expect(hasTension([['saucer', 'jack', 'king'], ['king', 'wild', 'ace'], last])).toBe(true);
  });

  it('no salta con premios pequeños ni con símbolos que no están en línea', () => {
    expect(hasTension([['jack', 'king', 'ace'], ['jack', 'king', 'ace'], last])).toBe(false);
    expect(hasTension([['saucer', 'jack', 'king'], ['ace', 'king', 'saucer'], last])).toBe(false);
  });

  it('no depende de lo que vaya a salir en la última rueda', () => {
    const first: SymbolId[][] = [['jack', 'martian', 'king'], ['king', 'martian', 'jack']];
    for (const end of [last, ['jack', 'martian', 'king'] as SymbolId[]]) {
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
