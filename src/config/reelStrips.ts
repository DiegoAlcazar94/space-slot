import type { ReelStrip } from '../logic/strip';

/**
 * Tira de cada rueda, de arriba abajo. Cada una de las 24 posiciones sale con la misma
 * probabilidad, así que un símbolo es más raro cuantas menos veces aparece:
 * cohete 2, ovni 3, planeta 4, cometa 4, luna 5 y estrella 6.
 *
 * Son cantidades de partida: se ajustarán en el paso de matemáticas (RTP y volatilidad).
 */
export const REEL_STRIPS: readonly ReelStrip[] = [
  [
    'star', 'planet', 'moon', 'star', 'comet', 'moon',
    'planet', 'star', 'ufo', 'moon', 'star', 'comet',
    'planet', 'rocket', 'star', 'moon', 'comet', 'ufo',
    'star', 'planet', 'moon', 'comet', 'rocket', 'ufo',
  ],
  [
    'star', 'planet', 'comet', 'moon', 'planet', 'star',
    'comet', 'planet', 'star', 'moon', 'rocket', 'star',
    'ufo', 'moon', 'comet', 'star', 'moon', 'ufo',
    'planet', 'rocket', 'star', 'ufo', 'moon', 'comet',
  ],
  [
    'moon', 'comet', 'star', 'moon', 'comet', 'planet',
    'star', 'ufo', 'comet', 'moon', 'planet', 'star',
    'moon', 'rocket', 'planet', 'comet', 'star', 'ufo',
    'moon', 'star', 'planet', 'ufo', 'rocket', 'star',
  ],
];

/** Paradas que se ven al abrir el juego. */
export const INITIAL_STOPS: readonly number[] = [0, 0, 0];
