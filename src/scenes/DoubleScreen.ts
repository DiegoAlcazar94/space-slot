import { Container, Graphics, Rectangle, Text } from 'pixi.js';
import type { Art } from '../art/loadArt';
import type { SoundPlayer } from '../audio/SoundPlayer';
import { DOUBLE_REVEAL_MS } from '../config/double';
import type { Card, DoubleGame } from '../logic/DoubleGame';
import type { SlotGame } from '../logic/SlotGame';
import { SymbolView } from '../reels/SymbolView';
import { Button } from '../ui/Button';
import { boldText, formatCredits } from '../ui/textStyle';
import { centeredText, OverlayPanel, PANEL_CENTER } from './OverlayPanel';

const CARD_WIDTH = 230;
const CARD_HEIGHT = 310;
const CARD_X = 140;
const CARD_Y = 440;
const CARDS: readonly Card[] = [0, 1];

interface DoubleScreenActions {
  /** El saldo ha cambiado. */
  onChange: () => void;
  /** Se cierra la ventana. `amount` es con lo que se queda el jugador; `stake`, lo que tenía. */
  onClose: (amount: number, stake: number) => void;
}

/** Doblar o nada: dos cartas boca abajo y, mientras no se elija, siempre se puede cobrar. */
export class DoubleScreen extends OverlayPanel {
  private readonly amountText = centeredText('', 50, 0xffd45e, 150);
  private readonly hint = centeredText('', 27, 0xe6e9ff, 225);
  private readonly odds = centeredText('', 23, 0xc3cbff, 672);
  private readonly cards: CardView[];
  private readonly actionButton: Button;
  private round: DoubleGame | null = null;
  private stake = 0;
  private revealLeft = 0;

  constructor(
    art: Art,
    private readonly game: SlotGame,
    private readonly sound: SoundPlayer,
    private readonly actions: DoubleScreenActions,
  ) {
    // El velo no la cierra: un toque sin querer no debe decidir nada.
    super(() => {});
    this.cards = CARDS.map((card) => {
      const view = new CardView(art, () => this.pick(card));
      view.position.set(PANEL_CENTER + (card === 0 ? -CARD_X : CARD_X), CARD_Y);
      return view;
    });
    this.actionButton = new Button({
      label: '',
      width: 400,
      height: 96,
      fontSize: 38,
      onPress: () => this.act(),
    });
    this.actionButton.position.set(PANEL_CENTER, 776);
    this.panel.addChild(
      centeredText('DOBLAR O NADA', 44, 0xffd45e, 62),
      this.amountText,
      this.hint,
      ...this.cards,
      this.odds,
      this.actionButton,
    );
  }

  open(): void {
    this.stake = this.game.doubleOffer;
    this.round = this.game.startDouble();
    this.visible = true;
    this.deal();
  }

  /** Botón principal: cobrar lo que hay o, si se ha perdido, volver al juego. */
  act(): void {
    if (!this.round || this.revealLeft > 0) return;
    this.visible = false;
    this.actions.onClose(this.round.amount, this.stake);
    this.round = null;
  }

  pick(card: Card): void {
    if (!this.round || this.round.isOver || this.revealLeft > 0) return;
    const won = this.game.pickCard(card);
    const winningCard = won ? card : 1 - card;
    this.cards.forEach((view, index) => view.reveal(index === winningCard, index === card));
    this.sound.play(won ? 'saucerPrize' : 'saucerEmpty');
    this.amountText.text = won ? `¡${formatCredits(this.round.amount)}!` : 'Has perdido el premio';
    this.hint.text = won ? '¡Has acertado!' : 'La buena era la otra';
    this.odds.text = '';
    this.revealLeft = DOUBLE_REVEAL_MS;
    this.actionButton.setLabel(won ? 'COBRAR' : 'CONTINUAR');
    this.actionButton.setEnabled(false);
    this.actions.onChange();
  }

  update(deltaMS: number): void {
    if (this.revealLeft <= 0 || !this.round) return;
    this.revealLeft -= deltaMS;
    if (this.revealLeft > 0) return;
    if (!this.round.isOver) {
      this.deal();
      return;
    }
    this.actionButton.setEnabled(true);
    if (this.round.amount > 0) this.hint.text = 'Has llegado al máximo';
  }

  /** Pone las dos cartas boca abajo para otra ronda. */
  private deal(): void {
    if (!this.round) return;
    const { amount, roundsLeft } = this.round;
    for (const card of this.cards) card.hide();
    this.amountText.text = `En juego: ${formatCredits(amount)}`;
    this.hint.text = `Si aciertas la carta del platillo, tienes ${formatCredits(amount * 2)}.\nSi fallas, lo pierdes.`;
    this.odds.text = `Una de cada dos · ${roundsLeft === 1 ? 'Última vez' : `Puedes doblar ${roundsLeft} veces`}`;
    this.actionButton.setLabel(`COBRAR ${formatCredits(amount)}`);
    this.actionButton.setEnabled(true);
  }
}

/** Una carta: boca abajo, o enseñando el platillo o una equis. */
class CardView extends Container {
  private readonly back = new Container();
  private readonly front = new Container();
  private readonly border = new Graphics();
  private readonly saucer: SymbolView;
  private readonly miss = new Text({ text: '×', style: boldText(150, 0xff5d73) });

  constructor(art: Art, onPress: () => void) {
    super();
    const face = (color: number): Graphics =>
      new Graphics().roundRect(-CARD_WIDTH / 2, -CARD_HEIGHT / 2, CARD_WIDTH, CARD_HEIGHT, 24).fill(color);
    const question = new Text({ text: '?', style: boldText(130, 0xffd08a) });
    question.anchor.set(0.5);
    const pattern = new Graphics()
      .roundRect(-CARD_WIDTH / 2 + 16, -CARD_HEIGHT / 2 + 16, CARD_WIDTH - 32, CARD_HEIGHT - 32, 14)
      .stroke({ width: 4, color: 0xd9961c });
    this.back.addChild(face(0x8f1220), pattern, question);

    this.saucer = new SymbolView(art);
    this.saucer.show('saucer');
    this.saucer.scale.set(1.15);
    this.miss.anchor.set(0.5);
    this.front.addChild(face(0x0b0f2a), this.border, this.saucer, this.miss);
    this.addChild(this.back, this.front);

    this.hitArea = new Rectangle(-CARD_WIDTH / 2, -CARD_HEIGHT / 2, CARD_WIDTH, CARD_HEIGHT);
    this.cursor = 'pointer';
    this.on('pointertap', onPress);
  }

  hide(): void {
    this.back.visible = true;
    this.front.visible = false;
    this.alpha = 1;
    this.eventMode = 'static';
  }

  reveal(isWinner: boolean, isChosen: boolean): void {
    this.back.visible = false;
    this.front.visible = true;
    this.saucer.visible = isWinner;
    this.miss.visible = !isWinner;
    this.border
      .clear()
      .roundRect(-CARD_WIDTH / 2, -CARD_HEIGHT / 2, CARD_WIDTH, CARD_HEIGHT, 24)
      .stroke({ width: 6, color: isWinner ? 0x7dff8a : 0xff5d73, alignment: 1 });
    this.alpha = isChosen ? 1 : 0.55;
    this.eventMode = 'none';
  }
}
