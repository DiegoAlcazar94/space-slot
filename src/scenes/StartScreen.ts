import { Container, Text } from 'pixi.js';
import type { Art } from '../art/loadArt';
import { DESIGN_WIDTH } from '../config/layout';
import type { SymbolId } from '../config/symbols';
import { SymbolView } from '../reels/SymbolView';
import { Button } from '../ui/Button';
import { createTitle } from '../ui/gameTitle';
import { boldText } from '../ui/textStyle';
import type { ScreenLayout } from './screenLayout';

const CENTER_X = DESIGN_WIDTH / 2;
const SYMBOLS: readonly SymbolId[] = ['saucer', 'martian', 'ray-gun'];
const SYMBOLS_Y = 365;
const SYMBOL_GAP = 190;
const FADE_MS = 350;

interface StartScreenActions {
  onPlay: () => void;
  onMusic: () => void;
  onInfo: () => void;
}

/** Portada: aparece al terminar la carga y ocupa el sitio de la máquina hasta pulsar JUGAR. */
export class StartScreen extends Container {
  private readonly symbols: SymbolView[];
  private readonly playButton: Button;
  private readonly musicButton: Button;
  private elapsed = 0;
  private open = true;

  constructor(art: Art, { onPlay, onMusic, onInfo }: StartScreenActions) {
    super();
    const title = createTitle(art);
    title.scale.set(title.scale.x * 1.25);
    title.position.set(CENTER_X, 140);
    const tagline = centeredText('3 ruedas, 5 líneas y un marciano que paga ×500', 27, 0xe6e9ff, 238);

    this.symbols = SYMBOLS.map((id, index) => {
      const symbol = new SymbolView(art);
      symbol.show(id);
      symbol.position.set(CENTER_X + (index - 1) * SYMBOL_GAP, SYMBOLS_Y);
      return symbol;
    });

    this.playButton = new Button({
      art,
      label: 'JUGAR',
      width: 420,
      height: 130,
      fontSize: 58,
      onPress: onPlay,
    });
    this.playButton.position.set(CENTER_X, 560);

    const small = { width: 320, height: 84, fontSize: 28, secondary: true };
    this.musicButton = new Button({ art, ...small, label: '', onPress: onMusic });
    this.musicButton.position.set(CENTER_X - 175, 725);
    const infoButton = new Button({ art, ...small, label: 'INFORMACIÓN', onPress: onInfo });
    infoButton.position.set(CENTER_X + 175, 725);

    const note = centeredText('Créditos ficticios: no se juega con dinero real', 25, 0xc3cbff, 835);
    this.addChild(title, tagline, ...this.symbols, this.playButton, this.musicButton, infoButton, note);
  }

  /** Falso desde que se pulsa JUGAR, aunque todavía se esté desvaneciendo. */
  get isOpen(): boolean {
    return this.open;
  }

  setMusicOn(on: boolean): void {
    this.musicButton.setLabel(on ? 'MÚSICA: SÍ' : 'MÚSICA: NO');
  }

  close(): void {
    this.open = false;
    this.eventMode = 'none';
    this.interactiveChildren = false;
  }

  update(deltaMS: number): void {
    if (!this.visible) return;
    this.elapsed += deltaMS;
    this.symbols.forEach((symbol, index) => {
      symbol.y = SYMBOLS_Y + Math.sin(this.elapsed / 600 + index) * 8;
    });
    this.playButton.scale.set(1 + Math.sin(this.elapsed / 350) * 0.02);

    if (this.open) return;
    this.alpha = Math.max(0, this.alpha - deltaMS / FADE_MS);
    this.visible = this.alpha > 0;
  }

  layout({ x, y, scale }: ScreenLayout['scene']): void {
    this.scale.set(scale);
    this.position.set(x, y);
  }
}

function centeredText(text: string, fontSize: number, color: number, y: number): Text {
  const label = new Text({ text, style: boldText(fontSize, color) });
  label.anchor.set(0.5);
  label.position.set(CENTER_X, y);
  return label;
}
