/** Un tono de sintetizador. Tiempos en segundos desde que empieza el efecto. */
export interface Tone {
  wave: OscillatorType;
  /** Frecuencia inicial, en hercios. */
  from: number;
  /** Frecuencia final, si el tono se desliza. */
  to?: number;
  start: number;
  length: number;
  /** De 0 a 1. */
  volume: number;
  /** Lo que tarda en llegar a su volumen. Si falta, es casi inmediato. */
  attack?: number;
  /** Temblor de la nota, como parte de su frecuencia: 0,01 es un 1 %. */
  vibrato?: number;
}

const NOTE = {
  G4: 392,
  C5: 523.25,
  E5: 659.25,
  G5: 783.99,
  A5: 880,
  C6: 1046.5,
  E6: 1318.5,
  G6: 1568,
  C7: 2093,
};

/** Notas seguidas, una cada `step` segundos. */
function melody(notes: readonly number[], step: number, length: number, volume: number, start = 0): Tone[] {
  return notes.map((from, i) => ({ wave: 'square', from, start: start + i * step, length, volume }));
}

/** Notas a la vez. */
function chord(notes: readonly number[], length: number, volume: number, start: number): Tone[] {
  return melody(notes, 0, length, volume, start);
}

/** El silbido que sube y baja de los platillos volantes de las películas antiguas. */
function saucerWail(start: number): Tone[] {
  return [
    { wave: 'sine', from: 500, to: 1100, start, length: 0.45, volume: 0.22 },
    { wave: 'sine', from: 1100, to: 500, start: start + 0.45, length: 0.45, volume: 0.22 },
  ];
}

const { G4, C5, E5, G5, A5, C6, E6, G6, C7 } = NOTE;

/** Efectos hechos con tonos simples, como los de las máquinas recreativas. */
export const SOUNDS = {
  click: [{ wave: 'square', from: 700, to: 900, start: 0, length: 0.05, volume: 0.12 }],
  spinStart: [{ wave: 'sawtooth', from: 180, to: 900, start: 0, length: 0.28, volume: 0.14 }],
  reelStop: [
    { wave: 'triangle', from: 320, to: 110, start: 0, length: 0.13, volume: 0.6 },
    { wave: 'square', from: 520, start: 0, length: 0.05, volume: 0.1 },
  ],
  tension: [
    { wave: 'sine', from: 330, to: 990, start: 0, length: 1.6, volume: 0.2, attack: 0.2, vibrato: 0.05 },
    { wave: 'triangle', from: 165, to: 495, start: 0, length: 1.6, volume: 0.18, attack: 0.2 },
  ],
  coin: [
    { wave: 'square', from: 1480, start: 0, length: 0.03, volume: 0.06 },
    { wave: 'square', from: 1975, start: 0.03, length: 0.05, volume: 0.06 },
  ],
  bonusEarned: melody([G5, C6, E6, G6], 0.07, 0.16, 0.13),
  freeSpins: [...melody([C5, G5, C6, G5, C6, E6, G6], 0.08, 0.16, 0.14), ...saucerWail(0.35)],
  shot: [{ wave: 'sawtooth', from: 1900, to: 220, start: 0, length: 0.22, volume: 0.16 }],
  saucerPrize: melody([E5, G5, C6], 0.06, 0.12, 0.14, 0.2),
  saucerEmpty: [
    { wave: 'triangle', from: 420, to: 160, start: 0.2, length: 0.3, volume: 0.4 },
  ],
  bonusEnd: [...melody([C5, E5, G5, C6, E6], 0.1, 0.16, 0.16), ...saucerWail(0.5)],
  winNormal: melody([C5, E5, G5, C6], 0.09, 0.14, 0.16),
  winBig: [
    ...melody([G4, C5, E5, G5, E5, G5], 0.12, 0.16, 0.17),
    ...chord([C5, E5, G5, C6], 0.8, 0.07, 0.78),
  ],
  // La misma llamada, que sigue subiendo, y el platillo de remate.
  winMega: [
    ...melody([G4, C5, E5, G5, E5, G5], 0.12, 0.16, 0.17),
    ...melody([A5, G5, A5, C6, A5, C6], 0.12, 0.16, 0.17, 0.78),
    ...chord([C5, E5, G5, C6], 1.2, 0.07, 1.6),
    ...melody([C6, E6, G6], 0.1, 0.16, 0.13, 1.6),
    ...saucerWail(1.95),
  ],
  // Una fanfarria entera: llamada, platillos, escalera hasta lo más agudo y acorde largo.
  winEpic: [
    ...chord([C5, E5, G5], 0.2, 0.09, 0),
    ...chord([C5, E5, G5], 0.2, 0.09, 0.28),
    ...chord([E5, G5, C6], 0.5, 0.09, 0.56),
    ...melody([A5, G5, A5, C6, A5, C6], 0.12, 0.16, 0.17, 1.15),
    ...saucerWail(1.9),
    ...melody([G4, C5, E5, G5, C6, E6, G6, C7], 0.11, 0.16, 0.15, 2.8),
    ...chord([C5, E5, G5, C6], 1.6, 0.07, 3.75),
    ...melody([C6, E6, G6, C7, G6, C7], 0.14, 0.2, 0.1, 3.75),
    ...saucerWail(4.45),
  ],
} satisfies Record<string, Tone[]>;

