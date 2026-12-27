import { TAU, cl, cos, ctxOf, floor, hash, sheet, sin, type Ctx } from '../art/util';
import { R, glow } from './draw';
import { brush, crisp } from './people';

/*
 * MATSUMAI EM ESPÍRITO, vista no jogo: flutua, meio transparente, com o cabelo comprido solto no ar.
 * As cores são as mesmas da deusa pintada na abertura.
 */
const PURE = {
  o: '#101a3c',
  k: '#1f4f8f',
  h: '#3a86c8',
  H: '#6dbbe8',
  L: '#c9f0ff',
  s: '#f8e2d4',
  S: '#d9ab9f',
  R: '#1a2450',
  r: '#2a3a74',
  q: '#4a66a8',
  t: '#f4f2f6',
  T: '#b9bfd6',
  y: '#e8bd62',
  Y: '#94702e',
  v: '#2a6b95',
  V: '#4ba3c2',
  u: '#a5dfea',
  U: '#e8f9fb',
  p: '#f7b4c6',
  P: '#d86a8a',
  x: '#c4303f',
  e: '#18204a',
  i: '#3f8fe0',
  b: '#b8606a',
  z: '#6c2434',
};
/** tomada pelos males: o cabelo escurece, a pele perde a cor e a seda se mancha */
const TAINTED: typeof PURE = {
  o: '#12040e',
  k: '#2a0c2c',
  h: '#521c4a',
  H: '#8c3460',
  L: '#e8727c',
  s: '#d8c0c4',
  S: '#9c7888',
  R: '#180a1e',
  r: '#2c1434',
  q: '#4c2850',
  t: '#c8b4bc',
  T: '#84687c',
  y: '#b8503c',
  Y: '#642024',
  v: '#38163c',
  V: '#642450',
  u: '#a03c58',
  U: '#e07070',
  p: '#c03c50',
  P: '#7c1830',
  x: '#f04838',
  e: '#20081c',
  i: '#e03838',
  b: '#74384c',
  z: '#3c1020',
};
type Key = keyof typeof PURE;
const W = 124,
  H = 92,
  CX = 62,
  FOOT = 84;
/** quadros do cabelo e das mangas ondulando */
const BEATS = 10;
type Face = 'calm' | 'talk' | 'blink';

