import { describe, expect, it } from 'vitest';
import { createCryptoRng, createRng, createSeededRng, type Rng } from './rng';

const draw = (rng: Rng, count: number, max: number): number[] =>
  Array.from({ length: count }, () => rng.nextInt(max));

describe('createSeededRng', () => {
  it('repite la secuencia con la misma semilla', () => {
    expect(draw(createSeededRng(42), 100, 24)).toEqual(draw(createSeededRng(42), 100, 24));
  });

  it('da otra secuencia con otra semilla', () => {
    expect(draw(createSeededRng(42), 100, 24)).not.toEqual(draw(createSeededRng(43), 100, 24));
  });

  it('reparte por igual los 24 valores', () => {
    const draws = 240_000;
    const counts = new Array<number>(24).fill(0);
    for (const value of draw(createSeededRng(2026), draws, 24)) counts[value]!++;

    const expected = draws / 24;
    const chiSquare = counts.reduce((sum, n) => sum + (n - expected) ** 2 / expected, 0);
    // Con 23 grados de libertad, un reparto uniforme solo supera 49,7 una vez de cada 1000.
    expect(chiSquare).toBeLessThan(49.7);
  });
});

describe('createRng', () => {
  it('descarta los valores que introducirían sesgo', () => {
    // 2^32 % 24 = 16, así que los 16 valores más altos no se pueden usar.
    const values = [2 ** 32 - 1, 2 ** 32 - 16, 2 ** 32 - 17];
    const rng = createRng(() => values.shift()!);
    expect(rng.nextInt(24)).toBe(23);
    expect(values).toHaveLength(0);
  });

  it.each([0, -1, 1.5, Number.NaN, 2 ** 32 + 1])('rechaza %s como máximo', (max) => {
    expect(() => createSeededRng(1).nextInt(max)).toThrow(RangeError);
  });
});

describe('createCryptoRng', () => {
  it('devuelve enteros dentro del rango y llega a todos los valores', () => {
    const values = draw(createCryptoRng(), 10_000, 6);
    expect([...new Set(values)].sort()).toEqual([0, 1, 2, 3, 4, 5]);
  });
});
