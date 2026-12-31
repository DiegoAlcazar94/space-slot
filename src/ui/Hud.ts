import { Container, Graphics, Text } from 'pixi.js';
import type { Art } from '../art/loadArt';
import { AUTO_SPIN_OPTIONS } from '../config/autoSpin';
import { DESIGN_WIDTH } from '../config/layout';
import { Button } from './Button';
import { boldText, formatCredits, formatSpins } from './textStyle';

const MESSAGE_Y = 34;
const CONTROLS_Y = 142;
const MESSAGE_WIDTH = 720;
const DOUBLE_X = 650;
/** Con el botón de doblar a la derecha, el mensaje se queda con el resto del ancho. */
const MESSAGE_WITH_DOUBLE = { x: 290, width: 520 };
const BALANCE_X = 110;
const BALANCE_WIDTH = 200;
const ACTION_X = 309;
const AUTO_X = 457;
const BET_X = 635;
const BET_WIDTH = 230;

export interface HudState {
  message: string;
  /** Destaca el mensaje cuando anuncia un premio. */
  highlight: boolean;
  balance: number;
  totalBet: number;
  action: { label: string; enabled: boolean };
  auto: { label: string; enabled: boolean };
  /** Enseña las opciones de tiradas automáticas en el lugar del mensaje. */
  autoMenuOpen: boolean;
  /** Enseña el botón de doblar el premio. */
  canDouble: boolean;
  canLowerBet: boolean;
  canRaiseBet: boolean;
}

interface HudActions {
  onAction: () => void;
  onAuto: () => void;
  onChooseAuto: (spins: number) => void;
  onChangeBet: (step: 1 | -1) => void;
  onDouble: () => void;
}

/** Zona inferior: mensaje, saldo, botón principal y apuesta. Solo pinta el estado que recibe. */
export class Hud extends Container {
  private readonly message = new Text({ text: '', style: boldText(34, 0xffffff, 1) });
  private readonly balance = new Text({ text: '', style: boldText(38, 0xffd45e) });
  private readonly bet = new Text({ text: '', style: boldText(38, 0xffd45e) });
  private readonly actionButton: Button;
  private readonly autoButton: Button;
  private readonly autoMenu: Container;
  private readonly doubleButton: Button;
  private readonly lowerBetButton: Button;
  private readonly raiseBetButton: Button;

  constructor(
    art: Art,
    { onAction, onAuto, onChooseAuto, onChangeBet, onDouble }: HudActions,
  ) {
    super();

    this.actionButton = new Button({
      art,
      label: '',
      width: 192,
      height: 96,
      fontSize: 38,
      onPress: onAction,
    });
    this.actionButton.position.set(ACTION_X, CONTROLS_Y);

    this.autoButton = new Button({
      art,
      label: '',
      width: 98,
      height: 80,
      fontSize: 28,
      onPress: onAuto,
    });
    this.autoButton.position.set(AUTO_X, CONTROLS_Y);

    const betButton = (label: string, step: 1 | -1): Button => {
      const button = new Button({
        art,
        label,
        width: 74,
        height: 60,
        fontSize: 40,
        onPress: () => onChangeBet(step),
      });
      button.position.set(BET_X + step * 82, CONTROLS_Y);
      return button;
    };
    this.lowerBetButton = betButton('−', -1);
    this.raiseBetButton = betButton('+', 1);

    this.doubleButton = new Button({
      art,
      label: 'DOBLAR',
      width: 176,
      height: 62,
      fontSize: 27,
      onPress: onDouble,
      secondary: true,
    });
    this.doubleButton.position.set(DOUBLE_X, MESSAGE_Y);

    this.autoMenu = createAutoMenu(art, onChooseAuto);
    this.autoMenu.position.set(DESIGN_WIDTH / 2, MESSAGE_Y);

    this.message.anchor.set(0.5);
    this.message.position.set(DESIGN_WIDTH / 2, MESSAGE_Y);

    this.addChild(
      this.message,
      this.doubleButton,
      this.autoMenu,
      ...this.createPanel(BALANCE_X, BALANCE_WIDTH, 'SALDO', this.balance),
      ...this.createPanel(BET_X, BET_WIDTH, 'APUESTA', this.bet),
      this.actionButton,
      this.autoButton,
      this.lowerBetButton,
      this.raiseBetButton,
    );
  }

  show(state: HudState): void {
    this.message.visible = !state.autoMenuOpen;
    this.autoMenu.visible = state.autoMenuOpen;
    const canDouble = state.canDouble && !state.autoMenuOpen;
    this.doubleButton.visible = canDouble;
    this.message.text = state.message;
    this.message.x = canDouble ? MESSAGE_WITH_DOUBLE.x : DESIGN_WIDTH / 2;
    this.message.scale.set(1);
    const maxWidth = canDouble ? MESSAGE_WITH_DOUBLE.width : MESSAGE_WIDTH;
    this.message.scale.set(Math.min(1, maxWidth / this.message.width));
    this.message.style.fill = state.highlight ? 0xffd45e : 0xc3cbff;
    this.balance.text = formatCredits(state.balance);
    // Un saldo muy grande se encoge para no salirse de su panel.
    this.balance.scale.set(1);
    this.balance.scale.set(Math.min(1, (BALANCE_WIDTH - 24) / this.balance.width));
    this.bet.text = formatCredits(state.totalBet);
    this.actionButton.setLabel(state.action.label);
    this.actionButton.setEnabled(state.action.enabled);
    this.autoButton.setLabel(state.auto.label);
    this.autoButton.setEnabled(state.auto.enabled);
    this.lowerBetButton.setEnabled(state.canLowerBet);
    this.raiseBetButton.setEnabled(state.canRaiseBet);
  }

  private createPanel(x: number, width: number, title: string, value: Text): Container[] {
    const box = new Graphics()
      .roundRect(x - width / 2, CONTROLS_Y - 50, width, 100, 20)
      .fill({ color: 0x141b42, alpha: 0.9 })
      .stroke({ width: 3, color: 0x5561b8 });
    const heading = new Text({ text: title, style: boldText(18, 0xc3cbff, 1) });
    heading.anchor.set(0.5);
    heading.position.set(x, CONTROLS_Y - 26);
    value.anchor.set(0.5);
    value.position.set(x, CONTROLS_Y + 12);
    return [box, heading, value];
  }
}

/** Fila de botones para elegir cuántas tiradas automáticas hacer. */
function createAutoMenu(art: Art, onChoose: (spins: number) => void): Container {
  const menu = new Container();
  const heading = new Text({ text: 'TIRADAS', style: boldText(24, 0xc3cbff, 1) });
  heading.anchor.set(0.5);
  heading.x = -250;
  menu.addChild(heading);
  AUTO_SPIN_OPTIONS.forEach((spins, index) => {
    const button = new Button({
      art,
      label: formatSpins(spins),
      width: 88,
      height: 72,
      // El signo de infinito es más bajo que las cifras.
      fontSize: Number.isFinite(spins) ? 32 : 52,
      onPress: () => onChoose(spins),
    });
    button.x = -115 + index * 126;
    menu.addChild(button);
  });
  return menu;
}
