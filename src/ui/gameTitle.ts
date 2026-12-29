import { Sprite, Text } from 'pixi.js';
import type { Art } from '../art/loadArt';

const LOGO_MAX_WIDTH = 520;
const LOGO_MAX_HEIGHT = 132;

/** El logo o, mientras no haya imagen, el nombre escrito. Centrado en su posición. */
export function createTitle(art: Art): Sprite | Text {
  const logo = art.textures.logo;
  let title: Sprite | Text;
  if (logo) {
    title = new Sprite(logo);
    title.scale.set(Math.min(LOGO_MAX_WIDTH / logo.width, LOGO_MAX_HEIGHT / logo.height));
  } else {
    title = new Text({
      text: 'SPACE SLOT',
      style: {
        fontFamily: 'Trebuchet MS, Arial, sans-serif',
        fontSize: 68,
        fontWeight: 'bold',
        letterSpacing: 6,
        fill: 0xffd45e,
        stroke: { color: 0x3a1c71, width: 8, join: 'round' },
      },
    });
  }
  title.anchor.set(0.5);
  return title;
}