function build(f: number, face: Face, cast: boolean, dark: boolean): HTMLCanvasElement {
  const C = dark ? TAINTED : PURE,
    c = sheet(W, H),
    x = ctxOf(c),
    { E, P: poly, D, limb } = brush(() => x, C),
    ph = (f / BEATS) * TAU,
    w = (k: number, a: number) => sin(ph + k) * a;
  x.translate(CX, FOOT);
  /** faixa curva que afina: do começo ao fim, passando perto do ponto do meio */
  const curl = (
    k: Key,
    a: readonly [number, number],
    m: readonly [number, number],
    b: readonly [number, number],
    from: number,
    to: number,
  ) => {
    const N = 12,
      at = (u: number): [number, number] => [
        (1 - u) ** 2 * a[0] + 2 * u * (1 - u) * m[0] + u * u * b[0],
        (1 - u) ** 2 * a[1] + 2 * u * (1 - u) * m[1] + u * u * b[1],
      ];
    for (let i = 0; i < N; i++) {
      const p = at(i / N),
        n = at((i + 1) / N),
        r0 = from + (to - from) * (i / N) ** 1.8,
        r1 = from + (to - from) * ((i + 1) / N) ** 1.8;
      limb(k, p[0], p[1], r0, n[0], n[1], r1);
      E(k, n[0], n[1], r1, r1);
    }
  };
  const wy = -34,
    sh = -48,
    hc = -56;

  /* cabelo solto atrás do corpo: uma cortina cheia, com as pontas levadas pelo vento */
  const locks: [number, number, number, number][] = [
    /* meio (x, y) e ponta (x, y) de cada mecha, de fora para dentro */
    [19, -40, 31, -21],
    [17, -36, 26, -11],
    [14, -32, 20, -4],
    [11, -30, 14, -1],
  ];
  for (const s of [-1, 1])
    for (const [i, [mx, my, ex, ey]] of locks.entries()) {
      const px = s * (ex + w(s + i * 0.8, 2.2)),
        py = ey + w(s * 2 + i * 0.8, 1.8),
        lit = s < 0;
      curl('k', [s * 3.4, hc], [s * mx, my], [px, py], 6, 0.5);
      curl(lit ? 'h' : 'k', [s * 3.6, hc], [s * (mx - 1), my - 1], [px - s * 1.6, py - 2], 4.2, 0.4);
      curl('h', [s * 4, hc - 1], [s * (mx - 0.6), my - 2], [px - s * 1.4, py - 3], lit ? 2.4 : 2, 0.4);
      curl('H', [s * 5, hc], [s * mx, my - 2], [px - s * 1.4, py - 5], 0.8, 0.4);
    }

  /* véus e saia, que se desfazem embaixo */
  const hem = (X: number, k: number) => X + w(k, 1.6);
  poly(
    'v',
    [-5, wy],
    [5, wy],
    [hem(15, 1), -5],
    [hem(9, 2), -8],
    [hem(4, 0), -1],
    [hem(-3, 1), -7],
    [hem(-8, 2), -2],
    [hem(-15, 0), -7],
  );
  poly('V', [-5, wy], [1, wy], [hem(3, 0), -5], [hem(-3, 1), -9], [hem(-8, 2), -5], [hem(-13, 0), -9]);
  poly('u', [-4, wy + 4], [-2, wy + 4], [hem(-6, 1), -9], [hem(-9, 2), -9]);
  poly('u', [3, wy + 6], [4.4, wy + 6], [hem(9, 1), -11], [hem(7, 2), -11]);
  poly('R', [-5, wy], [5, wy], [hem(5.6, 1), -14], [hem(0.4, 0), -7], [hem(-5.6, 2), -14]);
  poly('r', [-5, wy], [1, wy], [hem(0, 0), -10], [hem(-4.6, 2), -15]);
  for (const s of [-1, 1]) limb('y', s * 5, wy, 0.5, hem(s * 5.4, s > 0 ? 1 : 2), -14.6, 0.5);
  limb('y', hem(5.4, 1), -14.4, 0.5, hem(0.4, 0), -7.6, 0.5);
  limb('y', hem(-5.4, 2), -14.4, 0.5, hem(0.4, 0), -7.6, 0.5);
  /* flor bordada na saia */
  E('p', -0.4, -19, 1.7, 1.7);
  D('y', -1, -20, 1, 1);

  /* mangas compridas, soltas nos ombros */
  const arm = (s: number) => {
    const lit = s < 0,
      /* curando, as duas mãos se estendem para a direita */
      ex = cast ? (lit ? 1 : 11) : s * 9.4,
      ey = cast ? sh + 8 : sh + 9,
      hx = cast ? (lit ? 13 : 20) : s * 3,
      hy = cast ? sh + (lit ? 9 : 4) : wy - 1,
      ax = s * 6,
      ay = sh + 2.4,
      tip = cast ? (lit ? 7 : 16) : s * 13;
    E('s', ax, ay, 2.6, 2.4);
    limb('s', ax, ay, 2, ex, ey, 1.8);
    poly(
      'v',
      [ax + s * 1.4, ay + 3],
      [ex + (cast ? 2 : s * 2.4), ey - 2.4],
      [hx, hy - 2.4],
      [hx, hy + 2.4],
      [tip + w(s, 1.6), hy + 17],
      [tip - 6 + w(s + 1, 1.6), hy + 15],
      [ex - 2.4, ey + 3],
    );
    poly(
      lit ? 'u' : 'V',
      [ex, ey - 1],
      [hx - 0.6, hy - 1.4],
      [hx - 0.8, hy + 2],
      [tip - 1 + w(s, 1.6), hy + 15],
      [tip - 4 + w(s + 1, 1.6), hy + 13.6],
    );
    limb('U', tip - 5.4 + w(s + 1, 1.6), hy + 14.6, 0.6, tip - 0.4 + w(s, 1.6), hy + 16.4, 0.6);
    limb('y', ax + s * 2.6, ay + 2.2, 0.6, ax - s * 2, ay + 3.4, 0.6);
    E('s', hx + (cast ? 1.6 : 0), hy, 1.7, 1.5);
  };
  arm(1);

  /* corpo: seda azul-noite, gola branca e faixa com fecho de ouro */
  poly('R', [-6, sh + 3], [-3, sh], [3, sh], [6, sh + 3], [4.8, wy], [-4.8, wy]);
  poly('r', [-6, sh + 3], [-3, sh], [0.6, sh], [0.6, wy], [-4.8, wy]);
  poly('s', [-2.6, sh - 3], [2.6, sh - 3], [3.4, sh + 1], [0, sh + 6], [-3.4, sh + 1]);
  poly('S', [-2, sh - 2.4], [2, sh - 2.4], [1.6, sh - 0.4], [-1.6, sh - 0.4]);
  limb('T', 3.8, sh, 1.2, -1.6, sh + 9, 1.1);
  limb('t', -3.8, sh, 1.3, 1.8, sh + 9, 1.2);
  poly('V', [-5.2, wy - 4], [5.2, wy - 4], [5.2, wy + 0.4], [-5.2, wy + 0.4]);
  limb('y', -5, wy - 4, 0.5, 5, wy - 4, 0.5);
  limb('y', -5, wy + 0.2, 0.5, 5, wy + 0.2, 0.5);
  E('y', 0, wy - 1.8, 2.3, 2.1);
  E('p', 0, wy - 1.8, 1.1, 1);
  for (const s of [-1, 1]) {
    limb('x', s * 1.4, wy + 1, 0.5, s * 2 + w(s, 0.8), wy + 6, 0.5);
    limb('x', s * 2 + w(s, 0.8), wy + 6, 1, s * 2.2 + w(s, 1.2), wy + 10, 1.2);
  }
  arm(-1);

  /* rosto */
  E('k', 0, hc, 7.8, 8);
  poly(
    's',
    [-5.8, hc - 3],
    [5.8, hc - 3],
    [5.6, hc + 2.4],
    [4, hc + 5.2],
    [1.4, hc + 7.2],
    [-1.4, hc + 7.2],
    [-4, hc + 5.2],
    [-5.6, hc + 2.4],
  );
  poly('S', [5.8, hc - 3], [5.6, hc + 2.4], [4, hc + 5.2], [1.4, hc + 7.2], [3.6, hc + 3.4], [4.4, hc - 1]);
  for (const s of [-1, 1]) {
    const a = s < 0 ? -4 : 2;
    if (face === 'blink') D('e', a, hc + 3, 3, 1);
    else {
      D('e', a, hc + 1, 3, 1);
      D('i', a, hc + 2, 2, 2);
      D('t', a + 1, hc + 2);
      D('e', a + (cast ? 1 : 0), hc + 3);
    }
  }
  D('p', -5, hc + 4, 2, 1);
  D('p', 3, hc + 4, 2, 1);
  D(face === 'talk' ? 'z' : 'b', -1, hc + 5, 2, face === 'talk' ? 2 : 1);

  /* franja reta e mechas compridas ao lado do rosto */
  x.fillStyle = C.h;
  x.beginPath();
  x.ellipse(0, hc - 0.8, 7.8, 8.2, 0, Math.PI, TAU);
  x.lineTo(7.8, hc + 1);
  for (const [a, b] of [
    [5.4, 0.6],
    [4.6, -0.6],
    [2.2, 0.2],
    [0.4, -0.6],
    [-1.8, 0.4],
    [-3.8, -0.5],
    [-5.4, 0.6],
    [-7.8, 1],
  ] as const)
    x.lineTo(a, hc + b);
  x.fill();
  for (const s of [-1, 1]) {
    curl(s < 0 ? 'h' : 'k', [s * 6.4, hc - 1], [s * 7.8, hc + 8], [s * (6.6 + w(s, 0.8)), sh + 12], 1.7, 0.5);
    if (s < 0) curl('H', [-6.8, hc], [-8, hc + 6], [-6.8 + w(s, 0.8), sh + 6], 0.6, 0.4);
  }
  E('H', -1.4, hc - 4.6, 4.8, 1.7);
  D('L', -5, hc - 6, 5, 1);
  for (const a of [-3.6, 0.4, 3.8]) limb('k', a * 0.5, hc - 8, 0.35, a, hc - 0.6, 0.45);
  /* flor de sakura no cabelo, com um pingente */
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU - 1.57;
    E('p', 6.4 + cos(a) * 2, hc - 5.4 + sin(a) * 2, 1.4, 1.4);
  }
  D('P', 6, hc - 6, 1, 1);
  D('y', 6, hc - 5, 1, 1);
  limb('V', 7.6, hc - 2.4, 0.5, 8 + w(0, 0.6), hc + 3, 0.5);
  D('x', 8 + w(0, 0.6), hc + 3, 1, 2);
  crisp(c, C);
  return c;
}

