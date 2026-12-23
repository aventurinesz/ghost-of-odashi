import { resetFrame } from '../art/frame';
import { H, W, g } from '../art/surface';
import { TAU, cl, ctxOf, floor, hash, lerp, max, min, mk, sheet, sin, type Ctx } from '../art/util';

/*
 * PIXEL ART: tudo é pintado numa tela pequena, ponto por ponto, e depois ampliado
 * um número inteiro de vezes, para cada ponto continuar um quadradinho nítido.
 */
const small = mk(1, 1);
const sx = ctxOf(small);

export interface View {
  x: Ctx;
  w: number;
  h: number;
  scale: number;
}
export type Tones = readonly string[];

/** cor dos contornos */
export const INK = '#23131f';

/** abre a tela pequena garantindo que caibam pelo menos w × h pontos */
/**
 * fine: desenha direto na tela do jogo, já ampliado. Os desenhos continuam em pontos grandes,
 * mas podem deslizar de um em um pixel da tela, o que deixa o movimento contínuo.
 */
export function openView(w: number, h: number, fine = false): View {
  const scale = max(1, floor(min(W / w, H / h))),
    vw = Math.ceil(W / scale),
    vh = Math.ceil(H / scale);
  if (fine) {
    g.setTransform(scale, 0, 0, scale, 0, 0);
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
    g.imageSmoothingEnabled = false;
    return { x: g, w: vw, h: vh, scale };
  }
  if (small.width !== vw || small.height !== vh) {
    small.width = vw;
    small.height = vh;
  }
  sx.setTransform(1, 0, 0, 1, 0, 0);
  sx.globalAlpha = 1;
  sx.globalCompositeOperation = 'source-over';
  sx.imageSmoothingEnabled = false;
  return { x: sx, w: vw, h: vh, scale };
}

/** amplia a tela pequena para a tela do jogo */
export function showView(scale: number, fine = false): void {
  resetFrame();
  if (fine) {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.imageSmoothingEnabled = true;
    return;
  }
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
  g.imageSmoothingEnabled = false;
  g.drawImage(small, 0, 0, small.width * scale, small.height * scale);
  g.imageSmoothingEnabled = true;
}

/** retângulo de pontos */
export const R = (x: Ctx, c: string, X: number, Y: number, w: number, h: number): void => {
  x.fillStyle = c;
  x.fillRect(floor(X), floor(Y), floor(w), floor(h));
};

/* ---------- sombreado ---------- */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
/** escolhe um tom, do escuro (0) ao claro (1), misturando dois tons vizinhos em xadrez */
export function tone(tones: Tones, light: number, X: number, Y: number, dither = 0.7): string {
  const b = (BAYER[(X & 3) + (Y & 3) * 4]! + 0.5) / 16 - 0.5;
  return tones[cl(floor(light * tones.length + b * dither), 0, tones.length - 1)]!;
}

/** ruído suave, de 0 a 1 */
export function cloud(X: number, Y: number, size: number, seed = 0): number {
  const a = X / size,
    b = Y / size,
    i = floor(a),
    j = floor(b),
    u = (a - i) ** 2 * (3 - 2 * (a - i)),
    v = (b - j) ** 2 * (3 - 2 * (b - j)),
    n = (p: number, q: number) => hash(i + p + seed * 17, j + q + seed * 31);
  return lerp(lerp(n(0, 0), n(1, 0), u), lerp(n(0, 1), n(1, 1), u), v);
}

/**
 * Forma com volume. light(u, v) diz quanta luz cada ponto recebe, com u de -1 a 1 na largura e
 * v de 0 a 1 na altura; valores negativos ficam vazios. O contorno é colocado em volta sozinho.
 */
export function form(
  x: Ctx,
  X: number,
  Y: number,
  w: number,
  h: number,
  tones: Tones,
  light: (u: number, v: number, i: number, j: number) => number,
  outline: string | undefined = INK,
): void {
  X = floor(X);
  Y = floor(Y);
  const on = (i: number, j: number) =>
    i >= 0 && j >= 0 && i < w && j < h && light(((i + 0.5) / w) * 2 - 1, (j + 0.5) / h, i, j) >= 0;
  for (let j = -1; j <= h; j++)
    for (let i = -1; i <= w; i++) {
      if (on(i, j))
        R(
          x,
          tone(tones, light(((i + 0.5) / w) * 2 - 1, (j + 0.5) / h, i, j), X + i, Y + j),
          X + i,
          Y + j,
          1,
          1,
        );
      else if (outline && (on(i - 1, j) || on(i + 1, j) || on(i, j - 1) || on(i, j + 1)))
        R(x, outline, X + i, Y + j, 1, 1);
    }
}

