import { Container, Graphics, Sprite, Text, type PointData, type TextStyleOptions } from 'pixi.js';
import type { Art } from '../art/loadArt';
import type { BannerLevel } from '../config/celebration';
import { boldText, formatCredits } from '../ui/textStyle';

const WIDTH = 720;
const HEIGHT = 300;
/** Parte del cartel que puede ocupar el texto. */
const TEXT_WIDTH = WIDTH * 0.72;
const ENTER_MS = 450;
const BLINK_MS = 500;
const BULB_RADIUS = 7;
const RAY_COUNT = 14;
/** De sobra para que las puntas queden siempre fuera de la pantalla. */
const RAY_LENGTH = 2400;
/** Lo que tardan los rayos en dar una vuelta: despacio, para que no mareen. */
const RAY_TURN_MS = 24_000;

interface Theme {
  /** Tamaño del cartel respecto al del premio épico. */
  size: number;
  panel: number;
  inner: number;
  title: number;
  /** Color de los rayos de luz. Si falta, no tiene. */
  rays?: number;
}

/** Cada nivel se reconoce de un vistazo: más grande, otro color y más luz. */
const THEMES: Readonly<Record<BannerLevel, Theme>> = {
  big: { size: 0.8, panel: 0x0d4f63, inner: 0x6fe9ff, title: 0xffffff },
  mega: { size: 0.9, panel: 0x4b1a86, inner: 0xd7a6ff, title: 0xf3dcff, rays: 0xb06bff },
  epic: { size: 1, panel: 0x8f1220, inner: 0xffe08a, title: 0xfff1b8, rays: 0xffc93c },
};

/** Cartel de los premios importantes, centrado en (0, 0) y en unidades de diseño. */
export class BigWinBanner extends Container {
  private readonly title = new Text({ text: '', style: outlined(56, 0xffffff) });
  private readonly amount = new Text({ text: '', style: outlined(104, 0xffd45e) });
  private readonly rays = createRays();
  /** Solo se dibuja si falta la imagen del cartel. */
  private readonly panel = new Graphics();
  private readonly bulbs: [Graphics, Graphics] | null;
  private theme = THEMES.big;
  private elapsed = 0;

  constructor(art: Art) {
    super();
    this.visible = false;
    this.addChild(this.rays);

    const texture = art.textures['big-win-banner'];
    if (texture) {
      const image = new Sprite({ texture, anchor: 0.5 });
      image.scale.set(Math.min(WIDTH / texture.width, (HEIGHT * 1.3) / texture.height));
      this.bulbs = null;
      this.addChild(image);
    } else {
      this.bulbs = createBulbs();
      this.addChild(this.panel, ...this.bulbs);
    }

    this.title.anchor.set(0.5);
    this.title.y = -58;
    this.amount.anchor.set(0.5);
    this.amount.y = 38;
    this.addChild(this.title, this.amount);
  }

  open(title: string, level: BannerLevel): void {
    this.elapsed = 0;
    this.theme = THEMES[level];
    if (this.bulbs) drawPanel(this.panel, this.theme);
    this.rays.visible = this.theme.rays !== undefined;
    this.rays.tint = this.theme.rays ?? 0xffffff;
    this.title.style.fill = this.theme.title;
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
  update(deltaMS: number, scale: number, reducedMotion: boolean): void {
    if (!this.visible) return;
    this.elapsed += deltaMS;
    const entrance = enterScale(Math.min(1, this.elapsed / ENTER_MS));
    this.scale.set(scale * this.theme.size * entrance);
    if (!reducedMotion) this.rays.rotation = (2 * Math.PI * this.elapsed) / RAY_TURN_MS;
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

function drawPanel(panel: Graphics, theme: Theme): void {
  panel
    .clear()
    .roundRect(-WIDTH / 2, -HEIGHT / 2, WIDTH, HEIGHT, 36)
    .fill(theme.panel)
    .stroke({ width: 26, color: 0xd9961c, alignment: 1 })
    .roundRect(-WIDTH / 2 + 26, -HEIGHT / 2 + 26, WIDTH - 52, HEIGHT - 52, 18)
    .stroke({ width: 4, color: theme.inner });
}

/** Rayos de luz detrás del cartel, en blanco: cada nivel los tiñe de su color. */
function createRays(): Graphics {
  const rays = new Graphics();
  const halfWidth = Math.PI / RAY_COUNT / 2;
  for (let i = 0; i < RAY_COUNT; i++) {
    const angle = (2 * Math.PI * i) / RAY_COUNT;
    const [a, b] = [angle - halfWidth, angle + halfWidth].map((edge) => ({
      x: Math.cos(edge) * RAY_LENGTH,
      y: Math.sin(edge) * RAY_LENGTH,
    })) as [PointData, PointData];
    rays.poly([{ x: 0, y: 0 }, a, b]);
  }
  return rays.fill({ color: 0xffffff, alpha: 0.24 });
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
