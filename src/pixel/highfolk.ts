import type { FolkId } from '../art/smithScript';
import { TAU, hash, sin, type Ctx } from '../art/util';
import type { Tones } from './draw';
import {
  CORAL,
  FAIR,
  GOLD,
  MAN,
  SKIN,
  WOMAN,
  YOUTH,
  bead,
  chignon,
  cord,
  crosses,
  face,
  fade,
  fill,
  inside,
  line,
  lock,
  neck,
  petals,
  robe,
  smear,
  soft,
  stripes,
  stroke,
  swept,
  waves,
  type Mood,
  type Sitter,
} from './easel';

/*
 * RETRATOS DA VILA DOS FERREIROS: quem conversa lá no alto, pintado no mesmo cavalete dos outros.
 */

/* ---------- panos, peles e marcas ---------- */
/** faixa amarrada na testa, com o nó e as pontas do lado esquerdo */
export function headband(x: Ctx, c: string, light: string, dark: string): void {
  for (const d of ['M40 44 C33 46 28 52 22 50', 'M40 45 C34 51 32 58 25 62']) {
    line(x, d, 6, '#1a1014');
    line(x, d, 4.8, dark);
    line(x, d, 2.6, c);
  }
  const d = 'M39.6 46 C46 38.6 80 37 89 45';
  line(x, d, 7.8, '#1a1014');
  line(x, d, 6.6, dark);
  line(x, d, 5, c);
  smear(x, 'M46 41.6 C54 38.8 64 38.4 74 39.2', 2, light, 0.6);
  for (const k of [50, 61, 73]) line(x, `M${k} 38 q1.4 2.6 .4 5`, 0.6, dark, 0.7);
  bead(x, 39.4, 45.6, 2.7, [dark, dark, c, light]);
}
/** pano que cobre o alto da cabeça */
function scarf(x: Ctx, T: Tones, dots?: string): void {
  const d =
    'M38.6 53 C34 30 44 10.6 65 10.6 C86 10.6 95.6 30 90.4 53 C87 42 78 36.4 65 36 C52 36.4 43 42 38.6 53Z';
  fill(x, d, fade(x, 38, 18, 92, 46, [0, T[3]!], [0.45, T[2]!], [1, T[1]!]));
  inside(x, d, () => {
    if (dots)
      for (let i = 0; i < 46; i++) {
        x.fillStyle = dots;
        x.beginPath();
        x.arc(36 + (i % 10) * 6 + (i % 20 > 9 ? 3 : 0), 12 + Math.floor(i / 10) * 7, 1, 0, TAU);
        x.fill();
      }
    for (const f of [
      'M46 44 C44 32 50 20 62 13',
      'M55 38 C54 28 58 20 65 13',
      'M76 38 C78 28 74 20 67 13',
      'M86 45 C88 32 82 20 70 13',
    ])
      smear(x, f, 2.6, T[0]!, 0.55);
    for (const f of ['M50 41 C49 30 54 21 63 14', 'M66 36 C67 28 67 20 66 13']) smear(x, f, 1.6, T[3]!, 0.6);
    soft(x, 88, 40, 14, 26, T[0]!, 0.7);
  });
  line(x, d, 0.9, '#1a1014');
  line(x, 'M39.6 50 C44 40.4 53 37.4 65 37 C77 37.4 86 40.4 89.6 50', 1.4, T[1]!);
}
/** raiz escura do cabelo, para a pele não aparecer entre as mechas */
export const roots = (x: Ctx, c: string) =>
  fill(x, 'M41.6 56 C36 30 47 15.6 66 15.6 C86 15.6 96 30 90 56 C86 42 78 31 66 29 C54 31 46 42 41.6 56Z', c);
