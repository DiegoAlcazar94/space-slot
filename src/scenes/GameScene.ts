import { Container } from 'pixi.js';
import type { Art } from '../art/loadArt';
import type { SoundPlayer } from '../audio/SoundPlayer';
import { AutoSpin } from '../logic/autoSpin';
import type { SlotGame } from '../logic/SlotGame';
import { WinCounter } from '../logic/winCounter';
import { Hud } from '../ui/Hud';
import { formatCredits, formatSpins } from '../ui/textStyle';
import type { ScreenLayout } from './screenLayout';
import { SlotMachine } from './SlotMachine';
import { WinCelebration } from './WinCelebration';

const HUD_Y = 690;

interface Status {
  message: string;
  /** Saldo que se enseña, si no es el definitivo. */
  balance?: number;
  highlight?: boolean;
}

/** Une las reglas del juego con lo que se ve: máquina, saldo y botones. */
export class GameScene extends Container {
  private readonly machine: SlotMachine;
  private readonly hud = new Hud({
    onAction: () => this.act(),
    onAuto: () => this.pressAuto(),
    onChooseAuto: (spins) => this.startAuto(spins),
    onChangeBet: (step) => this.changeBet(step),
  });
  /** Va aparte de la escena porque cubre toda la pantalla, no solo la máquina. */
  readonly celebration: WinCelebration;
  private spinning = false;
  private counter: WinCounter | null = null;
  private bonusEarned = false;
  private readonly auto = new AutoSpin();
  private autoMenuOpen = false;
  private status: Status = { message: '' };

  constructor(
    private readonly game: SlotGame,
    private readonly sound: SoundPlayer,
    art: Art,
  ) {
    super();
    this.machine = new SlotMachine(art);
    this.celebration = new WinCelebration(art, () => this.act());
    this.hud.y = HUD_Y;
    this.addChild(this.machine, this.hud);
    this.refreshHud({ message: '¡Buena suerte!' });
  }

  /** Tras un bono: el saldo ya ha cambiado y hay que enseñarlo. */
  showBonusPaid(): void {
    this.finishCelebration();
    this.refreshHud({ message: 'Premio del bono cobrado' });
  }

  get isSpinning(): boolean {
    return this.spinning;
  }

  /** Quieto: sin giro, tanda automática ni cartel de gran premio. */
  get isIdle(): boolean {
    const showingBanner = this.counter !== null && this.counter.level !== 'normal';
    return !this.spinning && !this.auto.isActive && !showingBanner;
  }

  /**
   * Acción principal, con el botón o la barra espaciadora: tirar, o recargar si no hay saldo.
   * Con el cartel de gran premio abierto, lo adelanta. En automático, detiene la tanda.
   */
  act(): void {
    if (this.auto.isActive) {
      this.stopAuto();
      return;
    }
    if (this.spinning) return;
    this.autoMenuOpen = false;
    if (this.counter && this.counter.level !== 'normal') {
      this.counter.skip();
      return;
    }
    this.finishCelebration();

    if (this.game.isBroke) {
      this.game.refill();
      this.sound.play('click');
      this.refreshHud({ message: 'Créditos recargados' });
      return;
    }
    void this.play();
  }

  /** Juega una tirada, a mano o en automático. */
  private async play(): Promise<void> {
    if (!this.game.canSpin) return;
    this.finishCelebration();

    // Premios y saldo ya están decididos aquí. Lo que sigue solo los enseña a su tiempo.
    const { totalBet } = this.game;
    const round = this.game.spin();
    this.bonusEarned = round.bonusEarned;
    this.spinning = true;
    this.refreshHud({ message: 'Girando…', balance: round.balanceAfterBet });
    void this.sound.startSpin();
    // Cada rueda suena un poco más aguda que la anterior.
    await this.machine.spinTo(round.stops, (reel) => this.sound.play('reelStop', 1 + reel * 0.15));
    this.sound.stopSpin();
    this.spinning = false;

    this.machine.showWins(round.wins);
    if (round.totalWin > 0) {
      this.counter = new WinCounter(round.totalWin, totalBet);
      // Un premio grande merece la atención del jugador: la tanda termina aquí.
      if (this.counter.level !== 'normal') this.auto.stop();
      this.celebration.start(this.counter.level);
      this.sound.startWin(this.counter.level);
      this.showCounter(this.counter);
    } else {
      this.refreshHud({ message: 'Sin premio esta vez' });
    }
  }

  update(deltaMS: number): void {
    this.machine.update(deltaMS);
    if (this.counter) {
      this.counter.advance(deltaMS);
      this.showCounter(this.counter);
      if (this.counter.isCounting) this.sound.coin();
      else this.celebration.stopRain();
      if (this.counter.isDone) this.finishCelebration();
    }
    this.celebration.update(deltaMS);

    if (this.spinning || this.counter || !this.auto.isActive) return;
    if (!this.game.canSpin) this.stopAuto();
    else if (this.auto.isDue(deltaMS)) void this.play();
  }

  layout({ x, y, scale }: ScreenLayout['scene']): void {
    this.scale.set(scale);
    this.position.set(x, y);
  }

  /** El botón AUTO detiene la tanda en marcha; si no hay ninguna, abre o cierra las opciones. */
  private pressAuto(): void {
    if (this.auto.isActive) {
      this.stopAuto();
    } else if (!this.spinning && this.game.canSpin) {
      this.autoMenuOpen = !this.autoMenuOpen;
      this.sound.play('click');
      this.refreshHud(this.status);
    }
  }

  private startAuto(spins: number): void {
    if (this.spinning || !this.game.canSpin) return;
    this.autoMenuOpen = false;
    this.finishCelebration();
    this.auto.start(spins);
  }

  /** No interrumpe la tirada en marcha: ya está jugada y termina con normalidad. */
  private stopAuto(): void {
    this.auto.stop();
    this.refreshHud(this.status);
  }

  private changeBet(step: 1 | -1): void {
    if (this.spinning || this.auto.isActive) return;
    this.autoMenuOpen = false;
    this.finishCelebration();
    this.game.changeBet(step);
    this.sound.play('click');
    this.refreshHud({ message: 'Elige tu apuesta y gira' });
  }

  /** El saldo sube a la vez que el contador, aunque el premio ya esté pagado. */
  private showCounter({ shown, total }: WinCounter): void {
    this.celebration.setAmount(shown);
    this.refreshHud({
      message: `¡Premio! +${formatCredits(shown)}${this.bonusEarned ? ' · ¡Nuevo bono!' : ''}`,
      balance: this.game.balance - total + shown,
      highlight: true,
    });
  }

  private finishCelebration(): void {
    if (this.counter && this.bonusEarned) this.sound.play('bonusEarned');
    this.counter = null;
    this.celebration.stop();
    this.sound.stopWin();
  }

  private refreshHud(status: Status): void {
    this.status = status;
    const { message, balance = this.game.balance, highlight = false } = status;
    const { isBroke, canSpin, totalBet } = this.game;
    const auto = this.auto.isActive;
    const idle = !this.spinning && !auto;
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
      action: {
        label: auto ? 'PARAR' : idle && isBroke ? 'RECARGAR' : 'GIRAR',
        enabled: auto || (idle && (isBroke || canSpin)),
      },
      auto: {
        label: auto ? formatSpins(this.auto.remaining) : this.autoMenuOpen ? '×' : 'AUTO',
        enabled: auto || (idle && canSpin),
      },
      autoMenuOpen: this.autoMenuOpen,
      canLowerBet: idle && this.game.canChangeBet(-1),
      canRaiseBet: idle && this.game.canChangeBet(1),
    });
  }
}
