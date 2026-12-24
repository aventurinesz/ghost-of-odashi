import type { Land, Rise } from '../game/terrain';
import { abs, cl, ctxOf, floor, hash, min, sheet, sin, type Ctx } from '../art/util';
import { INK, OAK, R, cloud, form, glow, rim, shadow, sway, tone, wood, type Tones } from './draw';
import { STONE } from './dream';
import { CLIFF, SNOW, crag, cliffTone } from './foothill';
import { rock } from './grove';
import type { Box } from './house';
import { bank, plume, tuft } from './land';
import { cedar, type VillageProp } from './village';

/*
 * O ALTO DAS MONTANHAS: o que a vila dos ferreiros e a montanha dos caçadores têm em comum.
 * Terra com neve, fendas com névoa no fundo, pedras em que se sobe, pinheiros nevados e o ar frio.
 */
const FIELD: Tones = ['#4a5a5c', '#66777a', '#8d9ca6', '#b2c0cc', '#d3dde5', '#eef3f6'];
const EARTH: Tones = ['#3a3532', '#4d4640', '#625950', '#7a6f62', '#948979'];
const MIST: Tones = ['#141824', '#1c2234', '#293148', '#3b4560', '#56627e', '#7a88a2', '#a3b0c4'];

/** distância até uma caixa de cantos redondos: negativa dentro dela */
export function pad(X: number, Y: number, cx: number, cy: number, a: number, b: number, r = 60): number {
  const u = Math.max(0, abs(X - cx) - a + r),
    v = Math.max(0, abs(Y - cy) - b + r);
  return Math.hypot(u, v) - r;
}
/** trilha entre dois pontos, com a meia largura */
export type Way = readonly [number, number, number, number, number];
export function along(ways: readonly Way[], X: number, Y: number): number {
  let best = 999;
  for (const [a, b, c, d, r] of ways) {
    const u = c - a,
      v = d - b,
      k = cl(((X - a) * u + (Y - b) * v) / (u * u + v * v));
    best = min(best, Math.hypot(X - a - u * k, Y - b - v * k) - r);
  }
  return best;
}

export interface Painted {
  land: Land;
  /** onde o paredão do norte encontra o chão */
  low: (x: number) => number;
  /** distância até a beira do calçamento: negativa dentro dele */
  road: (x: number, y: number) => number;
  /** degraus talhados no paredão */
  stair: { x: number; half: number };
}

/** a neve amontoada pelo vento: lombos compridos e baixos, de tamanhos diferentes */
const drifts = (X: number, Y: number): number =>
  cloud(X * 0.55 + Y * 0.24, Y * 1.05 - X * 0.12, 34, 2) * 0.7 +
  cloud(X * 0.8, Y * 1.5 + X * 0.1, 15, 12) * 0.22 +
  cloud(X, Y, 6, 13) * 0.05;