/** fuligem ou terra no rosto */
export function smudge(x: Ctx, X: number, Y: number, r: number, q: number): void {
  for (let i = 0; i < 9; i++) {
    const a = X + (hash(i, X) - 0.5) * r * 2,
      b = Y + (hash(i, Y) - 0.5) * r;
    stroke(
      x,
      [
        a,
        b,
        a + Math.cos(q) * r,
        b + sin(q) * r,
        a + Math.cos(q) * r * 1.6,
        b + sin(q) * r * 1.4,
        a + Math.cos(q) * r * 2,
        b + sin(q) * r * 1.7,
      ],
      1.5,
      '#2a1a1c',
      0.26,
      true,
    );
  }
}
/** barba por fazer */
export function stubble(x: Ctx, c: string, n: number): void {
  inside(x, MAN, () => {
    for (let i = 0; i < n; i++) {
      const X = 43 + hash(i, 6) * 43,
        Y = 73 + hash(i, 7) * 19,
        d = Math.hypot((X - 66.5) / 7.8, (Y - 81.5) / 3.8);
      if (d < 1 || (Y < 79 && Math.abs(X - 66.5) < 15 && (Y < 76.4 || Math.abs(X - 66.5) > 7))) continue;
      x.fillStyle = c;
      x.globalAlpha = 0.5;
      x.fillRect(X, Y, 0.6, 0.9);
    }
    x.globalAlpha = 1;
  });
}
/** gola de pele, tufo por tufo */
function pelt(x: Ctx, T: Tones, seed: number): void {
  for (let row = 0; row < 3; row++)
    for (let i = 0; i < 30; i++) {
      const u = i / 29,
        side = u < 0.5 ? -1 : 1,
        k = Math.abs(u - 0.5) * 2,
        X = 65 + side * (12 + k * 48),
        Y = 113 - Math.min(1, k * 1.9) * 16 + k * k * 12 + row * 4 - 5,
        s = side * (2 + hash(i, seed) * 3);
      stroke(
        x,
        [X, Y - 5, X + s * 0.4, Y - 1, X + s, Y + 4, X + s * 1.6, Y + 9 + hash(i, seed + row) * 4],
        5.4 - row * 0.6,
        T[(i + row) % 3]!,
        0.95,
      );
      stroke(
        x,
        [X - 1, Y - 4, X - 0.6 + s * 0.3, Y, X + s * 0.8, Y + 3, X + s * 1.2, Y + 7],
        1.2,
        T[3]!,
        0.65,
      );
    }
}
/** alça do avental de couro, por cima da roupa */
function apron(x: Ctx): void {
  const d = 'M38 128 L43 114 C54 119 78 119 90 113 L96 128Z';
  for (const s of ['M44 116 C40 108 39 102 41 96', 'M89 115 C93 108 93 102 90 96'])
    cord(x, s, 5, '#8a5a36', '#4a2c1a');
  fill(x, d, fade(x, 38, 112, 96, 128, [0, '#a8744a'], [0.5, '#7a4e30'], [1, '#4a2c1c']));
  line(x, d, 1, '#1a1014');
  for (let i = 0; i < 12; i++)
    line(x, `M${45 + i * 3.7} ${117.4 + sin((i / 11) * 3.1) * 2.4}h1.7`, 0.7, '#e0b080', 0.8);
  smudge(x, 58, 123, 5, 0.4);
  bead(x, 44, 116.4, 1.6, GOLD);
  bead(x, 89, 115.6, 1.6, GOLD);
}

/* ---------- pessoas ---------- */
function* smith(x: Ctx, m: Mood): Generator<void> {
  const T: Tones = ['#1d0d0a', '#4a2214', '#7c3f22', '#c27a42'];
  /* cabelo que nunca viu um pente */
  lock(x, [58, 22, 44, 6, 58, -6, 78, 0], [74, 20, 76, 10, 78, 2, 86, 2], 38, T, 201, 0.45);
  yield;
  lock(x, [43, 38, 32, 40, 28, 56, 30, 70], [52, 34, 48, 50, 44, 62, 36, 76], 26, T, 202, 0.4);
  yield;
  lock(x, [82, 34, 98, 40, 102, 54, 98, 72], [88, 32, 92, 50, 92, 62, 90, 76], 26, T, 203, 0.4);
  yield;
  neck(x, SKIN, 1);
  yield;
  robe(x, {
    wide: 3,
    cloth: ['#2e120a', '#6a2e18', '#a0522c', '#d4885a'],
    bands: [
      ['#e8dcc2', '#9a8a72'],
      ['#4a3a34', '#241a18'],
    ],
    print: crosses('#e8b888', 0.4),
  });
  yield;
  apron(x);
  yield;
  face(
    x,
    {
      shape: MAN,
      skin: ['#83432f', '#c07e5a', '#e2ab80', '#f2c99e', '#fde2be'],
      iris: ['#1c140c', '#5a4a20', '#a08a44'],
      brow: '#4a2214',
      browW: 3,
      arch: 2.8,
      eyeH: 7,
      eyeW: 12.6,
      lip: '#b9624e',
      lipDark: '#5a241e',
      mouth: 14,
      smile: 2,
      blush: 0.34,
      age: 0.28,
      nose: 1.2,
    },
    m,
  );
  yield;
  stubble(x, '#4a2418', 300);
  /* a sobrancelha que ele queimou: só sobraram uns fios */
  soft(x, 80, 51.6, 5, 2.6, '#e2ab80', 1);
  soft(x, 80, 51.6, 5, 2.6, '#e2ab80', 1);
  for (let i = 0; i < 4; i++)
    stroke(x, [77 + i * 2, 53, 77.6 + i * 2, 52, 78 + i * 2, 51, 79 + i * 2, 50.4], 0.6, '#4a2214', 0.8);
  smudge(x, 80, 71, 4.4, 0.5);
  smudge(x, 48, 77, 3, -0.4);
  /* curativo no rosto */
  const patch = 'M46.6 67.4 L55 65 L56 69 L47.6 71.4Z';
  fill(x, patch, '#efe4ca');
  line(x, patch, 0.7, '#5a3a2c');
  line(x, 'M49.4 66.6 l1 4 M52.2 65.8 l1 4', 0.5, '#b8a486');
  yield;
  /* topete e mechas para todo lado, com pontas chamuscadas */
  roots(x, T[0]!);
  lock(x, [42, 48, 34, 26, 48, 10, 66, 16], [48, 44, 46, 30, 54, 22, 66, 22], 50, T, 204, 0.45);
  yield;
  lock(x, [88, 48, 98, 26, 86, 10, 66, 16], [84, 44, 86, 30, 78, 22, 66, 22], 48, T, 205, 0.45, 0.86);
  yield;
  /* [raiz de um lado, raiz do outro, ponta] */
  for (const [i, [a, b, c, d, X, Y]] of (
    [
      [44, 32, 54, 20, 33, 18],
      [50, 24, 62, 15, 44, 5],
      [60, 18, 74, 16, 62, 0],
      [70, 16, 82, 22, 84, 4],
      [78, 20, 88, 32, 100, 17],
    ] as const
  ).entries()) {
    const u = (a + c) / 2,
      v = (b + d) / 2;
    lock(
      x,
      [a, b, (a + X) / 2 - 2, (b + Y) / 2, X, Y + 5, X, Y],
      [c, d, (c + X) / 2 + 2, (d + Y) / 2, (u + X) / 2, (v + Y) / 2 - 1, X, Y],
      26,
      T,
      290 + i,
      0.4,
    );
    yield;
  }
  headband(x, '#e9dfc8', '#fffaf0', '#9c8c74');
  smudge(x, 70, 40.6, 2.6, 0.2);
  lock(x, [62, 24, 54, 28, 50, 36, 51, 48], [69, 24, 63, 34, 58, 42, 52, 49], 16, T, 206, 0.5);
}

