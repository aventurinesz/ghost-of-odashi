import { fade } from '../art/frame';
import { cl, ctxOf, floor, hash, min, sheet, sin, ss, type Ctx } from '../art/util';
import type { Hero } from '../state/game';
import {
  INK,
  R,
  TREE,
  cloud,
  form,
  glow,
  mood,
  openView,
  pixelPetals,
  sakuraTree,
  shadow,
  showView,
  sway,
  tone,
  turned,
  type Tones,
} from './draw';
import { person } from './people';

const GRASS: Tones = ['#26402f', '#345238', '#456641', '#5b7c4a', '#7a9657'];
export const DIRT: Tones = ['#54402f', '#6b533c', '#836a4c', '#9c8260'];
export const STONE: Tones = ['#3b3b44', '#54555e', '#70727a', '#8d8f94', '#adaeae'];
const GATE: Tones = ['#3d1214', '#5e1c1b', '#852b23', '#a8412f', '#c9634a'];

let ground: HTMLCanvasElement | undefined;

/** chão do jardim: gramado manchado de sol, terra batida e lajes */
function paintGround(w: number, h: number): HTMLCanvasElement {
  if (ground?.width === w && ground.height === h) return ground;
  const c = sheet(w, h),
    x = ctxOf(c),
    mid = w / 2,
    bend = (Y: number) => mid + sin(Y * 0.024) * 7,
    edge = (Y: number, s: number) => 27 + cloud(s * 40, Y, 9, 3) * 9;
  for (let Y = 0; Y < h; Y++)
    for (let X = 0; X < w; X++) {
      const d = Math.abs(X - bend(Y)),
        e = edge(Y, X < mid ? -1 : 1);
      if (d < e) {
        const n = cloud(X, Y, 7, 5) * 0.6 + hash(X, Y) * 0.25 + 0.15 - (d > e - 3 ? 0.3 : 0);
        R(x, tone(DIRT, n, X, Y), X, Y, 1, 1);
      } else {
        const n =
          cloud(X, Y, 34) * 0.55 + cloud(X, Y, 11, 2) * 0.35 + hash(X, Y) * 0.1 - (d < e + 2 ? 0.3 : 0);
        R(x, tone(GRASS, n * 1.05, X, Y), X, Y, 1, 1);
      }
    }
  /* lâminas de capim e flores miúdas */
  for (let i = 0; i < (w * h) / 60; i++) {
    const X = hash(i, 1) * w,
      Y = hash(i, 2) * h;
    if (Math.abs(X - bend(Y)) < 36) continue;
    const c = GRASS[i % 3 ? 4 : 0]!;
    R(x, c, X, Y, 1, 3);
    R(x, c, X + 2, Y + 1, 1, 2);
    if (i % 23 === 0) {
      const f = ['#c9c6b4', '#b89a4c', '#8a86b8'][i % 3]!;
      R(x, f, X - 1, Y - 1, 3, 1);
      R(x, f, X, Y - 2, 1, 3);
      R(x, '#6b5a2c', X, Y - 1, 1, 1);
    }
  }
  /* lajes com musgo, em três por fileira */
  for (let j = 0; j * 13 < h + 13; j++)
    for (let i = 0; i < 3; i++) {
      const Y = j * 13 - 6 + hash(j, i) * 2,
        sw = 13 + floor(hash(i, j) * 5),
        X = bend(Y) - 25 + i * 17 + (j % 2) * 3 + hash(j, i + 5) * 2;
      form(
        x,
        X,
        Y,
        sw,
        10,
        STONE,
        (u, v, a, b) => {
          const q = v * 2 - 1;
          if (u ** 4 + q ** 4 > 0.92) return -1;
          return cl(
            0.66 - q * 0.26 - u * 0.12 + (hash(a + X, b + Y) - 0.5) * 0.22 - (q > 0.55 ? 0.25 : 0),
            0,
            0.99,
          );
        },
        '#2a2422',
      );
      if (hash(j, i * 3) > 0.55) {
        R(x, GRASS[1]!, X + sw - 4, Y + 7, 4, 2);
        R(x, GRASS[3]!, X + sw - 3, Y + 7, 2, 1);
      }
      if (hash(j, i * 7) > 0.6) R(x, STONE[0]!, X + 4, Y + 3, 4, 1);
    }
  /* pétalas caídas, mais juntas perto das árvores */
  for (let i = 0; i < (w * h) / 110; i++) {
    const X = hash(i, 11) * w,
      Y = hash(i, 12) * h;
    if (hash(i, 13) > 0.25 + (Math.abs(X - mid) / w) * 1.5) continue;
    R(x, i % 3 ? '#c98a93' : '#8a4a5c', X, Y, 2, 1);
    if (i % 4 === 0) R(x, '#e3bcb8', X, Y - 1, 1, 1);
  }
  return (ground = c);
}

