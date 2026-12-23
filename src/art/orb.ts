import { TAU, abs, cos, floor, hash, lerp, max, min, pow, sin, ss, type Ctx, type Pt } from './util';
import { ribbon } from './shapes';

export const OY = 190,
  OR = 34;

export function orb(x: Ctx, t: number, a: number, pulse: number) {
  if (a <= 0) return;
  x.save();
  x.translate(0, OY);
  x.globalAlpha = a;
  const R = OR * (1 + pulse * 0.05);
  let q = x.createRadialGradient(0, 0, R * 0.7, 0, 0, R * (2.5 + pulse * 0.5));
  q.addColorStop(0, 'rgba(255,30,45,.7)');
  q.addColorStop(0.3, 'rgba(190,8,32,.26)');
  q.addColorStop(1, 'rgba(120,0,20,0)');
  x.fillStyle = q;
  x.beginPath();
  x.arc(0, 0, R * 3.1, 0, TAU);
  x.fill();
  /* fumaça que tenta escapar e é puxada de volta */
  for (let i = 0; i < 26; i++) {
    const cyc = (t * (0.16 + hash(i, 1) * 0.14) + hash(i, 2)) % 1,
      A = i * 2.4 + t * 0.35,
      ext = R * (0.25 + hash(i, 3) * 0.95) * sin(cyc * 3.14),
      len = 0.9 + hash(i, 4) * 1.1,
      sp: Pt[] = [];
    for (let k = 0; k <= 10; k++) {
      const u = k / 10,
        b = A + u * len,
        r = R * 0.95 + ext * pow(u, 1.6) + sin(u * 7 + t * 2 + i) * R * 0.035 * u;
      sp.push([cos(b) * r, sin(b) * r]);
    }
    x.globalAlpha = a * sin(cyc * 3.14);
    ribbon(
      x,
      sp,
      (u: number) => (2.2 + hash(i, 5) * 4) * pow(1 - u, 0.8) + 0.1,
      i % 3 ? 'rgba(20,0,7,.8)' : 'rgba(235,30,52,.65)',
    );
  }
  x.globalAlpha = a;
  x.save();
  x.beginPath();
  x.arc(0, 0, R, 0, TAU);
  x.clip();
  q = x.createRadialGradient(0, R * 0.1, 0, 0, 0, R);
  q.addColorStop(0, '#050002');
  q.addColorStop(0.55, '#1c0208');
  q.addColorStop(0.85, '#7c0619');
  q.addColorStop(1, '#f0283c');
  x.fillStyle = q;
  x.fillRect(-R, -R, R * 2, R * 2);
  for (let i = 0; i < 15; i++) {
    const sp: Pt[] = [],
      r0 = R * (0.2 + hash(i, 2) * 0.78),
      A = i * 2.4 + t * (0.35 + hash(i, 4) * 0.5);
    for (let k = 0; k <= 8; k++) {
      const u = k / 8,
        b = A + u * 2.2,
        r = r0 * (1 - u * 0.42);
      sp.push([cos(b) * r, sin(b) * r * 0.9]);
    }
    ribbon(
      x,
      sp,
      (u: number) => (1.4 + hash(i, 6) * 4.4) * sin(u * 3.1) + 0.1,
      ['rgba(224,24,48,.42)', 'rgba(8,0,3,.75)', 'rgba(130,4,28,.55)'][i % 3],
    );
  }
  /* os males: rostos ocos que surgem e somem */
  for (let i = 0; i < 5; i++) {
    const v = max(0, sin(t * 0.8 + i * 1.257)),
      X = cos(i * 2.5 + t * 0.12) * R * 0.5,
      Y = sin(i * 2.5 + t * 0.12) * R * 0.44,
      k = R * 0.2;
    x.save();
    x.translate(X, Y);
    x.rotate(sin(t * 0.4 + i) * 0.35);
    x.globalAlpha = a * v * 0.8;
    q = x.createRadialGradient(0, 0, 0, 0, 0, k * 1.45);
    q.addColorStop(0, 'rgba(236,52,62,.75)');
    q.addColorStop(1, 'rgba(150,0,24,0)');
    x.fillStyle = q;
    x.fillRect(-k * 2, -k * 2, k * 4, k * 4);
    x.fillStyle = '#0a0003';
    x.beginPath();
    x.ellipse(-k * 0.34, -k * 0.2, k * 0.19, k * 0.3, 0.25, 0, TAU);
    x.ellipse(k * 0.34, -k * 0.2, k * 0.19, k * 0.3, -0.25, 0, TAU);
    x.fill();
    x.beginPath();
    x.ellipse(0, k * 0.55, k * 0.21, k * (0.24 + 0.16 * v), 0, 0, TAU);
    x.fill();
    x.restore();
  }
  x.restore();
  x.strokeStyle = 'rgba(255,92,92,.9)';
  x.lineWidth = 1.1;
  x.beginPath();
  x.arc(0, 0, R, 0, TAU);
  x.stroke();
  x.fillStyle = 'rgba(255,214,210,.6)';
  x.beginPath();
  x.ellipse(-R * 0.42, -R * 0.56, R * 0.25, R * 0.09, -0.7, 0, TAU);
  x.fill();
  x.restore();
}

