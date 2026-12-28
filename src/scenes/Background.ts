import { Container, Sprite, type Texture } from 'pixi.js';
import type { Art } from '../art/loadArt';
import { Starfield } from './Starfield';

/** Fondo a pantalla completa: la imagen que mejor encaje o, si no hay, el campo de estrellas. */
export class Background extends Container {
  private readonly landscape: Texture | undefined;
  private readonly portrait: Texture | undefined;
  private readonly image = new Sprite();
  private readonly starfield: Starfield | null;

  constructor({ textures }: Art) {
    super();
    this.landscape = textures['background-landscape'] ?? textures['background-portrait'];
    this.portrait = textures['background-portrait'] ?? textures['background-landscape'];
    this.starfield = this.landscape ? null : new Starfield();
    this.image.anchor.set(0.5);
    this.addChild(this.starfield ?? this.image);
  }

  layout(screenWidth: number, screenHeight: number): void {
    this.starfield?.layout(screenWidth, screenHeight);

    const texture = screenWidth >= screenHeight ? this.landscape : this.portrait;
    if (!texture) return;
    this.image.texture = texture;
    // Cubre toda la pantalla sin deformarse: lo que sobra queda fuera.
    this.image.scale.set(Math.max(screenWidth / texture.width, screenHeight / texture.height));
    this.image.position.set(screenWidth / 2, screenHeight / 2);
  }

  update(deltaMS: number): void {
    this.starfield?.update(deltaMS);
  }
}
