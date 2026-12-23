import { TAU, cos, sin, type Ctx } from '../art/util';
import { INK, R, glow } from './draw';

/*
 * A KATANA CURTA e a força azul do braço de luz. Os cortes giram em volta do ombro: a mesma conta diz
 * onde fica a mão (no desenho da pessoa) e para onde a lâmina aponta.
 */
/** posição dos golpes da katana na lista de golpes: dois cortes e o soco de luz; e a onda do salto duplo */
export const CUT = 7;
export const CUT_BACK = 8;
export const PALM = 9;
export const WAVE = 10;
export const slashes = (n: number): boolean => n === CUT || n === CUT_BACK;

type Side = 'down' | 'up' | 'side';
const LONG = 21;

/** quanto do corte já passou, de 0 a 1, conforme o momento do golpe */
export const cutAt = (k: number): number => (k < 0.14 ? 0 : k > 0.5 ? 1 : 1 - (1 - (k - 0.14) / 0.36) ** 3);

/** ângulo da lâmina: o primeiro corte desce, o segundo volta subindo */
function angle(side: Side, n: number, p: number, slant: number): number {
  const [from, to] = n === CUT ? [-1.95, 1.2] : [1.45, -1.8],
    rel = from + (to - from) * p;
  return side === 'side' ? rel + slant : (side === 'down' ? Math.PI / 2 : -Math.PI / 2) - rel + slant;
}
/** a mão da katana, contada do ombro */
export function grip(side: Side, n: number, p: number, slant: number): [number, number] {
  const a = angle(side, n, p, slant);
  return [
    (side === 'side' ? 1 : side === 'down' ? -2 : 2) + cos(a) * 11,
    5 + sin(a) * (side === 'side' ? 11 : 8),
  ];
}

/** a lâmina na mão; sh é a altura dos ombros */
export function blade(x: Ctx, side: Side, sh: number, n: number, k: number, slant: number): void {
  const p = Math.round(cutAt(k) * 6) / 6,
    a = angle(side, n, p, slant),
    [hx, hy] = grip(side, n, p, slant),
    flat = side === 'side' ? 1 : 0.86,
    dot = (r: number, off: number, c: string, s = 2) =>
      R(x, c, hx + cos(a) * r - sin(a) * off, sh + hy + (sin(a) * r + cos(a) * off) * flat, s, s);
  for (let r = -5; r <= LONG + 1; r++) dot(r, -1, INK, 4);
  for (let r = -4; r < 1; r++) dot(r, 0, r % 2 ? '#7a2a2c' : '#c9b48a');
  for (const o of [-2, -1, 0, 1, 2]) dot(1, o, '#d8a848');
  for (let r = 2; r <= LONG; r++) {
    dot(r, 0, '#8fa2b4');
    dot(r, -0.6, r % 7 === 3 ? '#ffffff' : '#e2ebf2', 1);
  }
}

/** a meia-lua que a lâmina deixa no ar */
export function crescent(x: Ctx, side: Side, sh: number, n: number, k: number, slant: number): void {
  if (k < 0.16 || k > 0.8) return;
  const p = cutAt(k),
    fade = k < 0.45 ? 1 : 1 - (k - 0.45) / 0.35,
    cx = side === 'side' ? 1 : 0,
    flat = side === 'side' ? 1 : 0.8,
    tail = Math.max(0, p - 0.85);
  for (let i = 0; i <= 46; i++) {
    const u = i / 46,
      a = angle(side, n, tail + (p - tail) * u, slant),
      thick = 1 + 6 * u * sin(Math.min(1, u * 1.1) * Math.PI * 0.86);
    for (let j = 0; j < thick; j += 1.5)
      R(
        x,
        j < 1.5
          ? `rgba(255,255,255,${(fade * (0.35 + 0.65 * u)).toFixed(2)})`
          : `rgba(168,208,240,${(fade * u * 0.75).toFixed(2)})`,
        cx + cos(a) * (32 - j),
        sh + 5 + sin(a) * (32 - j) * flat,
        2,
        2,
      );
  }
}