/** pinta o chão de um lugar, com as fendas e as pedras; o que fica em pé vem depois */
export function* paintLand({ land, low, road, stair }: Painted): Generator<void, HTMLCanvasElement> {
  const { w, h, ground, rises } = land,
    c = sheet(w, h),
    x = ctxOf(c),
    img = x.createImageData(w, h),
    px = new Uint32Array(img.data.buffer),
    known = new Map<string, number>(),
    pack = (s: string) => {
      let v = known.get(s);
      if (v === undefined) {
        const n = parseInt(s.slice(1), 16);
        v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
        known.set(s, v);
      }
      return v;
    },
    /* quantos pontos abaixo da última beirada firme; e quantos pontos de terra desde a última fenda */
    deep = new Int16Array(w).fill(999),
    firm = new Int16Array(w).fill(99),
    lows = Array.from({ length: w }, (_, X) => low(X));
  for (let Y = 0; Y < h; Y++) {
    for (let X = 0; X < w; X++) {
      const kind = ground(X, Y);
      let col: string;
      if (kind === 'gap') {
        const d = ++deep[X]!,
          wall = 44 + cloud(X, 7, 19) * 34;
        firm[X] = 0;
        if (d < 4 - hash(X >> 1, 3) * 2) col = tone(SNOW, 0.75 - d * 0.16, X, Y);
        else if (d < wall)
          col = tone(
            CLIFF,
            cl(
              0.62 + (crag(X + 3, Y + 3) - crag(X, Y)) * 1.4 - (d / wall) * 0.72 - (d < 8 ? 0.16 : 0),
              0,
              0.9,
            ),
            X,
            Y,
          );
        else
          col = tone(
            MIST,
            cl(
              0.05 +
                min(0.16, (d - wall) * 0.004) +
                cloud(X * 0.7, Y * 1.5, 96, 4) * 0.62 +
                cloud(X * 0.6, Y * 2, 26, 6) * 0.16 -
                0.1,
              0,
              0.92,
            ),
            X,
            Y,
          );
      } else {
        deep[X] = 0;
        const f = firm[X]!;
        if (f < 99) firm[X] = f + 1;
        const side = abs(X - stair.x);
        if (Y < lows[X]! + 3 && side < stair.half + 3)
          col = tone(
            STONE,
            (side > stair.half ? 0.16 : Y % 10 < 7 ? 0.8 - (Y % 10) * 0.03 : 0.2) +
              (cloud(X, Y, 5, floor(Y / 10)) - 0.5) * 0.3,
            X,
            Y,
          );
        else if (kind === 'wall') col = cliffTone(X, Y, lows[X]!);
        else {
          const r = road(X, Y) + cloud(X, Y, 9, 3) * 10 - 5,
            near = cl(1 - (Y - lows[X]!) / 16) * 0.3;
          if (r < 0) {
            /* calçamento de pedra, gasto e com neve nos vãos */
            const row = floor(Y / 9),
              a = (X + (row % 2) * 8 + floor(hash(row, 5) * 5)) % 17,
              b = Y % 9,
              seam = a < 1.5 || b < 1.5,
              id = hash(floor((X + (row % 2) * 8 + floor(hash(row, 5) * 5)) / 17), row);
            col = seam
              ? tone(EARTH, 0.18 + cloud(X, Y, 12, 5) * 0.3, X, Y)
              : tone(
                  STONE,
                  0.36 + id * 0.26 + (b < 3 ? 0.14 : 0) + (hash(X, Y) - 0.5) * 0.1 - (r > -3 ? 0.18 : 0),
                  X,
                  Y,
                );
            if (cloud(X, Y, 15, 8) > 0.7) col = tone(FIELD, 0.62 + hash(X, Y) * 0.2, X, Y);
          } else {
            const bare = cloud(X, Y, 44, 2) * 0.62 + cloud(X, Y, 13, 9) * 0.28 + cloud(X, Y, 4, 10) * 0.1;
            col =
              bare > 0.61
                ? tone(
                    EARTH,
                    /* a beirada da neve faz sombra na terra */
                    cloud(X, Y, 8, 5) * 0.55 + 0.2 + hash(X, Y) * 0.16 - near - (bare < 0.63 ? 0.26 : 0),
                    X,
                    Y,
                  )
                : tone(
                    FIELD,
                    0.56 +
                      cloud(X, Y, 74, 3) * 0.26 +
                      (drifts(X + 3, Y + 4) - drifts(X, Y)) * 1.7 +
                      hash(X, Y) * 0.04 +
                      (hash(X, Y + 7) > 0.994 ? 0.4 : 0) +
                      (bare > 0.592 ? 0.2 : bare > 0.55 ? -0.1 : 0) -
                      (r < 3 ? 0.18 : 0) -
                      near,
                    X,
                    Y,
                  );
          }
          /* a beirada do lado de lá de uma fenda pega luz */
          if (f < 3) col = tone(SNOW, 0.9, X, Y);
        }
      }
      px[Y * w + X] = pack(col);
    }
    if (Y % 2) yield;
  }
  x.putImageData(img, 0, 0);
  /* capim seco, cascalho e pegadas do vento na neve */
  for (let i = 0; i < (w * h) / 190; i++) {
    if (i % 600 === 0) yield;
    const X = floor(hash(i, 21) * w),
      Y = floor(hash(i, 22) * h);
    if (ground(X, Y) !== 'land' || ground(X, Y + 5) !== 'land' || Y < lows[X]! + 4 || road(X, Y) < 4)
      continue;
    if (i % 5 === 1 && cloud(X, Y, 44, 2) > 0.5)
      tuft(x, X, Y, ['#3a3a32', '#5c5f4c', '#7d7a5e', '#a39c7c'], i);
    else if (i % 7 === 0) {
      R(x, '#2b3036', X - 1, Y + 1, 5, 2);
      R(x, '#7b8087', X, Y, 3, 2);
      R(x, '#e9eff4', X, Y - 1, 3, 1);
    } else if (i % 3) R(x, i % 2 ? '#8b8468' : '#5c5f4c', X, Y - 2, 1, 3);
    else R(x, '#ffffff', X, Y, 2, 1);
  }
  yield;
  for (const r of [...rises].reverse()) {
    paintRise(x, r);
    yield;
  }
  return c;
}

