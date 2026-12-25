import type { Land } from '../game/terrain';
import { TAU, abs, cl, cos, ctxOf, floor, hash, max, min, sheet, sin, type Ctx } from '../art/util';
import { DARK, R, cloud, form, glow, shadow, sway, tone, turned, type Tones, type View } from './draw';
import { STONE, lantern, torii } from './dream';
import type { Box } from './house';
import { bank, dress, pebble, tuft } from './land';
import type { Light } from './night';
import { still, type VillageProp } from './village';

/*
 * NOKORI, ONDE TUDO RESTOU: um pedaço de terra solto num céu que se mexe como tinta na água, com ruínas, árvores
 * retorcidas e coisas que vieram de outro lugar. Por enquanto, muito pequeno.
 */
const SIZE = { w: 760, h: 640 };
/** onde se chega, e onde fica a passagem de volta */
export const NOKORI_START = { x: 380, y: 458 };
/** o que restou, e se pode olhar de perto */
export const RELICS = {
  sino: { x: 196, y: 316 },
  barco: { x: 556, y: 356 },
  pedra: { x: 612, y: 174 },
} as const;
export type Relic = keyof typeof RELICS;

/** manchas de terra: meio e tamanho. A última só se alcança com um salto */
const BLOBS = [
  [380, 330, 236, 132],
  [380, 446, 92, 64],
  [204, 306, 92, 72],
  [606, 174, 92, 58],
] as const;
/** distância até a beirada: negativa em cima da terra */
const edge = (X: number, Y: number): number =>
  min(...BLOBS.map(([x, y, a, b]) => (Math.hypot((X - x) / a, (Y - y) / b) - 1) * min(a, b))) +
  (cloud(X, Y, 27, 4) - 0.5) * 16 +
  (cloud(X, Y, 8, 6) - 0.5) * 6;
export const NOKORI_LAND: Land = {
  ...SIZE,
  ground: (x, y) => (edge(x, y) < -5 ? 'land' : 'gap'),
  rises: [],
};
/** o pátio de pedra do templo que não existe mais */
const yard = (X: number, Y: number): number =>
  min(
    (Math.hypot((X - 380) / 112, (Y - 300) / 62) - 1) * 62,
    max(abs(X - 380) - 22, abs(Y - 400) - 74),
    max(abs(X - 606) - 34, abs(Y - 184) - 20),
  ) +
  (cloud(X, Y, 14, 9) - 0.5) * 18;

const SOIL: Tones = ['#2a2440', '#3d3456', '#54486c', '#6f6184', '#8f80a0'];
const SLAB: Tones = ['#3a3852', '#56546c', '#747288', '#9692a4', '#b8b2bc'];
const CLIFF: Tones = ['#0e0a1e', '#1a1430', '#2a2144', '#3e325a', '#54466e'];
const BLADE: Tones = ['#2c3a56', '#3e5a6e', '#5c8688', '#8cb8a8', '#c4e0c8'];
const BARK: Tones = ['#140e1e', '#241a32', '#3a2c48', '#574662', '#7c6a82'];

