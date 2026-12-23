import { TAU, abs, cl, cos, ctxOf, floor, hash, max, sheet, sin, type Ctx } from '../art/util';
import { R, shadow } from './draw';
import { brush, crisp } from './people';

/*
 * AS CRIATURAS VERMELHAS que atacam a vila. O desenho é um só, em três tamanhos: a rastejante,
 * a alta e a gigante. Mude aqui as cores e as proporções.
 */
export type Kind = 'imp' | 'oni' | 'brute';
/** andando, armando o golpe, golpeando, encolhida de dor ou urrando */
export type Mode = 'walk' | 'wind' | 'claw' | 'hurt' | 'roar';

const C = {
  o: '#12040a',
  d: '#3a0912',
  k: '#64101a',
  m: '#981a20',
  l: '#cc3428',
  h: '#ff7a3c',
  y: '#ffe27a',
  b: '#d9bc9a',
  B: '#86644f',
  z: '#1e0408',
};
export const SIZE: Record<Kind, number> = { imp: 1, oni: 1.42, brute: 2.35 };
/** folha de um desenho no tamanho 1, e onde ficam os pés nela */
const W = 78,
  H = 66,
  CX = 34,
  FOOT = 60;
/** quadros de uma passada */
const BEATS = 10;

interface Drawn {
  c: HTMLCanvasElement;
  white?: HTMLCanvasElement;
  /** a figura se desfazendo, em quatro etapas */
  melt: HTMLCanvasElement[];
}
const cache = new Map<string, Drawn>();

