import { VISIBLE_ROWS } from '../config/layout';
import { BonusGame } from '../logic/BonusGame';
import { hasPortals } from '../logic/freeSpins';
import { Jackpot } from '../logic/Jackpot';
import type { Rng } from '../logic/rng';
import { drawOutcome } from '../logic/spinOutcome';
import { findWins } from '../logic/wins';
import type { MathModel } from './model';

interface SpinResult {
  /** Premio de las líneas, en apuestas totales y sin multiplicar. */
  win: number;
  portals: boolean;
}

/** Juega una tirada con la misma lógica que el juego. */
export function playOnce(model: MathModel, rng: Rng): SpinResult {
  const { grid } = drawOutcome(rng, model.strips, VISIBLE_ROWS);
  let win = 0;
  for (const { amount } of findWins(grid, model.paylines, model.paytable, 1)) win += amount;
  return { win: win / model.paylines.length, portals: hasPortals(grid) };
}

export interface PlayerSpin {
  /** Todo lo ganado, en apuestas totales: líneas, tiradas gratis, bonos y bote. */
  win: number;
  /** La tirada pagada tenía premio de línea. */
  hit: boolean;
}

/**
 * Un jugador que juega las tiradas gratis y gasta cada bono en cuanto los consigue. Cada
 * llamada es una tirada pagada, con todo lo que venga detrás.
 */
export function createPlayer(model: MathModel, rng: Rng): () => PlayerSpin {
  let stars = 0;
  const jackpot = new Jackpot();
  const totalBet = model.paylines.length;

  const collectStar = (): number => {
    if (!model.bonus || ++stars < model.bonus.starsPerBonus) return 0;
    stars = 0;
    const game = new BonusGame(rng, 1);
    // Da igual a qué platillos dispare: los premios están barajados.
    for (let target = 0; !game.isOver; target++) game.shoot(target);
    return game.total / totalBet;
  };

  return () => {
    const paid = playOnce(model, rng);
    let win = paid.win + (paid.win > 0 ? collectStar() : 0);
    if (model.freeSpins) {
      const { count, multiplier } = model.freeSpins;
      let left = paid.portals ? count : 0;
      while (left > 0) {
        left--;
        const free = playOnce(model, rng);
        win += free.win * multiplier + (free.win > 0 ? collectStar() : 0);
        if (free.portals) left += count;
      }
    }
    if (model.jackpot) win += jackpot.play(rng, totalBet) / totalBet;
    return { win, hit: paid.win > 0 };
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
    const { win, hit } = play();
    sum += win;
    sumOfSquares += win ** 2;
    if (hit) hits++;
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
      balance += play().win - 1;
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
