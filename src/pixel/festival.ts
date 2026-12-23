import { TAU, abs, cl, cos, ctxOf, floor, hash, mk, sin, type Ctx } from '../art/util';
import { DARK, INK, OAK, R, form, rim, shadow, turned, wood, type Tones, type View } from './draw';
import type { Box } from './house';
import { person, type Who } from './people';
import { BRIDGE, LAMPS, VILLAGE, VILLAGE_PROPS, VILLAGE_SOLID, chochin, river, still } from './village';
import type { VillageProp } from './village';

/*
 * A NOITE DO FESTIVAL: a mesma vila, com barracas, torre do tambor, cordões de lanternas,
 * luzes no rio e fogos. A escuridão é uma camada por cima, e cada lanterna abre um claro nela.
 */
const RED: Tones = ['#3d1214', '#5e1c1b', '#852b23', '#a8412f', '#c9634a'];

/* ---------- barracas ---------- */
type Wares = 'rice' | 'toys' | 'masks' | 'apples' | 'charms';
interface Stand {
  X: number;
  base: number;
  w: number;
  wares: Wares;
  /** cor das listras do toldo, escura e clara */
  cloth: [string, string];
}
export const STANDS: Stand[] = [
  { X: 276, base: 380, w: 68, wares: 'masks', cloth: ['#4a2458', '#7c4a8c'] },
  { X: 420, base: 424, w: 68, wares: 'toys', cloth: ['#1f4a58', '#3f8090'] },
  { X: 900, base: 488, w: 68, wares: 'apples', cloth: ['#6e1c1c', '#a83a30'] },
  { X: 524, base: 812, w: 68, wares: 'rice', cloth: ['#2c4a2a', '#567c42'] },
  { X: 1150, base: 492, w: 56, wares: 'charms', cloth: ['#6e4a14', '#b8862c'] },
];

function wares(x: Ctx, kind: Wares, X: number, Y: number, w: number, f: number): void {
  const n = floor((w - 8) / 12);
  for (let i = 0; i < n; i++) {
    const a = X + 6 + i * 12;
    if (kind === 'rice') {
      /* bolinhos de arroz em duas fileiras */
      for (const [p, q] of [
        [0, -8],
        [3, -2],
      ] as const)
        form(x, a + p, Y + q, 9, 8, ['#a8a090', '#d8d0bc', '#f4eedc'], (u, v) =>
          abs(u) > 0.25 + v * 0.75 ? -1 : v > 0.6 && abs(u) < 0.4 ? -1 : 0.9 - u * 0.2,
        );
      R(x, '#1e2a22', a + 6, Y + 3, 4, 3);
    } else if (kind === 'masks') {
      /* máscaras brancas de raposa */
      form(x, a, Y - 9, 10, 11, ['#b8ac98', '#e4dcc8', '#fbf6e8'], (u, v) => {
        if (v < 0.3) return abs(abs(u) - 0.66) < 0.3 ? 0.8 : -1;
        return abs(u) > 1.12 - v * 0.8 ? -1 : 0.9 - v * 0.2;
      });
      for (const p of [2, 6]) R(x, '#a8322a', a + p, Y - 4, 2, 1);
      R(x, INK, a + 4, Y - 1, 2, 1);
    } else if (kind === 'toys') {
      /* cata-ventos girando */
      const q = Y - 10 + (i % 2) * 4;
      R(x, '#c9ad74', a + 4, q, 1, 12);
      const c = ['#c9483a', '#e0b04a', '#4a8ab0', '#d88aa0'][i % 4]!;
      for (let k = 0; k < 4; k++) {
        const g = (k / 4) * TAU + ((f + i) / 4) * (TAU / 4);
        for (let r = 1; r < 6; r++) R(x, r > 3 ? c : '#f2e8d0', a + 4 + cos(g) * r, q + sin(g) * r, 2, 2);
      }
    } else if (kind === 'apples') {
      /* maçãs carameladas no palito */
      R(x, '#e0c890', a + 3, Y - 13, 1, 6);
      turned(x, a + 4, Y - 8, 9, 9, ['#5e0f14', '#9c1e20', '#d43c30', '#ff9a78'], (v) => sin(0.4 + v * 2.4));
    } else {
      /* amuletos de pano pendurados */
      const c = ['#a83a50', '#3c6a9c', '#5a8a4a', '#c9983a'][i % 4]!;
      R(x, '#e8dcc0', a + 3, Y - 30 + (i % 2) * 3, 1, 6);
      R(x, INK, a - 1, Y - 25 + (i % 2) * 3, 9, 12);
      R(x, c, a, Y - 24 + (i % 2) * 3, 7, 10);
      R(x, '#f2e2b0', a + 2, Y - 21 + (i % 2) * 3, 3, 5);
      turned(x, a + 4, Y - 6, 7, 7, ['#6e4a14', '#b8862c', '#f0cc70'], (v) => sin(0.4 + v * 2.4));
    }
  }
}

