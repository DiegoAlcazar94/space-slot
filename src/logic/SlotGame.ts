import { DEFAULT_LINE_BET_INDEX, LINE_BETS, STARTING_BALANCE } from '../config/credits';
import { FREE_SPIN_MULTIPLIER, FREE_SPINS } from '../config/freeSpins';
import { VISIBLE_ROWS } from '../config/layout';
import { PAYLINES } from '../config/paylines';
import { PAYTABLE } from '../config/paytable';
import { REEL_STRIPS } from '../config/reelStrips';
import { BonusGame } from './BonusGame';
import { BonusMeter, type BonusMeterState } from './bonusMeter';
import { DoubleGame, type Card } from './DoubleGame';
import { EscapeGame } from './EscapeGame';
import { FreeSpinsRound, hasPortals, type FreeSpinsState, type FreeSpinsSummary } from './freeSpins';
import { Jackpot } from './Jackpot';
import type { Rng } from './rng';
import { drawOutcome, type SpinOutcome } from './spinOutcome';
import { findWins, type LineWin } from './wins';

export interface Round extends SpinOutcome {
  wins: LineWin[];
  /** Todo lo ganado en la tirada: líneas y bote. */
  totalWin: number;
  /** Lo que ha dado el bote, o 0 si no ha tocado. */
  jackpot: number;
  /** Saldo tras descontar la apuesta: el que se enseña mientras giran las ruedas. */
  balanceAfterBet: number;
  /** La tirada ha completado las estrellas de un bono. */
  bonusEarned: boolean;
  /** Era una tirada gratis: no ha costado nada y sus premios ya van multiplicados. */
  free: boolean;
  /** Tiradas gratis conseguidas con los portales de esta tirada. */
  freeSpinsWon: number;
  /** Solo en la última tirada gratis: el total de la ronda. */
  freeSummary?: FreeSpinsSummary;
}

/** Todo lo que hace falta para seguir una partida más tarde. */
export interface SavedGame {
  credits: number;
  lineBetIndex: number;
  meter: BonusMeterState;
  freeSpins: FreeSpinsState;
  /** Valor del bote, en milésimas de crédito. */
  jackpot: number;
}

interface SlotGameOptions {
  saved?: SavedGame | undefined;
  /** Se llama en cuanto algo cambia, antes de cualquier animación. */
  onChange?: (game: SavedGame) => void;
}

/** Reglas del juego: saldo, apuesta y tiradas. No sabe nada de la pantalla. */
export class SlotGame {
  private credits: number;
  private lineBetIndex: number;
  private readonly meter: BonusMeter;
  private readonly freeRound: FreeSpinsRound;
  private readonly pot: Jackpot;
  private readonly onChange: (game: SavedGame) => void;
  private doubleStake = 0;
  private double: DoubleGame | null = null;
  private bonus: BonusGame | null = null;
  private escape: EscapeGame | null = null;

  constructor(
    private readonly rng: Rng,
    { saved, onChange = () => {} }: SlotGameOptions = {},
  ) {
    this.credits = saved?.credits ?? STARTING_BALANCE;
    this.lineBetIndex = saved?.lineBetIndex ?? DEFAULT_LINE_BET_INDEX;
    this.meter = new BonusMeter(saved?.meter);
    this.freeRound = new FreeSpinsRound(saved?.freeSpins);
    this.pot = new Jackpot(saved?.jackpot);
    this.onChange = onChange;
  }

  /**
   * La partida tal como debe continuar si se cierra ahora. Un minijuego a medias se da por
   * terminado: se cobran los disparos que falten, o se sale de la nave con lo ganado. Si la fuga
   * no había pasado del primer piso, el bono se devuelve sin gastar.
   */
  get snapshot(): SavedGame {
    let { credits } = this;
    let meter = this.meter.state;
    if (this.bonus) credits += this.bonus.unclaimed;
    if (this.escape && !this.escape.isOver) {
      if (this.escape.canLeave) credits += this.escape.total;
      else meter = { ...meter, pending: [this.escape.lineBet, ...meter.pending] };
    }
    return {
      credits,
      lineBetIndex: this.lineBetIndex,
      meter,
      freeSpins: this.freeRound.state,
      jackpot: this.pot.state,
    };
  }

  get stars(): number {
    return this.meter.stars;
  }

  get bonuses(): number {
    return this.meter.bonuses;
  }

  /** Apuesta por línea del próximo bono, o `undefined` si no hay ninguno. */
  get nextBonusValue(): number | undefined {
    return this.meter.nextValue;
  }

  /** Tiradas gratis pendientes. Mientras haya, la apuesta no se puede cambiar. */
  get freeSpins(): number {
    return this.freeRound.remaining;
  }

  /** Valor actual del bote, con decimales. */
  get jackpot(): number {
    return this.pot.amount;
  }

