import { abs, cl, floor, hash, min, sin, type Ctx } from '../art/util';
import { DARK, INK, OAK, PALE, R, cloud, form, rim, shadow, tone, turned, wood, type Tones } from './draw';
import { STONE } from './dream';
import { chochin } from './village';

/*
 * CONSTRUÇÕES DA CIDADE DO GRANDE SHOGUNATO: o castelo, sobrados com lojas, armazéns, o templo, a torre de
 * cinco telhados e as barracas. Todas vistas de frente, com o pé na linha `base`.
 */
export const TILE: Tones = ['#1b202b', '#2a323f', '#3d4857', '#55626f', '#7b8994'];
const WHITE: Tones = ['#8b8790', '#b7b1b0', '#d9d2c8', '#efe9dc', '#fbf7ee'];
const OCHRE: Tones = ['#7a5a34', '#a47c48', '#c49c62', '#dcb97e', '#ecd09a'];
const CLAY: Tones = ['#5e3426', '#844a34', '#a66248', '#c07e60', '#d69a7a'];
export const RED: Tones = ['#3d1214', '#64201c', '#922f24', '#b94632', '#d86c4c'];
const GILT: Tones = ['#6e4a14', '#b07c24', '#e0b244', '#ffe28a'];
const LIT = ['#7a4a26', '#b87a3a', '#e8b860', '#ffdc8c'];
const WALLS = [WHITE, OCHRE, CLAY];

/** parede de barro caiado, com manchas do tempo */
export function plaster(x: Ctx, X: number, Y: number, w: number, h: number, T: Tones): void {
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++)
      R(
        x,
        tone(
          T,
          cl(
            0.74 +
              (cloud(X + i, Y + j, 15, 4) - 0.5) * 0.4 +
              (hash(X + i, Y + j) - 0.5) * 0.08 -
              (j < 12 ? (12 - j) * 0.045 : 0) -
              (i / w) * 0.12,
            0,
            0.99,
          ),
          X + i,
          Y + j,
        ),
        X + i,
        Y + j,
        1,
        1,
      );
  rim(x, X, Y, w, h);
}
/** telhado de telhas; narrow: quanto do comprimento sobra no alto, de 0 a 1 */
export function tiled(x: Ctx, cx: number, Y: number, w: number, h: number, narrow = 0.74, T = TILE): void {
  form(x, cx - w / 2, Y, w, h, T, (u, v, i, j) => {
    /* as pontas do beiral se curvam para cima */
    const lift = abs(u) ** 6 * 0.16;
    if (abs(u) > narrow + (1 - narrow) * v ** 1.5 || v > 1.001 - lift) return -1;
    const rib = i % 6,
      row = (j + (floor(i / 6) % 2) * 3) % 7;
    return cl(
      0.62 +
        (rib < 2 ? 0.18 : rib > 4 ? -0.24 : 0) -
        (row === 0 ? 0.22 : 0) +
        (0.5 - v) * 0.26 -
        u * 0.14 +
        (hash(floor(i / 6), floor(j / 7)) - 0.5) * 0.16 -
        (v > 1 - 3 / h ? 0.2 : 0),
      0,
      0.99,
    );
  });
}
export function ridge(x: Ctx, cx: number, Y: number, w: number, T = TILE): void {
  form(x, cx - w / 2, Y, w, 9, T, (_, v, i) => cl(0.92 - v * 0.6 - (i % 9 === 0 ? 0.3 : 0), 0, 0.99));
  for (const s of [-1, 1]) turned(x, cx + s * (w / 2 - 2), Y - 6, 11, 15, T, (v) => 0.4 + v * 0.55);
}
/** sombra do beiral na parede de baixo */
export function eave(x: Ctx, X: number, Y: number, w: number, h = 11): void {
  for (let j = 0; j < h; j++) R(x, `rgba(24,12,34,${(0.55 * (1 - j / h)).toFixed(2)})`, X, Y + j, w, 1);
}
/** janela de ripas com a luz de dentro */
export function lattice(x: Ctx, X: number, Y: number, w: number, h: number, gap = 4, frame = OAK): void {
  R(x, INK, X - 1, Y - 1, w + 2, h + 2);
  for (let j = 0; j < h; j++) R(x, tone(LIT, cl(0.95 - (j / h) * 0.5), X, Y + j), X, Y + j, w, 1);
  for (let i = 0; i < w; i += gap) R(x, frame[1]!, X + i, Y, 2, h);
  R(x, frame[3]!, X, Y + floor(h * 0.45), w, 1);
  R(x, frame[4]!, X - 2, Y + h, w + 4, 2);
}
/** pano na porta de uma loja, com o emblema no meio */
export function noren(x: Ctx, X: number, Y: number, w: number, h: number, c: string): void {
  const n = floor(w / 10);
  for (let i = 0; i < n; i++) {
    const a = X + (i * w) / n,
      q = w / n;
    R(x, INK, a, Y, q, h + (i % 2));
    R(x, c, a + 1, Y, q - 1, h - 1 + (i % 2));
    R(x, 'rgba(255,240,210,.18)', a + 1, Y, 3, h - 1);
  }
  R(x, OAK[4]!, X - 3, Y - 2, w + 6, 2);
  turned(x, X + w / 2, Y + 4, 12, 12, ['#a99e88', '#efe6d0'], (v) => sin(0.2 + v * 2.7));
}