/** uma pedra em que se sobe: topo nevado e face de rocha; ou um caixote */
export function paintRise(x: Ctx, { x: X, y: Y, w, h, high, look }: Rise): void {
  shadow(x, X + w / 2 + 3, Y + h + high, w / 2 + 6, 6, 0.42);
  if (look === 'crate') {
    for (let i = 0; i * 7 < w; i++)
      wood(x, X + i * 7, Y, min(7, w - i * 7), h, ['#5c4026', '#7a5834', '#977044', '#b28a58', '#cfa874'], i);
    for (let j = 0; j * 6 < high; j++) wood(x, X, Y + h + j * 6, w, min(6, high - j * 6), OAK, j + 3);
    for (const a of [X, X + w - 5]) wood(x, a, Y + h, 5, high, OAK, a);
    rim(x, X, Y, w, h + high);
    R(x, INK, X, Y + h, w, 1);
    R(x, 'rgba(255,240,210,.3)', X, Y, w, 1);
    return;
  }
  const bite = (j: number, s: number) => {
      /* cantos comidos e laterais irregulares, dentro da caixa */
      const top = Math.max(0, 7 - j) * 0.9;
      return floor(top + hash(j >> 2, X + s) * 2.4);
    },
    all = h + high;
  for (let j = 0; j < all; j++) {
    const a = X + bite(j, 1),
      b = X + w - bite(j, 2);
    R(x, INK, a - 1, Y + j, b - a + 2, 1);
    for (let i = a; i < b; i++) {
      const yy = Y + j;
      let c: string;
      if (j < h) {
        const bare = cloud(i, yy, 13, 5) > 0.66;
        c = bare
          ? tone(STONE, 0.66 + (hash(i, yy) - 0.5) * 0.2, i, yy)
          : tone(SNOW, 0.72 + cloud(i, yy, 9, 2) * 0.3 - (i > b - 4 ? 0.3 : 0), i, yy);
      } else {
        const d = j - h,
          drip = d < 2 + hash(i >> 1, X) * 5;
        c = drip
          ? tone(SNOW, 0.95 - d * 0.09, i, yy)
          : tone(
              CLIFF,
              cl(
                0.6 +
                  (crag(i + 3, yy + 3) - crag(i, yy)) * 1.5 -
                  (d / high) * 0.24 -
                  (i > b - 6 ? 0.18 : 0) +
                  (i < a + 3 ? 0.14 : 0),
                0.05,
                0.95,
              ),
              i,
              yy,
            );
      }
      R(x, c, i, yy, 1, 1);
    }
  }
  R(x, INK, X + 6, Y - 1, w - 12, 1);
  R(x, INK, X + 1, Y + all, w - 2, 1);
}

