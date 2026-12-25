import { TAU, abs, cl, cos, ctxOf, floor, hash, min, sheet, sin, type Ctx } from '../art/util';
import { RED, eave, lattice, noren, plaster, ridge, tiled } from './cityHouses';
import {
  DARK,
  INK,
  OAK,
  PALE,
  R,
  TREE,
  cloud,
  form,
  glow,
  rim,
  sakuraTree,
  shadow,
  turned,
  wood,
  type Tones,
} from './draw';
import { STONE } from './dream';
import { ripple, vapor } from './land';
import { person, type Facing, type Who } from './people';
import { chochin } from './village';

/*
 * PEÇAS DO VALE DAS TERMAS: a hospedaria de três andares, bordos de outono, bambus, estátuas, macacos na água
 * quente, quem toma banho e o gêiser.
 */

/** o sinal das termas: três fios de vapor sobre a água */
export function onsen(x: Ctx, X: number, Y: number, c: string): void {
  for (const a of [-4, 0, 4])
    for (let j = 0; j < 7; j++) R(x, c, X + a + (floor(j / 2) % 2), Y - 6 + j - (a ? 0 : 1), 1, 1);
  for (let i = -6; i <= 6; i++) R(x, c, X + i, Y + 2 + floor(3.4 * Math.sqrt(1 - (i / 6.6) ** 2)), 1, 2);
}

/** a hospedaria: madeira escura, varandas vermelhas e janelas de papel acesas */
export function inn(x: Ctx, X: number, base: number, w: number): void {
  const mid = X + w / 2;
  shadow(x, mid + 12, base, w / 2 + 22, 11, 0.44);
  /* de cima para baixo: o telhado de cada andar cobre o pé do andar de cima */
  for (const [foot, wide, h, roof, over] of [
    [base - 152, w * 0.6, 48, 52, 40],
    [base - 76, w - 18, 54, 27, 34],
    [base, w, 56, 24, 36],
  ] as const) {
    const a = floor(mid - wide / 2);
    plaster(x, a, foot - h, floor(wide), h, ['#4a2e20', '#6a4630', '#8a6242', '#a67c56', '#c09a70']);
    const n = floor(wide / 40),
      step = wide / n;
    for (let i = 0; i < n; i++) {
      if (foot === base && abs(i - (n - 1) / 2) < 1) continue;
      lattice(x, floor(a + step * (i + 0.5)) - 14, foot - h + 15, 28, h - 30, 7, DARK);
    }
    for (let i = 0; i <= n; i++) wood(x, floor(a + (wide - 5) * (i / n)), foot - h, 5, h, DARK, i + foot);
    eave(x, a, foot - h, floor(wide), 13);
    if (foot < base) {
      /* a varanda */
      for (let i = 0; i < wide; i += 8) R(x, i % 16 ? RED[1]! : RED[2]!, a + i, foot - 13, 3, 13);
      for (const [j, c] of [
        [-15, RED[3]!],
        [-14, RED[2]!],
        [-13, INK],
      ] as const)
        R(x, c, a - 4, foot + j, wide + 8, 1);
    }
    tiled(x, mid, foot - h - roof + 8, floor(wide) + over, roof, roof > 40 ? 0.62 : 0.88);
    if (roof > 40) ridge(x, mid, foot - h - roof + 2, floor((wide + over) * 0.62) + 6);
  }
  /* a entrada, com o pano azul e o sinal das termas */
  R(x, INK, mid - 25, base - 45, 50, 45);
  for (let j = 0; j < 44; j++)
    R(x, ['#7a4626', '#b87a3a', '#e8b860'][min(2, j >> 4)]!, mid - 24, base - 44 + j, 48, 1);
  noren(x, mid - 25, base - 45, 50, 26, '#23507a');
  form(x, mid - 10, base - 43, 20, 18, ['#c8bda0', '#f0e8d4'], (u, v) =>
    Math.hypot(u, v * 2 - 1) > 1 ? -1 : 0.9 - v * 0.4,
  );
  onsen(x, mid, base - 36, '#a83224');
  form(x, mid - 32, base - 3, 64, 7, STONE, (_, v) => 0.9 - v * 0.5);
  for (const s of [-1, 1]) {
    chochin(x, mid + s * 36, base - 44);
    chochin(x, mid + s * (w / 2 - 14), base - 46);
  }
  /* a grande tabuleta */
  wood(x, mid - 36, base - 100, 72, 17, PALE, 5);
  rim(x, mid - 36, base - 100, 72, 17);
  for (const a of [-24, 24]) onsen(x, mid + a, base - 93, '#8a2f24');
  for (let i = 0; i < 4; i++) {
    R(x, INK, mid - 13 + i * 7, base - 96, 5, 1);
    R(x, INK, mid - 11 + i * 7, base - 97, 1, 10);
    R(x, INK, mid - 13 + i * 7, base - 91 + (i % 2), 5, 1);
  }
}

