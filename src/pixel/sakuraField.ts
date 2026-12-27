import { TAU, abs, cl, cos, ctxOf, floor, hash, lerp, sheet, sin, type Ctx } from '../art/util';
import { BLOOD, SOUL, bolt, cracks, dot, grain, rgba, swoosh, type Paint } from './brush';
import { R, TREE, cloud, glow, sakuraTree, shadow, sway, tone, type Tones } from './draw';
import { bank, dress, tuft } from './land';
import type { Light } from './night';
import type { VillageProp } from './village';

/*
 * O CAMPO DAS SAKURAS INFINITAS, o lar de Matsumai: um chão de pétalas entre árvores que não acabam. Perto dela,
 * os males da esfera já mancharam a terra e secaram as flores, até ela absorver tudo de volta.
 */
export const FIELD_LAND = { w: 760, h: 1360 };
/** onde se cai do portal */
export const FIELD_START = { x: 380, y: 1236 };
/** onde Matsumai está; a esfera flutua acima e ao lado dela */
export const SHRINE = { x: 380, y: 252 };
export const SPHERE = { x: SHRINE.x + 46, y: SHRINE.y - 58 };
/** a partir daqui, a cena toma o comando */
export const FIELD_END = 356;
const BACK = 1290;

/** meio do caminho em cada altura do mapa */
export const drift = (Y: number): number => {
  const k = cl((FIELD_START.y - Y) / 150) * cl((Y - SHRINE.y - 60) / 150);
  return 380 + (sin(Y * 0.0092 + 0.8) * 122 + sin(Y * 0.023) * 26) * k;
};
const edge = (X: number, Y: number): number =>
  Math.min(
    abs(X - drift(Y)) - 40,
    Math.hypot(X - FIELD_START.x, (Y - FIELD_START.y) * 1.25) - 92,
    Math.hypot(X - SHRINE.x, (Y - SHRINE.y) * 1.2) - 128,
    /* uma clareira no meio do caminho */
    Math.hypot(X - drift(770), (Y - 770) * 1.2) - 82,
  );
export const fieldOpen = (x: number, y: number): boolean => y > 170 && y < BACK && edge(x, y) < 6;
export const fieldBack = (y: number): boolean => y > BACK - 6;
/** quanto os males já tomaram aquele ponto do chão, de 0 a 1 */
const blight = (X: number, Y: number): number =>
  cl(1.24 - Math.hypot(X - SHRINE.x, (Y - SHRINE.y) * 1.1) / 330);

/** até que distância dela a corrupção ainda alcança */
export const FAR = 420;
export const rot = { reach: FAR };
/** a corrupção ainda está neste ponto? */
const tainted = (X: number, Y: number): boolean => Math.hypot(X - SHRINE.x, (Y - SHRINE.y) * 1.1) < rot.reach;

/** a tinta dos males: mais sombra do que luz */
const VILE: Paint = ['255,96,72', '176,18,44', '44,4,24'];
const LAWN: Tones = ['#4a3a58', '#66506c', '#86687e', '#a88494', '#c8a2aa'];
const PATH: Tones = ['#a06a80', '#c08a98', '#dcaab0', '#f0c8c8', '#fce4e0'];
const ROT: Tones = ['#0e060e', '#1e0c18', '#341422', '#4c1c2a', '#6c2834'];
const BLADE: Tones = ['#54506c', '#74688a', '#98849c', '#c0a4b0'];

/** árvores dos dois lados, de cima para baixo: x, pé e desenho */
const FOREST: [number, number, number][] = [];
for (let row = 0; row < 34; row++)
  for (let i = 0; i < 11; i++) {
    const X = i * 78 + (row % 2) * 39 + hash(i, row) * 30 - 24,
      Y = 76 + row * 41 + hash(row, i + 40) * 18;
    if ([0, 30, 60, 90, 120].every((up) => edge(X, Y - up) >= 46 - up * 0.1))
      FOREST.push([X, Y, (i * 3 + row) % 4]);
  }
