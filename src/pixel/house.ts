import { TAU, abs, cl, ctxOf, floor, hash, sheet, sin, type Ctx } from '../art/util';
import {
  DARK,
  INK,
  OAK,
  PALE,
  PINK,
  R,
  TREE,
  cloud,
  form,
  glow,
  rim,
  sakuraTree,
  shadow,
  sway,
  tone,
  turned,
  wood,
  type Tones,
} from './draw';

/** A CASA vista de cima, em pontos: quarto à esquerda, cozinha à direita. */
export const MAP = { w: 864, h: 416 };
export const FUTON = { x: 168, y: 164, w: 64, h: 98 };
const HEARTH = { x: 576, y: 252, w: 96, h: 64 };
const FIRES = [700, 756];
const GARDEN = { x: 176, y: 18, w: 96, h: 64 };
/** a mãe cozinha aqui */
export const STOVE = { x: 728, y: 160 };

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}
/** onde ninguém pisa */
export const SOLID: Box[] = [
  { x: 0, y: 0, w: 864, h: 100 }, // parede do fundo
  { x: 0, y: 0, w: 36, h: 416 }, // paredes laterais
  { x: 828, y: 0, w: 36, h: 416 },
  { x: 0, y: 382, w: 864, h: 34 }, // parede da frente
  { x: 412, y: 0, w: 40, h: 196 }, // divisória
  { x: 412, y: 292, w: 40, h: 124 },
  { x: 36, y: 96, w: 92, h: 17 }, // tokonoma
  { x: 320, y: 96, w: 84, h: 28 }, // cômoda
  { x: 46, y: 186, w: 24, h: 17 }, // lanterna
  { x: 292, y: 300, w: 72, h: 36 }, // mesinha
  { x: 560, y: 96, w: 96, h: 32 }, // bancada
  { x: 668, y: 96, w: 120, h: 40 }, // fogão
  { x: 792, y: 96, w: 36, h: 32 }, // água
  HEARTH,
  { x: 744, y: 338, w: 84, h: 46 }, // arroz
  { x: 454, y: 346, w: 64, h: 38 }, // lenha
];

/** coisas altas: quem passa por trás fica escondido. base = linha onde tocam o chão */
export interface Prop {
  base: number;
  draw: (x: Ctx, t: number) => void;
}

const TATAMI: Tones = ['#5c5a3a', '#706d46', '#837f52', '#979260', '#aea872'];
const CLAY: Tones = ['#40302a', '#594438', '#735a48', '#8d725a', '#a88d70', '#c4aa8a'];
const IRON: Tones = ['#17141b', '#26232c', '#3b3843', '#5a5664', '#8d8998'];
const BLUE: Tones = ['#17242f', '#263a48', '#3b5563', '#5d7a85', '#93a9ab'];
const BROWN: Tones = ['#261816', '#3b2620', '#54382c', '#70503c', '#947056'];
const WHITE: Tones = ['#77706a', '#989084', '#b8af9c', '#d3cab4'];
const RED: Tones = ['#38141a', '#541e24', '#752e30', '#964a42'];
const GREEN: Tones = ['#2c3a2a', '#425236', '#5e6e42', '#829058'];
const STRAW: Tones = ['#4f3a1e', '#6e522c', '#8c6c3c', '#a98a52', '#c9ad74'];

function plaster(x: Ctx, X: number, w: number, T: Tones) {
  for (let j = 16; j < 92; j++)
    for (let i = 0; i < w; i++) {
      const n =
        0.62 + cloud(X + i, j, 15, 4) * 0.3 + (hash(X + i, j) - 0.5) * 0.12 - (j < 30 ? (30 - j) * 0.022 : 0);
      R(x, tone(T, cl(n, 0, 0.99), X + i, j), X + i, j, 1, 1);
    }
}

function tatami(x: Ctx) {
  for (let j = 0; j < 6; j++)
    for (let i = -1; i < 5; i++) {
      const X = 32 + i * 96 + (j % 2) * 48,
        Y = 96 + j * 48,
        a = Math.max(32, X),
        b = Math.min(416, X + 96),
        k = hash(i, j) * 0.1;
      if (b <= a) continue;
      /* trama da palha */
      for (let y = 0; y < 48; y++)
        for (let q = a; q < b; q++) {
          const weave = (y % 3 === 0 ? -0.16 : 0) + ((q + (y % 6 < 3 ? 0 : 4)) % 8 === 0 ? -0.1 : 0);
          R(x, tone(TATAMI, 0.55 + k + weave + cloud(q, Y + y, 22) * 0.2, q, Y + y, 0.5), q, Y + y, 1, 1);
        }
      /* faixa de tecido bordada */
      R(x, '#2b4038', a, Y, b - a, 4);
      R(x, '#48665a', a, Y + 1, b - a, 1);
      for (let q = a + 3; q < b - 2; q += 8) R(x, '#b79a56', q, Y + 2, 2, 1);
      if (X >= 32) R(x, '#6f7040', X, Y + 4, 1, 44);
    }
}

function kitchenFloor(x: Ctx) {
  for (let j = 0; j < 18; j++) {
    const Y = 96 + j * 16;
    let X = 416 - floor(hash(j, 3) * 60);
    for (let i = 0; X < 832; i++) {
      const w = 70 + floor(hash(i, j) * 50),
        a = Math.max(416, X),
        b = Math.min(832, X + w);
      if (b > a) {
        const T =
          hash(j, i + 9) > 0.5 ? OAK : (['#2f1e19', '#432b21', '#573929', '#6c4a35', '#876146'] as const);
        wood(x, a, Y, b - a, 16, T, i + j * 7);
        R(x, '#2e1812', b - 1, Y, 1, 16);
        R(x, '#2e1812', a + 3, Y + 4, 1, 1);
        R(x, '#2e1812', a + 3, Y + 11, 1, 1);
      }
      X += w;
    }
  }
}

