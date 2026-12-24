import { max, abs, cl, ctxOf, floor, hash, lerp, min, mk, sheet, sin, ss, type Ctx } from '../art/util';
import { R, cloud, type Tones, type View } from './draw';

/*
 * O ACABAMENTO DOS LUGARES: o que todos os mapas têm em comum.
 * No chão, já pintado de uma vez: sombras de verdade, projetadas pelo que está em pé, e manchas de luz.
 * No ar, a cada quadro: sombra de nuvens, luar, raios de sol, névoa e fumaça.
 */
interface Standing {
  base: number;
  area: readonly [number, number, number, number];
  draw: (x: Ctx, t: number) => void;
}
interface Block {
  x: number;
  y: number;
  w: number;
  h: number;
  high: number;
}
interface Dressing {
  props: readonly Standing[];
  /** pedras e caixotes em que se sobe, já pintados no chão */
  blocks?: readonly Block[];
  /** onde a sombra pode cair */
  takes?: (x: number, y: number) => boolean;
  /** força da sombra */
  dark?: number;
  /** força das manchas de luz */
  macro?: number;
  seed?: number;
}
/** quanto a sombra corre para o lado e para o fundo, por ponto de altura */
const LONG = 0.55,
  BACK = 0.24;

/** c deve ser uma folha da memória comum; o mapa pronto volta numa tela da placa de vídeo */
export function* dress(c: HTMLCanvasElement, o: Dressing): Generator<void, HTMLCanvasElement> {
  const { props, blocks = [], takes, dark = 0.4, macro = 0.17, seed = 0 } = o,
    { width: w, height: h } = c,
    mask = new Uint8Array(w * h),
    mark = (X: number, Y: number) => {
      if (X >= 0 && X < w && Y >= 0 && Y < h) mask[Y * w + X] = 1;
    };
  /** uma fileira inteira de uma vez */
  const line = (X: number, Y: number, long: number) => {
    if (Y >= 0 && Y < h && long > 0) mask.fill(1, Y * w + max(0, X), Y * w + max(0, min(w, X + long)));
  };
  for (const { base, area, draw } of props) {
    const X = floor(area[0]),
      Y = floor(area[1]),
      aw = Math.ceil(area[2]),
      ah = Math.ceil(area[3]),
      s = sheet(aw, ah),
      q = ctxOf(s),
      /* as casas têm fundo: a sombra delas é mais larga */
      deep = aw > 150 ? 64 : 0;
    q.translate(-X, -Y);
    draw(q, 0);
    yield;
    const d = q.getImageData(0, 0, aw, ah).data;
    for (let j = 0; j < ah; j++) {
      const up = base - (Y + j);
      if (up < 0) break;
      const gy = floor(base - up * BACK),
        gx = floor(X + up * LONG);
      if (deep) {
        /* parede e telhado são cheios: basta a primeira e a última beirada */
        let a = 0,
          b = aw - 1;
        while (a < aw && d[(j * aw + a) * 4 + 3]! <= 200) a++;
        while (b > a && d[(j * aw + b) * 4 + 3]! <= 200) b--;
        /* a cumeeira fica no meio da casa, e não na frente nem no fundo: a sombra termina em bico */
        const tip = (up / ah) * deep * 0.5;
        for (let k = floor(tip); k <= deep - tip; k++) line(gx + a, gy - k, b - a + 1);
        continue;
      }
      for (let i = 0; i < aw; i++) if (d[(j * aw + i) * 4 + 3]! > 200) mark(gx + i, gy);
    }
    yield;
  }
  for (const b of blocks)
    for (let k = 0; k <= b.high; k++)
      for (let j = 0; j < b.h; j++)
        for (let i = 0; i < b.w; i++) mark(floor(b.x + i + k * LONG), floor(b.y + b.high + j - k * BACK));
  for (const b of blocks)
    for (let j = -1; j <= b.h + b.high; j++) {
      const Y = floor(b.y + j);
      if (Y >= 0 && Y < h) mask.fill(0, Y * w + floor(b.x) - 1, Y * w + floor(b.x + b.w) + 1);
    }
  yield;
  /* manchas largas de luz e de cor, calculadas de 16 em 16 pontos */
  const G = 16,
    gw = floor(w / G) + 2,
    gh = floor(h / G) + 2,
    light = new Float32Array(gw * gh),
    warm = new Float32Array(gw * gh);
  for (let j = 0; j < gh; j++)
    for (let i = 0; i < gw; i++) {
      const X = i * G,
        Y = j * G;
      light[j * gw + i] =
        (cloud(X, Y, 190, seed + 40) * 0.55 + cloud(X, Y, 72, seed + 41) * 0.45 - 0.5) * 2 * macro;
      warm[j * gw + i] = cloud(X, Y, 250, seed + 42) - 0.5;
    }
  /* o mapa é lido uma vez só e devolvido uma vez só: ir e voltar da placa de vídeo é o que pesa */
  const x = ctxOf(c),
    img = x.getImageData(0, 0, w, h),
    p = img.data,
    BAND = 10;
  yield;
  for (let top = 0; top < h; top += BAND) {
    const high = min(BAND, h - top);
    for (let j = 0; j < high; j++) {
      const Y = top + j,
        b = floor(Y / G),
        v = (Y - b * G) / G;
      for (let a = 0; a * G < w; a++) {
        /* de uma mancha à outra, a luz muda aos poucos: aqui só se soma */
        const at = b * gw + a,
          l0 = 1 + light[at]! * (1 - v) + light[at + gw]! * v,
          l1 = 1 + light[at + 1]! * (1 - v) + light[at + gw + 1]! * v,
          q0 = warm[at]! * (1 - v) + warm[at + gw]! * v,
          q1 = warm[at + 1]! * (1 - v) + warm[at + gw + 1]! * v,
          end = min(w, (a + 1) * G);
        for (let X = a * G; X < end; X++) {
          const u = (X - a * G) / G,
            l = l0 + (l1 - l0) * u,
            q = q0 + (q1 - q0) * u,
            m = Y * w + X,
            i = m * 4;
          /* a beirada da sombra é um pouco mais clara que o meio */
          let s = ((mask[m]! + (mask[m + 2] ?? 0) + (mask[m + 2 * w] ?? 0)) / 3) * dark;
          if (s && takes && !takes(X, Y)) s = 0;
          p[i] = p[i]! * (l + q * 0.1) * (1 - s);
          p[i + 1] = p[i + 1]! * l * (1 - s * 0.92);
          p[i + 2] = p[i + 2]! * (l - q * 0.12) * (1 - s * 0.68);
        }
      }
    }
    yield;
  }
  x.putImageData(img, 0, 0);
  yield;
  const done = mk(w, h);
  ctxOf(done).drawImage(c, 0, 0);
  return done;
}

