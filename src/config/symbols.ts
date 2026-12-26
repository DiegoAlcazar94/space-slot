export const SYMBOL_IDS = ['rocket', 'planet', 'ufo', 'star', 'moon', 'comet'] as const;

export type SymbolId = (typeof SYMBOL_IDS)[number];

/** Símbolos que se ven al abrir el juego, por rueda y de arriba abajo. */
export const INITIAL_GRID: readonly (readonly SymbolId[])[] = [
  ['planet', 'rocket', 'star'],
  ['moon', 'ufo', 'comet'],
  ['star', 'planet', 'rocket'],
];
