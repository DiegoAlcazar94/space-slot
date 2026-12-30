/** Símbolos con premio propio, de más a menos valioso. */
export const PAYING_SYMBOL_IDS = ['martian', 'saucer', 'ray-gun', 'helmet', 'rocket', 'planet'] as const;
/** Todos los símbolos. El nombre es también el de su imagen en `src/assets/art/`. */
export const SYMBOL_IDS = [...PAYING_SYMBOL_IDS, 'wild', 'portal'] as const;

export type PayingSymbolId = (typeof PAYING_SYMBOL_IDS)[number];
export type SymbolId = (typeof SYMBOL_IDS)[number];

export const SYMBOL_NAMES: Readonly<Record<SymbolId, string>> = {
  martian: 'Marciano',
  saucer: 'Platillo',
  'ray-gun': 'Pistola láser',
  helmet: 'Casco',
  rocket: 'Cohete',
  planet: 'Planeta',
  wild: 'Átomo',
  portal: 'Portal',
};
