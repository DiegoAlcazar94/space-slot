/** Velocidad de crucero, en filas por milisegundo. */
export const SPIN_SPEED = 0.024;
/** Tiempo que tarda la rueda en alcanzar esa velocidad. */
export const ACCELERATION_MS = 220;

/** Filas de relleno que recorre la primera rueda, y las que añade cada rueda siguiente. */
export const BASE_FILLER_ROWS = 18;
export const EXTRA_FILLER_ROWS_PER_REEL = 9;

/** Rebote al frenar: cuántas filas se pasa de largo y cuánto tarda en asentarse. */
export const BOUNCE_ROWS = 0.22;
export const BOUNCE_MS = 340;
