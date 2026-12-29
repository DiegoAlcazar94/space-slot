import { describe, expect, it } from 'vitest';
import { STARS_PER_BONUS } from '../config/bonus';
import { BonusMeter } from './bonusMeter';

describe('BonusMeter', () => {
  it('da un bono al completar las estrellas y empieza de cero', () => {
    const meter = new BonusMeter();
    for (let i = 1; i < STARS_PER_BONUS; i++) expect(meter.addStar(2)).toBe(false);
    expect(meter.stars).toBe(STARS_PER_BONUS - 1);
    expect(meter.addStar(2)).toBe(true);
    expect(meter.stars).toBe(0);
    expect(meter.bonuses).toBe(1);
    expect(meter.take()).toBe(2);
    expect(() => meter.take()).toThrow('bonos');
  });

  it('subir la apuesta en la última estrella no multiplica el bono', () => {
    const meter = new BonusMeter();
    for (let i = 1; i < STARS_PER_BONUS; i++) meter.addStar(1);
    meter.addStar(10);
    expect(meter.nextValue).toBeCloseTo((STARS_PER_BONUS - 1 + 10) / STARS_PER_BONUS);
  });
});