/** algumas ficam no meio do caminho, para se dar a volta nelas */
const LONE: [number, number, number][] = [
  [drift(1010) + 24, 1010, 1],
  [drift(770) - 6, 776, 2],
  [drift(560) - 24, 556, 0],
];
export const FIELD_SOLID = LONE.map(([X, Y]) => ({ x: X - 13, y: Y - 10, w: 26, h: 14 }));

/** a mesma árvore, seca e escura */
const dead: (HTMLCanvasElement | undefined)[] = [];
export function withered(kind: number): HTMLCanvasElement {
  const known = dead[kind];
  if (known) return known;
  const c = sheet(TREE.w, TREE.h),
    x = ctxOf(c);
  x.drawImage(sakuraTree(kind), 0, 0);
  const d = x.getImageData(0, 0, c.width, c.height),
    p = d.data,
    T = ['#12060e', '#280a18', '#480f20', '#7c1a28', '#b83434'].map((s) =>
      [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)),
    );
  for (let i = 0; i < p.length; i += 4) {
    if (p[i + 3]! < 40) continue;
    const X = (i / 4) % c.width,
      Y = floor(i / 4 / c.width),
      light = (p[i]! * 0.4 + p[i + 1]! * 0.45 + p[i + 2]! * 0.15) / 255,
      q = T[cl(floor(light * 5.2 + ((X + Y) % 2) * 0.4), 0, 4)]!;
    /* faltam pedaços da copa */
    if (Y < 92 && cloud(X, Y, 7, kind + 3) > 0.66) p[i + 3] = 0;
    else p.set([q[0]!, q[1]!, q[2]!], i);
  }
  x.putImageData(d, 0, 0);
  return (dead[kind] = c);
}
const treeAt = (X: number, Y: number, kind: number, sick: boolean): HTMLCanvasElement =>
  sick && blight(X, Y) + (hash(floor(X), 3) - 0.5) * 0.3 > 0.36 ? withered(kind) : sakuraTree(kind);

