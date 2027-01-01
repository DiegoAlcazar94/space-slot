import { describe, expect, it } from 'vitest';
import { LINE_TURN_MS } from '../config/celebration';
import { WinTurns } from './winTurns';

describe('turnos de las líneas premiadas', () => {
  it('enseña cada línea una vez, en orden, y termina con todas', () => {
    const turns = new WinTurns(3);
    const seen = [turns.current];
    for (let time = 0; time < LINE_TURN_MS * 6; time += 16) {
      if (turns.advance(16)) seen.push(turns.current);
    }
    expect(seen).toEqual([0, 1, 2, null]);
    expect(turns.isDone).toBe(true);
  });

  it('con una sola línea no hay espera', () => {
    const turns = new WinTurns(1);
    expect(turns.isDone).toBe(true);
    expect(turns.current).toBeNull();
  });

  it('se puede saltar', () => {
    const turns = new WinTurns(5);
    turns.advance(10);
    turns.skip();
    expect(turns.isDone).toBe(true);
    expect(turns.current).toBeNull();
  });
});