/* ---------- neve em cima das coisas ---------- */
const frost = new Map<HTMLCanvasElement, HTMLCanvasElement>();
/** a mesma figura com neve nas partes onde a luz bate */
export function frosted(c: HTMLCanvasElement, from = 92): HTMLCanvasElement {
  let out = frost.get(c);
  if (out) return out;
  out = sheet(c.width, c.height);
  const x = ctxOf(out);
  x.drawImage(c, 0, 0);
  const d = x.getImageData(0, 0, c.width, c.height),
    p = d.data;
  for (let i = 0; i < p.length; i += 4) {
    if (p[i + 3]! < 120) continue;
    const l = p[i]! * 0.3 + p[i + 1]! * 0.59 + p[i + 2]! * 0.11;
    if (l > from + 22) p.set([240, 245, 248], i);
    else if (l > from) p.set([190, 204, 218], i);
    else p.set([p[i]! * 0.82, p[i + 1]! * 0.88, Math.min(255, p[i + 2]! * 1.12 + 6)], i);
  }
  x.putImageData(d, 0, 0);
  frost.set(c, out);
  return out;
}
/** neve acumulada no alto de um telhado */
export function roofSnow(x: Ctx, X: number, base: number, w: number, thatch: boolean): void {
  const mid = X + w / 2,
    ry = base - 126;
  for (let j = 0; j < 46; j++) {
    const v = j / 80,
      half = ((thatch ? 0.64 + 0.36 * v ** 0.8 : 0.72 + 0.28 * v ** 1.6) * (w + 34)) / 2 - 1;
    for (let i = floor(mid - half); i < mid + half; i++) {
      const edge = 17 + cloud(i, X, 11, 3) * 30 + (hash(i >> 1, X) > 0.8 ? 4 : 0);
      if (j < edge)
        R(
          x,
          tone(SNOW, 0.95 - (j / edge) * 0.3 - (j > edge - 3 ? 0.35 : 0) - ((i - mid) / w) * 0.2, i, j),
          i,
          ry + j,
          1,
          1,
        );
    }
  }
  /* pingentes de gelo no beiral */
  for (let i = X - 10; i < X + w + 10; i += 5 + floor(hash(i, 3) * 7)) {
    const n = 2 + floor(hash(i, 8) * 6);
    R(x, '#dbeaf4', i, base - 47, 2, n);
    R(x, '#f8fcff', i, base - 47, 1, n + 1);
  }
}

/* ---------- mata ---------- */
interface Wild {
  land: Land;
  road: (x: number, y: number) => number;
  low: (x: number) => number;
  /** onde nada nasce: construções, pedras e lugares que não podem ficar escondidos */
  keep: Box[];
  seed: number;
  /** de 0 a 1: quanto mato */
  thick: number;
  /** pinheiros com lugar marcado */
  extra?: readonly [number, number][];
}
export interface Woods {
  props: VillageProp[];
  solid: Box[];
}
/** pinheiros nevados e pedras, fora dos caminhos */
export function plantWoods({ land, road, low, keep, seed, thick, extra = [] }: Wild): Woods {
  const props: VillageProp[] = [],
    solid: Box[] = [],
    firm = (X: number, Y: number, r: number) =>
      [
        [0, 0],
        [-r, 0],
        [r, 0],
        [0, r],
        [0, -r],
      ].every(([a, b]) => land.ground(X + a!, Y + b!) === 'land'),
    clear = (X: number, Y: number, side: number, up: number) =>
      !keep.some((b) => X + side > b.x && X - side < b.x + b.w && Y > b.y && Y - up < b.y + b.h);
  const pine = (X: number, Y: number, k: number) => {
    props.push({
      base: Y,
      area: [X - 40, Y - 130, 84, 142],
      draw: (x, t) => {
        shadow(x, X + 6, Y - 2, 28, 9, 0.3);
        sway(x, frosted(cedar(k)), X - 36, Y - 126, t, 1.3);
      },
    });
    solid.push({ x: X - 8, y: Y - 9, w: 16, h: 9 });
  };
  extra.forEach(([X, Y], i) => pine(X, Y, i % 3));
  for (let row = 0; row * 29 < land.h; row++)
    for (let i = 0; i * 47 < land.w; i++) {
      const X = i * 47 + (row % 2) * 23 + hash(i + seed, row) * 22,
        Y = row * 29 + hash(row + seed, i) * 14;
      if (hash(i + 3, row + seed) > thick || !firm(X, Y, 13) || Y < low(X) + 20) continue;
      if (![0, 25, 50, 80, 110].every((up) => road(X, Y - up) > 30 - up * 0.18) || !clear(X, Y, 34, 120))
        continue;
      pine(X, Y, (i + row) % 3);
    }
  for (let i = 0; i < 150 * thick; i++) {
    const X = hash(i, seed + 5) * land.w,
      Y = hash(i, seed + 6) * land.h;
    if (!firm(X, Y, 16) || road(X, Y) < 16 || Y < low(X) + 10 || !clear(X, Y, 26, 30)) continue;
    if (solid.some((b) => abs(b.x + 8 - X) < 34 && abs(b.y - Y) < 24)) continue;
    const c = frosted(rock(i % 2), 104);
    props.push({
      base: Y,
      area: [X - 24, Y - 34, 50, 40],
      draw: (x) => {
        shadow(x, X + 2, Y - 1, c.width * 0.5, 5, 0.34);
        x.drawImage(c, floor(X - c.width / 2), floor(Y - c.height + 3));
      },
    });
    solid.push({ x: X - c.width * 0.4, y: Y - 8, w: c.width * 0.8, h: 8 });
  }
  return { props, solid };
}