function shoji(x: Ctx, X: number) {
  wood(x, X, 18, 48, 76, DARK, X);
  for (let j = 0; j < 52; j++)
    for (let i = 0; i < 42; i++) {
      const n = 0.95 - j * 0.007 - abs(i - 21) * 0.006 + (hash(i, j + X) - 0.5) * 0.05;
      R(x, tone(['#a38a64', '#bfa67c', '#d6c098', '#ead9b4'], n, i, j, 0.9), X + 3 + i, 21 + j, 1, 1);
    }
  for (const a of [13, 24, 35]) {
    R(x, '#7a4e32', X + a, 21, 2, 52);
    R(x, '#a87a50', X + a, 21, 1, 52);
  }
  for (const b of [33, 46, 59]) {
    R(x, '#7a4e32', X + 3, b, 42, 2);
    R(x, '#a87a50', X + 3, b, 42, 1);
  }
  wood(x, X + 3, 76, 42, 15, OAK, X + 2);
  rim(x, X, 18, 48, 76);
}

function alcove(x: Ctx) {
  /* tokonoma: nicho com pergaminho e vaso de sakura */
  for (let j = 18; j < 90; j++)
    for (let i = 40; i < 124; i++)
      R(
        x,
        tone(
          ['#4c4c38', '#5f6046', '#767757', '#8d8d68'],
          0.4 + cloud(i, j, 13, 8) * 0.4 + (i < 50 ? -0.25 : 0) - (j < 28 ? 0.2 : 0),
          i,
          j,
        ),
        i,
        j,
        1,
        1,
      );
  R(x, INK, 57, 20, 34, 58);
  R(x, '#74304a', 58, 22, 32, 54);
  R(x, '#9c4a62', 58, 22, 1, 54);
  for (let k = 0; k < 9; k++) {
    R(x, '#c89a4a', 59, 25 + k * 6, 1, 1);
    R(x, '#c89a4a', 88, 25 + k * 6, 1, 1);
  }
  R(x, '#fbf1da', 62, 29, 24, 40);
  R(x, '#e4d3b2', 62, 62, 24, 7);
  form(
    x,
    73,
    32,
    9,
    9,
    ['#b8322e', '#de5644'],
    (u, v) => (u * u + (v * 2 - 1) ** 2 > 1 ? -1 : 0.7 - v * 0.6),
    undefined,
  );
  /* montanha e galho a nanquim */
  form(
    x,
    62,
    48,
    24,
    14,
    ['#8791a4', '#b3bccb', '#f8f6f0'],
    (u, v) => (v < abs(u - 0.1) * 0.95 ? -1 : v < 0.45 ? 0.9 : 0.6 - v * 0.5),
    undefined,
  );
  for (const [a, b, w, h] of [
    [64, 50, 2, 19],
    [66, 47, 2, 5],
    [68, 45, 5, 2],
    [73, 43, 4, 2],
  ] as const)
    R(x, '#3a2a34', a, b, w, h);
  for (let i = 0; i < 9; i++)
    R(x, i % 2 ? '#f29ab7' : '#ffd3df', 64 + hash(i, 1) * 14, 42 + hash(i, 2) * 9, 2, 2);
  wood(x, 54, 18, 40, 4, DARK);
  wood(x, 54, 76, 40, 4, DARK);
  /* degrau */
  wood(x, 36, 88, 92, 8, OAK, 2);
  wood(x, 36, 96, 92, 16, DARK, 3);
  rim(x, 36, 88, 92, 24);
  /* arranjo de sakura */
  shadow(x, 110, 93, 10, 3);
  for (const [a, b, c, d] of [
    [107, 74, 100, 46],
    [108, 74, 114, 40],
    [109, 70, 120, 52],
  ] as const)
    for (let k = 0; k <= 20; k++)
      R(
        x,
        k % 3 ? '#4a2a30' : '#7a4c4c',
        a + ((c - a) * k) / 20 + sin(k * 0.4) * 1.5,
        b + ((d - b) * k) / 20,
        2,
        2,
      );
  for (const [a, b, s] of [
    [99, 45, 12],
    [113, 38, 14],
    [119, 51, 10],
    [106, 54, 10],
  ] as const)
    form(
      x,
      a - s / 2,
      b - s / 2,
      s,
      s,
      PINK,
      (u, v, i, j) => {
        const q = v * 2 - 1;
        return u * u + q * q > 0.75 + hash(i >> 1, j >> 1) * 0.4
          ? -1
          : cl(0.7 - q * 0.35 - u * 0.15 + (hash(i >> 1, j >> 1) - 0.5) * 0.5, 0, 0.99);
      },
      '#8a3560',
    );
  turned(x, 108, 72, 18, 20, BLUE, (v) => (v < 0.12 ? 0.62 : 0.5 + 0.5 * sin(v * 3)));
  R(x, '#dff0ee', 102, 80, 12, 1);
}

function shelves(x: Ctx) {
  for (const y of [36, 58]) {
    wood(x, 460, y, 88, 5, OAK, y);
    rim(x, 460, y, 88, 5);
    R(x, 'rgba(30,10,14,.35)', 461, y + 6, 86, 3);
    for (const a of [466, 538]) wood(x, a, y + 6, 4, 7, DARK, a);
  }
  const T = [WHITE, RED, BLUE, GREEN, BROWN, CLAY];
  for (let i = 0; i < 6; i++) {
    const X = 470 + i * 14;
    if (i % 3 === 1)
      turned(x, X, 20, 10, 15, T[i]!, (v) => (v < 0.2 ? 0.55 : 0.55 + 0.42 * sin((v - 0.1) * 3.2)));
    else for (const k of [0, 5]) turned(x, X, 24 + k, 12, 6, T[(i + k) % 6]!, (v) => 1 - v * v * 0.5);
    turned(x, X, 48, i % 2 ? 11 : 12, i % 2 ? 9 : 7, T[(i + 2) % 6]!, (v) => 1 - v * v * 0.45);
  }
  /* nabos, pimentas e alho secando em cordas */
  for (let i = 0; i < 6; i++) {
    const X = 468 + i * 14;
    R(x, '#b9935a', X, 64, 1, 7);
    if (i % 3 === 2)
      for (let k = 0; k < 7; k++) {
        R(x, k % 2 ? '#e0483f' : '#a82438', X + (k % 2 ? 0 : -3), 69 + k * 3, 4, 3);
        R(x, '#ff8a6a', X + (k % 2 ? 0 : -3), 69 + k * 3, 1, 1);
      }
    else {
      for (const a of [-3, 0, 3]) R(x, GREEN[a ? 1 : 2]!, X + a - 1, 67 - (a ? 0 : 2), 2, 6);
      turned(x, X, 73, 8, 19 + (i % 2) * 3, WHITE, (v) => 0.95 * (1 - v ** 3 * 0.85));
    }
  }
}