function* master(x: Ctx, m: Mood): Generator<void> {
  const T: Tones = ['#38363a', '#6e6a6c', '#a5a09c', '#ece8de'],
    skin: Tones = ['#5e2f22', '#965f44', '#c18c66', '#d9a981', '#efcba2'];
  lock(x, [58, 20, 50, 4, 66, 0, 70, 20], [74, 20, 84, 4, 68, 0, 64, 20], 36, T, 211, 0.4);
  yield;
  lock(x, [43, 38, 36, 52, 38, 66, 41, 78], [51, 36, 47, 54, 46, 66, 47, 80], 22, T, 212, 0.35);
  yield;
  lock(x, [84, 36, 90, 54, 90, 66, 87, 78], [89, 38, 96, 52, 93, 68, 90, 80], 22, T, 213, 0.35);
  yield;
  neck(x, skin, 4);
  yield;
  robe(x, {
    wide: 6,
    cloth: ['#0f1220', '#232a42', '#3c4664', '#6d7a9c'],
    bands: [
      ['#d8cdb4', '#8c8068'],
      ['#8a2f28', '#451412'],
    ],
    print: waves('#8f9cc0', 0.4),
  });
  yield;
  apron(x);
  yield;
  face(
    x,
    {
      shape: MAN,
      skin,
      iris: ['#141416', '#3e4650', '#8792a0'],
      brow: '#dcd8d0',
      browW: 4,
      arch: 0.4,
      eyeH: 5,
      eyeW: 12,
      lip: '#9c5844',
      lipDark: '#4c2018',
      mouth: 10,
      smile: -0.2,
      blush: 0.16,
      age: 0.9,
      nose: 1.45,
    },
    m,
  );
  yield;
  /* cicatriz de queimadura */
  stroke(x, [78, 68, 82, 70, 83, 74, 81, 79], 2.4, '#e4b090', 0.7, true);
  stroke(x, [79, 68, 83, 70, 84, 74, 82, 79], 0.7, skin[0]!, 0.7, true);
  lock(x, [42, 52, 36, 30, 48, 14, 66, 16], [47, 46, 48, 32, 56, 24, 66, 21], 52, T, 214, 0.5);
  yield;
  lock(x, [88, 52, 95, 30, 84, 14, 67, 16], [84, 46, 84, 32, 77, 24, 67, 21], 50, T, 215, 0.5, 0.86);
  yield;
  /* barba curta e cheia, com bigode */
  const drop = m.open ? 2 : 0,
    B: Tones = ['#5e5a5c', '#918c8a', '#c2bdb4', '#f6f2e8'];
  lock(x, [43, 66, 43, 82, 50, 94, 61, 103], [57, 84.6 + drop, 59, 90, 62, 96, 66, 105], 74, B, 216, 0.26);
  yield;
  lock(
    x,
    [76.6, 84.6 + drop, 75, 90, 72, 97, 68, 105],
    [87, 66, 87, 82, 81, 94, 72, 103],
    66,
    B,
    217,
    0.26,
    0.86,
  );
  yield;
  lock(
    x,
    [58, 85 + drop, 59, 94, 61, 101, 65, 110],
    [76, 85 + drop, 76, 94, 73, 101, 68, 110],
    60,
    B,
    218,
    0.3,
  );
  yield;
  lock(x, [66.6, 76.4, 57, 75.6, 53, 81, 49, 88], [66.6, 79.8, 61, 80.4, 57, 85, 51, 89], 30, B, 219, 0.4);
  yield;
  lock(
    x,
    [67.4, 76.4, 77, 75.6, 81, 81, 85, 87],
    [67.4, 79.8, 73, 80.4, 77, 85, 83, 89],
    30,
    B,
    220,
    0.4,
    0.9,
  );
  yield;
  headband(x, '#b8392c', '#ee7c5c', '#641614');
}