/* a esfera gira em torno dela. z>0 = na frente do corpo, z<0 = atrás. Em t=47.9 ela passa bem à frente do peito. */
export function orbit(t: number, rx: number, cy: number) {
  const a = (TAU * (t - 47.9)) / 5.2,
    z = cos(a);
  return { x: sin(a) * rx, y: cy + z * rx * 0.2 + sin(a) * rx * 0.07, z, k: 1 + z * 0.16 };
}
export interface OrbState {
  t: number;
  /** raio horizontal e altura do giro */
  rx: number;
  cy: number;
  /** opacidade */
  orbA: number;
  pulse?: number;
}
export function orbiting(x: Ctx, o: OrbState, back: boolean) {
  const P = orbit(o.t, o.rx, o.cy);
  /* rastro de fumaça: só o trecho que está deste lado do corpo */
  for (let m = 0; m < 9; m++) {
    let run: { p: Pt; f: number }[] = [];
    const off = hash(m, 2) * 2 - 1,
      wd = 1.6 + hash(m, 5) * 4.6,
      len = 20 + floor(hash(m, 7) * 22);
    const flush = () => {
      if (run.length > 3) {
        const n = run.length;
        x.globalAlpha = o.orbA * 0.8;
        ribbon(
          x,
          run.map((q) => q.p),
          (u: number) => {
            const v = u * (n - 1),
              a = min(n - 2, floor(v)),
              b = v - a;
            return wd * lerp(run[a].f, run[a + 1].f, b) + 0.05;
          },
          m % 3 ? 'rgba(24,0,8,.7)' : 'rgba(230,30,52,.65)',
        );
      }
      run = [];
    };
    for (let i = 0; i <= len; i++) {
      const u = i / len,
        q = orbit(o.t - i * 0.045, o.rx, o.cy);
      if (q.z < 0 === back)
        run.push({
          p: [
            q.x + sin(i * 0.35 - o.t * 3 + m * 2) * 5 * u,
            q.y + off * OR * 0.85 * (1 - u * 0.5) + sin(i * 0.42 - o.t * 3.4 + m) * 13 * u,
          ],
          f: q.k * pow(sin(3.1416 * pow(u, 0.55)), 0.9) * ss(0, 0.3, abs(q.z)),
        });
      else flush();
    }
    flush();
  }
  x.globalAlpha = 1;
  if (P.z < 0 === back) {
    x.save();
    x.translate(P.x, P.y);
    x.scale(P.k, P.k);
    x.translate(0, -OY);
    orb(x, o.t, o.orbA, o.pulse || 0);
    x.restore();
  }
}
