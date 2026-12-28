import { describe, expect, it } from 'vitest';
import { openingBounds, visibleBounds, type AlphaMap } from './alphaBounds';
import { matchArtFiles } from './artFiles';

/** '#' es un píxel pintado, '.' uno transparente y '-' un halo casi invisible. */
function alphaMap(...rows: string[]): AlphaMap {
  const values: Record<string, number> = { '#': 255, '.': 0, '-': 10 };
  return {
    alpha: Uint8Array.from([...rows.join('')].map((char) => values[char]!)),
    width: rows[0]!.length,
    height: rows.length,
  };
}

describe('nombres de las imágenes', () => {
  it('reconoce los archivos sin importar carpeta, extensión ni mayúsculas', () => {
    const { urls, unknown } = matchArtFiles({
      '../assets/art/martian.png': '/a.png',
      '../assets/art/Ray-Gun.webp': '/b.webp',
    });
    expect(urls).toEqual({ martian: '/a.png', 'ray-gun': '/b.webp' });
    expect(unknown).toEqual([]);
  });

  it('avisa de las erratas, pero no de las imágenes previstas', () => {
    const { urls, unknown } = matchArtFiles({
      'art/marcian.png': '/a.png',
      'art/martian.png.png': '/b.png',
      'art/display.png': '/c.png',
    });
    expect(urls).toEqual({});
    expect(unknown).toEqual(['marcian.png', 'martian.png.png']);
  });
});

describe('recorte de márgenes', () => {
  it('encuentra el dibujo e ignora el halo', () => {
    const map = alphaMap('......', '.-##-.', '..###.', '......');
    expect(visibleBounds(map)).toEqual({ x: 2, y: 1, width: 3, height: 2 });
  });

  it('no encuentra nada en una imagen vacía', () => {
    expect(visibleBounds(alphaMap('...', '...'))).toBeNull();
  });
});

describe('ventana del marco', () => {
  it('mide el hueco central y no el exterior transparente', () => {
    const map = alphaMap('.......', '.#####.', '.#...#.', '.#...#.', '.#####.', '.......');
    expect(openingBounds(map)).toEqual({ x: 2, y: 2, width: 3, height: 2 });
  });

  it('rechaza un marco sin hueco o con el hueco abierto', () => {
    expect(openingBounds(alphaMap('###', '###', '###'))).toBeNull();
    expect(openingBounds(alphaMap('#####', '#...#', '#....', '#####'))).toBeNull();
  });
});