/** as cores da chama: a borda e os dois tons do miolo, que se alternam */
const FLAME = ['#ffb84a', '#ffe9a0', '#fff6cf'] as const;
/** lanterna de pedra, com (cx, base) no pé */
export function lantern(
  x: Ctx,
  cx: number,
  base: number,
  t: number,
  fire: readonly [string, string, string] = FLAME,
): void {
  shadow(x, cx + 3, base - 1, 13, 4);
  turned(x, cx, base - 5, 20, 5, STONE, () => 0.95);
  turned(x, cx, base - 21, 8, 16, STONE, () => 0.95);
  turned(x, cx, base - 25, 18, 4, STONE, (v) => 1 - v * 0.3);
  R(x, INK, cx - 7, base - 37, 14, 12);
  R(x, fire[0], cx - 5, base - 36, 10, 10);
  R(x, floor(t * 7) % 3 ? fire[1] : fire[2], cx - 3, base - 34, 6, 7);
  for (const a of [-6, -1, 5]) R(x, STONE[1]!, cx + a, base - 37, 2, 12);
  turned(x, cx, base - 45, 28, 8, STONE, (v) => 0.16 + v ** 1.6 * 0.84);
  turned(x, cx, base - 49, 6, 5, STONE, (v) => 0.5 + v * 0.4);
}

/** torii: o portal de madeira sobre o caminho */
export function torii(x: Ctx, cx: number, base: number): void {
  for (const s of [-1, 1]) {
    const X = cx + s * 41;
    shadow(x, X + 5, base - 1, 13, 4, 0.45);
    form(x, X - 5, base - 78, 10, 78, GATE, (u, _, i, j) =>
      cl(0.62 - (u + 0.3) ** 2 * 0.45 + (hash(i, floor(j / 9) + s) - 0.5) * 0.3, 0, 0.99),
    );
    turned(x, X, base - 9, 15, 9, STONE, () => 0.95);
  }
  const beam = (w: number, Y: number, h: number, T: Tones, curve: number) =>
    form(x, cx - w / 2, Y, w, h, T, (u, v, i, j) => {
      const q = (j - (1 - u * u) * curve) / (h - curve);
      return q < 0 || q > 1 ? -1 : cl(0.85 - q * 0.6 + (hash(floor(i / 7), j) - 0.5) * 0.25 + v * 0, 0, 0.99);
    });
  beam(100, base - 66, 7, GATE, 0);
  beam(122, base - 88, 14, GATE, 5);
  beam(132, base - 95, 12, ['#17131a', '#25202a', '#39333f', '#544c58'], 6);
  form(x, cx - 6, base - 80, 12, 15, ['#17131a', '#2b242c', '#443a40'], (u, v) => 0.8 - v * 0.6 - u * 0.1);
  R(x, '#a8823e', cx - 4, base - 78, 8, 1);
  R(x, '#a8823e', cx - 4, base - 68, 8, 1);
  /* corda sagrada com tiras de papel */
  for (let i = -36; i <= 36; i++) {
    const Y = base - 57 + (1 - (i / 36) ** 2) * 5;
    R(x, i % 4 < 2 ? '#a08a5c' : '#6e5c3a', cx + i, Y, 1, 3);
    if (Math.abs(i) === 12 || Math.abs(i) === 26) {
      R(x, '#cfc9ba', cx + i, Y + 3, 3, 3);
      R(x, '#a5a094', cx + i + 1, Y + 6, 3, 3);
      R(x, '#cfc9ba', cx + i, Y + 9, 3, 3);
    }
  }
}

function tuft(x: Ctx, X: number, Y: number, t: number, i: number): void {
  for (let k = 0; k < 5; k++) {
    const h = 5 + floor(hash(i, k) * 6),
      d = Math.round(sin(t * 1.8 + i + k * 0.3) * 1.2);
    R(x, GRASS[k % 2 ? 4 : 1]!, X + k * 2, Y - (h >> 1), 1, h >> 1);
    R(x, GRASS[k % 2 ? 4 : 2]!, X + k * 2 + d, Y - h, 1, h - (h >> 1));
  }
}