const cache = new Map<string, HTMLCanvasElement>();
function frame(f: number, face: Face, cast: boolean, dark = false): HTMLCanvasElement {
  const key = `${f}${face}${cast}${dark}`;
  let c = cache.get(key);
  if (!c) cache.set(key, (c = build(f, face, cast, dark)));
  return c;
}
/** pinta tudo com antecedência, um quadro por vez */
export function* summon(dark = false): Generator<void> {
  for (let f = 0; f < BEATS; f++) {
    if (dark) {
      frame(f, 'blink', false, true);
      yield;
      continue;
    }
    for (const face of ['calm', 'talk', 'blink'] as const) {
      frame(f, face, false);
      yield;
    }
    frame(f, 'calm', true);
    yield;
  }
}

export interface Spirit {
  x: number;
  y: number;
  /** quanto já apareceu, de 0 a 1 */
  here: number;
  /** mãos estendidas, curando */
  cast: boolean;
  /** quanto os males a tomaram, de 0 a 1: desacordada, escura e vermelha */
  evil?: number;
  /** de olhos fechados */
  shut?: boolean;
  /** quanto ela já deu de si, de 0 a 1: cada vez mais transparente */
  weak?: number;
}

/** a deusa, por cima da noite: ela não é iluminada por nada, é ela que ilumina */
export function matsumai(x: Ctx, s: Spirit, t: number, talking: boolean): void {
  const { here: near, evil = 0, weak = 0 } = s;
  if (near <= 0) return;
  /* quem deu muito de si brilha menos, e tremula */
  const here = near * (1 - weak * (0.72 + 0.12 * sin(t * 9) * sin(t * 2.3)));
  const X = s.x,
    Y = s.y - 5 + sin(t * 1.3) * 2.4,
    midY = Y - 46;
  glow(x, X, midY, 92, '90,170,255', 0.5 * here * (1 - evil));
  glow(x, X, midY - 8, 40, '200,236,255', 0.42 * here * (1 - evil));
  glow(x, X, midY, 96 + 6 * sin(t * 2.3), '190,20,40', 0.26 * here * evil);
  /* aro de luz atrás da cabeça */
  for (let i = 0; i < 90; i++) {
    const a = (i / 90) * TAU + t * 0.12;
    if (i % 15 === 7) continue;
    x.globalAlpha = here * (0.5 + 0.3 * sin(a * 3 + t * 2));
    R(
      x,
      evil > 0.5 ? (i % 3 ? '#c02838' : '#ff9a80') : i % 3 ? '#a8e4ff' : '#ffffff',
      X + cos(a) * 25,
      Y - 55 + sin(a) * 25,
      i % 5 ? 1 : 2,
      i % 5 ? 1 : 2,
    );
  }
  const face = s.shut || t % 4.1 < 0.14 ? 'blink' : talking ? 'talk' : 'calm',
    c = frame(floor(t * 7) % BEATS, s.cast ? 'calm' : face, s.cast),
    ill = evil > 0 ? frame(floor(t * 7) % BEATS, 'blink', false, true) : c;
  /* aparece de baixo para cima, em faixas que se juntam */
  for (let j = 0; j < H; j += 2) {
    const k = cl(near * 1.8 - (1 - j / H) * 0.8),
      /* a barra da saia some no ar */
      low = cl((H - 8 - j) / 22);
    if (k <= 0) continue;
    for (const [image, part] of [
      [c, evil < 1 ? 1 : 0],
      [ill, evil],
    ] as const) {
      if (!part) continue;
      x.globalAlpha = 0.9 * k * (here / near) * (0.2 + 0.8 * low) * part;
      x.drawImage(
        image,
        0,
        j,
        W,
        2,
        Math.round(X) - CX + (1 - k) * 26 * sin(j * 1.7),
        Math.round(Y) - FOOT + j,
        W,
        2,
      );
    }
  }
  x.globalAlpha = 1;
  /* pétalas e pontos de luz em volta */
  for (let i = 0; i < 26; i++) {
    const u = (t * (0.1 + hash(i, 2) * 0.09) + hash(i, 1)) % 1,
      a = i * 2.4 + t * 0.5,
      r = 18 + hash(i, 3) * 42,
      px = X + cos(a) * r,
      py = Y + 6 - u * 84,
      fade = sin(u * Math.PI) * here;
    x.globalAlpha = fade;
    if (evil > 0.5) R(x, i % 3 ? '#e03838' : '#3c0a18', px, py, i % 3 ? 1 : 2, i % 3 ? 1 : 2);
    else if (i % 3) R(x, i % 2 ? '#8fdcff' : '#ffffff', px, py, 1, 1);
    else {
      R(x, '#f7b4c6', px, py, floor(t * 4 + i) % 2 ? 3 : 2, floor(t * 4 + i) % 2 ? 1 : 2);
      R(x, '#fff0f4', px, py, 1, 1);
    }
  }
  x.globalAlpha = 1;
}

