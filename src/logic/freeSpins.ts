import { FREE_SPINS } from '../config/freeSpins';
import type { SymbolId } from '../config/symbols';

/** Resumen de una ronda de tiradas gratis. */
export interface FreeSpinsSummary {
  spins: number;
  won: number;
}

export interface FreeSpinsState {
  left: number;
  played: number;
  won: number;
}

/** Hay portal en todas las ruedas. La fila da igual: no hace falta que formen línea. */
export function hasPortals(grid: readonly (readonly SymbolId[])[]): boolean {
  return grid.every((symbols) => symbols.includes('portal'));
}

/** Ronda de tiradas gratis: cuántas quedan y cuánto se lleva ganado. */
export class FreeSpinsRound {
  private left: number;
  private played: number;
  private won: number;

  constructor({ left, played, won }: FreeSpinsState = { left: 0, played: 0, won: 0 }) {
    this.left = left;
    this.played = played;
    this.won = won;
  }

  get state(): FreeSpinsState {
    return { left: this.left, played: this.played, won: this.won };
  }

  get remaining(): number {
    return this.left;
  }

  get isActive(): boolean {
    return this.left > 0;
  }

  /** Otros 3 portales durante la ronda la alargan. */
  award(): void {
    this.left += FREE_SPINS;
  }

  /** Gasta una tirada. */
  take(): void {
    if (!this.isActive) throw new Error('No quedan tiradas gratis');
    this.left--;
    this.played++;
  }

  /** Anota el premio. Si era la última, cierra la ronda y devuelve el resumen. */
  settle(win: number): FreeSpinsSummary | undefined {
    this.won += win;
    if (this.isActive) return undefined;
    const summary = { spins: this.played, won: this.won };
    this.played = this.won = 0;
    return summary;
  }
}
