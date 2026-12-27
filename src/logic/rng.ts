/** Fuente de azar del juego. Todo lo que dependa de la suerte la recibe como parámetro. */
export interface Rng {
  /** Entero entre 0 y `max - 1`, todos con la misma probabilidad. */
  nextInt(max: number): number;
}

const UINT32_RANGE = 2 ** 32;

/**
 * Convierte una fuente de enteros de 32 bits en un RNG sin sesgo.
 *
 * Usar solo `valor % max` favorecería a los primeros números cuando 2^32 no es múltiplo
 * de `max`. Por eso se descartan los valores del último tramo incompleto.
 */
export function createRng(nextUint32: () => number): Rng {
  return {
    nextInt(max) {
      if (!Number.isInteger(max) || max < 1 || max > UINT32_RANGE) {
        throw new RangeError(`Máximo no válido: ${max}`);
      }
      const limit = UINT32_RANGE - (UINT32_RANGE % max);
      let value = nextUint32();
      while (value >= limit) value = nextUint32();
      return value % max;
    },
  };
}

/** RNG del juego: usa el generador criptográfico del navegador, que no se puede predecir. */
export function createCryptoRng(): Rng {
  const buffer = new Uint32Array(1);
  return createRng(() => crypto.getRandomValues(buffer)[0]!);
}

/**
 * RNG con semilla (algoritmo mulberry32): la misma semilla da siempre la misma secuencia.
 * Sirve para tests y simulaciones. Es predecible, así que no debe decidir tiradas reales.
 */
export function createSeededRng(seed: number): Rng {
  let state = seed >>> 0;
  return createRng(() => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return (t ^ (t >>> 14)) >>> 0;
  });
}
