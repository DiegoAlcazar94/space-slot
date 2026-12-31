import { Graphics } from 'pixi.js';
import { CornerButton } from './CornerButton';

const BOLT = [3, -14, -9, 3, -1, 3, -4, 14, 9, -4, 1, -4];

/** Rayo de una esquina: activa y desactiva los giros rápidos. */
export class TurboButton extends CornerButton {
  private readonly bolt = new Graphics();

  constructor(isOn: boolean, onPress: () => void) {
    super('right', onPress, 2);
    this.addChild(this.bolt);
    this.setOn(isOn);
  }

  setOn(on: boolean): void {
    this.bolt.clear().poly(BOLT);
    if (on) this.bolt.fill(0xffd45e);
    else this.bolt.stroke({ width: 2, color: 0xc3cbff, join: 'round' });
  }
}
