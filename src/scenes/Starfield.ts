import { Container, Graphics } from 'pixi.js';

interface Star {
  view: Graphics;
  /** Posición relativa (0 a 1), para repartir las estrellas en cualquier tamaño de pantalla. */
  x: number;
  y: number;
  depth: number;
}

const STAR_COUNT = 160;
const FALL_SPEED = 0.000012;

/** Fondo de estrellas con parallax: las cercanas son más grandes, brillantes y rápidas. */
export class Starfield extends Container {
  private readonly stars: Star[] = [];
  private screenWidth = 0;
  private screenHeight = 0;

  constructor() {
    super();
    for (let i = 0; i < STAR_COUNT; i++) {
      const depth = 0.3 + Math.random() * 0.7;
      const view = new Graphics().circle(0, 0, 2 * depth).fill(0xffffff);
      view.alpha = depth;
      this.stars.push({ view, x: Math.random(), y: Math.random(), depth });
      this.addChild(view);
    }
  }

  layout(screenWidth: number, screenHeight: number): void {
    this.screenWidth = screenWidth;
    this.screenHeight = screenHeight;
    this.update(0);
  }

  /** Usa el tiempo transcurrido, no los fotogramas: va igual a 60 Hz que a 144 Hz. */
  update(deltaMS: number): void {
    for (const star of this.stars) {
      star.y = (star.y + FALL_SPEED * star.depth * deltaMS) % 1;
      star.view.position.set(star.x * this.screenWidth, star.y * this.screenHeight);
    }
  }
}
