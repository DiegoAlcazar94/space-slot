import { VISIBLE_ROWS } from '../config/layout';
import { BonusGame } from '../logic/BonusGame';
import type { Rng } from '../logic/rng';
import { drawOutcome } from '../logic/spinOutcome';
import { findWins } from '../logic/wins';
import type { MathModel } from './model';

/** Juega una tirada con la misma lógica que el juego. Devuelve el premio en apuestas totales. */
export function playOnce(model: MathModel, rng: Rng): number {
  const { grid } = drawOutcome(rng, model.strips, VISIBLE_ROWS);
  let win = 0;
  for (const { amount } of findWins(grid, model.paylines, model.paytable, 1)) win += amount;
  return win / model.paylines.length;
}

/** Un jugador que tira y gasta cada bono en cuanto lo consigue. Cada llamada es una tirada. */
export function createPlayer(model: MathModel, rng: Rng): () => number {
  let stars = 0;
  return () => {
    let win = playOnce(model, rng);
    if (win > 0 && model.bonus && ++stars === model.bonus.starsPerBonus) {
      stars = 0;
      const game = new BonusGame(rng, 1);
      // Da igual a qué platillos dispare: los premios están barajados.
      for (let target = 0; !game.isOver; target++) game.shoot(target);
      win += game.total / model.paylines.length;
    }
    return win;
  };
}

export interface SpinSimulation {
  spins: number;
  rtp: number;
  hitRate: number;
  /** Margen de error del RTP: el valor real cae dentro 95 de cada 100 veces. */
  margin: number;
}

export function simulateSpins(model: MathModel, rng: Rng, spins: number): SpinSimulation {
  let sum = 0;
  let sumOfSquares = 0;
  let hits = 0;
  const play = createPlayer(model, rng);
  for (let i = 0; i < spins; i++) {
    const win = play();
    if (win === 0) continue;
    sum += win;
    sumOfSquares += win ** 2;
    hits++;
  }
  const rtp = sum / spins;
  const stdDev = Math.sqrt(sumOfSquares / spins - rtp ** 2);
  return { spins, rtp, hitRate: hits / spins, margin: (1.96 * stdDev) / Math.sqrt(spins) };
}

export interface SessionSimulation {
  /** Parte de las partidas que se quedan sin saldo antes de terminar. */
  broke: number;
  /** Parte de las partidas que terminan con más saldo del inicial. */
  ahead: number;
  /** Saldo final de la partida que queda justo en medio, en apuestas. */
  medianBalance: number;
}

/** Juega muchas partidas de `spins` tiradas, empezando con `bankroll` apuestas de saldo. */
export function simulateSessions(
  model: MathModel,
  rng: Rng,
  { sessions, spins, bankroll }: { sessions: number; spins: number; bankroll: number },
): SessionSimulation {
  const balances: number[] = [];
  let broke = 0;
  for (let session = 0; session < sessions; session++) {
    let balance = bankroll;
    let played = 0;
    const play = createPlayer(model, rng);
    while (played < spins && balance >= 1) {
      balance += play() - 1;
      played++;
    }
    if (played < spins) broke++;
    balances.push(balance);
  }
  balances.sort((a, b) => a - b);
  return {
    broke: broke / sessions,
    ahead: balances.filter((balance) => balance > bankroll).length / sessions,
    medianBalance: balances[Math.floor(sessions / 2)]!,
  };
}
