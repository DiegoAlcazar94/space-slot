import { Container, Graphics, Rectangle, Text } from 'pixi.js';
import type { Art } from '../art/loadArt';
import { SymbolView } from '../reels/SymbolView';
import { boldText, formatCredits } from '../ui/textStyle';

const WIDTH = 196;
const HEIGHT = 146;
const HIT_MS = 380;

/** Un platillo del minijuego: flota hasta que le disparan y entonces enseña su premio. */
export class SaucerTarget extends Container {
  private readonly saucer: SymbolView;
  private readonly blast = new Graphics().star(0, 0, 9, 70, 34).fill(0xffd45e);
  private readonly prize = new Text({ text: '', style: boldText(46, 0xffd45e) });
  private elapsed = Math.random() * 5000;
  private sinceHit: number | null = null;

  constructor(art: Art, onPress: () => void) {
    super();
    const box = new Graphics()
      .roundRect(-WIDTH / 2, -HEIGHT / 2, WIDTH, HEIGHT, 18)
      .fill(0x0b0f2a);
    this.saucer = new SymbolView(art);
    this.saucer.show('saucer');
    this.prize.anchor.set(0.5);
    this.addChild(box, this.saucer, this.blast, this.prize);

    this.hitArea = new Rectangle(-WIDTH / 2, -HEIGHT / 2, WIDTH, HEIGHT);
    this.cursor = 'pointer';
    this.on('pointertap', onPress);
    this.reset();
  }

  reset(): void {
    this.sinceHit = null;
    this.eventMode = 'static';
    this.alpha = 1;
    this.blast.visible = this.prize.visible = false;
    this.saucer.visible = true;
    this.saucer.alpha = 1;
  }

  hit(prize: number): void {
    this.showPrize(prize);
    this.sinceHit = 0;
    this.blast.visible = true;
  }

  /** Al terminar, enseña lo que había en los platillos sin elegir. */
  uncover(prize: number): void {
    this.showPrize(prize);
    this.saucer.visible = false;
    this.alpha = 0.55;
  }

  update(deltaMS: number): void {
    this.elapsed += deltaMS;
    this.saucer.y = Math.sin(this.elapsed / 420) * 7;
    if (this.sinceHit === null) return;
    this.sinceHit += deltaMS;
    const progress = Math.min(1, this.sinceHit / HIT_MS);
    this.saucer.alpha = 1 - progress;
    this.blast.scale.set(0.3 + progress);
    this.blast.alpha = 1 - progress;
    this.prize.scale.set(0.5 + progress * 0.5);
  }

  private showPrize(prize: number): void {
    this.eventMode = 'none';
    this.prize.text = prize > 0 ? `+${formatCredits(prize)}` : 'VACÍO';
    this.prize.style.fontSize = prize > 0 ? 46 : 30;
    this.prize.style.fill = prize > 0 ? 0xffd45e : 0x8f9ad6;
    this.prize.scale.set(1);
    this.prize.visible = true;
  }
}
