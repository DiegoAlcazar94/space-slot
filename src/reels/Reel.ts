import { Container, Graphics } from 'pixi.js';
import { REEL_WIDTH, SYMBOL_SIZE, VISIBLE_ROWS } from '../config/layout';
import type { SymbolId } from '../config/symbols';
import { spinDuration, spinPosition } from './spinMotion';
import { symbolContexts } from './symbolContexts';

interface Spin {
  elapsed: number;
  distance: number;
  onStop: () => void;
}

/**
 * Una rueda: fondo, casillas y una máscara que oculta lo que se sale de la ventana.
 *
 * Al girar recorre una cinta de símbolos que ya termina en el resultado. Solo existen las
 * casillas que se ven (más una que asoma por arriba) y se reutilizan durante todo el giro.
 */
export class Reel extends Container {
  private readonly cells: Graphics[] = [];
  /** Símbolos de abajo arriba: el índice 0 es la fila inferior antes de girar. */
  private tape: SymbolId[];
  private spinState: Spin | null = null;

  /** @param symbols Símbolos visibles, de arriba abajo. */
  constructor(symbols: readonly SymbolId[]) {
    super();

    const height = SYMBOL_SIZE * VISIBLE_ROWS;
    const background = new Graphics().roundRect(0, 0, REEL_WIDTH, height, 14).fill(0x141b42);
    const windowMask = new Graphics().roundRect(0, 0, REEL_WIDTH, height, 14).fill(0xffffff);
    const strip = new Container();

    this.tape = [...symbols].reverse();
    for (let i = 0; i < VISIBLE_ROWS + 1; i++) {
      const cell = new Graphics();
      cell.x = REEL_WIDTH / 2;
      this.cells.push(cell);
      strip.addChild(cell);
    }

    strip.mask = windowMask;
    this.addChild(background, strip, windowMask);
    this.render(0);
  }

  /**
   * Gira hasta mostrar `result` (de arriba abajo), pasando antes por `filler`.
   * La promesa se cumple cuando la rueda queda quieta.
   */
  spin(result: readonly SymbolId[], filler: readonly SymbolId[]): Promise<void> {
    if (this.spinState) return Promise.reject(new Error('La rueda ya está girando'));

    const visible = this.tape.slice(0, VISIBLE_ROWS);
    // El último símbolo es el que asoma por arriba durante el rebote.
    this.tape = [...visible, ...filler, ...[...result].reverse(), visible[0]!];

    return new Promise((resolve) => {
      this.spinState = {
        elapsed: 0,
        distance: VISIBLE_ROWS + filler.length,
        onStop: resolve,
      };
    });
  }

  update(deltaMS: number): void {
    const spin = this.spinState;
    if (!spin) return;

    spin.elapsed += deltaMS;
    if (spin.elapsed < spinDuration(spin.distance)) {
      this.render(spinPosition(spin.elapsed, spin.distance));
      return;
    }

    this.tape = this.tape.slice(spin.distance, spin.distance + VISIBLE_ROWS);
    this.spinState = null;
    this.render(0);
    spin.onStop();
  }

  /** Coloca las casillas para una posición de la cinta, medida en filas. */
  private render(position: number): void {
    const first = Math.floor(position);
    this.cells.forEach((cell, i) => {
      const id = this.tape[first + i];
      cell.visible = id !== undefined;
      if (id === undefined) return;

      const row = VISIBLE_ROWS - 1 - i + (position - first);
      cell.y = SYMBOL_SIZE * (row + 0.5);
      if (cell.context !== symbolContexts[id]) cell.context = symbolContexts[id];
    });
  }
}
