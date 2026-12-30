import { Container, Graphics, Rectangle, Text } from 'pixi.js';
import type { Art } from '../art/loadArt';
import type { SymbolId } from '../config/symbols';
import { SymbolView } from '../reels/SymbolView';
import { boldText } from '../ui/textStyle';

const GOOD = 0x7dff8a;
const BAD = 0xff5d73;
const RADIUS = 24;

interface FlipCardOptions {
  width: number;
  height: number;
  /** Lo que se lee boca abajo. */
  label: string;
  color: number;
  onPress: () => void;
}

/** Lo que enseña al darle la vuelta: un símbolo del juego o un signo. */
export type CardFace = { symbol: SymbolId } | { sign: string };

/** Carta que se elige boca abajo y luego se descubre. */
export class FlipCard extends Container {
  private readonly back = new Container();
  private readonly front = new Container();
  private readonly border = new Graphics();
  private readonly symbol: SymbolView;
  private readonly sign = new Text({ text: '', style: boldText(130, BAD) });

  constructor(
    art: Art,
    private readonly options: FlipCardOptions,
  ) {
    super();
    const { width, height, label, color, onPress } = options;
    const caption = new Text({ text: label, style: boldText(120, 0xffd08a) });
    caption.anchor.set(0.5);
    const inner = new Graphics()
      .roundRect(-width / 2 + 16, -height / 2 + 16, width - 32, height - 32, 14)
      .stroke({ width: 4, color: 0xd9961c });
    this.back.addChild(this.box().fill(color), inner, caption);

    this.symbol = new SymbolView(art);
    this.symbol.scale.set(1.1);
    this.sign.anchor.set(0.5);
    this.front.addChild(this.box().fill(0x0b0f2a), this.border, this.symbol, this.sign);
    this.addChild(this.back, this.front);

    this.hitArea = new Rectangle(-width / 2, -height / 2, width, height);
    this.cursor = 'pointer';
    this.on('pointertap', onPress);
    this.hide();
  }

  hide(): void {
    this.back.visible = true;
    this.front.visible = false;
    this.alpha = 1;
    this.eventMode = 'static';
  }

  /** `isGood` decide el color; las que no se eligieron se ven más apagadas. */
  reveal(face: CardFace, isGood: boolean, isChosen: boolean): void {
    const color = isGood ? GOOD : BAD;
    this.back.visible = false;
    this.front.visible = true;
    this.symbol.visible = 'symbol' in face;
    this.sign.visible = 'sign' in face;
    if ('symbol' in face) this.symbol.show(face.symbol);
    else this.sign.text = face.sign;
    this.sign.style.fill = color;
    const { width, height } = this.options;
    this.border
      .clear()
      .roundRect(-width / 2, -height / 2, width, height, RADIUS)
      .stroke({ width: 6, color, alignment: 1 });
    this.alpha = isChosen ? 1 : 0.55;
    this.eventMode = 'none';
  }

  private box(): Graphics {
    const { width, height } = this.options;
    return new Graphics().roundRect(-width / 2, -height / 2, width, height, RADIUS);
  }
}
