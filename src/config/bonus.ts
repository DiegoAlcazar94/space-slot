/** Cada tirada con premio da una estrella. Al reunir estas, se consigue un bono. */
export const STARS_PER_BONUS = 10;

/** Disparos de cada partida del minijuego. */
export const BONUS_SHOTS = 3;

/**
 * Lo que esconden los platillos, en veces la apuesta por línea. Se barajan en cada partida.
 * De media, un bono da 3,33 veces la apuesta total: cambiarlo altera el retorno del juego.
 */
export const BONUS_BOARD: readonly number[] = [25, 10, 5, 3, 3, 2, 2, 0, 0];
