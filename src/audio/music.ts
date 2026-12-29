import { scheduleTones, type Tone } from './sounds';

const BEATS_PER_BAR = 4;
const BEAT_S = 0.6;
const SAMPLE_RATE = 44100;

type Bar = {
  /** Notas del acorde, de grave a aguda, en números MIDI (69 es el la de 440 Hz). */
  chord: readonly [number, number, number];
  /** Notas de la melodía y los tiempos que dura cada una. `null` es un silencio. */
  melody: readonly (readonly [note: number | null, beats: number])[];
};

const Am = [57, 60, 64] as const;
const Dm = [57, 62, 65] as const;
const E = [56, 59, 64] as const;
const F = [57, 60, 65] as const;
const G = [55, 59, 62] as const;
const C = [55, 60, 64] as const;

/** Nota del bajo de cada acorde y su quinta. */
const BASS = new Map<Bar['chord'], readonly [number, number]>([
  [Am, [45, 52]],
  [Dm, [50, 45]],
  [E, [52, 47]],
  [F, [41, 48]],
  [G, [43, 50]],
  [C, [48, 43]],
]);

/** Melodía propia, lenta y misteriosa, que termina donde empieza para poder repetirse. */
export const BARS: readonly Bar[] = [
  { chord: Am, melody: [[76, 3], [74, 1]] },
  { chord: Dm, melody: [[77, 2], [81, 2]] },
  { chord: G, melody: [[79, 3], [77, 1]] },
  { chord: C, melody: [[76, 4]] },
  { chord: Am, melody: [[69, 1], [72, 1], [76, 2]] },
  { chord: Dm, melody: [[77, 3], [76, 1]] },
  { chord: E, melody: [[74, 2], [71, 2]] },
  { chord: Am, melody: [[69, 3], [null, 1]] },
  { chord: F, melody: [[81, 3], [79, 1]] },
  { chord: C, melody: [[79, 2], [76, 2]] },
  { chord: G, melody: [[74, 2], [79, 2]] },
  { chord: Am, melody: [[76, 3], [null, 1]] },
  { chord: F, melody: [[72, 1], [77, 1], [81, 2]] },
  { chord: C, melody: [[79, 3], [76, 1]] },
  { chord: E, melody: [[80, 2], [83, 2]] },
  { chord: Am, melody: [[81, 3], [null, 1]] },
];

export const MUSIC_SECONDS = BARS.length * BEATS_PER_BAR * BEAT_S;

function frequency(midi: number): number {
  return 440 * 2 ** ((midi - 69) / 12);
}

/** Convierte la partitura en tonos: bajo, acordes a contratiempo y un falso theremín. */
export function composeMusic(): Tone[] {
  const tones: Tone[] = [];
  BARS.forEach(({ chord, melody }, bar) => {
    const at = (beat: number): number => (bar * BEATS_PER_BAR + beat) * BEAT_S;
    const [root, fifth] = BASS.get(chord)!;
    tones.push(
      { wave: 'triangle', from: frequency(root), start: at(0), length: BEAT_S * 1.6, volume: 0.32 },
      { wave: 'triangle', from: frequency(fifth), start: at(2), length: BEAT_S * 1.6, volume: 0.26 },
    );
    for (const beat of [1, 3]) {
      for (const note of chord) {
        const from = frequency(note);
        tones.push({ wave: 'triangle', from, start: at(beat), length: BEAT_S * 0.7, volume: 0.09 });
      }
    }
    let beat = 0;
    for (const [note, beats] of melody) {
      if (note !== null) {
        tones.push({
          wave: 'sine',
          from: frequency(note),
          start: at(beat),
          length: beats * BEAT_S,
          volume: 0.24,
          attack: 0.07,
          vibrato: 0.012,
        });
      }
      beat += beats;
    }
  });
  return tones;
}

/** Graba la vuelta completa en memoria: así se repite sin cortes y sin gastar procesador. */
export function renderMusic(): Promise<AudioBuffer> {
  const context = new OfflineAudioContext(1, Math.round(MUSIC_SECONDS * SAMPLE_RATE), SAMPLE_RATE);
  scheduleTones(context.destination, composeMusic(), 0);
  return context.startRendering();
}
