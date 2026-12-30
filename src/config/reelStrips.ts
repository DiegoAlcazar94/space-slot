import type { ReelStrip } from '../logic/strip';

/**
 * Tira de cada rueda, de arriba abajo. Cada una de las 24 posiciones sale con la misma
 * probabilidad, así que un símbolo es más raro cuantas menos veces aparece:
 * marciano 1, platillo 2, pistola 3, casco 4, cohete 5, planeta 7 y portal 2. En la rueda central,
 * dos planetas dejan su sitio al átomo, el comodín: con uno en cada rueda, el juego
 * devolvería casi el doble de lo apostado.
 *
 * Cualquier cambio aquí altera el RTP: compruébalo con `npm run simulate`.
 */
export const REEL_STRIPS: readonly ReelStrip[] = [
  [
    'planet', 'helmet', 'rocket', 'planet', 'portal', 'ray-gun',
    'rocket', 'planet', 'ray-gun', 'saucer', 'helmet', 'planet',
    'rocket', 'saucer', 'planet', 'helmet', 'portal', 'planet',
    'martian', 'helmet', 'rocket', 'planet', 'ray-gun', 'rocket',
  ],
  [
    'planet', 'ray-gun', 'helmet', 'wild', 'rocket', 'portal',
    'planet', 'rocket', 'ray-gun', 'planet', 'rocket', 'helmet',
    'planet', 'rocket', 'martian', 'wild', 'portal', 'helmet',
    'saucer', 'planet', 'helmet', 'ray-gun', 'saucer', 'rocket',
  ],
  [
    'martian', 'rocket', 'planet', 'saucer', 'rocket', 'planet',
    'helmet', 'ray-gun', 'planet', 'rocket', 'portal', 'planet',
    'rocket', 'ray-gun', 'helmet', 'rocket', 'planet', 'helmet',
    'ray-gun', 'saucer', 'planet', 'helmet', 'portal', 'planet',
  ],
];

/** Paradas que se ven al abrir el juego. */
export const INITIAL_STOPS: readonly number[] = [0, 0, 0];