/** correntes de energia azul, das mãos dela até quem está ferido; k: força; bind: quanto já se juntou no ombro */
export function healing(
  x: Ctx,
  from: { x: number; y: number },
  to: { x: number; y: number },
  k: number,
  bind: number,
  t: number,
): void {
  if (k <= 0) return;
  const cx = to.x,
    cy = to.y - 20;
  glow(x, cx, cy, 54, '80,170,255', 0.55 * k);
  for (let n = 0; n < 5; n++)
    for (let i = 0; i < 26; i++) {
      const u = (i / 26 + t * 0.7 + n * 0.21) % 1,
        X = from.x + (cx - from.x) * u,
        Y = from.y + (cy - from.y) * u - sin(u * Math.PI) * (6 + n * 4) + sin(u * 9 + t * 5 + n * 1.7) * 3.4;
      x.globalAlpha = k * (1 - bind) * sin(u * Math.PI) ** 0.5;
      R(x, i % 4 ? (n % 2 ? '#4aa8ff' : '#8fdcff') : '#ffffff', X, Y, i % 3 ? 1 : 2, i % 3 ? 1 : 2);
    }
  /* espirais que sobem em volta do corpo e, no fim, correm para o ombro */
  for (let i = 0; i < 64; i++) {
    const u = (i / 64 + t * 0.45) % 1,
      a = u * TAU * 2 + (i % 2) * Math.PI + t * 2,
      r = (17 - u * 6) * (1 - bind * 0.86),
      up = 40 * u * (1 - bind) + bind * (18 + sin(i * 1.9 + t * 6) * 9);
    x.globalAlpha = k * (0.35 + 0.65 * sin(u * Math.PI));
    R(
      x,
      i % 5 ? '#6cc4ff' : '#ffffff',
      cx + cos(a) * r + bind * 2,
      to.y - 2 - up + sin(a) * r * 0.3,
      i % 4 ? 1 : 2,
      i % 4 ? 1 : 2,
    );
  }
  x.globalAlpha = 1;
}

/** anéis e raios de luz azul que se abrem; u de 0 a 1 */
export function burst(x: Ctx, X: number, Y: number, u: number, size = 1): void {
  if (u <= 0 || u >= 1) return;
  const open = 1 - (1 - u) ** 3;
  glow(x, X, Y, (60 + open * 190) * size, '120,200,255', (1 - u) ** 1.5);
  glow(x, X, Y, 70 * size * (1 - u), '255,255,255', 1 - u);
  for (const [n, far] of [
    [230, 96],
    [150, 60],
  ] as const)
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU;
      x.globalAlpha = 1 - u;
      R(
        x,
        far > 80 ? '#7cc8ff' : '#e6f8ff',
        X + cos(a) * far * open * size,
        Y + sin(a) * far * open * 0.62 * size,
        u < 0.5 ? 3 : 2,
        u < 0.5 ? 2 : 1,
      );
    }
  for (let i = 0; i < 18; i++) {
    const a = i * 2.4,
      r = open * (30 + hash(i, 4) * 70) * size;
    for (let n = 0; n < 5; n++)
      R(x, '#d8f4ff', X + cos(a) * (r - n * 2), Y + sin(a) * (r - n * 2) * 0.7, 1, 1);
  }
  x.globalAlpha = 1;
}
