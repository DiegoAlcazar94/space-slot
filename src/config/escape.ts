/** Escotillas de cada piso. Detrás de una espera el marciano. */
export const ESCAPE_DOORS = 3;
/**
 * Lo que se lleva quien sale de la nave tras superar cada piso, en veces la apuesta por línea.
 * Está calculado para que seguir o plantarse valga lo mismo de media: con 2 de 3 opciones de
 * pasar, 2/3 del piso siguiente más 1/3 del consuelo dan justo lo que ya se tiene. Así, el bono
 * vale 3,33 apuestas de media, como el de los platillos, se juegue como se juegue.
 */
export const ESCAPE_PRIZES: readonly number[] = [22, 30, 42, 60, 87];
/** Lo que queda si el marciano te encuentra. */
export const ESCAPE_CONSOLATION = 6;
/** Tiempo para ver las escotillas abiertas antes de seguir. */
export const ESCAPE_REVEAL_MS = 1200;
