import { Container, Graphics, type Text } from 'pixi.js';
import type { Art } from '../art/loadArt';
import type { SoundPlayer } from '../audio/SoundPlayer';
import { BONUS_BOARD, BONUS_SHOTS, STARS_PER_BONUS } from '../config/bonus';
import { ESCAPE_CONSOLATION, ESCAPE_PRIZES } from '../config/escape';
import type { BonusGame } from '../logic/BonusGame';
import type { SlotGame } from '../logic/SlotGame';
import { Button } from '../ui/Button';
import { formatCredits } from '../ui/textStyle';
import { centeredText, OverlayPanel, PANEL_CENTER, PANEL_WIDTH } from './OverlayPanel';
import { SaucerTarget } from './SaucerTarget';

const CENTER = PANEL_CENTER;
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
  /** Jugar el bono en la fuga de la nave, que tiene su propia pantalla. */
  onEscape: () => void;
}

/** Sección de bonos: estrellas reunidas, elección de minijuego y la caza de platillos. */
export class BonusScreen extends OverlayPanel {
  private readonly title = centeredText('', 44, 0xffd45e, 62);
  private readonly closeButton: Button;
  private readonly actionButton: Button;

  private readonly lobby = new Container();
  private readonly stars = new Graphics();
  private readonly starsText = centeredText('', 28, 0xffffff, 218);
  private readonly bonusesText = centeredText('', 44, 0xffd45e, 582);
  private readonly chooseText = centeredText('', 26, 0xc3cbff, 632);
  private readonly choices: { button: Button; range: Text; min: number; max: number }[];

  private readonly board = new Container();
  private readonly shotsText = centeredText('', 30, 0xffffff, 140);
  private readonly totalText = centeredText('', 44, 0xffd45e, 696);
  private readonly targets: SaucerTarget[];

  private bonus: BonusGame | null = null;
  private revealIn: number | null = null;

  constructor(
    art: Art,
    private readonly game: SlotGame,
    private readonly sound: SoundPlayer,
    private readonly actions: BonusScreenActions,
  ) {
    super(() => this.close());

    this.closeButton = new Button({
      art,
      label: '×',
      width: 72,
      height: 60,
      fontSize: 46,
      onPress: () => this.close(),
    });
    this.closeButton.position.set(PANEL_WIDTH - 62, 56);
    this.actionButton = new Button({
      art,
      label: '',
      width: 400,
      height: 96,
      fontSize: 38,
      onPress: () => this.act(),
    });
    this.actionButton.position.set(CENTER, 800);

    const rules = centeredText(
      [
        'Cada tirada con premio te da una estrella.',
        `Con ${STARS_PER_BONUS} estrellas consigues un bono.`,
        '',
        `Platillos: disparas a ${BONUS_SHOTS} de ${BONUS_BOARD.length} y sumas lo que escondan.`,
        'Fuga: sube pisos y sal antes de que te pillen.',
        'De media, los dos dan lo mismo.',
        '',
        'El premio depende de la apuesta media',
        'con la que reuniste las estrellas.',
      ].join('\n'),
      25,
      0xe6e9ff,
      394,
    );
    const choice = (label: string, side: -1 | 1, min: number, max: number, onPress: () => void) => {
      const button = new Button({ art, label, width: 320, height: 96, fontSize: 32, onPress });
      button.position.set(CENTER + side * 172, 722);
      const range = centeredText('', 23, 0xc3cbff, 806);
      range.x = button.x;
      return { button, range, min, max };
    };
    this.choices = [
      choice('PLATILLOS', -1, MIN_TIMES, MAX_TIMES, () => this.playSaucers()),
      choice('FUGA', 1, ESCAPE_CONSOLATION, ESCAPE_PRIZES.at(-1)!, () => this.playEscape()),
    ];
    this.lobby.addChild(
      this.stars,
      this.starsText,
      rules,
      this.bonusesText,
      this.chooseText,
      ...this.choices.flatMap(({ button, range }) => [button, range]),
    );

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
      this.title,
      this.lobby,
      this.board,
      this.actionButton,
      this.closeButton,
    );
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

  /** Al terminar los platillos, vuelve a la sección. */
  act(): void {
    if (this.isPlaying || !this.board.visible) return;
    this.showLobby();
    this.sound.play('click');
  }

  /** Teclas numéricas: eligen minijuego y, dentro de los platillos, el objetivo. */
  pressNumber(index: number): void {
    if (this.board.visible) this.shoot(index);
    else if (index === 0) this.playSaucers();
    else if (index === 1) this.playEscape();
  }

  private playSaucers(): void {
    if (this.game.bonuses === 0) return;
    this.startGame();
    this.sound.play('click');
  }

  private playEscape(): void {
    if (this.game.bonuses === 0) return;
    this.visible = false;
    this.actions.onEscape();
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
    this.chooseText.text = bonuses === 0 ? 'Sigue girando para conseguir uno' : 'Elige minijuego';
    for (const { button, range, min, max } of this.choices) {
      button.setEnabled(bonuses > 0);
      range.text =
        nextBonusValue === undefined
          ? ''
          : `De ${formatCredits(Math.round(min * nextBonusValue))} a ${formatCredits(Math.round(max * nextBonusValue))} créditos`;
    }
    this.actionButton.visible = false;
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
