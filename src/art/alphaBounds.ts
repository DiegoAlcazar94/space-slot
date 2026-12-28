export interface Bounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Transparencia de una imagen: un valor de 0 a 255 por píxel, fila a fila. */
export interface AlphaMap {
  alpha: Uint8Array;
  width: number;
  height: number;
}

/** Por debajo de este valor un píxel cuenta como vacío: ignora halos casi invisibles. */
const VISIBLE_ALPHA = 24;

/** Rectángulo que ocupa el dibujo, sin los márgenes transparentes. */
export function visibleBounds({ alpha, width, height }: AlphaMap): Bounds | null {
  let left = width;
  let right = -1;
  let top = height;
  let bottom = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (alpha[y * width + x]! < VISIBLE_ALPHA) continue;
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = y;
    }
  }
  if (right < 0) return null;
  return { x: left, y: top, width: right - left + 1, height: bottom - top + 1 };
}

/**
 * Hueco transparente que rodea al centro de la imagen: la ventana del marco.
 * Devuelve `null` si el centro está pintado o si el hueco se escapa por un borde.
 */
export function openingBounds({ alpha, width, height }: AlphaMap): Bounds | null {
  const start = Math.floor(height / 2) * width + Math.floor(width / 2);
  if (alpha[start]! >= VISIBLE_ALPHA) return null;

  const visited = new Uint8Array(alpha.length);
  const pending = [start];
  visited[start] = 1;
  let left = width;
  let right = 0;
  let top = height;
  let bottom = 0;

  while (pending.length > 0) {
    const index = pending.pop()!;
    const x = index % width;
    const y = Math.floor(index / width);
    if (x === 0 || y === 0 || x === width - 1 || y === height - 1) return null;
    left = Math.min(left, x);
    right = Math.max(right, x);
    top = Math.min(top, y);
    bottom = Math.max(bottom, y);
    for (const next of [index - 1, index + 1, index - width, index + width]) {
      if (visited[next] || alpha[next]! >= VISIBLE_ALPHA) continue;
      visited[next] = 1;
      pending.push(next);
    }
  }
  return { x: left, y: top, width: right - left + 1, height: bottom - top + 1 };
}