function windowKitchen(x: Ctx) {
  R(x, INK, 566, 20, 84, 46);
  wood(x, 568, 22, 80, 42, DARK, 9);
  R(x, '#a9d4f0', 572, 26, 72, 34);
  R(x, '#d8ecf6', 572, 40, 72, 10);
  R(x, '#a5c573', 572, 52, 72, 8);
  x.save();
  x.beginPath();
  x.rect(572, 26, 72, 34);
  x.clip();
  x.drawImage(sakuraTree(1), 556, 2);
  x.drawImage(sakuraTree(2), 606, 14);
  x.restore();
  for (let i = 0; i < 7; i++) {
    R(x, DARK[1]!, 577 + i * 10, 26, 4, 34);
    R(x, DARK[4]!, 577 + i * 10, 26, 1, 34);
  }
  wood(x, 572, 42, 72, 3, OAK);
}

function build(): HTMLCanvasElement {
  const c = sheet(MAP.w, MAP.h),
    x = ctxOf(c);
  R(x, '#1a0e12', 0, 0, MAP.w, MAP.h);
  tatami(x);
  kitchenFloor(x);
  plaster(x, 32, 384, ['#6e5a40', '#877050', '#9d8562', '#b39b76', '#c7b18c']);
  plaster(x, 448, 384, ['#523c2c', '#694e39', '#7d5f46', '#917254', '#a68766']);
  /* lambri da cozinha */
  for (let i = 0; i < 32; i++) {
    wood(
      x,
      448 + i * 12,
      62,
      12,
      32,
      i % 2 ? DARK : ['#331b17', '#46281e', '#5a3626', '#70472f', '#8b5d3e'],
      i,
    );
  }
  wood(x, 448, 59, 384, 4, OAK, 5);
  alcove(x);
  R(x, INK, GARDEN.x, GARDEN.y, GARDEN.w, GARDEN.h);
  wood(x, 176, 82, 96, 6, PALE, 1);
  wood(x, 176, 88, 96, 7, OAK, 2);
  shoji(x, 128);
  shoji(x, 272);
  shelves(x);
  windowKitchen(x);
  /* fuligem do fogão */
  const q = x.createRadialGradient(728, 60, 6, 728, 60, 70);
  q.addColorStop(0, 'rgba(24,10,12,.55)');
  q.addColorStop(1, 'rgba(24,10,12,0)');
  x.fillStyle = q;
  x.fillRect(656, 16, 144, 78);
  /* chapéu de palha e corda, prontos para a estrada */
  form(x, 334, 21, 40, 20, STRAW, (u, v, i, j) =>
    v < abs(u) * 0.86 || v > 0.94 - u * u * 0.1 + 0.08
      ? -1
      : cl(0.8 - v * 0.35 - u * 0.2 + ((i + j) % 4 === 0 ? -0.14 : 0), 0, 0.99),
  );
  for (const r of [9, 7, 5]) {
    x.strokeStyle = r === 7 ? '#8c6c3c' : '#4f3a1e';
    x.lineWidth = 2;
    x.beginPath();
    x.ellipse(389, 34, r, r + 2, 0, 0, TAU);
    x.stroke();
  }
  /* peneira de palha trançada */
  form(x, 797, 24, 22, 22, STRAW, (u, v, i, j) => {
    const d = u * u + (v * 2 - 1) ** 2;
    return d > 1 ? -1 : d > 0.72 ? 0.35 : 0.62 + (((i >> 1) + (j >> 1)) % 2) * 0.2 - v * 0.2;
  });

  /* pilares e vigas */
  for (const X of [32, 122, 316, 406, 448, 553, 656, 786, 824]) {
    wood(x, X, 16, 8, 80, OAK, X);
    rim(x, X, 16, 8, 79);
  }
  wood(x, 0, 0, MAP.w, 16, DARK, 1);
  R(x, INK, 0, 16, MAP.w, 1);
  for (let i = 0; i < 28; i++) R(x, '#c89a4a', 14 + i * 32, 7, 3, 3);
  R(x, INK, 128, 94, 284, 2);
  R(x, INK, 448, 94, 384, 2);
  /* sombra que a parede e o beiral jogam no chão */
  for (let j = 0; j < 16; j++) R(x, `rgba(32,12,38,${0.4 * (1 - j / 16)})`, 32, 96 + j, 800, 1);

  /* paredes laterais e divisória, vistas por cima */
  const cap = (X: number, Y: number, w: number, h: number) => {
    wood(x, X, Y, w, h, DARK, X + 1);
    R(x, OAK[1]!, X + 4, Y, w - 8, h);
    for (let j = 0; j < h; j += 3) R(x, OAK[j % 2 ? 0 : 2]!, X + 5 + hash(j, X) * (w - 16), Y + j, 6, 1);
    rim(x, X, Y, w, h);
  };
  cap(0, 0, 32, MAP.h);
  cap(832, 0, 32, MAP.h);
  cap(416, 0, 32, 160);
  for (let j = 160; j < 192; j++)
    for (let i = 416; i < 448; i++)
      R(x, tone(['#6e5a40', '#877050', '#9d8562', '#b39b76'], 0.75 - (j - 160) * 0.012, i, j), i, j, 1, 1);
  wood(x, 416, 160, 5, 32, DARK, 1);
  wood(x, 443, 160, 5, 32, DARK, 2);
  wood(x, 416, 186, 32, 6, OAK, 3);
  rim(x, 416, 160, 32, 32);
  for (let j = 0; j < 14; j++) R(x, `rgba(32,12,38,${0.38 * (1 - j / 14)})`, 416, 193 + j, 32, 1);
  cap(416, 288, 32, 128);
  wood(x, 0, 384, MAP.w, 32, DARK, 8);
  R(x, OAK[2]!, 0, 385, MAP.w, 2);
  R(x, INK, 32, 383, 800, 1);
  /* soleira */
  wood(x, 412, 193, 4, 95, OAK, 4);
  wood(x, 448, 193, 4, 95, OAK, 5);

  /* almofadas zabuton */
  for (const [X, Y, T] of [
    [302, 344, RED],
    [334, 270, BLUE],
    [538, 270, RED],
    [684, 270, BLUE],
    [610, 326, GREEN],
  ] as const) {
    shadow(x, X + 15, Y + 22, 17, 5);
    form(x, X, Y, 28, 23, T, (u, v, i, j) => {
      const e = Math.max(abs(u), abs(v * 2 - 1));
      if (abs(u) ** 6 + abs(v * 2 - 1) ** 6 > 1.1) return -1;
      const fold = abs(abs(u) - abs(v * 2 - 1)) < 0.09 ? -0.12 : 0;
      return cl(0.68 - e * 0.3 - (v - 0.5) * 0.35 + fold + ((i + j) % 6 === 0 ? 0.12 : 0), 0, 0.99);
    });
    R(x, '#ffe0a0', X + 13, Y + 9, 2, 3);
    for (const [a, b] of [
      [0, 1],
      [27, 1],
      [0, 21],
      [27, 21],
    ] as const)
      R(x, '#e8b850', X + a, Y + b, 1, 3);
  }

  /* irori: braseiro no chão */
  const h = HEARTH;
  wood(x, h.x, h.y, h.w, 9, OAK, 1);
  wood(x, h.x, h.y + h.h - 10, h.w, 10, OAK, 2);
  wood(x, h.x, h.y, 9, h.h, OAK, 3);
  wood(x, h.x + h.w - 9, h.y, 9, h.h, OAK, 4);
  rim(x, h.x, h.y, h.w, h.h);
  for (let j = 9; j < h.h - 10; j++)
    for (let i = 9; i < h.w - 9; i++) {
      const n =
        0.45 + cloud(i, j, 9, 6) * 0.4 + sin((i + sin(j * 0.2) * 5) * 0.5) * 0.09 - (j < 15 ? 0.35 : 0);
      R(x, tone(['#5a4a4c', '#8a7d7c', '#aca09c', '#c9bfb8', '#e0d8d0'], n, i, j), h.x + i, h.y + j, 1, 1);
    }
  rim(x, h.x + 9, h.y + 9, h.w - 18, h.h - 19);
  return c;
}

