import { Container, Rectangle, Sprite, Texture } from 'pixi.js';
import type { Art } from '../art/loadArt';

/** Por debajo de esta proporción (ancho entre alto) se usa el botón pequeño. */
const WIDE_RATIO = 1.7;
/** Zonas de `button-spin` que no se estiran, en fracciones de su ancho. */
const CAP = 0.234;
const ORNAMENT_START = 0.389;

/** Fondo del botón con las imágenes, centrado en (0, 0), o `null` si falta la que toca. */
export function createButtonArt(art: Art, width: number, height: number): Container | null {
  if (width / height < WIDE_RATIO) {
    const small = art.textures['button-small'];
    if (!small) return null;
    const sprite = new Sprite(small);
    sprite.anchor.set(0.5);
    sprite.setSize(width, height);
    return sprite;
  }
  const wide = art.textures['button-spin'];
  return wide ? createWideButton(wide, width, height) : null;
}

/**
 * Adapta el botón ancho a cualquier medida sin deformar gemas ni remaches: los extremos y el
 * remate central conservan su forma, y solo se estiran los dos tramos lisos que los unen.
 */
function createWideButton(texture: Texture, width: number, height: number): Container {
  const naturalWidth = (texture.width * height) / texture.height;
  const ornament = 1 - ORNAMENT_START * 2;
  // En un botón muy corto no caben enteros, y se estrechan lo justo.
  const squeeze = Math.min(1, width / (naturalWidth * (CAP * 2 + ornament)));
  const cap = CAP * naturalWidth * squeeze;
  const center = ornament * naturalWidth * squeeze;
  const strip = (width - cap * 2 - center) / 2;

  const pieces = [
    { from: 0, to: CAP, size: cap },
    { from: CAP, to: ORNAMENT_START, size: strip },
    { from: ORNAMENT_START, to: 1 - ORNAMENT_START, size: center },
    { from: 1 - ORNAMENT_START, to: 1 - CAP, size: strip },
    { from: 1 - CAP, to: 1, size: cap },
  ];
  const button = new Container();
  let x = -width / 2;
  for (const { from, to, size } of pieces) {
    if (size > 0) {
      const { frame } = texture;
      const piece = new Sprite(
        new Texture({
          source: texture.source,
          frame: new Rectangle(
            frame.x + from * frame.width,
            frame.y,
            (to - from) * frame.width,
            frame.height,
          ),
        }),
      );
      piece.setSize(size, height);
      piece.position.set(x, -height / 2);
      button.addChild(piece);
    }
    x += size;
  }
  return button;
}
