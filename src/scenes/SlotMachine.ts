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
import { INITIAL_STOPS, REEL_STRIPS } from '../config/reelStrips';
import { BASE_FILLER_ROWS, EXTRA_FILLER_ROWS_PER_REEL } from '../config/spin';
import type { Rng } from '../logic/rng';
import { drawOutcome } from '../logic/spinOutcome';
import { Reel } from '../reels/Reel';
import { SpinButton } from '../ui/SpinButton';

const FRAME_PADDING = 24;
const REELS_TOP = 170;
const BUTTON_Y = 760;

/** La máquina completa: título, marco, ruedas y botón de tirada. */
export class SlotMachine extends Container {
  private readonly reels: Reel[] = [];
  private readonly spinButton = new SpinButton(() => void this.spin());
  private spinning = false;

  constructor(private readonly rng: Rng) {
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

    REEL_STRIPS.forEach((strip, index) => {
      const reel = new Reel(strip, INITIAL_STOPS[index]!);
      reel.position.set(reelsLeft + index * (REEL_WIDTH + REEL_GAP), REELS_TOP);
      this.reels.push(reel);
      this.addChild(reel);
    });

    this.spinButton.position.set(DESIGN_WIDTH / 2, BUTTON_Y);
    this.addChild(this.spinButton);
  }

  /** Una tirada: el resultado se decide antes de empezar y la animación solo lo muestra. */
  async spin(): Promise<void> {
    if (this.spinning) return;
    this.spinning = true;
    this.spinButton.setEnabled(false);

    const { stops } = drawOutcome(this.rng, REEL_STRIPS, VISIBLE_ROWS);
    await Promise.all(
      this.reels.map((reel, index) => {
        // Cada rueda recorre más filas que la anterior, y por eso paran de izquierda a derecha.
        const fillerRows = BASE_FILLER_ROWS + index * EXTRA_FILLER_ROWS_PER_REEL;
        return reel.spin(stops[index]!, fillerRows);
      }),
    );

    this.spinning = false;
    this.spinButton.setEnabled(true);
  }

  update(deltaMS: number): void {
    for (const reel of this.reels) reel.update(deltaMS);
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
