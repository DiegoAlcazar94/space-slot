import { GraphicsContext } from 'pixi.js';
import { SYMBOL_IDS, type SymbolId } from '../config/symbols';

/**
 * Dibujos provisionales, para los símbolos que aún no tienen imagen.
 * Cada función dibuja uno centrado en (0, 0), en un área de unos 120 x 120.
 */
const painters: Record<SymbolId, (g: GraphicsContext) => void> = {
  martian: (g) => {
    g.ellipse(0, 22, 27, 36).fill(0x7ed957);
    g.ellipse(0, -22, 50, 34).fill(0xff9ecb);
    g.moveTo(0, -54).bezierCurveTo(-10, -38, 10, -26, 0, -8).stroke({ width: 5, color: 0xd9669e });
    g.moveTo(-38, -30).bezierCurveTo(-20, -40, -24, -14, -10, -20).stroke({ width: 4, color: 0xd9669e });
    g.moveTo(38, -30).bezierCurveTo(20, -40, 24, -14, 10, -20).stroke({ width: 4, color: 0xd9669e });
    for (const x of [-16, 16]) {
      g.circle(x, 14, 14).fill(0xffffff);
      g.circle(x, 14, 5).fill(0x1a1030);
    }
    g.roundRect(-14, 38, 28, 8, 4).fill(0x1a1030);
  },
  saucer: (g) => {
    g.poly([-20, 16, 20, 16, 40, 58, -40, 58]).fill({ color: 0x8dffb0, alpha: 0.35 });
    g.circle(0, -12, 26).fill(0x9be8ff);
    g.ellipse(0, 6, 58, 19).fill(0x8b97c9);
    g.ellipse(0, 1, 46, 10).fill(0xb9c3ea);
    for (const x of [-36, 0, 36]) g.circle(x, 11, 5).fill(0x5dff8f);
  },
  'ray-gun': (g) => {
    g.poly([-34, 6, -8, 6, -18, 54, -44, 54]).fill(0xffcf33);
    g.roundRect(-48, -26, 68, 36, 16).fill(0xe8453c);
    g.rect(18, -14, 26, 12).fill(0xb9c3ea);
    for (const x of [24, 36]) g.ellipse(x, -8, 5, 18).fill(0xffcf33);
    g.circle(50, -8, 10).fill(0x8dffb0);
    g.circle(-20, -8, 9).fill(0x4fd8ff);
  },
  helmet: (g) => {
    g.circle(0, -8, 46).fill({ color: 0x9be8ff, alpha: 0.45 }).stroke({ width: 5, color: 0xdff6ff });
    g.poly([20, -6, 38, -20, 38, 8]).fill(0xff8a2b);
    g.ellipse(2, -6, 24, 15).fill(0xff8a2b);
    g.circle(-10, -9, 4).fill(0x1a1030);
    g.roundRect(-44, 34, 88, 20, 9).fill(0xe8453c);
  },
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
  wild: (g) => {
    for (const tilt of [0, 60, 120]) g.poly(orbit(tilt), true).stroke({ width: 6, color: 0x4fd8ff });
    g.circle(0, 0, 17).fill(0xffd45e).stroke({ width: 4, color: 0xe8453c });
    for (const [x, y] of [[-58, 0], [29, -50], [29, 50]] as const) g.circle(x, y, 8).fill(0xe8453c);
  },
  portal: (g) => {
    g.ellipse(0, 0, 44, 60).fill(0x5b2bd9);
    g.ellipse(0, 0, 33, 47).fill(0xb14dff);
    g.ellipse(0, 0, 21, 32).fill(0xff9ecb);
    g.ellipse(0, 0, 9, 16).fill(0xffffff);
    g.ellipse(0, 0, 46, 62).stroke({ width: 7, color: 0x8dffb0 });
    for (const [x, y] of [[-52, -36], [52, 30], [46, -46], [-48, 44]] as const) {
      g.star(x, y, 4, 9, 3).fill(0xffd45e);
    }
  },
};

/** Órbita ovalada del átomo, girada `degrees` grados. */
function orbit(degrees: number): { x: number; y: number }[] {
  const tilt = (degrees * Math.PI) / 180;
  return Array.from({ length: 48 }, (_, i) => {
    const angle = (i / 48) * Math.PI * 2;
    const x = Math.cos(angle) * 58;
    const y = Math.sin(angle) * 20;
    return { x: x * Math.cos(tilt) - y * Math.sin(tilt), y: x * Math.sin(tilt) + y * Math.cos(tilt) };
  });
}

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
