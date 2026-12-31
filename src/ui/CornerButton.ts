import { Circle, Container, Graphics } from 'pixi.js';

const RADIUS = 21;
/** Zona que responde al toque, algo mayor que el dibujo. */
const TOUCH_RADIUS = 28;
const MARGIN = 10;
const DISABLED_ALPHA = 0.45;

/** Botón redondo de una esquina superior. Mide lo mismo en cualquier pantalla. */
export class CornerButton extends Container {
  constructor(
    private readonly side: 'left' | 'right',
    onPress: () => void,
    /** 0 es el pegado a la esquina; 1, el siguiente hacia el centro, y así. */
    private readonly slot: 0 | 1 | 2 = 0,
  ) {
    super();
    const face = new Graphics()
      .circle(0, 0, RADIUS)
      .fill({ color: 0x141b42, alpha: 0.9 })
      .stroke({ width: 2, color: 0x5561b8 });
    this.addChild(face);

    this.hitArea = new Circle(0, 0, TOUCH_RADIUS);
    this.eventMode = 'static';
    this.cursor = 'pointer';
    this.on('pointertap', onPress);
  }

  setEnabled(enabled: boolean): void {
    this.eventMode = enabled ? 'static' : 'none';
    this.alpha = enabled ? 1 : DISABLED_ALPHA;
  }

  layout(screenWidth: number): void {
    const inset = RADIUS + MARGIN;
    const x = inset + this.slot * TOUCH_RADIUS * 2;
    this.position.set(this.side === 'left' ? x : screenWidth - x, inset);
  }
}