function stand(x: Ctx, { X, base, w, wares: kind, cloth }: Stand, f: number): void {
  shadow(x, X + w / 2 + 3, base, w / 2 + 6, 6);
  for (const a of [X + 1, X + w - 6]) wood(x, a, base - 88, 5, 88, DARK, a);
  wood(x, X, base - 24, w, 24, OAK, X);
  rim(x, X, base - 24, w, 24);
  /* pano na frente do balcão */
  for (let i = 0; i < w - 4; i++)
    R(x, cloth[floor(i / 8) % 2]!, X + 2 + i, base - 17, 1, 12 + (floor(i / 4) % 2));
  R(x, '#d9b077', X, base - 27, w, 3);
  wares(x, kind, X, base - 29, w, f);
  form(x, X - 7, base - 104, w + 14, 24, [INK, cloth[0], cloth[1], '#d8ccb0', '#f0e6cc'], (u, v, i) => {
    if (abs(u) > 0.88 + v * 0.12 || v > 0.82 + 0.18 * abs(sin(i * 0.314))) return -1;
    return cl((floor(i / 10) % 2 ? 0.92 : 0.5) - v * 0.16, 0, 0.99);
  });
  chochin(x, X + 1, base - 76);
  chochin(x, X + w - 2, base - 76);
}

/* ---------- torre do tambor ---------- */
const TOWER = { x: 734, base: 462 };
function tower(x: Ctx, t: number): void {
  const { x: X, base } = TOWER;
  shadow(x, X + 4, base, 40, 9);
  for (const a of [-30, 26]) wood(x, X + a, base - 104, 5, 104, DARK, a + 40);
  for (const [a, b, c, d] of [
    [-26, -4, 26, -44],
    [26, -4, -26, -44],
  ] as const)
    for (let i = 0; i <= 52; i++)
      R(x, '#4a3128', X + a + ((c - a) * i) / 52, base + b + ((d - b) * i) / 52, 2, 2);
  wood(x, X - 34, base - 62, 68, 8, OAK, 3);
  rim(x, X - 34, base - 62, 68, 8);
  /* quem toca fica atrás do tambor e bate com um braço de cada vez */
  const beat = (t * 2.2) % 2,
    k = beat % 1;
  person(x, 'carpenter', X, base - 66, {
    facing: 'down',
    t,
    punch: { n: beat < 1 ? 0 : 1, k: k < 0.4 ? 0.62 : 0.99 },
  });
  const hit = k < 0.15 ? 1 : 0;
  form(x, X - 13, base - 88 + hit, 26, 24, RED, (u, v) =>
    abs(u) > 0.8 + 0.2 * sin(v * 3.14) ? -1 : 0.75 - u * 0.3,
  );
  form(x, X - 10, base - 86 + hit, 20, 20, ['#a89878', '#d8c8a4', '#f2e8cc'], (u, v) =>
    u * u + (v * 2 - 1) ** 2 > 1 ? -1 : 0.95 - v * 0.3,
  );
  for (const a of [-3, 0, 3]) R(x, '#3a2030', X + a - 1, base - 79 + hit + abs(a), 2, 5);
  /* pano vermelho e branco em volta da plataforma */
  for (let i = 0; i < 68; i++)
    R(
      x,
      floor(i / 9) % 2 ? '#e4dac4' : '#a83a30',
      X - 34 + i,
      base - 54,
      1,
      11 + floor(3 * abs(sin(i * 0.35))),
    );
  wood(x, X - 34, base - 64, 68, 3, DARK, 8);
}

