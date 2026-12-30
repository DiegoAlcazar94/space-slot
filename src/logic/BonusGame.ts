import { BONUS_BOARD, BONUS_SHOTS } from '../config/bonus';
import type { Rng } from './rng';

/**
 * Una partida del minijuego. Los premios quedan escondidos antes del primer disparo y ya no
 * se mueven: lo que el jugador elige decide de verdad lo que se lleva.
 */
export class BonusGame {
  private readonly prizes: readonly number[];
  private readonly shot = new Set<number>();
  private won = 0;

  /** `lineBet` es la apuesta por línea con la que se ganó el bono. */
  constructor(rng: Rng, lineBet: number) {
    this.prizes = shuffle(BONUS_BOARD, rng).map((times) => Math.round(times * lineBet));
  }

  get shotsLeft(): number {
    return BONUS_SHOTS - this.shot.size;
  }

  get isOver(): boolean {
    return this.shotsLeft === 0;
  }

  get total(): number {
    return this.won;
  }

  /** Lo que darían los disparos que quedan si se gastaran en los primeros platillos libres. */
  get unclaimed(): number {
    return this.prizes
      .filter((_, target) => !this.shot.has(target))
      .slice(0, this.shotsLeft)
      .reduce((sum, prize) => sum + prize, 0);
  }

  canShoot(target: number): boolean {
    return !this.isOver && target in this.prizes && !this.shot.has(target);
  }

  /** Dispara a un platillo y devuelve los créditos que escondía. */
  shoot(target: number): number {
    if (!this.canShoot(target)) throw new Error(`No se puede disparar al platillo ${target}`);
    this.shot.add(target);
    const prize = this.prizes[target]!;
    this.won += prize;
    return prize;
  }

  /** Lo que había en cada platillo. Solo se puede mirar al terminar. */
  reveal(): readonly number[] {
    if (!this.isOver) throw new Error('La partida no ha terminado');
    return this.prizes;
  }
}

/** Baraja de Fisher-Yates: todos los órdenes tienen la misma probabilidad. */
function shuffle(values: readonly number[], rng: Rng): number[] {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i--) {
    const j = rng.nextInt(i + 1);
    [result[i], result[j]] = [result[j]!, result[i]!];
  }
  return result;
}
