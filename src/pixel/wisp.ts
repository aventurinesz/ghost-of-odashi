import { abs, sin, type Ctx } from '../art/util';
import { R, glow } from './draw';

/** a luz que guia: uma chama azul com um rastro de pontos */
export function wisp(
  x: Ctx,
  X: number,
  Y: number,
  t: number,
  trail: readonly { x: number; y: number }[],
): void {
  trail.forEach((p, i) => {
    const u = i / trail.length;
    x.globalAlpha = u * 0.7;
    R(x, i % 3 ? '#5cb4ff' : '#d8f4ff', p.x + sin(i * 2.1 + t * 3) * 3, p.y - 26 + sin(i + t * 2) * 3, 2, 2);
  });
  x.globalAlpha = 1;
  const y = Y - 28 + sin(t * 2.4) * 4;
  glow(x, X, Y, 40, '60,140,255', 0.34);
  glow(x, X, y, 62, '90,170,255', 0.55 + 0.05 * sin(t * 7));
  glow(x, X, y, 20, '230,248,255', 0.9);
  for (let i = -5; i <= 5; i++) {
    const h = (11 - abs(i) * 1.7) * (0.8 + 0.2 * sin(t * 8 + i * 1.6));
    R(x, '#3f9dff', X + i, y - h, 1, h + 5 - abs(i) * 0.8);
    if (abs(i) < 4) R(x, '#9fe2ff', X + i, y - h * 0.62, 1, h * 0.62 + 3 - abs(i) * 0.6);
    if (abs(i) < 2) R(x, '#ffffff', X + i, y - h * 0.3, 1, h * 0.3 + 2);
  }
}
