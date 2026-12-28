import { Container, Graphics } from 'pixi.js';
import { REEL_GAP, REEL_WIDTH, SYMBOL_SIZE } from '../config/layout';
import { PAYLINES } from '../config/paylines';

export const LINE_COLORS = [0xff5d73, 0x4fd8ff, 0x7dff8a, 0xffd45e, 0xd98cff];

/** Dibuja las líneas premiadas. Su origen es la esquina superior izquierda de las ruedas. */
export class WinLines extends Container {
  private readonly lines: Graphics[];

  constructor() {
    super();
    this.eventMode = 'none';
    this.lines = PAYLINES.map((rows, index) => {
      const points = rows.map((row, reel) => ({
        x: reel * (REEL_WIDTH + REEL_GAP) + REEL_WIDTH / 2,
        y: (row + 0.5) * SYMBOL_SIZE,
      }));
      const line = new Graphics().poly(points, false).stroke({
        width: 8,
        color: LINE_COLORS[index % LINE_COLORS.length]!,
        alpha: 0.75,
        cap: 'round',
        join: 'round',
      });
      line.visible = false;
      return line;
    });
    this.addChild(...this.lines);
  }

  show(lineIndexes: readonly number[]): void {
    this.lines.forEach((line, index) => (line.visible = lineIndexes.includes(index)));
  }
}