let base: HTMLCanvasElement | undefined;
export const houseMap = (): HTMLCanvasElement => (base ??= build());

/** jardim vivo que aparece pelas portas abertas */
export function garden(x: Ctx, t: number): void {
  const { x: X, y: Y, w, h } = GARDEN;
  x.save();
  x.beginPath();
  x.rect(X, Y, w, h);
  x.clip();
  R(x, '#8fc6ee', X, Y, w, 16);
  R(x, '#bfe0f4', X, Y + 12, w, 8);
  R(x, '#fbe3dc', X, Y + 20, w, 10);
  for (let i = 0; i < w; i += 2) {
    const m = 7 + sin(i * 0.07) * 5 + sin(i * 0.19) * 2;
    R(x, '#a9b4d8', X + i, Y + 30 - m, 2, m);
  }
  R(x, '#6f9a50', X, Y + 30, w, h);
  for (let i = 0; i < 90; i++)
    R(x, i % 3 ? '#8db860' : '#54803f', X + hash(i, 1) * w, Y + 31 + hash(i, 2) * 32, 3, 1);
  for (let i = 0; i < 30; i++) R(x, '#ffc6d5', X + hash(i, 5) * w, Y + 42 + hash(i, 6) * 22, 2, 1);
  /* lanterna de pedra ao fundo */
  R(x, INK, X + 45, Y + 24, 14, 26);
  R(x, '#a7a2ae', X + 47, Y + 38, 10, 11);
  R(x, '#ffd980', X + 48, Y + 30, 8, 7);
  R(x, '#7d788c', X + 43, Y + 25, 18, 4);
  R(x, '#bcb6bf', X + 45, Y + 24, 14, 1);
  sway(x, sakuraTree(0), X - 42, Y + 62 - TREE.h, t, 2);
  sway(x, sakuraTree(3), X + 38, Y + 58 - TREE.h, t + 2, 2);
  for (let i = 0; i < 14; i++) {
    const u = (t * (0.1 + hash(i, 1) * 0.07) + hash(i, 2)) % 1;
    R(x, i % 2 ? '#ffe2ea' : '#f7a9c1', X + ((hash(i, 3) * w + u * 40) % w), Y + u * h, 2, i % 3 ? 1 : 2);
  }
  /* sombra do beiral */
  for (let j = 0; j < 8; j++) R(x, `rgba(30,12,44,${0.4 * (1 - j / 8)})`, X, Y + j, w, 1);
  x.restore();
}