/* ---------- detalhes do chão ---------- */
/** moita baixa: folhas finas que se abrem, escuras no pé */
export function tuft(x: Ctx, X: number, Y: number, T: Tones, k: number): void {
  const top = T.length - 1;
  R(x, T[0]!, X - 2, Y, 6, 1);
  for (let i = -2; i <= 2; i++) {
    const tall = 3 + floor(hash(k, i + 5) * 4) - (abs(i) > 1 ? 1 : 0),
      lean = i > 0 ? 1 : i < 0 ? -1 : 0;
    R(x, T[1]!, X + i, Y - 2, 1, 2);
    R(x, T[top - 1 - (k % 2)]!, X + i, Y - tall + 1, 1, tall - 2);
    R(x, T[top]!, X + i + (tall > 4 ? lean : 0), Y - tall, 1, 1);
  }
}
/** pedrinha enterrada, com luz e sombra */
export function pebble(
  x: Ctx,
  X: number,
  Y: number,
  k: number,
  [d, m, l]: readonly [string, string, string],
): void {
  const w = 2 + (k % 3);
  R(x, d, X, Y + 1, w + 1, 1 + (k % 2));
  R(x, m, X, Y, w, 1 + (k % 2));
  R(x, l, X, Y, w - 1, 1);
}
/** desenho da luz no fundo da água: claro só nos fios que se cruzam */
export function caustic(X: number, Y: number): number {
  const w = cloud(X, Y, 17, 21) * 14,
    a = 1 - abs(2 * cloud(X + w, Y * 1.3, 13, 22) - 1);
  return a > 0.86 ? (a - 0.86) * 1.7 : 0;
}
/** ondinha que passa: um risco claro com a sombra logo abaixo */
export function ripple(x: Ctx, X: number, Y: number, w: number, a: number, light = '204,232,230'): void {
  if (a < 0.04) return;
  const s = w >> 2;
  x.fillStyle = `rgba(${light},${a.toFixed(2)})`;
  x.fillRect(floor(X), floor(Y), w, 1);
  x.fillRect(floor(X) - s, floor(Y) + 1, s, 1);
  x.fillRect(floor(X) + w, floor(Y) + 1, s, 1);
  x.fillStyle = `rgba(8,20,38,${(a * 0.6).toFixed(2)})`;
  x.fillRect(floor(X), floor(Y) + 1, w, 1);
}

