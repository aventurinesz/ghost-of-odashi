import { TAU, abs, cl, cos, ctxOf, floor, hash, max, min, sheet, sin, type Ctx } from '../art/util';
import { R, cloud, glow } from './draw';
import type { VillageProp } from './village';

/*
 * FOGO E DESTRUIÇÃO: labaredas, construções queimadas, terra rachada, fumaça e fagulhas.
 */
const FIRE = ['#4e1014', '#96231a', '#d4502a', '#f29038', '#ffcf62', '#fff2b8'];
const FRAMES = 12;
/** largura e altura de cada tamanho de labareda */
const FLAMES = [
  [12, 18],
  [22, 34],
  [34, 54],
] as const;
const flames: (HTMLCanvasElement | undefined)[][] = [[], [], []];

function flame(size: 0 | 1 | 2, f: number): HTMLCanvasElement {
  const known = flames[size]![f];
  if (known) return known;
  const [w, h] = FLAMES[size],
    c = sheet(w, h),
    x = ctxOf(c),
    /* o desenho dá a volta: o último quadro emenda no primeiro */
    a = (f / FRAMES) * TAU;
  /* línguas de fogo: meio, altura, largura e ritmo de cada uma */
  const tongues = (
    [
      [0, 0.94, 0.5, 0],
      [-0.46, 0.6, 0.36, 2.1],
      [0.44, 0.7, 0.38, 4],
      [-0.2, 0.8, 0.3, 5.2],
    ] as const
  ).slice(0, size ? 4 : 2);
  for (let j = 0; j < h; j++) {
    const v = 1 - (j + 0.5) / h;
    for (let i = 0; i < w; i++) {
      const X = ((i + 0.5) / w) * 2 - 1;
      let heat = 0;
      for (const [mid, tall, wide, beat] of tongues) {
        const top = tall * (0.84 + 0.16 * sin(a + beat)),
          k = v / top;
        if (k >= 1) continue;
        /* gota: redonda embaixo, afinando para o alto, que serpenteia */
        const half = wide * (k < 0.2 ? Math.sqrt(k / 0.2) * 0.4 + 0.6 : (1 - (k - 0.2) / 0.8) ** 0.75),
          u = abs(X - mid * (1 - k * 0.35) - sin(a * 2 + beat + k * 5) * 0.2 * k) / half;
        if (u < 1) heat = max(heat, (1 - u * u) * (1.12 - k * 0.72));
      }
      /* a base se desmancha em pontas, sem linha reta */
      if (v < 0.13 && abs(X) + hash(i, size) * 0.3 > 0.35 + v * 5) continue;
      heat -= cloud(i, j + f * 2, 4, f % 3) * 0.16;
      if (heat > 0.05) R(x, FIRE[min(FIRE.length - 1, floor(heat * 6.6))]!, i, j, 1, 1);
    }
  }
  return (flames[size]![f] = c);
}

/** labareda com o pé em (X, Y); size: 0 pequena, 1 média, 2 grande */
export function blaze(x: Ctx, X: number, Y: number, size: 0 | 1 | 2, t: number): void {
  const [w, h] = FLAMES[size],
    f = floor(t * 13 + hash(X, Y) * FRAMES) % FRAMES;
  x.drawImage(flame(size, f), floor(X - w / 2), floor(Y - h));
}

/**
 * Uma construção depois do fogo: o telhado cede, abrem-se buracos e tudo vira carvão com brasas nas bordas.
 * sag: quantos pontos o alto afunda; thin: quanto do desenho some, de 0 a 1.
 */
export function ruined(prop: VillageProp, sag: number, thin = 0.36): HTMLCanvasElement {
  const [X, Y, w, h] = prop.area,
    c = sheet(w, h),
    x = ctxOf(c);
  x.translate(-X, -Y);
  prop.draw(x, 0);
  x.setTransform(1, 0, 0, 1, 0, 0);
  const from = x.getImageData(0, 0, w, h),
    to = x.createImageData(w, h),
    a = new Uint32Array(from.data.buffer),
    b = new Uint32Array(to.data.buffer),
    ground = h - 22;
  for (let i = 0; i < w; i++) {
    /* cada coluna afunda um tanto, em degraus, como vigas partidas */
    const sink = floor(
      sag * (0.25 + 0.75 * cloud(i, 3, 26, floor(X) % 7)) + hash(floor(i / 5), X) * sag * 0.2,
    );
    for (let j = h - 1; j >= 0; j--) {
      const deep = cl((ground - j) / ground),
        src = j - floor(sink * cl(deep * 1.6));
      if (src < 0) continue;
      const p = a[src * w + i]!,
        solid = p >>> 24;
      if (!solid) continue;
      if (solid < 200) {
        b[j * w + i] = p;
        continue;
      }
      const n = cloud(i + X, src + Y, 11, 5) * 0.62 + cloud(i + X, src + Y, 4, 8) * 0.38,
        hole = thin * (0.45 + deep * 0.9);
      let red = 18,
        green = 8,
        blue = 12;
      if (n < hole - 0.05) {
        /* buraco: na parte de cima se vê a noite; embaixo, o escuro de dentro */
        if (deep > 0.5 || !sag) continue;
      } else if (n < hole) [red, green, blue] = hash(i, src) > 0.45 ? [240, 110, 44] : [128, 30, 22];
      else {
        const lum = ((p & 255) * 0.4 + ((p >> 8) & 255) * 0.45 + ((p >> 16) & 255) * 0.15) * 0.42,
          soot = lum * (0.55 + cloud(i + X, src + Y, 18, 2) * 0.75);
        [red, green, blue] = [soot + 14, soot * 0.78 + 6, soot * 0.74 + 8];
      }
      b[j * w + i] = (0xff000000 | (floor(blue) << 16) | (floor(green) << 8) | floor(red)) >>> 0;
    }
  }
  x.putImageData(to, 0, 0);
  return c;
}

