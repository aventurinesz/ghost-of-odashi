import { FIELDS } from '../art/riceScript';
import { cl, ctxOf, floor, hash, sheet, sin, type Ctx } from '../art/util';
import { R, form, shadow, type Tones } from './draw';

/** O ARROZ: as duas plantações maduras, o corte e a sacola. */
export const COLS = 6;
export const ROWS = 4;
/** tamanho de cada lugar da plantação */
const CW = 25;
const CH = 29;
/** canto de cada plantação, na ordem em que são colhidas */
export const PADDIES = [
  { x: 300, y: 760, w: COLS * CW, h: ROWS * CH },
  { x: 108, y: 760, w: COLS * CW, h: ROWS * CH },
];

const at = (field: number, i: number): string | undefined => FIELDS[field]![floor(i / COLS)]?.[i % COLS];
export const isRock = (field: number, i: number): boolean => at(field, i) === '#';
export const startOf = (field: number): number => FIELDS[field]!.join('').indexOf('S');
/** quantos lugares há para colher */
export const total = (field: number): number => FIELDS[field]!.join('').replaceAll('#', '').length;
/** onde ficam os pés de quem está no lugar i */
export const spot = (field: number, i: number): { x: number; y: number } => ({
  x: PADDIES[field]!.x + (i % COLS) * CW + CW / 2,
  y: PADDIES[field]!.y + floor(i / COLS) * CH + 20,
});
/** o lugar vizinho, ou undefined fora da plantação */
export function beside(i: number, dx: number, dy: number): number | undefined {
  const c = (i % COLS) + dx,
    r = floor(i / COLS) + dy;
  return c < 0 || r < 0 || c >= COLS || r >= ROWS ? undefined : r * COLS + c;
}

const EAR: Tones = ['#7a5422', '#a07430', '#c49a48', '#e2c070'];
const STEM: Tones = ['#5c5a2a', '#7c7834', '#9c9444'];
const SACK: Tones = ['#5e4628', '#836440', '#a58558', '#c4a676', '#dcc498'];
const ROCK: Tones = ['#33353c', '#4b4d55', '#686a72', '#878990', '#a6a7a8'];

const made = new Map<string, HTMLCanvasElement>();
function once(key: string, w: number, h: number, paint: (x: Ctx) => void): HTMLCanvasElement {
  let c = made.get(key);
  if (!c) {
    c = sheet(w, h);
    paint(ctxOf(c));
    made.set(key, c);
  }
  return c;
}

/** um lugar de arroz maduro, com as espigas pesadas; lean é a inclinação do vento */
const tuft = (kind: number, lean: number) =>
  once(`tuft${kind}/${lean}`, 34, 40, (x) => {
    for (let n = 0; n < 16; n++) {
      const back = n < 8,
        X = 6 + (n % 8) * 3 + floor(hash(n, kind) * 2),
        foot = (back ? 27 : 36) + floor(hash(n, kind + 5) * 3),
        tall = 15 + floor(hash(n, kind + 9) * 5),
        s = hash(n, kind + 13) > 0.5 ? 1 : -1;
      for (let j = 0; j < tall; j++) {
        const k = j / tall;
        R(x, STEM[k < 0.35 ? 0 : (n + j) % 5 ? 1 : 2]!, X + Math.round(lean * k * k * 2), foot - j, 1, 1);
      }
      /* a espiga se curva para o lado e pende */
      const top = X + lean * 2;
      for (let j = 0; j < 7; j++) {
        const a = top + s * Math.min(3, floor(j * 0.8)),
          b = foot - tall + floor((j * j) / 7);
        R(x, EAR[0]!, a - 1, b, 3, 2);
        R(x, EAR[back ? 1 + (j % 2) : 2 + (j % 2)]!, a, b, 1 + (j % 2), 1);
      }
    }
  });