/* ---------- panos de ar: quadrados que se repetem sem emenda ---------- */
const S = 384;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
/** ruído suave que termina igual a como começou; nx e ny: quantas manchas cabem de cada lado */
function loop(X: number, Y: number, nx: number, ny: number, seed: number): number {
  const a = (X / S) * nx,
    b = (Y / S) * ny,
    i = floor(a),
    j = floor(b),
    u = (a - i) ** 2 * (3 - 2 * (a - i)),
    v = (b - j) ** 2 * (3 - 2 * (b - j)),
    n = (p: number, q: number) => hash(((i + p) % nx) + seed * 17, ((j + q) % ny) + seed * 31);
  return lerp(lerp(n(0, 0), n(1, 0), u), lerp(n(0, 1), n(1, 1), u), v);
}
type Cloth = 'shade' | 'moon' | 'mist';
const cloths = new Map<Cloth, HTMLCanvasElement>();
const LOOKS: Record<
  Cloth,
  { rgb: [number, number, number]; steps: number; at: (X: number, Y: number) => number }
> = {
  shade: {
    rgb: [22, 16, 48],
    steps: 3,
    at: (X, Y) =>
      ss(0.5, 0.66, loop(X, Y, 3, 4, 1) * 0.62 + loop(X, Y, 8, 10, 2) * 0.28 + loop(X, Y, 24, 30, 3) * 0.1),
  },
  moon: {
    rgb: [92, 118, 190],
    steps: 6,
    at: (X, Y) =>
      ss(0.42, 0.72, loop(X, Y, 3, 4, 7) * 0.6 + loop(X, Y, 9, 11, 8) * 0.28 + loop(X, Y, 30, 34, 9) * 0.12),
  },
  mist: {
    rgb: [206, 216, 234],
    steps: 6,
    at: (X, Y) =>
      ss(0.44, 0.82, loop(X, Y, 2, 7, 4) * 0.6 + loop(X, Y, 5, 16, 5) * 0.28 + loop(X, Y, 14, 40, 6) * 0.12),
  },
};
function cloth(kind: Cloth): HTMLCanvasElement {
  let c = cloths.get(kind);
  if (c) return c;
  const { rgb, steps, at } = LOOKS[kind],
    x = ctxOf((c = mk(S, S))),
    img = x.createImageData(S, S);
  for (let Y = 0; Y < S; Y++)
    for (let X = 0; X < S; X++) {
      const b = BAYER[(X & 3) + (Y & 3) * 4]! / 16,
        i = (Y * S + X) * 4;
      img.data.set([...rgb, (cl(floor(at(X, Y) * steps + b) / steps) * 255) | 0], i);
    }
  x.putImageData(img, 0, 0);
  cloths.set(kind, c);
  return c;
}
/** tece os panos adiantado, um por vez */
export function* weave(): Generator<void> {
  for (const k of Object.keys(LOOKS) as Cloth[]) {
    cloth(k);
    yield;
  }
}
/** estende um pano pela tela toda; (X, Y): quanto ele já andou */
function spread(
  x: Ctx,
  kind: Cloth,
  w: number,
  h: number,
  scale: number,
  X: number,
  Y: number,
  a: number,
): void {
  if (a <= 0.01) return;
  const c = cloth(kind),
    q = (n: number) => -Math.round((((n % S) + S) % S) * scale) / scale;
  x.save();
  x.globalAlpha = min(1, a);
  x.imageSmoothingEnabled = false;
  for (let j = q(Y); j < h; j += S) for (let i = q(X); i < w; i += S) x.drawImage(c, i, j);
  x.restore();
}
/** nuvens que passam entre o sol e o chão */
export const skyShade = ({ x, w, h, scale }: View, t: number, ox: number, oy: number, a: number): void =>
  spread(x, 'shade', w, h, scale, ox - t * 9, oy - t * 3.4, a * 0.27);
/** clareiras de luar; é somado à cor da noite */
export function moonPatches(
  x: Ctx,
  w: number,
  h: number,
  t: number,
  ox: number,
  oy: number,
  a: number,
): void {
  spread(x, 'moon', w, h, 1, floor(ox - t * 4), floor(oy - t * 1.6), a);
}
/** névoa em duas camadas, que correm em ritmos diferentes */
export function haze({ x, w, h, scale }: View, t: number, ox: number, oy: number, a: number): void {
  spread(x, 'mist', w, h, scale, ox * 1.06 - t * 7, oy * 1.06 + sin(t * 0.2) * 6, a);
  spread(x, 'mist', w, h, scale, ox * 1.2 - t * 13 + 170, oy * 1.2 + 90, a * 0.6);
}
/** raios de luz que atravessam o ar, de lado */
export function shafts({ x, w, h }: View, t: number, ox: number, a: number, rgb = '255,226,164'): void {
  if (a <= 0.01) return;
  const all = w + 320;
  x.save();
  x.globalCompositeOperation = 'screen';
  for (let i = 0; i < 4; i++) {
    const X = (((((i * all) / 4 + hash(i, 3) * 60 - ox * 1.1) % all) + all) % all) - 110,
      wide = 22 + hash(i, 4) * 34,
      k = a * (0.55 + 0.45 * sin(t * 0.35 + i * 2.1)),
      q = x.createLinearGradient(0, 0, 0, h * 0.94);
    q.addColorStop(0, `rgba(${rgb},${k.toFixed(3)})`);
    q.addColorStop(0.5, `rgba(${rgb},${(k * 0.5).toFixed(3)})`);
    q.addColorStop(1, `rgba(${rgb},0)`);
    x.fillStyle = q;
    for (const [d, g] of [
      [0, wide],
      [wide * 0.28, wide * 0.4],
    ] as const) {
      x.beginPath();
      x.moveTo(X + d, 0);
      x.lineTo(X + d + g, 0);
      x.lineTo(X + d + g * 1.5 + h * 0.5, h);
      x.lineTo(X + d + h * 0.5, h);
      x.fill();
    }
  }
  x.restore();
}

