import { abs, cl, ctxOf, floor, hash, sheet, sin, type Ctx } from '../art/util';
import { R, cloud, form, glow, shadow, sway, tone, type Tones } from './draw';
import { DIRT } from './dream';
import type { Prop } from './house';
import { bank, dress, pebble, tuft } from './land';
import { bush, cedar } from './village';

/*
 * O BOSQUE, de noite e visto de cima: uma trilha estreita que sobe entre cedros antigos. A vila fica ao sul.
 */
export const GROVE = { w: 620, h: 1500 };
/** a clareira onde a mãe deixa quem joga */
export const CLEARING = { x: 310, y: 1300, r: 74 };
/** a partir daqui, ao norte, a história continua em outra parte */
export const END = 84;
/** até onde dá para voltar, ao sul */
const BACK = 1372;

/** meio da trilha em cada altura do mapa */
export const trail = (Y: number): number => {
  const k = cl((CLEARING.y - Y) / 160);
  return CLEARING.x + (sin(Y * 0.0088) * 78 + sin(Y * 0.021 + 1) * 20) * k;
};
/** onde as forças acabam, e a deusa aparece */
export const GLADE = { x: trail(400), y: 400, r: 58 };
const HALF = 25;
/** distância até a beira do chão aberto: negativa dentro dele */
export const edge = (X: number, Y: number): number =>
  Math.min(
    abs(X - trail(Y)) - HALF,
    ...[CLEARING, GLADE].map((c) => Math.hypot(X - c.x, (Y - c.y) * 1.25) - c.r),
  );

export const openAt = (x: number, y: number): boolean => y > 60 && y < BACK && edge(x, y) < 7;
/** quem insiste em voltar para a vila */
export const atBack = (y: number): boolean => y > BACK - 6;

const MOSS: Tones = ['#1b2c26', '#26392c', '#334a34', '#45603f', '#5d784c'];
const FERN: Tones = ['#2c4c3a', '#426c4c', '#5f8c5c', '#86ac70'];
const ROCK: Tones = ['#2a302e', '#434b46', '#636b60', '#868c7a', '#a8ab94'];

/** a partir desta distância da trilha, os cedros não se mexem */
const DEEP = 78;
/** cedros dos dois lados, de cima para baixo: x, pé e desenho; nenhum cobre a trilha com a copa */
export const FOREST: [number, number, number][] = [];
for (let row = 0; row < 66; row++)
  for (let i = 0; i < 15; i++) {
    const X = i * 44 + (row % 2) * 22 + hash(i, row) * 20 - 10,
      Y = 40 + row * 25 + hash(row, i + 40) * 14;
    if ([0, 20, 45, 70, 95, 120].every((up) => edge(X, Y - up) >= 36 - up * 0.2))
      FOREST.push([X, Y, (i + row) % 3]);
  }