let map: HTMLCanvasElement | undefined;
let painting: Generator<void, HTMLCanvasElement> | undefined;
function* paint(): Generator<void, HTMLCanvasElement> {
  const { w, h } = SIZE,
    c = sheet(w, h),
    x = ctxOf(c);
  /* a terra acaba no ar: por baixo dela, pedra e raízes penduradas */
  for (let X = 0; X < w; X++) {
    for (let Y = 40; Y < h - 1; Y++) {
      if (edge(X, Y) >= 0 || edge(X, Y + 1) < 0) continue;
      const deep =
        16 + 58 * cloud(X, Y >> 6, 30, 12) * (0.5 + 0.5 * cloud(X, 2, 7, 13)) + 8 * hash(X >> 1, 4);
      for (let j = 0; j < deep && Y + j < h; j++) {
        const v = j / deep;
        R(
          x,
          tone(CLIFF, cl(0.86 - v * 0.8 + (cloud(X, Y + j, 6, 14) - 0.5) * 0.5, 0, 0.99), X, Y + j),
          X,
          Y + j,
          1,
          1,
        );
      }
      if (hash(X, 21) > 0.93)
        for (let j = 0; j < 30 + hash(X, 22) * 40; j++)
          R(x, j % 5 ? '#3a2c48' : '#6a5678', X + sin(j * 0.16 + X) * 3, Y + j, 1, 1);
    }
    if (X % 24 === 0) yield;
  }
  for (let Y = 0; Y < h; Y++) {
    for (let X = 0; X < w; X++) {
      const d = edge(X, Y);
      if (d >= 0) continue;
      const stone = yard(X, Y) < 0,
        /* lajes tortas, com frestas escuras */
        row = floor((Y + sin(X * 0.05) * 2) / 9),
        col = floor((X + (row % 2) * 8) / 17),
        seam = floor(Y + sin(X * 0.05) * 2) % 9 === 0 || (X + (row % 2) * 8) % 17 === 0,
        lost = hash(col, row) < 0.16,
        soft = cloud(X, Y, 38, 2) * 0.5 + cloud(X, Y, 9, 3) * 0.36 + hash(X, Y) * 0.14,
        rim = d > -4 ? 0.3 : 0;
      R(
        x,
        stone && !lost
          ? seam
            ? '#221d34'
            : tone(SLAB, cl(soft * 0.7 + hash(col, row + 9) * 0.34 + rim, 0, 0.99), X, Y)
          : tone(SOIL, cl(soft + rim, 0, 0.99), X, Y),
        X,
        Y,
        1,
        1,
      );
    }
    if (Y % 10 === 0) yield;
  }
  for (let i = 0; i < 1500; i++) {
    const X = floor(hash(i, 31) * w),
      Y = floor(hash(i, 32) * h);
    if (edge(X, Y) > -8) continue;
    if (yard(X, Y) < 0) {
      if (i % 4 === 0) R(x, '#7a6a94', X, Y, 2, 1);
    } else if (i % 3) tuft(x, X, Y, BLADE, i);
    else pebble(x, X, Y, i, ['#1c1730', '#6c6484', '#aaa2b8']);
  }
  yield;
  return yield* dress(c, {
    props: NOKORI_PROPS,
    takes: (X, Y) => edge(X, Y) < 0,
    dark: 0.36,
    macro: 0.16,
    seed: 51,
  });
}
export function stepNokori(): boolean {
  if (!map) {
    const r = (painting ??= paint()).next();
    if (r.done) map = r.value;
  }
  return !!map;
}
export function nokoriMap(): HTMLCanvasElement {
  while (!stepNokori());
  return map!;
}

/* ---------- as árvores retorcidas ---------- */
const TW = 190,
  TH = 156;
const crooked: (HTMLCanvasElement | undefined)[] = [];
function twisted(kind: number): HTMLCanvasElement {
  const known = crooked[kind];
  if (known) return known;
  const c = sheet(TW, TH),
    x = ctxOf(c),
    ends: [number, number][] = [],
    marks: [number, number, number][] = [],
    side = kind % 2 ? 1 : -1;
  /* cada galho cresce curvando cada vez mais, até se fechar num caracol */
  const grow = (X: number, Y: number, a: number, r: number, long: number, bend: number, forks: number) => {
    for (let i = 0; i < long; i++) {
      const u = i / long;
      a += bend * (0.3 + 2.4 * u * u) + (hash(i >> 2, kind * 7 + floor(X)) - 0.5) * 0.16;
      X += cos(a);
      Y += sin(a);
      marks.push([X, Y, max(1, r * (1 - u * 0.8))]);
      if (forks && i > long * 0.32 && i % floor(long * 0.17) === 0)
        grow(X, Y, a - bend * 24 + (hash(i, kind) - 0.5), r * 0.52, long * 0.62, -bend * 2.3, forks - 1);
    }
    ends.push([X, Y]);
  };
  grow(TW / 2 - side * 8, TH - 8, -1.57 - side * 0.35, 8.5, 86, side * 0.018, 2);
  for (const [X, Y, r] of marks)
    R(x, '#0c0714', X - r - 1, Y - r - 1, r * 2 + 2, min(r * 2 + 2, TH - 5 - Y + r));
  marks.forEach(([X, Y, r], i) => {
    for (let j = -floor(r); j < r; j++)
      R(
        x,
        tone(BARK, cl(0.62 - (j / r) * 0.36 + (hash(i >> 2, j) - 0.5) * 0.3, 0, 0.99), X + j, Y),
        X + j,
        Y - r * 0.5,
        1,
        max(1, r),
      );
  });
  /* raízes que seguram a terra */
  const foot = TW / 2 - side * 8;
  for (const [s, long, drop] of [
    [-1, 19, 0.2],
    [1, 17, 0.24],
    [-1, 13, 0.42],
    [1, 12, 0.46],
  ] as const)
    for (let i = 0; i < long; i++) {
      const thick = 8 * (1 - i / long) + 1,
        X = foot + s * (3 + i),
        Y = TH - 9 - thick * 0.6 + i * drop;
      R(x, '#0c0714', X, Y - 1, 1, thick + 2);
      R(x, i % 5 ? BARK[2]! : BARK[1]!, X, Y, 1, thick);
      R(x, s < 0 ? BARK[4]! : BARK[3]!, X, Y, 1, 1);
    }
  ends.forEach(([X, Y], n) => {
    const T = n % 3 ? ['#1c4a56', '#3c8c88', '#8ed8c0'] : ['#5a1c52', '#a83c80', '#f09cc0'];
    for (let i = 0; i < 16; i++) {
      const a = hash(i, n) * TAU,
        r = 9 * hash(i, n + 30) ** 0.5;
      R(x, T[i % 3]!, X + cos(a) * r, Y + sin(a) * r * 0.7, 2 + (i % 2), 2);
    }
  });
  return (crooked[kind] = c);
}
/** x, pé e desenho */
const TREES: [number, number, number][] = [
  [268, 262, 0],
  [500, 250, 1],
  [128, 300, 2],
  [474, 434, 3],
  [300, 420, 1],
  [548, 172, 0],
  [668, 168, 3],
];