export interface Shop {
  X: number;
  base: number;
  w: number;
  noren?: string;
  /** 0 branca, 1 ocre, 2 barro */
  wall?: 0 | 1 | 2;
}
/** sobrado: loja embaixo, casa em cima */
export function machiya(x: Ctx, { X, base, w, noren: cloth, wall = 0 }: Shop): void {
  const mid = X + w / 2,
    T = WALLS[wall]!,
    door = floor(mid);
  shadow(x, mid + 8, base, w / 2 + 16, 9, 0.42);
  /* o andar de cima */
  plaster(x, X + 5, base - 110, w - 10, 46, T);
  const n = Math.max(2, Math.round(w / 52)),
    step = (w - 10) / n;
  for (let i = 0; i < n; i++) lattice(x, floor(X + 5 + step * (i + 0.5)) - 14, base - 94, 28, 17, 4, DARK);
  for (const a of [X + 5, X + w - 10]) wood(x, a, base - 110, 5, 46, DARK, a);
  eave(x, X + 5, base - 106, w - 10);
  tiled(x, mid, base - 166, w + 32, 62, 0.72);
  ridge(x, mid, base - 172, floor((w + 32) * 0.72) + 6);
  /* o andar de baixo */
  plaster(x, X, base - 54, w, 54, T);
  for (let i = 0; i * 12 < w; i++) wood(x, X + i * 12, base - 11, min(12, w - i * 12), 11, DARK, i + X);
  const side = floor(w / 2 - 34);
  if (side > 16) for (const a of [X + 10, door + 24]) lattice(x, a, base - 42, side, 28, 4);
  R(x, INK, door - 19, base - 46, 38, 46);
  for (let j = 0; j < 45; j++)
    R(
      x,
      tone(['#1a1014', '#3a2018', '#7a4626', '#c08040'], cl(0.8 - abs(j - 26) * 0.03), door, j),
      door - 18,
      base - 45 + j,
      36,
      1,
    );
  if (cloth) noren(x, door - 18, base - 45, 36, 24, cloth);
  else
    for (const s of [0, 18]) {
      wood(x, door - 18 + s, base - 45, 18, 45, OAK, s + X);
      R(x, '#e4d2aa', door - 15 + s, base - 41, 12, 24);
      for (const j of [7, 15]) R(x, OAK[1]!, door - 15 + s, base - 41 + j, 12, 1);
      R(x, OAK[1]!, door - 10 + s, base - 41, 1, 24);
    }
  for (const a of [X, door - 24, door + 19, X + w - 5]) wood(x, a, base - 54, 5, 54, DARK, a);
  wood(x, door - 26, base - 2, 52, 6, OAK, X + 3);
  R(x, INK, door - 26, base + 4, 52, 1);
  eave(x, X, base - 53, w, 13);
  tiled(x, mid, base - 72, w + 26, 22, 0.9);
  if (!cloth) return;
  for (const s of [-1, 1]) chochin(x, door + s * 26, base - 44);
  /* tabuleta de madeira no beiral */
  wood(x, door - 20, base - 84, 40, 14, PALE, X);
  rim(x, door - 20, base - 84, 40, 14);
  for (let i = 0; i < 4; i++) {
    R(x, INK, door - 14 + i * 8, base - 80, 5, 1);
    R(x, INK, door - 12 + i * 8, base - 81, 1, 8);
    R(x, INK, door - 14 + i * 8, base - 76 + (i % 2), 5, 1);
  }
}