const BED: [number, number, number, number] = [FUTON.x - 12, FUTON.y - 8, FUTON.w + 28, FUTON.h + 22];
function paintFuton(x: Ctx): void {
  const { x: X, y: Y, w, h } = FUTON;
  shadow(x, X + w / 2 + 3, Y + h - 2, w / 2 + 4, 9);
  form(x, X, Y, w, h, ['#a89aa4', '#cdbfbc', '#ebe1d4', '#fffaf0'], (u, v, i, j) => {
    if (abs(u) ** 14 + abs(v * 2 - 1) ** 18 > 1) return -1;
    return cl(
      0.95 - (j > h - 6 ? 0.5 : 0) - (abs(u) > 0.9 ? 0.25 : 0) - (hash(i >> 3, j >> 3) > 0.8 ? 0.12 : 0),
      0,
      0.99,
    );
  });
  form(x, X + 11, Y + 6, 42, 24, ['#6d8ba3', '#93b0c2', '#b9d2dc', '#dcedf0'], (u, v) => {
    const q = v * 2 - 1;
    return abs(u) ** 4 + abs(q) ** 4 > 1 ? -1 : cl(0.85 - (u * u + q * q) * 0.16 - v * 0.3, 0, 0.99);
  });
}
function paintQuilt(x: Ctx, open: boolean, breath: number): void {
  const { x: X, y: Y, w, h } = FUTON,
    top = Y + (open ? 62 : 36) - breath,
    H = Y + h + 2 - top;
  form(x, X - 2, top, w + 4, H, ['#141b2c', '#1f2b42', '#2f405c', '#496079'], (u, v, i, j) => {
    if (abs(u) ** 16 + abs(v * 2 - 1) ** 20 > 1) return -1;
    const puff = sin((u + 1) * 7.5) * 0.07 + sin(j * 0.21) * 0.07;
    return cl(
      0.66 + puff - abs(u) ** 3 * 0.24 - (j > H - 6 ? 0.3 : 0) + (i % 16 === 0 || j % 16 === 0 ? -0.1 : 0),
      0,
      0.99,
    );
  });
  /* dobra branca */
  form(x, X - 2, top, w + 4, 9, ['#b9a9a4', '#ded2c4', '#fff8ec'], (_, v) => 0.95 - v * 0.6);
  for (let j = 0; j * 16 + 26 < H; j++)
    for (let i = 0; i < 4; i++) {
      const a = X + 7 + i * 16 + (j % 2) * 5 - 2,
        b = top + 18 + j * 16;
      if (a > X + w - 5) continue;
      R(x, '#8d98a0', a - 3, b, 2, 1);
      R(x, '#8d98a0', a + 2, b, 2, 1);
      R(x, '#8d98a0', a, b - 3, 1, 2);
      R(x, '#8d98a0', a, b + 2, 1, 2);
    }
}

/** caixa vista de cima: tampo claro e frente mais escura */
function box(x: Ctx, X: number, Y: number, w: number, top: number, front: number, T: Tones, seed = 0) {
  shadow(x, X + w / 2 + 3, Y - 1, w / 2 + 5, 6);
  for (let j = 0; j < top; j += 8)
    wood(x, X, Y - front - top + j, w, Math.min(8, top - j), PALE === T ? PALE : OAK, seed + j);
  wood(x, X, Y - front, w, front, T, seed + 40);
  R(x, INK, X, Y - front, w, 1);
  rim(x, X, Y - top - front, w, top + front);
}

