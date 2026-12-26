import { Container, Graphics, Text } from 'pixi.js';
import {
  DESIGN_HEIGHT,
  DESIGN_WIDTH,
  REEL_COUNT,
  REEL_GAP,
  REEL_WIDTH,
  SYMBOL_SIZE,
  VISIBLE_ROWS,
} from '../config/layout';
import { INITIAL_GRID } from '../config/symbols';
import { Reel } from '../reels/Reel';

const FRAME_PADDING = 24;
const REELS_TOP = 170;

/** La máquina completa: título, marco y ruedas. */
export class SlotMachine extends Container {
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

    this.addChild(title, frame);

    INITIAL_GRID.forEach((symbols, index) => {
      const reel = new Reel(symbols);
      reel.position.set(reelsLeft + index * (REEL_WIDTH + REEL_GAP), REELS_TOP);
      this.addChild(reel);
    });
  }

  /** Escala la máquina para que quepa entera, manteniendo la proporción, y la centra. */
  layout(screenWidth: number, screenHeight: number): void {
    const scale = Math.min(screenWidth / DESIGN_WIDTH, screenHeight / DESIGN_HEIGHT);
    this.scale.set(scale);
    this.position.set(
      (screenWidth - DESIGN_WIDTH * scale) / 2,
      (screenHeight - DESIGN_HEIGHT * scale) / 2,
    );
  }
}
