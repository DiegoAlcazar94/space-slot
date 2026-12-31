/** Velocidad de crucero, en filas por milisegundo: 15 símbolos por segundo, que aún se distinguen. */
export const SPIN_SPEED = 0.015;
/** Tiempo que tarda la rueda en alcanzar esa velocidad. */
export const ACCELERATION_MS = 300;

/**
 * Filas de relleno que recorre la primera rueda, y las que añade cada rueda siguiente. Con estos
 * valores paran a los 2,4, 3,2 y 4 segundos, al ritmo de una máquina de salón.
 */
export const BASE_FILLER_ROWS = 26;
export const EXTRA_FILLER_ROWS_PER_REEL = 12;

/** Rebote al frenar: cuántas filas se pasa de largo y cuánto tarda en asentarse. */
export const BOUNCE_ROWS = 0.22;
export const BOUNCE_MS = 340;

/** Premio, en veces la apuesta de línea, a partir del cual la última rueda se hace esperar. */
export const TENSION_MIN_PAY = 100;
/** Filas que añade la última rueda en ese caso. */
export const TENSION_EXTRA_ROWS = 4;
/** Filas finales que recorre despacio: primero frena y después sigue a velocidad lenta. */
export const TENSION_SLOW_ROWS = 14;
export const TENSION_BRAKE_ROWS = 5;
export const TENSION_SPEED = 0.006;