/** armazém de paredes grossas, com a barra xadrez */
export function kura(x: Ctx, X: number, base: number, w: number): void {
  const mid = X + w / 2;
  shadow(x, mid + 8, base, w / 2 + 14, 9, 0.42);
  plaster(x, X, base - 84, w, 84, WHITE);
  for (let j = 0; j < 30; j++)
    for (let i = 0; i < w; i++) {
      const a = (i + j) % 14,
        b = (i - j + 280) % 14;
      R(
        x,
        a < 2 || b < 2 ? WHITE[3]! : TILE[1 + (hash(i >> 2, j >> 2) > 0.8 ? 1 : 0)]!,
        X + i,
        base - 30 + j,
        1,
        1,
      );
    }
  R(x, INK, X, base - 31, w, 1);
  /* porta pesada, com batentes de reboco */
  form(x, mid - 19, base - 50, 38, 50, WHITE, (_, v) => 0.86 - v * 0.2);
  wood(x, mid - 13, base - 44, 26, 44, DARK, 3);
  for (const j of [-38, -22, -8]) R(x, '#7d7d8c', mid - 13, base + j, 26, 2);
  R(x, '#e0b244', mid + 6, base - 26, 3, 4);
  R(x, INK, mid - 8, base - 72, 16, 12);
  for (let i = 0; i < 4; i++) R(x, '#53525f', mid - 6 + i * 4, base - 71, 1, 10);
  eave(x, X, base - 83, w, 12);
  tiled(x, mid, base - 122, w + 24, 42, 0.76);
  ridge(x, mid, base - 128, floor((w + 24) * 0.76) + 4);
}

/** muro branco com capa de telhas e seteiras, de X0 a X1, com o alto em Y */
export function rampart(x: Ctx, X0: number, X1: number, Y: number, h: number): void {
  plaster(x, X0, Y + 8, X1 - X0, h - 8, WHITE);
  eave(x, X0, Y + 9, X1 - X0, 6);
  for (let i = X0 + 24, k = 0; i < X1 - 16; i += 46, k++) {
    if (k % 2) form(x, i - 4, Y + 17, 9, 8, ['#1a1420'], (u, v) => (abs(u) > v ? -1 : 0));
    else R(x, '#1a1420', i - 2, Y + 15, 4, 11);
  }
  for (let i = X0; i < X1; i++)
    for (let j = 0; j < 9; j++)
      R(
        x,
        tone(TILE, cl(0.86 - j * 0.07 + (i % 6 < 2 ? 0.14 : i % 6 > 4 ? -0.26 : 0), 0, 0.99), i, j),
        i,
        Y + j,
        1,
        1,
      );
  R(x, INK, X0, Y - 1, X1 - X0, 1);
  R(x, INK, X0, Y + 9, X1 - X0, 1);
}

