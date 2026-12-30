import { VISIBLE_ROWS } from '../config/layout';
import { PAYING_SYMBOL_IDS, type PayingSymbolId, type SymbolId } from '../config/symbols';
import { visibleSymbols } from '../logic/strip';
import { findWins } from '../logic/wins';
import type { BonusModel, MathModel } from './model';

export interface SymbolStats {
  symbol: PayingSymbolId;
  /** Probabilidad de que forme premio en una línea concreta. */
  lineChance: number;
  /** Parte del retorno que aporta. La suma de todos los símbolos es el retorno de las líneas. */
  rtp: number;
}

export interface ExactStats {
  combinations: number;
  /** Retorno al jugador: parte de lo apostado que se devuelve a la larga, en total. */
  rtp: number;
  /** Las dos partes del retorno: premios de línea y bonos. */
  linesRtp: number;
  bonusRtp: number;
  /** Probabilidad de que una tirada tenga algún premio. */
  hitRate: number;
  /** Desviación típica del premio de línea por tirada, en apuestas totales. Mide la volatilidad. */
  stdDev: number;
  /** Premio máximo de una tirada, en apuestas totales, y su probabilidad. */
  maxWin: number;
  maxWinChance: number;
  symbols: SymbolStats[];
}

/**
 * Premio medio de un bono, en apuestas totales. Cada disparo vale de media lo mismo, elija lo
 * que elija el jugador, así que basta con la media del tablero.
 */
export function averageBonus({ board, shots }: BonusModel, totalBet: number): number {
  const average = board.reduce((sum, prize) => sum + prize, 0) / board.length;
  return (average * shots) / totalBet;
}

/** Recorre todas las combinaciones de paradas posibles. El resultado es exacto, no estimado. */
export function analyze(model: MathModel): ExactStats {
  const windows = model.strips.map((strip) =>
    strip.map((_, stop) => visibleSymbols(strip, stop, VISIBLE_ROWS)),
  );
  const combinations = model.strips.reduce((total, strip) => total * strip.length, 1);
  const totalBet = model.paylines.length;

  let sum = 0;
  let sumOfSquares = 0;
  let hits = 0;
  let maxWin = 0;
  let maxWinCount = 0;
  const count = new Map<PayingSymbolId, number>();

  const grid: SymbolId[][] = [];
  const visit = (reel: number): void => {
    if (reel < windows.length) {
      for (const window of windows[reel]!) {
        grid[reel] = window;
        visit(reel + 1);
      }
      return;
    }

    let win = 0;
    for (const { symbol, amount } of findWins(grid, model.paylines, model.paytable, 1)) {
      win += amount;
      count.set(symbol, (count.get(symbol) ?? 0) + 1);
    }
    win /= totalBet;
    sum += win;
    sumOfSquares += win ** 2;
    if (win > 0) hits++;
    if (win > maxWin) {
      maxWin = win;
      maxWinCount = 0;
    }
    if (win === maxWin) maxWinCount++;
  };
  visit(0);

  const linesRtp = sum / combinations;
  const hitRate = hits / combinations;
  const bonusRtp = model.bonus
    ? (hitRate / model.bonus.starsPerBonus) * averageBonus(model.bonus, totalBet)
    : 0;
  return {
    combinations,
    rtp: linesRtp + bonusRtp,
    linesRtp,
    bonusRtp,
    hitRate,
    stdDev: Math.sqrt(sumOfSquares / combinations - linesRtp ** 2),
    maxWin,
    maxWinChance: maxWinCount / combinations,
    symbols: PAYING_SYMBOL_IDS.map((symbol) => {
      const lineChance = (count.get(symbol) ?? 0) / combinations / model.paylines.length;
      return { symbol, lineChance, rtp: lineChance * model.paytable[symbol] };
    }),
  };
}
