import { TAU, cl, cos, ctxOf, floor, hash, sheet, sin, type Ctx } from '../art/util';
import type { Land } from '../game/terrain';
import { BLOOD, cracks } from './brush';
import { R, TREE, cloud, glow, shadow, sway, tone, type Tones } from './draw';
import { vapor } from './land';
import type { Light } from './night';
import { person, type Who } from './people';
import { ruined, smoke } from './ruin';
import { withered } from './sakuraField';
import { VILLAGE, VILLAGE_PROPS, VILLAGE_SOLID, river, villageMap, type VillageProp } from './village';
import { BURNT, GONE, WRECKS } from './wrecks';

/*
 * A VILA NATAL DEPOIS DO ATAQUE: a mesma vila, com as casas queimadas, a terra corrompida pelos Yurais e quem não
 * conseguiu fugir.
 */
export const RUINS_LAND: Land = { ...VILLAGE, ground: () => 'land', rises: [] };
/** onde o portal deixa quem chega: na estrada, ao sul da praça */
export const RUINS_START = { x: 636, y: 838 };
/** o que é preciso olhar, e onde quem joga para */
export const TRACES = {
  casa: { x: 218, y: 306 },
  anciao: { x: 642, y: 566 },
  bosque: { x: 636, y: 930 },
} as const;
export type Trace = keyof typeof TRACES;

/** quem ficou: desenho, posição dos pés, para que lado está a cabeça */
export const FALLEN: readonly [Who, number, number, 1 | -1][] = [
  ['elder', 566, 556, 1],
  ['hostess', 782, 346, 1],
  ['farmer', 452, 702, -1],
  ['carpenter', 892, 552, 1],
  ['weaver', 966, 566, -1],
  ['merchant', 730, 742, 1],
  ['neighbor', 262, 428, 1],
  ['sweeper', 1226, 456, -1],
];

/** de onde os Yurais saíram: meio e alcance da corrupção */
const WOUNDS: [number, number, number][] = [
  [404, 452, 150],
  [716, 566, 170],
  [600, 742, 130],
  [226, 372, 105],
  [868, 420, 135],
  [1222, 560, 150],
  [852, 770, 120],
  [196, 726, 110],
  [480, 236, 90],
  [980, 650, 100],
];
const blight = (X: number, Y: number): number => {
  let most = 0;
  for (const [a, b, r] of WOUNDS) most = Math.max(most, 1.15 - Math.hypot(X - a, (Y - b) * 1.15) / r);
  return cl(most);
};

const ROT: Tones = ['#0e060e', '#1e0c18', '#341422', '#4c1c2a', '#6c2834'];
const ASH: Tones = ['#1a171d', '#29252b', '#3b353a', '#514849', '#6d615c'];

/* ---------- o que ficou de pé ---------- */
/** um desenho parado, já pronto */
const fixed = (p: VillageProp, make: () => HTMLCanvasElement): VillageProp => {
  let c: HTMLCanvasElement | undefined;
  return { base: p.base, area: p.area, draw: (x) => x.drawImage((c ??= make()), p.area[0], p.area[1]) };
};
/** pedra e madeira que o fogo só escureceu */
function sooty(p: VillageProp): HTMLCanvasElement {
  const c = sheet(p.area[2], p.area[3]),
    x = ctxOf(c);
  x.translate(-p.area[0], -p.area[1]);
  p.draw(x, 0);
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.globalCompositeOperation = 'source-atop';
  x.fillStyle = 'rgba(24,12,22,.5)';
  x.fillRect(0, 0, c.width, c.height);
  return c;
}
const burnt = new Map(WRECKS.map((w) => [w.prop, w]));
export const RUINS_PROPS: VillageProp[] = VILLAGE_PROPS.filter((p) => !GONE.has(p)).map((p, i) => {
  const w = burnt.get(p),
    [X, , wide, tall] = p.area;
  if (w) return fixed(p, () => ruined(p, w.sag * 1.3, w.thin + (w.sag > 20 ? 0.08 : 0), true));
  /* as cerejeiras que não queimaram secaram */
  if (wide === 128)
    return {
      ...p,
      draw: (x, t) => {
        shadow(x, X + 72, p.base - 2, 40, 11, 0.3);
        sway(x, withered(i % 4), X + 64 - TREE.w / 2, p.base - TREE.h + 6, t, 1.2);
      },
    };
  if (wide === 84) return fixed(p, () => ruined(p, 0, 0.42, true)); // cedros
  if (wide === 42) return fixed(p, () => ruined(p, tall > 40 ? 16 : 6, 0.44, true)); // lanternas e arbustos
  return fixed(p, () => sooty(p));
});
/** o varal e o banco do gato já não estão aqui */
export const RUINS_SOLID = VILLAGE_SOLID.filter(
  (b) => !(b.h === 6 && b.w === 6) && !(b.w === 44 && b.h === 14),
);

