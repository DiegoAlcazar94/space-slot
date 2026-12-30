import { Container, Graphics, Text } from 'pixi.js';
import { boldText, formatJackpot } from './textStyle';

const WIDTH = 270;
const HEIGHT = 46;
const TEXT_WIDTH = WIDTH - 36;

/** Rótulo con el valor del bote, centrado en su posición. */
export class JackpotDisplay extends Container {
  private readonly value = new Text({ text: '', style: boldText(27, 0xffd45e, 1) });

  constructor() {
    super();
    const box = new Graphics()
      .roundRect(-WIDTH / 2, -HEIGHT / 2, WIDTH, HEIGHT, HEIGHT / 2)
      .fill(0x8f1220)
      .stroke({ width: 4, color: 0xffd08a, alignment: 1 });
    this.value.anchor.set(0.5);
    this.addChild(box, this.value);
  }

  show(amount: number): void {
    this.value.text = `BOTE ${formatJackpot(amount)}`;
    this.value.scale.set(1);
    this.value.scale.set(Math.min(1, TEXT_WIDTH / this.value.width));
  }
}
