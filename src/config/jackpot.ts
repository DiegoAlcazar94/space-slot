/** Créditos con los que empieza el bote, y a los que vuelve cuando alguien se lo lleva. */
export const JACKPOT_SEED = 500;
/** Parte de cada apuesta que engorda el bote, en milésimas: 15 es un 1,5 %. */
export const JACKPOT_PER_MILLE = 15;
/**
 * El bote toca, de media, una vez por cada tantos créditos apostados. Con apuesta 10 es una de
 * cada 2.000 tiradas y con 50, una de cada 400: nadie sale ganando por apostar más o menos.
 */
export const JACKPOT_ODDS = 20_000;
/** Cuánto se queda en pantalla el cartel del bote. */
export const JACKPOT_BANNER_MS = 5000;
