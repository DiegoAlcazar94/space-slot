import { Container, Graphics } from 'pixi.js';
import type { Art } from '../art/loadArt';
import { REEL_WIDTH, SYMBOL_SIZE, VISIBLE_ROWS } from '../config/layout';
import type { SymbolId } from '../config/symbols';
import { visibleSymbols, type ReelStrip } from '../logic/strip';
import { spinDuration, spinPosition } from './spinMotion';
import { buildSpinTape } from './spinTape';
import { SymbolView } from './SymbolView';

/** Lo que tarda un símbolo premiado en crecer y encoger. En el último latido se queda en grande. */
const PULSE_PERIOD_MS = 800;
const PULSE_SCALE = 0.12;
const DIMMED_ALPHA = 0.3;
const GLOW_PERIOD_MS = 900;

interface Spin {
  elapsed: number;
  distance: number;
  slowRows: number;
  onStop: () => void;
}

/**
 * Una rueda: fondo, casillas y una máscara que oculta lo que se sale de la ventana.
 *
 * Al girar recorre una cinta de símbolos que ya termina en el resultado. Solo existen las
 * casillas que se ven (más una que asoma por arriba) y se reutilizan durante todo el giro.
 */
export class Reel extends Container {
  private readonly cells: SymbolView[] = [];
  /** Símbolos de abajo arriba: el índice 0 es la fila inferior antes de girar. */
  private tape: SymbolId[];
  private spinState: Spin | null = null;
  private winningCells: SymbolView[] = [];
  private pulseTime = 0;
  private pulseEnd = 0;
  /** Borde que late mientras la rueda se hace esperar. */
  private readonly glow = new Graphics();
  private glowTime = 0;

  constructor(
    private readonly symbolStrip: ReelStrip,
    initialStop: number,
    art: Art,
  ) {
    super();

    const height = SYMBOL_SIZE * VISIBLE_ROWS;
    const background = new Graphics().roundRect(0, 0, REEL_WIDTH, height, 14).fill(0x141b42);
    const windowMask = new Graphics().roundRect(0, 0, REEL_WIDTH, height, 14).fill(0xffffff);
    const strip = new Container();

    this.tape = visibleSymbols(symbolStrip, initialStop, VISIBLE_ROWS).reverse();
    for (let i = 0; i < VISIBLE_ROWS + 1; i++) {
      const cell = new SymbolView(art);
      cell.x = REEL_WIDTH / 2;
      this.cells.push(cell);
      strip.addChild(cell);
    }

    strip.mask = windowMask;
    this.glow
      .roundRect(0, 0, REEL_WIDTH, height, 14)
      .stroke({ width: 8, color: 0xffd45e, alignment: 0.5 });
    this.glow.visible = false;
    this.addChild(background, strip, windowMask, this.glow);
    this.render(0);
  }

  /**
   * Gira hasta la parada `stop` de su tira, pasando antes por `fillerRows` símbolos.
   * Las últimas `slowRows` filas las recorre despacio. La promesa se cumple cuando la rueda queda quieta.
   */
  spin(stop: number, fillerRows: number, slowRows = 0): Promise<void> {
    if (this.spinState) return Promise.reject(new Error('La rueda ya está girando'));

    this.clearHighlight();
    const visible = this.tape.slice(0, VISIBLE_ROWS).reverse();
    this.tape = buildSpinTape(visible, this.symbolStrip, stop, fillerRows);

    return new Promise((resolve) => {
      this.spinState = {
        elapsed: 0,
        distance: VISIBLE_ROWS + fillerRows,
        slowRows,
        onStop: resolve,
      };
    });
  }

  /** Agranda las filas indicadas (0 es la de arriba), tras unos latidos, y atenúa el resto. */
  highlightRows(rows: readonly number[], beats: number): void {
    this.clearHighlight();
    this.pulseEnd = PULSE_PERIOD_MS * (beats - 0.5);
    this.cells.forEach((cell, i) => {
      if (rows.includes(VISIBLE_ROWS - 1 - i)) this.winningCells.push(cell);
      else cell.alpha = DIMMED_ALPHA;
    });
  }

  setGlow(on: boolean): void {
    this.glow.visible = on;
    this.glowTime = 0;
  }

  update(deltaMS: number): void {
    this.updatePulse(deltaMS);
    if (this.glow.visible) {
      this.glowTime += deltaMS;
      this.glow.alpha = 0.65 + 0.35 * Math.cos((2 * Math.PI * this.glowTime) / GLOW_PERIOD_MS);
    }

    const spin = this.spinState;
    if (!spin) return;

    spin.elapsed += deltaMS;
    if (spin.elapsed < spinDuration(spin.distance, spin.slowRows)) {
      this.render(spinPosition(spin.elapsed, spin.distance, spin.slowRows));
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
    this.pulseTime = Math.min(this.pulseTime + deltaMS, this.pulseEnd);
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
      cell.show(id);
    });
  }
}