/* ---------- ar ---------- */
/** névoa que corre por dentro das fendas e, por cima de tudo, a neve caindo */
export function fog(x: Ctx, t: number, land: Land, ox: number, oy: number, vw: number, vh: number): void {
  for (let i = 0; i < 46; i++) {
    const X = ((hash(i, 1) * (land.w + 200) + t * (6 + (i % 5) * 2)) % (land.w + 200)) - 100,
      Y = hash(i, 2) * land.h + sin(t * 0.3 + i) * 6;
    if (X < ox - 80 || X > ox + vw + 80 || Y < oy - 20 || Y > oy + vh + 20) continue;
    if (land.ground(X, Y) !== 'gap' || land.ground(X - 40, Y) !== 'gap' || land.ground(X + 40, Y) !== 'gap')
      continue;
    bank(x, X, Y, 90 + hash(i, 3) * 70, 26, 0.26 + 0.12 * sin(t * 0.5 + i));
  }
}
/** em pontos da tela, e não do mapa; (ox, oy) faz os flocos acompanharem a câmera */
export function snowfall(x: Ctx, w: number, h: number, t: number, ox: number, oy: number, count = 70): void {
  for (let i = 0; i < count; i++) {
    const near = i % 5 === 0,
      k = near ? 1.25 : 0.9,
      X = (((hash(i, 1) * 900 + t * (12 + hash(i, 4) * 16) + sin(t * 1.1 + i) * 9 - ox * k) % w) + w) % w,
      Y = (((hash(i, 2) * 900 + t * (24 + hash(i, 3) * 20) * k - oy * k) % h) + h) % h;
    R(x, near ? '#ffffff' : i % 2 ? '#dfe8f0' : '#b9c8d8', X, Y, near ? 2 : 1, near ? 2 : 1);
  }
}
/** fumaça de chaminé, soprada para o lado; size 1 é a de uma casa */
export function chimneySmoke(x: Ctx, X: number, Y: number, t: number, size = 1): void {
  plume(x, X, Y, t, { n: 13, high: 96 * size, wind: 42 * size, r: 11 * size, a: 0.5 });
}
/** brasas e faíscas subindo de um fogo */
export function sparks(x: Ctx, X: number, Y: number, t: number, wide: number, high: number, n = 10): void {
  for (let i = 0; i < n; i++) {
    const u = (t * (0.5 + hash(i, 4) * 0.5) + hash(i, 1)) % 1;
    x.globalAlpha = 1 - u;
    R(
      x,
      i % 3 ? '#ff9a4c' : '#ffe08a',
      X + (hash(i, 2) - 0.5) * wide + sin(u * 6 + i) * 4,
      Y - u * high,
      i % 4 ? 1 : 2,
      i % 4 ? 1 : 2,
    );
  }
  x.globalAlpha = 1;
}