export type SoundName = keyof typeof SOUNDS;

/** Tiempo de subida y bajada del volumen: sin él, cada nota haría un chasquido. */
const EDGE = 0.006;
const VIBRATO_HZ = 5.5;

/** Programa un efecto en `output`. `pitch` lo hace más agudo (más de 1) o más grave. */
export function scheduleSound(output: AudioNode, name: SoundName, when: number, pitch = 1): void {
  scheduleTones(output, SOUNDS[name], when, pitch);
}

export function scheduleTones(
  output: AudioNode,
  tones: readonly Tone[],
  when: number,
  pitch = 1,
): void {
  for (const tone of tones) {
    const { wave, from, to = from, start, length, volume, attack = EDGE, vibrato } = tone;
    const begin = when + start;
    const end = begin + length;
    const oscillator = new OscillatorNode(output.context, { type: wave, frequency: from * pitch });
    oscillator.frequency.setValueAtTime(from * pitch, begin);
    oscillator.frequency.exponentialRampToValueAtTime(to * pitch, end);

    const envelope = new GainNode(output.context, { gain: 0 });
    envelope.gain.setValueAtTime(0, begin);
    envelope.gain.linearRampToValueAtTime(volume, begin + attack);
    envelope.gain.setValueAtTime(volume, begin + length * 0.4);
    envelope.gain.linearRampToValueAtTime(0, end);

    if (vibrato) {
      const wobble = new OscillatorNode(output.context, { type: 'sine', frequency: VIBRATO_HZ });
      const depth = new GainNode(output.context, { gain: from * pitch * vibrato });
      wobble.connect(depth).connect(oscillator.frequency);
      wobble.start(begin);
      wobble.stop(end);
    }

    oscillator.connect(envelope).connect(output);
    oscillator.start(begin);
    oscillator.stop(end);
  }
}

/** Zumbido ondulante que suena mientras giran las ruedas. Devuelve cómo pararlo. */
export function startSpinHum(output: AudioNode, when: number): (at: number) => void {
  const { context } = output;
  const hum = new OscillatorNode(context, { type: 'triangle', frequency: 260 });
  const wobble = new OscillatorNode(context, { type: 'sine', frequency: 11 });
  const depth = new GainNode(context, { gain: 45 });
  const volume = new GainNode(context, { gain: 0 });
  volume.gain.setValueAtTime(0, when);
  volume.gain.linearRampToValueAtTime(0.1, when + 0.25);

  wobble.connect(depth).connect(hum.frequency);
  hum.connect(volume).connect(output);
  hum.start(when);
  wobble.start(when);

  return (at) => {
    volume.gain.cancelScheduledValues(at);
    volume.gain.setTargetAtTime(0, at, 0.03);
    hum.stop(at + 0.25);
    wobble.stop(at + 0.25);
  };
}