const bodies = new Map<number, HTMLCanvasElement>();
const LONG = { w: 84, h: 60 };
/** alguém caído, com a cor já indo embora */
function body(n: number): HTMLCanvasElement {
  let c = bodies.get(n);
  if (c) return c;
  const [who, , , side] = FALLEN[n]!;
  bodies.set(n, (c = sheet(LONG.w, LONG.h)));
  const x = ctxOf(c);
  x.translate(LONG.w / 2, LONG.h / 2);
  if (side < 0) x.scale(-1, 1);
  x.translate(-26, 0);
  x.transform(0, 1, -1, 0, 0, 0);
  person(x, who, 0, 0, { facing: n % 3 === 1 ? 'up' : 'down', asleep: true, ghost: true });
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.globalCompositeOperation = 'source-atop';
  x.fillStyle = 'rgba(46,34,52,.46)';
  x.fillRect(0, 0, LONG.w, LONG.h);
  return c;
}
/** quem caiu fica rente ao chão, embaixo de quem anda */
function rest(x: Ctx, n: number): void {
  const [, X, Y, side] = FALLEN[n]!,
    mid = X + side * 26;
  /* a terra escura em volta */
  for (let j = -9; j <= 9; j++)
    for (let i = -32; i <= 32; i++) {
      const d = Math.hypot(i / 32, j / 9) + cloud(X + i, Y + j * 2, 7, n) * 0.5 - 0.2;
      if (d < 0.6 || (d < 0.85 && (i + j) % 2 === 0)) R(x, 'rgba(22,6,14,.6)', mid + i, Y + j, 1, 1);
    }
  x.drawImage(body(n), floor(mid - LONG.w / 2), floor(Y - LONG.h / 2));
}
/** o cajado do Ancião, partido em dois */
function cane(x: Ctx): void {
  for (let i = 0; i < 17; i++) {
    R(x, '#1a1014', 552 + i, 579 - i * 0.4, 2, 3);
    R(x, i % 4 ? '#8f684a' : '#5e4028', 552 + i, 579 - i * 0.4, 2, 2);
    R(x, '#1a1014', 576 + i, 584 + i * 0.3, 2, 3);
    R(x, i % 4 ? '#8f684a' : '#5e4028', 576 + i, 584 + i * 0.3, 2, 2);
  }
}

/* ---------- o chão ---------- */
let map: HTMLCanvasElement | undefined;
let painting: Generator<void, HTMLCanvasElement> | undefined;
export function stepRuins(): boolean {
  if (!map) {
    const r = (painting ??= paint()).next();
    if (r.done) map = r.value;
  }
  return !!map;
}
export function ruinsMap(): HTMLCanvasElement {
  while (!stepRuins());
  return map!;
}
function* paint(): Generator<void, HTMLCanvasElement> {
  const { w, h } = VILLAGE,
    c = sheet(w, h),
    x = ctxOf(c);
  x.drawImage(villageMap(), 0, 0);
  yield;
  const known = new Map<string, number>(),
    pack = (s: string) => {
      let v = known.get(s);
      if (v === undefined) {
        const n = parseInt(s.slice(1), 16);
        known.set(s, (v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0));
      }
      return v;
    };
  for (let top = 0; top < h; top += 8) {
    const img = x.getImageData(0, top, w, 8),
      px = new Uint32Array(img.data.buffer);
    for (let j = 0; j < 8; j++) {
      const Y = top + j,
        mid = river(Y);
      for (let X = 0; X < w; X++) {
        const p = px[j * w + X]!,
          lum = ((p & 255) * 0.36 + ((p >> 8) & 255) * 0.5 + ((p >> 16) & 255) * 0.14) / 255,
          wet = Math.abs(X - mid) < 32,
          ill = blight(X, Y),
          sick = ill ? ill + (cloud(X, Y, 30, 8) - 0.5) * 0.5 + (cloud(X, Y, 7, 6) - 0.5) * 0.24 : 0;
        if (wet) {
          /* a água continua correndo, escura */
          px[j * w + X] = pack(
            tone(['#120f1c', '#1c1a2a', '#2a2838', '#443c4a'], cl(lum * 1.3, 0, 0.99), X, Y),
          );
          continue;
        }
        if (sick > 0.5) px[j * w + X] = pack(tone(ROT, cl(lum * 1.1 - (sick - 0.5) * 0.3, 0, 0.99), X, Y));
        else {
          /* cinza por cima de tudo, mais grossa em alguns lugares */
          const thick = cl(0.62 + cloud(X, Y, 52, 21) * 0.5 + sick * 0.5),
            q = pack(tone(ASH, cl(lum * 1.45 + 0.04, 0, 0.99), X, Y)),
            mix = (s: number) =>
              floor(
                (((p >> s) & 255) * 0.62 * (1 - thick) + ((q >> s) & 255) * thick) * (sick > 0.36 ? 0.7 : 1),
              );
          px[j * w + X] = (0xff000000 | (mix(16) << 16) | (mix(8) << 8) | mix(0)) >>> 0;
        }
      }
    }
    x.putImageData(img, 0, top);
    yield;
  }
  /* terra queimada */
  for (const [X, Y, kind] of BURNT) {
    for (let j = -24; j < 24; j++)
      for (let i = -50; i < 50; i++) {
        const d = Math.hypot(i / 50, j / 24) + cloud(X + i, (Y + j) * 2, 12, kind + 3) * 0.55 - 0.2;
        if (d < 0.5 || (d < 0.78 && (i + j) % 2 === 0)) R(x, 'rgba(10,6,12,.6)', X + i, Y + j, 1, 1);
      }
    yield;
  }
  /* as veias que correm de onde os Yurais saíram */
  for (const [n, [a0, b0, r]] of WOUNDS.entries()) {
    for (let k = 0; k < 9; k++) {
      let a = (k / 9) * TAU + hash(k, n) * 0.5,
        X = a0 + cos(a) * 8,
        Y = b0 + sin(a) * 5;
      const long = r * (0.6 + hash(n, k + 9) * 0.7),
        lit: [number, number, number, string][] = [];
      for (let i = 0; i < long; i++) {
        const thick = 1 + floor(2.6 * (1 - i / long));
        a += (hash(i, k + n * 12) - 0.5) * 0.44;
        X += cos(a);
        Y += sin(a) * 0.8;
        if (Math.abs(X - river(Y)) < 36) break;
        R(x, '#0c0410', X - 1, Y - 1, thick + 2, thick + 2);
        lit.push([X, Y, thick, i % 7 < 5 ? '#a01c2c' : '#f0604c']);
      }
      /* o vermelho vem depois, para o contorno não o cobrir */
      for (const [a1, b1, thick, tint] of lit) R(x, tint, a1, b1, thick, thick);
    }
    yield;
  }
  /* brotos escuros e pedaços de telha e de madeira */
  for (let i = 0; i < 5200; i++) {
    const X = floor(hash(i, 21) * w),
      Y = floor(hash(i, 22) * h);
    if (Math.abs(X - river(Y)) < 38) continue;
    if (blight(X, Y) > 0.42) R(x, i % 2 ? '#8c2430' : '#2c0c18', X, Y, 1, 2 + (i % 3));
    else if (i % 5 === 0) {
      R(x, '#120e14', X, Y + 1, 4 + (i % 3), 2);
      R(x, i % 2 ? '#3a4048' : '#4a3a30', X, Y, 3 + (i % 3), 2);
    }
  }
  yield;
  FALLEN.forEach((_, n) => rest(x, n));
  cane(x);
  return c;
}

