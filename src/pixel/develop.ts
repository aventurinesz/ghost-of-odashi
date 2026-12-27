import { out } from '../art/frame';
import { cos, ctxOf, floor, hash, sheet, sin, type Ctx } from '../art/util';
import { profile } from '../state/settings';
import { R } from './draw';

/*
 * O FILME DE ABERTURA NAS CORES DO JOGO: a pintura é feita em uma tela pequena, e aqui cada ponto troca a sua cor
 * pela mais parecida da paleta do jogo, com o xadrez dos desenhos em pixel.
 */
const PALETTE = [
  // sombras e noite
  '#050103',
  '#0e060e',
  '#160a14',
  '#1e0c18',
  '#23131f',
  '#241c34',
  '#342a44',
  '#483852',
  // males
  '#341422',
  '#4c1c2a',
  '#6c2834',
  '#7c1a28',
  '#a01c2c',
  '#c02434',
  '#e04c44',
  '#ff8a60',
  // sakuras
  '#3b1a30',
  '#5b2a42',
  '#824058',
  '#aa6173',
  '#c98a93',
  '#e3bcb8',
  '#f4a8bc',
  '#fce4e0',
  // campo e céu
  '#54506c',
  '#74688a',
  '#98849c',
  '#c0a4b0',
  '#4a3a58',
  '#66506c',
  '#86687e',
  '#a88494',
  // ela
  '#101a3c',
  '#1a2450',
  '#1f4f8f',
  '#2a3a74',
  '#3a86c8',
  '#4a66a8',
  '#6dbbe8',
  '#a5dfea',
  '#c9f0ff',
  '#2a6b95',
  // pele, ouro e seda
  '#f8e2d4',
  '#d9ab9f',
  '#b8606a',
  '#e8bd62',
  '#94702e',
  '#5e3d16',
  '#fff6cf',
  '#b9bfd6',
  '#f4f2f6',
].map((c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) as [number, number, number]);

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const copy = sheet(1, 1);
const BITS = 5;
const SIDE = 1 << BITS;
const tables: (Uint32Array | undefined)[] = [];
/** para cada cor possível, a mais parecida da paleta; moon: o dia pintado vira uma noite de luar */
function nearest(moon: boolean): Uint32Array {
  const known = tables[+moon];
  if (known) return known;
  const table = (tables[+moon] = new Uint32Array(SIDE ** 3));
  for (let i = 0; i < table.length; i++) {
    const c = [i >> (BITS * 2), (i >> BITS) & (SIDE - 1), i & (SIDE - 1)].map((v) => (v + 0.5) / SIDE),
      light = c[0]! * 0.35 + c[1]! * 0.45 + c[2]! * 0.2,
      /* ao luar, os meios-tons afundam e só o que é claro de verdade continua aceso */
      k = moon ? 0.2 + 0.74 * light ** 2.8 : 0.98,
      /* e as cores ficam mais vivas, para as sakuras não virarem cinza */
      vivid = moon ? 1.55 : 1.1,
      [r0, g0, b0] = c.map((v) => light + (v - light) * vivid) as [number, number, number],
      r = r0 * k * (moon ? 0.98 : 1) * 255,
      g = g0 * k * (moon ? 0.84 : 0.9) * 255,
      b = b0 * k * (moon ? 1.12 : 1) * 255;
    let best = 0,
      gap = Infinity;
    PALETTE.forEach(([R1, G1, B1], n) => {
      const mean = (r + R1) / 2,
        d = (2 + mean / 256) * (r - R1) ** 2 + 4 * (g - G1) ** 2 + (2 + (255 - mean) / 256) * (b - B1) ** 2;
      if (d < gap) {
        gap = d;
        best = n;
      }
    });
    const [R1, G1, B1] = PALETTE[best]!;
    table[i] = (255 << 24) | (B1 << 16) | (G1 << 8) | R1;
  }
  return table;
}

/** as pétalas que o filme pediu, em pontos, e nada de pétalas nem poeira lisas por cima */
function petals(x: Ctx, w: number, h: number): void {
  const { count, time: t, red, wind, alpha } = out.petals;
  x.globalAlpha = alpha;
  for (let i = 0; i < count * 0.7 * profile().petals; i++) {
    const near = i % 11 === 0,
      d = 0.4 + hash(i, 7) * 0.6,
      X = (hash(i, 1) * w + t * w * 0.05 * wind * (1 + d) * (near ? 2 : 1) + sin(t * 0.9 + i) * 7) % w,
      Y = (hash(i, 2) * h + t * h * 0.055 * (1 + d) * (near ? 1.6 : 1) + cos(t * 1.3 + i) * 4 + h) % h,
      f = floor(t * 5 + i) % 3,
      bad = hash(i, 9) < red;
    R(x, bad ? '#a01c2c' : '#ffb0c4', X, Y, near ? 4 : f ? 2 : 1, near ? 3 : f === 1 ? 2 : 1);
    R(x, bad ? '#ff6a50' : '#ffffff', X, Y, near ? 2 : 1, 1);
  }
  x.globalAlpha = 1;
  out.petals.count = 0;
  out.bloom *= 0.45;
  out.fade.alpha = floor(out.fade.alpha * 12) / 12;
}

export function develop(x: Ctx, w: number, h: number, moon = false): void {
  x.setTransform(1, 0, 0, 1, 0, 0);
  petals(x, w, h);
  /* a pintura fica na placa de vídeo, que é rápida; só esta cópia pequena volta para a memória comum */
  if (copy.width !== w || copy.height !== h) {
    copy.width = w;
    copy.height = h;
  }
  const y = ctxOf(copy);
  y.drawImage(x.canvas, 0, 0);
  const shot = y.getImageData(0, 0, w, h),
    p = shot.data,
    all = new Uint32Array(p.buffer),
    map = nearest(moon),
    top = SIDE - 1,
    cut = 8 - BITS;
  for (let Y = 0, n = 0; Y < h; Y++)
    for (let X = 0; X < w; X++, n++) {
      const i = n * 4,
        d = (BAYER[(X & 3) + (Y & 3) * 4]! - 7.5) * 1.7,
        r = Math.max(0, Math.min(top, (p[i]! + d) >> cut)),
        g = Math.max(0, Math.min(top, (p[i + 1]! + d) >> cut)),
        b = Math.max(0, Math.min(top, (p[i + 2]! + d) >> cut));
      all[n] = map[(r << (BITS * 2)) | (g << BITS) | b]!;
    }
  x.putImageData(shot, 0, 0);
}