const HUES: Tones[] = [
  ['#2e0c14', '#6a1a1c', '#a63022', '#d8582c', '#f6a04c'],
  ['#3a1a0e', '#7c3a18', '#bc6424', '#e6943a', '#fccb72'],
  ['#3e260e', '#7c5418', '#b88426', '#e2b440', '#fbe486'],
];
const maples = new Map<number, HTMLCanvasElement>();
/** o bordo de outono: a mesma copa cheia das cerejeiras, em vermelho, laranja ou ouro */
export function maple(kind: number): HTMLCanvasElement {
  const known = maples.get(kind);
  if (known) return known;
  const c = sheet(TREE.w, TREE.h),
    x = ctxOf(c),
    T = HUES[kind % 3]!.map((s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)));
  x.drawImage(sakuraTree(kind % 4), 0, 0);
  const d = x.getImageData(0, 0, c.width, c.height),
    p = d.data;
  for (let i = 0; i < p.length; i += 4) {
    const r = p[i]!,
      g = p[i + 1]!;
    /* o tronco é quase cinza: só a copa muda de cor */
    if (p[i + 3]! < 40 || r - g < 24) continue;
    const X = (i / 4) % c.width,
      Y = floor(i / 4 / c.width),
      q = T[cl(floor(((r * 0.4 + g * 0.6) / 255) * 6.4 - 0.9 + ((X + Y) % 2) * 0.4), 0, 4)]!;
    p.set([q[0]!, q[1]!, q[2]!], i);
  }
  x.putImageData(d, 0, 0);
  maples.set(kind, c);
  return c;
}

const CANE: Tones = ['#1f3a26', '#35602f', '#5a8a3e', '#8fb85a', '#cfe08e'];
const canes = new Map<number, HTMLCanvasElement>();
/** touceira de bambu, 72 por 140 */
export function bamboo(kind: number): HTMLCanvasElement {
  const known = canes.get(kind);
  if (known) return known;
  const c = sheet(72, 140),
    x = ctxOf(c);
  for (let n = 0; n < 7; n++) {
    const a = 14 + n * 7 + floor(hash(n, kind) * 4),
      top = 8 + floor(hash(n, kind + 9) * 34),
      lean = (hash(n, kind + 4) - 0.5) * 16,
      foot = 134 - floor(hash(n, 7) * 6);
    for (let j = top; j < foot; j++) {
      const X = a + lean * (1 - (j - top) / (foot - top)) ** 2,
        knot = (j - top) % 17;
      R(x, INK, X - 1, j, 6, 1);
      R(x, knot === 0 ? CANE[4]! : knot === 1 ? CANE[0]! : CANE[3]!, X, j, 1, 1);
      R(x, knot === 0 ? CANE[4]! : knot === 1 ? CANE[0]! : CANE[2]!, X + 1, j, 2, 1);
      R(x, knot === 0 ? CANE[3]! : CANE[1]!, X + 3, j, 1, 1);
    }
  }
  /* folhas finas, em leque, do alto até a metade */
  for (let i = 0; i < 190; i++) {
    const X = 6 + hash(i, kind + 11) * 60,
      Y = 4 + hash(i, kind + 12) ** 1.4 * 84,
      s = i % 2 ? 1 : -1,
      T = CANE[1 + floor(hash(i, 13) * 3.6)]!;
    for (let k = 0; k < 7; k++) R(x, k > 5 ? CANE[0]! : T, X + s * k, Y + k * 0.7, 2, k < 4 ? 2 : 1);
  }
  canes.set(kind, c);
  return c;
}

/** tapume de bambu amarrado, entre um banho e outro */
export function screen(x: Ctx, X: number, base: number, w: number): void {
  shadow(x, X + w / 2 + 6, base, w / 2 + 6, 5);
  for (let i = 0; i * 5 < w; i++) {
    const up = 44 + floor(hash(i, X) * 4);
    for (const [k, c] of ['#8a7440', '#c0a864', '#a48c50', '#6a5630'].entries())
      R(x, c, X + i * 5 + k, base - up, 1, up);
    R(x, INK, X + i * 5 + 4, base - up, 1, up);
    R(x, '#e4d08c', X + i * 5, base - up, 4, 1);
    for (const j of [14, 30]) R(x, '#6a5630', X + i * 5, base - j - (i % 3) * 3, 4, 1);
  }
  for (const j of [38, 10]) {
    R(x, INK, X - 2, base - j - 1, w + 4, 5);
    R(x, '#7a5c34', X - 2, base - j, w + 4, 3);
    for (let i = 6; i < w; i += 22) R(x, '#2a1c18', X + i, base - j - 1, 2, 5);
  }
}