/* ---------- coisas dos dois lugares ---------- */
/** bandeira alta de pano, com o desenho de um martelo ou de uma lança, ao vento */
export function nobori(X: number, Y: number, c: string, dark: string, sign: 'hammer' | 'blade'): VillageProp {
  return {
    base: Y,
    area: [X - 6, Y - 78, 34, 82],
    draw: (x, t) => {
      shadow(x, X + 2, Y, 6, 2);
      wood(x, X, Y - 76, 3, 76, OAK, X);
      R(x, OAK[4]!, X, Y - 74, 17, 2);
      for (let j = 0; j < 50; j++) {
        const s = Math.round(sin(t * 2.6 + X + j * 0.13) * 2.6 * (j / 50)),
          lit = sin(t * 2.6 + X + j * 0.13) > 0.1;
        R(x, INK, X + 2 + s, Y - 72 + j, 16, j === 49 ? 2 : 1);
        R(x, lit ? c : dark, X + 3 + s, Y - 72 + j, 14, 1);
        const m = j - 12;
        if (sign === 'hammer' ? (m >= 0 && m < 8) || (m >= 8 && m < 24) : m >= 0 && m < 26) {
          const [a, w] =
            sign === 'hammer'
              ? m < 8
                ? [5, 10]
                : [9, 2]
              : m < 18
                ? [9 - (m < 3 ? 0 : 1), m < 3 ? 1 : 3]
                : m < 20
                  ? [6, 8]
                  : [9, 2];
          R(x, '#efe6d0', X + a + s, Y - 72 + j, w, 1);
        }
      }
    },
  };
}
/** flor-da-neve: pequena, azulada e com brilho */
export function snowFlower(x: Ctx, X: number, Y: number, t: number): void {
  glow(x, X, Y - 6, 17 + sin(t * 2 + X) * 2, '140,210,255', 0.55);
  R(x, '#3f6a58', X, Y - 5, 1, 6);
  R(x, '#5c8f74', X - 3, Y - 2, 3, 1);
  for (const [a, b] of [
    [-3, -8],
    [2, -8],
    [-2, -11],
    [1, -11],
    [-1, -6],
  ] as const)
    R(x, '#5a86b8', X + a - 1, Y + b, 4, 3);
  for (const [a, b] of [
    [-3, -8],
    [2, -8],
    [-2, -11],
    [1, -11],
    [-1, -6],
  ] as const)
    R(x, '#e8f6ff', X + a, Y + b, 2, 2);
  R(x, '#ffd970', X, Y - 8, 1, 2);
}
/** martelo de ferreiro caído, com um lampejo de vez em quando */
export function lostHammer(x: Ctx, X: number, Y: number, t: number): void {
  shadow(x, X + 1, Y, 9, 3);
  for (let i = 0; i < 15; i++) R(x, INK, X - 7 + i * 0.9, Y - 2 - i * 0.55, 4, 4);
  for (let i = 0; i < 15; i++) R(x, i % 4 ? '#a87a48' : '#7a5530', X - 6 + i * 0.9, Y - 1 - i * 0.55, 2, 2);
  form(x, X + 1, Y - 17, 11, 9, ['#33323c', '#5a5968', '#8d8d9c', '#c6c8d4'], (u, v) =>
    cl(0.85 - v * 0.6 - u * 0.2, 0, 0.99),
  );
  const s = (t + X) % 2.2;
  if (s < 0.3) {
    const r = floor(4 * sin((s / 0.3) * Math.PI));
    R(x, '#ffffff', X + 9 - r, Y - 16, r * 2 + 1, 1);
    R(x, '#ffffff', X + 9, Y - 16 - r, 1, r * 2 + 1);
  }
}
/** gatinho sentado, abanando o rabo; s: para que lado olha */
export function kitten(x: Ctx, X: number, Y: number, t: number, s: number): void {
  const px = (c: string, a: number, b: number, w: number, h: number) =>
      R(x, c, s > 0 ? X + a : X - a - w, Y + b, w, h),
    tail = floor(sin(t * 3) * 2);
  px(INK, -9, -9 + tail, 4, 7);
  px('#c98a48', -8, -8 + tail, 2, 6);
  px(INK, -6, -11, 11, 11);
  px('#c98a48', -5, -10, 9, 9);
  px('#8f5a2c', -5, -8, 3, 2);
  px('#8f5a2c', -5, -4, 3, 2);
  px('#f3e6d0', 1, -6, 3, 5);
  px(INK, -3, -18, 11, 9);
  px(INK, -3, -20, 3, 3);
  px(INK, 5, -20, 3, 3);
  px('#d99a56', -2, -17, 9, 7);
  px('#d99a56', -2, -19, 1, 2);
  px('#d99a56', 6, -19, 1, 2);
  px('#8f5a2c', 1, -17, 3, 2);
  px('#f3e6d0', 2, -13, 5, 3);
  if (t % 3.1 > 0.15) {
    px('#1c1216', 0, -14, 1, 2);
    px('#1c1216', 5, -14, 1, 2);
  }
  px('#d0787a', 3, -13, 1, 1);
}