let ground: HTMLCanvasElement | undefined;
let painting: Generator<void> | undefined;
export function stepGrove(): boolean {
  if (!ground) (painting ??= paint()).next();
  return !!ground;
}
export function groveMap(): HTMLCanvasElement {
  while (!stepGrove());
  return ground!;
}
function* paint(): Generator<void> {
  const { w, h } = GROVE,
    c = sheet(w, h),
    x = ctxOf(c),
    strip = sheet(w, 20),
    s = ctxOf(strip);
  for (let top = 0; top < h; top += 20) {
    for (let j = 0; j < 20; j++)
      for (let X = 0; X < w; X++) {
        const Y = top + j,
          d = edge(X, Y) + cloud(X, Y, 9, 3) * 12 - 6,
          col =
            d < 0
              ? tone(DIRT, cloud(X, Y, 9, 5) * 0.5 + hash(X, Y) * 0.2 + 0.14 - (d > -4 ? 0.24 : 0), X, Y)
              : tone(MOSS, cloud(X, Y, 40) * 0.5 + cloud(X, Y, 10, 2) * 0.4 + hash(X, Y) * 0.14 - 0.06, X, Y);
        s.fillStyle = col;
        s.fillRect(X, j, 1, 1);
      }
    x.drawImage(strip, 0, top);
    yield;
  }
  /* folhas secas, gravetos, raízes e pedrinhas */
  for (let i = 0; i < 5200; i++) {
    const X = floor(hash(i, 21) * w),
      Y = floor(hash(i, 22) * h),
      d = edge(X, Y);
    if (d < 0 && i % 5) continue;
    if (i % 7 === 0) R(x, '#6e4a2c', X, Y, 3, 1);
    else if (i % 11 === 0) {
      R(x, '#241a18', X - 1, Y + 1, 5, 2);
      R(x, '#6c6460', X, Y, 3, 2);
      R(x, '#8f867e', X, Y, 2, 1);
    } else if (i % 3 === 0) tuft(x, X, Y, FERN, i);
    else R(x, i % 2 ? '#4f6e43' : '#2a4032', X, Y, 1, 2 + (i % 2));
  }
  for (let i = 0; i < 1500; i++) {
    const X = floor(hash(i, 41) * w),
      Y = floor(hash(i, 42) * h);
    if (edge(X, Y) < 0) pebble(x, X, Y, i, ['#241a18', '#6c6058', '#94877a']);
  }
  yield;
  for (let i = 0; i < 34; i++) {
    /* raízes que atravessam a trilha */
    const Y = 90 + i * 40,
      side = i % 2 ? 1 : -1;
    let X = trail(Y) + side * (HALF + 14),
      Z = Y;
    for (let n = 0; n < 20 + hash(i, 4) * 16; n++) {
      R(x, '#1c1412', X, Z + 1, 3, 2);
      R(x, '#5c4030', X, Z, 3, 1);
      X -= side * 1.6;
      Z += (hash(n, i) - 0.45) * 1.6;
    }
  }
  /* a mata fechada, longe da trilha, já fica pintada no fundo */
  for (const [X, Y, kind] of FOREST)
    if (edge(X, Y) >= DEEP) {
      shadow(x, X + 6, Y - 2, 28, 9, 0.4);
      x.drawImage(cedar(kind), floor(X) - 36, floor(Y) - 126);
      if (kind === 0) yield;
    }
  ground = yield* dress(c, { props: GROVE_PROPS, dark: 0.36, macro: 0.24, seed: 3 });
}

/** samambaia com o pé em (X, Y) */
const ferns: (HTMLCanvasElement | undefined)[] = [];
export function fern(kind: number): HTMLCanvasElement {
  const known = ferns[kind];
  if (known) return known;
  const c = sheet(40, 28),
    x = ctxOf(c);
  for (let k = 0; k < 9; k++) {
    const a = -Math.PI * 0.94 + (k / 8) * Math.PI * 0.88,
      long = 15 + hash(k, kind) * 5;
    for (let r = 1; r < long; r++) {
      const X = 20 + Math.cos(a) * r,
        Y = 25 + sin(a) * r * 1.05 + (r / long) ** 2 * 5,
        w = r % 3 === 0 ? 5 : 2;
      R(x, '#101c1a', X - w / 2, Y + 1, w, 1);
      R(x, FERN[Math.min(3, floor((r / long) * 3 + hash(r, k) * 1.2))]!, X - w / 2, Y, w, 1);
    }
  }
  return (ferns[kind] = c);
}
/** pedra com musgo */
const rocks: (HTMLCanvasElement | undefined)[] = [];
export function rock(kind: number): HTMLCanvasElement {
  const known = rocks[kind];
  if (known) return known;
  const w = 26 + kind * 9,
    h = 18 + kind * 5,
    c = sheet(w + 4, h + 4);
  form(ctxOf(c), 2, 2, w, h, ROCK, (u, v, i, j) => {
    const q = v * 2 - 1;
    if (u * u * 1.05 + (q < 0 ? q * q : q ** 6 * 0.7) > 0.95 + cloud(i, j, 6, kind) * 0.12) return -1;
    return cl(0.62 - q * 0.36 - u * 0.2 + (hash(i >> 1, j >> 1) - 0.5) * 0.3, 0, 0.99);
  });
  const x = ctxOf(c);
  for (let i = 4; i < w; i++)
    for (let j = 3; j < h * 0.5; j++)
      if (cloud(i, j, 5, kind + 4) > 0.42 + j / h && x.getImageData(i, j, 1, 1).data[3]! > 200)
        R(x, hash(i, j) > 0.5 ? '#7c9858' : '#93ad68', i, j, 1, 1);
  return (rocks[kind] = c);
}

