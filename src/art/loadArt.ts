import { Assets, Rectangle, Texture } from 'pixi.js';
import { SYMBOL_IDS } from '../config/symbols';
import { openingBounds, visibleBounds, type AlphaMap, type Bounds } from './alphaBounds';
import { matchArtFiles, type ArtName } from './artFiles';

/** Las imágenes disponibles. Lo que falte se sigue viendo con el dibujo hecho por código. */
export interface Art {
  textures: Partial<Record<ArtName, Texture>>;
  /** Ventana del marco, en píxeles de su imagen. */
  frameOpening: Bounds | null;
}

// Vite hace la lista al compilar: basta con guardar un archivo en la carpeta.
const files = matchArtFiles(
  import.meta.glob<string>('../assets/art/*.{png,jpg,jpeg,webp}', {
    eager: true,
    query: '?url',
    import: 'default',
  }),
);

export const hasArt = Object.keys(files.urls).length > 0;

/** Símbolos, logo, personajes, premios y botones: se recortan porque cada imagen trae márgenes distintos. */
const TRIMMED: ReadonlySet<ArtName> = new Set<ArtName>([
  ...SYMBOL_IDS,
  'logo',
  'character-alien',
  'character-astronaut',
  'coin',
  'big-win-banner',
  'button-spin',
  'button-small',
]);
/** Lado mayor de la copia reducida con la que se mide la transparencia. */
const SCAN_SIZE = 512;

/** Carga todas las imágenes a la vez. Una que falle no impide jugar. */
export async function loadArt(onProgress: (progress: number) => void): Promise<Art> {
  for (const file of files.unknown) {
    console.warn(`[arte] "${file}" no se usa: su nombre no coincide con ninguna imagen del juego`);
  }

  const art: Art = { textures: {}, frameOpening: null };
  const entries = Object.entries(files.urls) as [ArtName, string][];
  let loaded = 0;
  await Promise.all(
    entries.map(async ([name, url]) => {
      try {
        // Los mipmaps evitan que una imagen grande se vea dentada al reducirla.
        const texture = await Assets.load<Texture>({ src: url, data: { autoGenerateMipmaps: true } });
        addToArt(art, name, texture);
      } catch (error) {
        console.warn(`[arte] No se pudo cargar "${name}"`, error);
      }
      onProgress(++loaded / entries.length);
    }),
  );
  return art;
}

function addToArt(art: Art, name: ArtName, texture: Texture): void {
  if (name === 'frame') {
    const opening = measure(texture, openingBounds);
    if (!opening) {
      console.warn('[arte] "frame" necesita un hueco central transparente y cerrado: no se usa');
      return;
    }
    art.frameOpening = opening;
  }
  art.textures[name] = TRIMMED.has(name) ? trim(texture) : texture;
}

function trim(texture: Texture): Texture {
  const bounds = measure(texture, visibleBounds);
  if (!bounds) return texture;
  const frame = new Rectangle(bounds.x, bounds.y, bounds.width, bounds.height);
  return new Texture({ source: texture.source, frame });
}

/** Mide sobre una copia reducida y devuelve el resultado en píxeles de la imagen original. */
function measure(texture: Texture, find: (map: AlphaMap) => Bounds | null): Bounds | null {
  const scale = Math.min(1, SCAN_SIZE / Math.max(texture.width, texture.height));
  const width = Math.max(1, Math.round(texture.width * scale));
  const height = Math.max(1, Math.round(texture.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) return null;
  context.drawImage(texture.source.resource as CanvasImageSource, 0, 0, width, height);

  const pixels = context.getImageData(0, 0, width, height).data;
  const alpha = new Uint8Array(width * height);
  for (let i = 0; i < alpha.length; i++) alpha[i] = pixels[i * 4 + 3]!;

  const bounds = find({ alpha, width, height });
  if (!bounds) return null;
  const scaleX = texture.width / width;
  const scaleY = texture.height / height;
  return {
    x: bounds.x * scaleX,
    y: bounds.y * scaleY,
    width: bounds.width * scaleX,
    height: bounds.height * scaleY,
  };
}
