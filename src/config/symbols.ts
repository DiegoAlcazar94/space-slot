/** De más a menos valioso. El nombre es también el de su imagen en `src/assets/art/`. */
export const SYMBOL_IDS = ['martian', 'saucer', 'ray-gun', 'helmet', 'rocket', 'planet'] as const;

export type SymbolId = (typeof SYMBOL_IDS)[number];