const burns: (HTMLCanvasElement | undefined)[] = [];
const BURN = { w: 104, h: 50 };
/** terra queimada com rachaduras acesas, no chão; o meio fica em (X, Y) */
export function scorch(x: Ctx, X: number, Y: number, kind: number, t: number): void {
  const { w, h } = BURN;
  let c = burns[kind];
  if (!c) {
    burns[kind] = c = sheet(w, h);
    const q = ctxOf(c);
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const d = Math.hypot((i / w) * 2 - 1, (j / h) * 2 - 1) + cloud(i, j * 2, 12, kind + 3) * 0.55 - 0.2;
        if (d < 0.5 || (d < 0.78 && (i + j) % 2 === 0)) R(q, 'rgba(14,6,10,.74)', i, j, 1, 1);
      }
    for (let k = 0; k < 6; k++) {
      let a = (k / 6) * TAU + hash(k, kind) * 0.8,
        px = w / 2,
        py = h / 2;
      for (let n = 0; n < 26 + hash(kind, k) * 14; n++) {
        a += (hash(n + kind * 40, k) - 0.5) * 1.1;
        px += cos(a) * 1.5;
        py += sin(a) * 0.7;
        R(q, '#5a1012', px - 1, py, 3, 2);
        R(q, n < 14 ? '#ff8a3c' : '#c03020', px, py, 1, 1);
      }
    }
  }
  x.drawImage(c, floor(X - w / 2), floor(Y - h / 2));
  glow(x, X, Y, 34, '255,80,40', 0.16 + 0.05 * sin(t * 3 + X));
}

/** coluna de fumaça que sobe de (X, Y) */
export function smoke(x: Ctx, X: number, Y: number, t: number, size = 1): void {
  for (let i = 0; i < 13; i++) {
    const u = (t * 0.11 + i / 13 + hash(X, 1)) % 1,
      r = floor((4 + u * 17) * size),
      px = floor(X + u * 46 + sin(u * 6 + i * 2 + t * 0.5) * (4 + u * 10)),
      py = floor(Y - u * 130 * size);
    x.fillStyle = `rgba(22,12,18,${(0.42 * max(0, sin(u * 3.14)) ** 0.8).toFixed(2)})`;
    x.fillRect(px - r, py - (r >> 1), r * 2, r);
    x.fillRect(px - (r >> 1), py - r, r, r * 2);
    if (u < 0.3) {
      x.fillStyle = `rgba(190,60,30,${(0.3 - u).toFixed(2)})`;
      x.fillRect(px - (r >> 1), py, r, max(2, r >> 1));
    }
  }
}

const wrap = (n: number, m: number) => ((n % m) + m) % m;
/** fagulhas que sobem pela tela e ficam para trás quando a câmera anda */
export function cinders(
  x: Ctx,
  w: number,
  h: number,
  t: number,
  count: number,
  ox: number,
  oy: number,
): void {
  for (let i = 0; i < count; i++) {
    if (sin(t * 9 + i * 3) < -0.5) continue;
    const X = wrap(hash(i, 1) * w + t * (6 + hash(i, 5) * 16) + sin(t * 1.7 + i) * 9 - ox, w),
      Y = wrap(hash(i, 2) * h - t * (16 + hash(i, 4) * 34) - oy, h),
      s = i % 5 ? 1 : 2;
    R(x, i % 3 ? '#ff8a3c' : '#ffd070', X, Y, s, s);
  }
}

/** pinta adiantado as labaredas */
export function* kindle(): Generator<void> {
  for (const s of [0, 1, 2] as const)
    for (let f = 0; f < FRAMES; f++) {
      flame(s, f);
      yield;
    }
}