function* hunter(x: Ctx, m: Mood): Generator<void> {
  const T: Tones = ['#0a0d18', '#1b2438', '#364763', '#7d97b6'],
    skin: Tones = ['#7a3e30', '#b87652', '#dda577', '#edc398', '#fbdcb6'];
  /* rabo de cavalo baixo, jogado por cima do ombro */
  lock(x, [82, 60, 104, 66, 108, 92, 98, 126], [88, 50, 116, 62, 122, 96, 110, 128], 40, T, 221, 0.4);
  yield;
  lock(x, [44, 34, 34, 52, 38, 70, 40, 88], [52, 32, 48, 52, 47, 70, 45, 86], 24, T, 222, 0.35);
  yield;
  neck(x, skin);
  yield;
  robe(x, {
    cloth: ['#0c1c16', '#20402f', '#3a644a', '#74a07c'],
    bands: [
      ['#cfc4a4', '#807458'],
      ['#6a3e22', '#341c10'],
    ],
    print: stripes('#7ea888', 0.35),
  });
  yield;
  pelt(x, ['#4a3426', '#7a5a40', '#a8845e', '#ecd6ac'], 223);
  yield;
  /* correia da aljava */
  cord(x, 'M42 98 C54 108 72 118 88 128', 4.4, '#9a6a3e', '#4a2c18');
  bead(x, 66, 114, 2.6, ['#4a5260', '#8a94a4', '#c4ccd8', '#ffffff']);
  face(
    x,
    {
      shape: WOMAN,
      skin,
      iris: ['#0e1a14', '#2e6048', '#7cc09a'],
      brow: '#141a28',
      browW: 2.4,
      arch: 1,
      eyeH: 6,
      eyeW: 13,
      lip: '#b05c4c',
      lipDark: '#5a2420',
      mouth: 10.4,
      smile: 0.3,
      blush: 0.14,
      lashes: true,
      nose: 1,
    },
    m,
  );
  yield;
  /* cicatriz de garra, da sobrancelha até o rosto, e pintura de caça */
  for (const [c, w, a] of [
    [skin[0]!, 1.7, 0.85],
    ['#fbdcc4', 0.7, 0.9],
  ] as const)
    stroke(x, [81, 47, 82.6, 55, 82, 66, 78, 74], w, c, a, true);
  for (const y of [69, 72.4])
    stroke(x, [45.6, y, 48, y + 0.8, 52, y + 0.6, 55, y - 0.4], 1.7, '#8e2a22', 0.85, true);
  roots(x, T[0]!);
  lock(x, [66, 18, 46, 12, 34, 28, 38, 58], [66, 23, 52, 24, 46, 36, 43, 54], 56, T, 224, 0.44);
  yield;
  lock(x, [66, 18, 88, 12, 98, 30, 88, 60], [66, 23, 80, 24, 87, 36, 86, 54], 56, T, 225, 0.44, 0.86);
  yield;
  lock(x, [72, 20, 58, 24, 47, 34, 44, 54], [78, 22, 72, 36, 58, 46, 46, 55], 44, T, 226, 0.5);
  yield;
  lock(x, [76, 21, 84, 28, 89, 38, 87, 56], [81, 20, 90, 28, 95, 42, 89, 60], 22, T, 227, 0.45);
  yield;
  /* duas penas presas no cabelo */
  for (const [a, c, d] of [
    [0, '#c8b48c', '#6a4a30'],
    [7, '#8a5a3a', '#3a2016'],
  ] as const) {
    stroke(x, [88, 40 + a, 98, 32 + a, 108, 26 + a, 116, 14 + a], 7, '#1a1014', 1, true);
    stroke(x, [88, 40 + a, 98, 32 + a, 108, 26 + a, 116, 14 + a], 5.4, c, 1, true);
    line(x, `M88 ${40 + a} C98 ${32 + a} 108 ${26 + a} 116 ${14 + a}`, 0.8, d);
    for (let i = 0; i < 6; i++) line(x, `M${94 + i * 3.2} ${35.6 + a - i * 2.8}l2.6 1.4`, 0.6, d, 0.8);
  }
  bead(x, 89, 42, 2.4, CORAL);
  bead(x, 90, 47, 2, GOLD);
}