/** a bainha na cintura, do lado esquerdo; held: a katana está na mão, e a bainha, vazia */
export function sheath(x: Ctx, side: Side, hip: number, held: boolean): void {
  const [ax, ay, bx, by] =
    side === 'side'
      ? [6, hip - 4, -13, hip + 5]
      : side === 'down'
        ? [6, hip - 4, 14, hip + 11]
        : [-6, hip - 4, -14, hip + 11];
  const seg = (u: number, c: string, s: number, o = 0) =>
    R(x, c, ax + (bx - ax) * u - o, ay + (by - ay) * u - o, s, s);
  for (let i = 0; i <= 20; i++) seg(i / 20, INK, 5, 1);
  for (let i = 0; i <= 20; i++) {
    seg(i / 20, i > 17 ? '#c79a48' : '#38262e', 3);
    seg(i / 20, i > 17 ? '#f0d080' : '#7a4a52', 1);
  }
  if (held) return;
  /* o cabo aparece na frente da cintura */
  for (let i = 1; i <= 7; i++) seg(-i / 20, INK, 5, 1);
  seg(0, '#d8a848', 3);
  for (let i = 1; i <= 6; i++) seg(-i / 20, i % 2 ? '#7a2a2c' : '#c9b48a', 3);
}

/** a força do braço de luz: anéis que se abrem na direção do soco; u de 0 a 1 */
export function palmBlast(x: Ctx, X: number, Y: number, dx: number, dy: number, u: number): void {
  if (u <= 0 || u >= 1) return;
  const open = 1 - (1 - u) ** 3,
    fade = (1 - u) ** 0.8,
    turn = Math.atan2(dy, dx);
  glow(x, X + dx * 10, Y + dy * 8, 26 + 30 * open, '90,170,255', 0.75 * fade);
  for (const [off, size, c] of [
    [0, 1, '159,226,255'],
    [11, 0.7, '255,255,255'],
    [20, 0.45, '90,170,255'],
  ] as const) {
    const cx = X + dx * (6 + off * open),
      cy = Y + dy * (6 + off * open) * 0.85;
    for (let i = 0; i < 34; i++) {
      const a = (i / 34) * TAU,
        /* anel visto quase de lado, atravessado na direção do golpe */
        p = cos(a) * (3 + 5 * open) * size,
        q = sin(a) * (6 + 17 * open) * size;
      R(
        x,
        `rgba(${c},${fade.toFixed(2)})`,
        cx + p * cos(turn) - q * sin(turn),
        cy + (p * sin(turn) + q * cos(turn)) * 0.9,
        2,
        2,
      );
    }
  }
  for (let i = 0; i < 14; i++) {
    const s = (i / 13 - 0.5) * 1.5,
      far = open * (20 + ((i * 7) % 5) * 6);
    R(
      x,
      i % 2 ? '#ffffff' : '#9fe2ff',
      X + cos(turn + s) * far,
      Y + sin(turn + s) * far * 0.9,
      fade > 0.5 ? 2 : 1,
      2,
    );
  }
}

/** a onda do salto duplo: um disco de força azul que se abre embaixo dos pés; u de 0 a 1 */
export function liftWave(x: Ctx, X: number, Y: number, u: number): void {
  if (u <= 0 || u >= 1) return;
  const open = 1 - (1 - u) ** 3,
    fade = (1 - u) ** 0.8;
  glow(x, X, Y, 24 + 26 * open, '80,160,255', 0.8 * fade);
  for (const [k, c, lift] of [
    [1, '159,226,255', 0],
    [0.68, '255,255,255', 3],
    [0.4, '90,170,255', 7],
  ] as const)
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * TAU,
        r = (7 + 25 * open) * k;
      R(x, `rgba(${c},${fade.toFixed(2)})`, X + cos(a) * r, Y + sin(a) * r * 0.42 + lift * open, 2, 2);
    }
  /* riscos de luz que descem do braço */
  for (let i = 0; i < 9; i++) {
    const s = (i - 4) * 3.4;
    for (let j = 0; j < 8 * fade; j++)
      R(
        x,
        `rgba(200,236,255,${(fade * (1 - j / 9)).toFixed(2)})`,
        X + s * (1 + open),
        Y - 6 + open * 12 + j * 1.6 - Math.abs(s) * 0.4,
        1,
        2,
      );
  }
}