/* ---------- as ruínas ---------- */
function pillar(x: Ctx, X: number, base: number, h: number, k: number): void {
  shadow(x, X + 4, base - 1, 13, 4, 0.4);
  form(x, X - 6, base - h, 12, h, STONE, (u, v, i, j) =>
    v < 0.14 * cloud(i * 3 + k * 40, 1, 7, k) * 2.2
      ? -1
      : cl(
          0.66 -
            (u + 0.35) ** 2 * 0.5 +
            (hash(i >> 1, floor(j / 11) + k) - 0.5) * 0.26 -
            (j % 22 === 0 ? 0.3 : 0),
          0,
          0.99,
        ),
  );
  turned(x, X, base - 8, 20, 8, STONE, () => 0.95);
  R(x, '#6f9a8c', X - 6, base - 12, 4, 3);
}
const PILLARS: [number, number, number][] = [
  [306, 272, 62],
  [348, 256, 84],
  [414, 256, 46],
  [456, 272, 72],
  [312, 338, 26],
  [450, 338, 40],
];
/** um pedaço de parede com janelas de papel rasgado; não segura mais nada */
function wall(x: Ctx, X: number, base: number): void {
  form(x, X, base - 58, 74, 58, DARK, (u, v, i, j) => {
    const top = 0.5 * cloud(i, 3, 17, 5) + 0.12 * hash(i >> 2, 3);
    if (v < top) return -1;
    return cl(0.6 - u * 0.1 + (hash(i >> 3, j) - 0.5) * 0.3, 0, 0.99);
  });
  for (const a of [12, 42])
    for (let j = 0; j < 26; j++)
      for (let i = 0; i < 20; i++) {
        if (cloud(X + a + i, j, 7, 3) > 0.62 || base - 44 + j < base - 58 + 58 * 0.42) continue;
        R(
          x,
          i % 7 === 0 || j % 9 === 0 ? '#2a1c22' : (i + j) % 3 ? '#a89cae' : '#c8bccc',
          X + a + i,
          base - 40 + j,
          1,
          1,
        );
      }
}
function stairs(x: Ctx, X: number, base: number): void {
  for (let n = 5; n >= 0; n--)
    form(x, X + n * 9, base - 12 - n * 9, 34, 12 + n * 9, STONE, (u, v, i, j) =>
      cl((j < 4 ? 0.9 : 0.42) - u * 0.12 + (hash(i >> 2, j >> 1) - 0.5) * 0.24 - v * 0.1, 0, 0.99),
    );
}
function bell(x: Ctx, X: number, base: number): void {
  shadow(x, X + 5, base, 34, 10, 0.5);
  const T: Tones = ['#1c2a2a', '#2f4a44', '#4c7264', '#7ca088', '#b8d0a8'];
  form(x, X - 25, base - 50, 50, 50, T, (u, v, i, j) => {
    const s = u + (v - 0.5) * 0.3,
      p = 0.5 + 0.42 * v ** 0.6;
    if (abs(s) > p || v > 0.9 + 0.1 * cloud(i, 2, 8, 4)) return -1;
    return cl(
      0.66 -
        (s / p + 0.3) ** 2 * 0.44 -
        ([8, 9, 28, 29].includes(j) ? 0.3 : 0) +
        (hash(i >> 1, j >> 1) - 0.5) * 0.16,
      0,
      0.99,
    );
  });
  for (let i = 0; i < 12; i++) R(x, '#d8e0b0', X - 13 + (i % 4) * 7, base - 40 + floor(i / 4) * 4, 2, 2);
  form(x, X - 14, base - 59, 11, 11, T, (u, v) => {
    const d = Math.hypot(u, v * 2 - 1);
    return d > 1 || d < 0.42 ? -1 : 0.6 - u * 0.2;
  });
  /* a terra já o engoliu até a metade */
  for (let i = 0; i < 46; i++)
    R(x, SOIL[1 + (i % 3)]!, X - 28 + hash(i, 5) * 56, base - 5 + hash(i, 6) * 7, 4, 3);
}
function boat(x: Ctx, X: number, base: number): void {
  shadow(x, X + 4, base, 56, 10, 0.46);
  form(
    x,
    X - 54,
    base - 30,
    108,
    30,
    ['#241810', '#3e2a1c', '#5e422a', '#86623e', '#b08a5a'],
    (u, v, i, j) => {
      const rise = 0.42 * u * u;
      if (v < 0.42 - rise || v > 1 - 0.7 * abs(u) ** 3) return -1;
      return cl(0.74 - v * 0.42 + (hash(i >> 4, j >> 2) - 0.5) * 0.24 - (j % 7 === 0 ? 0.26 : 0), 0, 0.99);
    },
  );
  /* por dentro, e a rede molhada jogada na borda */
  for (let i = -40; i <= 40; i++) R(x, '#120b0c', X + i, base - 19 - (i / 40) ** 2 * 7, 1, 5);
  R(x, '#7a5a3a', X - 16, base - 20, 5, 6);
  R(x, '#7a5a3a', X + 18, base - 21, 5, 6);
  for (let i = 0; i < 90; i++) {
    const a = hash(i, 8) * 34,
      b = hash(i, 9) * 22;
    if ((floor(a) + floor(b)) % 4 && (floor(a) - floor(b) + 40) % 4) continue;
    R(x, i % 5 ? '#6f8a9a' : '#cfe8f0', X - 6 + a, base - 22 + b, 1, 2);
  }
  for (let i = 0; i < 52; i++)
    R(x, i % 6 ? '#8a6844' : '#4a3420', X - 48 + i * 1.5, base - 26 - i * 0.62, 2, 2);
}
function stele(x: Ctx, X: number, base: number): void {
  shadow(x, X + 4, base, 24, 7, 0.46);
  form(x, X - 17, base - 62, 34, 58, SLAB, (u, v, i, j) =>
    v < 0.12 * u * u + 0.05 * cloud(i, 1, 6, 2)
      ? -1
      : cl(0.7 - u * 0.22 - v * 0.2 + (hash(i >> 1, j >> 1) - 0.5) * 0.18, 0, 0.99),
  );
  turned(x, X, base - 8, 46, 8, STONE, () => 0.96);
  /* o nome que alguém riscou, muitas vezes, com força */
  for (let n = 0; n < 22; n++) {
    const Y = base - 52 + hash(n, 2) * 36,
      l = 12 + hash(n, 3) * 12,
      s = hash(n, 4) - 0.5;
    for (let i = 0; i < l; i++)
      R(x, i % 5 ? '#1c1730' : '#b45cff', X - l / 2 + i + s * 6, Y + (i - l / 2) * s * 1.5, 1, 2);
  }
}

