import type { Sign } from '../art/places';
import { TAU, cl, ctxOf, lerp, mk, type Ctx } from '../art/util';
import type { Mover } from '../state/radar';

/* OS DESENHOS DO MAPA: traços lisos, sem pontos, nítidos em qualquer tamanho. */
export const GOLD = '#f2c766';
export const BLUE = '#7fd0ff';
const INK = '#140d14';

/** desenhos de 24 por 24 */
const SIGNS: Record<Sign, string> = {
  house: 'M2 12 12 3l10 9h-3v8h-5v-6h-4v6H5v-8z',
  shrine: 'M2 4q10 3 20 0v4H2zM5 10h14v2H5zM6 8h3v13H6zM15 8h3v13h-3z',
  well: 'M12 2c4 6 7 9 7 13a7 7 0 0 1-14 0c0-4 3-7 7-13z',
  shop: 'M4 9h4V7a4 4 0 0 1 8 0v2h4l1 12H3zM10 9h4V7a2 2 0 0 0-4 0z',
  field: 'M11 21V9h2v12zM12 2l3 4-3 5-3-5zM6 21v-8h2v8zM7 7l2 4-2 4-2-4zM16 21v-8h2v8zM17 7l2 4-2 4-2-4z',
  blades: 'M3 3h4l14 14-4 4L3 7zM21 3v4L7 21l-4-4L17 3z',
  anvil: 'M2 7h15q1 3 5 3v1q-6 1-8 4l3 5H6l3-5Q7 11 2 7z',
  heal: 'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',
  gate: 'M2 4h20v3H2zM4 9h7v12H4zM13 9h7v12h-7z',
  pick: 'M2 10Q12-1 22 10l-2 1q-4-4-6.500-4.500V22h-3V6.500Q8 7 4 11z',
  castle: 'M3 21V7h4v4h2V3h6v8h2V7h4v14h-7v-6h-4v6z',
  grave: 'M6 19V9a6 6 0 0 1 12 0v10h3v3H3v-3z',
  boat: 'M2 14h20l-4 7H6zM11 2h2v11h-2zM14 4l6 8h-6z',
  fire: 'M12 1c1 6 7 8 7 14a7 7 0 0 1-14 0c0-3 3-5 3-8 2 1 2 3 2 3 2-2 2-5 2-9z',
  tree: 'M12 2a5 5 0 0 1 5 5 5 5 0 0 1-2 9.500h-2V22h-2v-5.500H9A5 5 0 0 1 7 7a5 5 0 0 1 5-5z',
  bridge: 'M1 14Q12 3 23 14v5h-4q-7-9-14 0H1z',
  shield: 'M12 2l9 3q0 12-9 17Q3 17 3 5z',
};
const paths = new Map<Sign, Path2D>();
/** medalhão escuro com o desenho de um lugar; r é o raio, em pontos da tela */
export function seal(x: Ctx, X: number, Y: number, r: number, sign: Sign): void {
  let p = paths.get(sign);
  if (!p) paths.set(sign, (p = new Path2D(SIGNS[sign])));
  x.save();
  x.translate(X, Y);
  x.beginPath();
  x.arc(0, 0, r, 0, TAU);
  x.fillStyle = 'rgba(24,15,22,.86)';
  x.fill();
  x.lineWidth = r * 0.15;
  x.strokeStyle = '#d2a65c';
  x.stroke();
  const k = (r * 1.18) / 24;
  x.scale(k, k);
  x.translate(-12, -12);
  x.fillStyle = '#ffeecb';
  x.fill(p, 'evenodd');
  x.restore();
}

