import { Container, Graphics, Text } from 'pixi.js';
import type { Art } from '../art/loadArt';
import { STARS_PER_BONUS } from '../config/bonus';
import { FREE_SPIN_MULTIPLIER, FREE_SPINS } from '../config/freeSpins';
import { JACKPOT_ODDS, JACKPOT_PER_MILLE } from '../config/jackpot';
import { VISIBLE_ROWS } from '../config/layout';
import { PAYLINES } from '../config/paylines';
import { PAYTABLE } from '../config/paytable';
import {
  PAYING_SYMBOL_IDS,
  SYMBOL_NAMES,
  type PayingSymbolId,
  type SymbolId,
} from '../config/symbols';
import { analyze } from '../math/analysis';
import { GAME_MODEL } from '../math/model';
import { SymbolView } from '../reels/SymbolView';
import { Button } from '../ui/Button';
import { boldText, formatCredits, formatPercent } from '../ui/textStyle';
import { LINE_COLORS } from './WinLines';

const BLOCK_WIDTH = 660;
const PADDING = 36;
const RULES_HEIGHT = 636;
const CELLS_TOP = 92;
const CELL_HEIGHT = 124;
const SCREEN_MARGIN = 0.97;
/** Símbolos sin premio propio, con lo que hacen. */
const SPECIAL_SYMBOLS: readonly { id: SymbolId; note: string }[] = [
  { id: 'wild', note: 'Comodín: vale por\ncualquier símbolo.\nSolo rueda central.' },
  {
    id: 'portal',
    note: `3 a la vista:\n${FREE_SPINS} tiradas gratis\ncon premios ×${FREE_SPIN_MULTIPLIER}.`,
  },
];

/** Crece con los símbolos, que van en dos columnas. */
const PRIZES_HEIGHT =
  CELLS_TOP + Math.ceil((PAYING_SYMBOL_IDS.length + SPECIAL_SYMBOLS.length) / 2) * CELL_HEIGHT;

/**
 * Tabla de pagos, líneas y reglas. Los números salen de la configuración del juego, así que
 * no pueden quedarse anticuados si cambian los premios.
 */
export class InfoScreen extends Container {
  private readonly veil = new Graphics().rect(0, 0, 1, 1).fill({ color: 0x05030f, alpha: 0.82 });
  private readonly panel = new Container();
  private readonly background = new Graphics();
  private readonly closeButton: Button;
  private readonly prizes = new Container();
  private readonly rules = new Container();
  private readonly betNote = new Text({ text: '', style: boldText(24, 0xc3cbff) });
  private readonly amounts = new Map<PayingSymbolId, Text>();
  private rulesReady = false;

  constructor(
    private readonly art: Art,
    onClose: () => void,
  ) {
    super();
    this.visible = false;
    this.veil.eventMode = 'static';
    this.veil.on('pointertap', onClose);
    // Un toque dentro del panel no lo cierra.
    this.panel.eventMode = 'static';

    this.closeButton = new Button({
      art,
      label: '×',
      width: 72,
      height: 60,
      fontSize: 46,
      onPress: onClose,
    });
    this.createPrizes();
    this.panel.addChild(this.background, this.prizes, this.rules, this.closeButton);
    this.addChild(this.veil, this.panel);
  }

  /** `lineBet` es la apuesta por línea: los premios se enseñan en créditos, listos para leer. */
  open(lineBet: number): void {
    if (!this.rulesReady) this.createRules();
    this.betNote.text = `3 iguales en una línea, con tu apuesta de ${formatCredits(lineBet * PAYLINES.length)}`;
    for (const [id, text] of this.amounts) text.text = formatCredits(PAYTABLE[id] * lineBet);
    this.visible = true;
  }

  close(): void {
    this.visible = false;
  }

  /** En horizontal, los dos bloques van uno al lado del otro; en vertical, uno encima del otro. */
  layout(screenWidth: number, screenHeight: number): void {
    const wide = screenWidth > screenHeight;
    const width = PADDING * 2 + BLOCK_WIDTH + (wide ? PADDING + BLOCK_WIDTH : 0);
    const height =
      PADDING * 2 +
      (wide ? Math.max(PRIZES_HEIGHT, RULES_HEIGHT) : PRIZES_HEIGHT + PADDING + RULES_HEIGHT);

    this.background
      .clear()
      .roundRect(0, 0, width, height, 30)
      .fill(0x141b42)
      .stroke({ width: 5, color: 0x7f8cff, alignment: 1 });
    this.closeButton.position.set(width - 62, 50);
    this.prizes.position.set(PADDING, PADDING);
    if (wide) this.rules.position.set(PADDING * 2 + BLOCK_WIDTH, PADDING);
    else this.rules.position.set(PADDING, PADDING * 2 + PRIZES_HEIGHT);

    const scale = Math.min(screenWidth / width, screenHeight / height) * SCREEN_MARGIN;
    this.panel.scale.set(scale);
    this.panel.position.set((screenWidth - width * scale) / 2, (screenHeight - height * scale) / 2);
    this.veil.scale.set(screenWidth, screenHeight);
  }