const pieces = new Map<string, HTMLCanvasElement>();
/** a chama roxa das lanternas daqui */
const VIOLET = ['#8a4ad0', '#c88aff', '#f0d8ff'] as const;
/** um pedaço de cenário pintado numa folha, para tombar ou virar de ponta-cabeça */
function piece(id: 'torii' | 'lantern0' | 'lantern1' | 'rock0' | 'rock1' | 'rock2'): HTMLCanvasElement {
  let c = pieces.get(id);
  if (c) return c;
  c = id === 'torii' ? sheet(140, 104) : id.startsWith('lantern') ? sheet(40, 56) : sheet(64, 60);
  const x = ctxOf(c);
  if (id === 'torii') torii(x, 70, 98);
  else if (id === 'lantern0') lantern(x, 20, 52, 0, VIOLET);
  else if (id === 'lantern1') lantern(x, 20, 52, 0.2, VIOLET);
  else {
    const k = Number(id.at(-1));
    form(x, 6, 8, 52, 46 - k * 8, CLIFF, (u, v, i, j) =>
      v < 0.2 + 0.08 * cloud(i, k, 7, 3) || abs(u) > 0.98 - v * v * (0.86 + 0.3 * (cloud(i, j, 8, k) - 0.5))
        ? -1
        : cl((v < 0.34 ? 1 : 0.7) - v * 0.5 + (hash(i >> 1, j >> 1) - 0.5) * 0.24, 0, 0.99),
    );
  }
  if (id === 'torii') {
    /* o vermelho desbotou */
    x.globalCompositeOperation = 'source-atop';
    x.fillStyle = 'rgba(70,56,104,.42)';
    x.fillRect(0, 0, c.width, c.height);
  }
  pieces.set(id, c);
  return c;
}

