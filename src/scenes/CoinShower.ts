import { Container, Graphics, GraphicsContext, Sprite } from 'pixi.js';
import type { Art } from '../art/loadArt';

/** Tope de monedas a la vez, para no castigar a los móviles modestos. */
const MAX_COINS = 160;
/** Tamaño de una moneda en unidades de diseño. */
const COIN_SIZE = 52;
const GRAVITY = 0.0016;

interface Coin {
  view: Container;
  baseScale: number;
  velocityX: number;
  velocityY: number;
  /** Ángulo del volteo: estrecha la moneda para que parezca que gira en el aire. */
  flip: number;
  flipSpeed: number;
}

/** Moneda provisional, de unos 100 de diámetro. */
const coinContext = new GraphicsContext()
  .circle(0, 0, 50)
  .fill(0xb8740f)
  .circle(0, 0, 44)
  .fill(0xffcf33)
  .circle(0, 0, 33)
  .stroke({ width: 4, color: 0xd9961c })
  .star(0, 0, 5, 22, 10)
  .fill(0xd9961c);

/** Monedas que saltan y caen. Se reutilizan: al salir de la pantalla vuelven a la reserva. */
export class CoinShower extends Container {
  private readonly active: Coin[] = [];
  private readonly spare: Coin[] = [];
  private screenWidth = 0;
  private screenHeight = 0;
  private unit = 1;
  private rainPerSecond = 0;
  private pendingRain = 0;

  constructor(private readonly art: Art) {
    super();
    this.eventMode = 'none';
  }

  /** `unit` es cuántos píxeles mide una unidad de diseño. */
  layout(screenWidth: number, screenHeight: number, unit: number): void {
    this.screenWidth = screenWidth;
    this.screenHeight = screenHeight;
    this.unit = unit;
  }

  /** Lanza monedas hacia arriba desde un punto. */
  burst(count: number, x: number, y: number): void {
    for (let i = 0; i < count; i++) {
      this.launch(x, y, (Math.random() - 0.5) * 1.1, -0.6 - Math.random() * 0.7);
    }
  }

  /** Monedas por segundo que caen desde arriba. Con 0 deja de llover. */
  rain(perSecond: number): void {
    this.rainPerSecond = perSecond;
    this.pendingRain = 0;
  }

  update(deltaMS: number): void {
    this.pendingRain += (this.rainPerSecond * deltaMS) / 1000;
    for (; this.pendingRain >= 1; this.pendingRain--) {
      const x = Math.random() * this.screenWidth;
      this.launch(x, -COIN_SIZE * this.unit, (Math.random() - 0.5) * 0.1, Math.random() * 0.3);
    }

    for (let i = this.active.length - 1; i >= 0; i--) {
      const coin = this.active[i]!;
      coin.velocityY += GRAVITY * deltaMS;
      coin.view.x += coin.velocityX * deltaMS * this.unit;
      coin.view.y += coin.velocityY * deltaMS * this.unit;
      coin.flip += coin.flipSpeed * deltaMS;
      coin.view.scale.x = coin.baseScale * Math.cos(coin.flip);

      if (coin.view.y > this.screenHeight + COIN_SIZE * this.unit) {
        coin.view.visible = false;
        this.active.splice(i, 1);
        this.spare.push(coin);
      }
    }
  }

  private launch(x: number, y: number, velocityX: number, velocityY: number): void {
    if (this.active.length >= MAX_COINS) return;
    const coin = this.spare.pop() ?? this.createCoin();
    const size = (0.7 + Math.random() * 0.5) * COIN_SIZE * this.unit;

    // Se quita el escalado anterior para medir el dibujo a su tamaño original.
    coin.view.scale.set(1);
    coin.baseScale = size / coin.view.height;
    coin.view.scale.set(coin.baseScale);
    coin.view.position.set(x, y);
    coin.view.rotation = (Math.random() - 0.5) * 0.8;
    coin.view.visible = true;
    coin.velocityX = velocityX;
    coin.velocityY = velocityY;
    coin.flip = Math.random() * Math.PI * 2;
    coin.flipSpeed = 0.004 + Math.random() * 0.008;
    this.active.push(coin);
  }

  private createCoin(): Coin {
    const texture = this.art.textures.coin;
    const view = texture ? new Sprite({ texture, anchor: 0.5 }) : new Graphics(coinContext);
    this.addChild(view);
    return { view, baseScale: 1, velocityX: 0, velocityY: 0, flip: 0, flipSpeed: 0 };
  }
}
