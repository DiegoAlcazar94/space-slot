import { Container, Sprite, type Texture } from 'pixi.js';
import type { Art } from '../art/loadArt';
import type { ScreenLayout } from './screenLayout';

/**
 * Los dos personajes que acompañan a la máquina. Cada uno está en el lado en el que su
 * pistola queda hacia el centro, así que no hace falta voltear las imágenes.
 */
export class Characters extends Container {
  private readonly left: Sprite | null;
  private readonly right: Sprite | null;

  constructor({ textures }: Art) {
    super();
    this.eventMode = 'none';
    const create = (texture: Texture | undefined): Sprite | null => {
      if (!texture) return null;
      const sprite = new Sprite(texture);
      sprite.anchor.set(0.5, 1);
      return this.addChild(sprite);
    };
    this.left = create(textures['character-alien']);
    this.right = create(textures['character-astronaut']);
  }

  get isEmpty(): boolean {
    return this.children.length === 0;
  }

  layout({ leftX, rightX, bottom, width, height }: ScreenLayout['characters']): void {
    this.place(this.left, leftX, bottom, width, height);
    this.place(this.right, rightX, bottom, width, height);
  }

  private place(
    sprite: Sprite | null,
    x: number,
    bottom: number,
    maxWidth: number,
    maxHeight: number,
  ): void {
    if (!sprite) return;
    const { width, height } = sprite.texture;
    sprite.scale.set(Math.min(maxWidth / width, maxHeight / height));
    sprite.position.set(x, bottom);
  }
}