type Sheet = 'sick' | 'clean';
const grounds: Partial<Record<Sheet, HTMLCanvasElement>> = {};
const paintings: Partial<Record<Sheet, Generator<void, HTMLCanvasElement>>> = {};
function step(id: Sheet): boolean {
  if (grounds[id]) return true;
  const r = (paintings[id] ??= paint(id === 'sick' ? blight : () => 0)).next();
  if (r.done) grounds[id] = r.value;
  return !!r.done;
}
/** o campo com a corrupção, e o mesmo campo depois que Matsumai a absorve */
export const stepField = (): boolean => step('sick');
export const stepMeadow = (): boolean => step('clean');
export function fieldMap(): HTMLCanvasElement {
  while (!step('sick'));
  return grounds.sick!;
}
function meadowMap(): HTMLCanvasElement {
  while (!step('clean'));
  return grounds.clean!;
}
/** o chão como está agora: limpo por fora, e corrompido só até onde a corrupção ainda alcança */
export function fieldGround(x: Ctx): void {
  const { reach } = rot;
  if (reach >= FAR) return void x.drawImage(fieldMap(), 0, 0);
  x.drawImage(meadowMap(), 0, 0);
  if (reach <= 0) return;
  x.save();
  x.beginPath();
  for (let i = 0; i < 120; i++) {
    /* a beirada é irregular, como tinta que recua no papel */
    const a = (i / 120) * TAU,
      r = reach * (0.86 + 0.28 * hash(i, 4) * hash(i >> 2, 5) + 0.06 * sin(a * 7));
    x.lineTo(SHRINE.x + cos(a) * r, SHRINE.y + (sin(a) * r) / 1.1);
  }
  x.closePath();
  x.clip();
  x.drawImage(fieldMap(), 0, 0);
  x.restore();
}
function* paint(ill: typeof blight): Generator<void, HTMLCanvasElement> {
  const { w, h } = FIELD_LAND,
    bad = ill === blight,
    c = sheet(w, h),
    x = ctxOf(c),
    strip = sheet(w, 16),
    s = ctxOf(strip);
  for (let top = 0; top < h; top += 16) {
    for (let j = 0; j < 16; j++)
      for (let X = 0; X < w; X++) {
        const Y = top + j,
          d = edge(X, Y) + cloud(X, Y, 11, 3) * 26 - 13,
          sick = bad ? ill(X, Y) + (cloud(X, Y, 30, 8) - 0.5) * 0.34 + (cloud(X, Y, 7, 6) - 0.5) * 0.2 : 0,
          soft = cloud(X, Y, 34) * 0.5 + cloud(X, Y, 9, 2) * 0.36 + hash(X, Y) * 0.16;
        s.fillStyle =
          sick > 0.5
            ? tone(ROT, cl(soft - (sick - 0.5) * 0.4, 0, 0.99), X, Y)
            : tone(d < 0 ? PATH : LAWN, cl(soft + (d < 0 ? 0.06 : -0.02) - cl(sick) * 0.6, 0, 0.99), X, Y);
        s.fillRect(X, j, 1, 1);
      }
    x.drawImage(strip, 0, top);
    yield;
  }
  /* capim e montinhos de pétalas */
  for (let i = 0; i < 5200; i++) {
    const X = floor(hash(i, 21) * w),
      Y = floor(hash(i, 22) * h),
      sick = ill(X, Y);
    if (sick > 0.42) {
      if (i % 3 === 0) R(x, i % 2 ? '#8c2430' : '#2c0c18', X, Y, 1, 2 + (i % 3));
      continue;
    }
    if (edge(X, Y) > 0 && i % 3 === 0) tuft(x, X, Y, BLADE, i);
    else {
      R(x, '#a8667c', X, Y + 1, 3, 1);
      R(x, i % 2 ? '#f8ccd2' : '#ffe8e6', X, Y, i % 4 ? 2 : 3, 1);
    }
  }
  yield;
  /* as veias que saem de debaixo de Matsumai e correm pela terra */
  for (let n = 0; bad && n < 15; n++) {
    let a = (n / 15) * TAU + hash(n, 1) * 0.3,
      X = SHRINE.x + cos(a) * 20,
      Y = SHRINE.y + sin(a) * 12;
    const long = 130 + hash(n, 2) * 190;
    for (let i = 0; i < long; i++) {
      const thick = 1 + floor(3.4 * (1 - i / long));
      a += (hash(i, n) - 0.5) * 0.42;
      X += cos(a);
      Y += sin(a) * 0.8;
      R(x, '#0c0410', X - 1, Y - 1, thick + 2, thick + 2);
      R(x, i % 7 < 5 ? '#a01c2c' : '#f0604c', X, Y, thick, thick);
    }
  }
  yield;
  for (const [X, Y, kind] of FOREST)
    if (edge(X, Y) >= DEEP) {
      shadow(x, X + 6, Y - 3, 36, 10, 0.34);
      x.drawImage(treeAt(X, Y, kind, bad), floor(X) - 60, floor(Y) - 130);
      if (kind === 0) yield;
    }
  return yield* dress(c, { props: FIELD_PROPS, dark: 0.3, macro: 0.2, seed: 5 });
}
/** a partir desta distância do caminho, as árvores não se mexem e já ficam pintadas no chão */
const DEEP = 130;
export const FIELD_PROPS: VillageProp[] = [...FOREST.filter(([X, Y]) => edge(X, Y) < DEEP), ...LONE].map(
  ([X, Y, kind]) => ({
    base: Y,
    area: [X - 66, Y - 134, 132, 146],
    draw: (x, t) => {
      shadow(x, X + 6, Y - 3, 36, 10, 0.34);
      sway(x, treeAt(X, Y, kind, tainted(X, Y)), X - 60, Y - 130, t, 2);
    },
  }),
);

export const fieldLights = (t: number, evil: number): Light[] => [
  [SHRINE.x, SHRINE.y - 30, 190, 0.55 + 0.05 * sin(t * 2)],
  [SPHERE.x, SPHERE.y, 90, 0.5 * evil],
];

