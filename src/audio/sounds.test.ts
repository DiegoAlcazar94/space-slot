import { describe, expect, it } from 'vitest';
import { CELEBRATIONS } from '../config/celebration';
import { JACKPOT_BANNER_MS } from '../config/jackpot';
import { SOUNDS, type Tone } from './sounds';

const all = Object.entries(SOUNDS) as [string, Tone[]][];
const duration = (tones: readonly Tone[]): number =>
  Math.max(...tones.map(({ start, length }) => start + length)) * 1000;

describe('efectos de sonido', () => {
  it.each(all)('%s usa tonos audibles en un altavoz de móvil', (_name, tones) => {
    for (const { from, to = from, start, length, volume } of tones) {
      expect(Math.max(from, to)).toBeGreaterThanOrEqual(300);
      expect(Math.max(from, to)).toBeLessThan(4000);
      expect(start).toBeGreaterThanOrEqual(0);
      expect(length).toBeGreaterThan(0.012);
      expect(volume).toBeGreaterThan(0);
      expect(volume).toBeLessThanOrEqual(1);
    }
  });

  it('cada melodía cabe en su celebración', () => {
    const { normal, big, mega, epic } = CELEBRATIONS;
    expect(duration(SOUNDS.winNormal)).toBeLessThanOrEqual(normal.countMs);
    expect(duration(SOUNDS.winBig)).toBeLessThanOrEqual(big.countMs);
    expect(duration(SOUNDS.winMega)).toBeLessThanOrEqual(mega.countMs);
    expect(duration(SOUNDS.winEpic)).toBeLessThanOrEqual(epic.countMs);
    // El cartel del bote usa la misma fanfarria.
    expect(duration(SOUNDS.winEpic)).toBeLessThanOrEqual(JACKPOT_BANNER_MS);
  });
});
