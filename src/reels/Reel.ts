import { Container, Graphics } from 'pixi.js';
import { REEL_WIDTH, SYMBOL_SIZE, VISIBLE_ROWS } from '../config/layout';
import type { SymbolId } from '../config/symbols';
import { createSymbol } from './createSymbol';

/** Una rueda: fondo, tira de símbolos y una máscara que oculta lo que se sale de la ventana. */
export class Reel extends Container {
  private readonly strip = new Container();

  constructor(symbols: readonly SymbolId[]) {
    super();

    const height = SYMBOL_SIZE * VISIBLE_ROWS;
    const background = new Graphics().roundRect(0, 0, REEL_WIDTH, height, 14).fill(0x141b42);
    const windowMask = new Graphics().roundRect(0, 0, REEL_WIDTH, height, 14).fill(0xffffff);

    symbols.forEach((id, row) => {
      const symbol = createSymbol(id);
      symbol.position.set(REEL_WIDTH / 2, SYMBOL_SIZE * (row + 0.5));
      this.strip.addChild(symbol);
    });

    this.strip.mask = windowMask;
    this.addChild(background, this.strip, windowMask);
  }
}
