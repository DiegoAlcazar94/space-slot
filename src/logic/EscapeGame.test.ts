import { describe, expect, it } from 'vitest';
import { BONUS_BOARD, BONUS_SHOTS } from '../config/bonus';
import { ESCAPE_CONSOLATION, ESCAPE_DOORS, ESCAPE_PRIZES } from '../config/escape';
import { EscapeGame } from './EscapeGame';
import { createSeededRng, type Rng } from './rng';

/** El marciano siempre está en la primera escotilla. */
const martianFirst: Rng = { nextInt: () => 0 };

describe('EscapeGame', () => {
  it('el premio sube en cada piso y al superar el último se sale', () => {
    const game = new EscapeGame(martianFirst, 2);
    expect(game.canLeave).toBe(false);
    expect(() => game.leave()).toThrow('salir');
    for (const prize of ESCAPE_PRIZES) {
      expect(game.isOver).toBe(false);
      expect(game.open(1)).toEqual({ martian: 0, safe: true });
      expect(game.total).toBe(prize * 2);
    }
    expect(game.isOver).toBe(true);
    expect(() => game.open(1)).toThrow('escotilla');
  });

  it('si aparece el marciano queda el consuelo', () => {
    const game = new EscapeGame(martianFirst, 2);
    game.open(2);
    expect(game.open(0).safe).toBe(false);
    expect(game.isCaught).toBe(true);
    expect(game.total).toBe(ESCAPE_CONSOLATION * 2);
    expect(() => game.leave()).toThrow('salir');
  });

  it('salir guarda el premio, y no hay escotillas fuera de rango', () => {
    const game = new EscapeGame(martianFirst, 1);
    for (const door of [-1, ESCAPE_DOORS, 0.5]) expect(() => game.open(door)).toThrow('escotilla');
    game.open(1);
    game.leave();
    expect(game.isOver).toBe(true);
    expect(game.total).toBe(ESCAPE_PRIZES[0]);
  });

  it('seguir vale de media lo mismo que plantarse, y lo mismo que el bono de los platillos', () => {
    const board = BONUS_BOARD.reduce((sum, prize) => sum + prize, 0);
    let value = (board / BONUS_BOARD.length) * BONUS_SHOTS;
    const pass = (ESCAPE_DOORS - 1) / ESCAPE_DOORS;
    for (const next of ESCAPE_PRIZES) {
      expect(pass * next + (1 - pass) * ESCAPE_CONSOLATION).toBeCloseTo(value, 9);
      value = next;
    }
  });

  it('la simulación lo confirma plantándose en cualquier piso', () => {
    const rng = createSeededRng(31);
    const games = 60_000;
    for (let stopAt = 1; stopAt <= ESCAPE_PRIZES.length; stopAt++) {
      let total = 0;
      for (let i = 0; i < games; i++) {
        const game = new EscapeGame(rng, 1);
        while (!game.isOver && game.floor < stopAt) game.open(i % ESCAPE_DOORS);
        total += game.total;
      }
      expect(Math.abs(total / games - 50 / 3)).toBeLessThan(0.5);
    }
  });
});
