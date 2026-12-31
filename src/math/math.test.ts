import { describe, expect, it } from 'vitest';
import type { SymbolId } from '../config/symbols';
import { createSeededRng } from '../logic/rng';
import { analyze, averageBonus } from './analysis';
import { GAME_MODEL, type MathModel } from './model';
import { simulateSessions, simulateSpins } from './simulation';

describe('analyze', () => {
  it('coincide con una máquina calculada a mano', () => {
    // Una sola línea y 3 paradas por rueda: cada símbolo gana 1 de cada 27 veces.
    const strip: SymbolId[] = ['jack', 'king', 'saucer'];
    const model: MathModel = {
      strips: [strip, strip, strip],
      paylines: [[1, 1, 1]],
      paytable: { ...GAME_MODEL.paytable, jack: 9, king: 6, saucer: 3 },
    };
    const stats = analyze(model);
    expect(stats.combinations).toBe(27);
    expect(stats.rtp).toBeCloseTo(18 / 27, 12);
    expect(stats.hitRate).toBeCloseTo(3 / 27, 12);
    expect(stats.maxWin).toBe(9);
    expect(stats.maxWinChance).toBeCloseTo(1 / 27, 12);
  });

  it('el RTP es la suma de sus partes', () => {
    const { rtp, linesRtp, freeSpinsRtp, bonusRtp, jackpotRtp, symbols } = analyze(GAME_MODEL);
    expect(symbols.reduce((sum, symbol) => sum + symbol.rtp, 0)).toBeCloseTo(linesRtp, 12);
    expect(linesRtp + freeSpinsRtp + bonusRtp + jackpotRtp).toBeCloseTo(rtp, 12);
  });
});

describe('matemáticas del juego', () => {
  const exact = analyze(GAME_MODEL);

  // Si falla tras cambiar tiras, líneas o pagos, el juego ya no devuelve lo que dice la guía.
  it('devuelve el 95,53 % y da premio 20 de cada 100 tiradas', () => {
    expect(exact.rtp).toBeCloseTo(0.9553, 4);
    expect(exact.freeSpinsRtp).toBeCloseTo(0.144, 4);
    expect(exact.jackpotRtp).toBeCloseTo(0.04, 12);
    expect(exact.bonusRtp).toBeCloseTo(0.0751, 4);
    expect(exact.freeSpinsChance).toBeCloseTo(1 / 64, 12);
    expect(exact.hitRate).toBeCloseTo(0.2041, 4);
  });

  it('un bono da de media 3,33 apuestas', () => {
    const { bonus, paylines } = GAME_MODEL;
    expect(averageBonus(bonus!, paylines.length)).toBeCloseTo(10 / 3, 12);
  });

  it('ningún premio es menor que la apuesta total', () => {
    // Celebrar un premio que en realidad es una pérdida sería engañoso.
    for (const pay of Object.values(GAME_MODEL.paytable)) {
      expect(pay).toBeGreaterThan(GAME_MODEL.paylines.length);
    }
  });

  it('la simulación confirma el cálculo', () => {
    const result = simulateSpins(GAME_MODEL, createSeededRng(2026), 500_000);
    expect(Math.abs(result.rtp - exact.rtp)).toBeLessThan(result.margin * 1.5);
    expect(result.hitRate).toBeCloseTo(exact.hitRate, 2);
  });

  it('ninguna partida gasta más de lo que tiene', () => {
    const result = simulateSessions(
      { strips: GAME_MODEL.strips, paylines: [[1, 1, 1]], paytable: { martian: 0, ace: 0, saucer: 0, jack: 0, queen: 0, king: 0, 'ray-gun': 0 } },
      createSeededRng(1),
      { sessions: 10, spins: 50, bankroll: 20 },
    );
    expect(result).toEqual({ broke: 1, ahead: 0, medianBalance: 0 });
  });
});