/** o brilho das veias no chão; k: força dos males */
export function veins(x: Ctx, t: number, k: number): void {
  if (k <= 0) return;
  x.save();
  x.translate(SHRINE.x, SHRINE.y);
  x.scale(1, 0.5);
  glow(x, 0, 0, 170 + 10 * sin(t * 2.2), '220,20,44', 0.3 * k);
  x.restore();
  cracks(x, SHRINE.x, SHRINE.y + 4, 74, 1, k * 0.9, 0.55 + 0.3 * sin(t * 2.2), BLOOD, 11);
}

/** névoa rosada, pétalas que caem devagar e pontos de luz, por cima da noite */
export function fieldAir(x: Ctx, t: number, ox: number, oy: number, vw: number, vh: number): void {
  for (let i = 0; i < 9; i++) {
    const Y = floor(oy / 64 + i) * 64 + sin(t * 0.2 + i) * 12;
    bank(x, ox + ((hash(i, 2) * 700 + t * 9) % (vw + 300)) - 150, Y, 230, 38, 0.16);
  }
  for (let i = 0; i < 90; i++) {
    const near = i % 6 === 0,
      X =
        ox +
        ((((hash(i, 1) * 900 + t * (12 + (i % 5) * 5) - ox * (near ? 1.2 : 1)) % (vw + 20)) + vw + 20) %
          (vw + 20)),
      Y =
        oy +
        ((((hash(i, 2) * 700 + t * (10 + (i % 4) * 5) - oy * (near ? 1.2 : 1)) % (vh + 20)) + vh + 20) %
          (vh + 20)),
      /* perto da esfera, as pétalas caem queimadas */
      sick = tainted(X, Y) && blight(X, Y) > 0.5,
      flat = floor(t * 5 + i) % 3;
    R(x, sick ? '#7c1a28' : '#f4a8bc', X, Y, near ? 3 : flat ? 2 : 1, near ? 2 : 1);
    R(x, sick ? '#e04c44' : '#fff0f2', X, Y, 1, 1);
  }
}

/** A ESFERA DOS MALES: uma bola negra em que a escuridão gira, com o fogo vermelho vazando; k: força, de 0 a 1 */
export function sphere(x: Ctx, X0: number, Y0: number, t: number, k: number): void {
  const X = X0,
    Y = Y0 + sin(t * 1.1) * 3,
    r = 15,
    beat = 0.5 + 0.5 * sin(t * 2.3);
  glow(x, X, Y, 64 + 10 * beat, '210,16,40', (0.14 + 0.36 * k) * (0.8 + 0.2 * beat));
  /* línguas de escuridão que se soltam em volta */
  for (let n = 0; n < 9; n++) {
    const a0 = (n / 9) * TAU + t * 0.7;
    swoosh(
      x,
      (u, v) => {
        const a = a0 + u * 1.5,
          q = r + 1 + u * (10 + 9 * k) + v * 3;
        return [X + cos(a) * q, Y + sin(a) * q];
      },
      { paint: VILE, long: 34, wide: 4, age: 0.3, seed: n + 3, lead: 0.2, ink: 1, alpha: 0.35 + 0.6 * k },
    );
  }
  for (let j = -r; j <= r; j++)
    for (let i = -r; i <= r; i++) {
      const d = Math.hypot(i, j) / r;
      if (d > 1.03) continue;
      const a = Math.atan2(j, i) + d * 2.6 - t * 1.4,
        n = grain(cos(a) * d * 3.4 + 20, sin(a) * d * 3.4 + 20 + t * 0.5, 4),
        hot = n > 0.6 - 0.1 * k * beat;
      dot(
        x,
        d > 0.93
          ? k > 0.3
            ? '#c02434'
            : '#54405c'
          : hot
            ? n > 0.7
              ? '#ff8a60'
              : '#b01c30'
            : d < 0.5
              ? '#08020a'
              : '#1e0818',
        X + i,
        Y + j,
      );
    }
  /* o brilho do vidro */
  R(x, '#ffd8d0', X - 7, Y - 9, 4, 2);
  R(x, '#ffd8d0', X - 9, Y - 6, 2, 3);
}

