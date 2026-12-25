import { TAU, abs, cl, cos, ctxOf, floor, hash, sheet, sin, type Ctx } from '../art/util';
import {
  DARK,
  INK,
  OAK,
  PALE,
  R,
  cloud,
  form,
  glow,
  rim,
  shadow,
  tone,
  turned,
  wood,
  type Tones,
} from './draw';
import type { Box } from './house';
import type { Light } from './night';
import { still, type VillageProp } from './village';

/*
 * O SALÃO DO SHOGUN, visto de cima: tábuas polidas, colunas laqueadas, biombos de ouro e, no fundo, o estrado
 * em que ele se senta.
 */
export const HALL_LAND = { w: 480, h: 580 };
/** o alto do chão e a parede de baixo */
const TOP = 96;
const FOOT = 544;
/** o meio do salão */
const MID = 240;
/** por onde se entra, onde o shogun se senta e onde se fala com ele */
export const HALL_DOOR = { x: MID, y: 528 };
export const THRONE = { x: MID, y: 152 };
export const HALL_SEAT = { x: MID, y: 226 };
/** a guarda do salão: x, y e para que lado olha */
export const HALL_GUARDS = [
  [150, 218, 'right'],
  [330, 218, 'left'],
  [150, 330, 'right'],
  [330, 330, 'left'],
  [150, 442, 'right'],
  [330, 442, 'left'],
] as const;

const DAIS = { x: 128, y: 104, w: 224, h: 78 };
const COLUMNS = [100, 380].flatMap((X) => [212, 336, 460].map((Y): [number, number] => [X, Y]));
const LAMPS: [number, number][] = [
  [112, 176],
  [368, 176],
  [186, 276],
  [294, 276],
  [186, 392],
  [294, 392],
  [186, 504],
  [294, 504],
];

const GOLD: Tones = ['#5c3a12', '#8e6420', '#be9034', '#e0ba58', '#f8e29a'];
const LEAF: Tones = ['#7c5a22', '#a88234', '#caa44c', '#e2c26c', '#f2dc94'];
const LACQUER: Tones = ['#2a060a', '#5a1014', '#8c1e1e', '#bc3a2c', '#e87a58'];
const MAT: Tones = ['#5a5a34', '#767846', '#94965c', '#b0b078', '#c8c694'];
const CLOTH: Tones = ['#3a080e', '#641018', '#8c1a20', '#ac2e2a'];
const PINE: Tones = ['#16302a', '#24503c', '#3a7450', '#64a068'];
const BARK: Tones = ['#1c1212', '#38241c', '#5a3c2a', '#7e5a3c'];
const SILVER: Tones = ['#5a6478', '#8c98a8', '#bcc6cc', '#e8eeec'];

/** nuvem de pinheiro, com as agulhas para cima */
function needles(x: Ctx, X: number, Y: number, w: number, h: number): void {
  form(x, X - w / 2, Y - h / 2, w, h, PINE, (u, v, i, j) => {
    const q = v * 2 - 1;
    if (u * u + q * q * (q > 0 ? 2.2 : 1) > 0.94 + cloud(i, j, 4, X) * 0.3) return -1;
    return cl(0.72 - q * 0.36 + (hash(i, j) - 0.5) * 0.4, 0, 0.99);
  });
}
/** o emblema do Shogunato: três folhas dentro de um aro */
function crest(x: Ctx, X: number, Y: number, r: number, c: string, back: string): void {
  for (let j = -r; j <= r; j++)
    for (let i = -r; i <= r; i++) {
      const d = Math.hypot(i, j);
      if (d > r + 0.4) continue;
      const leaf = [0, 1, 2].some((k) => {
        const a = (k / 3) * TAU - Math.PI / 2;
        return Math.hypot(i - cos(a) * r * 0.42, j - sin(a) * r * 0.42) < r * 0.32;
      });
      R(x, d > r - 1.6 || leaf ? c : back, X + i, Y + j, 1, 1);
    }
}

