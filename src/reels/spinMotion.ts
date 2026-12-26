import { ACCELERATION_MS, BOUNCE_MS, BOUNCE_ROWS, SPIN_SPEED } from '../config/spin';

/** Lo que dura el recorrido hasta la fila de destino, sin contar el rebote. */
function travelTime(distance: number): number {
  return distance / SPIN_SPEED + ACCELERATION_MS / 2;
}

export function spinDuration(distance: number): number {
  return travelTime(distance) + BOUNCE_MS;
}

/**
 * Filas recorridas tras `elapsed` ms, para un giro de `distance` filas (más largo que la
 * aceleración). Depende solo del tiempo, así que el final es exacto a cualquier frecuencia.
 */
export function spinPosition(elapsed: number, distance: number): number {
  if (elapsed <= 0) return 0;

  if (elapsed < ACCELERATION_MS) {
    return (SPIN_SPEED * elapsed ** 2) / (2 * ACCELERATION_MS);
  }

  const travel = travelTime(distance);
  if (elapsed < travel) return SPIN_SPEED * (elapsed - ACCELERATION_MS / 2);

  const bounce = Math.min((elapsed - travel) / BOUNCE_MS, 1);
  return distance + BOUNCE_ROWS * Math.sin(Math.PI * bounce) * (1 - bounce);
}