/** estatueta de pedra, com o paninho vermelho no pescoço */
export function jizo(x: Ctx, X: number, base: number, k = 0): void {
  shadow(x, X + 2, base, 9, 3);
  turned(x, X, base - 5, 16, 5, STONE, () => 0.95);
  turned(x, X, base - 17, 12, 13, STONE, (v) => 0.74 + v * 0.26);
  turned(x, X, base - 26, 11, 11, STONE, (v) => sin(0.3 + v * 2.5));
  form(x, X - 5, base - 17, 11, 6, RED, (u, v) => (abs(u) > 1 - v * 0.5 ? -1 : 0.8 - v * 0.4));
  R(x, '#2a2830', X - 3, base - 21, 2, 1);
  R(x, '#2a2830', X + 2, base - 21, 2, 1);
  if (k % 2) form(x, X - 6, base - 28, 13, 5, RED, (u, v) => (abs(u) > 0.6 + v * 0.5 ? -1 : 0.85 - v * 0.4));
}

/** baldes de madeira e toalhas dobradas */
export function buckets(x: Ctx, X: number, base: number): void {
  shadow(x, X + 8, base, 18, 5);
  for (const [a, b] of [
    [0, 0],
    [15, 1],
    [7, -9],
  ] as const) {
    turned(x, X + a, base + b - 10, 13, 10, PALE, (v) => 1 - v * 0.18);
    R(x, '#8a5a2c', X + a - 6, base + b - 6, 12, 1);
    R(x, '#5a3a20', X + a - 4, base + b - 10, 9, 2);
  }
  for (let i = 0; i < 3; i++) R(x, i % 2 ? '#c8d8e4' : '#f4f0e6', X + 24, base - 3 - i * 3, 11, 2);
}

const FUR: Tones = ['#3a2a24', '#5e463a', '#86695a', '#ae9080', '#d4bca8'];
/** macaco da montanha, de cara vermelha; wet: só do peito para cima, dentro da água */
export function monkey(x: Ctx, X: number, Y: number, t: number, s: number, wet: boolean): void {
  const dip = wet ? Math.round(sin(t * 0.9 + X) * 0.8) : 0,
    y = Y + dip,
    nap = sin(t * 0.7 + X * 2) > -0.3;
  if (!wet) {
    shadow(x, X, Y, 11, 4);
    turned(x, X, y - 15, 17, 15, FUR, (v) => 0.66 + v * 0.34);
    for (const a of [-6, 5]) turned(x, X + a, y - 5, 7, 5, FUR, () => 0.95);
  } else turned(x, X, y - 8, 17, 8, FUR, (v) => 0.72 + v * 0.28);
  const top = y - (wet ? 21 : 28);
  for (const a of [-7, 7]) turned(x, X + a, top + 5, 5, 5, ['#a8503c', '#d07860'], () => 0.95);
  turned(x, X, top, 15, 14, FUR, (v) => sin(0.35 + v * 2.4));
  form(x, X - 5 + s, top + 4, 10, 9, ['#a04434', '#cc6a50', '#e88e70'], (u, v) =>
    Math.hypot(u, v * 2 - 1) > 1.04 ? -1 : 0.86 - v * 0.4,
  );
  for (const a of [-3, 2]) R(x, '#1c1014', X + a + s, top + 7, 2, nap ? 1 : 2);
  R(x, '#6a2418', X - 1 + s, top + 10, 2, 1);
  if (!wet) return;
  R(x, 'rgba(230,250,244,.75)', X - 9, y, 18, 1);
  ripple(x, X - 12, y + 2, 24, 0.4 + 0.2 * sin(t * 2 + X));
}

/** quem toma banho: só a cabeça para fora da água, com a toalhinha dobrada em cima */
export function bather(
  x: Ctx,
  who: Who,
  X: number,
  Y: number,
  t: number,
  facing: Facing,
  talking = false,
): void {
  const y = Y + Math.round(sin(t * 0.8 + X) * 0.8);
  x.save();
  x.beginPath();
  x.rect(X - 24, y - 44, 48, 44);
  x.clip();
  person(x, who, X, y + 34, { facing, t: t + X, ghost: true, talking });
  x.restore();
  R(x, 'rgba(232,250,246,.8)', X - 9, y, 18, 1);
  ripple(x, X - 13, y + 2, 26, 0.42 + 0.2 * sin(t * 1.7 + X));
}