function* build(): Generator<void> {
  const { w, h } = HALL_LAND,
    c = sheet(w, h),
    x = ctxOf(c);
  R(x, '#0a0608', 0, 0, w, h);
  /* o chão: tábuas largas, tão polidas que devolvem a luz */
  for (let j = 0; j < 29; j++) {
    let X = 16 - floor(hash(j, 8) * 70);
    for (let i = 0; X < w - 16; i++) {
      const long = 80 + floor(hash(i, j + 13) * 80),
        a = Math.max(16, X),
        b = Math.min(w - 16, X + long);
      if (b > a) {
        wood(x, a, TOP + j * 16, b - a, 16, hash(i, j) > 0.7 ? OAK : DARK, i + j * 5);
        R(x, '#140a0a', b - 1, TOP + j * 16, 1, 16);
        R(x, 'rgba(255,214,160,.07)', a, TOP + j * 16 + 2, b - a, 2);
      }
      X += long;
    }
    if (j % 4 === 0) yield;
  }
  /* esteiras dos dois lados, com barras de tecido */
  for (const X of [30, 352])
    for (let k = 0; k < 4; k++) {
      const Y = 192 + k * 86;
      shadow(x, X + 49, Y + 82, 52, 5, 0.3);
      form(x, X, Y, 98, 82, MAT, (_, v, i, j) =>
        cl(0.62 - v * 0.14 + (j % 3 ? 0.06 : -0.12) + (cloud(i, j, 12, k) - 0.5) * 0.24, 0, 0.99),
      );
      for (const a of [X, X + 92]) {
        R(x, '#1a2438', a, Y, 6, 82);
        for (let j = 3; j < 80; j += 8) R(x, '#c8a04c', a + 2, Y + j, 2, 3);
      }
      rim(x, X, Y, 98, 82);
    }
  yield;
  /* o tapete vermelho, da porta até o estrado */
  for (let j = DAIS.y + DAIS.h; j < FOOT; j++)
    for (let i = 0; i < 60; i++) {
      const side = Math.min(i, 59 - i),
        wave = abs(((j + side * 2) % 24) - 12);
      R(
        x,
        side === 0
          ? INK
          : side < 3 || side === 6
            ? tone(GOLD, 0.7 - (j % 2) * 0.2, i, j)
            : side < 6
              ? CLOTH[0]!
              : tone(
                  CLOTH,
                  cl(0.6 + (cloud(i, j, 9, 5) - 0.5) * 0.4 + (wave < 1 && side > 8 ? 0.4 : 0), 0, 0.99),
                  i,
                  j,
                ),
        MID - 30 + i,
        j,
        1,
        1,
      );
    }
  yield;

  /* a parede do fundo: um biombo de ouro que ocupa tudo, com serras, nuvens e um pinheiro antigo */
  for (let j = 14; j < TOP; j++) {
    for (let i = 16; i < w - 16; i++) {
      const far = 58 - sin(i * 0.026 + 0.6) * 13 - sin(i * 0.071) * 6 - abs(sin(i * 0.19)) * 3,
        mist = cloud(i, j * 3, 34, 4),
        square = i % 20 === 0 || j % 20 === 14;
      R(
        x,
        j > far && mist < 0.56
          ? tone(SILVER, cl(0.86 - (j - far) * 0.026, 0, 0.99), i, j)
          : tone(
              LEAF,
              cl(0.6 + (mist - 0.5) * 0.8 - (square ? 0.16 : 0) - (j < 24 ? 0.25 : 0), 0, 0.99),
              i,
              j,
            ),
        i,
        j,
        1,
        1,
      );
    }
    if (j % 20 === 0) yield;
  }
  /* o tronco torto e as nuvens de agulhas */
  for (const [s, from] of [
    [1, 34],
    [-1, 446],
  ] as const) {
    for (let n = 0; n < 120; n++) {
      const u = n / 120,
        X = from + s * (u * 88 + sin(u * 7) * 6),
        Y = 92 - sin(u * 2.2) * 58 + sin(u * 11) * 3,
        r = 8 - u * 5.4;
      for (let q = -r; q < r; q++) R(x, tone(BARK, cl(0.6 - q / r / 2, 0, 0.99), n, q), X, Y + q, 2, 1);
    }
    for (const [a, b, p, q] of [
      [26, 38, 50, 15],
      [58, 27, 46, 14],
      [94, 34, 52, 15],
      [70, 52, 36, 11],
      [112, 52, 32, 10],
    ] as const)
      needles(x, from + s * a, b, p, q);
    yield;
  }
  /* as emendas do biombo */
  for (let X = 76; X < w - 30; X += 82) {
    if (abs(X - MID) < 44) continue;
    R(x, INK, X, 14, 3, TOP - 14);
    R(x, GOLD[2]!, X, 14, 1, TOP - 14);
  }
  /* atrás do shogun, o emblema num pano escuro */
  R(x, INK, MID - 42, 14, 84, TOP - 14);
  form(x, MID - 40, 14, 80, TOP - 16, ['#12101e', '#201c34', '#322c4e', '#4a4470'], (u, v, i) =>
    cl(0.62 + sin(i * 0.5) * 0.2 - v * 0.2 - abs(u) * 0.2, 0, 0.99),
  );
  crest(x, MID, 52, 25, '#e8bc48', '#241e3a');
  for (const a of [MID - 40, MID + 37]) R(x, GOLD[3]!, a, 14, 3, TOP - 16);
  /* rodapé e viga laqueada */
  wood(x, 16, TOP - 5, w - 32, 7, DARK, 2);
  R(x, GOLD[3]!, 16, TOP - 5, w - 32, 1);
  wood(x, 0, 0, w, 14, DARK, 1);
  for (let j = 0; j < 14; j++) R(x, tone(LACQUER, 0.7 - j / 20, 0, j, 0), 0, j, w, 1);
  for (let i = 12; i < w; i += 38) R(x, GOLD[3]!, i, 4, 12, 5);
  R(x, INK, 0, 14, w, 2);
  yield;

  /* o estrado, com dois degraus e esteiras de borda dourada */
  const { x: X, y: Y, w: W, h: H } = DAIS;
  shadow(x, MID, Y + H, W / 2 + 14, 9, 0.5);
  for (const [grow, up, T] of [
    [10, 0, DARK],
    [0, 6, OAK],
  ] as const) {
    form(x, X - grow, Y, W + grow * 2, H - up, T, (_, v, i) =>
      cl(v > 0.88 ? 0.24 + (i % 16 === 0 ? 0.2 : 0) : 0.8 - v * 0.2, 0, 0.99),
    );
    R(x, GOLD[4]!, X - grow, Y + H - up - 9, W + grow * 2, 1);
    R(x, GOLD[1]!, X - grow, Y + H - up - 8, W + grow * 2, 1);
  }
  form(x, X + 6, Y + 2, W - 12, H - 20, MAT, (_, v, i, j) =>
    cl(0.72 - v * 0.12 + (j % 3 ? 0.06 : -0.1) + (cloud(i, j, 12, 9) - 0.5) * 0.2, 0, 0.99),
  );
  for (const a of [X + 6, MID - 3, X + W - 12]) {
    R(x, '#5a1420', a, Y + 2, 6, H - 20);
    for (let j = 4; j < H - 22; j += 7) R(x, GOLD[3]!, a + 2, Y + j, 2, 3);
  }
  /* a almofada de seda */
  form(x, MID - 27, THRONE.y - 15, 54, 24, ['#3c1048', '#642070', '#8c3c94', '#bc70b8'], (u, v, i, j) =>
    abs(u) ** 6 + abs(v * 2 - 1) ** 6 > 1 ? -1 : cl(0.8 - v * 0.4 + ((i + j) % 8 ? 0 : 0.2), 0, 0.99),
  );
  for (const s of [-1, 1]) R(x, GOLD[4]!, MID + s * 25 - 2, THRONE.y - 6, 4, 4);
  yield;

  /* paredes dos lados e a porta */
  for (const a of [0, w - 16]) {
    wood(x, a, 0, 16, FOOT + 18, DARK, a + 1);
    rim(x, a, 0, 16, FOOT + 18);
    R(x, GOLD[1]!, a ? a : 15, 16, 1, FOOT);
  }
  for (const [a, b] of [
    [0, MID - 40],
    [MID + 40, w - MID - 40],
  ] as const) {
    wood(x, a, FOOT, b, 18, DARK, 8);
    rim(x, a, FOOT, b, 18);
    R(x, GOLD[2]!, a, FOOT + 3, b, 1);
  }
  wood(x, MID - 40, FOOT, 80, 18, PALE, 3);
  R(x, INK, MID - 1, FOOT, 2, 18);
  for (let j = 0; j < 18; j++)
    R(x, `rgba(16,4,14,${(0.5 * (1 - j / 18)).toFixed(2)})`, 16, TOP + 2 + j, w - 32, 1);
  base = c;
}
let base: HTMLCanvasElement | undefined;
let building: Generator<void> | undefined;
export function stepHall(): boolean {
  if (!base) (building ??= build()).next();
  return !!base;
}
export function hallMap(): HTMLCanvasElement {
  while (!stepHall());
  return base!;
}

