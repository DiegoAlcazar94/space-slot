import type { TextStyleOptions } from 'pixi.js';

export function boldText(fontSize: number, fill: number, letterSpacing = 0): TextStyleOptions {
  return {
    fontFamily: 'Trebuchet MS, Arial, sans-serif',
    fontWeight: 'bold',
    fontSize,
    fill,
    letterSpacing,
  };
}

const numberFormat = new Intl.NumberFormat('es-ES', { useGrouping: true });

export function formatCredits(amount: number): string {
  return numberFormat.format(amount);
}

export function formatSpins(spins: number): string {
  return Number.isFinite(spins) ? String(spins) : '∞';
}
