import { cl, ctxOf, hash, sheet, sin, type Ctx } from '../art/util';
import { INK, OAK, PALE, R, form, shadow } from './draw';

/* TRONCOS DE TREINO e os números de dano. */
const W = 26,
  H = 46;
let trunk: HTMLCanvasElement | undefined;

/** tronco fincado no chão, com corda enrolada onde se bate; o pé fica em (13, 44) */
function paintTrunk(): HTMLCanvasElement {
  const c = sheet(W, H),
    x = ctxOf(c);
  form(x, 5, 6, 16, 38, OAK, (u, _, i, j) =>
    cl(0.62 - u * 0.34 + (hash(i, j >> 2) - 0.5) * 0.36 + (i % 5 === 0 ? -0.14 : 0), 0, 0.99),
  );
  /* corte no alto, com os anéis da madeira */
  form(x, 5, 2, 16, 8, PALE, (u, v) => {
    const r = u * u + (v * 2 - 1) ** 2;
    return r > 1 ? -1 : cl(0.72 - (Math.floor(r * 5) % 2) * 0.24, 0, 0.99);
  });
  /* corda de palha */
  for (let k = 0; k < 6; k++) {
    const Y = 16 + k * 2;
    R(x, '#5e4628', 4, Y, 18, 2);
    for (let i = 0; i < 18; i++) if ((i + k) % 3) R(x, i < 12 ? '#d9bd80' : '#a88a5c', 4 + i, Y, 1, 1);
  }
  R(x, INK, 4, 15, 18, 1);
  R(x, INK, 4, 28, 18, 1);
  /* terra e capim no pé */
  for (let i = 0; i < 7; i++) R(x, i % 2 ? '#3b5a3a' : '#66834d', 3 + i * 3, 41 + (i % 2), 1, 3);
  return c;
}

/** lean: quantos pontos o alto do tronco se inclina */
export function post(x: Ctx, X: number, Y: number, lean: number): void {
  trunk ??= paintTrunk();
  shadow(x, X + 3, Y - 1, 12, 4);
  if (Math.abs(lean) < 0.3) {
    x.drawImage(trunk, X - 13, Y - 44);
    return;
  }
  for (let j = 0; j < H; j += 2)
    x.drawImage(trunk, 0, j, W, 2, X - 13 + Math.round(lean * (1 - j / H)), Y - 44 + j, W, 2);
}

/** algarismos de 5 por 7 pontos */
const DIGITS = [
  '01110100011001110101110011000101110',
  '00100011000010000100001000010001110',
  '01110100010000100010001000100011111',
  '11110000010000101110000010000111110',
  '00010001100101010010111110001000010',
  '11111100001111000001000011000101110',
  '01110100001000011110100011000101110',
  '11111000010001000100010000100001000',
  '01110100011000101110100011000101110',
  '01110100011000101111000010000101110',
];
/** número com contorno, com o meio em X */
export function digits(x: Ctx, n: number, X: number, Y: number, c: string): void {
  const text = String(n),
    left = Math.round(X - (text.length * 6 - 1) / 2);
  for (const [grow, col] of [
    [1, INK],
    [0, c],
  ] as const)
    [...text].forEach((d, k) =>
      [...DIGITS[Number(d)]!].forEach((on, i) => {
        if (on === '1')
          R(x, col, left + k * 6 + (i % 5) - grow, Y + Math.floor(i / 5) - grow, 1 + grow * 2, 1 + grow * 2);
      }),
    );
}

/** balanço de quem levou um golpe há t segundos */
export const wobble = (t: number, force: number): number => force * sin(t * 26 + 1) * Math.exp(-t * 5.5);