function* healer(x: Ctx, m: Mood): Generator<void> {
  const T: Tones = ['#1c1410', '#40302a', '#6e5648', '#b0927c'];
  lock(x, [44, 40, 36, 56, 38, 76, 34, 100], [51, 38, 48, 56, 48, 76, 42, 102], 28, T, 231, 0.35);
  yield;
  lock(x, [84, 40, 88, 58, 88, 76, 90, 100], [90, 40, 97, 56, 96, 76, 99, 98], 26, T, 232, 0.35);
  yield;
  neck(x, FAIR);
  yield;
  robe(x, {
    cloth: ['#0e2a30', '#235058', '#417c82', '#8cc0bc'],
    bands: [
      ['#fbf6ea', '#b0a894'],
      ['#c9b27c', '#7c6838'],
      ['#285a60', '#123034'],
    ],
    print: (q) => {
      /* raminhos de folhas */
      for (let i = 0; i < 18; i++) {
        const X = 8 + ((i * 43) % 116),
          Y = 100 + ((i * 19) % 26);
        line(q, `M${X} ${Y + 5}Q${X + 1} ${Y} ${X + 4} ${Y - 4}`, 0.7, '#c8ecd8', 0.8);
        for (let k = 0; k < 3; k++)
          for (const s of [-1, 1])
            stroke(
              q,
              [
                X + k,
                Y + 3 - k * 3,
                X + k + s,
                Y + 1 - k * 3,
                X + k + s * 3,
                Y - k * 3,
                X + k + s * 4,
                Y - 1 - k * 3,
              ],
              1.7,
              '#a8dcc4',
              0.8,
              true,
            );
      }
    },
  });
  yield;
  face(
    x,
    {
      shape: WOMAN,
      skin: FAIR,
      iris: ['#10242a', '#33707c', '#8cd0d0'],
      brow: '#3a2a24',
      browW: 1.7,
      arch: 2.2,
      eyeH: 6.6,
      eyeW: 12.6,
      lip: '#c8685e',
      lipDark: '#702e2c',
      mouth: 9.8,
      smile: 0.9,
      blush: 0.28,
      lashes: true,
      age: 0.12,
      nose: 0.8,
    },
    m,
  );
  yield;
  lock(x, [66, 28, 52, 30, 44, 40, 42, 60], [67, 34, 58, 38, 50, 46, 44, 58], 34, T, 233, 0.48);
  yield;
  lock(x, [66, 28, 80, 30, 88, 40, 89, 60], [67, 34, 75, 38, 83, 46, 87, 58], 34, T, 234, 0.48, 0.86);
  yield;
  scarf(x, ['#8a8272', '#c4bba6', '#ebe4d2', '#fffdf4']);
  yield;
  /* ervas presas no pano e um colar de sementes */
  for (const [a, b, c] of [
    [90, 32, '#6e9c5c'],
    [94, 27, '#8fbc74'],
    [97, 35, '#4e7c48'],
  ] as const) {
    stroke(x, [86, 44, 88, 40, a, b + 4, a + 4, b - 6], 5, '#1a2414', 1, true);
    stroke(x, [86, 44, 88, 40, a, b + 4, a + 4, b - 6], 3.8, c, 1, true);
    line(x, `M86 44Q${a - 2} ${b + 6} ${a + 3} ${b - 4}`, 0.5, '#dcf0b8', 0.8);
  }
  for (const [X, Y] of [
    [90, 43],
    [94, 41],
    [92, 47],
  ] as const)
    bead(x, X, Y, 1.9, ['#3a5a8a', '#7cb0dc', '#c8ecff', '#ffffff']);
  for (let i = 0; i < 9; i++)
    bead(
      x,
      54 + i * 2.8,
      99 + sin((i / 8) * Math.PI) * 9,
      1.5,
      i % 3 ? ['#5a3418', '#94602c', '#cc9854', '#f4d49c'] : CORAL,
    );
}

