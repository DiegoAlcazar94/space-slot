/** Fila que ocupa la línea en cada rueda, de izquierda a derecha (0 es la de arriba). */
export type Payline = readonly number[];

export const PAYLINES: readonly Payline[] = [
  [1, 1, 1],
  [0, 0, 0],
  [2, 2, 2],
  [0, 1, 2],
  [2, 1, 0],
];