function build(kind: Kind, mode: Mode, f: number): HTMLCanvasElement {
  const k = SIZE[kind],
    c = sheet(W * k, H * k),
    x = ctxOf(c),
    { E, P, limb } = brush(() => x, C),
    big = kind !== 'imp',
    giant = kind === 'brute',
    ph = (f / BEATS) * TAU,
    walks = mode === 'walk',
    /* o corpo recua para armar o golpe e se joga para a frente ao dar */
    push = mode === 'wind' ? -3 : mode === 'claw' ? 6 : mode === 'hurt' ? -4 : 0,
    up = big ? 4 : 0,
    bob = walks ? sin(ph * 2) * 0.9 : 0,
    hip: [number, number] = [-5 + push * 0.3, -14 - up * 0.5 + bob],
    chest: [number, number] = [3 + push, -22 - up + bob - (mode === 'roar' ? 2 : 0)],
    head: [number, number] = [
      11 + push * 1.2 - (mode === 'roar' ? 4 : 0) - (big ? 2 : 0),
      -26 - up * 1.4 + bob - (mode === 'wind' ? -1 : mode === 'roar' ? 5 : 0),
    ];
  x.scale(k, k);
  x.translate(CX, FOOT);

  const claws = (X: number, Y: number, a: number, dark: boolean) => {
    const long = giant ? 7.6 : 6.4;
    for (const s of [-0.42, 0, 0.42])
      limb(
        dark ? 'B' : 'b',
        X + cos(a + s) * 1.6,
        Y + sin(a + s) * 1.6,
        0.9,
        X + cos(a + s * 0.7) * long,
        Y + sin(a + s * 0.7) * long,
        0.25,
      );
  };
  const leg = (near: boolean) => {
    const a = ph + (near ? 0 : Math.PI),
      go = walks ? cos(a) * 6.4 : near ? 5 : -4,
      lift = walks ? max(0, sin(a)) * 4.4 : 0,
      fx = hip[0] + 1.5 + go,
      kx = hip[0] + 4.6 + go * 0.5,
      ky = -9.4 - up * 0.3 - lift * 0.7,
      ax = fx - 3.6,
      ay = -4.6 - lift;
    limb(near ? 'm' : 'd', hip[0], hip[1] + 1, 4.4, kx, ky, 3);
    if (near) limb('l', hip[0] - 1, hip[1] - 1.6, 0.8, kx - 0.6, ky - 2.2, 0.7);
    limb(near ? 'k' : 'd', kx, ky, 2.6, ax, ay, 1.7);
    limb(near ? 'm' : 'd', ax, ay, 1.8, fx, -1.4 - lift, 1.8);
    for (const s of [0, 2.4])
      limb(near ? 'b' : 'B', fx + s - 0.6, -1.8 - lift, 1, fx + s + 2.6, -0.4 - lift, 0.4);
  };
  const arm = (near: boolean) => {
    const a = ph + (near ? Math.PI : 0),
      sx = chest[0] + (near ? 0.5 : 3),
      sy = chest[1] + 0.6,
      w = walks ? cos(a) * 4.6 : 0;
    /* cotovelo, mão e para onde as garras apontam */
    let ex = sx - 1 + w * 0.4,
      ey = sy + 7.4,
      hx = sx + 5 + w,
      hy = sy + 13.6 - abs(w) * 0.3,
      turn = 1.1;
    const put = (a0: number, b0: number, a1: number, b1: number, r: number) => {
      ex = sx + a0;
      ey = sy + b0;
      hx = sx + a1;
      hy = sy + b1;
      turn = r;
    };
    if (mode === 'wind' && near) put(-6, -7, -4, -16, -1.9);
    else if (mode === 'claw' && near) put(8, 3, 15, 10, 0.75);
    else if (mode === 'roar') put(near ? -7 : 8, 5, near ? -11 : 14, -1, near ? -2.2 : -0.8);
    else if (mode === 'hurt') put(5, 5, 7, -2, -1.2);
    const thick = big ? 1.25 : 1;
    limb(near ? 'm' : 'd', sx, sy, 3.2 * thick, ex, ey, 2.5 * thick);
    limb(near ? 'k' : 'd', ex, ey, 2.4 * thick, hx, hy, 2.1 * thick);
    if (near) {
      limb('l', sx - 1.4, sy - 0.6, 0.8, ex - 1.2, ey, 0.6);
      /* fendas acesas por baixo da pele */
      limb('h', (ex + hx) / 2 - 1.4, (ey + hy) / 2 - 0.6, 0.45, hx - 0.4, hy - 1, 0.35);
    }
    E(near ? 'm' : 'd', hx, hy, 2.5 * thick, 2.3 * thick);
    claws(hx, hy, turn, !near);
  };

  /* cauda */
  const wag = sin(ph + 1) * 2.4;
  limb('k', hip[0] - 2, hip[1] + 1, 2.4, hip[0] - 10, hip[1] + 4 + wag * 0.4, 1.5);
  limb('k', hip[0] - 10, hip[1] + 4 + wag * 0.4, 1.5, hip[0] - 17, hip[1] - 1 + wag, 0.8);
  P(
    'b',
    [hip[0] - 16, hip[1] - 3 + wag],
    [hip[0] - 23, hip[1] - 5 + wag * 1.3],
    [hip[0] - 16.6, hip[1] + 1.4 + wag],
  );
  arm(false);
  leg(false);

  /* espinhos ao longo das costas */
  for (let i = 0; i < 5; i++) {
    const u = i / 4,
      X = hip[0] - 3 + (chest[0] - hip[0]) * u,
      Y = hip[1] - 4 + (chest[1] - hip[1] - 2) * u,
      long = (big ? 8 : 6) * (0.6 + 0.4 * sin(u * 3));
    P(i % 2 ? 'B' : 'b', [X - 1.8, Y + 1.6], [X - 3 - long * 0.5, Y - long], [X + 1.8, Y]);
  }
  /* tronco curvado, com as costelas à mostra e brasas no peito */
  const wide = big ? 1.18 : 1;
  E('m', hip[0], hip[1], 5.2, 4.8);
  limb('m', hip[0], hip[1], 4.9, chest[0], chest[1], 7 * wide);
  E('m', chest[0], chest[1], 7.6 * wide, 6.6 * wide);
  E('k', chest[0] + 1.6, chest[1] + 2.8, 5.4 * wide, 4.4 * wide);
  limb('k', hip[0] + 1, hip[1] + 2.4, 2.6, chest[0] + 1, chest[1] + 4, 3);
  limb('l', hip[0] - 2, hip[1] - 3.4, 1, chest[0] - 3, chest[1] - 5 * wide, 1.3);
  for (const i of [0, 1, 2])
    limb(
      'd',
      chest[0] - 1 - i * 2,
      chest[1] + 1 + i * 1.6,
      0.45,
      chest[0] + 4.4 - i * 2,
      chest[1] + 3 + i * 1.8,
      0.45,
    );
  limb('h', chest[0] + 2.6, chest[1] - 0.6, 0.8, chest[0] + 0.4, chest[1] + 3.6, 0.5);
  limb('h', chest[0] + 1.4, chest[1] + 1.4, 0.5, chest[0] + 4.6, chest[1] + 2.4, 0.4);
  if (giant) limb('y', chest[0] + 2.4, chest[1], 0.4, chest[0] + 0.8, chest[1] + 3, 0.3);
  leg(true);

  /* cabeça: chifres, focinho e presas */
  const [a, b] = head,
    gape = mode === 'roar' ? 5 : mode === 'claw' || mode === 'wind' ? 3.4 : 1.6;
  limb('m', chest[0] + 2, chest[1] - 2, 4, a - 2, b + 1, 3.6);
  const horn = (dx: number, dark: boolean) => {
    const L = giant ? 1.35 : big ? 1.15 : 0.85;
    limb(dark ? 'B' : 'b', a + dx, b - 3.6, 1.8, a + dx - 4 * L, b - 9 * L, 1.3);
    limb(dark ? 'B' : 'b', a + dx - 4 * L, b - 9 * L, 1.3, a + dx - 1.4 * L, b - 14.4 * L, 0.3);
  };
  horn(3, true);
  P('z', [a + 1, b], [a + 8, b + 0.4], [a + 7, b + 3 + gape], [a, b + 3 + gape * 0.7]);
  P(
    'k',
    [a - 2, b + 2],
    [a + 1, b + 2.4 + gape * 0.6],
    [a + 7.6, b + 2.4 + gape],
    [a + 6.4, b + 4.4 + gape],
    [a - 1, b + 4.6 + gape * 0.5],
  );
  E('m', a, b - 0.6, 5.4, 4.8);
  P('m', [a + 1, b - 4], [a + 6, b - 2.6], [a + 9.6, b - 0.4], [a + 9, b + 2], [a + 1, b + 2.2]);
  limb('l', a - 3, b - 4, 1, a + 3, b - 4.2, 0.8);
  limb('l', a + 4, b - 2.4, 0.6, a + 8.4, b - 0.6, 0.5);
  for (const i of [0, 1, 2]) {
    P('b', [a + 3 + i * 2.4, b + 1.8], [a + 4.6 + i * 2.4, b + 1.8], [a + 3.8 + i * 2.4, b + 4]);
    P('b', [a + 3 + i * 2, b + 3 + gape], [a + 4.4 + i * 2, b + 3 + gape], [a + 3.7 + i * 2, b + 1 + gape]);
  }
  horn(0, false);
  /* olho em brasa */
  P('h', [a + 0.6, b - 2.8], [a + 5.4, b - 1], [a + 4.6, b + 0.2], [a + 1, b - 0.6]);
  limb('y', a + 2, b - 1.5, 0.6, a + 4.2, b - 0.7, 0.4);
  arm(true);
  crisp(c, C);
  return c;
}

