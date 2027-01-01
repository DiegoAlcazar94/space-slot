import { Container, Graphics } from 'pixi.js';
import type { Art } from '../art/loadArt';
import { CELEBRATIONS, type BannerLevel, type WinLevel } from '../config/celebration';
import { DESIGN_WIDTH } from '../config/layout';
import { BigWinBanner } from './BigWinBanner';
import { CoinShower } from './CoinShower';
import type { ScreenLayout } from './screenLayout';

const TITLES: Readonly<Record<BannerLevel, string>> = {
  big: '¡GRAN PREMIO!',
  mega: '¡MEGA PREMIO!',
  epic: '¡PREMIO ÉPICO!',
};
/** Centro de las ruedas, en unidades de diseño. */
const REELS_CENTER_Y = 410;
const VEIL_ALPHA = 0.6;
const FADE_MS = 250;

/** Monedas y cartel por encima de todo el juego. Un premio normal solo lanza unas monedas. */
export class WinCelebration extends Container {
  private readonly veil = new Graphics().rect(0, 0, 1, 1).fill(0x05030f);
  private readonly coins: CoinShower;
  private readonly banner: BigWinBanner;
  private sceneScale = 1;
  /** Quien tenga activado «reducir movimiento» ve el contador y el cartel, sin monedas. */
  private readonly reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  constructor(art: Art, onTap: () => void) {
    super();
    this.coins = new CoinShower(art);
    this.banner = new BigWinBanner(art);
    this.banner.eventMode = 'none';
    this.veil.alpha = 0;
    this.veil.eventMode = 'none';
    this.veil.cursor = 'pointer';
    this.veil.on('pointertap', onTap);
    this.addChild(this.veil, this.coins, this.banner);
  }

  start(level: WinLevel): void {
    this.throwCoins(level);
    if (level === 'normal') return;
    this.banner.open(TITLES[level], level);
    // Con el cartel abierto, un toque en cualquier sitio lo adelanta y no llega a los botones.
    this.veil.eventMode = 'static';
  }

  /** Cartel para avisos que no son el premio de una línea, como las tiradas gratis o el bote. */
  announce(title: string, amount: number, withCoins: boolean): void {
    if (withCoins) this.throwCoins('epic');
    this.banner.open(title, withCoins ? 'epic' : 'big');
    this.banner.setAmount(amount);
    this.veil.eventMode = 'static';
  }

  setAmount(credits: number): void {
    if (this.banner.visible) this.banner.setAmount(credits);
  }

  private throwCoins(level: WinLevel): void {
    if (this.reducedMotion.matches) return;
    const { burstCoins, rainPerSecond } = CELEBRATIONS[level];
    this.coins.burst(burstCoins, this.banner.x, this.banner.y);
    this.coins.rain(rainPerSecond);
  }

  stopRain(): void {
    this.coins.rain(0);
  }

  /** Cierra el cartel. Las monedas que siguen en el aire terminan de caer solas. */
  stop(): void {
    this.stopRain();
    this.banner.close();
    this.veil.eventMode = 'none';
  }

  update(deltaMS: number): void {
    const target = this.banner.visible ? VEIL_ALPHA : 0;
    const step = (VEIL_ALPHA * deltaMS) / FADE_MS;
    this.veil.alpha += Math.max(-step, Math.min(step, target - this.veil.alpha));
    this.coins.update(deltaMS);
    this.banner.update(deltaMS, this.sceneScale, this.reducedMotion.matches);
  }

  layout(screenWidth: number, screenHeight: number, { x, y, scale }: ScreenLayout['scene']): void {
    this.sceneScale = scale;
    this.veil.scale.set(screenWidth, screenHeight);
    this.coins.layout(screenWidth, screenHeight, scale);
    this.banner.position.set(x + (DESIGN_WIDTH / 2) * scale, y + REELS_CENTER_Y * scale);
  }
}