/** tanque de peixinhos para as crianças */
const TUB = { x: 890, y: 590, w: 58, h: 24 };
function tub(x: Ctx, t: number): void {
  const { x: X, y: Y, w, h } = TUB;
  shadow(x, X + w / 2 + 2, Y + h, w / 2 + 4, 5);
  wood(x, X, Y, w, h, OAK, 5);
  rim(x, X, Y, w, h);
  R(x, '#1d4c66', X + 3, Y + 3, w - 6, h - 10);
  R(x, '#2f7690', X + 3, Y + 3, w - 6, 2);
  for (let i = 0; i < 7; i++) {
    const u = t * (0.5 + hash(i, 1) * 0.5) + i * 2,
      a = X + w / 2 + sin(u) * (w / 2 - 10),
      b = Y + 7 + hash(i, 2) * 6 + sin(u * 2.1),
      s = cos(u) > 0 ? 1 : -1;
    R(x, i % 3 ? '#e8562e' : '#f4e4d0', a, b, 4, 2);
    R(x, i % 3 ? '#b03420' : '#e8562e', a - (s > 0 ? 2 : -4), b, 2, 1);
  }
}

/** bandeira comprida de pano, presa a uma vara */
const FLAGS: [number, number, string, string][] = [
  [264, 386, '#a83a30', '#d8604a'],
  [408, 430, '#2c5a78', '#4a86a8'],
  [496, 430, '#7c4a8c', '#a874b4'],
  [888, 494, '#567c42', '#80a860'],
  [512, 818, '#a83a30', '#d8604a'],
  [1214, 498, '#2c5a78', '#4a86a8'],
];

/* ---------- cordões de lanternas ---------- */
const HIGH = 80;
/** postes, pelo pé */
const POLES: [number, number][] = [
  [262, 428],
  [370, 462],
  [470, 492],
  [516, 448],
  [552, 606],
  [768, 554],
  [874, 556],
  [990, 558],
  [668, 642],
  [668, 756],
  [668, 850],
  [668, 926],
  [1276, 510],
  [1276, 410],
  [174, 305],
  [252, 305],
];
const top = (n: number): [number, number] => [POLES[n]![0] + 1, POLES[n]![1] - HIGH];
const PEAK: [number, number] = [TOWER.x, TOWER.base - 146];
const STRINGS: [[number, number], [number, number]][] = [
  [top(0), top(1)],
  [top(1), top(2)],
  [PEAK, top(3)],
  [PEAK, top(4)],
  [PEAK, top(5)],
  [top(5), top(6)],
  [top(6), top(7)],
  [top(4), top(8)],
  [top(8), top(9)],
  [top(9), top(10)],
  [top(10), top(11)],
  [top(12), top(13)],
  [top(14), top(15)],
];
/** cada lanterna dos cordões: [x, y, é vermelha] */
const BULBS: [number, number, boolean][] = [];
const ROPE: [number, number][] = [];
for (const [[a, b], [c, d]] of STRINGS) {
  const long = Math.hypot(c - a, d - b),
    n = Math.max(2, Math.round(long / 24)),
    at = (k: number): [number, number] => [a + (c - a) * k, b + (d - b) * k + sin(k * Math.PI) * 12];
  for (let i = 0; i <= long; i += 1.5) ROPE.push(at(i / long));
  for (let i = 0; i < n; i++) BULBS.push([...at((i + 0.5) / n), i % 2 === 0]);
}
const lit = new Map<string, HTMLCanvasElement>();
function once(key: string, w: number, h: number, paint: (x: Ctx) => void): HTMLCanvasElement {
  let c = lit.get(key);
  if (!c) {
    c = mk(w, h);
    paint(ctxOf(c));
    lit.set(key, c);
  }
  return c;
}
const bulb = (red: boolean) =>
  once(`bulb${red}`, 13, 17, (x) => {
    turned(
      x,
      6.5,
      3,
      9,
      11,
      red ? ['#a02c1e', '#d8502e', '#f89a50', '#ffdc98'] : ['#b8863c', '#e8b45c', '#fbe0a0', '#fff6d8'],
      (v) => 0.5 + 0.5 * sin(0.3 + v * 2.5),
    );
    R(x, INK, 5, 1, 3, 2);
    R(x, INK, 5, 14, 3, 2);
  });