/** os males que correm da esfera para dentro de Matsumai; k: força */
export function taint(x: Ctx, to: { x: number; y: number }, k: number, t: number): void {
  if (k <= 0) return;
  const from = { x: SPHERE.x, y: SPHERE.y + sin(t * 1.1) * 3 };
  for (let n = 0; n < 4; n++)
    swoosh(
      x,
      (u, v) => {
        const w = sin(u * Math.PI);
        return [
          lerp(from.x, to.x + (n - 2) * 5, u) + sin(u * 8 + t * 3 + n) * 5 * w,
          lerp(from.y, to.y + (n - 2) * 9, u) + (n - 2) * 9 * w + cos(u * 7 - t * 2.6 + n) * 4 * w + v,
        ];
      },
      { paint: VILE, long: 58, wide: 5, age: 0.2, seed: n + floor(t * 6), lead: 0.5, ink: 1, alpha: k },
    );
  const beat = floor(t * 9);
  if (hash(beat, 2) > 0.45) bolt(x, from.x, from.y, to.x, to.y, 9, beat, 0.8 * k, VILE);
}

/** a corrupção se solta da terra e corre de volta para Matsumai; r: até onde ela ainda alcança, k: força */
export function cleanse(x: Ctx, r: number, k: number, t: number): void {
  if (k <= 0) return;
  const cx = SHRINE.x,
    cy = SHRINE.y - 34;
  glow(x, cx, cy, 120, '120,190,255', 0.5 * k);
  for (let n = 0; n < 26; n++) {
    const p = (t * (0.5 + hash(n, 1) * 0.3) + hash(n, 2)) % 1,
      a0 = n * 2.4 + hash(n, 3),
      from = (r + 30) * (0.7 + hash(n, 5) * 0.4);
    swoosh(
      x,
      (u, v) => {
        /* gira em volta dela enquanto se aproxima */
        const q = cl(p + u * 0.3),
          a = a0 + q * 1.5,
          s = from * (1 - q) ** 1.2;
        return [cx + cos(a) * s + v * 0.6, lerp(SHRINE.y, cy, q) + sin(a) * s * 0.8 + v];
      },
      {
        paint: p > 0.55 ? SOUL : VILE,
        long: 24 + r * 0.3,
        wide: 6,
        age: 0.2,
        seed: n,
        lead: 0.6,
        ink: 1,
        alpha: k * sin(p * Math.PI) ** 0.6,
      },
    );
  }
  /* cinza vermelha que se ergue do chão */
  for (let i = 0; i < 90; i++) {
    const u = (t * (0.4 + hash(i, 6) * 0.4) + hash(i, 7)) % 1,
      a = hash(i, 8) * TAU + u * 1.3,
      s = (r + 20) * hash(i, 9) ** 0.5 * (1 - u);
    dot(
      x,
      rgba(u > 0.7 ? SOUL[1] : i % 3 ? VILE[1] : '20,4,16', k * sin(u * Math.PI)),
      cx + cos(a) * s,
      lerp(SHRINE.y, cy, u) + sin(a) * s * 0.8 - sin(u * Math.PI) * 18,
      i % 4 ? 1 : 2,
    );
  }
}