/** peça torneada: largura(v) de 0 a 1 dá o perfil, como num vaso */
export function turned(
  x: Ctx,
  cx: number,
  Y: number,
  w: number,
  h: number,
  tones: Tones,
  profile: (v: number) => number,
  outline: string | undefined = INK,
): void {
  form(
    x,
    cx - w / 2,
    Y,
    w,
    h,
    tones,
    (u, v) => {
      const p = profile(v);
      if (Math.abs(u) > p) return -1;
      const q = u / p;
      return cl(0.62 - (q + 0.35) ** 2 * 0.5 + (q > 0.8 ? 0.12 : 0) + (0.5 - v) * 0.14, 0, 1);
    },
    outline,
  );
}

/* ---------- materiais ---------- */
export const OAK: Tones = ['#32201a', '#472e22', '#5c3d2b', '#735038', '#8f684a'];
export const DARK: Tones = ['#1b1113', '#291a18', '#38241f', '#4a3128', '#624334'];
export const PALE: Tones = ['#8d6238', '#a87a48', '#c4965c', '#d9b077', '#ecca96'];

/** tábua com veios, nós, brilho em cima e sombra embaixo */
export function wood(x: Ctx, X: number, Y: number, w: number, h: number, T: Tones = OAK, seed = 0): void {
  const wide = w >= h,
    long = wide ? w : h,
    short = wide ? h : w,
    dot = (a: number, b: number, l: number, c: string) =>
      wide ? R(x, c, X + a, Y + b, l, 1) : R(x, c, X + b, Y + a, 1, l);
  R(x, T[2]!, X, Y, w, h);
  for (let b = 1; b < short - 1; b++)
    for (let a = 0; a < long;) {
      const n = hash(a + seed * 7 + X, b * 3 + Y),
        l = min(long - a, 4 + floor(n * 22));
      if (n > 0.62) dot(a, b, l, T[3]!);
      else if (n < 0.3) dot(a, b, l, T[1]!);
      a += l + 2;
    }
  if (short > 7 && long > 40) {
    const a = floor(long * (0.2 + hash(seed, X) * 0.6)),
      b = short >> 1;
    dot(a - 2, b - 1, 5, T[1]!);
    dot(a - 3, b, 7, T[1]!);
    dot(a - 1, b, 3, T[0]!);
    dot(a - 2, b + 1, 5, T[1]!);
  }
  R(x, T[4]!, X, Y, w, 1);
  if (!wide) R(x, T[4]!, X, Y, 1, h);
  R(x, T[0]!, X, Y + h - 1, w, 1);
  if (!wide) R(x, T[0]!, X + w - 1, Y, 1, h);
}

export const rim = (x: Ctx, X: number, Y: number, w: number, h: number, c = INK): void => {
  R(x, c, X, Y - 1, w, 1);
  R(x, c, X, Y + h, w, 1);
  R(x, c, X - 1, Y, 1, h);
  R(x, c, X + w, Y, 1, h);
};

/** sombra macia no chão */
export function shadow(x: Ctx, cx: number, cy: number, rx: number, ry: number, a = 0.34): void {
  x.fillStyle = `rgba(34,14,44,${a})`;
  x.beginPath();
  x.ellipse(floor(cx), floor(cy), rx, ry, 0, 0, TAU);
  x.fill();
}

/* ---------- luz ---------- */
/** clarão redondo; rgb como '255,170,80' */
export function glow(x: Ctx, X: number, Y: number, r: number, rgb: string, a: number): void {
  const q = x.createRadialGradient(X, Y, 0, X, Y, r);
  q.addColorStop(0, `rgba(${rgb},${a})`);
  q.addColorStop(0.45, `rgba(${rgb},${a * 0.42})`);
  q.addColorStop(1, `rgba(${rgb},0)`);
  x.save();
  x.globalCompositeOperation = 'screen';
  x.fillStyle = q;
  x.fillRect(X - r, Y - r, r * 2, r * 2);
  x.restore();
}

/** escurece as bordas da tela e dá a cor do ambiente */
export function mood(v: View, rgb: string, edge: number, tint: string): void {
  const { x, w, h } = v;
  x.save();
  x.globalCompositeOperation = 'multiply';
  x.fillStyle = tint;
  x.fillRect(0, 0, w, h);
  x.restore();
  const q = x.createRadialGradient(w / 2, h / 2, min(w, h) * 0.38, w / 2, h / 2, Math.hypot(w, h) * 0.56);
  q.addColorStop(0, `rgba(${rgb},0)`);
  q.addColorStop(1, `rgba(${rgb},${edge})`);
  x.fillStyle = q;
  x.fillRect(0, 0, w, h);
}

