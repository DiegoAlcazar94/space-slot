import { describe, expect, it } from 'vitest';
import { BARS, composeMusic, MUSIC_SECONDS } from './music';

describe('música de fondo', () => {
  it('cada compás dura cuatro tiempos', () => {
    for (const { melody } of BARS) {
      expect(melody.reduce((sum, [, beats]) => sum + beats, 0)).toBe(4);
    }
  });

  it('ninguna nota se sale de la vuelta, para que se repita sin cortes', () => {
    for (const { start, length } of composeMusic()) {
      expect(start).toBeGreaterThanOrEqual(0);
      expect(start + length).toBeLessThanOrEqual(MUSIC_SECONDS + 1e-9);
    }
  });
});