const LANTERNS: [number, number][] = [
  [338, 404],
  [424, 396],
  [270, 330],
  [500, 330],
];
export const NOKORI_PROPS: VillageProp[] = [
  ...TREES.map(([X, Y, k]): VillageProp => ({
    base: Y,
    area: [X - TW / 2, Y - TH + 4, TW, TH + 8],
    draw: (x, t) => {
      shadow(x, X + 5, Y - 2, 26, 8, 0.4);
      sway(x, twisted(k), X - TW / 2, Y - TH + 6, t * 0.7, 3);
    },
  })),
  ...PILLARS.map(([X, Y, h], k) => still(Y, [X - 14, Y - h - 4, 34, h + 10], (x) => pillar(x, X, Y, h, k))),
  still(246, [380 - 37 - 4, 180, 84, 72], (x) => wall(x, 343, 246)),
  still(296, [116, 222, 96, 80], (x) => stairs(x, 122, 262)),
  still(RELICS.sino.y, [RELICS.sino.x - 32, RELICS.sino.y - 64, 74, 78], (x) =>
    bell(x, RELICS.sino.x, RELICS.sino.y),
  ),
  still(RELICS.barco.y, [RELICS.barco.x - 60, RELICS.barco.y - 64, 126, 78], (x) =>
    boat(x, RELICS.barco.x, RELICS.barco.y),
  ),
  still(RELICS.pedra.y, [RELICS.pedra.x - 26, RELICS.pedra.y - 68, 60, 80], (x) =>
    stele(x, RELICS.pedra.x, RELICS.pedra.y),
  ),
  /* o torii tombou, mas ainda não terminou de cair */
  {
    base: 418,
    area: [292, 300, 176, 126],
    draw: (x, t) => {
      x.save();
      x.translate(380, 418);
      x.rotate(-0.13 + 0.006 * sin(t * 0.5));
      x.drawImage(piece('torii'), -70, -98);
      x.restore();
    },
  },
  /* lanternas acesas, de ponta-cabeça, que não tocam o chão */
  ...LANTERNS.map(([X, Y], n): VillageProp => ({
    base: Y,
    area: [X - 24, Y - 86, 48, 92],
    draw: (x, t) => {
      const up = 20 + 4 * sin(t * 0.8 + n * 2);
      shadow(x, X, Y, 11, 4, 0.3);
      x.save();
      x.translate(X, Y - up);
      x.scale(1, -1);
      x.drawImage(piece(floor(t * 6 + n) % 3 ? 'lantern1' : 'lantern0'), -20, 0);
      x.restore();
    },
  })),
];
export const NOKORI_SOLID: Box[] = [
  ...TREES.map(([x, y, k]) => ({ x: x + (k % 2 ? -17 : -1), y: y - 9, w: 18, h: 9 })),
  ...PILLARS.map(([x, y]) => ({ x: x - 9, y: y - 8, w: 18, h: 8 })),
  { x: 343, y: 238, w: 74, h: 8 },
  { x: 122, y: 246, w: 80, h: 16 },
  { x: RELICS.sino.x - 26, y: RELICS.sino.y - 14, w: 52, h: 14 },
  { x: RELICS.barco.x - 50, y: RELICS.barco.y - 13, w: 100, h: 13 },
  { x: RELICS.pedra.x - 22, y: RELICS.pedra.y - 9, w: 44, h: 9 },
  { x: 332, y: 412, w: 14, h: 8 },
  { x: 414, y: 408, w: 14, h: 8 },
];
export const NOKORI_LIGHTS: Light[] = [
  ...LANTERNS.map(([X, Y]): Light => [X, Y - 41, 66, 0.7]),
  [NOKORI_START.x, NOKORI_START.y, 80, 0.6],
];

