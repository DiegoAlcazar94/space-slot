import { Container, Graphics, Text } from 'pixi.js';
import { boldText, formatJackpot } from './textStyle';

const WIDTH = 270;
const HEIGHT = 46;
const TEXT_WIDTH = WIDTH - 36;
/** Ancho del panel liso que la imagen del marco deja arriba para el bote. */
const FRAME_PANEL_WIDTH = 182;

/** Rótulo con el valor del bote, centrado en su posición. */
export class JackpotDisplay extends Container {
  private readonly value = new Text({ text: '', style: boldText(27, 0xffd45e, 1) });

  private readonly maxWidth: number;

  /** Con la imagen del marco, el texto va sobre su panel y no necesita caja propia. */
  constructor(onFrame: boolean) {
    super();
    this.maxWidth = onFrame ? FRAME_PANEL_WIDTH : TEXT_WIDTH;
    const box = new Graphics()
      .roundRect(-WIDTH / 2, -HEIGHT / 2, WIDTH, HEIGHT, HEIGHT / 2)
      .fill(0x8f1220)
      .stroke({ width: 4, color: 0xffd08a, alignment: 1 });
    this.value.anchor.set(0.5);
    box.visible = !onFrame;
    this.addChild(box, this.value);
  }

  show(amount: number): void {
    this.value.text = `BOTE ${formatJackpot(amount)}`;
    this.value.scale.set(1);
    this.value.scale.set(Math.min(1, this.maxWidth / this.value.width));
  }
}