export interface GroveProp extends Prop {
  area: [number, number, number, number];
}
function plant(): GroveProp[] {
  const out: GroveProp[] = [];
  for (const [X, Y, kind] of FOREST) {
    const far = edge(X, Y);
    if (far >= DEEP) continue;
    out.push({
      base: Y,
      area: [X - 40, Y - 130, 84, 142],
      draw: (x, t) => {
        shadow(x, X + 6, Y - 2, 28, 9, 0.4);
        if (far < 50) sway(x, cedar(kind), X - 36, Y - 126, t, 1.6);
        else x.drawImage(cedar(kind), floor(X) - 36, floor(Y) - 126);
      },
    });
  }
  /* na beira, samambaias, arbustos e pedras */
  for (let i = 0; i < 120; i++) {
    const Y = 60 + i * 12 + hash(i, 5) * 8,
      s = i % 2 ? 1 : -1;
    let X = trail(Y);
    while (edge(X, Y) < 11 + hash(i, 6) * 12) X += s * 3;
    const n = i % 9;
    if (n === 4)
      out.push({
        base: Y,
        area: [X - 24, Y - 34, 50, 40],
        draw: (x) => {
          const c = rock(i % 2);
          shadow(x, X + 2, Y - 1, c.width * 0.5, 5, 0.4);
          x.drawImage(c, floor(X - c.width / 2), floor(Y - c.height + 3));
        },
      });
    else if (n === 7)
      out.push({ base: Y, area: [X - 20, Y - 24, 42, 32], draw: (x) => bush(x, X, Y, i % 2) });
    else
      out.push({
        base: Y,
        area: [X - 20, Y - 26, 40, 30],
        draw: (x, t) => sway(x, fern(i % 3), X - 20, Y - 25, t + i, 1.2),
      });
  }
  return out;
}
export const GROVE_PROPS = plant();

/** colunas de luar que descem entre as copas */
const SHAFTS = [1296, 1130, 940, 770, 590, 410, 230];
export function moonlight(x: Ctx, t: number, top: number, high: number): void {
  for (const Y of SHAFTS) {
    if (Y < top - 60 || Y > top + high + 160) continue;
    const X = trail(Y),
      a = 0.2 + 0.03 * sin(t * 0.7 + Y);
    glow(x, X, Y, 62, '140,176,255', a * 1.9);
    x.save();
    x.globalCompositeOperation = 'screen';
    for (let i = 0; i < 26; i++) {
      const v = i / 26;
      x.fillStyle = `rgba(150,184,255,${(a * 0.62 * v * cl((1 - v) * 3.4)).toFixed(3)})`;
      x.fillRect(floor(X + 70 - v * 70 - 13 - v * 9), floor(Y - 170 + v * 176), floor(26 + v * 18), 7);
    }
    x.restore();
  }
}

/** vaga-lumes e neblina rente ao chão, por cima da noite */
export function groveAir(x: Ctx, t: number, top: number, high: number): void {
  for (let i = 0; i < 9; i++) {
    const Y = floor(top / 61 + i) * 61 + sin(t * 0.2 + i) * 12,
      X = trail(Y) + sin(t * 0.16 + i * 1.9) * 90 - 60;
    bank(x, X + 65, Y, 210, 34, 0.17);
  }
  for (let i = 0; i < 52; i++) {
    const Y = 70 + ((i * 29) % (GROVE.h - 160)) + sin(t * 0.5 + i * 2) * 16,
      X = trail(Y) + (hash(i, 8) - 0.5) * 150 + sin(t * 0.37 + i) * 18,
      on = sin(t * 1.4 + i * 1.7);
    if (on < 0 || Y < top || Y > top + high) continue;
    glow(x, X, Y, 9, '190,240,120', 0.5 * on);
    R(x, '#eaffa8', X, Y, 1, 1);
  }
}

/** o clarão da vila em chamas, lá embaixo; k: força, de 0 a 1 */
export function farFire(x: Ctx, t: number, k: number): void {
  if (k <= 0) return;
  const beat = 1 + 0.08 * sin(t * 5) + 0.05 * sin(t * 13);
  glow(x, CLEARING.x, GROVE.h - 30, 350, '255,96,40', 0.8 * k * beat);
  glow(x, CLEARING.x - 60, GROVE.h - 40, 210, '255,150,60', 0.4 * k * beat);
}