/** estandarte com o emblema, pendurado na coluna */
function banner(x: Ctx, X: number, Y: number): void {
  R(x, INK, X - 13, Y - 2, 26, 3);
  R(x, GOLD[3]!, X - 12, Y - 2, 24, 1);
  for (let j = 0; j < 58; j++)
    for (let i = 0; i < 20; i++) {
      const cut = j > 50 && abs(i - 9.5) < (j - 50) * 1.1;
      if (cut) continue;
      const side = i < 2 || i > 17;
      R(
        x,
        side ? GOLD[2]! : tone(CLOTH, cl(0.62 + sin(i * 0.7) * 0.25 - j * 0.004, 0, 0.99), i, j),
        X - 10 + i,
        Y + j,
        1,
        1,
      );
    }
  crest(x, X, Y + 20, 7, '#f0c860', CLOTH[1]!);
}

export const HALL_PROPS: VillageProp[] = [
  ...COLUMNS.map(([X, Y]) =>
    still(Y, [X - 30, Y - 150, 60, 158], (x) => {
      shadow(x, X + 4, Y - 1, 22, 6, 0.5);
      turned(x, X, Y - 146, 23, 144, LACQUER, (v) => 0.94 + 0.03 * sin(v * 3));
      for (const [b, h] of [
        [Y - 146, 9],
        [Y - 40, 4],
        [Y - 9, 8],
      ] as const)
        turned(x, X, b, 26, h, GOLD, () => 1);
      banner(x, X, Y - 130);
    }),
  ),
  ...LAMPS.map(([X, Y]) =>
    still(
      Y,
      [X - 14, Y - 44, 28, 50],
      (x, f) => {
        /* lanterna de papel sobre um pé laqueado */
        shadow(x, X, Y - 1, 10, 3, 0.5);
        R(x, INK, X - 9, Y - 4, 18, 4);
        R(x, LACQUER[2]!, X - 8, Y - 4, 16, 2);
        R(x, INK, X - 2, Y - 14, 4, 11);
        R(x, LACQUER[1]!, X - 1, Y - 14, 1, 11);
        form(x, X - 9, Y - 41, 18, 28, ['#c87830', '#f0ac54', '#fcd88c', '#fff6d0'], (u, v) =>
          cl(1.02 - Math.hypot(u, (v - 0.6) * 1.7) * (0.62 + f * 0.05), 0, 0.99),
        );
        for (const a of [X - 9, X - 1, X + 8]) R(x, '#2a1210', a, Y - 41, 1, 28);
        for (const b of [Y - 42, Y - 14]) R(x, '#2a1210', X - 10, b, 20, 2);
      },
      3,
      8,
    ),
  ),
];

