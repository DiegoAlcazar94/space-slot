import { GraphicsContext } from 'pixi.js';
import { SYMBOL_IDS, type SymbolId } from '../config/symbols';

/** Cada función dibuja un símbolo centrado en (0, 0), en un área de unos 120 x 120. */
const painters: Record<SymbolId, (g: GraphicsContext) => void> = {
  rocket: (g) => {
    g.poly([-12, 34, 0, 62, 12, 34]).fill(0xffb52e);
    g.poly([-20, 4, -42, 38, -18, 32]).fill(0xe8453c);
    g.poly([20, 4, 42, 38, 18, 32]).fill(0xe8453c);
    g.moveTo(0, -60)
      .bezierCurveTo(30, -34, 28, 8, 18, 36)
      .lineTo(-18, 36)
      .bezierCurveTo(-28, 8, -30, -34, 0, -60)
      .fill(0xf2f5ff);
    g.circle(0, -12, 12).fill(0x35b6ff).stroke({ width: 5, color: 0x5a6694 });
  },
  planet: (g) => {
    g.ellipse(0, 4, 62, 17).stroke({ width: 8, color: 0xffd98a });
    g.circle(0, 0, 38).fill(0xf0813a);
    g.ellipse(-10, -14, 18, 6).fill({ color: 0xffb877, alpha: 0.8 });
    // La mitad delantera del anillo se pinta encima del planeta.
    g.moveTo(-62, 4)
      .bezierCurveTo(-58, 27, 58, 27, 62, 4)
      .stroke({ width: 8, color: 0xffd98a });
  },
  ufo: (g) => {
    g.poly([-20, 16, 20, 16, 40, 58, -40, 58]).fill({ color: 0x8dffb0, alpha: 0.35 });
    g.circle(0, -12, 26).fill(0x9be8ff);
    g.ellipse(0, 6, 58, 19).fill(0x8b97c9);
    g.ellipse(0, 1, 46, 10).fill(0xb9c3ea);
    for (const x of [-36, 0, 36]) g.circle(x, 11, 5).fill(0x5dff8f);
  },
  star: (g) => {
    g.star(0, 0, 5, 58, 27).fill(0xffcf33).stroke({ width: 5, color: 0xfff0a8, join: 'round' });
  },
  moon: (g) => {
    g.circle(0, 0, 50).fill(0xcfd6e6);
    g.circle(-16, -14, 12).fill(0xa4aec6);
    g.circle(18, 8, 16).fill(0xa4aec6);
    g.circle(-14, 24, 8).fill(0xa4aec6);
  },
  comet: (g) => {
    g.poly([56, -56, 2, 34, -34, -2]).fill({ color: 0x4b7dff, alpha: 0.55 });
    g.poly([36, -36, -4, 28, -28, 4]).fill({ color: 0x8fd0ff, alpha: 0.8 });
    g.circle(-20, 20, 26).fill(0xdff6ff);
  },
};

/**
 * Un dibujo por símbolo, compartido por todas las ruedas. Para cambiar el símbolo de una
 * casilla basta con asignarle otro contexto: no se crea ni se destruye nada durante el giro.
 */
export const symbolContexts = Object.fromEntries(
  SYMBOL_IDS.map((id) => {
    const context = new GraphicsContext();
    painters[id](context);
    return [id, context];
  }),
) as Record<SymbolId, GraphicsContext>;
