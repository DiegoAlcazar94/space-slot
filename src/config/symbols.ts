export const SYMBOL_IDS = ['rocket', 'planet', 'ufo', 'star', 'moon', 'comet'] as const;

export type SymbolId = (typeof SYMBOL_IDS)[number];

/** Símbolos iniciales, por rueda y de arriba abajo. Aún no hay azar: llegará con el giro. */
export const INITIAL_GRID: readonly (readonly SymbolId[])[] = [
  ['planet', 'rocket', 'star'],
  ['moon', 'ufo', 'comet'],
  ['star', 'planet', 'rocket'],
];
