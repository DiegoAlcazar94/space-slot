import { Container, Graphics, Sprite } from 'pixi.js';
import type { Art } from '../art/loadArt';
import {
  DESIGN_WIDTH,
  REEL_COUNT,
  REEL_GAP,
  REEL_WIDTH,
  SYMBOL_SIZE,
  VISIBLE_ROWS,
} from '../config/layout';
import { PAYLINES } from '../config/paylines';
import { INITIAL_STOPS, REEL_STRIPS } from '../config/reelStrips';
import {
  BASE_FILLER_ROWS,
  EXTRA_FILLER_ROWS_PER_REEL,
  TENSION_EXTRA_ROWS,
  TENSION_SLOW_ROWS,
} from '../config/spin';
import type { LineWin } from '../logic/wins';
import { WinTurns } from '../logic/winTurns';
import { Reel } from '../reels/Reel';
import { createTitle } from '../ui/gameTitle';
import { WinLines } from './WinLines';

const FRAME_PADDING = 24;
const REELS_TOP = 170;

const REELS_WIDTH = REEL_COUNT * REEL_WIDTH + (REEL_COUNT - 1) * REEL_GAP;
const REELS_HEIGHT = VISIBLE_ROWS * SYMBOL_SIZE;
const REELS_LEFT = (DESIGN_WIDTH - REELS_WIDTH) / 2;

/** Aire entre las ruedas y la ventana de la imagen del marco. */
const OPENING_MARGIN = 10;

const TITLE_Y = 52;
/** Algo más pequeño que en la portada, para caber entre las garras del marco. */
const TITLE_SCALE = 0.82;

interface SpinOptions {
  /** La última rueda frena antes de pararse, porque puede dar un premio grande. */
  tension: boolean;
  onReelStop: (index: number) => void;
}

/** El mueble: título, marco, ruedas y líneas de premio. Muestra resultados, no los decide. */
export class SlotMachine extends Container {
  private readonly reels: Reel[];
  private readonly winLines = new WinLines();
  private wins: readonly LineWin[] = [];
  private extraRows: readonly (readonly number[])[] = [];
  private turns: WinTurns | null = null;

  constructor(art: Art) {
    super();

    this.reels = REEL_STRIPS.map((strip, index) => {
      const reel = new Reel(strip, INITIAL_STOPS[index]!, art);
      reel.position.set(REELS_LEFT + index * (REEL_WIDTH + REEL_GAP), REELS_TOP);
      return reel;
    });
    this.winLines.position.set(REELS_LEFT, REELS_TOP);

    const frame = createImageFrame(art);
    if (frame) this.addChild(frame.backing, ...this.reels, frame.image);
    else this.addChild(createDrawnFrame(), ...this.reels);
    const title = createTitle(art);
    title.position.set(DESIGN_WIDTH / 2, TITLE_Y);
    title.scale.set(title.scale.x * TITLE_SCALE);
    this.addChild(this.winLines, title);
  }

  /**
   * Gira todas las ruedas hasta sus paradas y avisa cada vez que una se detiene.
   * Termina cuando la última queda quieta.
   */
  async spinTo(
    stops: readonly number[],
    { tension, onReelStop }: SpinOptions,
  ): Promise<void> {
    this.turns = null;
    this.wins = [];
    this.winLines.show([]);
    await Promise.all(
      this.reels.map((reel, index) => {
        // Cada rueda recorre más filas que la anterior, y por eso paran de izquierda a derecha.
        const fillerRows = BASE_FILLER_ROWS + index * EXTRA_FILLER_ROWS_PER_REEL;
        const isLast = index === this.reels.length - 1;
        const slow = tension && isLast;
        return reel
          .spin(
            stops[index]!,
            fillerRows + (slow ? TENSION_EXTRA_ROWS : 0),
            slow ? TENSION_SLOW_ROWS : 0,
          )
          .then(() => {
            // El borde se enciende cuando ya solo queda la última.
            if (tension && index === this.reels.length - 2) this.reels.at(-1)!.setGlow(true);
            if (isLast) reel.setGlow(false);
            onReelStop(index);
          });
      }),
    );
  }

  /**
   * Marca las líneas premiadas y atenúa los símbolos que no participan. `extraRows` son filas
   * de cada rueda que también destacan sin formar línea, como los portales.
   */
  showWins(wins: readonly LineWin[], extraRows: readonly (readonly number[])[] = []): void {
    this.wins = wins;
    this.extraRows = extraRows;
    if (wins.length === 0 && extraRows.length === 0) return;
    this.winLines.show(wins);
    this.highlight(wins, extraRows, 2);
  }

  /** Enseña cada línea por turnos con su importe y, al final, todas con el suyo. */
  presentLines(): void {
    this.turns = new WinTurns(this.wins.length);
    // Una sola línea ya está destacada: basta con añadir su importe.
    if (this.turns.isDone) this.winLines.show(this.wins, true);
    else this.showTurn(this.turns);
  }

  /** Quedan líneas por enseñar. */
  get isPresenting(): boolean {
    return this.turns !== null && !this.turns.isDone;
  }

  /** Salta los turnos que queden y deja todas las líneas a la vista. */
  skipLines(): void {
    if (!this.turns || this.turns.isDone) return;
    this.turns.skip();
    this.showTurn(this.turns);
  }

  private showTurn({ current }: WinTurns): void {
    const wins = current === null ? this.wins : [this.wins[current]!];
    this.winLines.show(wins, true);
    this.highlight(wins, current === null ? this.extraRows : [], 1);
  }

  private highlight(
    wins: readonly LineWin[],
    extraRows: readonly (readonly number[])[],
    beats: number,
  ): void {
    this.reels.forEach((reel, index) =>
      reel.highlightRows(
        [...wins.map((win) => PAYLINES[win.line]![index]!), ...(extraRows[index] ?? [])],
        beats,
      ),
    );
  }

  update(deltaMS: number): void {
    if (this.turns?.advance(deltaMS)) this.showTurn(this.turns);
    for (const reel of this.reels) reel.update(deltaMS);
  }
}

function createDrawnFrame(): Graphics {
  return new Graphics()
    .roundRect(
      REELS_LEFT - FRAME_PADDING,
      REELS_TOP - FRAME_PADDING,
      REELS_WIDTH + FRAME_PADDING * 2,
      REELS_HEIGHT + FRAME_PADDING * 2,
      30,
    )
    .fill(0x2a3270)
    .stroke({ width: 6, color: 0x7f8cff });
}

/** Escala y coloca la imagen del marco para que su ventana quede justo sobre las ruedas. */
function createImageFrame(art: Art): { backing: Graphics; image: Sprite } | null {
  const texture = art.textures.frame;
  const opening = art.frameOpening;
  if (!texture || !opening) return null;

  const scale = Math.max(
    (REELS_WIDTH + OPENING_MARGIN * 2) / opening.width,
    (REELS_HEIGHT + OPENING_MARGIN * 2) / opening.height,
  );
  const image = new Sprite(texture);
  image.scale.set(scale);
  image.position.set(
    DESIGN_WIDTH / 2 - (opening.x + opening.width / 2) * scale,
    REELS_TOP + REELS_HEIGHT / 2 - (opening.y + opening.height / 2) * scale,
  );

  // Tapa el fondo que se vería por la ventana, entre rueda y rueda.
  const backing = new Graphics()
    .rect(
      image.x + opening.x * scale,
      image.y + opening.y * scale,
      opening.width * scale,
      opening.height * scale,
    )
    .fill(0x0b0f2a);
  return { backing, image };
}