const rock = (kind: number) =>
  once(`rock${kind}`, 26, 24, (x) => {
    form(x, 2, 4, 22, 17, ROCK, (u, v, i, j) => {
      const q = v * 2 - 1,
        edge = u * u + q * q * (q > 0 ? 0.8 : 1) + (hash(i >> 2, (j >> 2) + kind) - 0.5) * 0.2;
      return edge > 0.95 ? -1 : cl(0.62 - q * 0.38 - u * 0.2 + (hash(i, j + kind) - 0.5) * 0.18, 0, 0.99);
    });
    R(x, '#4a6a3c', 6, 8, 5, 2);
    R(x, '#6b8a45', 7, 7, 3, 1);
  });

/** marcas dos lugares já colhidos: lama revirada e tocos */
export function paintCut(x: Ctx, field: number, cut: ReadonlySet<number>): void {
  for (const i of cut) {
    const { x: X, y: Y } = spot(field, i);
    x.fillStyle = 'rgba(52,34,24,.62)';
    x.fillRect(floor(X) - 11, Y - 16, 23, 23);
    x.fillRect(floor(X) - 9, Y - 18, 19, 27);
    for (let n = 0; n < 9; n++) {
      const a = X - 9 + (n % 3) * 8 + hash(n, i) * 3,
        b = Y - 9 + floor(n / 3) * 7;
      R(x, '#2e1f18', a - 1, b, 4, 1);
      R(x, EAR[1]!, a, b - 3, 1, 3);
      R(x, EAR[2]!, a + 2, b - 2, 1, 2);
    }
  }
}

/** o que ainda está de pé em cada plantação, para entrar na ordem de desenho junto com as pessoas */
export function standing(
  field: number,
  cut: ReadonlySet<number>,
): { base: number; draw: (x: Ctx, t: number) => void }[] {
  return Array.from({ length: COLS * ROWS }, (_, i) => i)
    .filter((i) => !cut.has(i))
    .map((i) => {
      const { x: X, y: Y } = spot(field, i);
      return {
        base: Y + 6,
        draw: (x: Ctx, t: number) => {
          if (isRock(field, i)) {
            shadow(x, X + 2, Y + 3, 12, 5, 0.4);
            x.drawImage(rock(i % 3), floor(X) - 13, Y - 16);
            return;
          }
          const lean = Math.round(sin(t * 1.5 - X * 0.03 + Y * 0.015) * 1.3);
          x.drawImage(tuft(i % 4, lean), floor(X) - 17, Y - 30);
        },
      };
    });
}

/** palha que voa ao cortar; u vai de 0 a 1 */
export function chaff(x: Ctx, X: number, Y: number, u: number): void {
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2,
      far = 5 + u * (10 + (i % 4) * 4);
    x.globalAlpha = 1 - u;
    R(
      x,
      EAR[1 + (i % 3)]!,
      X + Math.cos(a) * far,
      Y - 12 + sin(a) * far * 0.6 - sin(u * Math.PI) * 10,
      1 + (i % 2) * 2,
      1,
    );
  }
  x.globalAlpha = 1;
}

/** sacola de pano cheia de arroz; (X, Y) é o meio dela */
export function sack(x: Ctx, X: number, Y: number, w: number, h: number): void {
  const c = once(`sack${w}/${h}`, w + 4, h + 9, (g) => {
    /* boca amarrada com corda */
    form(g, w / 2 - 2, 1, 8, 6, SACK, (u, v) => (Math.abs(u) > 1 - v * 0.45 ? -1 : 0.75 - u * 0.25));
    form(g, 2, 6, w, h, SACK, (u, v, i, j) => {
      const q = v * 2 - 1;
      if (Math.abs(u) ** 2.4 + Math.abs(q) ** (q > 0 ? 3.4 : 2) > 1) return -1;
      const fold = Math.abs(u * 3 + q) % 1.4 < 0.16 && q < 0 ? 0.2 : 0;
      return cl(0.72 - u * 0.24 - q * 0.26 - fold + (hash(i, j) - 0.5) * 0.12, 0, 0.99);
    });
    R(g, '#6e2a24', w / 2 - 2, 6, 8, 2);
    R(g, '#a8493a', w / 2 - 1, 6, 5, 1);
  });
  x.drawImage(c, X - w / 2 - 2, Y - h / 2 - 6);
}