/** andar de um castelo ou torre: parede branca com janelas e o telhado por cima */
function storey(
  x: Ctx,
  cx: number,
  floorY: number,
  w: number,
  h: number,
  roofW: number,
  roofH: number,
  gable = false,
): void {
  plaster(x, cx - w / 2, floorY - h, w, h, WHITE);
  /* barra de madeira escura embaixo e janelas de ripa */
  for (let i = 0; i < w; i += 12) wood(x, cx - w / 2 + i, floorY - 11, min(12, w - i), 11, DARK, i);
  const n = Math.max(1, floor(w / 54));
  for (let i = 0; i < n; i++)
    lattice(x, floor(cx - w / 2 + (w / n) * (i + 0.5)) - 10, floorY - h + 14, 20, 11, 4, DARK);
  eave(x, cx - w / 2, floorY - h, w, 12);
  const top = floorY - h - roofH + 7;
  tiled(x, cx, top, roofW, roofH, (w * 0.8) / roofW);
  /* fio dourado no beiral */
  R(x, GILT[2]!, cx - roofW * 0.42, floorY - h + 4, roofW * 0.84, 1);
  if (!gable) return;
  const g = floor(roofW * 0.3),
    y = top - 6;
  form(x, cx - g / 2, y, g, roofH + 2, TILE, (u, v) =>
    abs(u) > v ? -1 : abs(u) > v - 0.22 ? 0.85 - abs(u) * 0.3 : -1,
  );
  form(x, cx - g / 2 + 6, y + 8, g - 12, roofH - 8, WHITE, (u, v) => (abs(u) > v ? -1 : 0.7 - v * 0.2));
  turned(x, cx, y + roofH * 0.52, 8, 8, GILT, (v) => sin(0.2 + v * 2.7));
}
/** base de pedras encaixadas, mais larga embaixo */
function stones(x: Ctx, cx: number, base: number, w: number, h: number): void {
  form(x, cx - w / 2, base - h, w, h, STONE, (u, v, i, j) => {
    if (abs(u) > 0.9 + v * v * 0.1) return -1;
    const row = floor(j / 9),
      a = (i + floor(hash(row, 3) * 14)) % 17;
    return cl(
      0.56 +
        (hash(floor((i + floor(hash(row, 3) * 14)) / 17), row) - 0.5) * 0.4 -
        (a < 1 || j % 9 === 0 ? 0.36 : 0) +
        (j % 9 === 1 ? 0.12 : 0) -
        u * 0.14 -
        v * 0.14,
      0,
      0.99,
    );
  });
}
/** a torre principal do castelo */
export function* keep(x: Ctx, cx: number, base: number): Generator<void> {
  stones(x, cx, base, 372, 50);
  yield;
  storey(x, cx, base - 48, 316, 48, 384, 36, true);
  yield;
  storey(x, cx, base - 120, 244, 42, 312, 34);
  yield;
  storey(x, cx, base - 186, 174, 36, 238, 32, true);
  yield;
  storey(x, cx, base - 242, 108, 30, 170, 36);
  ridge(x, cx, base - 304, 88);
  /* os dois peixes dourados no alto */
  for (const s of [-1, 1])
    form(x, cx + s * 42 - 7, base - 323, 14, 22, GILT, (u, v) => {
      const q = u * s,
        bend = 0.5 - v * 0.9;
      return abs(q - bend * 0.7) > 0.26 + v * 0.4 ? -1 : cl(0.95 - v * 0.5 - q * 0.2, 0, 0.99);
    });
}
/** torre de canto, com dois telhados */
export function turret(x: Ctx, cx: number, base: number): void {
  stones(x, cx, base, 120, 34);
  storey(x, cx, base - 32, 98, 38, 138, 28);
  storey(x, cx, base - 88, 66, 30, 104, 32);
  ridge(x, cx, base - 147, 54);
}
/** o portão do castelo, fechado */
export function castleGate(x: Ctx, cx: number, base: number): void {
  for (const s of [-1, 1]) stones(x, cx + s * 58, base, 40, 56);
  for (let i = 0; i < 6; i++) wood(x, cx - 38 + i * 13, base - 62, 12, 62, DARK, i);
  rim(x, cx - 38, base - 62, 77, 62);
  R(x, INK, cx - 1, base - 62, 2, 62);
  for (const j of [-54, -34, -14]) {
    R(x, '#53525f', cx - 38, base + j, 77, 4);
    for (let i = 0; i < 8; i++) R(x, GILT[2]!, cx - 34 + i * 10, base + j + 1, 2, 2);
  }
  for (const s of [-1, 1]) turned(x, cx + s * 18, base - 46, 13, 13, GILT, (v) => sin(0.2 + v * 2.7));
  plaster(x, cx - 74, base - 92, 148, 32, WHITE);
  for (const a of [-52, -18, 18, 52]) lattice(x, cx + a - 9, base - 82, 18, 10, 4, DARK);
  tiled(x, cx, base - 122, 178, 36, 0.78);
  ridge(x, cx, base - 128, 144);
}

