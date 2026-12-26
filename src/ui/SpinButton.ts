import { Container, Graphics, Text } from 'pixi.js';

const WIDTH = 260;
const HEIGHT = 92;

/** Botón de tirada, centrado en su propia posición. */
export class SpinButton extends Container {
  private readonly face = new Container();

  constructor(onPress: () => void) {
    super();

    const shadow = new Graphics()
      .roundRect(-WIDTH / 2, -HEIGHT / 2 + 8, WIDTH, HEIGHT, HEIGHT / 2)
      .fill(0x9c3d12);
    const body = new Graphics()
      .roundRect(-WIDTH / 2, -HEIGHT / 2, WIDTH, HEIGHT, HEIGHT / 2)
      .fill(0xff8a2b)
      .stroke({ width: 5, color: 0xffd08a, alignment: 1 });
    const label = new Text({
      text: 'GIRAR',
      style: {
        fontFamily: 'Trebuchet MS, Arial, sans-serif',
        fontSize: 42,
        fontWeight: 'bold',
        letterSpacing: 4,
        fill: 0x2b1206,
      },
    });
    label.anchor.set(0.5);

    this.face.addChild(body, label);
    this.addChild(shadow, this.face);

    this.eventMode = 'static';
    this.cursor = 'pointer';
    this.on('pointerdown', () => (this.face.y = 6));
    for (const event of ['pointerup', 'pointerupoutside', 'pointerout'] as const) {
      this.on(event, () => (this.face.y = 0));
    }
    this.on('pointertap', onPress);
  }

  setEnabled(enabled: boolean): void {
    this.eventMode = enabled ? 'static' : 'none';
    this.alpha = enabled ? 1 : 0.45;
    this.face.y = 0;
  }
}