/** poça de lama que borbulha */
export function mud(x: Ctx, X: number, Y: number, r: number, t: number): void {
  form(x, X - r, Y - r * 0.55, r * 2, r * 1.1, ['#4a4038', '#6e6254', '#958772', '#bcae94'], (u, v, i, j) =>
    Math.hypot(u, v * 2 - 1) > 1 ? -1 : cl(0.56 + (cloud(i, j, 6, 3) - 0.5) * 0.6 - v * 0.2, 0, 0.99),
  );
  for (let i = 0; i < 4; i++) {
    const u = (t * 0.7 + hash(i, X)) % 1,
      a = X + (hash(i, 2) - 0.5) * r * 1.2,
      b = Y + (hash(i, 3) - 0.5) * r * 0.6,
      q = 1 + floor(u * 4);
    if (u < 0.86) turned(x, a, b - q, q * 2, q * 1.6, ['#8a7c66', '#d8ccb0'], (v) => sin(0.3 + v * 2.4));
    else
      for (let k = 0; k < 8; k++)
        R(x, '#d8ccb0', a + cos((k / 8) * TAU) * 6, b + sin((k / 8) * TAU) * 3, 1, 1);
  }
}

/** de quanto em quanto tempo o gêiser sobe, quanto dura e a que altura chega */
const EVERY = 12;
const LASTS = 4.4;
const HIGH = 118;
/** força do jato agora, de 0 a 1 */
export function spout(t: number): number {
  const u = (t % EVERY) - (EVERY - LASTS);
  if (u < 0) return 0;
  return cl(u / 0.5) * cl((LASTS - u) / 1.2) * (0.88 + 0.12 * sin(t * 17));
}
export function geyser(x: Ctx, X: number, Y: number, t: number): void {
  const k = spout(t);
  if (k > 0) {
    const high = HIGH * k;
    glow(x, X, Y - high * 0.6, 74, '190,240,240', 0.3 * k);
    for (let j = 0; j < high; j += 2) {
      const u = j / high,
        w = 5 + u * 15 + 2 * sin(j * 0.3 - t * 22);
      R(x, '#7cc4c8', X - w / 2, Y - j, w, 2);
      R(x, '#c8f0ec', X - w / 2 + 1, Y - j, w * 0.62, 2);
      R(x, '#ffffff', X - w * 0.24, Y - j, w * 0.3, 2);
    }
    /* a água se abre no alto e cai em volta */
    for (let i = 0; i < 90; i++) {
      const u = (t * (0.7 + hash(i, 1) * 0.5) + hash(i, 2)) % 1,
        side = (hash(i, 3) - 0.5) * 96 * k;
      R(
        x,
        i % 3 ? '#d8f6f2' : '#8ed0d0',
        X + side * u,
        Y - high * (0.9 + 0.3 * sin(u * Math.PI)) * (1 - u * u),
        i % 4 ? 1 : 2,
        i % 3 ? 2 : 3,
      );
    }
  }
  for (let i = 0; i < 12; i++) {
    const u = (t * 0.22 + i / 12) % 1;
    vapor(
      x,
      X + sin(u * 6 + i) * 7 + u * 26,
      Y - u * (46 + HIGH * k),
      4 + u * (9 + 9 * k),
      (0.36 + 0.3 * k) * sin(u * Math.PI),
      i,
      '240,246,244',
    );
  }
}

/** folhas de bordo no vento, em volta do ponto que a câmera mostra */
export function leaves(x: Ctx, t: number, cx: number, cy: number): void {
  const W = 900,
    H = 620,
    turn = (n: number, size: number) => ((n % size) + size) % size;
  for (let i = 0; i < 64; i++) {
    const X = cx - W / 2 + turn(hash(i, 1) * W + t * (12 + hash(i, 4) * 16) + sin(t * 1.3 + i) * 9 - cx, W),
      Y = cy - H / 2 + turn(hash(i, 2) * H + t * (15 + hash(i, 3) * 14) - cy, H),
      f = floor(t * 5 + i) % 4,
      T = HUES[i % 3]!;
    R(x, T[2]!, X, Y, f === 1 ? 2 : 3, f % 2 ? 3 : 2);
    R(x, T[4]!, X + (f > 1 ? 1 : 0), Y, 1, 1);
    if (f === 2) R(x, T[3]!, X - 1, Y + 1, 5, 1);
  }
}
export const LEAF = HUES.map((T) => [T[1]!, T[2]!, T[3]!] as const);

