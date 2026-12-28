import { Container, Graphics, Sprite } from 'pixi.js';
import type { Art } from '../art/loadArt';
import type { SymbolId } from '../config/symbols';
import { symbolContexts } from './symbolContexts';

/** Hueco para la imagen: al latir crece un 10 % y llena la casilla sin salirse. */
const IMAGE_WIDTH = 164;
const IMAGE_HEIGHT = 146;

/** Una casilla. Enseña la imagen del símbolo o, si aún no existe, su dibujo provisional. */
export class SymbolView extends Container {
  private readonly drawing = new Graphics();
  private readonly image = new Sprite();
  private current: SymbolId | null = null;

  constructor(private readonly art: Art) {
    super();
    this.image.anchor.set(0.5);
    this.addChild(this.drawing, this.image);
  }

  show(id: SymbolId): void {
    if (id === this.current) return;
    this.current = id;

    const texture = this.art.textures[id];
    this.image.visible = texture !== undefined;
    this.drawing.visible = texture === undefined;
    if (texture) {
      this.image.texture = texture;
      this.image.scale.set(Math.min(IMAGE_WIDTH / texture.width, IMAGE_HEIGHT / texture.height));
    } else {
      this.drawing.context = symbolContexts[id];
    }
  }
}