function* miner(x: Ctx, m: Mood): Generator<void> {
  const T: Tones = ['#0e0e14', '#24242e', '#444450', '#7c7c88'],
    skin: Tones = ['#643420', '#9c6240', '#c98d60', '#e0ab7c', '#f4cb9c'];
  lock(x, [43, 42, 37, 54, 39, 66, 42, 76], [50, 40, 48, 54, 47, 64, 46, 74], 20, T, 241, 0.4);
  yield;
  lock(x, [83, 40, 88, 54, 88, 64, 87, 74], [89, 42, 94, 54, 92, 66, 89, 76], 20, T, 242, 0.4);
  yield;
  neck(x, skin, 3);
  yield;
  robe(x, {
    wide: 5,
    cloth: ['#1a1a22', '#3c3c4a', '#636374', '#9c9cae'],
    bands: [
      ['#c8a050', '#6e5018'],
      ['#33313a', '#17151b'],
    ],
    print: crosses('#b8b8c8', 0.35),
  });
  yield;
  /* corda no ombro */
  for (let i = 0; i < 4; i++) {
    const d = `M${20 + i * 5} 128 C${22 + i * 5} 112 ${32 + i * 4} 103 ${44 + i * 3} ${98 + i * 2}`;
    cord(x, d, 4, '#d8b478', '#7a5a2c');
    for (let k = 0; k < 9; k++) {
      const u = k / 9,
        X = 20 + i * 5 + u * u * (24 - i * 2) + u * 2,
        Y = 128 - u * (30 - i * 2);
      line(x, `M${X} ${Y}l2.6 -1`, 0.7, '#5a3e1c', 0.8);
    }
  }
  yield;
  face(
    x,
    {
      shape: MAN,
      skin,
      iris: ['#1a0f0a', '#50341c', '#94683a'],
      brow: '#1a1a22',
      browW: 3.2,
      arch: 3,
      eyeH: 7.4,
      eyeW: 12.2,
      lip: '#a65c46',
      lipDark: '#4e2018',
      mouth: 11,
      smile: 0.2,
      blush: 0.2,
      age: 0.35,
      nose: 1.4,
    },
    m,
  );
  yield;
  stubble(x, '#1c1a20', 520);
  smudge(x, 50, 70, 4.6, 0.3);
  smudge(x, 76, 74, 4, 0.9);
  smudge(x, 62, 48, 3.4, 0.1);
  yield;
  lock(x, [58, 30, 50, 36, 47, 42, 45, 52], [66, 32, 60, 40, 53, 46, 46, 52], 20, T, 243, 0.45);
  yield;
  scarf(x, ['#6e4a10', '#a8781e', '#dcaa3c', '#ffe08c'], 'rgba(255,246,210,.75)');
  /* nó do pano e lamparina presa na testa */
  for (const d of ['M89 44 C96 42 102 46 108 42', 'M89 46 C95 50 98 56 104 58']) {
    line(x, d, 6.4, '#1a1014');
    line(x, d, 5, '#a8781e');
    line(x, d, 2.6, '#ecc05c');
  }
  bead(x, 89, 45, 3, ['#6e4a10', '#a8781e', '#dcaa3c', '#ffe08c']);
  soft(x, 62, 28, 17, 14, '#ffdc80', 0.75);
  fill(x, 'M55 34 L56.6 21 H68 L69.6 34Z', '#1a1014');
  fill(x, 'M56.6 33 L57.8 22.4 H66.8 L68 33Z', fade(x, 0, 22, 0, 33, [0, '#8a6430'], [1, '#c89c50']));
  bead(x, 62.3, 28, 3.7, ['#e07820', '#ffb440', '#ffe890', '#ffffff']);
  line(x, 'M58 21 C58 15.6 66.6 15.6 66.6 21', 1, '#5e4420');
}

function* girl(x: Ctx, m: Mood): Generator<void> {
  const T: Tones = ['#24100c', '#54291a', '#8c4e2e', '#d8965c'];
  /* dois coques com fitas */
  for (const [X, s] of [
    [41, 0],
    [91, 3],
  ] as const) {
    lock(
      x,
      [X - 12, 24, X - 14, 8, X + 6, 4, X + 9, 18],
      [X - 5, 32, X, 28, X + 8, 26, X + 9, 20],
      34,
      T,
      251 + s,
      0.4,
    );
    yield;
  }
  lock(x, [43, 36, 33, 54, 38, 74, 37, 92], [51, 34, 48, 54, 47, 74, 44, 90], 24, T, 257, 0.35);
  yield;
  lock(x, [83, 36, 89, 54, 88, 74, 87, 90], [90, 36, 98, 54, 94, 76, 93, 92], 24, T, 258, 0.35);
  yield;
  neck(x, FAIR, -2);
  yield;
  robe(x, {
    wide: -5,
    cloth: ['#441028', '#8c2c50', '#c85478', '#f0a0ac'],
    bands: [
      ['#fdf4e2', '#b8a894'],
      ['#7ca044', '#425a1e'],
    ],
    print: petals('#fbd4dc', '#ffe68c'),
  });
  yield;
  face(
    x,
    {
      shape: YOUTH,
      skin: FAIR,
      iris: ['#2c1408', '#7c4a1c', '#dc9c48'],
      brow: '#54291a',
      browW: 1.7,
      arch: 2.4,
      eyeH: 9.4,
      eyeW: 13.4,
      lip: '#d8746a',
      lipDark: '#7c3430',
      mouth: 8.4,
      smile: 0.9,
      blush: 0.6,
      lashes: true,
      nose: 0.6,
    },
    m,
  );
  yield;
  /* sardas */
  for (let i = 0; i < 14; i++) {
    x.fillStyle = '#a85c40';
    x.globalAlpha = 0.6;
    x.beginPath();
    x.arc((i % 2 ? 48 : 74) + hash(i, 3) * 10, 69 + hash(i, 4) * 4.6, 0.55, 0, TAU);
    x.fill();
  }
  x.globalAlpha = 1;
  lock(x, [66, 17, 46, 11, 34, 28, 39, 58], [66, 22, 52, 23, 46, 36, 43, 54], 54, T, 259, 0.44);
  yield;
  lock(x, [66, 17, 88, 11, 97, 28, 91, 58], [66, 22, 80, 23, 86, 36, 87, 54], 54, T, 260, 0.44, 0.86);
  yield;
  for (const [i, a] of [44, 51, 58, 65, 72, 79].entries()) {
    lock(
      x,
      [59 + i * 2.6, 19, a - 2, 27, a - 1, 36, a, 48 + (i % 2) * 2],
      [63 + i * 2.6, 19, a + 7, 27, a + 8, 36, a + 5, 48],
      16,
      T,
      261 + i,
      0.52,
    );
    yield;
  }
  for (const [X, s] of [
    [41, -1],
    [92, 1],
  ] as const) {
    for (const k of [-1, 1]) {
      const d = `M${X} 28 C${X + k * 5} 21 ${X + k * 12} 22 ${X + k * 11} 28 C${X + k * 11} 33 ${X + k * 4} 33 ${X} 28Z`;
      fill(x, d, fade(x, X - 10, 22, X + 10, 33, [0, '#ffc0c0'], [0.5, '#e05068'], [1, '#8a1c38']));
      line(x, d, 0.9, '#1a1014');
      cord(
        x,
        `M${X + k * 1.4} 30 C${X + k * 3 + s} 36 ${X + k * 4 + s * 2} 40 ${X + k * 3 + s * 3} 46`,
        2.4,
        '#e05068',
        '#8a1c38',
      );
    }
    bead(x, X, 28.4, 2.4, GOLD);
  }
}

