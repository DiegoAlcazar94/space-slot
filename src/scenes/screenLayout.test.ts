import { describe, expect, it } from 'vitest';
import { DESIGN_HEIGHT, DESIGN_WIDTH } from '../config/layout';
import { layoutScreen } from './screenLayout';

const SCREENS = [
  ['ordenador', 1920, 1080],
  ['ventana', 1024, 768],
  ['tableta vertical', 768, 1024],
  ['móvil vertical', 375, 812],
  ['móvil horizontal', 812, 375],
] as const;

describe('reparto de la pantalla', () => {
  it.each(SCREENS)('la máquina cabe entera: %s', (_name, width, height) => {
    for (const hasCharacters of [true, false]) {
      const { x, y, scale } = layoutScreen(width, height, hasCharacters).scene;
      expect(x).toBeGreaterThanOrEqual(0);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(x + DESIGN_WIDTH * scale).toBeLessThanOrEqual(width + 0.001);
      expect(y + DESIGN_HEIGHT * scale).toBeLessThanOrEqual(height + 0.001);
    }
  });

  it.each(SCREENS)('los personajes tienen sitio y son simétricos: %s', (_name, width, height) => {
    const { characters } = layoutScreen(width, height, true);
    expect(characters.leftX + characters.rightX).toBeCloseTo(width);
    expect(characters.width).toBeGreaterThan(width * 0.1);
    expect(characters.bottom).toBeLessThanOrEqual(height);
    expect(characters.bottom - characters.height).toBeGreaterThanOrEqual(0);
  });
});
