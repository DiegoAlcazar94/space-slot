import { describe, expect, it } from 'vitest';
import { VISIBLE_ROWS } from '../config/layout';
import { REEL_STRIPS } from '../config/reelStrips';
import { BOUNCE_ROWS } from '../config/spin';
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

describe('spinPosition', () => {
  it.each([21, 30, 39])('recorre %i filas sin retroceder y termina exacto', (distance) => {
    const duration = spinDuration(distance);
    let previous = 0;
    for (let time = 0; time <= duration; time++) {
      const position = spinPosition(time, distance);
      if (previous < distance) expect(position).toBeGreaterThanOrEqual(previous);
      else expect(position).toBeGreaterThanOrEqual(distance - 1e-9);
      expect(position).toBeLessThan(distance + BOUNCE_ROWS);
      previous = position;
    }
    expect(spinPosition(0, distance)).toBe(0);
    expect(spinPosition(duration, distance)).toBeCloseTo(distance, 9);
  });
});