/* ---------- o que fica de pé ---------- */
/** arbusto que dá lugar à barraca de bolinhos */
const GONE = { x: 551, y: 820 };
export const FESTIVAL_SOLID: Box[] = [
  ...VILLAGE_SOLID.filter((b) => b.x !== GONE.x || b.y !== GONE.y),
  ...STANDS.map(({ X, base, w }) => ({ x: X, y: base - 40, w, h: 40 })),
  { x: TOWER.x - 32, y: TOWER.base - 28, w: 64, h: 28 },
  TUB,
  ...POLES.map(([x, y]) => ({ x: x - 1, y: y - 4, w: 4, h: 4 })),
];
export const FESTIVAL_PROPS: VillageProp[] = [
  ...VILLAGE_PROPS.filter((p) => p.base !== 829 || p.area[0] !== GONE.x - 8),
  ...STANDS.map((s) =>
    still(
      s.base,
      [s.X - 14, s.base - 112, s.w + 30, 122],
      (x, f) => stand(x, s, f),
      s.wares === 'toys' ? 4 : 1,
      9,
    ),
  ),
  { base: TOWER.base, area: [TOWER.x - 44, TOWER.base - 150, 90, 164], draw: tower },
  { base: TUB.y + TUB.h, area: [TUB.x - 6, TUB.y - 4, TUB.w + 14, TUB.h + 12], draw: tub },
  ...POLES.map(([X, Y]) =>
    still(Y, [X - 5, Y - HIGH - 6, 16, HIGH + 12], (x) => {
      shadow(x, X + 2, Y, 5, 2);
      wood(x, X, Y - HIGH - 3, 3, HIGH + 3, DARK, X);
    }),
  ),
  ...FLAGS.map(([X, Y, dark, light]): VillageProp => ({
    base: Y,
    area: [X - 4, Y - 74, 26, 80],
    draw: (x, t) => {
      shadow(x, X + 2, Y, 5, 2);
      R(x, '#2a1c16', X, Y - 72, 2, 72);
      for (let j = 0; j < 48; j++) {
        const s = sin(t * 2.4 + X + j * 0.13) * 2 * (j / 48);
        R(x, INK, X + 2, Y - 70 + j, 14 + s, 1);
        R(x, sin(t * 2.4 + X + j * 0.13) > 0 ? light : dark, X + 2, Y - 70 + j, 13 + s, 1);
        if (j % 14 > 3 && j % 14 < 10) R(x, '#f0e6cc', X + 6 + s * 0.5, Y - 70 + j, 5, 1);
      }
    },
  })),
];

/* ---------- luz ---------- */
/** [x, y, raio, força] */
export type Light = [number, number, number, number];
const LIGHTS: Light[] = [
  ...BULBS.map(([X, Y]): Light => [X, Y + 40, 58, 0.42]),
  ...STANDS.map(({ X, base, w }): Light => [X + w / 2, base - 26, 74, 0.95]),
  ...LAMPS.map(([X, Y]): Light => [X, Y - 20, 58, 0.8]),
  [TOWER.x, TOWER.base - 60, 86, 0.8],
  [TUB.x + 29, TUB.y + 16, 54, 0.7],
  [810, 667, 84, 0.95],
  [218, 267, 66, 0.8],
  [816, 268, 100, 0.85],
  [512, 254, 50, 0.6],
  [203, 639, 58, 0.6],
  [885, 895, 58, 0.6],
  [1248, 239, 66, 0.7],
  [1085, 520, 60, 0.45],
  [552, 516, 56, 0.6],
];
/** claridade redonda, pintada uma vez só */
const halo = () =>
  once('halo', 64, 64, (x) => {
    const q = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    q.addColorStop(0, 'rgba(255,214,150,1)');
    q.addColorStop(0.4, 'rgba(255,178,104,.55)');
    q.addColorStop(1, 'rgba(255,140,70,0)');
    x.fillStyle = q;
    x.fillRect(0, 0, 64, 64);
  });

