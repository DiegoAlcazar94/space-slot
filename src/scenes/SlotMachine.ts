import { Container, Graphics, Text } from 'pixi.js';
import {
  DESIGN_WIDTH,
  REEL_COUNT,
  REEL_GAP,
  REEL_WIDTH,
  SYMBOL_SIZE,
  VISIBLE_ROWS,
} from '../config/layout';
import { PAYLINES } from '../config/paylines';
import { INITIAL_STOPS, REEL_STRIPS } from '../config/reelStrips';
import { BASE_FILLER_ROWS, EXTRA_FILLER_ROWS_PER_REEL } from '../config/spin';
import type { LineWin } from '../logic/wins';
import { Reel } from '../reels/Reel';
import { WinLines } from './WinLines';

const FRAME_PADDING = 24;
const REELS_TOP = 170;

/** El mueble: título, marco, ruedas y líneas de premio. Muestra resultados, no los decide. */
export class SlotMachine extends Container {
  private readonly reels: Reel[];
  private readonly winLines = new WinLines();

  constructor() {
    super();

    const reelsWidth = REEL_COUNT * REEL_WIDTH + (REEL_COUNT - 1) * REEL_GAP;
    const reelsHeight = VISIBLE_ROWS * SYMBOL_SIZE;
    const reelsLeft = (DESIGN_WIDTH - reelsWidth) / 2;

    const title = new Text({
      text: 'SPACE SLOT',
      style: {
        fontFamily: 'Trebuchet MS, Arial, sans-serif',
        fontSize: 68,
        fontWeight: 'bold',
        letterSpacing: 6,
        fill: 0xffd45e,
        stroke: { color: 0x3a1c71, width: 8, join: 'round' },
      },
    });
    title.anchor.set(0.5);
    title.position.set(DESIGN_WIDTH / 2, 78);

    const frame = new Graphics()
      .roundRect(
        reelsLeft - FRAME_PADDING,
        REELS_TOP - FRAME_PADDING,
        reelsWidth + FRAME_PADDING * 2,
        reelsHeight + FRAME_PADDING * 2,
        30,
      )
      .fill(0x2a3270)
      .stroke({ width: 6, color: 0x7f8cff });

    this.reels = REEL_STRIPS.map((strip, index) => {
      const reel = new Reel(strip, INITIAL_STOPS[index]!);
      reel.position.set(reelsLeft + index * (REEL_WIDTH + REEL_GAP), REELS_TOP);
      return reel;
    });
    this.winLines.position.set(reelsLeft, REELS_TOP);

    this.addChild(title, frame, ...this.reels, this.winLines);
  }

  /** Gira todas las ruedas hasta sus paradas. Termina cuando la última queda quieta. */
  async spinTo(stops: readonly number[]): Promise<void> {
    this.winLines.show([]);
    await Promise.all(
      this.reels.map((reel, index) => {
        // Cada rueda recorre más filas que la anterior, y por eso paran de izquierda a derecha.
        const fillerRows = BASE_FILLER_ROWS + index * EXTRA_FILLER_ROWS_PER_REEL;
        return reel.spin(stops[index]!, fillerRows);
      }),
    );
  }

  /** Marca las líneas premiadas y atenúa los símbolos que no participan. */
  showWins(wins: readonly LineWin[]): void {
    if (wins.length === 0) return;
    this.winLines.show(wins.map((win) => win.line));
    this.reels.forEach((reel, index) =>
      reel.highlightRows(wins.map((win) => PAYLINES[win.line]![index]!)),
    );
  }

  update(deltaMS: number): void {
    for (const reel of this.reels) reel.update(deltaMS);
  }
}
