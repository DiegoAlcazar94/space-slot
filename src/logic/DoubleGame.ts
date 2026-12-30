import { MAX_DOUBLES } from '../config/double';
import type { Rng } from './rng';

export type Card = 0 | 1;

/**
 * Doblar o nada con dos cartas. La buena se decide antes de elegir y no se mueve: acertar es
 * exactamente un 50 %, así que a la larga ni da ni quita y el retorno del juego no cambia.
 */
export class DoubleGame {
  private winningCard: Card;
  private rounds = 0;
  private stake: number;

  constructor(
    private readonly rng: Rng,
    stake: number,
  ) {
    this.stake = stake;
    this.winningCard = this.draw();
  }

  /** Lo que hay en juego: el premio, doblado con cada acierto, o 0 si se ha perdido. */
  get amount(): number {
    return this.stake;
  }

  get roundsLeft(): number {
    return MAX_DOUBLES - this.rounds;
  }

  get isOver(): boolean {
    return this.stake === 0 || this.roundsLeft === 0;
  }

  /** Devuelve si la carta elegida era la buena. */
  pick(card: Card): boolean {
    if (this.isOver) throw new Error('Ya no se puede doblar');
    const won = card === this.winningCard;
    this.rounds++;
    this.stake = won ? this.stake * 2 : 0;
    this.winningCard = this.draw();
    return won;
  }

  private draw(): Card {
    return this.rng.nextInt(2) === 0 ? 0 : 1;
  }
}