/* ---------- natureza ---------- */
export const PINK: Tones = ['#3b1a30', '#5b2a42', '#824058', '#aa6173', '#c98a93', '#e3bcb8'];
const BARK: Tones = ['#1c1218', '#2e2024', '#453233', '#5f4743', '#7f6459'];

const trees = new Map<number, HTMLCanvasElement>();
export const TREE = { w: 120, h: 136 };
/** cerejeira feita de tufos: cada tufo tem luz em cima e sombra embaixo */
export function sakuraTree(kind: number): HTMLCanvasElement {
  const known = trees.get(kind);
  if (known) return known;
  const c = sheet(TREE.w, TREE.h),
    x = ctxOf(c),
    r = (n: number) => hash(kind * 13.7 + 1, n);
  /* tronco com raízes e galhos */
  form(x, 34, 70, 52, 62, BARK, (u, v, i, j) => {
    const lean = (r(1) - 0.5) * 0.4 * (1 - v),
      half = 0.15 + 0.05 * (1 - v) + (v > 0.82 ? ((v - 0.82) / 0.18) ** 2 * (0.26 + 0.1 * sin(i * 1.3)) : 0),
      q = (u - lean) / half,
      arm = v < 0.42 && Math.abs(Math.abs(u - lean) - (0.42 - v) * 1.7) < 0.085;
    if (Math.abs(q) > 1 && !arm) return -1;
    const bark = (hash(floor(i * 0.7), floor(j / 5)) - 0.5) * 0.42;
    return cl(0.5 - (arm ? 0.12 : q * 0.34) + bark, 0, 0.99);
  });
  for (let i = 0; i < 26; i++)
    R(x, i % 2 ? '#7f9a50' : '#a3bb68', 50 + r(i + 60) * 8, 100 + r(i + 90) * 28, 2, 1);
  /* copa */
  const puffs: [number, number, number][] = [];
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU + r(i + 5) * 0.4;
    puffs.push([60 + Math.cos(a) * 36, 48 + sin(a) * 25, 15 + r(i + 20) * 5]);
  }
  for (let i = 0; i < 6; i++)
    puffs.push([38 + (i % 3) * 22 + r(i + 30) * 6, 34 + floor(i / 3) * 20 + r(i + 40) * 6, 16 + r(i) * 4]);
  puffs.push([58 + r(3) * 6, 24, 18]);
  puffs.sort((a, b) => b[1] - a[1]);
  for (const [px, py, s] of puffs) {
    const S = floor(s * 2);
    form(
      x,
      px - s,
      py - s * 0.86,
      S,
      floor(S * 0.86),
      PINK,
      (u, v, i, j) => {
        const q = v * 2 - 1,
          bite = 0.12 * sin(Math.atan2(q, u) * 9 + px),
          d = u * u + q * q;
        if (d > 0.94 + bite) return -1;
        const petal = hash(floor((i + (j >> 1)) / 2) + px, floor(j / 2)) - 0.5;
        return cl(0.6 - q * 0.42 - u * 0.2 - d * 0.16 + petal * 0.42 + (48 - py) * 0.004, 0, 0.99);
      },
      '#27101f',
    );
  }
  trees.set(kind, c);
  return c;
}

/** desenha uma imagem que balança com o vento, presa pela base */
export function sway(x: Ctx, c: HTMLCanvasElement, X: number, Y: number, t: number, amp = 2): void {
  const B = 4;
  for (let j = 0; j < c.height; j += B) {
    const k = 1 - j / c.height,
      d = Math.round(sin(t * 1.1 + X * 0.05 + j * 0.035) * amp * k);
    x.drawImage(c, 0, j, c.width, B, floor(X) + d, floor(Y) + j, c.width, B);
  }
}

/** pétalas que giram ao cair */
export function pixelPetals(x: Ctx, w: number, h: number, t: number, count: number): void {
  for (let i = 0; i < count; i++) {
    const near = i % 6 === 0,
      X = (hash(i, 1) * w + t * (9 + hash(i, 4) * 14) + sin(t * 1.4 + i) * 7) % w,
      Y = (hash(i, 2) * h + t * (12 + hash(i, 3) * 14)) % h,
      f = floor(t * 5 + i) % 4,
      a = i % 3 ? '#e3bcb8' : '#b06a7a';
    if (f === 0) R(x, a, X, Y, 3, 1);
    else if (f === 1) {
      R(x, a, X, Y, 2, 2);
      R(x, '#f0dcd2', X, Y, 1, 1);
    } else if (f === 2) R(x, a, X + 1, Y, 1, 3);
    else R(x, a, X, Y, 2, 1);
    if (near) R(x, '#8a4a5c', X, Y + 2, 3, 1);
  }
}
