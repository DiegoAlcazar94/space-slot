import { SYMBOL_IDS } from '../config/symbols';

/** Imágenes que el juego ya sabe colocar. */
export const ART_NAMES = [
  ...SYMBOL_IDS,
  'background-landscape',
  'background-portrait',
  'frame',
  'logo',
] as const;

/** Imágenes previstas que todavía no tienen sitio en la pantalla. */
const PLANNED_NAMES: readonly string[] = [
  'character-astronaut',
  'character-alien',
  'side-panel',
  'control-bar',
  'button-spin',
  'button-small',
  'display',
  'coin',
  'big-win-banner',
  'app-icon',
];

export type ArtName = (typeof ART_NAMES)[number];

export interface ArtFiles {
  urls: Partial<Record<ArtName, string>>;
  /** Archivos cuyo nombre no corresponde a ninguna imagen: casi siempre, una errata. */
  unknown: string[];
}

/** Reconoce cada archivo por su nombre, sin contar la carpeta ni la extensión. */
export function matchArtFiles(files: Readonly<Record<string, string>>): ArtFiles {
  const result: ArtFiles = { urls: {}, unknown: [] };
  for (const [path, url] of Object.entries(files)) {
    const fileName = path.slice(path.lastIndexOf('/') + 1);
    const name = fileName.replace(/\.[^.]+$/, '').toLowerCase();
    const known = ART_NAMES.find((artName) => artName === name);
    if (known) result.urls[known] = url;
    else if (!PLANNED_NAMES.includes(name)) result.unknown.push(fileName);
  }
  return result;
}
