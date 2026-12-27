import { fill } from './effects';
import { out, resetFrame } from './frame';
import { PET } from './petals';
import { H, W, g } from './surface';
import { TAU, abs, cl, cos, lerp, sin, ss } from './util';

function ripple(x: number, y: number, u: number, a: number) {
  for (let i = 0; i < 3; i++) {
    const v = u - i * 0.16;
    if (v <= 0 || v >= 1) continue;
    g.globalAlpha = a * (1 - v) * (1 - i * 0.25);
    g.strokeStyle = '#ffb3c8';
    g.lineWidth = H * 0.0022;
    g.beginPath();
    g.ellipse(x, y, H * 0.5 * v, H * 0.13 * v, 0, 0, TAU);
    g.stroke();
  }
  g.globalAlpha = 1;
}

/** Portão: a mesma pétala que encerra a cutscene cai sobre água escura. */
export function paintGate(t: number): void {
  resetFrame();
  g.setTransform(1, 0, 0, 1, 0, 0);
  fill('#050103', 1);
  const m = t % 6,
    u = cl(m / 2.8),
    y = lerp(-0.05, 0.56, u) * H,
    x = W / 2 + sin(u * 6.28) * H * 0.1 * (1 - u * 0.4),
    s = H * 0.05,
    a = 1 - ss(4.6, 5.8, m),
    q = g.createRadialGradient(W / 2, H * 0.56, 0, W / 2, H * 0.56, H * 0.6);
  q.addColorStop(0, 'rgba(140,16,48,.28)');
  q.addColorStop(1, 'rgba(60,4,20,0)');
  g.fillStyle = q;
  g.fillRect(0, 0, W, H);
  ripple(W / 2, H * 0.565, (m - 2.75) / 2.9, 0.8);
  /* a pétala e o reflexo dela */
  for (const f of [-1, 1]) {
    g.save();
    g.translate(x, f > 0 ? y : H * 1.135 - y);
    g.scale(1, f * (u < 1 ? 0.5 + 0.5 * abs(cos(t * 1.4)) : 0.42));
    g.rotate(sin(u * 6 + 0.8) * 0.9 + u * 2);
    g.globalAlpha = a * (f > 0 ? 1 : 0.16 * u);
    g.drawImage(PET[0]!, -s / 2, -s / 2, s, s);
    g.restore();
  }
  out.bloom = 0.3;
}
