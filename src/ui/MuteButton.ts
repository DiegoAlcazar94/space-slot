import { Graphics } from 'pixi.js';
import { CornerButton } from './CornerButton';

/** Altavoz en la esquina superior derecha. */
export class MuteButton extends CornerButton {
  private readonly waves = new Graphics()
    .arc(2, 0, 7, -0.8, 0.8)
    .stroke({ width: 2.5, color: 0xffd45e, cap: 'round' })
    .arc(2, 0, 12, -0.8, 0.8)
    .stroke({ width: 2.5, color: 0xffd45e, cap: 'round' });
  private readonly cross = new Graphics()
    .moveTo(5, -5)
    .lineTo(14, 5)
    .moveTo(14, -5)
    .lineTo(5, 5)
    .stroke({ width: 2.5, color: 0xff5d73, cap: 'round' });

  constructor(muted: boolean, onPress: () => void) {
    super('right', onPress);
    const speaker = new Graphics()
      .poly([-13, -4, -8, -4, -1, -10, -1, 10, -8, 4, -13, 4])
      .fill(0xffd45e);
    this.addChild(speaker, this.waves, this.cross);
    this.setMuted(muted);
  }

  setMuted(muted: boolean): void {
    this.waves.visible = !muted;
    this.cross.visible = muted;
  }
}
