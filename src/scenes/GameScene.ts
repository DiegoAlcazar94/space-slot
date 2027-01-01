import { Container } from 'pixi.js';
import type { Art } from '../art/loadArt';
import type { SoundPlayer } from '../audio/SoundPlayer';
import type { SoundName } from '../audio/sounds';
import { ANNOUNCEMENT_MS } from '../config/celebration';
import { FREE_SPIN_MULTIPLIER, FREE_SPIN_PAUSE_MS } from '../config/freeSpins';
import { JACKPOT_BANNER_MS } from '../config/jackpot';
import { AutoSpin } from '../logic/autoSpin';
import type { Round, SlotGame } from '../logic/SlotGame';
import { hasTension } from '../logic/tension';
import { WinCounter } from '../logic/winCounter';
import { DESIGN_WIDTH, REEL_COUNT } from '../config/layout';
import { Hud } from '../ui/Hud';
import { JackpotDisplay } from '../ui/JackpotDisplay';
import { formatCredits, formatSpins } from '../ui/textStyle';
import type { ScreenLayout } from './screenLayout';
import { SlotMachine } from './SlotMachine';
import { WinCelebration } from './WinCelebration';

const HUD_Y = 778;
/** Sobre el borde superior del marco. */
const JACKPOT_Y = 121;

interface Status {
  message: string;
  /** Saldo que se enseña, si no es el definitivo. */
  balance?: number;
  highlight?: boolean;
}

/** Cartel que se enseña cuando termina el contador del premio. */
interface Announcement {
  title: string;
  amount: number;
  message: string;
  sound: SoundName | 'jackpot';
}

/** Une las reglas del juego con lo que se ve: máquina, saldo y botones. */
export class GameScene extends Container {
  private readonly machine: SlotMachine;
  private readonly hud: Hud;
  /** Va aparte de la escena porque cubre toda la pantalla, no solo la máquina. */
  readonly celebration: WinCelebration;
  private spinning = false;
  private counter: WinCounter | null = null;
  private bonusEarned = false;
  private readonly announcements: Announcement[] = [];
  /** Tiempo que le queda al cartel abierto. */
  private announcementLeft: number | null = null;
  /** Tiradas gratis que se enseñan: no se adelanta el premio mientras giran las ruedas. */
  private freeShown = 0;
  private freePause = 0;
  private playingFree = false;
  /** Bote ganado que aún no se ha anunciado: no se suma todavía al saldo que se enseña. */
  private hiddenJackpot = 0;
  private readonly jackpotDisplay: JackpotDisplay;
  private readonly auto = new AutoSpin();
  private autoMenuOpen = false;
  private status: Status = { message: '' };

  constructor(
    private readonly game: SlotGame,
    private readonly sound: SoundPlayer,
    art: Art,
    private readonly onDouble: () => void,
  ) {
    super();
    this.machine = new SlotMachine(art);
    this.celebration = new WinCelebration(art, () => this.act());
    this.hud = new Hud(art, {
      onAction: () => this.act(),
      onAuto: () => this.pressAuto(),
      onChooseAuto: (spins) => this.startAuto(spins),
      onChangeBet: (step) => this.changeBet(step),
      onDouble: () => this.onDouble(),
    });
    this.hud.y = HUD_Y;
    this.jackpotDisplay = new JackpotDisplay(art.textures.frame !== undefined);
    this.jackpotDisplay.position.set(DESIGN_WIDTH / 2, JACKPOT_Y);
    this.jackpotDisplay.show(game.jackpot);
    this.addChild(this.machine, this.jackpotDisplay, this.hud);
    this.refreshHud({ message: '¡Buena suerte!' });
  }

  /** Partida recuperada: enseña lo que quedaba pendiente. */
  welcomeBack(): void {
    this.freeShown = this.game.freeSpins;
    this.freePause = FREE_SPIN_PAUSE_MS;
    this.refreshHud({
      message: this.freeShown > 0 ? 'Sigues con tus tiradas gratis' : 'Seguimos donde lo dejaste',
    });
  }

  /** Tras un bono: el saldo ya ha cambiado y hay que enseñarlo. */
  showBonusPaid(): void {
    this.finishCelebration();
    this.refreshHud({ message: 'Premio del bono cobrado' });
  }

  /** Hay un premio recién cobrado que se puede doblar. */
  get canDouble(): boolean {
    return this.isIdle && this.counter === null && this.game.doubleOffer > 0;
  }

