import { describe, expect, it } from 'vitest';
import { REEL_COUNT, VISIBLE_ROWS } from '../config/layout';
import { INITIAL_STOPS, REEL_STRIPS } from '../config/reelStrips';
import { SYMBOL_IDS } from '../config/symbols';
import { createSeededRng, type Rng } from './rng';
import { drawOutcome } from './spinOutcome';
import { symbolAt, visibleSymbols } from './strip';

describe('tiras', () => {
  it('hay una tira y una parada inicial por rueda', () => {
    expect(REEL_STRIPS).toHaveLength(REEL_COUNT);
    expect(INITIAL_STOPS).toHaveLength(REEL_COUNT);
  });

  it.each(REEL_STRIPS.map((strip, reel) => ({ reel, strip })))(
    'la rueda $reel tiene las cantidades previstas',
    ({ reel, strip }) => {
      const counts = Object.fromEntries(
        SYMBOL_IDS.map((id) => [id, strip.filter((symbol) => symbol === id).length]),
      );
      expect(counts).toEqual({
        martian: 1, saucer: 2, 'ray-gun': 3, ace: 2, king: 3, portal: 2,
        // El comodín solo está en la rueda central, en el sitio de una Q y una J.
        ...(reel === 1 ? { queen: 3, jack: 6, wild: 2 } : { queen: 4, jack: 7, wild: 0 }),
      });
    },
  );

  it.each(REEL_STRIPS.map((strip, reel) => ({ reel, strip })))(
    'la rueda $reel nunca muestra un símbolo repetido',
    ({ strip }) => {
      strip.forEach((_, stop) => {
        expect(new Set(visibleSymbols(strip, stop, VISIBLE_ROWS)).size).toBe(VISIBLE_ROWS);
      });
    },
  );

  it('son circulares en los dos sentidos', () => {
    const strip = ['martian', 'saucer', 'jack', 'king'] as const;
    expect(visibleSymbols(strip, 3, 3)).toEqual(['king', 'martian', 'saucer']);
    expect(symbolAt(strip, -1)).toBe('king');
    expect(symbolAt(strip, -5)).toBe('king');
  });
});

describe('drawOutcome', () => {
  it('pide una parada por rueda y muestra lo que hay en ella', () => {
    const stops = [5, 0, 23];
    const maximums: number[] = [];
    const rng: Rng = {
      nextInt: (max) => {
        maximums.push(max);
        return stops[maximums.length - 1]!;
      },
    };

    const outcome = drawOutcome(rng, REEL_STRIPS, VISIBLE_ROWS);

    expect(maximums).toEqual([24, 24, 24]);
    expect(outcome.stops).toEqual(stops);
    expect(outcome.grid[0]).toEqual(REEL_STRIPS[0]!.slice(5, 8));
    expect(outcome.grid[2]).toEqual([
      REEL_STRIPS[2]![23],
      REEL_STRIPS[2]![0],
      REEL_STRIPS[2]![1],
    ]);
  });

  it('cada símbolo sale con la frecuencia que marca su tira', () => {
    const rng = createSeededRng(7);
    const spins = 100_000;
    const counts = REEL_STRIPS.map(() => new Map<string, number>());

    for (let i = 0; i < spins; i++) {
      drawOutcome(rng, REEL_STRIPS, VISIBLE_ROWS).grid.forEach((symbols, reel) => {
        const middle = symbols[1]!;
        counts[reel]!.set(middle, (counts[reel]!.get(middle) ?? 0) + 1);
      });
    }

    REEL_STRIPS.forEach((strip, reel) => {
      for (const id of SYMBOL_IDS) {
        const expected = strip.filter((symbol) => symbol === id).length / strip.length;
        const actual = (counts[reel]!.get(id) ?? 0) / spins;
        expect(Math.abs(actual - expected)).toBeLessThan(0.006);
      }
    });
  });
});
