import { Graphics } from 'pixi.js';
import { CornerButton } from './CornerButton';

/** Abre la tabla de pagos, en la esquina superior izquierda. */
export class InfoButton extends CornerButton {
  constructor(onPress: () => void) {
    super('left', onPress);
    const letter = new Graphics()
      .circle(0, -9, 2.8)
      .roundRect(-2.4, -3.5, 4.8, 15, 2)
      .fill(0xffd45e);
    this.addChild(letter);
  }
}
