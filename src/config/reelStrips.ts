import type { ReelStrip } from '../logic/strip';

/**
 * Tira de cada rueda, de arriba abajo. Cada una de las 24 posiciones sale con la misma
 * probabilidad, así que un símbolo es más raro cuantas menos veces aparece:
 * cohete 1, ovni 2, cometa 3, planeta 5, luna 6 y estrella 7.
 *
 * Cualquier cambio aquí altera el RTP: compruébalo con `npm run simulate`.
 */
export const REEL_STRIPS: readonly ReelStrip[] = [
  [
    'star', 'planet', 'moon', 'star', 'planet', 'comet',
    'moon', 'star', 'comet', 'ufo', 'planet', 'star',
    'moon', 'ufo', 'star', 'planet', 'moon', 'star',
    'rocket', 'planet', 'moon', 'star', 'comet', 'moon',
  ],
  [
    'star', 'comet', 'planet', 'star', 'moon', 'planet',
    'star', 'moon', 'comet', 'star', 'moon', 'planet',
    'star', 'moon', 'rocket', 'star', 'moon', 'planet',
    'ufo', 'star', 'planet', 'comet', 'ufo', 'moon',
  ],
  [
    'rocket', 'moon', 'star', 'ufo', 'moon', 'star',
    'planet', 'comet', 'star', 'moon', 'planet', 'star',
    'moon', 'comet', 'planet', 'moon', 'star', 'planet',
    'comet', 'ufo', 'star', 'planet', 'moon', 'star',
  ],
];

/** Paradas que se ven al abrir el juego. */
export const INITIAL_STOPS: readonly number[] = [0, 0, 0];
