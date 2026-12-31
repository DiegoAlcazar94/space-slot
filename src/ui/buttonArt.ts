import { Container, Rectangle, Sprite, Texture } from 'pixi.js';
import type { Art } from '../art/loadArt';

/** Por debajo de esta proporción (ancho entre alto) se usa el botón pequeño. */
const WIDE_RATIO = 1.7;
/** Zonas de `button-spin` que no se estiran, en fracciones de su ancho. */
const CAP = 0.234;
const ORNAMENT_START = 0.389;
/** Los tramos lisos se meten un poco bajo sus vecinos: sin esto, se vería una raya en la unión. */
const OVERLAP = 1.5;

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

  const left = -width / 2;
  const stripWidth = strip + OVERLAP * 2;
  // Si el tramo es corto se usa solo un trozo de la imagen: comprimirlo entero lo emborrona.
  const stripSource = Math.min(ORNAMENT_START - CAP, stripWidth / naturalWidth);
  // Primero los tramos lisos, que quedan debajo.
  const pieces = [
    { from: ORNAMENT_START - stripSource, to: ORNAMENT_START, x: left + cap - OVERLAP, size: stripWidth },
    { from: 1 - ORNAMENT_START, to: 1 - ORNAMENT_START + stripSource, x: center / 2 - OVERLAP, size: stripWidth },
    { from: 0, to: CAP, x: left, size: cap },
    { from: ORNAMENT_START, to: 1 - ORNAMENT_START, x: -center / 2, size: center },
    { from: 1 - CAP, to: 1, x: width / 2 - cap, size: cap },
  ];
  const button = new Container();
  const { frame, source } = texture;
  for (const { from, to, x, size } of pieces) {
    const area = new Rectangle(
      frame.x + from * frame.width,
      frame.y,
      (to - from) * frame.width,
      frame.height,
    );
    const piece = new Sprite(new Texture({ source, frame: area }));
    piece.setSize(size, height);
    piece.position.set(x, -height / 2);
    button.addChild(piece);
  }
  return button;
}
