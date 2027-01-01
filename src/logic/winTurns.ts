import { LINE_TURN_MS } from '../config/celebration';

/**
 * Turnos para enseñar las líneas premiadas: una detrás de otra y, al final, todas juntas.
 * Da una sola vuelta. Con una línea no hay turnos que repartir.
 */
export class WinTurns {
  private elapsed = 0;

  constructor(private readonly lines: number) {}

  /** Posición de la línea a la que le toca, o `null` si se enseñan todas. */
  get current(): number | null {
    return this.isDone ? null : Math.floor(this.elapsed / LINE_TURN_MS);
  }

  get isDone(): boolean {
    return this.lines < 2 || this.elapsed >= this.lines * LINE_TURN_MS;
  }

  /** Avanza el tiempo. Devuelve si ha cambiado lo que hay que enseñar. */
  advance(deltaMS: number): boolean {
    const before = this.current;
    this.elapsed += deltaMS;
    return this.current !== before;
  }

  skip(): void {
    this.elapsed = this.lines * LINE_TURN_MS;
  }
}