function* refugee(x: Ctx, m: Mood): Generator<void> {
  const T: Tones = ['#26201e', '#544a46', '#8a7e76', '#cbc0b2'],
    skin: Tones = ['#744032', '#aa745a', '#cf9e7e', '#e2ba9a', '#f3d6ba'];
  lock(x, [44, 42, 35, 58, 40, 76, 35, 96], [51, 40, 48, 58, 48, 76, 43, 98], 26, T, 271, 0.35);
  yield;
  lock(x, [84, 42, 88, 60, 87, 76, 92, 94], [90, 42, 97, 58, 94, 76, 98, 92], 24, T, 272, 0.35);
  yield;
  neck(x, skin);
  yield;
  robe(x, {
    cloth: ['#1c1714', '#443a32', '#6e6052', '#a49480'],
    bands: [
      ['#d4c8b0', '#8a7c66'],
      ['#5a4438', '#2c1e18'],
    ],
    print: (q) => {
      stripes('#b8a68c', 0.3)(q);
      /* remendos costurados e um rasgo queimado */
      for (const [d, c] of [
        ['M20 108 L34 105 L37 118 L23 121Z', '#7a5a4c'],
        ['M92 106 L106 109 L103 122 L90 119Z', '#4c5a62'],
      ] as const) {
        fill(q, d, c);
        line(q, d, 0.8, '#1c1410');
      }
      for (let i = 0; i < 6; i++)
        line(q, `M${21 + i * 2.6} ${107 - i * 0.5}v2M${93 + i * 2.4} ${105.6 + i * 0.5}v2`, 0.6, '#e4d8bc');
      soft(q, 84, 124, 10, 7, '#0e0806', 0.9);
    },
  });
  yield;
  face(
    x,
    {
      shape: WOMAN,
      skin,
      iris: ['#1c1412', '#5a4638', '#a08468'],
      brow: '#4c403a',
      browW: 2,
      arch: 2.8,
      eyeH: 5.6,
      eyeW: 12.2,
      lip: '#a86254',
      lipDark: '#5a2c26',
      mouth: 9.6,
      smile: 0.2,
      blush: 0.14,
      age: 0.62,
      nose: 1,
    },
    m,
  );
  yield;
  /* olheiras de quem dormiu pouco */
  soft(x, 53.6, 68, 6, 2.6, skin[0]!, 0.5);
  soft(x, 77, 68, 5, 2.6, skin[0]!, 0.5);
  stroke(x, [72, 48, 75, 46, 78, 45.6, 81, 46.4], 0.9, '#8e3a30', 0.8, true);
  lock(x, [66, 28, 52, 30, 44, 42, 42, 62], [67, 34, 58, 39, 50, 48, 44, 60], 34, T, 273, 0.5);
  yield;
  lock(x, [66, 28, 80, 30, 88, 42, 89, 62], [67, 34, 75, 39, 83, 48, 87, 60], 34, T, 274, 0.5, 0.86);
  yield;
  scarf(x, ['#3a2e26', '#6a5848', '#94806a', '#c4b096']);
  /* capa de palha sobre os ombros */
  for (let i = 0; i < 54; i++) {
    const s = i % 2 ? 1 : -1,
      u = Math.floor(i / 2) / 26,
      X = 65 + s * (30 + u * 32),
      Y = 98 + u * u * 14;
    stroke(
      x,
      [X, Y, X + s * 2, Y + 8, X + s * 4, Y + 16, X + s * (4 + hash(i, 5) * 4), Y + 26],
      3,
      ['#5e4420', '#94702e', '#c8a050', '#ecd088'][(i * 7) % 4]!,
      0.95,
    );
  }
  cord(x, 'M36 100 C50 108 80 108 95 100', 2.2, '#b0543c', '#5a2018');
}