  /**
   * Premio de línea que se puede doblar, o 0. Vale para la última tirada, mientras no se haga
   * otra cosa. Ni el bote ni las tiradas gratis se pueden doblar.
   */
  get doubleOffer(): number {
    return this.doubleStake;
  }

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
    return this.freeRound.isActive || this.credits >= this.totalBet;
  }

  /** No queda saldo ni para la apuesta más pequeña. */
  get isBroke(): boolean {
    return !this.freeRound.isActive && this.credits < LINE_BETS[0]! * PAYLINES.length;
  }

  canChangeBet(step: 1 | -1): boolean {
    return !this.freeRound.isActive && LINE_BETS[this.lineBetIndex + step] !== undefined;
  }

  changeBet(step: 1 | -1): void {
    this.doubleStake = 0;
    if (this.canChangeBet(step)) this.lineBetIndex += step;
    this.save();
  }

  /**
   * Juega una tirada completa: descuenta la apuesta, decide el resultado y paga los premios.
   * Si hay tiradas gratis pendientes, gasta una en lugar de cobrar la apuesta.
   */
  spin(): Round {
    if (!this.canSpin) throw new Error('No hay saldo suficiente para esta apuesta');

    const free = this.freeRound.isActive;
    if (free) this.freeRound.take();

    const outcome = drawOutcome(this.rng, REEL_STRIPS, VISIBLE_ROWS);
    const wins = findWins(outcome.grid, PAYLINES, PAYTABLE, this.lineBet * (free ? FREE_SPIN_MULTIPLIER : 1));
    // El bote se alimenta de apuestas: las tiradas gratis ni lo engordan ni lo sortean.
    const jackpot = free ? 0 : this.pot.play(this.rng, this.totalBet);
    const totalWin = wins.reduce((sum, win) => sum + win.amount, jackpot);
    const balanceAfterBet = this.credits - (free ? 0 : this.totalBet);

    this.credits = balanceAfterBet + totalWin;
    const bonusEarned = wins.length > 0 && this.meter.addStar(this.lineBet);
    const freeSpinsWon = hasPortals(outcome.grid) ? FREE_SPINS : 0;
    if (freeSpinsWon > 0) this.freeRound.award();
    this.doubleStake = free || freeSpinsWon > 0 ? 0 : totalWin - jackpot;
    const freeSummary = free ? this.freeRound.settle(totalWin) : undefined;
    this.save();
    return {
      ...outcome,
      wins,
      totalWin,
      jackpot,
      balanceAfterBet,
      bonusEarned,
      free,
      freeSpinsWon,
      ...(freeSummary && { freeSummary }),
    };
  }

  /** Empieza el doblar o nada con el último premio. Ya está en el saldo y ahí sigue. */
  startDouble(): DoubleGame {
    if (this.doubleStake === 0) throw new Error('No hay ningún premio que doblar');
    this.double = new DoubleGame(this.rng, this.doubleStake);
    this.doubleStake = 0;
    return this.double;
  }

  /** Elige carta: suma otra vez lo que hay en juego o lo resta del saldo. */
  pickCard(card: Card): boolean {
    if (!this.double) throw new Error('No hay ningún premio en juego');
    const { amount } = this.double;
    const won = this.double.pick(card);
    this.credits += won ? amount : -amount;
    this.save();
    return won;
  }

  /** Gasta un bono en la caza de platillos. */
  startBonus(): BonusGame {
    this.bonus = new BonusGame(this.rng, this.takeBonus());
    this.save();
    return this.bonus;
  }

  /** Gasta un bono en la fuga de la nave. */
  startEscape(): EscapeGame {
    this.escape = new EscapeGame(this.rng, this.takeBonus());
    this.save();
    return this.escape;
  }

  /** Abre una escotilla de la fuga. Si con eso termina, paga lo que toque. */
  openDoor(door: number): { martian: number; safe: boolean } {
    if (!this.escape) throw new Error('No hay ninguna fuga en juego');
    const result = this.escape.open(door);
    if (this.escape.isOver) this.credits += this.escape.total;
    this.save();
    return result;
  }

  /** Sale de la nave con el premio del último piso superado. */
  leaveEscape(): void {
    if (!this.escape) throw new Error('No hay ninguna fuga en juego');
    this.escape.leave();
    this.credits += this.escape.total;
    this.save();
  }

  /** Los dos minijuegos gastan los mismos bonos, y solo puede haber uno en marcha. */
  private takeBonus(): number {
    if ((this.bonus && !this.bonus.isOver) || (this.escape && !this.escape.isOver)) {
      throw new Error('Ya hay un bono en juego');
    }
    this.doubleStake = 0;
    return this.meter.take();
  }

  /** Dispara en el bono en juego y paga al momento lo que esconda el platillo. */
  shootBonus(target: number): number {
    if (!this.bonus) throw new Error('No hay ningún bono en juego');
    const prize = this.bonus.shoot(target);
    this.credits += prize;
    this.save();
    return prize;
  }

  /** Vuelve a dar los créditos iniciales, solo cuando ya no se puede jugar. */
  refill(): void {
    if (this.isBroke) this.credits = STARTING_BALANCE;
    this.save();
  }

  private save(): void {
    this.onChange(this.snapshot);
  }
}
