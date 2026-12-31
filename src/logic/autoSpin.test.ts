import { describe, expect, it } from 'vitest';
import { AUTO_SPIN_OPTIONS, AUTO_SPIN_PAUSE_MS } from '../config/autoSpin';
import { AutoSpin } from './autoSpin';

describe('tiradas automáticas', () => {
  it.each(AUTO_SPIN_OPTIONS.filter(Number.isFinite))('hace exactamente %i y se detiene', (count) => {
    const auto = new AutoSpin();
    auto.start(count);
    let spins = 0;
    for (let i = 0; i < count * 2; i++) {
      if (auto.isDue(AUTO_SPIN_PAUSE_MS)) spins++;
    }
    expect(spins).toBe(count);
    expect(auto.isActive).toBe(false);
  });

  it('en infinito solo termina al pararla', () => {
    const auto = new AutoSpin();
    auto.start(Infinity);
    for (let i = 0; i < 1000; i++) expect(auto.isDue(AUTO_SPIN_PAUSE_MS)).toBe(true);
    expect(auto.remaining).toBe(Infinity);
    auto.stop();
    expect(auto.isActive).toBe(false);
  });

  it('empieza sin esperar y después respeta la pausa', () => {
    const auto = new AutoSpin();
    auto.start(10);
    expect(auto.isDue(16)).toBe(true);
    expect(auto.isDue(AUTO_SPIN_PAUSE_MS - 1)).toBe(false);
    expect(auto.isDue(1)).toBe(true);
    expect(auto.remaining).toBe(8);
  });

  it('admite una pausa más corta', () => {
    const auto = new AutoSpin();
    auto.start(10);
    expect(auto.isDue(16, 200)).toBe(true);
    expect(auto.isDue(199, 200)).toBe(false);
    expect(auto.isDue(1, 200)).toBe(true);
  });

  it('no tira si no se ha activado o si se ha parado', () => {
    const auto = new AutoSpin();
    expect(auto.isDue(10_000)).toBe(false);
    auto.start(10);
    auto.stop();
    expect(auto.isDue(10_000)).toBe(false);
  });
});
