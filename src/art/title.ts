import { fill, halo, sunbeams } from './effects';
import { figure } from './figure';
import { fade, out, petals, resetFrame } from './frame';
import { PET } from './petals';
import { H, W, g } from './surface';
import { TAU, abs, cl, cos, lerp, max, pow, sin, ss, type Ctx } from './util';
import { world } from './world';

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

/** Tela de entrada. px e py são a posição suavizada do mouse, de -1 a 1; leaving, segundos desde "Novo jogo". */
export function paintTitle(t: number, px: number, py: number, leaving: number): void {
  resetFrame();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
  const tall = W < H,
    X = (tall ? 0.5 : 0.71) * W,
    hor = H * (tall ? 0.5 : 0.64),
    sunY = tall ? 0.22 : 0.3,
    hw = max(X, W - X);
  g.save();
  g.translate(X - hw, 0);
  world(g, hw * 2, H, { cx: px * 0.9, cz: 200 + t * 1.1, ch: 12 + py * 0.5, hor, t, sunY });
  g.restore();
  sunbeams(X, hor - H * sunY, t, 0.8);
  const view = tall ? max(1000, (H / W) * 640) : 1010,
    sy = H * (tall ? 0.4 : 0.5) + sin(t * 0.9) * H * 0.006,
    k = H / view;
  halo(sy - 250 * k, H * (tall ? 0.21 : 0.27), t, 0.85, 0, X);
  figure({
    t,
    uy: 340,
    sx: X - px * H * 0.012,
    sy: sy + 10 * k,
    view,
    eyes: 1 - 0.94 * Math.exp(-pow(((t % 5.3) - 2.6) / 0.09, 2)),
    look: px * 2.4,
    glow: 0.25,
    fit: false,
  });
  /* véu que dá leitura ao título */
  const q = tall ? g.createLinearGradient(0, H * 0.5, 0, H * 0.8) : g.createLinearGradient(0, 0, W * 0.56, 0),
    V = (a: number) => `rgba(255,241,238,${a})`;
  q.addColorStop(tall ? 1 : 0, V(tall ? 0.8 : 0.4));
  q.addColorStop(tall ? 0.45 : 0.5, V(tall ? 0.5 : 0.22));
  q.addColorStop(tall ? 0 : 1, V(0));
  g.fillStyle = q;
  g.fillRect(0, 0, W, H);
  petals(t, 150);
  out.bloom = 0.28;
  out.motes = 1;
  if (leaving >= 0) fade(0xfff1ee, ss(0.2, 1.5, leaving));
}

export const REVEAL = 2.6;

/** A onda da pétala abre o mundo: tudo preto, menos uma elipse que cresce. */
export function paintReveal(x: Ctx, w: number, h: number, since: number): void {
  const u = ss(0, 2.5, since),
    R = Math.hypot(w, h) * 1.05 * u * u,
    cy = h * 0.565,
    flat = lerp(0.3, 1, u);
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.clearRect(0, 0, w, h);
  x.fillStyle = '#050103';
  x.globalAlpha = 1;
  x.beginPath();
  x.rect(0, 0, w, h);
  x.ellipse(w / 2, cy, R, R * flat, 0, 0, TAU, true);
  x.fill('evenodd');
  x.strokeStyle = '#ffd3df';
  for (let i = 0; i < 3; i++) {
    const z = max(0, R - i * h * 0.035);
    x.globalAlpha = (1 - u) * (0.9 - i * 0.25);
    x.lineWidth = h * 0.004;
    x.beginPath();
    x.ellipse(w / 2, cy, z, z * flat, 0, 0, TAU);
    x.stroke();
  }
  x.globalAlpha = 1;
}