/** a cor de Nokori: violeta quase negro, com miolo branco */
const BEYOND: Paint = ['250,236,255', '168,110,255', '52,20,110'];
/** o poder de entrar em Nokori sai do peito dela e vai para o braço; u: caminho andado, k: força */
export function bestow(
  x: Ctx,
  from: { x: number; y: number },
  to: { x: number; y: number },
  u: number,
  k: number,
  t: number,
): void {
  if (k <= 0) return;
  const path = (q: number): [number, number] => [
      lerp(from.x, to.x, q) + sin(q * Math.PI) * 26,
      lerp(from.y, to.y, q) - sin(q * Math.PI) * 10,
    ],
    [X, Y] = path(u);
  glow(x, X, Y, 70, '150,110,255', 0.7 * k);
  glow(x, X, Y, 26, '240,230,255', 0.8 * k);
  if (u > 0.04)
    for (let n = 0; n < 3; n++)
      swoosh(
        x,
        (q, v) => {
          const [a, b] = path(u * q);
          return [a + sin(q * 9 + t * 5 + n * 2) * 5 * (1 - q) + v, b + (n - 1) * 4 * (1 - q)];
        },
        {
          paint: n === 1 ? SOUL : BEYOND,
          long: 70 * u,
          wide: 5,
          age: 0.2,
          seed: n + floor(t * 8),
          lead: 1,
          ink: 0.6,
          alpha: 0.9 * k,
        },
      );
  /* uma pequena porta de luz, girando dentro de dois anéis */
  for (let i = 0; i < 80; i++) {
    const a = (i / 80) * TAU + t * (i % 2 ? 2 : -2.6),
      r = i % 2 ? 13 : 9;
    dot(
      x,
      rgba(BEYOND[i % 5 ? 1 : 0], k),
      X + cos(a) * r,
      Y + sin(a) * r * (i % 2 ? 0.42 : 1),
      i % 5 ? 1 : 2,
    );
  }
  for (let j = -6; j <= 6; j++) {
    const w = 3.4 * Math.sqrt(1 - (j / 7) ** 2);
    R(x, rgba('28,8,60', k), X - w - 1, Y + j, w * 2 + 2, 1);
    R(x, rgba(abs(j) < 4 ? '255,250,255' : '190,150,255', k), X - w / 2, Y + j, w, 1);
  }
}

/** parte dos males é puxada para o braço de luz: sai vermelha e chega azul; k: força */
export function siphon(
  x: Ctx,
  from: { x: number; y: number },
  to: { x: number; y: number },
  k: number,
  t: number,
): void {
  if (k <= 0) return;
  glow(x, from.x, from.y, 50, '230,24,50', 0.6 * k);
  glow(x, to.x, to.y, 50, '110,120,255', 0.6 * k);
  const long = Math.hypot(to.x - from.x, to.y - from.y),
    beat = floor(t * 12);
  for (let n = 0; n < 7; n++) {
    const high = (n - 3) * 11,
      path = (u: number, v: number): [number, number] => {
        const w = sin(u * Math.PI);
        return [
          lerp(from.x, to.x, u) + (high + sin(u * 9 + t * 6 + n) * 5) * w + v * w,
          lerp(from.y, to.y, u) + cos(u * 8 + t * 5 + n * 1.7) * 6 * w,
        ];
      },
      look = { long: long * 0.62, wide: 5, age: 0.15, seed: n + (beat >> 1), ink: 0.7, alpha: k, lead: 0.4 };
    swoosh(x, (u, v) => path(u * 0.74, v), { ...look, paint: VILE });
    swoosh(x, (u, v) => path(0.62 + u * 0.38, v), { ...look, long: long * 0.4, paint: SOUL });
  }
  const mx = lerp(from.x, to.x, 0.55) + sin(t * 7) * 12,
    my = lerp(from.y, to.y, 0.55);
  bolt(x, from.x, from.y, mx, my, 12, beat, k, VILE);
  bolt(x, mx, my, to.x, to.y, 12, beat + 5, k, SOUL);
  /* pedaços de escuridão arrastados junto */
  for (let i = 0; i < 40; i++) {
    const u = (t * (0.7 + hash(i, 1) * 0.6) + hash(i, 2)) % 1,
      [X, Y] = path0(from, to, u, (hash(i, 3) - 0.5) * 46);
    dot(x, rgba(u > 0.7 ? SOUL[1] : i % 3 ? VILE[1] : '16,4,14', k * sin(u * Math.PI)), X, Y, i % 4 ? 1 : 2);
  }
}
const path0 = (
  a: { x: number; y: number },
  b: { x: number; y: number },
  u: number,
  bend: number,
): [number, number] => [lerp(a.x, b.x, u) + bend * sin(u * Math.PI), lerp(a.y, b.y, u)];