interface Piece extends Prop {
  /** região que a peça ocupa no mapa */
  area: [number, number, number, number];
  /** quantos quadros de animação ela tem */
  frames: number;
}
const PIECES: Piece[] = [
  {
    /* cômoda tansu com ferragens, caixa laqueada e boneca */
    base: 124,
    area: [310, 30, 110, 102],
    frames: 1,
    draw(x) {
      box(x, 322, 124, 80, 16, 46, ['#3a1814', '#54261a', '#703824', '#8c4c30', '#ac6844'], 3);
      for (let j = 0; j < 3; j++)
        for (let i = 0; i < (j === 1 ? 1 : 2); i++) {
          const w = j === 1 ? 74 : 36,
            X = 325 + i * 38,
            Y = 81 + j * 14;
          wood(x, X, Y, w, 12, ['#4a2018', '#6b3422', '#88492e', '#a5613e', '#c98858'], j * 3 + i);
          rim(x, X, Y, w, 12);
          for (const a of [X, X + w - 4]) {
            R(x, '#1d181f', a, Y, 4, 4);
            R(x, '#1d181f', a, Y + 8, 4, 4);
            R(x, '#6f6a78', a, Y, 2, 1);
          }
          R(x, '#1d181f', X + w / 2 - 4, Y + 3, 8, 5);
          R(x, '#8d8998', X + w / 2 - 3, Y + 7, 6, 1);
          R(x, '#6f6a78', X + w / 2 - 3, Y + 3, 5, 1);
        }
      form(x, 331, 54, 25, 15, ['#140c14', '#2a1822', '#4a2c38'], (u, v) => 0.75 - v * 0.6 - abs(u) * 0.1);
      R(x, '#e2b04e', 331, 59, 25, 1);
      for (const a of [336, 343, 350]) {
        R(x, '#ffd97a', a - 1, 63, 3, 1);
        R(x, '#ffd97a', a, 62, 1, 3);
      }
      /* pergaminhos enrolados e cabaça de viagem */
      for (const [a, b] of [
        [364, 63],
        [368, 56],
      ] as const) {
        form(x, a, b, 22, 7, ['#6e5a40', '#9d8562', '#c7b18c', '#ddcba6'], (_, v) => 0.95 - v * 0.75);
        R(x, '#752e30', a + 9, b, 3, 7);
        R(x, '#291a18', a - 2, b + 1, 2, 5);
        R(x, '#291a18', a + 22, b + 1, 2, 5);
      }
      turned(x, 395, 51, 11, 19, STRAW, (v) =>
        v < 0.18 ? 0.35 : v < 0.45 ? 0.62 : v < 0.52 ? 0.5 : Math.sqrt(1 - ((v - 0.76) / 0.3) ** 2),
      );
      R(x, '#752e30', 392, 60, 7, 2);
    },
  },
  {
    /* lanterna andon de papel */
    base: 202,
    area: [36, 148, 52, 62],
    frames: 12,
    draw(x, t) {
      shadow(x, 60, 200, 15, 5);
      wood(x, 46, 194, 24, 7, DARK, 1);
      rim(x, 46, 194, 24, 7);
      const f = 0.04 * sin(t * 6) + 0.03 * sin(t * 11);
      form(x, 48, 160, 20, 34, ['#e09a4c', '#f6c878', '#ffe6ae', '#fffbe6'], (u, v) =>
        cl(0.98 - u * u * 0.4 - (v - 0.55) ** 2 * 1.4 + f, 0, 0.99),
      );
      for (const a of [48, 57, 66]) wood(x, a, 160, 2, 34, DARK, a);
      R(x, DARK[2]!, 48, 176, 20, 1);
      wood(x, 46, 156, 24, 5, DARK, 2);
      rim(x, 46, 156, 24, 5);
    },
  },
  {
    /* mesinha com chá */
    base: 336,
    area: [284, 280, 92, 64],
    frames: 1,
    draw(x) {
      box(x, 292, 336, 72, 30, 13, DARK, 5);
      R(x, INK, 302, 328, 52, 8);
      R(x, '#4a2a24', 302, 328, 52, 1);
      shadow(x, 330, 309, 11, 4);
      turned(x, 327, 292, 18, 15, BLUE, (v) => 0.5 + 0.5 * sin(0.4 + v * 2.4));
      R(x, INK, 336, 297, 6, 3);
      R(x, BLUE[3]!, 336, 298, 5, 1);
      R(x, INK, 324, 289, 6, 3);
      R(x, BLUE[4]!, 325, 290, 3, 1);
      for (const a of [306, 350]) {
        turned(x, a, 303, 11, 8, WHITE, (v) => 1 - v * v * 0.4);
        R(x, '#7fa04e', a - 4, 303, 8, 2);
        R(x, '#b0cb78', a - 3, 303, 3, 1);
      }
    },
  },
  {
    /* bancada com tábua, faca e verduras */
    base: 128,
    area: [552, 70, 118, 66],
    frames: 1,
    draw(x) {
      box(x, 560, 128, 96, 24, 22, DARK, 7);
      R(x, '#1d0f12', 566, 109, 84, 15);
      turned(x, 580, 110, 14, 14, BROWN, (v) => 0.6 + 0.4 * sin(v * 3));
      turned(x, 602, 112, 13, 12, BLUE, (v) => 0.6 + 0.4 * sin(v * 3));
      turned(x, 630, 115, 20, 9, CLAY, (v) => 1 - v * v * 0.5);
      wood(x, 568, 87, 40, 13, PALE, 3);
      rim(x, 568, 87, 40, 13);
      for (let i = 0; i < 5; i++)
        form(
          x,
          572 + i * 5,
          89,
          5,
          8,
          WHITE,
          (u, v) => (u * u + (v * 2 - 1) ** 2 > 1.1 ? -1 : 0.9 - v * 0.4),
          '#a8937a',
        );
      form(x, 594, 91, 13, 5, ['#8d97a8', '#c3ccd8', '#f4f8fb'], (u, v) =>
        u < -0.7 && v > 0.6 ? -1 : 0.9 - v * 0.7,
      );
      wood(x, 607, 92, 9, 3, DARK, 1);
      turned(x, 636, 88, 26, 14, WHITE, (v) => 1 - v * v * 0.5);
      R(x, '#4a83a3', 625, 93, 22, 1);
      for (let i = 0; i < 7; i++)
        form(
          x,
          624 + i * 3,
          81 + (i % 3) * 2 - (i > 1 && i < 5 ? 3 : 0),
          9,
          8,
          GREEN,
          (u, v) => (u * u + (v * 2 - 1) ** 2 > 1 ? -1 : 0.85 - v * 0.7 - u * 0.15),
          '#2f4a30',
        );
      R(x, '#e8703a', 640, 84, 4, 3);
      R(x, '#ffa860', 640, 84, 2, 1);
    },
  },
  {
    /* kamado: fogão de barro com duas panelas de ferro */
    base: 136,
    area: [656, 58, 146, 88],
    frames: 12,
    draw(x, t) {
      shadow(x, 731, 135, 66, 7);
      form(x, 668, 74, 120, 62, CLAY, (u, v, i, j) => {
        if (abs(u) ** 12 + abs(v * 2 - 1) ** 14 > 1) return -1;
        const topSide = j < 26;
        return cl(
          (topSide ? 0.8 : 0.58 - (j - 26) * 0.008) -
            abs(u) ** 4 * 0.2 +
            (cloud(i, j, 8, 7) - 0.5) * 0.24 -
            (j === 26 || j === 27 ? 0.3 : 0),
          0,
          0.99,
        );
      });
      const f = floor(t * 10);
      for (const X of FIRES) {
        /* boca do fogo */
        form(x, X - 17, 104, 34, 32, ['#4a342c', '#6b4e3e', '#8a6850'], (u, v) =>
          v < 0.45 && u * u + (1 - v / 0.45) ** 2 > 1 ? -1 : 0.7 - v * 0.4 - u * 0.2,
        );
        form(
          x,
          X - 12,
          109,
          24,
          27,
          ['#12060a', '#3a1210', '#6b2414'],
          (u, v) => (v < 0.4 && u * u + (1 - v / 0.4) ** 2 > 1 ? -1 : v * 0.8 - abs(u) * 0.2),
          undefined,
        );
        for (const [a, b] of [
          [-9, 132],
          [-3, 130],
          [3, 132],
        ] as const) {
          R(x, '#2a1210', X + a, b, 9, 3);
          R(x, hash(a, f) > 0.4 ? '#ff8a3a' : '#c43c1c', X + a + 1, b, 5, 1);
        }
        for (let i = 0; i < 10; i++) {
          const h = floor((8 + hash(i, X) * 9 - abs(i - 4.5) * 1.4) * (0.72 + 0.4 * hash(i * 3 + X, f)));
          if (h < 2) continue;
          const a = X - 10 + i * 2;
          R(x, '#d83a1c', a, 134 - h, 2, h);
          R(x, '#ff8a2c', a, 134 - h * 0.72, 2, h * 0.72);
          R(x, '#ffd45a', a, 134 - h * 0.42, 2, h * 0.42);
          if (i > 2 && i < 7) R(x, '#fff6c4', a, 134 - h * 0.2, 2, h * 0.2 + 1);
        }
        /* panela com tampa de madeira que treme com o vapor */
        turned(x, X, 78, 40, 21, IRON, (v) => (v < 0.3 ? 0.84 : v < 0.44 ? 1 : 0.88 - (v - 0.44) * 0.7));
        const hop = sin(t * 9 + X) > 0.75 ? 1 : 0;
        turned(x, X, 71 - hop, 34, 9, PALE, () => 0.98);
        R(x, PALE[0]!, X - 15, 76 - hop, 30, 1);
        for (const a of [-9, 5]) wood(x, X + a, 67 - hop, 4, 6, OAK, a);
      }
    },
  },
  {
    /* pote d'água com concha */
    base: 128,
    area: [788, 70, 46, 66],
    frames: 12,
    draw(x, t) {
      shadow(x, 812, 126, 18, 5);
      turned(x, 810, 90, 34, 38, BROWN, (v) => (v < 0.1 ? 0.8 : 0.72 + 0.28 * sin(v * 3)));
      R(x, INK, 797, 89, 26, 7);
      R(x, '#3f7fa8', 798, 90, 24, 5);
      R(x, '#a8dcec', 801 + floor(sin(t * 1.5) * 2 + 2), 91, 9, 1);
      R(x, '#d6f2f4', 812 + floor(sin(t * 1.2) * 2), 93, 5, 1);
      for (let k = 0; k < 3; k++) R(x, BROWN[4]!, 799 + k, 100 + k * 6, 1, 5);
      for (let k = 0; k < 13; k++) R(x, k % 2 ? PALE[3]! : PALE[2]!, 812 + k * 0.6, 91 - k, 2, 1);
    },
  },
  {
    /* fardos de arroz amarrados */
    base: 382,
    area: [736, 314, 106, 76],
    frames: 1,
    draw(x) {
      shadow(x, 788, 380, 46, 7);
      for (const [X, Y] of [
        [766, 361],
        [806, 361],
        [786, 339],
      ] as const) {
        form(x, X - 21, Y - 17, 42, 37, STRAW, (u, v, i, j) => {
          const q = v * 2 - 1,
            d = u * u + q * q;
          if (d > 1) return -1;
          const a = Math.atan2(q, u);
          return cl(
            0.72 - q * 0.26 - u * 0.12 - d * 0.18 + sin(a * 26) * 0.13 + (hash(i, j) - 0.5) * 0.1,
            0,
            0.99,
          );
        });
        x.strokeStyle = '#6b4620';
        x.lineWidth = 2;
        x.beginPath();
        x.ellipse(X, Y + 1, 12, 10.5, 0, 0, TAU);
        x.stroke();
        R(x, '#7a3a2a', X - 3, Y - 2, 7, 6);
        R(x, '#c86a48', X - 2, Y - 2, 4, 2);
      }
    },
  },
  {
    /* lenha empilhada */
    base: 382,
    area: [446, 340, 84, 50],
    frames: 1,
    draw(x) {
      shadow(x, 488, 380, 36, 6);
      for (const [X, Y, r] of [
        [464, 372, 1],
        [484, 372, 2],
        [504, 372, 3],
        [474, 356, 4],
        [494, 356, 5],
      ] as const)
        form(
          x,
          X - 9,
          Y - 9,
          19,
          18,
          PALE,
          (u, v, i, j) => {
            const d = Math.hypot(u, v * 2 - 1);
            if (d > 1) return -1;
            return d > 0.82
              ? 0.02
              : cl(0.78 - (floor(d * 9 + r) % 2) * 0.22 - v * 0.12 + (hash(i, j) - 0.5) * 0.1, 0.2, 0.99);
          },
          '#2e1812',
        );
    },
  },
  {
    /* chaleira pendurada sobre o braseiro */
    base: 292,
    area: [604, 240, 48, 54],
    frames: 1,
    draw(x) {
      const s = 0;
      R(x, INK, 623 + s, 246, 2, 22);
      R(x, '#8d8998', 623 + s, 246, 1, 22);
      for (let a = -9; a <= 9; a++) R(x, INK, 624 + s + a, 268 - Math.sqrt(81 - a * a) * 0.7, 2, 2);
      turned(x, 624 + s, 268, 27, 18, IRON, (v) => 0.55 + 0.45 * sin(0.3 + v * 2.6));
      R(x, INK, 637 + s, 271, 6, 4);
      R(x, IRON[3]!, 638 + s, 272, 4, 1);
      R(x, INK, 620 + s, 265, 8, 3);
    },
  },
];