function drawn(kind: Kind, mode: Mode, f: number): Drawn {
  const key = `${kind}${mode}${f}`;
  let d = cache.get(key);
  if (!d) cache.set(key, (d = { c: build(kind, mode, f), melt: [] }));
  return d;
}
function copy(c: HTMLCanvasElement, change: (x: Ctx) => void): HTMLCanvasElement {
  const out = sheet(c.width, c.height),
    x = ctxOf(out);
  x.drawImage(c, 0, 0);
  change(x);
  return out;
}

export interface Stance {
  /** 1 olha para a direita, -1 para a esquerda */
  s: number;
  mode: Mode;
  /** passos dados, em voltas completas */
  step?: number;
  z?: number;
  /** clarão de quem acabou de apanhar */
  white?: boolean;
  /** quanto já saiu do chão, de 0 a 1 */
  out?: number;
  /** quanto já se desfez, de 0 a 1 */
  melt?: number;
}

/** desenha a criatura com os pés em (X, Y) */
export function beast(x: Ctx, kind: Kind, X: number, Y: number, o: Stance): void {
  const k = SIZE[kind],
    { z = 0, out = 1, melt = 0 } = o,
    d = drawn(kind, o.mode, o.mode === 'walk' ? floor(cl((o.step ?? 0) % 1) * BEATS) % BEATS : 0),
    { width: w, height: h } = d.c;
  let c = d.c;
  if (melt > 0) {
    const n = Math.min(3, floor(melt * 4));
    c = d.melt[n] ??= copy(d.c, (q) => {
      for (let j = 0; j < h; j += 2)
        for (let i = 0; i < w; i += 2) if (hash(i, j) < 0.18 + n * 0.24) q.clearRect(i, j, 2, 2);
    });
  } else if (o.white)
    c = d.white ??= copy(d.c, (q) => {
      q.globalCompositeOperation = 'source-in';
      q.fillStyle = '#ffe9d2';
      q.fillRect(0, 0, w, h);
    });
  if (out > 0.3 && melt < 0.5)
    shadow(x, X, Y - 1, max(4, 13 - z * 0.04) * k, max(1.4, 4 - z * 0.012) * k, 0.4);
  x.save();
  x.translate(Math.round(X), Math.round(Y - z));
  if (out < 1) {
    /* sobe de dentro da terra: o que está abaixo do chão não aparece */
    x.beginPath();
    x.rect(-W * k, -H * k * 1.4, W * 2 * k, H * k * 1.4);
    x.clip();
    x.translate(0, Math.round((1 - out) * 48 * k));
  }
  x.scale(o.s, 1);
  x.drawImage(c, Math.round(-CX * k), Math.round(-FOOT * k));
  x.restore();
}

