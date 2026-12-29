import { Graphics, Text } from 'pixi.js';
import { STARS_PER_BONUS } from '../config/bonus';
import { CornerButton } from './CornerButton';
import { boldText } from './textStyle';

const RING_RADIUS = 21;

/** Abre la sección de bonos. El anillo enseña las estrellas; el globo, los bonos por jugar. */
export class BonusButton extends CornerButton {
  private readonly ring = new Graphics();
  private readonly badge = new Graphics().circle(16, 16, 11).fill(0xff3d5a);
  private readonly count = new Text({ text: '', style: boldText(15, 0xffffff) });
  private shown = '';

  constructor(onPress: () => void) {
    super('left', onPress, 1);
    const star = new Graphics().star(0, 0, 5, 13, 6).fill(0xffd45e);
    this.count.anchor.set(0.5);
    this.count.position.set(16, 16);
    this.addChild(this.ring, star, this.badge, this.count);
  }

  setProgress(stars: number, bonuses: number): void {
    // Se llama en cada fotograma: solo se vuelve a dibujar si algo cambia.
    const key = `${stars}/${bonuses}`;
    if (key === this.shown) return;
    this.shown = key;
    this.ring.clear();
    if (stars > 0) {
      const start = -Math.PI / 2;
      this.ring
        .arc(0, 0, RING_RADIUS, start, start + (stars / STARS_PER_BONUS) * Math.PI * 2)
        .stroke({ width: 4, color: 0xffd45e });
    }
    this.badge.visible = this.count.visible = bonuses > 0;
    this.count.text = bonuses > 9 ? '9+' : String(bonuses);
  }
}
