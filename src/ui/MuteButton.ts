import { Circle, Container, Graphics } from 'pixi.js';

const RADIUS = 21;
/** Zona que responde al toque, algo mayor que el dibujo. */
const TOUCH_RADIUS = 28;
const MARGIN = 10;

/** Altavoz en la esquina superior derecha. Mide lo mismo en cualquier pantalla. */
export class MuteButton extends Container {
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
    super();
    const face = new Graphics()
      .circle(0, 0, RADIUS)
      .fill({ color: 0x141b42, alpha: 0.9 })
      .stroke({ width: 2, color: 0x5561b8 });
    const speaker = new Graphics()
      .poly([-13, -4, -8, -4, -1, -10, -1, 10, -8, 4, -13, 4])
      .fill(0xffd45e);
    this.addChild(face, speaker, this.waves, this.cross);
    this.setMuted(muted);

    this.hitArea = new Circle(0, 0, TOUCH_RADIUS);
    this.eventMode = 'static';
    this.cursor = 'pointer';
    this.on('pointertap', onPress);
  }

  setMuted(muted: boolean): void {
    this.waves.visible = !muted;
    this.cross.visible = muted;
  }

  layout(screenWidth: number): void {
    this.position.set(screenWidth - RADIUS - MARGIN, RADIUS + MARGIN);
  }
}
