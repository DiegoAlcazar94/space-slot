import { DEFAULT_LINE_BET_INDEX, LINE_BETS, STARTING_BALANCE } from '../config/credits';
import { VISIBLE_ROWS } from '../config/layout';
import { PAYLINES } from '../config/paylines';
import { PAYTABLE } from '../config/paytable';
import { REEL_STRIPS } from '../config/reelStrips';
import type { Rng } from './rng';
import { drawOutcome, type SpinOutcome } from './spinOutcome';
import { findWins, type LineWin } from './wins';

export interface Round extends SpinOutcome {
  wins: LineWin[];
  totalWin: number;
  /** Saldo tras descontar la apuesta: el que se enseña mientras giran las ruedas. */
  balanceAfterBet: number;
}

/** Reglas del juego: saldo, apuesta y tiradas. No sabe nada de la pantalla. */
export class SlotGame {
  private credits = STARTING_BALANCE;
  private lineBetIndex = DEFAULT_LINE_BET_INDEX;

  constructor(private readonly rng: Rng) {}

  get balance(): number {
    return this.credits;
  }

  get lineBet(): number {
    return LINE_BETS[this.lineBetIndex]!;
  }

  get totalBet(): number {
    return this.lineBet * PAYLINES.length;
  }

  get canSpin(): boolean {
    return this.credits >= this.totalBet;
  }

  /** No queda saldo ni para la apuesta más pequeña. */
  get isBroke(): boolean {
    return this.credits < LINE_BETS[0]! * PAYLINES.length;
  }

  canChangeBet(step: 1 | -1): boolean {
    return LINE_BETS[this.lineBetIndex + step] !== undefined;
  }

  changeBet(step: 1 | -1): void {
    if (this.canChangeBet(step)) this.lineBetIndex += step;
  }

  /** Juega una tirada completa: descuenta la apuesta, decide el resultado y paga los premios. */
  spin(): Round {
    if (!this.canSpin) throw new Error('No hay saldo suficiente para esta apuesta');

    const outcome = drawOutcome(this.rng, REEL_STRIPS, VISIBLE_ROWS);
    const wins = findWins(outcome.grid, PAYLINES, PAYTABLE, this.lineBet);
    const totalWin = wins.reduce((sum, win) => sum + win.amount, 0);
    const balanceAfterBet = this.credits - this.totalBet;

    this.credits = balanceAfterBet + totalWin;
    return { ...outcome, wins, totalWin, balanceAfterBet };
  }

  /** Vuelve a dar los créditos iniciales, solo cuando ya no se puede jugar. */
  refill(): void {
    if (this.isBroke) this.credits = STARTING_BALANCE;
  }
}
