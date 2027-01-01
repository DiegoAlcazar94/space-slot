import { describe, expect, it } from 'vitest';
import { CELEBRATIONS } from '../config/celebration';
import { WinCounter, winLevel } from './winCounter';

describe('nivel del premio', () => {
  it('depende de las veces que se gana la apuesta total', () => {
    expect(winLevel(12, 10)).toBe('normal');
    expect(winLevel(79, 10)).toBe('normal');
    expect(winLevel(80, 10)).toBe('big');
    expect(winLevel(199, 10)).toBe('big');
    expect(winLevel(200, 10)).toBe('mega');
    expect(winLevel(999, 10)).toBe('mega');
    expect(winLevel(1000, 10)).toBe('epic');
    expect(winLevel(1000, 50)).toBe('mega');
  });

  it('cada nivel dura más y lanza más monedas que el anterior', () => {
    const { normal, big, mega, epic } = CELEBRATIONS;
    const levels = [normal, big, mega, epic];
    levels.slice(1).forEach((level, i) => {
      const previous = levels[i]!;
      expect(level.countMs + level.holdMs).toBeGreaterThan(previous.countMs + previous.holdMs);
      expect(level.burstCoins).toBeGreaterThan(previous.burstCoins);
    });
  });
});

describe('contador del premio', () => {
  it('sube sin retroceder y termina en la cifra exacta', () => {
    const counter = new WinCounter(1337, 10);
    let previous = counter.shown;
    expect(previous).toBe(0);
    while (counter.isCounting) {
      counter.advance(16.7);
      expect(counter.shown).toBeGreaterThanOrEqual(previous);
      previous = counter.shown;
    }
    expect(counter.shown).toBe(1337);
    expect(counter.isDone).toBe(false);
    counter.advance(CELEBRATIONS.epic.holdMs);
    expect(counter.isDone).toBe(true);
  });

  it('se salta en dos pasos: primero la cifra, después el cartel', () => {
    const counter = new WinCounter(500, 10);
    counter.advance(100);
    counter.skip();
    expect(counter.shown).toBe(500);
    expect(counter.isDone).toBe(false);
    counter.skip();
    expect(counter.isDone).toBe(true);
  });

  it('un premio normal termina con el contador', () => {
    const counter = new WinCounter(12, 10);
    counter.skip();
    expect(counter.isDone).toBe(true);
  });
});
