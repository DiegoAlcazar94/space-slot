import { describe, expect, it } from 'vitest';
import { createSeededRng } from './rng';
import { parseGame, serializeGame } from './savedGame';
import { SlotGame, type SavedGame } from './SlotGame';

/** Juega hasta tener un bono y ninguna tirada gratis pendiente. */
function gameWithBonus(seed: number): { game: SlotGame; saved: () => SavedGame } {
  let last: SavedGame | undefined;
  const game = new SlotGame(createSeededRng(seed), { onChange: (state) => (last = state) });
  while (game.bonuses === 0 || game.freeSpins > 0) {
    if (game.isBroke) game.refill();
    game.spin();
  }
  return { game, saved: () => last! };
}

const reopen = (saved: SavedGame, seed = 1): SlotGame =>
  new SlotGame(createSeededRng(seed), { saved: parseGame(serializeGame(saved)) });

describe('partida guardada', () => {
  it('sigue igual que si no se hubiera cerrado nunca', () => {
    // La misma semilla y las mismas decisiones, pero una se guarda y se reabre en cada tirada.
    const rng = createSeededRng(77);
    const straight = new SlotGame(createSeededRng(77));
    let reopened = new SlotGame(rng);
    for (let i = 0; i < 3000; i++) {
      for (const game of [straight, reopened]) {
        if (game.isBroke) game.refill();
        while (!game.canSpin) game.changeBet(-1);
      }
      const expected = straight.spin();
      const actual = reopened.spin();
      if (expected.totalWin !== actual.totalWin) throw new Error(`Distinto en la tirada ${i}`);
      expect(actual.freeSummary).toEqual(expected.freeSummary);
      if (i % 7 === 0) for (const game of [straight, reopened]) game.changeBet(i % 2 === 0 ? 1 : -1);
      reopened = new SlotGame(rng, { saved: parseGame(serializeGame(reopened.snapshot)) });
    }
    expect(reopened.snapshot).toEqual(straight.snapshot);
  });

  it('avisa del resultado de cada tirada al decidirlo', () => {
    const { game, saved } = gameWithBonus(5);
    game.spin();
    expect(saved()).toEqual(game.snapshot);
    expect(saved().credits).toBe(game.balance);
  });

  it('en los platillos a medias se cobran los disparos que faltan', () => {
    const { game, saved } = gameWithBonus(5);
    const bonus = game.startBonus();
    game.shootBonus(4);
    const after = reopen(saved());
    expect(after.bonuses).toBe(game.bonuses);
    // Los que faltan se gastan en los primeros libres: jugarlos así da lo mismo.
    game.shootBonus(0);
    game.shootBonus(1);
    expect(bonus.isOver).toBe(true);
    expect(after.balance).toBe(game.balance);
    expect(saved().credits).toBe(game.balance);
  });

  it('en la fuga se sale con lo ganado, o se devuelve el bono si no había empezado', () => {
    const { game, saved } = gameWithBonus(5);
    const { bonuses, balance, nextBonusValue } = game;
    const escape = game.startEscape();
    const untouched = reopen(saved());
    expect(untouched.bonuses).toBe(bonuses);
    expect(untouched.nextBonusValue).toBe(nextBonusValue);
    expect(untouched.balance).toBe(balance);

    // Tanto si pasa de piso como si aparece el marciano, reabrir da lo que marca la fuga.
    game.openDoor(1);
    const after = reopen(saved());
    expect(after.bonuses).toBe(bonuses - 1);
    expect(after.balance).toBe(balance + escape.total);
  });

  it.each([
    null,
    '',
    'roto{',
    'null',
    '{}',
    JSON.stringify({ version: 0 }),
  ])('ignora un guardado inservible: %s', (text) => {
    expect(parseGame(text)).toBeUndefined();
  });

  it('ignora valores imposibles', () => {
    const good = new SlotGame(createSeededRng(1)).snapshot;
    expect(parseGame(serializeGame(good))).toEqual(good);
    const bad: Partial<SavedGame>[] = [
      { credits: -5 },
      { credits: 1.5 },
      { lineBetIndex: 9 },
      { meter: { starBets: [3], pending: [] } },
      { meter: { starBets: [], pending: [1000] } },
      { freeSpins: { left: -1, played: 0, won: 0 } },
    ];
    for (const change of bad) expect(parseGame(serializeGame({ ...good, ...change }))).toBeUndefined();
  });
});