/* ---------- o céu ---------- */
const SKY = { w: 700, h: 440 };
const INKS: Tones = [
  '#0b0b22',
  '#17163c',
  '#2a1f58',
  '#46306e',
  '#6c4080',
  '#9c5688',
  '#c87c8c',
  '#2c5a70',
  '#1c3a5a',
];
let ink: HTMLCanvasElement | undefined;
let dyeing: Generator<void, HTMLCanvasElement> | undefined;
/** tinta que se abre na água, como no papel marmorizado */
function* dye(): Generator<void, HTMLCanvasElement> {
  const c = sheet(SKY.w, SKY.h),
    x = ctxOf(c);
  for (let Y = 0; Y < SKY.h; Y += 2) {
    for (let X = 0; X < SKY.w; X += 2) {
      const a = cloud(X, Y, 120, 31) * 210,
        b = cloud(X, Y, 96, 32) * 170,
        n = cloud(X + a, Y * 1.5 + b, 78, 33) * 0.7 + cloud(X + b, Y * 1.7 + a, 26, 34) * 0.3,
        ring = (n * 17) % 1,
        k = floor(n * 17);
      x.fillStyle =
        ring < 0.1
          ? '#e8a8a8'
          : tone(INKS, cl(((k * 5) % 9) / 9 + 0.05 + (ring - 0.5) * 0.12, 0, 0.99), X >> 1, Y >> 1, 0.9);
      x.fillRect(X, Y, 2, 2);
    }
    yield;
  }
  /* escurece o conjunto, para a terra aparecer na frente */
  x.fillStyle = 'rgba(12,8,34,.46)';
  x.fillRect(0, 0, SKY.w, SKY.h);
  return c;
}
export function stepSky(): boolean {
  if (!ink) {
    const r = (dyeing ??= dye()).next();
    if (r.done) ink = r.value;
  }
  return !!ink;
}
/** pinta adiantado os pedaços soltos */
export function* gatherPieces(): Generator<void> {
  for (const id of ['torii', 'lantern0', 'lantern1', 'rock0', 'rock1', 'rock2'] as const) {
    piece(id);
    yield;
  }
}

/** o céu inteiro, atrás da terra; (ox, oy): o canto do mapa que aparece na tela */
export function nokoriSky({ x, w, h }: View, t: number, ox: number, oy: number): void {
  while (!stepSky());
  const wide = min(w, SKY.w - 80),
    B = 3;
  for (let j = 0; j < h; j += B) {
    const slip = 40 + 26 * sin(j * 0.013 + t * 0.13) + 9 * sin(j * 0.041 - t * 0.21) + cl(ox * 0.03, -4, 4),
      from = cl((j / h) * (SKY.h - 60) + 20 + 14 * sin(t * 0.09 + j * 0.006) + oy * 0.05, 0, SKY.h - B);
    x.drawImage(ink!, cl(slip, 0, SKY.w - wide), from, wide, B, 0, j, w, B);
  }
  for (let i = 0; i < 70; i++) {
    const on = sin(t * (0.6 + hash(i, 3)) + i);
    if (on < -0.2) continue;
    /* as estrelas caem para cima */
    const Y = (((hash(i, 2) * h - t * (1 + hash(i, 4) * 3) - oy * 0.08) % h) + h) % h;
    R(x, on > 0.8 ? '#ffffff' : '#c8b0e8', hash(i, 1) * w, Y, i % 9 ? 1 : 2, i % 9 ? 1 : 2);
  }
  /* a lua partida: as duas metades não se encontram mais */
  const mx = w * 0.72 - ox * 0.1,
    my = 62 - oy * 0.1,
    r = 34;
  glow(x, mx, my, 110, '255,190,200', 0.4);
  for (let j = -r; j <= r; j++) {
    const half = Math.sqrt(r * r - j * j),
      crack = sin(j * 0.5) * 3 + sin(j * 0.21) * 4,
      gap = 5 + 1.5 * sin(t * 0.4);
    if (half > abs(crack)) {
      R(x, j % 3 ? '#f4dcd4' : '#e8c4c4', mx - half - gap, my + j + 3, half + crack, 1);
      R(x, j % 3 ? '#e0b8c4' : '#cc9cb4', mx + crack + gap, my + j - 5, half - crack, 1);
    }
  }
  /* um torii e pedras que boiam longe, sem pressa nenhuma */
  for (let i = 0; i < 9; i++) {
    const near = 0.25 + hash(i, 8) * 0.4,
      span = w + 160,
      X = ((((hash(i, 5) * span + t * (2 + 3 * near) - ox * near) % span) + span) % span) - 80,
      Y = 20 + hash(i, 6) * (h - 30) - oy * near * 0.5 + 5 * sin(t * 0.5 + i),
      c = piece(i === 4 ? 'torii' : (`rock${i % 3}` as 'rock0'));
    x.save();
    x.translate(X, Y);
    x.rotate(i === 4 ? Math.PI + 0.2 * sin(t * 0.1) : 0.12 * sin(t * 0.2 + i));
    x.scale(near + 0.2, near + 0.2);
    x.globalAlpha = 0.55 + near * 0.6;
    x.drawImage(c, -(c.width >> 1), -(c.height >> 1));
    x.restore();
  }
}

