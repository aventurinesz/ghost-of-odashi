import { ctxOf, mk, TAU, cl, cos, hash, lerp, min, mix, pow, sin, ss, type Pt } from './util';
import { ribbon } from './shapes';
import { H, W, g } from './surface';

export const fill = (c: string, a: number) => {
  if (a <= 0) return;
  g.globalAlpha = cl(a);
  g.fillStyle = c;
  g.fillRect(0, 0, W, H);
  g.globalAlpha = 1;
};
export function halo(y: number, r: number, t: number, a: number, red: number, X = W / 2) {
  g.save();
  g.translate(X, y);
  g.globalAlpha = a;
  for (let i = 0; i < 48; i++) {
    const b = (i / 48) * TAU + t * 0.03,
      l = r * (i % 2 ? 1.12 : 1.22) * (1 + 0.02 * sin(t * 2 + i));
    g.strokeStyle = mix('#fff3cf', '#ff3a3a', red, 0.75);
    g.lineWidth = H * 0.0018;
    g.beginPath();
    g.moveTo(cos(b) * r * 1.03, sin(b) * r * 1.03);
    g.lineTo(cos(b) * l, sin(b) * l);
    g.stroke();
  }
  g.lineWidth = H * 0.004;
  g.beginPath();
  g.arc(0, 0, r, 0, TAU);
  g.stroke();
  g.lineWidth = H * 0.0014;
  g.beginPath();
  g.arc(0, 0, r * 0.95, 0, TAU);
  g.stroke();
  g.restore();
}
export const beat = (t: number) => {
  const p = (t % 1.5) / 1.5;
  return Math.exp(-pow((p - 0.08) / 0.05, 2)) + 0.6 * Math.exp(-pow((p - 0.28) / 0.05, 2));
};
export function vignette(c: string, a: number) {
  const q = g.createRadialGradient(W / 2, H / 2, min(W, H) * 0.45, W / 2, H / 2, Math.hypot(W, H) * 0.56);
  q.addColorStop(0, 'rgba(0,0,0,0)');
  q.addColorStop(1, `rgba(${c},${a})`);
  g.fillStyle = q;
  g.fillRect(0, 0, W, H);
}

/* os males: fumaça que gira em torno dela e é sugada para a esfera */
export function evils(
  t: number,
  hor: number,
  u: number,
  back: boolean,
  al = ss(48.8, 52, t) * (1 - ss(55.6, 57.4, t)),
  X = W / 2,
  oy = hor - H * 0.17 - (170 * H) / lerp(1150, 1750, u),
) {
  if (al <= 0) return;
  g.save();
  g.translate(X, oy);
  for (let i = 0; i < 54; i++) {
    const c = (t * (0.1 + hash(i, 1) * 0.08) + hash(i, 2)) % 1,
      A = i * 2.4 + t * 0.4 + c * 3.5,
      r = H * (0.62 + hash(i, 3) * 0.3) * pow(1 - c, 1.3) + H * 0.03;
    if (sin(A - 0.5) < 0 !== !!back) continue;
    const sp: Pt[] = [];
    for (let k = 0; k <= 12; k++) {
      const v = k / 12,
        a = A - v * (0.7 + hash(i, 4) * 0.7),
        q = r * (1 + v * 0.28) + sin(v * 8 + t * 2 + i) * H * 0.007;
      sp.push([cos(a) * q * 1.3, sin(a) * q * 0.4 + (hash(i, 5) - 0.5) * H * 0.2 * (1 - c)]);
    }
    g.globalAlpha = sin(c * 3.14) * al;
    ribbon(
      g,
      sp,
      (v: number) => H * (0.003 + hash(i, 6) * 0.009) * sin(v * 3.1) + 0.2,
      i % 4 ? 'rgba(12,0,5,.62)' : 'rgba(230,28,48,.5)',
    );
  }
  g.restore();
}

/* feixes de luz do sol: um leque macio, desenhado uma vez e girado bem devagar */
const beams = (() => {
  const S = 512,
    c = mk(S, S),
    x = ctxOf(c);
  x.translate(S / 2, S / 2);
  for (let i = 0; i < 15; i++) {
    const a = (i / 15) * TAU + hash(i, 5) * 0.3,
      w = 0.05 + hash(i, 8) * 0.09;
    /* várias fatias sobrepostas deixam a borda do feixe suave */
    for (let k = 1; k <= 6; k++) {
      const q = x.createRadialGradient(0, 0, 40, 0, 0, S / 2),
        d = (w * k) / 6;
      q.addColorStop(0, 'rgba(255,246,226,.11)');
      q.addColorStop(0.5, 'rgba(255,232,220,.05)');
      q.addColorStop(1, 'rgba(255,226,226,0)');
      x.fillStyle = q;
      x.beginPath();
      x.moveTo(0, 0);
      x.arc(0, 0, S / 2, a - d, a + d);
      x.fill();
    }
  }
  return c;
})();
export function sunbeams(X: number, Y: number, t: number, a: number) {
  if (a <= 0) return;
  g.save();
  g.globalCompositeOperation = 'screen';
  for (const [dir, k] of [
    [1, 1],
    [-1, 0.7],
  ] as const) {
    const R = H * 0.95 * (k + 0.03 * sin(t * 0.5 + dir));
    g.save();
    g.translate(X, Y);
    g.rotate(t * 0.018 * dir + dir);
    g.globalAlpha = a * (0.75 + 0.25 * sin(t * 0.7 * dir + 1));
    g.drawImage(beams, -R, -R, R * 2, R * 2);
    g.restore();
  }
  g.restore();
}