/** pedra de meditação: uma laje gasta, com uma corda sagrada em volta e duas velas; f: quadro das chamas */
export function seat(x: Ctx, X: number, Y: number, f: number): void {
  shadow(x, X + 3, Y, 30, 9, 0.4);
  /* a pedra em pé, atrás, com um círculo gravado */
  form(x, X - 14, Y - 42, 28, 32, STONE, (u, v, i, j) =>
    Math.abs(u) ** 3 > 0.35 + v * 0.7
      ? -1
      : cl(0.72 - u * 0.24 - v * 0.3 + (hash(i >> 1, j >> 1) - 0.5) * 0.2, 0, 0.99),
  );
  for (let i = 0; i < 40; i++) {
    const a = (i / 44) * Math.PI * 2 - 1.2;
    R(x, i % 5 ? '#8fdcff' : '#e8f8ff', X + Math.cos(a) * 7, Y - 28 + Math.sin(a) * 7, 1, 1);
  }
  /* a laje */
  form(x, X - 24, Y - 15, 48, 15, STONE, (u, v, i, j) => {
    const q = u * u + (v * 2 - 1) ** 2 * 0.9;
    return q > 1 ? -1 : cl((v < 0.6 ? 0.86 : 0.34) - q * 0.12 + (hash(i >> 1, j) - 0.5) * 0.18, 0, 0.99);
  });
  for (let i = 0; i < 16; i++)
    R(x, i % 3 ? '#55703c' : '#7f9a50', X - 22 + hash(i, 41) * 42, Y - 6 + hash(i, 42) * 4, 2, 1);
  /* a corda de palha e as tiras de papel */
  for (let i = -21; i <= 21; i++) {
    const y = Y - 5 + Math.sqrt(1 - (i / 23) ** 2) * 4;
    R(x, i % 4 ? '#c9a860' : '#8a6c38', X + i, y, 1, 3);
    if (i % 11 === 0) {
      R(x, '#f0e8d8', X + i, y + 3, 2, 3);
      R(x, '#c8bca8', X + i + 1, y + 6, 2, 2);
    }
  }
  for (const [s, k] of [
    [-1, 0],
    [1, 2],
  ] as const) {
    const a = X + s * 30;
    R(x, '#d8ccb4', a - 1, Y - 9, 3, 7);
    R(x, '#8a7a68', a - 2, Y - 2, 5, 2);
    R(x, '#ffb84a', a - 1, Y - 13 - ((f + k) % 2), 3, 4);
    R(x, '#fff2c0', a, Y - 12, 1, 2);
  }
}

/** couros esticados e armas penduradas, na parede da cabana */
export function trophies(x: Ctx, X: number, base: number): void {
  shadow(x, X + 20, base, 26, 5);
  for (const a of [0, 40]) wood(x, X + a, base - 52, 4, 52, OAK, a);
  wood(x, X - 4, base - 52, 52, 4, OAK, 3);
  /* máscaras partidas de Yurais */
  for (const [a, s] of [
    [12, 1],
    [30, -1],
  ] as const) {
    R(x, '#2a1c18', X + a, base - 48, 1, 9);
    form(x, X + a - 7, base - 40, 15, 16, ['#3c0c10', '#7a1a1c', '#b83a2c', '#e87850'], (u, v) =>
      abs(u) > 1 - v * v * 0.6 || (u * s > 0.35 && v > 0.6) ? -1 : cl(0.85 - v * 0.5 - u * 0.2, 0, 0.99),
    );
    for (const e of [-4, 2]) R(x, '#140608', X + a + e, base - 34, 3, 2);
    for (const e of [-6, 5]) {
      R(x, INK, X + a + e, base - 46, 3, 7);
      R(x, '#e4d4b0', X + a + e, base - 45, 2, 5);
    }
  }
  /* a lança encostada */
  for (let j = 0; j < 62; j++) R(x, j % 9 ? '#6a4226' : '#a8582c', X + 50 - j * 0.16, base - j, 3, 1);
  form(x, X + 37, base - 76, 8, 17, ['#53525f', '#b0b2c0', '#ffffff'], (u, v) =>
    abs(u) > v * 1.2 || abs(u) > 1.5 - v ? -1 : 0.9 - abs(u) * 0.5,
  );
}
