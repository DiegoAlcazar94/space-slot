import { Container, Graphics, Text } from 'pixi.js';
import { boldText } from '../ui/textStyle';

const BAR_WIDTH = 260;
const BAR_HEIGHT = 14;

/** Barra de progreso mientras llegan las imágenes. */
export class LoadingScreen extends Container {
  private readonly bar = new Graphics();

  constructor() {
    super();
    const label = new Text({ text: 'Cargando…', style: boldText(26, 0xffd45e, 1) });
    label.anchor.set(0.5);
    label.y = -34;
    const track = new Graphics()
      .roundRect(-BAR_WIDTH / 2, 0, BAR_WIDTH, BAR_HEIGHT, BAR_HEIGHT / 2)
      .fill(0x2a3270);
    this.addChild(label, track, this.bar);
  }

  /** De 0 a 1. */
  setProgress(progress: number): void {
    this.bar
      .clear()
      .roundRect(-BAR_WIDTH / 2, 0, BAR_WIDTH * progress, BAR_HEIGHT, BAR_HEIGHT / 2)
      .fill(0xff8a2b);
  }

  layout(screenWidth: number, screenHeight: number): void {
    this.position.set(screenWidth / 2, screenHeight / 2);
  }
}