function* trader(x: Ctx, m: Mood): Generator<void> {
  const T: Tones = ['#140a1a', '#2e1c3a', '#5a3c68', '#a884b4'];
  neck(x, FAIR);
  yield;
  robe(x, {
    cloth: ['#22103c', '#4a2670', '#7848a0', '#b48cd0'],
    bands: [
      ['#fdf2dc', '#b4a48c'],
      ['#e0b048', '#806018'],
      ['#381a58', '#1c0c30'],
    ],
    print: (q) => {
      /* leques dourados */
      for (let i = 0; i < 14; i++) {
        const X = 8 + ((i * 47) % 116),
          Y = 104 + ((i * 23) % 24);
        for (let k = 0; k < 7; k++) {
          const a = Math.PI + 0.35 + (k / 6) * (Math.PI - 0.7);
          line(
            q,
            `M${X} ${Y}L${X + Math.cos(a) * 6} ${Y + sin(a) * 6}`,
            1.1,
            k % 2 ? '#f0c860' : '#d89ae0',
            0.85,
          );
        }
      }
    },
  });
  yield;
  chignon(x, T, 281, 6);
  yield;
  face(
    x,
    {
      shape: WOMAN,
      skin: ['#8c4640', '#cb8468', '#edb992', '#f8d4ae', '#ffecd0'],
      iris: ['#1c0e2c', '#5c3a8c', '#b48ce0'],
      brow: '#2a1834',
      browW: 1.8,
      arch: 3,
      eyeH: 6.6,
      eyeW: 13.4,
      lip: '#c23048',
      lipDark: '#64142a',
      mouth: 11.6,
      smile: 1.8,
      blush: 0.32,
      lashes: true,
      nose: 0.85,
    },
    m,
  );
  yield;
  /* sombra nos olhos e uma pintinha */
  soft(x, 48.4, 58.6, 4, 2.2, '#8c3a8c', 0.6);
  soft(x, 83, 58.6, 3.4, 2.2, '#8c3a8c', 0.6);
  x.fillStyle = '#4a2020';
  x.beginPath();
  x.arc(55, 77.4, 0.8, 0, TAU);
  x.fill();
  swept(x, T, 283, 6);
  yield;
  lock(x, [70, 20, 84, 24, 90, 36, 89, 56], [62, 22, 72, 36, 80, 46, 88, 54], 38, T, 287, 0.5);
  yield;
  /* grampos em forma de lâmina, com pingentes */
  for (const [a, b, c, d] of [
    [78, 14, 102, 2],
    [80, 19, 106, 12],
    [54, 13, 32, 4],
  ] as const) {
    const u = (c - a) / 24,
      v = (d - b) / 24;
    cord(x, `M${a} ${b}L${a + u * 14} ${b + v * 14}`, 2, '#f0cc74', '#8a5e24');
    const blade = `M${a + u * 13 - v * 2.4} ${b + v * 13 + u * 2.4}L${c + u * 3} ${d + v * 3}L${a + u * 13 + v * 2.4} ${b + v * 13 - u * 2.4}Z`;
    fill(x, blade, '#dfe9f2');
    line(x, blade, 0.9, '#1a1014');
    line(x, `M${a + u * 14} ${b + v * 14}L${c + u} ${d + v}`, 0.7, '#8294a8');
    line(x, `M${a + u * 12} ${b + v * 12}v9`, 0.6, '#e8bd62');
    bead(x, a + u * 12, b + v * 12 + 10, 1.7, CORAL);
  }
  for (const [X, Y] of [
    [60, 13],
    [66, 11.6],
    [72, 13],
  ] as const)
    bead(x, X, Y, 2.5, GOLD);
  /* brincos de moedas */
  line(x, 'M39.6 69v5', 0.7, '#e8bd62');
  for (const y of [76, 81]) {
    bead(x, 39.6, y, 2.4, GOLD);
    x.fillStyle = '#5e3d16';
    x.fillRect(39, y - 0.6, 1.3, 1.3);
  }
}

export const HIGH_SITTERS: Record<FolkId, Sitter> = {
  smith: { back: ['#3a1a14', '#c8743a'], paint: smith },
  master: { back: ['#2a1216', '#a84a30'], paint: master },
  hunter: { back: ['#14241e', '#5e8a6c'], paint: hunter },
  healer: { back: ['#16303a', '#78aeb0'], paint: healer },
  miner: { back: ['#1c1a24', '#8c7448'], paint: miner },
  girl: { back: ['#3a2438', '#c888a0'], paint: girl },
  refugee: { back: ['#201a1c', '#86664e'], paint: refugee },
  trader: { back: ['#241430', '#8c62a4'], paint: trader },
};
