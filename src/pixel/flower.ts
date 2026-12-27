import { sin, type Ctx } from '../art/util';
import { R, glow } from './draw';
import { PETALS_MAX } from '../state/light';

/** A FLOR DE MATSUMAI, 23 por 23 pontos: as pétalas que ela já deu ficam só no contorno. */
export function flower(x: CanvasRenderingContext2D, left: number, doubt: boolean): void {
  const dot = (color: string, X: number, Y: number) => {
    x.fillStyle = color;
    x.fillRect(X, Y, 1, 1);
  };
  x.clearRect(0, 0, 23, 23);
  for (let Y = 0; Y < 23; Y++)
    for (let X = 0; X < 23; X++) {
      const a = X - 11,
        b = Y - 11.5;
      for (let n = 0; n < PETALS_MAX; n++) {
        const turn = (n / PETALS_MAX) * Math.PI * 2 - Math.PI / 2,
          /* ao longo da pétala, e de lado */
          along = a * Math.cos(turn) + b * Math.sin(turn) - 6.4,
          side = -a * Math.sin(turn) + b * Math.cos(turn),
          d = Math.hypot(along / 4.8, side / 3.9);
        if (d > 1) continue;
        const rim = d > 0.72,
          full = n < left;
        if (rim) dot(full ? (doubt ? '#4a4650' : '#8a3a5c') : '#3a3440', X, Y);
        else if (full)
          dot(doubt ? (along > 0 ? '#8b8690' : '#6c6772') : along > 1 ? '#ffd9e6' : '#f59ab8', X, Y);
        else dot('rgba(18,12,20,.72)', X, Y);
      }
      if (Math.hypot(a, b) < 2.4) dot(doubt ? '#b0202c' : left ? '#a8e4ff' : '#4a5664', X, Y);
    }
}

/** pétalas que saem do peito dela e se apagam no braço de quem joga; u: de 0 a 1 */
export function petalsGiven(
  x: Ctx,
  from: { x: number; y: number },
  to: { x: number; y: number },
  u: number,
): void {
  for (let i = 0; i < 22; i++) {
    const k = u * 1.6 - (i / 22) * 0.6;
    if (k <= 0 || k >= 1) continue;
    const X = from.x + (to.x - from.x) * k + sin(k * 9 + i) * 5,
      Y = from.y + (to.y - from.y) * k - sin(k * Math.PI) * (16 + (i % 5) * 4),
      flat = (i + Math.floor(k * 12)) % 2;
    glow(x, X, Y, 9, '255,170,200', 0.3 * (1 - k * 0.5));
    R(x, i % 4 ? '#f59ab8' : '#a8e4ff', X, Y, flat ? 4 : 2, flat ? 2 : 3);
    R(x, '#fff0f4', X, Y, 1, 1);
  }
}