/** torre do templo, com cinco telhados */
export function pagoda(x: Ctx, cx: number, base: number): void {
  shadow(x, cx + 8, base, 66, 12, 0.42);
  stones(x, cx, base, 118, 14);
  for (let k = 0; k < 5; k++) {
    const y = base - 12 - k * 37,
      w = 82 - k * 9,
      h = 24;
    plaster(x, cx - w / 2, y - h, w, h, WHITE);
    for (let i = 0; i <= 4; i++)
      form(x, cx - w / 2 + (i * (w - 5)) / 4, y - h, 5, h, RED, (u) => cl(0.7 - u * 0.3, 0, 0.99));
    form(x, cx - w / 2 - 5, y - 8, w + 10, 4, RED, () => 0.85);
    if (k === 0) lattice(x, cx - 9, y - 19, 18, 18, 4, DARK);
    eave(x, cx - w / 2, y - h, w, 9);
    tiled(x, cx, y - h - 16, w + 48, 22, (w * 0.7) / (w + 48));
    R(x, GILT[2]!, cx - w / 2 - 14, y - h + 3, w + 28, 1);
  }
  /* a agulha de bronze */
  const top = base - 12 - 5 * 37;
  R(x, INK, cx - 2, top - 42, 5, 40);
  R(x, GILT[2]!, cx - 1, top - 41, 3, 38);
  for (let i = 0; i < 6; i++)
    R(x, i % 2 ? GILT[1]! : GILT[3]!, cx - 6 + (i >> 1), top - 9 - i * 5, 13 - (i >> 1) * 2, 2);
}
/** o salão do templo: colunas vermelhas, degraus e um telhado enorme */
export function temple(x: Ctx, X: number, base: number, w: number): void {
  const cx = X + w / 2;
  shadow(x, cx + 8, base, w / 2 + 20, 11, 0.42);
  stones(x, cx, base, w + 12, 12);
  plaster(x, X, base - 66, w, 56, WHITE);
  R(x, INK, cx - 27, base - 56, 54, 46);
  for (let j = 0; j < 44; j++)
    for (let i = 0; i < 52; i++) {
      const d = Math.hypot((i - 26) / 30, (j - 18) / 26);
      R(
        x,
        tone(['#120a0c', '#2e1612', '#7a4420', '#e0a044'], cl(1 - d), i, j),
        cx - 26 + i,
        base - 55 + j,
        1,
        1,
      );
    }
  /* uma estátua dourada, lá no fundo */
  turned(x, cx, base - 44, 14, 14, GILT, (v) => sin(0.3 + v * 2.5) * 0.7);
  turned(x, cx, base - 32, 26, 18, GILT, (v) => 0.4 + v * 0.6);
  for (const a of [X + 10, X + w - 42]) lattice(x, a, base - 50, 32, 26, 5, RED);
  for (let i = 0; i <= 5; i++)
    form(x, X + (i * (w - 8)) / 5, base - 68, 8, 60, RED, (u) => cl(0.74 - u * 0.36, 0, 0.99));
  form(x, X - 4, base - 70, w + 8, 7, RED, (_, v) => 0.9 - v * 0.5);
  eave(x, X, base - 63, w, 14);
  for (let k = 0; k < 3; k++)
    form(x, cx - 24 - k * 3, base - 9 + k * 5, 48 + k * 6, 5, STONE, (_, v) => 0.86 - v * 0.5);
  /* corda grossa com guizos */
  for (let i = 0; i < 50; i++) {
    const y = base - 58 + sin((i / 49) * Math.PI) * 7;
    R(x, INK, cx - 25 + i, y - 1, 1, 7);
    R(x, i % 6 < 3 ? '#e4cc90' : '#a88c50', cx - 25 + i, y, 1, 5);
  }
  tiled(x, cx, base - 140, w + 56, 76, 0.62);
  R(x, GILT[2]!, X - 14, base - 69, w + 28, 1);
  ridge(x, cx, base - 147, floor((w + 56) * 0.62) + 6);
  turned(x, cx, base - 116, 18, 18, GILT, (v) => sin(0.2 + v * 2.7));
}