  private createPrizes(): void {
    this.betNote.y = 46;
    this.prizes.addChild(heading('PREMIOS'), this.betNote);

    PAYING_SYMBOL_IDS.forEach((id, index) => {
      const cell = this.createCell(id, index);
      const amount = new Text({ text: '', style: boldText(42, 0xffd45e) });
      amount.position.set(142, 44);
      const multiplier = new Text({
        text: `×${PAYTABLE[id]} por línea`,
        style: boldText(20, 0xc3cbff),
      });
      multiplier.position.set(142, 94);
      this.amounts.set(id, amount);
      cell.addChild(amount, multiplier);
    });

    SPECIAL_SYMBOLS.forEach(({ id, note }, index) => {
      const cell = this.createCell(id, PAYING_SYMBOL_IDS.length + index);
      const text = new Text({ text: note, style: { ...boldText(20, 0xc3cbff), lineHeight: 26 } });
      text.position.set(142, 48);
      cell.addChild(text);
    });
  }

  /** Casilla de la tabla con el dibujo y el nombre del símbolo. */
  private createCell(id: SymbolId, index: number): Container {
    const cell = new Container();
    cell.position.set((index % 2) * (BLOCK_WIDTH / 2), CELLS_TOP + Math.floor(index / 2) * CELL_HEIGHT);
    const symbol = new SymbolView(this.art);
    symbol.show(id);
    symbol.scale.set(0.78);
    symbol.position.set(66, CELL_HEIGHT / 2);
    const name = new Text({ text: SYMBOL_NAMES[id], style: boldText(24, 0xffffff) });
    name.position.set(142, 16);
    cell.addChild(symbol, name);
    this.prizes.addChild(cell);
    return cell;
  }

  /** Se crea al abrirla por primera vez, porque calcular el retorno exacto lleva un momento. */
  private createRules(): void {
    this.rulesReady = true;
    this.rules.addChild(heading('LÍNEAS'));
    PAYLINES.forEach((_, index) => {
      const diagram = createLineDiagram(index);
      diagram.position.set(index * 134, 56);
      this.rules.addChild(diagram);
    });

    const rulesHeading = heading('REGLAS');
    rulesHeading.y = 200;
    const { rtp } = analyze(GAME_MODEL);
    const text = new Text({
      text: [
        `• Las ${PAYLINES.length} líneas juegan en cada tirada.`,
        '• Si aciertas varias líneas, los premios se suman.',
        `• Cada tirada con premio da una estrella. Con ${STARS_PER_BONUS} estrellas consigues un bono para el minijuego.`,
        `• El bote crece un ${formatPercent(JACKPOT_PER_MILLE / 1000)} de cada apuesta y puede tocar en cualquier tirada pagada: con apuesta 10, una de cada ${formatCredits(JACKPOT_ODDS / 10)}.`,
        '• Puedes doblar un premio de línea o perderlo: aciertas una de cada dos veces.',
        `• De media, y a muy largo plazo, devuelve el ${formatPercent(rtp)} de lo apostado, con todo incluido. En una partida puede pasar cualquier cosa.`,
        '• Los créditos son ficticios: no se juega con dinero real.',
      ].join('\n'),
      style: { ...boldText(23, 0xe6e9ff), wordWrap: true, wordWrapWidth: BLOCK_WIDTH, lineHeight: 31 },
    });
    text.y = 250;
    this.rules.addChild(rulesHeading, text);
  }
}

function heading(text: string): Text {
  return new Text({ text, style: boldText(34, 0xffd45e, 2) });
}

/** Miniatura de las ruedas con una línea marcada, del mismo color que en el juego. */
function createLineDiagram(lineIndex: number): Container {
  const cell = 34;
  const gap = 4;
  const rows = PAYLINES[lineIndex]!;
  const color = LINE_COLORS[lineIndex % LINE_COLORS.length]!;
  const center = (position: number): number => position * (cell + gap) + cell / 2;

  const cells = new Graphics();
  rows.forEach((winningRow, reel) => {
    for (let row = 0; row < VISIBLE_ROWS; row++) {
      cells
        .roundRect(reel * (cell + gap), row * (cell + gap), cell, cell, 6)
        .fill({ color: row === winningRow ? color : 0x2a3270, alpha: row === winningRow ? 0.45 : 1 });
    }
  });
  const line = new Graphics()
    .poly(rows.map((row, reel) => ({ x: center(reel), y: center(row) })), false)
    .stroke({ width: 5, color, cap: 'round', join: 'round' });
  const diagram = new Container();
  diagram.addChild(cells, line);
  return diagram;
}
