import { Container, Graphics, Text } from 'pixi.js';
import type { Art } from '../art/loadArt';
import type { SoundPlayer } from '../audio/SoundPlayer';
import { BONUS_BOARD, BONUS_SHOTS, STARS_PER_BONUS } from '../config/bonus';
import type { BonusGame } from '../logic/BonusGame';
import type { SlotGame } from '../logic/SlotGame';
import { Button } from '../ui/Button';
import { boldText, formatCredits } from '../ui/textStyle';
import { SaucerTarget } from './SaucerTarget';

const WIDTH = 720;
const HEIGHT = 880;
const CENTER = WIDTH / 2;
const SCREEN_MARGIN = 0.97;
const COLUMNS = 3;
const TARGET_GAP_X = 212;
const TARGET_GAP_Y = 162;
const TARGETS_TOP = 260;
/** Pausa tras el último disparo, para ver su premio antes de descubrir los demás. */
const REVEAL_DELAY_MS = 900;

const byPrize = [...BONUS_BOARD].sort((a, b) => a - b);
const sum = (values: readonly number[]): number => values.reduce((a, b) => a + b, 0);
/** Lo mínimo y lo máximo que puede dar un bono, en veces la apuesta por línea. */
const MIN_TIMES = sum(byPrize.slice(0, BONUS_SHOTS));
const MAX_TIMES = sum(byPrize.slice(-BONUS_SHOTS));

interface BonusScreenActions {
  /** El saldo ha cambiado: se ha cobrado un disparo. */
  onPaid: () => void;
}

/** Sección de bonos: estrellas reunidas, bonos pendientes y el minijuego de los platillos. */
export class BonusScreen extends Container {
  private readonly veil = new Graphics().rect(0, 0, 1, 1).fill({ color: 0x05030f, alpha: 0.82 });
  private readonly panel = new Container();
  private readonly title = centered('', 44, 0xffd45e, 62);
  private readonly closeButton: Button;
  private readonly actionButton: Button;

  private readonly lobby = new Container();
  private readonly stars = new Graphics();
  private readonly starsText = centered('', 28, 0xffffff, 218);
  private readonly bonusesText = centered('', 44, 0xffd45e, 610);
  private readonly rangeText = centered('', 26, 0xc3cbff, 664);

  private readonly board = new Container();
  private readonly shotsText = centered('', 30, 0xffffff, 140);
  private readonly totalText = centered('', 44, 0xffd45e, 696);
  private readonly targets: SaucerTarget[];

  private bonus: BonusGame | null = null;
  private revealIn: number | null = null;

  constructor(
    art: Art,
    private readonly game: SlotGame,
    private readonly sound: SoundPlayer,
    private readonly actions: BonusScreenActions,
  ) {
    super();
    this.visible = false;
    this.veil.eventMode = 'static';
    this.veil.on('pointertap', () => this.close());
    this.panel.eventMode = 'static';
    const background = new Graphics()
      .roundRect(0, 0, WIDTH, HEIGHT, 30)
      .fill(0x141b42)
      .stroke({ width: 5, color: 0x7f8cff, alignment: 1 });

    this.closeButton = new Button({
      label: '×',
      width: 72,
      height: 60,
      fontSize: 46,
      onPress: () => this.close(),
    });
    this.closeButton.position.set(WIDTH - 62, 56);
    this.actionButton = new Button({
      label: '',
      width: 400,
      height: 96,
      fontSize: 38,
      onPress: () => this.act(),
    });
    this.actionButton.position.set(CENTER, 800);

    const rules = centered(
      [
        'Cada tirada con premio te da una estrella.',
        `Con ${STARS_PER_BONUS} estrellas consigues un bono.`,
        '',
        `En cada bono disparas a ${BONUS_SHOTS} platillos de ${BONUS_BOARD.length}`,
        'y te llevas los créditos que escondan.',
        '',
        'El premio depende de la apuesta media',
        'con la que reuniste las estrellas.',
      ].join('\n'),
      27,
      0xe6e9ff,
      408,
    );
    this.lobby.addChild(this.stars, this.starsText, rules, this.bonusesText, this.rangeText);

    this.targets = BONUS_BOARD.map((_, index) => {
      const target = new SaucerTarget(art, () => this.shoot(index));
      target.position.set(
        CENTER + ((index % COLUMNS) - 1) * TARGET_GAP_X,
        TARGETS_TOP + Math.floor(index / COLUMNS) * TARGET_GAP_Y,
      );
      return target;
    });
    this.board.addChild(this.shotsText, ...this.targets, this.totalText);

    this.panel.addChild(
      background,
      this.title,
      this.lobby,
      this.board,
      this.actionButton,
      this.closeButton,
    );
    this.addChild(this.veil, this.panel);
  }