/** barraca com toldo listrado; goods desenha o que se vende sobre a banca */
export function stand(
  x: Ctx,
  X: number,
  base: number,
  w: number,
  T: Tones,
  goods: (X: number, Y: number) => void,
): void {
  shadow(x, X + w / 2 + 4, base, w / 2 + 8, 7);
  for (const a of [X + 2, X + w - 7]) wood(x, a, base - 96, 5, 96, DARK, a);
  wood(x, X, base - 24, w, 24, OAK, 3);
  wood(x, X, base - 11, w, 11, DARK, 5);
  rim(x, X, base - 32, w, 32);
  wood(x, X, base - 32, w, 9, PALE, 7);
  goods(X + 4, base - 27);
  form(x, X - 8, base - 113, w + 16, 26, T, (u, v, i) => {
    if (abs(u) > 0.9 + v * 0.1 || v > 0.84 + 0.16 * abs(sin(i * 0.262))) return -1;
    return cl((floor(i / 12) % 2 ? 0.9 : 0.34) - v * 0.2, 0, 0.99);
  });
  chochin(x, X + 2, base - 85);
  chochin(x, X + w - 3, base - 85);
}
/** panelão de caldo e tigelas empilhadas */
export function ramen(x: Ctx, X: number, Y: number): void {
  turned(x, X + 16, Y - 17, 30, 20, ['#1c1b22', '#33323c', '#53525f', '#8d8d9c'], (v) => 1 - v * v * 0.2);
  R(x, '#e8b050', X + 4, Y - 18, 24, 3);
  R(x, '#ffe0a0', X + 8, Y - 18, 8, 1);
  for (const [a, n] of [
    [44, 4],
    [60, 3],
    [78, 5],
  ] as const)
    for (let i = 0; i < n; i++) {
      R(x, INK, X + a - 1, Y - i * 4 - 3, 14, 5);
      R(x, i % 2 ? '#c04a34' : '#efe6d0', X + a, Y - i * 4 - 2, 12, 3);
    }
}
export function fish(x: Ctx, X: number, Y: number): void {
  for (let i = 0; i < 9; i++) {
    const a = X + (i % 5) * 15 + (i > 4 ? 7 : 0),
      b = Y - (i > 4 ? 7 : 0);
    form(
      x,
      a,
      b - 5,
      13,
      6,
      i % 3 ? ['#3a5a74', '#7ca4bc', '#d8ecf4'] : ['#8e2a22', '#d8583c', '#ffb08a'],
      (u, v) => (abs(v * 2 - 1) > (u > 0.6 ? (u - 0.6) * 2.4 : 1 - u * u) ? -1 : 0.95 - v * 0.8),
    );
    R(x, INK, a + 2, b - 3, 1, 1);
  }
}
export function greens(x: Ctx, X: number, Y: number): void {
  for (let i = 0; i < 18; i++) {
    const a = X + 3 + (i % 9) * 8,
      b = Y - 4 - (i > 8 ? 6 : 0),
      c = [
        ['#4f7038', '#9ab860'],
        ['#c0562a', '#f09a4c'],
        ['#6d3a5a', '#a8648c'],
        ['#d8d0ba', '#ffffff'],
      ][floor((i % 9) / 2.3)]!;
    turned(x, a, b - 3, 8, 8, [INK, c[0]!, c[1]!], () => 0.95);
    R(x, '#4f7038', a, b - 5, 1, 2);
  }
}

/** pavilhão aberto do jardim */
export function pavilion(x: Ctx, cx: number, base: number): void {
  shadow(x, cx + 4, base, 48, 10, 0.36);
  form(x, cx - 40, base - 8, 80, 10, STONE, (_, v) => 0.86 - v * 0.5);
  for (const a of [-34, 29]) wood(x, cx + a, base - 58, 5, 52, DARK, a);
  form(x, cx - 24, base - 20, 48, 6, OAK, (_, v) => 0.9 - v * 0.5);
  R(x, DARK[1]!, cx - 20, base - 14, 4, 8);
  R(x, DARK[1]!, cx + 16, base - 14, 4, 8);
  tiled(x, cx, base - 92, 108, 38, 0.3);
  turned(x, cx, base - 100, 12, 12, GILT, (v) => sin(0.2 + v * 2.7));
}