/** losango que pulsa: é ali que a missão continua */
export function beacon(
  x: Ctx,
  X: number,
  Y: number,
  r: number,
  color: string,
  t: number,
  ring = color,
): void {
  const wave = (t * 0.8) % 1;
  x.save();
  x.translate(X, Y);
  x.globalAlpha = 0.75 * (1 - wave);
  x.beginPath();
  x.arc(0, 0, r * (1 + wave * 1.7), 0, TAU);
  x.lineWidth = r * 0.24;
  x.strokeStyle = ring;
  x.stroke();
  x.globalAlpha = 1;
  x.shadowColor = color;
  x.shadowBlur = r * 1.6;
  x.beginPath();
  x.moveTo(0, -r * 1.2);
  x.lineTo(r, 0);
  x.lineTo(0, r * 1.2);
  x.lineTo(-r, 0);
  x.closePath();
  x.fillStyle = color;
  x.fill();
  x.shadowBlur = 0;
  x.lineWidth = r * 0.3;
  x.strokeStyle = INK;
  x.stroke();
  x.restore();
}
/** seta na beirada: o ponto está mais longe, para aquele lado */
export function pointer(x: Ctx, X: number, Y: number, turn: number, r: number, color: string): void {
  x.save();
  x.translate(X, Y);
  x.rotate(turn);
  x.beginPath();
  x.moveTo(r * 1.15, 0);
  x.lineTo(-r * 0.75, r * 0.95);
  x.lineTo(-r * 0.3, 0);
  x.lineTo(-r * 0.75, -r * 0.95);
  x.closePath();
  x.lineJoin = 'round';
  x.lineWidth = r * 0.55;
  x.strokeStyle = INK;
  x.stroke();
  x.fillStyle = color;
  x.fill();
  x.restore();
}
export function foe(x: Ctx, X: number, Y: number, r: number, t: number): void {
  x.save();
  x.shadowColor = '#ff3a26';
  x.shadowBlur = r * (2 + Math.sin(t * 6));
  x.beginPath();
  x.arc(X, Y, r, 0, TAU);
  x.fillStyle = '#ff5140';
  x.fill();
  x.shadowBlur = 0;
  x.lineWidth = r * 0.45;
  x.strokeStyle = '#3a0a0a';
  x.stroke();
  x.restore();
}
/** o portal azul: um anel oval que respira */
export function gateway(x: Ctx, X: number, Y: number, r: number, t: number): void {
  x.save();
  x.translate(X, Y);
  x.shadowColor = '#3fa8ff';
  x.shadowBlur = r * (1.3 + 0.4 * Math.sin(t * 2.4));
  for (const [k, w, c] of [
    [1, 0.5, '#0f3566'],
    [1, 0.26, '#6fcbff'],
    [0.5, 0.2, '#e6f7ff'],
  ] as const) {
    x.beginPath();
    x.ellipse(0, 0, r * 0.72 * k, r * k, 0, 0, TAU);
    x.lineWidth = r * w;
    x.strokeStyle = c;
    x.stroke();
  }
  x.restore();
}

const ANGLE = { right: 0, down: TAU / 4, left: TAU / 2, up: -TAU / 4 };
let turn = 0;
/** para onde se olha: gira macio, em vez de pular de um lado para o outro */
export function heading({ vx, vy, facing }: Mover, dt: number): number {
  const goal = Math.hypot(vx, vy) > 12 ? Math.atan2(vy, vx) : ANGLE[facing],
    gap = Math.atan2(Math.sin(goal - turn), Math.cos(goal - turn));
  return (turn += gap * (1 - Math.exp(-dt * 14)));
}
/** quem joga: uma ponta de flecha com um facho de luz à frente */
export function hero(x: Ctx, X: number, Y: number, r: number, angle: number, paper = false): void {
  x.save();
  x.translate(X, Y);
  x.rotate(angle);
  /* no papel antigo, uma seta vermelha, sem o facho */
  if (paper) x.globalAlpha = 0;
  const beam = x.createRadialGradient(0, 0, 0, 0, 0, r * 5);
  beam.addColorStop(0, 'rgba(255,244,210,.55)');
  beam.addColorStop(1, 'rgba(255,244,210,0)');
  x.beginPath();
  x.moveTo(0, 0);
  x.arc(0, 0, r * 5, -0.5, 0.5);
  x.closePath();
  x.fillStyle = beam;
  x.fill();
  x.globalAlpha = 1;
  x.beginPath();
  x.moveTo(r * 1.35, 0);
  x.lineTo(-r * 0.95, r);
  x.lineTo(-r * 0.45, 0);
  x.lineTo(-r * 0.95, -r);
  x.closePath();
  x.lineJoin = 'round';
  x.lineWidth = r * 0.6;
  x.strokeStyle = paper ? '#fdf3d6' : INK;
  x.stroke();
  const steel = x.createLinearGradient(0, -r, 0, r);
  steel.addColorStop(0, '#ffffff');
  steel.addColorStop(0.5, '#ffe9b8');
  steel.addColorStop(1, '#e2a94a');
  x.fillStyle = paper ? '#a5241c' : steel;
  x.fill();
  x.restore();
}

/** a luz da hora: de noite, o mapa também escurece e azula */
export function dusk(x: Ctx, w: number, h: number, k: number, fire: boolean): void {
  if (k <= 0.01 && !fire) return;
  const [r, g, b] = fire ? [255, 146, 116] : [112, 124, 190],
    u = fire ? 1 : cl(k) * 0.9;
  x.save();
  x.globalCompositeOperation = 'multiply';
  x.fillStyle = `rgb(${[r, g, b].map((c) => Math.round(lerp(255, c, u))).join()})`;
  x.fillRect(0, 0, w, h);
  x.restore();
}

