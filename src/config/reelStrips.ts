import type { ReelStrip } from '../logic/strip';

/**
 * Tira de cada rueda, de arriba abajo. Cada una de las 24 posiciones sale con la misma
 * probabilidad, así que un símbolo es más raro cuantas menos veces aparece:
 * marciano 1, platillo 2, pistola 3, A 2, K 3, Q 4, J 7 y portal 2. En la rueda central, una Q y
 * una J dejan su sitio a dos átomos, el comodín: con uno en cada rueda, el juego devolvería casi
 * el doble de lo apostado.
 *
 * Cualquier cambio aquí altera el RTP: compruébalo con `npm run simulate`.
 */
export const REEL_STRIPS: readonly ReelStrip[] = [
  [
    'jack', 'king', 'queen', 'jack', 'portal', 'ray-gun',
    'queen', 'jack', 'ray-gun', 'saucer', 'ace', 'jack',
    'king', 'saucer', 'jack', 'queen', 'portal', 'jack',
    'martian', 'king', 'queen', 'jack', 'ray-gun', 'ace',
  ],
  [
    'queen', 'saucer', 'jack', 'queen', 'ace', 'king',
    'wild', 'portal', 'king', 'jack', 'queen', 'ray-gun',
    'jack', 'martian', 'portal', 'ray-gun', 'ace', 'jack',
    'saucer', 'wild', 'jack', 'ray-gun', 'king', 'jack',
  ],
  [
    'martian', 'king', 'jack', 'saucer', 'ace', 'jack',
    'king', 'ray-gun', 'jack', 'queen', 'portal', 'jack',
    'king', 'ray-gun', 'queen', 'ace', 'jack', 'queen',
    'ray-gun', 'saucer', 'jack', 'queen', 'portal', 'jack',
  ],
];

/** Paradas que se ven al abrir el juego. */
export const INITIAL_STOPS: readonly number[] = [0, 0, 0];
