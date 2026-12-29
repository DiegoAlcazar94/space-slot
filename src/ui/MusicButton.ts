import { Graphics } from 'pixi.js';
import { CornerButton } from './CornerButton';

/** Nota musical junto al altavoz: quita la música y deja los efectos. */
export class MusicButton extends CornerButton {
  private readonly cross = new Graphics()
    .moveTo(-12, -12)
    .lineTo(12, 12)
    .stroke({ width: 3, color: 0xff5d73, cap: 'round' });

  constructor(onPress: () => void) {
    super('right', onPress, 1);
    const note = new Graphics()
      .ellipse(-6, 8, 4.5, 3.5)
      .ellipse(7, 5, 4.5, 3.5)
      .fill(0xffd45e)
      .poly([-3.5, 8, -3.5, -8, 9.5, -11, 9.5, 5], false)
      .stroke({ width: 2.5, color: 0xffd45e, join: 'round' });
    this.addChild(note, this.cross);
  }

  setOn(on: boolean): void {
    this.cross.visible = !on;
  }
}