/** flor de cerejeira, no pé da moldura */
function blossom(x: Ctx, X: number, Y: number, r: number): void {
  x.save();
  x.translate(X, Y);
  for (let i = 0; i < 5; i++) {
    x.save();
    x.rotate((i / 5) * TAU);
    x.beginPath();
    x.moveTo(0, 0);
    x.bezierCurveTo(-r * 0.75, -r * 0.4, -r * 0.5, -r * 1.15, 0, -r * 0.88);
    x.bezierCurveTo(r * 0.5, -r * 1.15, r * 0.75, -r * 0.4, 0, 0);
    const p = x.createLinearGradient(0, 0, 0, -r);
    p.addColorStop(0, '#c4506c');
    p.addColorStop(1, '#ffdbe2');
    x.lineWidth = r * 0.26;
    x.strokeStyle = INK;
    x.stroke();
    x.fillStyle = p;
    x.fill();
    x.restore();
  }
  x.beginPath();
  x.arc(0, 0, r * 0.2, 0, TAU);
  x.fillStyle = '#ffe28e';
  x.fill();
  x.restore();
}

let frame: { size: number; c: HTMLCanvasElement } | undefined;
/** a largura da moldura, em relação ao tamanho todo */
export const RIM = 0.072;
/** folga em volta da moldura: o N e a flor passam um pouco dela */
export const PAD = 0.036;
/** a moldura de latão, com marcas de bússola; pintada uma vez para cada tamanho */
export function bezel(size: number): HTMLCanvasElement {
  if (frame?.size === size) return frame.c;
  const c = mk(size, size),
    x = ctxOf(c),
    m = size / 2,
    out = m - size * PAD,
    edge = size * RIM,
    ring = (r: number, w: number, color: string | CanvasGradient) => {
      x.beginPath();
      x.arc(m, m, r, 0, TAU);
      x.lineWidth = w;
      x.strokeStyle = color;
      x.stroke();
    };
  /* a borda do mapa some na sombra da moldura */
  const shade = x.createRadialGradient(m, m, out * 0.66, m, m, out - edge);
  shade.addColorStop(0, 'rgba(12,7,14,0)');
  shade.addColorStop(0.72, 'rgba(12,7,14,.12)');
  shade.addColorStop(1, 'rgba(12,7,14,.66)');
  x.beginPath();
  x.arc(m, m, out - edge, 0, TAU);
  x.fillStyle = shade;
  x.fill();
  /* um reflexo de vidro no alto */
  const glass = x.createLinearGradient(0, m - out + edge, 0, m);
  glass.addColorStop(0, 'rgba(255,250,235,.2)');
  glass.addColorStop(1, 'rgba(255,250,235,0)');
  x.beginPath();
  x.ellipse(m, m - out * 0.38, out * 0.66, out * 0.42, 0, 0, TAU);
  x.fillStyle = glass;
  x.fill();
  /* latão: a luz vem de cima, à esquerda */
  const brass = x.createConicGradient(-2.4, m, m);
  for (const [k, color] of [
    [0, '#ffe9b4'],
    [0.14, '#c08d43'],
    [0.32, '#6d4a22'],
    [0.5, '#b98842'],
    [0.6, '#e8c27a'],
    [0.76, '#7c5628'],
    [0.9, '#d3a559'],
    [1, '#ffe9b4'],
  ] as const)
    brass.addColorStop(k, color);
  const mid = out - edge * 0.5;
  ring(mid, edge, INK);
  ring(mid, edge * 0.66, brass);
  ring(mid, edge * 0.3, '#2a1a1c');
  /* as marcas: longas a cada 30 graus */
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * TAU,
      long = i % 6 === 0,
      half = edge * (long ? 0.15 : 0.07);
    x.beginPath();
    x.moveTo(m + Math.cos(a) * (mid - half), m + Math.sin(a) * (mid - half));
    x.lineTo(m + Math.cos(a) * (mid + half), m + Math.sin(a) * (mid + half));
    x.lineWidth = size * (long ? 0.007 : 0.004);
    x.strokeStyle = long ? '#ffe2a0' : '#a97f42';
    x.stroke();
  }
  /* cravos a leste e a oeste, o norte no alto e a flor embaixo */
  for (const X of [m - mid, m + mid]) {
    const r = edge * 0.52,
      g = x.createRadialGradient(X - r * 0.3, m - r * 0.35, 0, X, m, r);
    g.addColorStop(0, '#fff3cc');
    g.addColorStop(0.5, '#cf9d50');
    g.addColorStop(1, '#5e3f1d');
    x.beginPath();
    x.arc(X, m, r, 0, TAU);
    x.fillStyle = g;
    x.fill();
    x.lineWidth = size * 0.008;
    x.strokeStyle = INK;
    x.stroke();
  }
  const n = edge * 0.86;
  x.beginPath();
  x.arc(m, m - mid + n * 0.12, n, 0, TAU);
  x.fillStyle = '#7e2822';
  x.fill();
  x.lineWidth = size * 0.012;
  x.strokeStyle = '#e8c27a';
  x.stroke();
  x.fillStyle = '#fff0cf';
  x.font = `700 ${n * 1.35}px 'Shippori Mincho', serif`;
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillText('N', m, m - mid + n * 0.16);
  blossom(x, m, m + mid - edge * 0.12, edge * 0.95);
  frame = { size, c };
  return c;
}