  /** Durante el doblar o nada, el saldo cambia con cada carta. */
  refreshBalance(): void {
    this.refreshHud({ message: '' });
  }

  showDoubleResult(amount: number, stake: number): void {
    if (amount === 0) this.refreshHud({ message: `Has perdido los ${formatCredits(stake)} del premio` });
    else this.refreshHud({ message: `Premio cobrado: +${formatCredits(amount)}`, highlight: true });
  }

  get isSpinning(): boolean {
    return this.spinning;
  }

  /** Quieto: sin giro, tiradas pendientes ni carteles. */
  get isIdle(): boolean {
    const showingBanner = this.counter !== null && this.counter.level !== 'normal';
    return !this.spinning && !this.auto.isActive && !showingBanner && !this.hasPending;
  }

  /** Faltan carteles o tiradas gratis por enseñar. */
  private get hasPending(): boolean {
    return (
      this.announcementLeft !== null || this.announcements.length > 0 || this.game.freeSpins > 0
    );
  }

  /**
   * Acción principal, con el botón o la barra espaciadora: tirar, o recargar si no hay saldo.
   * Con el cartel de un premio abierto, lo adelanta. En automático, detiene la tanda.
   */
  act(): void {
    if (this.counter && this.counter.level !== 'normal') {
      this.counter.skip();
      return;
    }
    if (this.auto.isActive) {
      this.stopAuto();
      return;
    }
    if (this.spinning) return;
    this.autoMenuOpen = false;
    if (this.announcementLeft !== null) {
      this.closeAnnouncement();
      return;
    }
    this.finishCelebration();
    // Los carteles pendientes salen antes de la siguiente tirada.
    if (this.announcements.length > 0) return;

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
    this.hiddenJackpot = round.jackpot;
    // Si ha tocado, el rótulo no baja hasta que se anuncie.
    if (round.jackpot === 0) this.jackpotDisplay.show(this.game.jackpot);
    this.playingFree = round.free;
    if (round.free) this.freeShown--;
    this.refreshHud({
      message: round.free ? `Tirada gratis: premios ×${FREE_SPIN_MULTIPLIER}` : 'Girando…',
      balance: round.balanceAfterBet,
    });
    void this.sound.startSpin();
    // Cada rueda suena un poco más aguda que la anterior.
    const tension = hasTension(round.grid);
    await this.machine.spinTo(round.stops, {
      tension,
      onReelStop: (reel) => {
        this.sound.play('reelStop', 1 + reel * 0.15);
        if (!tension || reel !== REEL_COUNT - 2) return;
        this.sound.play('tension');
        this.refreshHud({ ...this.status, message: '¡Falta uno!', highlight: true });
      },
    });
    this.sound.stopSpin();
    this.spinning = false;
    this.freeShown = this.game.freeSpins;
    this.freePause = FREE_SPIN_PAUSE_MS;
    this.announce(round);

    this.machine.showWins(round.wins, round.freeSpinsWon > 0 ? portalRows(round) : []);
    const linesWin = round.totalWin - round.jackpot;
    if (round.jackpot > 0) this.auto.stop();
    if (linesWin > 0) {
      this.counter = new WinCounter(linesWin, totalBet);
      // Un premio enorme merece la atención del jugador: la tanda termina aquí.
      if (this.counter.level === 'mega' || this.counter.level === 'epic') this.auto.stop();
      this.celebration.start(this.counter.level);
      this.sound.startWin(this.counter.level);
      this.showCounter(this.counter);
    } else {
      this.refreshHud({ message: 'Sin premio esta vez' });
    }
  }

  /** Apunta los carteles de la tirada. Salen uno a uno, después del contador del premio. */
  private announce({ jackpot, freeSpinsWon, freeSummary, free }: Round): void {
    if (jackpot > 0) {
      this.announcements.push({
        title: '¡TE LLEVAS EL BOTE!',
        amount: jackpot,
        message: `¡Bote! +${formatCredits(jackpot)}`,
        sound: 'jackpot',
      });
    }
    if (freeSpinsWon > 0) {
      this.announcements.push({
        title: free ? '¡MÁS TIRADAS GRATIS!' : '¡TIRADAS GRATIS!',
        amount: freeSpinsWon,
        message: `3 agujeros negros: ${freeSpinsWon} tiradas gratis con premios ×${FREE_SPIN_MULTIPLIER}`,
        sound: 'freeSpins',
      });
    }
    if (freeSummary) {
      this.announcements.push({
        title: `${freeSummary.spins} TIRADAS GRATIS`,
        amount: freeSummary.won,
        message: `Has ganado ${formatCredits(freeSummary.won)} en las tiradas gratis`,
        sound: 'bonusEnd',
      });
    }
  }

