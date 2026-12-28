import { describe, expect, it } from 'vitest';
import { AUTO_SPIN_PAUSE_MS, AUTO_SPINS } from '../config/autoSpin';
import { AutoSpin } from './autoSpin';

describe('tiradas automáticas', () => {
  it('hace exactamente las tiradas previstas y se detiene', () => {
    const auto = new AutoSpin();
    auto.start();
    let spins = 0;
    for (let ms = 0; ms < AUTO_SPIN_PAUSE_MS * AUTO_SPINS * 2; ms += 16) {
      if (auto.isDue(16)) spins++;
    }
    expect(spins).toBe(AUTO_SPINS);
    expect(auto.isActive).toBe(false);
  });

  it('empieza sin esperar y después respeta la pausa', () => {
    const auto = new AutoSpin();
    auto.start();
    expect(auto.isDue(16)).toBe(true);
    expect(auto.isDue(AUTO_SPIN_PAUSE_MS - 1)).toBe(false);
    expect(auto.isDue(1)).toBe(true);
    expect(auto.remaining).toBe(AUTO_SPINS - 2);
  });

  it('no tira si no se ha activado o si se ha parado', () => {
    const auto = new AutoSpin();
    expect(auto.isDue(10_000)).toBe(false);
    auto.start();
    auto.stop();
    expect(auto.isDue(10_000)).toBe(false);
  });
});