/** luzinhas de papel que descem o rio: a posição de cada uma */
function floats(t: number): [number, number][] {
  return Array.from({ length: 20 }, (_, i): [number, number] => {
    const Y = (hash(i, 31) * VILLAGE.h + t * (9 + hash(i, 32) * 4)) % VILLAGE.h;
    return [river(Y) + (hash(i, 33) - 0.5) * 38 + sin(t * 0.8 + i) * 2, Y];
  }).filter(([, Y]) => Y < BRIDGE.y - 8 || Y > BRIDGE.y + BRIDGE.h + 10);
}
export function riverLights(x: Ctx, t: number): void {
  for (const [X, Y] of floats(t)) {
    R(x, 'rgba(255,190,110,.35)', X - 5, Y + 3, 11, 3);
    R(x, INK, X - 5, Y - 7, 11, 11);
    R(x, '#f8c870', X - 4, Y - 6, 9, 8);
    R(x, '#fff2c4', X - 2, Y - 5, 5, 5);
    R(x, '#7a4a28', X - 5, Y + 2, 11, 2);
  }
}

let dark: HTMLCanvasElement | undefined;
/** a noite: escurece tudo, menos em volta das luzes; (ox, oy) é o canto do mapa que aparece na tela */
export function night(v: View, ox: number, oy: number, t: number, more: Light[], flash: number): void {
  const w = v.w + 2,
    h = v.h + 2;
  if (!dark || dark.width !== w || dark.height !== h) dark = mk(w, h);
  const d = ctxOf(dark),
    { x } = v,
    all: Light[] = [...LIGHTS, ...floats(t).map(([X, Y]): Light => [X, Y, 26, 0.6]), ...more];
  d.globalCompositeOperation = 'source-over';
  d.globalAlpha = 1;
  d.fillStyle = `rgb(${72 + flash * 46},${78 + flash * 42},${138 + flash * 36})`;
  d.fillRect(0, 0, w, h);
  d.globalCompositeOperation = 'lighter';
  const seen = all.filter(([X, Y, r]) => X + r > ox && X - r < ox + w && Y + r > oy && Y - r < oy + h);
  for (const [X, Y, r, a] of seen) {
    d.globalAlpha = cl(a * (1 + 0.05 * sin(t * 7 + X)));
    d.drawImage(halo(), X - ox - r, Y - oy - r * 0.86, r * 2, r * 1.72);
  }
  x.save();
  x.globalCompositeOperation = 'multiply';
  x.imageSmoothingEnabled = true;
  x.drawImage(dark, 0, 0);
  x.restore();
  x.imageSmoothingEnabled = false;
}

/** cordões acesos, por cima da noite */
export function strings(
  x: Ctx,
  t: number,
  seen: (X: number, Y: number, w: number, h: number) => boolean,
): void {
  for (const [X, Y] of ROPE) if (seen(X, Y, 1, 1)) R(x, '#1a1018', X, Y, 1, 1);
  for (const [X, Y, red] of BULBS) {
    if (!seen(X - 16, Y - 16, 32, 40)) continue;
    const s = Math.round(sin(t * 1.3 + X * 0.05));
    x.save();
    x.globalCompositeOperation = 'screen';
    x.globalAlpha = 0.34;
    x.drawImage(halo(), X - 15 + s, Y - 8, 30, 30);
    x.restore();
    x.drawImage(bulb(red), floor(X) - 6 + s, floor(Y));
  }
}

