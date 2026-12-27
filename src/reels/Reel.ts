import { Container, Graphics } from 'pixi.js';
import { REEL_WIDTH, SYMBOL_SIZE, VISIBLE_ROWS } from '../config/layout';
import type { SymbolId } from '../config/symbols';
import { visibleSymbols, type ReelStrip } from '../logic/strip';
import { spinDuration, spinPosition } from './spinMotion';
import { buildSpinTape } from './spinTape';
import { symbolContexts } from './symbolContexts';

const PULSE_PERIOD_MS = 700;
const PULSE_SCALE = 0.1;
const DIMMED_ALPHA = 0.3;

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
  private winningCells: Graphics[] = [];
  private pulseTime = 0;

  constructor(
    private readonly symbolStrip: ReelStrip,
    initialStop: number,
  ) {
    super();

    const height = SYMBOL_SIZE * VISIBLE_ROWS;
    const background = new Graphics().roundRect(0, 0, REEL_WIDTH, height, 14).fill(0x141b42);
    const windowMask = new Graphics().roundRect(0, 0, REEL_WIDTH, height, 14).fill(0xffffff);
    const strip = new Container();

    this.tape = visibleSymbols(symbolStrip, initialStop, VISIBLE_ROWS).reverse();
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
   * Gira hasta la parada `stop` de su tira, pasando antes por `fillerRows` símbolos.
   * La promesa se cumple cuando la rueda queda quieta.
   */
  spin(stop: number, fillerRows: number): Promise<void> {
    if (this.spinState) return Promise.reject(new Error('La rueda ya está girando'));

    this.clearHighlight();
    const visible = this.tape.slice(0, VISIBLE_ROWS).reverse();
    this.tape = buildSpinTape(visible, this.symbolStrip, stop, fillerRows);

    return new Promise((resolve) => {
      this.spinState = {
        elapsed: 0,
        distance: VISIBLE_ROWS + fillerRows,
        onStop: resolve,
      };
    });
  }

  /** Hace latir las filas indicadas (0 es la de arriba) y atenúa el resto. */
  highlightRows(rows: readonly number[]): void {
    this.clearHighlight();
    this.cells.forEach((cell, i) => {
      if (rows.includes(VISIBLE_ROWS - 1 - i)) this.winningCells.push(cell);
      else cell.alpha = DIMMED_ALPHA;
    });
  }

  update(deltaMS: number): void {
    this.updatePulse(deltaMS);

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

  private clearHighlight(): void {
    this.winningCells = [];
    this.pulseTime = 0;
    for (const cell of this.cells) {
      cell.alpha = 1;
      cell.scale.set(1);
    }
  }

  private updatePulse(deltaMS: number): void {
    if (this.winningCells.length === 0) return;
    this.pulseTime += deltaMS;
    const wave = (1 - Math.cos((2 * Math.PI * this.pulseTime) / PULSE_PERIOD_MS)) / 2;
    for (const cell of this.winningCells) cell.scale.set(1 + PULSE_SCALE * wave);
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
