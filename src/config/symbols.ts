export const SYMBOL_IDS = ['rocket', 'planet', 'ufo', 'star', 'moon', 'comet'] as const;

export type SymbolId = (typeof SYMBOL_IDS)[number];