/** estrelinha na mão de uma criança */
export function sparkler(x: Ctx, X: number, Y: number, t: number): void {
  R(x, '#c9ad74', X, Y, 1, 7);
  for (let i = 0; i < 12; i++) {
    const u = (t * 2.6 + hash(i, 41)) % 1,
      a = hash(i, 42) * TAU + floor(t * 2.6 + hash(i, 41)) * 1.7,
      far = 2 + u * 9;
    R(
      x,
      u < 0.4 ? '#fffbe0' : u < 0.75 ? '#ffd060' : '#f08030',
      X + cos(a) * far,
      Y + sin(a) * far + u * u * 4,
      1,
      1,
    );
  }
  R(x, '#fffbe0', X - 1, Y - 1, 3, 3);
}

/* ---------- fogos ---------- */
const EVERY = 2.3;
const COLORS = [
  ['#ffe9a8', '#f8a850', '#c8502c'],
  ['#ffd8e4', '#f07c9c', '#a83a64'],
  ['#d8f4ff', '#70b8e8', '#3c60a8'],
  ['#e8ffd0', '#98d468', '#4c8a48'],
];
/** qual é o fogo da vez, para o som sair junto */
export const burstAt = (t: number): number => floor((t - 0.5) / EVERY);
/** clarão que cada um dá, de 0 a 1 */
export const flashAt = (t: number): number => {
  const u = (t - 0.5) % EVERY;
  return t < 0.5 ? 0 : Math.max(0, 1 - u / 0.7);
};
/** estouram no alto da tela, como no céu diante de quem joga */
export function fireworks(v: View, t: number): void {
  const { x, w, h } = v;
  for (const n of [floor(t / EVERY), floor(t / EVERY) - 1]) {
    if (n < 0) continue;
    const u = t - n * EVERY,
      X = w * (0.12 + hash(n, 51) * 0.76),
      Y = h * (0.1 + hash(n, 52) * 0.16),
      c = COLORS[floor(hash(n, 53) * COLORS.length)]!;
    if (u < 0.5) {
      const Q = Y + (1 - u / 0.5) ** 2 * h * 0.3;
      for (let i = 0; i < 6; i++) R(x, i ? c[1]! : '#fffbe0', X, Q + i * 3, 1, 2);
      continue;
    }
    const k = (u - 0.5) / 2;
    if (k > 1) continue;
    const open = 1 - (1 - k) ** 3,
      size = 36 + hash(n, 54) * 20;
    x.globalAlpha = Math.min(1, (1 - k) * 1.6);
    for (let ring = 0; ring < 3; ring++)
      for (let i = 0; i < 12 + ring * 8; i++) {
        const a = (i / (12 + ring * 8)) * TAU + ring,
          r = open * size * (0.4 + ring * 0.3) * (0.82 + hash(i, n + ring) * 0.36);
        if (k > 0.55 && (i + floor(t * 12)) % 3 === 0) continue;
        for (let tail = 0; tail < 3; tail++)
          R(
            x,
            c[Math.min(2, tail + (k > 0.6 ? 1 : 0))]!,
            X + cos(a) * r * (1 - tail * 0.09),
            Y + sin(a) * r * (1 - tail * 0.09) + k * k * 12,
            tail ? 1 : 2,
            tail ? 1 : 2,
          );
      }
    x.globalAlpha = 1;
  }
}

/* ---------- preparo ---------- */
const CROWD: Who[] = ['kid', 'kid2', 'kid3', 'kid4', 'guest', 'guest2'];
/** desenha com antecedência o que o festival usa, um pouco por quadro, para a noite começar sem travar */
export function* prepare(): Generator<void> {
  const x = ctxOf(mk(1, 1));
  for (const p of FESTIVAL_PROPS) {
    p.draw(x, 0);
    yield;
  }
  /* quem dança anda de braço erguido */
  for (const who of ['guest', 'guest2', 'kid2'] as const)
    for (const facing of ['down', 'up', 'left'] as const)
      for (let step = 0; step < 24; step++) {
        for (const n of [1, 2])
          person(x, who, 0, 0, { facing, step, moving: true, t: 1, punch: { n, k: 0.62 } });
        if (step % 2) yield;
      }
  for (const who of CROWD)
    for (const facing of ['down', 'up', 'left'] as const)
      for (let step = 0; step < 24; step++) {
        person(x, who, 0, 0, { facing, step, moving: true, t: 1 });
        if (step % 4 === 3) yield;
      }
}