/** pinta uma vez cada quadro e depois só copia: é o que mantém o jogo leve */
const painted = new Map<string, HTMLCanvasElement>();
function reuse(x: Ctx, key: string, [X, Y, w, h]: Piece['area'], paint: (x: Ctx) => void): void {
  let c = painted.get(key);
  if (!c) {
    c = sheet(w, h);
    const q = ctxOf(c);
    q.translate(-X, -Y);
    paint(q);
    painted.set(key, c);
  }
  x.drawImage(c, X, Y);
}
export const PROPS: Prop[] = PIECES.map((p, i) => ({
  base: p.base,
  draw: (x, t) => {
    const f = floor(t * 10) % p.frames;
    reuse(x, `${i}/${f}`, p.area, (q) => p.draw(q, f / 10));
  },
}));

/** o futon; a coberta é desenhada por cima de quem dorme */
export const futon = (x: Ctx): void => reuse(x, 'futon', BED, paintFuton);
/** open: a coberta foi jogada para o pé da cama */
export const quilt = (x: Ctx, open: boolean, breath: number): void =>
  reuse(x, `quilt${open}${breath}`, BED, (q) => paintQuilt(q, open, breath));

/** brasas do irori */
export function embers(x: Ctx, t: number): void {
  const X = HEARTH.x + 48,
    Y = HEARTH.y + 40,
    f = floor(t * 5);
  shadow(x, X, Y, 20, 8, 0.4);
  for (let i = 0; i < 11; i++) {
    const a = X - 18 + ((i * 7) % 34),
      b = Y - 5 + ((i * 5) % 10);
    R(x, '#1d0f12', a, b, 7, 4);
    R(x, '#4a2a24', a, b, 6, 1);
    const k = hash(i, f);
    R(x, k > 0.6 ? '#ffc04a' : k > 0.25 ? '#ff7a2c' : '#b8321c', a + 1, b + 1, 4, 1);
    if (k > 0.8) R(x, '#fff0b0', a + 2, b + 1, 2, 1);
  }
  for (let i = 0; i < 6; i++) {
    const u = (t * 0.5 + i / 6) % 1;
    R(x, u < 0.5 ? '#ffd45a' : '#ff7a2c', X - 14 + i * 5 + sin(t * 3 + i * 2) * 3, Y - 4 - u * 30, 1, 1);
  }
}

