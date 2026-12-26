import { SYMBOL_IDS, type SymbolId } from '../config/symbols';

/**
 * Azar provisional, solo para ver girar las ruedas: todos los símbolos salen por igual.
 * En el paso 3 lo sustituyen el RNG y las tiras de cada rueda.
 */
export function randomSymbols(count: number): SymbolId[] {
  return Array.from(
    { length: count },
    () => SYMBOL_IDS[Math.floor(Math.random() * SYMBOL_IDS.length)]!,
  );
}