  open(): void {
    this.showLobby();
    this.visible = true;
  }

  /** Con un bono a medias no se puede cerrar: se perderían los disparos que quedan. */
  close(): void {
    if (this.isPlaying) return;
    this.visible = false;
    this.sound.play('click');
  }

  /** Botón principal: empezar un bono o, al terminarlo, volver a la sección. */
  act(): void {
    if (this.isPlaying) return;
    if (this.board.visible) this.showLobby();
    else if (this.game.bonuses > 0) this.startGame();
    else return;
    this.sound.play('click');
  }

  shoot(target: number): void {
    if (!this.bonus?.canShoot(target)) return;
    const prize = this.game.shootBonus(target);
    this.targets[target]!.hit(prize);
    this.sound.play('shot');
    this.sound.play(prize > 0 ? 'saucerPrize' : 'saucerEmpty');
    this.actions.onPaid();
    this.refreshBoard();
    if (this.bonus.isOver) this.revealIn = REVEAL_DELAY_MS;
  }

  update(deltaMS: number): void {
    if (!this.visible || !this.board.visible) return;
    for (const target of this.targets) target.update(deltaMS);
    if (this.revealIn === null) return;
    this.revealIn -= deltaMS;
    if (this.revealIn <= 0) this.finishGame();
  }

  layout(screenWidth: number, screenHeight: number): void {
    const scale = Math.min(screenWidth / WIDTH, screenHeight / HEIGHT) * SCREEN_MARGIN;
    this.panel.scale.set(scale);
    this.panel.position.set((screenWidth - WIDTH * scale) / 2, (screenHeight - HEIGHT * scale) / 2);
    this.veil.scale.set(screenWidth, screenHeight);
  }

  private get isPlaying(): boolean {
    return this.bonus !== null;
  }

  private showLobby(): void {
    const { stars, bonuses, nextBonusValue } = this.game;
    this.lobby.visible = true;
    this.board.visible = false;
    this.closeButton.visible = true;
    this.title.text = 'BONOS';

    this.stars.clear();
    for (let i = 0; i < STARS_PER_BONUS; i++) {
      this.stars
        .star(CENTER + (i - (STARS_PER_BONUS - 1) / 2) * 60, 154, 5, 25, 11)
        .fill(i < stars ? 0xffd45e : 0x2a3270);
    }
    this.starsText.text = `Llevas ${stars} de ${STARS_PER_BONUS} estrellas`;
    this.bonusesText.text =
      bonuses === 0 ? 'Aún no tienes bonos' : `Tienes ${bonuses} ${bonuses === 1 ? 'bono' : 'bonos'}`;
    this.rangeText.text =
      nextBonusValue === undefined
        ? 'Sigue girando para conseguir uno'
        : `El próximo da entre ${formatCredits(Math.round(MIN_TIMES * nextBonusValue))} y ${formatCredits(Math.round(MAX_TIMES * nextBonusValue))} créditos`;
    this.actionButton.visible = true;
    this.actionButton.setLabel('JUGAR BONO');
    this.actionButton.setEnabled(bonuses > 0);
  }

  private startGame(): void {
    this.bonus = this.game.startBonus();
    for (const target of this.targets) target.reset();
    this.lobby.visible = false;
    this.board.visible = true;
    this.closeButton.visible = false;
    this.actionButton.visible = false;
    this.title.text = 'CAZA DE PLATILLOS';
    this.refreshBoard();
  }

  private refreshBoard(): void {
    if (!this.bonus) return;
    const { shotsLeft, total } = this.bonus;
    this.shotsText.text =
      shotsLeft === 0
        ? 'Sin disparos'
        : shotsLeft === 1
          ? 'Te queda 1 disparo'
          : `Elige un platillo: te quedan ${shotsLeft} disparos`;
    this.totalText.text = `Premio: ${formatCredits(total)}`;
  }

  private finishGame(): void {
    if (!this.bonus) return;
    this.bonus.reveal().forEach((prize, index) => {
      if (this.targets[index]!.eventMode === 'static') this.targets[index]!.uncover(prize);
    });
    this.shotsText.text = 'Esto escondían los demás';
    this.totalText.text = `¡Has ganado ${formatCredits(this.bonus.total)} créditos!`;
    this.bonus = null;
    this.revealIn = null;
    this.sound.play('bonusEnd');
    this.actionButton.visible = true;
    this.actionButton.setEnabled(true);
    this.actionButton.setLabel('CONTINUAR');
  }
}

function centered(text: string, fontSize: number, color: number, y: number): Text {
  const label = new Text({ text, style: { ...boldText(fontSize, color), align: 'center' } });
  label.anchor.set(0.5);
  label.position.set(CENTER, y);
  return label;
}