/** Escolha do personagem: quem está em destaque abre os olhos e fica na luz. */
export function paintChoose(t: number, hero: Hero, leaving: number): void {
  const v = openView(180, 190),
    { x, w, h } = v,
    gap = 20,
    /* em pé, os cartões ocupam a metade de baixo da tela */
    tall = w < h,
    base = floor(h * (tall ? 0.4 : 0.69));
  x.drawImage(paintGround(w, h), 0, 0);

  /* tudo o que fica em pé entra numa fila, de trás para a frente */
  const things: [number, () => void][] = [];
  const side = floor(min(w * 0.17, 44)) + 78;
  for (let j = 0; j * 74 < h + 110; j++)
    for (const s of [-1, 1]) {
      const X = floor(w / 2 + s * (side - 4 + hash(j, s + 2) * 16)),
        Y = 40 + j * 74 + floor(hash(j, s + 4) * 16),
        kind = (j * 2 + (s > 0 ? 1 : 0)) % 4;
      things.push([
        Y,
        () => {
          shadow(x, X + 8, Y - 2, 46, 13, 0.3);
          sway(x, sakuraTree(kind), X - TREE.w / 2, Y - TREE.h + 6, t, 3);
        },
      ]);
    }
  const gate = base - floor(tall ? 28 : h * 0.08),
    lamps = [-1, 1].map((s) => floor(w / 2 + s * 66));
  things.push([gate, () => torii(x, floor(w / 2), gate)]);
  for (const X of lamps) things.push([gate + 14, () => lantern(x, X, gate + 14, t)]);
  for (let i = 0; i < 16; i++) {
    const X = floor(w / 2 + (i % 2 ? 1 : -1) * (40 + hash(i, 3) * 46)),
      Y = floor(hash(i, 6) * h);
    things.push([Y, () => tuft(x, X, Y, t, i)]);
  }
  const place = (who: Hero) => floor(w / 2 + (who === 'odashi' ? -gap : gap)),
    other: Hero = hero === 'odashi' ? 'atsu' : 'odashi';
  things.push([base, () => person(x, other, place(other), base, { asleep: true, t })]);
  things.sort((a, b) => a[0] - b[0]).forEach(([, d]) => d());

  /* anoitecer: escurece tudo e deixa a luz desenhar a cena */
  x.save();
  x.globalCompositeOperation = 'multiply';
  x.fillStyle = '#b8bcd8';
  x.fillRect(0, 0, w, h);
  x.restore();
  const flick = 0.05 * sin(t * 8) + 0.03 * sin(t * 13);
  for (const X of lamps) glow(x, X, gate - 17, 66, '255,160,76', 0.62 + flick);
  const X = place(hero);
  glow(x, X, base - 14, 46, '255,190,110', 0.62);
  /* fagulhas em volta de quem foi escolhido */
  for (let i = 0; i < 12; i++) {
    const u = (t * 0.35 + i / 12) % 1;
    R(
      x,
      u < 0.5 ? '#ffc46a' : '#c8683a',
      X - 20 + ((i * 17) % 41) + sin(t * 2 + i) * 3,
      base - u * 62,
      1,
      1 + (i % 2),
    );
  }
  /* névoa rasteira */
  for (let i = 0; i < 9; i++) {
    const a = ((hash(i, 1) * (w + 160) + t * (4 + hash(i, 2) * 5)) % (w + 160)) - 80,
      b = h * (0.12 + hash(i, 3) * 0.85),
      r = 44 + hash(i, 4) * 34;
    x.save();
    x.translate(floor(a), floor(b));
    x.scale(1, 0.24);
    glow(x, 0, 0, r, '150,166,204', 0.18);
    x.restore();
  }
  mood(v, '8,6,20', 0.6, '#ffffff');
  person(x, hero, X, base, { t });
  pixelPetals(x, w, h, t * 1.3, 24);
  showView(v.scale);
  /* transições em degraus, no espírito do pixel */
  fade(0x050103, floor((1 - ss(0, 1.2, t)) * 8) / 8);
  if (leaving >= 0) fade(0x050103, floor(ss(0.1, 1.2, leaving) * 8) / 8);
}

/** pálpebras em degraus: 0 fechadas, 2 bem abertas */
export function eyelids(open: number, w: number, h: number, x: Ctx): void {
  if (open >= 2) return;
  for (let X = 0; X < w; X += 4) {
    const u = (X + 2) / w,
      a = floor((open * h * (0.25 + 0.6 * sin(u * 3.1416))) / 4) * 2;
    R(x, '#050103', X, 0, 4, h / 2 - a);
    R(x, '#050103', X, h / 2 + a, 4, h);
  }
}