  private openAnnouncement({ title, amount, message, sound }: Announcement): void {
    const isJackpot = sound === 'jackpot';
    this.announcementLeft = isJackpot ? JACKPOT_BANNER_MS : ANNOUNCEMENT_MS;
    this.celebration.announce(title, amount, isJackpot);
    if (isJackpot) {
      this.hiddenJackpot = 0;
      this.jackpotDisplay.show(this.game.jackpot);
      this.sound.startWin('epic');
    } else {
      this.sound.play(sound);
    }
    this.refreshHud({ message, highlight: true });
  }

  private closeAnnouncement(): void {
    this.announcementLeft = null;
    this.celebration.stop();
    this.sound.stopWin();
    this.refreshHud(this.status);
  }

  update(deltaMS: number): void {
    this.machine.update(deltaMS);
    if (this.counter) {
      this.counter.advance(deltaMS);
      this.showCounter(this.counter);
      if (this.counter.isCounting) this.sound.coin();
      else this.celebration.stopRain();
      if (this.counter.isDone) {
        this.finishCelebration();
        this.refreshHud(this.status);
      }
    }
    this.celebration.update(deltaMS);

    // En automático y en las tiradas gratis, la siguiente espera a que se vean todas las líneas.
    if (this.spinning || this.counter || this.machine.isPresenting) return;
    if (this.announcementLeft !== null) {
      this.announcementLeft -= deltaMS;
      if (this.announcementLeft <= 0) this.closeAnnouncement();
      return;
    }
    const next = this.announcements.shift();
    if (next) {
      this.openAnnouncement(next);
      return;
    }
    if (this.game.freeSpins > 0) {
      this.freePause -= deltaMS;
      if (this.freePause <= 0) void this.play();
      return;
    }
    if (!this.auto.isActive) return;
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
    } else if (!this.spinning && !this.hasPending && this.game.canSpin) {
      this.autoMenuOpen = !this.autoMenuOpen;
      this.sound.play('click');
      this.refreshHud(this.status);
    }
  }

  private startAuto(spins: number): void {
    if (this.spinning || this.hasPending || !this.game.canSpin) return;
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
    if (this.spinning || this.auto.isActive || this.hasPending) return;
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
      balance: this.game.balance - this.hiddenJackpot - total + shown,
      highlight: true,
    });
  }

  private finishCelebration(): void {
    if (this.counter) {
      if (this.bonusEarned) this.sound.play('bonusEarned');
      // Ya no hay cartel que las tape: es el momento de enseñar las líneas.
      this.machine.presentLines();
    } else {
      this.machine.skipLines();
    }
    this.counter = null;
    this.celebration.stop();
    this.sound.stopWin();
  }

  private refreshHud(status: Status): void {
    this.status = status;
    const { message, balance = this.game.balance - this.hiddenJackpot, highlight = false } = status;
    const { isBroke, canSpin, totalBet } = this.game;
    const auto = this.auto.isActive;
    const free = this.freeShown > 0 || (this.spinning && this.playingFree);
    const idle = !this.spinning && !auto && !free;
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
        label: auto
          ? 'PARAR'
          : free
            ? `GRATIS ${this.freeShown}`
            : idle && isBroke
              ? 'RECARGAR'
              : 'GIRAR',
        enabled: auto || (free && !this.spinning) || (idle && (isBroke || canSpin)),
      },
      auto: {
        label: auto ? formatSpins(this.auto.remaining) : this.autoMenuOpen ? '×' : 'AUTO',
        enabled: auto || (idle && canSpin),
      },
      autoMenuOpen: this.autoMenuOpen,
      canDouble: this.canDouble,
      canLowerBet: idle && this.game.canChangeBet(-1),
      canRaiseBet: idle && this.game.canChangeBet(1),
    });
  }
}

/** Filas en las que hay un portal, rueda a rueda. */
function portalRows({ grid }: Round): number[][] {
  return grid.map((symbols) => symbols.flatMap((id, row) => (id === 'portal' ? [row] : [])));
}
