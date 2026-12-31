import { Container, Graphics, Rectangle, Text } from 'pixi.js';
import type { Art } from '../art/loadArt';
import { createButtonArt } from './buttonArt';
import { boldText } from './textStyle';

/** Margen invisible que también responde al toque, para acertar mejor en el móvil. */
const TOUCH_MARGIN = 12;

interface ButtonOptions {
  art: Art;
  label: string;
  width: number;
  height: number;
  fontSize: number;
  onPress: () => void;
  /** Azul, discreto y sin imagen, para no competir con el botón principal. */
  secondary?: boolean;
}

const PRIMARY = { shadow: 0x9c3d12, body: 0xff8a2b, border: 0xffd08a, text: 0x2b1206 };
const DISABLED_TINT = 0x6f6a7a;
const SECONDARY = { shadow: 0x0c1030, body: 0x2a3270, border: 0x7f8cff, text: 0xffffff };

/** Botón con relieve, centrado en su propia posición. */
export class Button extends Container {
  private readonly face = new Container();
  private readonly caption: Text;

  private readonly maxLabelWidth: number;
  private readonly hasImage: boolean;

  constructor({ art, label, width, height, fontSize, onPress, secondary }: ButtonOptions) {
    super();
    const colors = secondary ? SECONDARY : PRIMARY;

    const image = secondary ? null : createButtonArt(art, width, height);
    this.hasImage = image !== null;
    // Con imagen, el texto se queda dentro de su zona lisa.
    this.maxLabelWidth = image
      ? Math.max(width - height * 0.78, width * 0.56)
      : Math.max(width - 44, width * 0.74);
    if (image) {
      this.face.addChild(image);
    } else {
      const radius = Math.min(width, height) / 2;
      const shadow = new Graphics()
        .roundRect(-width / 2, -height / 2 + 8, width, height, radius)
        .fill(colors.shadow);
      const body = new Graphics()
        .roundRect(-width / 2, -height / 2, width, height, radius)
        .fill(colors.body)
        .stroke({ width: 5, color: colors.border, alignment: 1 });
      this.addChild(shadow);
      this.face.addChild(body);
    }
    this.caption = new Text({ text: label, style: boldText(fontSize, colors.text, 2) });
    this.caption.anchor.set(0.5);
    this.setLabel(label);

    this.face.addChild(this.caption);
    this.addChild(this.face);

    this.hitArea = new Rectangle(
      -width / 2 - TOUCH_MARGIN,
      -height / 2 - TOUCH_MARGIN,
      width + TOUCH_MARGIN * 2,
      height + TOUCH_MARGIN * 2,
    );
    this.eventMode = 'static';
    this.cursor = 'pointer';
    this.on('pointerdown', () => this.setPressed(true));
    for (const event of ['pointerup', 'pointerupoutside', 'pointerout'] as const) {
      this.on(event, () => this.setPressed(false));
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
    // La imagen se oscurece en vez de transparentarse: detrás puede haber otros dibujos.
    if (this.hasImage) this.face.tint = enabled ? 0xffffff : DISABLED_TINT;
    else this.alpha = enabled ? 1 : 0.45;
    if (!enabled) this.setPressed(false);
  }

  private setPressed(pressed: boolean): void {
    if (this.hasImage) this.face.scale.set(pressed ? 0.94 : 1);
    else this.face.y = pressed ? 6 : 0;
  }
}
