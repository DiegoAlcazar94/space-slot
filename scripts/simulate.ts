import { createSeededRng } from '../src/logic/rng';
import { analyze } from '../src/math/analysis';
import { GAME_MODEL } from '../src/math/model';
import { simulateSessions, simulateSpins } from '../src/math/simulation';

const spins = Number(process.argv[2] ?? 5_000_000);
const seed = Number(process.argv[3] ?? 2026);
if (!Number.isInteger(spins) || spins < 1 || !Number.isInteger(seed)) {
  console.error('Uso: npm run simulate -- [tiradas] [semilla]');
  process.exit(1);
}

const percent = (value: number, digits = 2): string => `${(value * 100).toFixed(digits)} %`;
const oneIn = (chance: number): string => `1 de cada ${(1 / chance).toFixed(1)}`;

const exact = analyze(GAME_MODEL);
console.log(`CÁLCULO EXACTO (${exact.combinations} combinaciones)`);
console.log(`  RTP                  ${percent(exact.rtp)} (líneas ${percent(exact.linesRtp)} + tiradas gratis ${percent(exact.freeSpinsRtp)} + bonos ${percent(exact.bonusRtp)} + bote ${percent(exact.jackpotRtp)})`);
console.log(`  Tiradas con premio   ${percent(exact.hitRate)} (${oneIn(exact.hitRate)})`);
console.log(`  Tiradas gratis       ${oneIn(exact.freeSpinsChance)}`);
console.log(`  Desviación típica    ${exact.stdDev.toFixed(2)} apuestas`);
console.log(`  Premio máximo        ${exact.maxWin} apuestas (${oneIn(exact.maxWinChance)})`);
console.table(
  exact.symbols.map(({ symbol, lineChance, rtp }) => ({
    símbolo: symbol,
    paga: GAME_MODEL.paytable[symbol],
    'en una línea': oneIn(lineChance),
    'aporta al RTP': percent(rtp),
  })),
);

const rng = createSeededRng(seed);
const start = performance.now();
const result = simulateSpins(GAME_MODEL, rng, spins);
const seconds = (performance.now() - start) / 1000;
console.log(`SIMULACIÓN (${spins} tiradas, semilla ${seed}, ${seconds.toFixed(1)} s)`);
console.log(`  RTP                  ${percent(result.rtp)} ± ${percent(result.margin)}`);
console.log(`  Tiradas con premio   ${percent(result.hitRate)}`);

const session = { sessions: 20_000, spins: 200, bankroll: 100 };
const sessions = simulateSessions(GAME_MODEL, rng, session);
console.log(`PARTIDAS (${session.sessions} de ${session.spins} tiradas, con saldo para ${session.bankroll})`);
console.log(`  Se quedan sin saldo  ${percent(sessions.broke, 1)}`);
console.log(`  Terminan ganando     ${percent(sessions.ahead, 1)}`);
console.log(`  Saldo final mediano  ${sessions.medianBalance.toFixed(1)} apuestas`);
