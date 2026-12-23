import { TAU, cos, max, min, sin, type Ctx, type Pt } from './util';

/** parada de gradiente: [posição, cor] */
export type Stop = [number, string];

export function smooth(x: Ctx, p: Pt[]) {
  x.moveTo(p[0][0], p[0][1]);
  for (let i = 1; i < p.length - 1; i++)
    x.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2);
  const e = p[p.length - 1];
  x.lineTo(e[0], e[1]);
}
export function ribbon(
  x: Ctx,
  sp: Pt[],
  wf: (u: number) => number,
  fill: string | CanvasGradient,
  line?: string,
  lw = 1,
) {
  const L: Pt[] = [],
    R: Pt[] = [],
    n = sp.length;
  for (let i = 0; i < n; i++) {
    const a = sp[max(0, i - 1)],
      b = sp[min(n - 1, i + 1)],
      dx = b[0] - a[0],
      dy = b[1] - a[1],
      m = Math.hypot(dx, dy) || 1,
      w = wf(i / (n - 1)) / 2;
    L.push([sp[i][0] - (dy / m) * w, sp[i][1] + (dx / m) * w]);
    R.unshift([sp[i][0] + (dy / m) * w, sp[i][1] - (dx / m) * w]);
  }
  x.beginPath();
  smooth(x, L.concat(R));
  x.closePath();
  x.fillStyle = fill;
  x.fill();
  if (line) {
    x.strokeStyle = line;
    x.lineWidth = lw;
    x.stroke();
  }
}
export const lin = (x: Ctx, a: number, b: number, c: number, d: number, s: Stop[]) => {
  const q = x.createLinearGradient(a, b, c, d);
  s.forEach(([p, k]) => q.addColorStop(p, k));
  return q;
};
export const P2 = (s: string) => new Path2D(s);
export function both(x: Ctx, fn: (s: number) => void) {
  for (const s of [-1, 1]) {
    x.save();
    x.scale(s, 1);
    fn(s);
    x.restore();
  }
}
export function flower(x: Ctx, px: number, py: number, r: number, rot: number, a = '#fff4f6', b = '#f28fb0') {
  x.save();
  x.translate(px, py);
  x.rotate(rot);
  for (let i = 0; i < 5; i++) {
    x.rotate(TAU / 5);
    x.beginPath();
    x.moveTo(0, 0);
    x.bezierCurveTo(-r * 0.62, -r * 0.35, -r * 0.5, -r * 0.95, -r * 0.14, -r);
    x.lineTo(0, -r * 0.84);
    x.lineTo(r * 0.14, -r);
    x.bezierCurveTo(r * 0.5, -r * 0.95, r * 0.62, -r * 0.35, 0, 0);
    x.fillStyle = lin(x, 0, 0, 0, -r, [
      [0, b],
      [0.75, a],
    ]);
    x.fill();
  }
  x.fillStyle = '#e8b44c';
  x.beginPath();
  x.arc(0, 0, r * 0.13, 0, TAU);
  x.fill();
  for (let i = 0; i < 10; i++) {
    x.beginPath();
    x.arc(cos(i * 0.628) * r * 0.3, sin(i * 0.628) * r * 0.3, r * 0.04, 0, TAU);
    x.fill();
  }
  x.restore();
}