/** os olhos, que brilham por cima da noite */
export function eyes(x: Ctx, kind: Kind, X: number, Y: number, s: number, t: number): void {
  const k = SIZE[kind],
    up = (kind === 'imp' ? 27.4 : 33) * k,
    ahead = (kind === 'imp' ? 14 : 12) * k;
  R(x, '#ff6a2c', X + s * ahead - 2 * k, Y - up, 4 * k, max(1, k));
  if (t % 3 > 0.1) R(x, '#ffe9a0', X + s * (ahead + 0.6 * k) - k, Y - up, max(1, 2 * k), max(1, k * 0.7));
}

/** fenda acesa por onde elas saem; u de 0, fechada, a 1, aberta */
export function rift(x: Ctx, X: number, Y: number, size: number, u: number, t: number): void {
  if (u <= 0.02) return;
  const w = 17 * size * u,
    h = Math.ceil(5 * size * u);
  for (let j = -h; j <= h; j++) {
    const half = w * Math.sqrt(max(0, 1 - (j / h) ** 2)) + hash(j, floor(X)) * 3 * u;
    R(x, '#1a0408', X - half - 1, Y + j, half * 2 + 2, 1);
    R(x, abs(j) < h * 0.4 ? '#ff7a3c' : '#a81c1c', X - half * 0.78, Y + j, half * 1.56, 1);
    if (abs(j) < h * 0.2) R(x, '#ffd070', X - half * 0.4, Y + j, half * 0.8, 1);
  }
  for (let i = 0; i < 7; i++) {
    const a = i * 0.9 + X,
      v = (t * 1.6 + hash(i, 3)) % 1;
    R(x, i % 2 ? '#ff7a3c' : '#6b2a1c', X + cos(a) * w * 0.8, Y - v * 20 * size * u + sin(a) * h, 2, 2);
  }
}

/** pinta adiantado os desenhos, um por vez, para não travar na hora do ataque */
export function* breed(): Generator<void> {
  for (const kind of ['imp', 'oni', 'brute'] as const) {
    /* a gigante quase não anda: basta um quadro */
    for (let f = 0; f < BEATS; f++)
      if (kind !== 'brute' || f === 2) {
        drawn(kind, 'walk', f);
        yield;
      }
    for (const mode of ['wind', 'claw', 'hurt', 'roar'] as const) {
      drawn(kind, mode, 0);
      yield;
    }
  }
}
