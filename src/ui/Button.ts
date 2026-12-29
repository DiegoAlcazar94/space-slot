import { Container, Graphics, Rectangle, Text } from 'pixi.js';
import { boldText } from './textStyle';

/** Margen invisible que también responde al toque, para acertar mejor en el móvil. */
const TOUCH_MARGIN = 12;

interface ButtonOptions {
  label: string;
  width: number;
  height: number;
  fontSize: number;
  onPress: () => void;
  /** Azul y discreto, para no competir con el botón principal. */
  secondary?: boolean;
}

const PRIMARY = { shadow: 0x9c3d12, body: 0xff8a2b, border: 0xffd08a, text: 0x2b1206 };
const SECONDARY = { shadow: 0x0c1030, body: 0x2a3270, border: 0x7f8cff, text: 0xffffff };

/** Botón con relieve, centrado en su propia posición. */
export class Button extends Container {
  private readonly face = new Container();
  private readonly caption: Text;

  private readonly maxLabelWidth: number;

  constructor({ label, width, height, fontSize, onPress, secondary }: ButtonOptions) {
    super();
    const colors = secondary ? SECONDARY : PRIMARY;

    this.maxLabelWidth = Math.max(width - 44, width * 0.74);
    const radius = Math.min(width, height) / 2;
    const shadow = new Graphics()
      .roundRect(-width / 2, -height / 2 + 8, width, height, radius)
      .fill(colors.shadow);
    const body = new Graphics()
      .roundRect(-width / 2, -height / 2, width, height, radius)
      .fill(colors.body)
      .stroke({ width: 5, color: colors.border, alignment: 1 });
    this.caption = new Text({ text: label, style: boldText(fontSize, colors.text, 2) });
    this.caption.anchor.set(0.5);

    this.face.addChild(body, this.caption);
    this.addChild(shadow, this.face);

    this.hitArea = new Rectangle(
      -width / 2 - TOUCH_MARGIN,
      -height / 2 - TOUCH_MARGIN,
      width + TOUCH_MARGIN * 2,
      height + TOUCH_MARGIN * 2,
    );
    this.eventMode = 'static';
    this.cursor = 'pointer';
    this.on('pointerdown', () => (this.face.y = 6));
    for (const event of ['pointerup', 'pointerupoutside', 'pointerout'] as const) {
      this.on(event, () => (this.face.y = 0));
    }
    this.on('pointertap', onPress);
  }

  setLabel(label: string): void {
    this.caption.text = label;
    // Un texto largo se encoge para no pegarse a los bordes.
    this.caption.scale.set(1);
    this.caption.scale.set(Math.min(1, this.maxLabelWidth / this.caption.width));
  }

  setEnabled(enabled: boolean): void {
    this.eventMode = enabled ? 'static' : 'none';
    this.alpha = enabled ? 1 : 0.45;
    if (!enabled) this.face.y = 0;
  }
}
