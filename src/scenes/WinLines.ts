import { Container, Graphics, Text } from 'pixi.js';
import { REEL_GAP, REEL_WIDTH, SYMBOL_SIZE } from '../config/layout';
import { PAYLINES } from '../config/paylines';
import type { LineWin } from '../logic/wins';
import { boldText, formatCredits } from '../ui/textStyle';

export const LINE_COLORS = [0xff5d73, 0x4fd8ff, 0x7dff8a, 0xffd45e, 0xd98cff];

/** Rueda sobre la que va el importe de cada línea. Ninguna coincide con otra en la misma casilla. */
const AMOUNT_REELS: readonly number[] = [1, 1, 1, 0, 0];
/** Del centro de la casilla hacia abajo, para no tapar el símbolo. */
const AMOUNT_OFFSET_Y = 54;
const AMOUNT_HEIGHT = 44;
const AMOUNT_PADDING = 18;

/** Dibuja las líneas premiadas y lo que da cada una. Su origen es la esquina superior izquierda de las ruedas. */
export class WinLines extends Container {
  private readonly lines: Graphics[];
  private readonly amounts: LineAmount[];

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
    this.amounts = PAYLINES.map((rows, index) => {
      const reel = AMOUNT_REELS[index]!;
      const amount = new LineAmount(LINE_COLORS[index % LINE_COLORS.length]!);
      amount.position.set(
        reel * (REEL_WIDTH + REEL_GAP) + REEL_WIDTH / 2,
        (rows[reel]! + 0.5) * SYMBOL_SIZE + AMOUNT_OFFSET_Y,
      );
      return amount;
    });
    this.addChild(...this.lines, ...this.amounts);
  }

  /** Enseña solo estas líneas, con su importe o sin él. */
  show(wins: readonly LineWin[], withAmounts = false): void {
    this.lines.forEach((line, index) => {
      const win = wins.find((candidate) => candidate.line === index);
      const amount = this.amounts[index]!;
      line.visible = win !== undefined;
      amount.visible = win !== undefined && withAmounts;
      if (win) amount.set(win.amount);
    });
  }
}

/** Etiqueta con el premio de una línea, del mismo color que ella. */
class LineAmount extends Container {
  private readonly background = new Graphics();
  private readonly text = new Text({ text: '', style: boldText(32, 0xffffff), anchor: 0.5 });

  constructor(private readonly color: number) {
    super();
    this.visible = false;
    this.addChild(this.background, this.text);
  }

  set(credits: number): void {
    this.text.text = `+${formatCredits(credits)}`;
    const width = this.text.width + AMOUNT_PADDING * 2;
    this.background
      .clear()
      .roundRect(-width / 2, -AMOUNT_HEIGHT / 2, width, AMOUNT_HEIGHT, AMOUNT_HEIGHT / 2)
      .fill({ color: 0x0b0f2a, alpha: 0.92 })
      .stroke({ width: 4, color: this.color, alignment: 1 });
  }
}
