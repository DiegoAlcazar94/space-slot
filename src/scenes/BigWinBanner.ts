import { Container, Graphics, Sprite, Text, type TextStyleOptions } from 'pixi.js';
import type { Art } from '../art/loadArt';
import { boldText, formatCredits } from '../ui/textStyle';

const WIDTH = 720;
const HEIGHT = 300;
/** Parte del cartel que puede ocupar el texto. */
const TEXT_WIDTH = WIDTH * 0.72;
const ENTER_MS = 450;
const BLINK_MS = 260;
const BULB_RADIUS = 7;

/** Cartel de gran premio, centrado en (0, 0) y en unidades de diseño. */
export class BigWinBanner extends Container {
  private readonly title = new Text({ text: '', style: outlined(56, 0xffffff) });
  private readonly amount = new Text({ text: '', style: outlined(104, 0xffd45e) });
  private readonly bulbs: [Graphics, Graphics] | null;
  private elapsed = 0;

  constructor(art: Art) {
    super();
    this.visible = false;

    const texture = art.textures['big-win-banner'];
    if (texture) {
      const image = new Sprite({ texture, anchor: 0.5 });
      image.scale.set(Math.min(WIDTH / texture.width, (HEIGHT * 1.3) / texture.height));
      this.bulbs = null;
      this.addChild(image);
    } else {
      const panel = new Graphics()
        .roundRect(-WIDTH / 2, -HEIGHT / 2, WIDTH, HEIGHT, 36)
        .fill(0x8f1220)
        .stroke({ width: 26, color: 0xd9961c, alignment: 1 })
        .roundRect(-WIDTH / 2 + 26, -HEIGHT / 2 + 26, WIDTH - 52, HEIGHT - 52, 18)
        .stroke({ width: 4, color: 0xffe08a });
      this.bulbs = createBulbs();
      this.addChild(panel, ...this.bulbs);
    }

    this.title.anchor.set(0.5);
    this.title.y = -58;
    this.amount.anchor.set(0.5);
    this.amount.y = 38;
    this.addChild(this.title, this.amount);
  }

  open(title: string): void {
    this.elapsed = 0;
    this.title.text = title;
    fitWidth(this.title);
    this.visible = true;
  }

  close(): void {
    this.visible = false;
  }

  setAmount(credits: number): void {
    this.amount.text = formatCredits(credits);
    fitWidth(this.amount);
  }

  /** `scale` es la escala de la máquina. Encima se aplica la entrada con rebote. */
  update(deltaMS: number, scale: number): void {
    if (!this.visible) return;
    this.elapsed += deltaMS;
    this.scale.set(scale * enterScale(Math.min(1, this.elapsed / ENTER_MS)));
    if (this.bulbs) {
      const even = Math.floor(this.elapsed / BLINK_MS) % 2 === 0;
      this.bulbs[0].alpha = even ? 1 : 0.3;
      this.bulbs[1].alpha = even ? 0.3 : 1;
    }
  }
}

/** De 0 a 1, pasándose un poco antes de asentarse. */
function enterScale(progress: number): number {
  const rest = progress - 1;
  return 1 + 2.7 * rest ** 3 + 1.7 * rest ** 2;
}

function outlined(fontSize: number, fill: number): TextStyleOptions {
  return {
    ...boldText(fontSize, fill, 2),
    stroke: { color: 0x2b0610, width: 10, join: 'round' },
  };
}

function fitWidth(text: Text): void {
  text.scale.set(1);
  text.scale.set(Math.min(1, TEXT_WIDTH / text.width));
}

/** Bombillas del borde, en dos grupos alternos que parpadean por turnos. */
function createBulbs(): [Graphics, Graphics] {
  const groups: [Graphics, Graphics] = [new Graphics(), new Graphics()];
  const x = WIDTH / 2 - 13;
  const y = HEIGHT / 2 - 13;
  const columns = 14;
  const rows = 6;
  const points: [number, number][] = [];
  for (let i = 0; i < columns; i++) points.push([-x + (2 * x * i) / columns, -y]);
  for (let i = 0; i < rows; i++) points.push([x, -y + (2 * y * i) / rows]);
  for (let i = 0; i < columns; i++) points.push([x - (2 * x * i) / columns, y]);
  for (let i = 0; i < rows; i++) points.push([-x, y - (2 * y * i) / rows]);
  points.forEach(([px, py], i) => groups[i % 2 === 0 ? 0 : 1].circle(px, py, BULB_RADIUS));
  for (const group of groups) group.fill(0xfff6d0);
  return groups;
}
