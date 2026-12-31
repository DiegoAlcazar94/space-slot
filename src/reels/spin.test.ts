import { describe, expect, it } from 'vitest';
import { VISIBLE_ROWS } from '../config/layout';
import { REEL_STRIPS } from '../config/reelStrips';
import {
  BASE_FILLER_ROWS,
  BOUNCE_ROWS,
  EXTRA_FILLER_ROWS_PER_REEL,
  SPIN_SPEED,
  TENSION_SLOW_ROWS,
} from '../config/spin';
import { TURBO_BASE_FILLER_ROWS, TURBO_EXTRA_FILLER_ROWS_PER_REEL } from '../config/turbo';
import { symbolAt, visibleSymbols } from '../logic/strip';
import { spinDuration, spinPosition } from './spinMotion';
import { buildSpinTape } from './spinTape';

describe('buildSpinTape', () => {
  const strip = REEL_STRIPS[0]!;

  it.each([0, 1, 12, 23])('empieza en lo visible y acaba en la parada %i', (stop) => {
    const visible = visibleSymbols(strip, 9, VISIBLE_ROWS);
    const fillerRows = 30;
    const tape = buildSpinTape(visible, strip, stop, fillerRows);
    const landing = VISIBLE_ROWS + fillerRows;

    expect(tape).toHaveLength(landing + VISIBLE_ROWS + 1);
    expect(tape.slice(0, VISIBLE_ROWS).reverse()).toEqual(visible);
    expect(tape.slice(landing, landing + VISIBLE_ROWS).reverse()).toEqual(
      visibleSymbols(strip, stop, VISIBLE_ROWS),
    );
    expect(tape.at(-1)).toBe(symbolAt(strip, stop - 1));
  });
});

describe('ritmo del giro', () => {
  const seconds = (base: number, extra: number, reel: number): number =>
    spinDuration(VISIBLE_ROWS + base + extra * reel) / 1000;

  it('las ruedas paran a los 2,1, 2,7 y 3,4 segundos', () => {
    const stops = [0, 1, 2].map((reel) =>
      seconds(BASE_FILLER_ROWS, EXTRA_FILLER_ROWS_PER_REEL, reel),
    );
    [2.1, 2.7, 3.4].forEach((expected, reel) => expect(stops[reel]).toBeCloseTo(expected, 1));
  });

  it('el turbo tarda alrededor de un segundo', () => {
    expect(seconds(TURBO_BASE_FILLER_ROWS, TURBO_EXTRA_FILLER_ROWS_PER_REEL, 2)).toBeCloseTo(1.1, 1);
  });
});

describe('spinPosition', () => {
  it.each([
    [21, 0],
    [30, 0],
    [39, 0],
    [47, TENSION_SLOW_ROWS],
  ])('recorre %i filas (%i despacio) sin saltos ni retrocesos y termina exacto', (distance, slowRows) => {
    const duration = spinDuration(distance, slowRows);
    let previous = 0;
    for (let time = 0; time <= duration; time++) {
      const position = spinPosition(time, distance, slowRows);
      if (previous < distance) expect(position - previous).toBeLessThan(SPIN_SPEED * 1.01);
      if (previous < distance) expect(position).toBeGreaterThanOrEqual(previous);
      else expect(position).toBeGreaterThanOrEqual(distance - 1e-9);
      expect(position).toBeLessThan(distance + BOUNCE_ROWS);
      previous = position;
    }
    expect(spinPosition(0, distance, slowRows)).toBe(0);
    expect(spinPosition(duration, distance, slowRows)).toBeCloseTo(distance, 9);
  });
});
