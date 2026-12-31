import { DESIGN_HEIGHT, DESIGN_WIDTH } from '../config/layout';

export interface ScreenLayout {
  /** Posición y escala de la máquina con sus controles. */
  scene: { x: number; y: number; scale: number };
  /** Hueco de cada personaje. `x` es el centro; `bottom`, donde apoya los pies. */
  characters: { leftX: number; rightX: number; bottom: number; width: number; height: number };
}

const MARGIN = 0.02;
/** En vertical, parte del alto que puede ocupar la máquina para dejarles sitio encima. */
const PORTRAIT_SCENE_HEIGHT = 0.7;
/** Altura del título, en unidades de diseño: en vertical, los pies llegan hasta ahí. */
const TITLE_TOP = 15;

/**
 * Reparte la pantalla. En horizontal los personajes van a los lados de la máquina, de pie en
 * el suelo. En vertical no caben ahí, así que se ponen encima.
 */
export function layoutScreen(width: number, height: number, hasCharacters: boolean): ScreenLayout {
  const portrait = hasCharacters && height > width;
  const sceneHeight = portrait ? height * PORTRAIT_SCENE_HEIGHT : height;
  const scale = Math.min(width / DESIGN_WIDTH, sceneHeight / DESIGN_HEIGHT);
  const spareX = width - DESIGN_WIDTH * scale;
  const spareY = height - DESIGN_HEIGHT * scale;
  const marginY = height * MARGIN;

  if (portrait) {
    const y = spareY - marginY;
    const bottom = y + TITLE_TOP * scale;
    return {
      scene: { x: spareX / 2, y, scale },
      characters: {
        leftX: width / 4,
        rightX: (width * 3) / 4,
        bottom,
        width: width * (0.5 - MARGIN * 2),
        height: bottom - marginY,
      },
    };
  }

  const side = spareX / 2;
  return {
    scene: { x: side, y: spareY / 2, scale },
    characters: {
      leftX: side / 2,
      rightX: width - side / 2,
      bottom: height - marginY,
      width: side,
      height: height - marginY * 2,
    },
  };
}
