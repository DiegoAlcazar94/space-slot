import { Container } from 'pixi.js';
import type { Art } from '../art/loadArt';
import type { SlotGame } from '../logic/SlotGame';
import { WinCounter } from '../logic/winCounter';
import { Hud } from '../ui/Hud';
import { formatCredits } from '../ui/textStyle';
import type { ScreenLayout } from './screenLayout';
import { SlotMachine } from './SlotMachine';
import { WinCelebration } from './WinCelebration';

const HUD_Y = 690;

/** Une las reglas del juego con lo que se ve: máquina, saldo y botones. */
export class GameScene extends Container {
  private readonly machine: SlotMachine;
  private readonly hud = new Hud({
    onAction: () => void this.act(),
    onChangeBet: (step) => this.changeBet(step),
  });
  /** Va aparte de la escena porque cubre toda la pantalla, no solo la máquina. */
  readonly celebration: WinCelebration;
  private spinning = false;
  private counter: WinCounter | null = null;

  constructor(
    private readonly game: SlotGame,
    art: Art,
  ) {
    super();
    this.machine = new SlotMachine(art);
    this.celebration = new WinCelebration(art, () => void this.act());
    this.hud.y = HUD_Y;
    this.addChild(this.machine, this.hud);
    this.refreshHud('¡Buena suerte!');
  }

  /**
   * Acción principal, con el botón o la barra espaciadora: tirar, o recargar si no hay saldo.
   * Con el cartel de gran premio abierto, lo adelanta en vez de tirar.
   */
  async act(): Promise<void> {
    if (this.spinning) return;
    if (this.counter && this.counter.level !== 'normal') {
      this.counter.skip();
      return;
    }
    this.finishCelebration();

    if (this.game.isBroke) {
      this.game.refill();
      this.refreshHud('Créditos recargados');
      return;
    }
    if (!this.game.canSpin) return;

    // Premios y saldo ya están decididos aquí. Lo que sigue solo los enseña a su tiempo.
    const { totalBet } = this.game;
    const round = this.game.spin();
    this.spinning = true;
    this.refreshHud('Girando…', { balance: round.balanceAfterBet });
    await this.machine.spinTo(round.stops);
    this.spinning = false;

    this.machine.showWins(round.wins);
    if (round.totalWin > 0) {
      this.counter = new WinCounter(round.totalWin, totalBet);
      this.celebration.start(this.counter.level);
      this.showCounter(this.counter);
    } else {
      this.refreshHud('Sin premio esta vez');
    }
  }

  update(deltaMS: number): void {
    this.machine.update(deltaMS);
    if (this.counter) {
      this.counter.advance(deltaMS);
      this.showCounter(this.counter);
      if (!this.counter.isCounting) this.celebration.stopRain();
      if (this.counter.isDone) this.finishCelebration();
    }
    this.celebration.update(deltaMS);
  }

  layout({ x, y, scale }: ScreenLayout['scene']): void {
    this.scale.set(scale);
    this.position.set(x, y);
  }

  private changeBet(step: 1 | -1): void {
    if (this.spinning) return;
    this.finishCelebration();
    this.game.changeBet(step);
    this.refreshHud('Elige tu apuesta y gira');
  }

  /** El saldo sube a la vez que el contador, aunque el premio ya esté pagado. */
  private showCounter({ shown, total }: WinCounter): void {
    this.celebration.setAmount(shown);
    this.refreshHud(`¡Premio! +${formatCredits(shown)}`, {
      balance: this.game.balance - total + shown,
      highlight: true,
    });
  }

  private finishCelebration(): void {
    this.counter = null;
    this.celebration.stop();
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