/** vapor das panelas e da chaleira */
export function steam(x: Ctx, t: number): void {
  for (const [X, Y, n, k] of [
    [FIRES[0]!, 66, 9, 1],
    [FIRES[1]!, 66, 9, 1],
    [642, 270, 5, 0.6],
    [329, 288, 4, 0.5],
  ] as const)
    for (let i = 0; i < n; i++) {
      const u = (t * 0.22 + i / n) % 1,
        r = floor((3 + u * 9) * k) + 1,
        px = floor(X + sin(u * 5 + i * 1.7 + t * 0.5) * 7 * k),
        py = floor(Y - u * 58 * k);
      x.fillStyle = `rgba(255,248,240,${(0.34 * sin(u * 3.14)).toFixed(2)})`;
      x.fillRect(px - r, py - (r >> 1), r * 2, r);
      x.fillRect(px - (r >> 1), py - r, r, r * 2);
    }
  /* fagulhas do fogão */
  for (const X of FIRES)
    for (let i = 0; i < 4; i++) {
      const u = (t * 0.8 + i / 4 + X) % 1;
      R(x, '#ffb43c', X - 8 + i * 5 + sin(t * 5 + i) * 3, 128 - u * 20, 1, 1);
    }
}

/** luz no chão, por baixo das pessoas: sol, sombra de galhos, fogo e lanterna */
export function floorLight(x: Ctx, t: number): void {
  /* a casa fica na penumbra; o fogo, a lanterna e o sol é que iluminam */
  x.save();
  x.globalCompositeOperation = 'multiply';
  x.fillStyle = '#c8c0d0';
  x.fillRect(0, 0, MAP.w, MAP.h);
  x.restore();
  x.save();
  x.globalCompositeOperation = 'screen';
  for (const [a, w, y, len] of [
    [178, 92, 96, 190],
    [574, 68, 128, 120],
  ] as const) {
    const q = x.createLinearGradient(0, y, 0, y + len);
    q.addColorStop(0, 'rgba(255,214,140,.34)');
    q.addColorStop(1, 'rgba(255,206,130,0)');
    x.fillStyle = q;
    for (let j = 0; j < len; j++) x.fillRect(a + floor(j / 2.6), y + j, w, 1);
    /* feixe no ar, vindo da abertura */
    x.fillStyle = 'rgba(255,238,190,.08)';
    x.beginPath();
    x.moveTo(a, y - 76);
    x.lineTo(a + w, y - 76);
    x.lineTo(a + w + len / 2.6, y + len);
    x.lineTo(a + len / 2.6, y + len);
    x.fill();
  }
  x.restore();
  /* sombra dos galhos balançando no tatame */
  for (let i = 0; i < 34; i++) {
    const j = hash(i, 1) * 130,
      a = 182 + hash(i, 2) * 80 + j / 2.6 + sin(t * 0.9 + hash(i, 3) * 6) * 3;
    x.fillStyle = 'rgba(70,40,80,.13)';
    x.fillRect(floor(a), floor(100 + j), 5 + (i % 4), 3 + (i % 3));
  }
  const fl = 0.05 * sin(t * 9) + 0.04 * sin(t * 15.3);
  for (const X of FIRES) glow(x, X, 138, 128, '255,122,44', 0.55 + fl);
  glow(x, HEARTH.x + 48, HEARTH.y + 38, 112, '255,126,48', 0.52 - fl);
  glow(x, 58, 178, 116, '255,178,84', 0.6 + fl * 0.6);
}

/** toque final por cima de tudo: um resto do brilho e a poeira no ar */
export function airLight(x: Ctx, t: number): void {
  const fl = 0.03 * sin(t * 9);
  for (const X of FIRES) glow(x, X, 132, 70, '255,122,44', 0.2 + fl);
  glow(x, 58, 178, 60, '255,178,84', 0.2 + fl);
  for (let i = 0; i < 26; i++) {
    const u = (t * 0.05 + hash(i, 1)) % 1,
      j = u * 170;
    x.fillStyle = `rgba(255,244,206,${(0.8 * sin(u * 3.14)).toFixed(2)})`;
    x.fillRect(floor(180 + hash(i, 2) * 92 + j / 2.6 + sin(t + i) * 5), floor(60 + j), 1, 1);
  }
}
