import {
  ACCELERATION_MS,
  BOUNCE_MS,
  BOUNCE_ROWS,
  SPIN_SPEED,
  TENSION_BRAKE_ROWS,
  TENSION_SPEED,
} from '../config/spin';

/** Lo que tarda en frenar de la velocidad de crucero a la lenta. */
const BRAKE_MS = TENSION_BRAKE_ROWS / ((SPIN_SPEED + TENSION_SPEED) / 2);

/** Tiempo hasta la fila en la que deja la velocidad de crucero. */
function cruiseTime(distance: number, slowRows: number): number {
  return (distance - slowRows) / SPIN_SPEED + ACCELERATION_MS / 2;
}

/** Lo que dura el recorrido hasta la fila de destino, sin contar el rebote. */
function travelTime(distance: number, slowRows: number): number {
  const slowTime = slowRows > 0 ? BRAKE_MS + (slowRows - TENSION_BRAKE_ROWS) / TENSION_SPEED : 0;
  return cruiseTime(distance, slowRows) + slowTime;
}

export function spinDuration(distance: number, slowRows = 0): number {
  return travelTime(distance, slowRows) + BOUNCE_MS;
}

/**
 * Filas recorridas tras `elapsed` ms, para un giro de `distance` filas (más largo que la
 * aceleración). Depende solo del tiempo, así que el final es exacto a cualquier frecuencia.
 *
 * `slowRows` son las filas finales que se recorren despacio: 0, o más que la frenada.
 */
export function spinPosition(elapsed: number, distance: number, slowRows = 0): number {
  if (elapsed <= 0) return 0;

  if (elapsed < ACCELERATION_MS) {
    return (SPIN_SPEED * elapsed ** 2) / (2 * ACCELERATION_MS);
  }

  const cruise = cruiseTime(distance, slowRows);
  if (elapsed < cruise) return SPIN_SPEED * (elapsed - ACCELERATION_MS / 2);

  const travel = travelTime(distance, slowRows);
  if (elapsed < travel) {
    const slowing = elapsed - cruise;
    if (slowing >= BRAKE_MS) return distance - (travel - elapsed) * TENSION_SPEED;
    const lostSpeed = ((SPIN_SPEED - TENSION_SPEED) * slowing) / BRAKE_MS;
    return distance - slowRows + (SPIN_SPEED - lostSpeed / 2) * slowing;
  }

  const bounce = Math.min((elapsed - travel) / BOUNCE_MS, 1);
  return distance + BOUNCE_ROWS * Math.sin(Math.PI * bounce) * (1 - bounce);
}
