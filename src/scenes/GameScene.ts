import { Container } from 'pixi.js';
import type { Art } from '../art/loadArt';
import { DESIGN_HEIGHT, DESIGN_WIDTH } from '../config/layout';
import type { SlotGame } from '../logic/SlotGame';
import { Hud } from '../ui/Hud';
import { formatCredits } from '../ui/textStyle';
import { SlotMachine } from './SlotMachine';

const HUD_Y = 690;

/** Une las reglas del juego con lo que se ve: máquina, saldo y botones. */
export class GameScene extends Container {
  private readonly machine: SlotMachine;
  private readonly hud = new Hud({
    onAction: () => void this.act(),
    onChangeBet: (step) => this.changeBet(step),
  });
  private spinning = false;

  constructor(
    private readonly game: SlotGame,
    art: Art,
  ) {
    super();
    this.machine = new SlotMachine(art);
    this.hud.y = HUD_Y;
    this.addChild(this.machine, this.hud);
    this.refreshHud('¡Buena suerte!');
  }

  /** Acción principal, con el botón o la barra espaciadora: tirar, o recargar si no hay saldo. */
  async act(): Promise<void> {
    if (this.spinning) return;

    if (this.game.isBroke) {
      this.game.refill();
      this.refreshHud('Créditos recargados');
      return;
    }
    if (!this.game.canSpin) return;

    // Premios y saldo ya están decididos aquí. Lo que sigue solo los enseña a su tiempo.
    const round = this.game.spin();
    this.spinning = true;
    this.refreshHud('Girando…', { balance: round.balanceAfterBet });
    await this.machine.spinTo(round.stops);
    this.spinning = false;

    this.machine.showWins(round.wins);
    if (round.totalWin > 0) {
      this.refreshHud(`¡Premio! +${formatCredits(round.totalWin)}`, { highlight: true });
    } else {
      this.refreshHud('Sin premio esta vez');
    }
  }

  update(deltaMS: number): void {
    this.machine.update(deltaMS);
  }

  /** Escala el juego para que quepa entero, manteniendo la proporción, y lo centra. */
  layout(screenWidth: number, screenHeight: number): void {
    const scale = Math.min(screenWidth / DESIGN_WIDTH, screenHeight / DESIGN_HEIGHT);
    this.scale.set(scale);
    this.position.set(
      (screenWidth - DESIGN_WIDTH * scale) / 2,
      (screenHeight - DESIGN_HEIGHT * scale) / 2,
    );
  }

  private changeBet(step: 1 | -1): void {
    if (this.spinning) return;
    this.game.changeBet(step);
    this.refreshHud('Elige tu apuesta y gira');
  }

  private refreshHud(message: string, { balance = this.game.balance, highlight = false } = {}): void {
    const { isBroke, canSpin, totalBet } = this.game;
    const idle = !this.spinning;
    const needsLowerBet = idle && !isBroke && !canSpin;

    // Un premio se anuncia siempre, aunque con lo que queda no llegue para repetir la apuesta.
    let text = message;
    if (!highlight && idle && isBroke) text = 'Te has quedado sin créditos';
    else if (!highlight && needsLowerBet) text = 'Saldo insuficiente: baja la apuesta';

    this.hud.show({
      message: text,
      highlight,
      balance,
      totalBet,
      action: { label: idle && isBroke ? 'RECARGAR' : 'GIRAR', enabled: idle && (isBroke || canSpin) },
      canLowerBet: idle && this.game.canChangeBet(-1),
      canRaiseBet: idle && this.game.canChangeBet(1),
    });
  }
}