/** cortina listrada de quartel, com o emblema da guarda */
export function warCurtain(x: Ctx, X: number, base: number, w: number): void {
  for (let i = 0; i < w; i++) {
    const h = 34 + abs(sin((i / w) * Math.PI * 4)) * 4;
    R(x, floor(i / 14) % 2 ? '#5a2050' : '#efe6d4', X + i, base - 46, 1, h);
    if (i % 14 === 0) R(x, INK, X + i, base - 46, 1, h);
  }
  R(x, INK, X, base - 47, w, 1);
  for (const a of [0.25, 0.75])
    turned(x, X + w * a, base - 40, 16, 16, ['#1c1430', '#3a2a5c'], (v) => sin(0.2 + v * 2.7));
}
/** lanças e espadas de treino num suporte */
export function spears(x: Ctx, X: number, Y: number, n: number): void {
  const w = n * 9 + 6;
  shadow(x, X + w / 2, Y, w / 2 + 3, 4);
  for (let i = 0; i < n; i++) {
    const a = X + 6 + i * 9;
    wood(x, a, Y - 58, 3, 56, i % 2 ? OAK : RED, i);
    form(x, a - 2, Y - 70, 7, 14, ['#53525f', '#b0b2c0', '#ffffff'], (u, v) =>
      abs(u) > v ? -1 : 0.95 - v * 0.5,
    );
  }
  for (const j of [-34, -10]) wood(x, X, Y + j, w, 5, DARK, j);
}

/** lápide de pedra com musgo e, às vezes, flores */
export function grave(x: Ctx, X: number, Y: number): void {
  const k = hash(X, Y),
    h = 20 + floor(k * 8);
  shadow(x, X + 3, Y, 13, 4);
  form(x, X - 11, Y - 6, 22, 7, STONE, (_, v) => 0.8 - v * 0.5);
  form(x, X - 7, Y - 6 - h, 14, h, STONE, (u, v, i, j) =>
    v < 0.12 && abs(u) > 0.6 ? -1 : cl(0.62 - u * 0.3 + (hash(i + X, j) - 0.5) * 0.2 - v * 0.1, 0, 0.99),
  );
  for (let j = 0; j < h - 10; j += 4)
    R(x, STONE[0]!, X - 1 - (j % 8 ? 1 : 0), Y - h + j, 3 + (j % 8 ? 1 : 0), 2);
  for (let i = 0; i < 7; i++)
    R(x, i % 2 ? '#4f6e43' : '#6b8c52', X - 9 + hash(i, X) * 17, Y - 4 - hash(i, Y) * 9, 3, 1);
  if (k < 0.5) return;
  for (const s of [-1, 1]) {
    R(x, '#4f7038', X + s * 9, Y - 10, 1, 6);
    R(x, s > 0 ? '#efe0f0' : '#f0b0b8', X + s * 9 - 1, Y - 12, 3, 3);
  }
}
/** barco de carga, com a vela enrolada */
export function boat(x: Ctx, X: number, Y: number): void {
  R(x, 'rgba(8,20,32,.4)', X - 44, Y, 96, 7);
  form(x, X - 48, Y - 20, 100, 26, OAK, (u, v, i, j) => {
    const half = 1 - v ** 3 * 0.3 - (u < 0 ? 0 : 0.02);
    if (abs(u) > half || v < 0.34 * (1 - u * u)) return -1;
    return cl(0.76 - v * 0.5 - (j % 7 === 0 ? 0.24 : 0) + (hash(i >> 3, j) - 0.5) * 0.12, 0, 0.99);
  });
  for (const [a, w] of [
    [-24, 20],
    [-2, 18],
    [18, 16],
  ] as const) {
    wood(x, X + a, Y - 24, w, 13, PALE, a);
    rim(x, X + a, Y - 24, w, 13);
  }
  wood(x, X - 5, Y - 88, 5, 72, DARK, 2);
  turned(x, X - 3, Y - 88, 62, 9, ['#a99e88', '#d8cdb4', '#f4ecd8'], () => 0.98);
  for (let i = 0; i < 6; i++) R(x, '#7a5a34', X - 28 + i * 10, Y - 89, 1, 11);
}
