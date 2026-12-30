import { Container, Graphics, Text } from 'pixi.js';
import { boldText } from '../ui/textStyle';

export const PANEL_WIDTH = 720;
export const PANEL_HEIGHT = 880;
export const PANEL_CENTER = PANEL_WIDTH / 2;
const SCREEN_MARGIN = 0.97;

/** Ventana centrada sobre el juego, con un velo detrás que no deja pasar los toques. */
export class OverlayPanel extends Container {
  protected readonly panel = new Container();
  private readonly veil = new Graphics().rect(0, 0, 1, 1).fill({ color: 0x05030f, alpha: 0.82 });

  constructor(onVeilTap: () => void) {
    super();
    this.visible = false;
    this.veil.eventMode = 'static';
    this.veil.on('pointertap', onVeilTap);
    // Un toque dentro del panel no llega al velo.
    this.panel.eventMode = 'static';
    const background = new Graphics()
      .roundRect(0, 0, PANEL_WIDTH, PANEL_HEIGHT, 30)
      .fill(0x141b42)
      .stroke({ width: 5, color: 0x7f8cff, alignment: 1 });
    this.panel.addChild(background);
    this.addChild(this.veil, this.panel);
  }

  layout(screenWidth: number, screenHeight: number): void {
    const scale = Math.min(screenWidth / PANEL_WIDTH, screenHeight / PANEL_HEIGHT) * SCREEN_MARGIN;
    this.panel.scale.set(scale);
    this.panel.position.set(
      (screenWidth - PANEL_WIDTH * scale) / 2,
      (screenHeight - PANEL_HEIGHT * scale) / 2,
    );
    this.veil.scale.set(screenWidth, screenHeight);
  }
}

/** Texto centrado en el panel, a la altura `y`. */
export function centeredText(text: string, fontSize: number, color: number, y: number): Text {
  const label = new Text({ text, style: { ...boldText(fontSize, color), align: 'center' } });
  label.anchor.set(0.5);
  label.position.set(PANEL_CENTER, y);
  return label;
}