export const HALL_SOLID: Box[] = [
  { x: DAIS.x - 10, y: TOP, w: DAIS.w + 20, h: DAIS.h + 12 },
  ...COLUMNS.map(([X, Y]) => ({ x: X - 16, y: Y - 9, w: 32, h: 14 })),
  ...LAMPS.map(([X, Y]) => ({ x: X - 11, y: Y - 7, w: 22, h: 10 })),
  ...HALL_GUARDS.map(([X, Y]) => ({ x: X - 13, y: Y - 9, w: 26, h: 14 })),
];
export const hallOpen = (x: number, y: number): boolean =>
  x > 28 && x < HALL_LAND.w - 28 && y > TOP + 10 && y < FOOT - 4;

export const HALL_LIGHTS: Light[] = [
  ...LAMPS.map(([X, Y]): Light => [X, Y - 28, 104, 0.86]),
  [MID, 110, 150, 0.7],
];
/** o clarão das lanternas, poeira de ouro e a fumaça do incenso, por cima da noite */
export function hallAir(x: Ctx, t: number): void {
  LAMPS.forEach(([X, Y], i) =>
    glow(x, X, Y - 27, 40, '255,178,84', 0.34 + 0.04 * sin(t * 7 + i * 2) + 0.03 * sin(t * 13 + i)),
  );
  glow(x, MID, 60, 120, '255,196,96', 0.16);
  for (let i = 0; i < 46; i++) {
    const u = (t * (0.03 + hash(i, 1) * 0.03) + hash(i, 2)) % 1;
    x.globalAlpha = 0.6 * sin(u * Math.PI);
    R(x, '#ffe0a0', 40 + hash(i, 3) * 400 + sin(t * 0.5 + i) * 8, 520 - u * 420, 1, 1);
  }
  x.globalAlpha = 1;
}