/** a passagem por onde se veio: um risco azul que não se fecha */
export function scar(x: Ctx, X: number, Y: number, t: number): void {
  const beat = 0.6 + 0.2 * sin(t * 2);
  glow(x, X, Y - 16, 46, '90,170,255', 0.5 * beat);
  for (let j = 0; j < 40; j++) {
    const u = j / 39,
      wide = 3.4 * sin(u * Math.PI) * (0.8 + 0.3 * sin(t * 4 + j * 0.6)),
      cx = X + sin(j * 0.4 + t) * 1.5;
    R(x, '#2f6ad8', cx - wide - 1, Y - j, wide * 2 + 2, 1);
    R(x, '#eaf6ff', cx - wide * 0.5, Y - j, max(1, wide), 1);
  }
  for (let i = 0; i < 9; i++) {
    const v = (t * 0.4 + i / 9) % 1;
    R(x, '#9fd4ff', X + sin(i * 2.4 + t) * 14 * (1 - v), Y - v * 52, 1, 1);
  }
}

/** luzes, vibração do sino e cinza que sobe, por cima da noite */
export function nokoriAir(x: Ctx, t: number, ox: number, oy: number, w: number, h: number): void {
  LANTERNS.forEach(([X, Y], n) => glow(x, X, Y - 41, 34, '180,100,255', 0.42 + 0.07 * sin(t * 7 + n)));
  const { x: bx, y: by } = RELICS.sino;
  for (let n = 0; n < 3; n++) {
    /* o som que o sino ainda repete aparece no ar */
    const u = (t * 0.22 + n / 3) % 1,
      r = 24 + 46 * u;
    for (let i = 0; i < 54; i++) {
      const a = (i / 54) * TAU;
      if ((i + n) % 3)
        R(
          x,
          `rgba(190,240,214,${(0.36 * (1 - u)).toFixed(2)})`,
          bx + cos(a) * r,
          by - 26 + sin(a) * r * 0.6,
          1,
          1,
        );
    }
  }
  glow(x, RELICS.pedra.x, RELICS.pedra.y - 34, 40, '170,70,255', 0.26 + 0.1 * sin(t * 1.3));
  for (let i = 0; i < 6; i++)
    bank(
      x,
      ox + ((hash(i, 2) * 700 + t * 6) % (w + 300)) - 150,
      250 + i * 42 + sin(t * 0.2 + i) * 10,
      220,
      30,
      0.14,
    );
  for (let i = 0; i < 80; i++) {
    const X = ox + ((((hash(i, 1) * 900 + sin(t * 0.4 + i) * 16 - ox) % w) + w) % w),
      Y = oy + ((((hash(i, 2) * 900 - t * (7 + (i % 5) * 4) - oy) % h) + h) % h);
    R(x, i % 7 === 0 ? '#e0a8ff' : i % 3 ? '#8e80a8' : '#c8c0d8', X, Y, i % 9 ? 1 : 2, 1);
  }
}