/* ---------- por cima ---------- */
const seen = (X: number, Y: number, ox: number, oy: number, vw: number, vh: number, far: number): boolean =>
  X > ox - far && X < ox + vw + far && Y > oy - far && Y < oy + vh + far;
/** o meio de cada ferida no chão ainda pulsa */
export function wounds(x: Ctx, t: number, ox: number, oy: number, vw: number, vh: number): void {
  WOUNDS.forEach(([X, Y, r], n) => {
    if (!seen(X, Y, ox, oy, vw, vh, 90)) return;
    const beat = 0.5 + 0.5 * sin(t * 1.7 + n * 1.3);
    x.save();
    x.translate(X, Y);
    x.scale(1, 0.5);
    glow(x, 0, 0, r * 0.75, '210,20,44', 0.16 + 0.14 * beat);
    x.restore();
    cracks(x, X, Y, r * 0.36, 1, 0.8, 0.25 + 0.5 * beat, BLOOD, 8);
  });
}
export const RUINS_LIGHTS: Light[] = WOUNDS.map(([X, Y, r]) => [X, Y, r * 0.7, 0.34]);
/** fumaça que ainda sobe das casas, e cinza no ar */
export function ruinsAir(x: Ctx, t: number, ox: number, oy: number, vw: number, vh: number): void {
  for (const [X, Y] of [
    [214, 226],
    [508, 214],
    [820, 222],
    [206, 604],
    [886, 862],
  ] as const)
    if (seen(X, Y, ox, oy, vw, vh, 150)) smoke(x, X, Y, t, 0.7);
  for (let i = 0; i < 7; i++)
    vapor(
      x,
      floor(ox + ((hash(i, 2) * 700 + t * 8) % (vw + 160)) - 80),
      floor(oy + ((hash(i, 3) * 500 - oy * 0.4) % vh)),
      34,
      0.1,
      i,
      '96,70,84',
    );
  const wrap = (n: number, m: number) => ((n % m) + m) % m;
  for (let i = 0; i < 80; i++) {
    const near = i % 6 === 0,
      k = near ? 1.2 : 1,
      X = ox + wrap(hash(i, 1) * 900 + sin(t * 0.7 + i) * 9 + t * (4 + (i % 5) * 2) - ox * k, vw + 10),
      Y = oy + wrap(hash(i, 2) * 700 + t * (9 + (i % 4) * 4) - oy * k, vh + 10);
    R(x, i % 9 ? (i % 2 ? '#8d848a' : '#5c545e') : '#c8503c', X, Y, near ? 2 : 1, near ? 2 : 1);
  }
}
