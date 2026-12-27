/**
 * O que a pintura pede ao Phaser em cada quadro. A cena de fundo é pintada em canvas;
 * brilho e fusões ficam por conta do Phaser, e as pétalas do filme são desenhadas em develop.ts.
 */
export interface PetalState {
  time: number;
  count: number;
  /** fração de pétalas carmesins, 0 a 1 */
  red: number;
  wind: number;
  alpha: number;
}

export interface FrameOut {
  petals: PetalState;
  /** fusão que cobre tudo, inclusive as pétalas */
  fade: { color: number; alpha: number };
  bloom: number;
}

export const out: FrameOut = {
  petals: { time: 0, count: 0, red: 0, wind: 1, alpha: 1 },
  fade: { color: 0, alpha: 0 },
  bloom: 0,
};

export function resetFrame(): void {
  out.petals = { time: 0, count: 0, red: 0, wind: 1, alpha: 1 };
  out.fade = { color: 0, alpha: 0 };
  out.bloom = 0;
}

export const petals = (time: number, count: number, red = 0, wind = 1, alpha = 1): void => {
  out.petals = { time, count, red, wind, alpha };
};

/** entre várias fusões no mesmo quadro, vale a mais forte */
export const fade = (color: number, alpha: number): void => {
  if (alpha > out.fade.alpha) out.fade = { color, alpha: Math.min(1, alpha) };
};
