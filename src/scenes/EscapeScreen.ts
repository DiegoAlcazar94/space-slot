import { Container, Graphics, Text } from 'pixi.js';
import type { Art } from '../art/loadArt';
import type { SoundPlayer } from '../audio/SoundPlayer';
import { ESCAPE_CONSOLATION, ESCAPE_DOORS, ESCAPE_PRIZES, ESCAPE_REVEAL_MS } from '../config/escape';
import type { EscapeGame } from '../logic/EscapeGame';
import type { SlotGame } from '../logic/SlotGame';
import { Button } from '../ui/Button';
import { boldText, formatCredits } from '../ui/textStyle';
import { FlipCard } from './FlipCard';
import { centeredText, OverlayPanel, PANEL_CENTER } from './OverlayPanel';

const DOOR_WIDTH = 196;
const DOOR_HEIGHT = 280;
const DOOR_GAP = 220;
const DOORS_Y = 460;
const FLOOR_WIDTH = 122;
const FLOOR_GAP = 132;
const FLOORS_Y = 150;

interface EscapeScreenActions {
  /** El saldo ha cambiado: la fuga ha terminado. */
  onPaid: () => void;
  /** Se vuelve a la sección de bonos. */
  onClose: () => void;
}

/** Fuga de la nave: 5 pisos, 3 escotillas y un marciano. Se puede salir o seguir subiendo. */
export class EscapeScreen extends OverlayPanel {
  private readonly floors: FloorSign[];
  private readonly hint = centeredText('', 28, 0xffffff, 248);
  private readonly note = centeredText('', 24, 0xc3cbff, 654);
  private readonly doors: FlipCard[];
  private readonly actionButton: Button;
  private escape: EscapeGame | null = null;
  private value = 0;
  private revealLeft = 0;

  constructor(
    art: Art,
    private readonly game: SlotGame,
    private readonly sound: SoundPlayer,
    private readonly actions: EscapeScreenActions,
  ) {
    super(() => {});
    this.floors = ESCAPE_PRIZES.map((_, index) => {
      const sign = new FloorSign(index + 1);
      sign.position.set(
        PANEL_CENTER + (index - (ESCAPE_PRIZES.length - 1) / 2) * FLOOR_GAP,
        FLOORS_Y,
      );
      return sign;
    });
    this.doors = Array.from({ length: ESCAPE_DOORS }, (_, index) => {
      const door = new FlipCard(art, {
        width: DOOR_WIDTH,
        height: DOOR_HEIGHT,
        label: String(index + 1),
        color: 0x3a4690,
        onPress: () => this.open(index),
      });
      door.position.set(PANEL_CENTER + (index - (ESCAPE_DOORS - 1) / 2) * DOOR_GAP, DOORS_Y);
      return door;
    });
    this.actionButton = new Button({
      art,
      label: '',
      width: 420,
      height: 96,
      fontSize: 36,
      onPress: () => this.act(),
    });
    this.actionButton.position.set(PANEL_CENTER, 768);
    this.panel.addChild(
      centeredText('FUGA DE LA NAVE', 44, 0xffd45e, 62),
      ...this.floors,
      this.hint,
      ...this.doors,
      this.note,
      this.actionButton,
    );
  }

  /** Gasta un bono y empieza. */
  start(): void {
    this.value = this.game.nextBonusValue ?? 0;
    this.escape = this.game.startEscape();
    this.visible = true;
    this.nextFloor();
  }

  /** Abre una escotilla. */
  open(door: number): void {
    if (!this.escape || this.escape.isOver || this.revealLeft > 0) return;
    const { martian, safe } = this.game.openDoor(door);
    this.doors.forEach((view, index) => {
      const good = index !== martian;
      view.reveal(good ? { sign: '▲' } : { symbol: 'martian' }, good, index === door);
    });
    this.sound.play(safe ? 'saucerPrize' : 'saucerEmpty');
    this.hint.text = safe ? '¡Vía libre!' : '¡El marciano te ha encontrado!';
    this.note.text = '';
    this.actionButton.visible = false;
    this.showFloors();
    this.revealLeft = ESCAPE_REVEAL_MS;
    if (this.escape.isOver) this.actions.onPaid();
  }

  /** Botón principal: salir con el premio o, al terminar, volver a los bonos. */
  act(): void {
    if (!this.escape || this.revealLeft > 0) return;
    if (this.escape.isOver) {
      this.visible = false;
      this.escape = null;
      this.actions.onClose();
    } else if (this.escape.canLeave) {
      this.game.leaveEscape();
      this.actions.onPaid();
      this.finish();
    }
  }

  update(deltaMS: number): void {
    if (this.revealLeft <= 0 || !this.escape) return;
    this.revealLeft -= deltaMS;
    if (this.revealLeft > 0) return;
    if (this.escape.isOver) this.finish();
    else this.nextFloor();
  }

  private nextFloor(): void {
    if (!this.escape) return;
    for (const door of this.doors) door.hide();
    this.showFloors();
    this.hint.text = `Piso ${this.escape.floor + 1}: elige una escotilla`;
    this.note.text = `Detrás de una está el marciano: si te pilla, te quedan ${formatCredits(Math.round(ESCAPE_CONSOLATION * this.value))}`;
    this.actionButton.visible = this.escape.canLeave;
    this.actionButton.setLabel(`SALIR CON ${formatCredits(this.escape.total)}`);
  }

  private finish(): void {
    if (!this.escape) return;
    const { isCaught, total } = this.escape;
    for (const door of this.doors) door.eventMode = 'none';
    this.hint.text = isCaught
      ? `Te ha pillado: te quedan ${formatCredits(total)} créditos`
      : `¡Has escapado con ${formatCredits(total)} créditos!`;
    this.note.text = '';
    this.sound.play('bonusEnd');
    this.actionButton.visible = true;
    this.actionButton.setLabel('CONTINUAR');
  }

  private showFloors(): void {
    this.floors.forEach((sign, index) =>
      sign.show(Math.round(ESCAPE_PRIZES[index]! * this.value), index < (this.escape?.floor ?? 0)),
    );
  }
}

/** Rótulo de un piso con su premio. Se enciende al superarlo. */
class FloorSign extends Container {
  private readonly box = new Graphics();
  private readonly prize = new Text({ text: '', style: boldText(30, 0xffffff) });

  constructor(floor: number) {
    super();
    const title = new Text({ text: `PISO ${floor}`, style: boldText(17, 0xc3cbff, 1) });
    title.anchor.set(0.5);
    title.y = -20;
    this.prize.anchor.set(0.5);
    this.prize.y = 12;
    this.addChild(this.box, title, this.prize);
  }

  show(prize: number, passed: boolean): void {
    this.box
      .clear()
      .roundRect(-FLOOR_WIDTH / 2, -40, FLOOR_WIDTH, 80, 14)
      .fill(passed ? 0x1d6b45 : 0x0b0f2a)
      .stroke({ width: 3, color: passed ? 0x7dff8a : 0x5561b8, alignment: 1 });
    this.prize.text = formatCredits(prize);
    this.prize.style.fill = passed ? 0xffffff : 0xffd45e;
  }
}