/* ---------- fumaça e bancos de névoa ---------- */
const vapors = new Map<string, HTMLCanvasElement>();
/** um rolo de fumaça ou vapor de raio r; k escolhe o desenho */
export function vapor(x: Ctx, X: number, Y: number, r: number, a: number, k = 0, rgb = '214,212,220'): void {
  const n = Math.max(1, floor(r));
  if (a < 0.02) return;
  const key = `${rgb}/${n}/${k % 3}`;
  let c = vapors.get(key);
  if (!c) {
    c = sheet(n * 2 + 2, n * 2 + 2);
    const q = ctxOf(c),
      [R0, G0, B0] = rgb.split(',').map(Number) as [number, number, number];
    for (let j = 0; j < n * 2 + 2; j++)
      for (let i = 0; i < n * 2 + 2; i++) {
        const u = (i - n - 0.5) / n,
          v = (j - n - 0.5) / n,
          lump = 0.78 + 0.16 * sin(Math.atan2(v, u) * 5 + k * 2.1) + (cloud(i, j, 4, k + 3) - 0.5) * 0.3,
          d = Math.hypot(u, v) / lump;
        if (d > 1) continue;
        const b = BAYER[(i & 3) + (j & 3) * 4]! / 16,
          full = floor(cl((1 - d) * 1.9) * 3 + b) / 3,
          /* em cima pega luz, embaixo fica na sombra */
          lit = 1 - cl(v * 0.5 + u * 0.22 + 0.2) * 0.42;
        if (!full) continue;
        q.fillStyle = `rgba(${(R0 * lit) | 0},${(G0 * lit) | 0},${(B0 * (lit + 0.05)) | 0},${full.toFixed(2)})`;
        q.fillRect(i, j, 1, 1);
      }
    vapors.set(key, c);
  }
  const old = x.globalAlpha;
  x.globalAlpha = old * min(1, a);
  x.drawImage(c, floor(X) - n - 1, floor(Y) - n - 1);
  x.globalAlpha = old;
}
/** coluna que sobe, engorda e é levada pelo vento */
export function plume(
  x: Ctx,
  X: number,
  Y: number,
  t: number,
  o: { n?: number; high?: number; wind?: number; r?: number; a?: number; rate?: number; rgb?: string } = {},
): void {
  const { n = 12, high = 96, wind = 38, r = 11, a = 0.5, rate = 0.09, rgb } = o;
  for (let i = 0; i < n; i++) {
    const u = (t * rate + i / n) % 1;
    vapor(
      x,
      X + wind * u * u + sin(u * 7 + t * 0.4 + i) * (1 + u * r * 0.6),
      Y - u * high,
      2 + u * r,
      a * sin(min(1, u * 1.1 + 0.06) * Math.PI),
      i,
      rgb,
    );
  }
}
let banked: HTMLCanvasElement | undefined;
/** banco de névoa comprido, de beiradas esfiapadas, centrado em (X, Y) */
export function bank(x: Ctx, X: number, Y: number, w: number, h: number, a: number): void {
  if (!banked) {
    banked = sheet(192, 32);
    const q = ctxOf(banked);
    for (let j = 0; j < 32; j++)
      for (let i = 0; i < 192; i++) {
        const u = (i / 192) * 2 - 1,
          v = (j / 32) * 2 - 1,
          b = BAYER[(i & 3) + (j & 3) * 4]! / 16,
          f = cl((1 - u * u) * (1 - v * v) * 1.5 - cloud(i * 0.5, j * 1.6, 11, 5) * 0.75),
          k = floor(f * 5 + b) / 5;
        if (k) R(q, `rgba(214,222,238,${k.toFixed(2)})`, i, j, 1, 1);
      }
  }
  if (a < 0.02) return;
  const old = x.globalAlpha;
  x.globalAlpha = old * min(1, a);
  x.drawImage(banked, floor(X - w / 2), floor(Y - h / 2), floor(w), floor(h));
  x.globalAlpha = old;
}
