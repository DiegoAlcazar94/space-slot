/** Símbolos con premio propio, de más a menos valioso. */
export const PAYING_SYMBOL_IDS = ['martian', 'saucer', 'ray-gun', 'ace', 'king', 'queen', 'jack'] as const;
/** Todos los símbolos. `portal` es el agujero negro, que lleva a las tiradas gratis. El nombre es también el de su imagen en `src/assets/art/`. */
export const SYMBOL_IDS = [...PAYING_SYMBOL_IDS, 'wild', 'portal'] as const;

export type PayingSymbolId = (typeof PAYING_SYMBOL_IDS)[number];
export type SymbolId = (typeof SYMBOL_IDS)[number];

export const SYMBOL_NAMES: Readonly<Record<SymbolId, string>> = {
  martian: 'Marciano',
  saucer: 'Platillo',
  'ray-gun': 'Pistola láser',
  ace: 'A',
  king: 'K',
  queen: 'Q',
  jack: 'J',
  wild: 'Átomo',
  portal: 'Agujero negro',
};
