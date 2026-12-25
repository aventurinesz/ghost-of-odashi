import { sin, min, floor, TAU, type Ctx, cl, lerp, hash, sheet, ctxOf, mix } from '../art/util';
import type { Tones } from './draw';
import {
  type Mood,
  type Curve,
  fill,
  line,
  soft,
  smear,
  inside,
  fade,
  at,
  stroke,
  lock,
  YOUTH,
  WOMAN,
  MAN,
  face,
  neck,
  robe,
  waves,
  crosses,
  stripes,
  petals,
  cord,
  bead,
  GOLD,
  CORAL,
  SKIN,
  FAIR,
  type Sitter,
  chignon,
  swept,
} from './easel';
import { CITY_SITTERS } from './cityfolk';
import { HIGH_SITTERS } from './highfolk';
import { OVERLORD_SITTERS } from './overlordFace';
import type { Who } from './people';

/** quem tem retrato: as pessoas e a deusa */
export type Face = Who | 'matsumai' | 'matsumaiDark' | 'overlord' | 'overlordTorn';

/*
 * RETRATOS de quem conversa. Cada um é pintado bem grande, com fios de cabelo, dobras e estampas,
 * e depois reduzido para pontos com poucas cores, como o resto do jogo.
 */
export const PORTRAIT = { w: 144, h: 160 };
/** quantas vezes maior é a pintura antes de virar pontos */
const BIG = 4;
const ZOOM = 1.45 * BIG;
const COLORS = 84;

function* odashi(x: Ctx, m: Mood): Generator<void> {
  const T: Tones = ['#0e0f18', '#1f2433', '#3a4560', '#7488a8'];
  /* rabo de cavalo alto, preso com fita vermelha */
  lock(x, [80, 20, 98, 2, 116, 18, 108, 62], [76, 26, 84, 24, 96, 36, 99, 68], 46, T, 11, 0.34);
  yield;
  lock(x, [82, 18, 106, 4, 122, 30, 114, 54], [80, 22, 100, 18, 106, 34, 104, 58], 26, T, 12, 0.4);
  yield;
  lock(x, [40, 40, 34, 56, 38, 74, 43, 86], [52, 34, 50, 56, 50, 72, 49, 82], 20, T, 13, 0.3);
  yield;
  lock(x, [80, 40, 90, 56, 90, 72, 86, 86], [92, 40, 96, 58, 94, 74, 88, 90], 20, T, 14, 0.3);
  yield;
  neck(x, SKIN);
  yield;
  robe(x, {
    cloth: ['#101a2e', '#1f3354', '#33537c', '#5c82ac'],
    bands: [
      ['#efe6d0', '#a39681'],
      ['#26395c', '#131d33'],
    ],
    print: crosses('#a8c0d8', 0.5),
  });
  yield;
  face(
    x,
    {
      shape: YOUTH,
      skin: SKIN,
      iris: ['#1b1218', '#4e3428', '#96694a'],
      brow: '#1a1a26',
      browW: 2.4,
      arch: 1.5,
      eyeH: 7.4,
      eyeW: 12.6,
      lip: '#c4705c',
      lipDark: '#6b2f2a',
      mouth: 10,
      smile: 0.5,
      blush: 0.22,
      nose: 1,
    },
    m,
  );
  yield;
  /* alto da cabeça, puxado para trás até a fita */
  lock(x, [40, 52, 34, 24, 54, 10, 82, 19], [45, 46, 48, 30, 62, 22, 80, 25], 54, T, 15, 0.42);
  yield;
  lock(x, [45, 47, 48, 28, 66, 18, 83, 22], [87, 50, 88, 36, 84, 26, 80, 22], 54, T, 16, 0.4, 0.86);
  yield;
  /* franja em mechas soltas */
  lock(x, [58, 22, 46, 28, 42, 42, 41, 62], [66, 24, 54, 32, 49, 42, 44, 56], 18, T, 17, 0.42);
  yield;
  lock(x, [60, 22, 52, 32, 50, 42, 48, 53], [70, 24, 62, 34, 58, 42, 50, 52], 18, T, 18, 0.45);
  yield;
  lock(x, [64, 22, 60, 34, 60, 44, 59, 55], [76, 24, 71, 36, 68, 44, 60, 53], 20, T, 19, 0.45);
  yield;
  lock(x, [70, 23, 70, 34, 72, 44, 71, 53], [81, 26, 82, 36, 80, 44, 72, 52], 18, T, 20, 0.45);
  yield;
  lock(x, [76, 24, 81, 34, 83, 44, 83, 55], [85, 28, 90, 38, 89, 46, 84, 54], 16, T, 21, 0.42);
  yield;
  lock(x, [82, 27, 89, 38, 90, 52, 87, 66], [87, 31, 94, 42, 93, 54, 88, 65], 14, T, 22, 0.36);
  yield;
  for (const c of [
    [62, 21, 50, 14, 44, 18, 38, 26],
    [70, 19, 66, 12, 60, 11, 54, 14],
    [52, 26, 40, 32, 36, 42, 36, 50],
  ] as Curve[])
    stroke(x, c, 0.9, T[2]!, 0.9);
  cord(x, 'M79 17 C83 19 84 23 82 27', 4.4, '#d2493a', '#7c1e20');
  cord(x, 'M83 24 C90 28 92 33 90 39', 2, '#d2493a', '#7c1e20');
  cord(x, 'M82 25 C85 31 85 36 82 41', 1.8, '#b8382e', '#6a181c');
}

function* atsu(x: Ctx, m: Mood): Generator<void> {
  const T: Tones = ['#26120d', '#532a1a', '#8c5030', '#d4935a'];
  lock(x, [44, 26, 26, 46, 30, 84, 26, 122], [62, 22, 50, 50, 50, 90, 50, 124], 60, T, 31, 0.3);
  yield;
  lock(x, [70, 24, 92, 40, 92, 84, 88, 120], [86, 26, 104, 46, 102, 88, 106, 122], 56, T, 32, 0.3);
  yield;
  neck(x, FAIR);
  yield;
  robe(x, {
    cloth: ['#320c18', '#661c2a', '#972f38', '#c9604f'],
    bands: [
      ['#f3e9d4', '#ab9c86'],
      ['#c48a34', '#7a5019'],
      ['#6c1c2a', '#380e18'],
    ],
    print: petals('#e0987e', '#f6d68c'),
  });
  yield;
  face(
    x,
    {
      shape: WOMAN,
      skin: FAIR,
      iris: ['#2a1410', '#7a4622', '#cf8c46'],
      brow: '#4a2618',
      browW: 1.9,
      arch: 1.7,
      eyeH: 7.9,
      eyeW: 12.8,
      lip: '#cf6a62',
      lipDark: '#75302f',
      mouth: 9,
      smile: 0.7,
      blush: 0.34,
      lashes: true,
      nose: 0.8,
    },
    m,
  );
  yield;
  lock(x, [66, 19, 44, 15, 34, 32, 38, 60], [66, 23, 52, 24, 45, 38, 42, 54], 56, T, 33, 0.42);
  yield;
  lock(x, [66, 19, 88, 14, 96, 32, 91, 60], [66, 23, 80, 24, 85, 38, 87, 54], 56, T, 34, 0.42, 0.86);
  yield;
  /* franja dividida no meio */
  lock(x, [65, 21, 54, 26, 47, 38, 43, 56], [66, 23, 62, 34, 56, 44, 48, 51], 32, T, 35, 0.45);
  yield;
  lock(x, [64, 22, 60, 32, 58, 42, 56, 52], [67, 23, 66, 34, 64, 44, 58, 51], 14, T, 36, 0.48);
  yield;
  lock(x, [66, 22, 72, 32, 77, 42, 79, 52], [68, 21, 80, 26, 88, 38, 88, 56], 32, T, 37, 0.45);
  yield;
  /* mechas que emolduram o rosto */
  lock(x, [43, 36, 36, 54, 40, 76, 35, 104], [47, 40, 43, 58, 48, 78, 42, 106], 24, T, 38, 0.36);
  yield;
  lock(x, [86, 38, 90, 56, 87, 74, 89, 92], [91, 36, 97, 56, 98, 74, 97, 92], 24, T, 39, 0.36);
  yield;
  lock(x, [89, 95, 86, 104, 88, 114, 92, 122], [97, 95, 103, 104, 102, 114, 97, 124], 22, T, 40, 0.3);
  yield;
  /* fita clara que prende a mecha */
  cord(x, 'M88 91.4 C91 94 95 94 98.4 91.4', 3.6, '#f0dfb4', '#a48c5c');
  cord(x, 'M94 94 C99 98 101 103 99.6 108', 1.8, '#f0dfb4', '#a48c5c');
  cord(x, 'M92.4 94.6 C92 99 89 103 86 105', 1.7, '#e0cc9c', '#94794c');
  /* trança fina por cima da testa, como uma tiara */
  const band: Curve = [39.4, 47, 44, 24, 84, 22, 91.4, 47];
  line(x, 'M39.4 47 C44 24 84 22 91.4 47', 6.2, T[0]!);
  line(x, 'M39.4 47 C44 24 84 22 91.4 47', 4.8, T[1]!);
  for (let i = 0; i < 26; i++) {
    const [a, b] = at(band, (i + 0.5) / 26),
      [c, d] = at(band, (i + 0.6) / 26),
      l = Math.hypot(c - a, d - b),
      ux = (c - a) / l,
      uy = (d - b) / l,
      s = i % 2 ? 1 : -1,
      /* cada gomo atravessa a trança na diagonal, ora para um lado, ora para o outro */
      p = (k: number, n: number): [number, number] => [a + ux * k - uy * n * s, b + uy * k + ux * n * s];
    stroke(x, [...p(-1.8, -2.3), ...p(-0.4, -1.4), ...p(0.6, 0.2), ...p(1.8, 1)], 2.5, T[0]!, 0.9, true);
    stroke(
      x,
      [...p(-1.5, -2.1), ...p(-0.4, -1.3), ...p(0.5, 0), ...p(1.5, 0.7)],
      1.6,
      T[i > 4 && i < 14 ? 3 : 2]!,
      1,
      true,
    );
  }
}

function* mother(x: Ctx, m: Mood): Generator<void> {
  const T: Tones = ['#170e0e', '#38261f', '#66493a', '#aa8468'];
  neck(x, FAIR);
  yield;
  robe(x, {
    cloth: ['#16241f', '#2d463b', '#4d6b58', '#84a184'],
    bands: [
      ['#f3ead6', '#a89c88'],
      ['#7c465a', '#43212f'],
      ['#33493e', '#192822'],
    ],
    print: waves('#a9c0a0', 0.55),
  });
  yield;
  chignon(x, T, 51, 0);
  yield;
  face(
    x,
    {
      shape: WOMAN,
      skin: FAIR,
      iris: ['#1e1210', '#573a28', '#9c7048'],
      brow: '#33211c',
      browW: 1.7,
      arch: 1.9,
      eyeH: 6.5,
      eyeW: 12.4,
      lip: '#c25a56',
      lipDark: '#6e2a2c',
      mouth: 10.4,
      smile: 1.1,
      blush: 0.24,
      lashes: true,
      age: 0.16,
      nose: 0.85,
    },
    m,
  );
  yield;
  swept(x, T, 53, 0);
  yield;
  /* pente dourado e grampo com contas */
  fill(x, 'M56 16.6 C62 11.6 72 11.6 77.6 16.4 L76 21 C71 17.4 62.6 17.4 57.6 21Z', '#1a1014');
  fill(
    x,
    'M57.2 16.8 C62.4 12.8 71.4 12.8 76.4 16.6 L75.2 19.6 C70.6 16.4 63 16.4 58.4 19.6Z',
    fade(x, 57, 0, 77, 0, [0, '#fbe3a0'], [0.5, '#c8913a'], [1, '#7c5420']),
  );
  for (let i = 0; i < 9; i++)
    line(x, `M${59.6 + i * 1.8} ${18.2 - sin((i / 8) * 3.1) * 2}v1.6`, 0.4, '#5e3d16');
  cord(x, 'M80 14 L98 4', 1.7, '#f0cc74', '#8a5e24');
  bead(x, 97.6, 4.6, 3.2, CORAL);
  cord(x, 'M92 8.4 C93.4 14 92.6 19 93.6 24', 0.7, '#f0cc74', '#8a5e24');
  bead(x, 93.6, 25, 1.7, GOLD);
}

function* hostess(x: Ctx, m: Mood): Generator<void> {
  const T: Tones = ['#0f0c12', '#292129', '#4e3f48', '#957c80'];
  neck(x, FAIR);
  yield;
  robe(x, {
    cloth: ['#371509', '#74351f', '#aa5c34', '#dd9660'],
    bands: [
      ['#f4ead4', '#aa9b84'],
      ['#4d6a98', '#22324f'],
    ],
    print: (q) => {
      /* folhas de chá */
      for (let i = 0; i < 26; i++) {
        const X = 6 + ((i * 41) % 118),
          Y = 97 + ((i * 13) % 30),
          s = i % 2 ? 1 : -1;
        stroke(q, [X, Y, X + s, Y - 2, X + s * 3, Y - 3, X + s * 5, Y - 2.6], 2.4, '#f0c890', 0.8, true);
        stroke(q, [X, Y, X - s, Y - 1.6, X - s * 2, Y - 3, X - s * 2.2, Y - 5], 2.1, '#e0a868', 0.8, true);
      }
    },
  });
  yield;
  chignon(x, T, 61, 2);
  yield;
  face(
    x,
    {
      shape: WOMAN,
      skin: ['#8e4c40', '#cd8b70', '#eebe9a', '#f8d6b4', '#ffecd4'],
      iris: ['#1a1016', '#40303a', '#83646a'],
      brow: '#241a20',
      browW: 1.6,
      arch: 2.6,
      eyeH: 6.2,
      eyeW: 12.8,
      lip: '#c8372f',
      lipDark: '#701a1c',
      mouth: 10.6,
      smile: 1.5,
      blush: 0.36,
      lashes: true,
      nose: 0.8,
    },
    m,
  );
  yield;
  /* pintinha perto da boca */
  x.fillStyle = '#4a2020';
  x.beginPath();
  x.arc(76.4, 78.6, 0.75, 0, TAU);
  x.fill();
  swept(x, T, 63, 4);
  yield;
  /* franja de lado */
  lock(x, [60, 20, 48, 24, 43, 36, 43, 54], [68, 22, 62, 36, 54, 46, 44, 53], 40, T, 67, 0.48);
  yield;
  /* flores de sakura e contas pendentes */
  cord(x, 'M52 12 L36 20', 1.5, '#f0cc74', '#8a5e24');
  for (const [X, Y, r] of [
    [43, 22, 4.2],
    [50, 15.4, 3.6],
    [38, 29, 3],
  ] as const) {
    for (let k = 0; k < 5; k++) {
      const q = (k / 5) * TAU - 1.2,
        a = X + Math.cos(q) * r * 0.72,
        b = Y + sin(q) * r * 0.72;
      for (const [s, c] of [
        [1.18, '#4a1828'],
        [0.92, '#d98296'],
        [0.55, '#fbdcd8'],
      ] as const) {
        x.fillStyle = c;
        x.beginPath();
        x.ellipse(a, b, r * 0.62 * s, r * 0.5 * s, q, 0, TAU);
        x.fill();
      }
    }
    bead(x, X, Y, r * 0.24, GOLD);
  }
  for (const [X, n] of [
    [35.6, 5],
    [38.4, 6],
  ] as const)
    for (let i = 0; i < n; i++) bead(x, X, 34 + i * 3, 0.95, i % 2 ? GOLD : CORAL);
}

function* elder(x: Ctx, m: Mood): Generator<void> {
  const T: Tones = ['#4a4648', '#85807e', '#b9b4ab', '#f2ede0'],
    skin: Tones = ['#74402f', '#ab7355', '#d3a27e', '#e6bf9b', '#f5d9ba'];
  lock(x, [58, 20, 46, 2, 64, 0, 68, 21], [74, 20, 86, 2, 68, 0, 64, 21], 40, T, 71, 0.4);
  yield;
  lock(x, [58, 19, 52, 6, 74, 2, 76, 17], [62, 20, 60, 11, 72, 9, 72, 20], 24, T, 70, 0.4);
  yield;
  lock(x, [44, 34, 32, 50, 36, 70, 40, 84], [52, 34, 46, 54, 46, 72, 47, 82], 26, T, 72, 0.35);
  yield;
  lock(x, [82, 34, 88, 54, 88, 72, 86, 82], [88, 34, 98, 50, 94, 70, 92, 84], 26, T, 73, 0.35);
  yield;
  neck(x, skin);
  yield;
  robe(x, {
    cloth: ['#1e1b18', '#403a30', '#655c4b', '#978b72'],
    bands: [
      ['#ddd2b8', '#94866e'],
      ['#7a4a30', '#40241a'],
      ['#2c2822', '#151210'],
    ],
    print: stripes('#b5a888', 0.42),
  });
  yield;
  face(
    x,
    {
      shape: MAN,
      skin,
      iris: ['#1c1414', '#4c4440', '#8d857a'],
      brow: '#e9e3d4',
      browW: 3.4,
      arch: 2.2,
      eyeH: 5.2,
      eyeW: 12,
      lip: '#ad6450',
      lipDark: '#5a2a22',
      mouth: 10,
      smile: 0.6,
      blush: 0.14,
      age: 1,
      nose: 1.3,
    },
    m,
  );
  yield;
  /* sobrancelhas que caem para os lados */
  for (let i = 0; i < 9; i++) {
    const s = i * 0.6;
    stroke(
      x,
      [50 - s, 52.6, 46 - s * 0.6, 51, 43.6 - s * 0.4, 54, 42.6 - s * 0.3, 59 + (i % 3)],
      0.8,
      T[i % 3 ? 3 : 1]!,
    );
    stroke(
      x,
      [81 + s, 52.6, 85 + s * 0.5, 51, 87 + s * 0.3, 54, 87.6 + s * 0.2, 58 + (i % 3)],
      0.8,
      T[i % 3 ? 2 : 1]!,
    );
  }
  /* cabelo ralo, puxado para o coque */
  lock(x, [42, 56, 34, 34, 46, 18, 64, 17], [46, 46, 48, 34, 56, 27, 66, 21], 60, T, 74, 0.5);
  yield;
  lock(x, [88, 56, 96, 34, 86, 18, 68, 17], [84, 46, 84, 34, 77, 27, 67, 21], 56, T, 75, 0.5, 0.84);
  yield;
  lock(x, [47, 45, 50, 34, 58, 24, 65, 18], [67, 34, 67, 28, 67, 22, 67, 18], 30, T, 76, 0.5);
  yield;
  lock(x, [83, 45, 82, 34, 76, 24, 69, 18], [67, 34, 67, 28, 67, 22, 67, 18], 30, T, 77, 0.5);
  yield;
  cord(x, 'M57.6 17.6 C62 20.4 71 20.4 75 17.4', 2.4, '#8a4a34', '#4a2218');
  cord(x, 'M50 11 L82 14', 1.3, '#c49a5c', '#6e4a24');
  /* barba comprida e bigode, abertos em volta da boca */
  const drop = m.open ? 2 : 0;
  const beard: Tones = ['#77726f', '#a39d96', '#cbc5ba', '#f6f1e6'];
  lock(
    x,
    [43.6, 67, 44, 86, 53, 98, 61, 118],
    [57, 84.6 + drop, 60, 92, 63, 104, 66, 122],
    80,
    beard,
    78,
    0.22,
  );
  yield;
  lock(
    x,
    [76.6, 84.6 + drop, 74, 92, 71, 104, 68, 122],
    [86.6, 67, 86, 86, 79, 98, 72, 118],
    70,
    beard,
    79,
    0.22,
    0.86,
  );
  yield;
  lock(
    x,
    [58, 85 + drop, 60, 98, 62, 110, 66, 125],
    [76, 85 + drop, 75, 98, 72, 110, 68, 125],
    70,
    beard,
    80,
    0.25,
  );
  yield;
  lock(x, [66.6, 76.6, 58, 76, 53, 82, 50, 95], [66.6, 79.6, 61, 80, 58, 86, 53, 95], 30, beard, 81, 0.35);
  yield;
  lock(
    x,
    [67.4, 76.6, 76, 76, 81, 82, 83, 94],
    [67.4, 79.6, 73, 80, 76, 86, 80, 94],
    30,
    beard,
    82,
    0.35,
    0.9,
  );
  yield;
}

function* farmer(x: Ctx, m: Mood): Generator<void> {
  const T: Tones = ['#120f12', '#28242a', '#453f45', '#6f686a'],
    skin: Tones = ['#5a2e1c', '#8c5636', '#b87c54', '#d39a6e', '#ebbd90'];
  /* o avesso do chapéu */
  fill(x, 'M6 45 C28 34 104 34 124 45 C104 56 28 56 6 45Z', '#1c120e');
  for (let i = 0; i < 40; i++) line(x, `M66 33L${6 + i * 3} 48`, 0.5, i % 2 ? '#6b4a26' : '#38220f', 0.8);
  lock(x, [42, 40, 37, 54, 39, 66, 42, 74], [50, 38, 48, 54, 47, 64, 46, 72], 20, T, 91, 0.4);
  yield;
  lock(x, [82, 38, 86, 54, 86, 64, 86, 72], [88, 40, 92, 54, 91, 66, 88, 74], 20, T, 92, 0.4);
  yield;
  neck(x, skin, 2);
  yield;
  robe(x, {
    wide: 4,
    cloth: ['#261d14', '#4c3e2a', '#776445', '#a9946b'],
    bands: [['#33302f', '#171415']],
    print: (q) => {
      /* kasuri: risquinhos claros no pano tingido */
      for (let i = 0; i < 90; i++) {
        const X = hash(i, 1) * 132,
          Y = 94 + hash(i, 2) * 34;
        line(q, i % 2 ? `M${X} ${Y}h2.4` : `M${X} ${Y}v2`, 0.7, '#d8c69a', 0.55);
      }
      /* remendo costurado */
      fill(q, 'M22 106 L37 104 L39 117 L24 119Z', '#4d5f6c');
      line(q, 'M22 106 L37 104 L39 117 L24 119Z', 0.6, '#1d2830');
      for (let i = 0; i < 6; i++)
        line(
          q,
          `M${23.4 + i * 2.7} ${107.6 - i * 0.35}v1.6M${25.4 + i * 2.5} ${116 - i * 0.3}v1.6`,
          0.5,
          '#d8d0b8',
        );
    },
  });
  yield;
  face(
    x,
    {
      shape: MAN,
      skin,
      iris: ['#170e0c', '#4a2e1c', '#8d5f34'],
      brow: '#1c1719',
      browW: 3,
      arch: 1.4,
      eyeH: 5.8,
      eyeW: 12,
      lip: '#a45a42',
      lipDark: '#4c2018',
      mouth: 12.4,
      smile: 1.5,
      blush: 0.2,
      age: 0.5,
      nose: 1.35,
    },
    m,
  );
  yield;
  /* barba por fazer */
  inside(x, MAN, () => {
    for (let i = 0; i < 420; i++) {
      const X = 44 + hash(i, 6) * 42,
        Y = 74 + hash(i, 7) * 18,
        d = Math.hypot((X - 66.5) / 7.6, (Y - 81.5) / 3.6);
      if (d < 1 || (Y < 79 && Math.abs(X - 66.5) < 15 && (Y < 76.4 || Math.abs(X - 66.5) > 7))) continue;
      x.fillStyle = '#2a1a16';
      x.globalAlpha = 0.5;
      x.fillRect(X, Y, 0.55, 0.8);
    }
    x.globalAlpha = 1;
    /* sombra da aba sobre os olhos */
    x.fillStyle = fade(
      x,
      0,
      40,
      0,
      66,
      [0, 'rgba(38,16,18,.85)'],
      [0.45, 'rgba(38,16,18,.5)'],
      [1, 'rgba(38,16,18,0)'],
    );
    x.fillRect(36, 30, 60, 38);
  });
  yield;
  /* toalhinha no pescoço */
  lock(
    x,
    [46, 86, 48, 96, 58, 104, 68, 104],
    [40, 94, 46, 106, 58, 113, 70, 111],
    26,
    ['#6f6a62', '#b0a896', '#ddd4be', '#f8f2e0'],
    93,
    0.5,
  );
  yield;
  lock(
    x,
    [84, 86, 82, 96, 74, 102, 64, 104],
    [91, 94, 86, 106, 76, 111, 64, 111],
    26,
    ['#6f6a62', '#a59d8c', '#cfc6b0', '#efe8d4'],
    94,
    0.5,
  );
  yield;
  lock(
    x,
    [62, 104, 60, 110, 56, 118, 55, 126],
    [70, 104, 70, 112, 68, 120, 66, 127],
    18,
    ['#6f6a62', '#a59d8c', '#d6cdb8', '#f4eddb'],
    95,
    0.4,
  );
  yield;
  for (const d of ['M43 90 C48 101 57 108 66 107.6', 'M88 90 C84 101 76 106.6 68 107.4'])
    line(x, d, 0.9, '#3d5a80', 0.9);
  /* chapéu de palha: aba, trama e luz */
  const brim = 'M4 44 C16 34 48 10 66 1 C84 10 114 34 126 44 C108 50 90 46.4 66 46 C42 46.4 22 50 4 44Z';
  fill(
    x,
    brim,
    fade(x, 14, 20, 118, 44, [0, '#f0d694'], [0.4, '#cda658'], [0.75, '#93702f'], [1, '#5c4219']),
  );
  inside(x, brim, () => {
    for (let i = 0; i < 84; i++) {
      const X = -6 + i * 1.72;
      line(
        x,
        `M66 0Q${lerp(66, X, 0.55)} 24 ${X} 52`,
        0.5,
        i % 3 ? '#7c5a22' : '#fbe8b0',
        i % 3 ? 0.65 : 0.5,
      );
    }
    for (let j = 1; j < 9; j++) {
      const k = j / 9;
      line(
        x,
        `M${66 - 66 * k} ${46 * k + 1}Q66 ${50 * k + 3} ${66 + 66 * k} ${46 * k + 1}`,
        0.75,
        '#5a3f18',
        0.75,
      );
      line(
        x,
        `M${66 - 66 * k} ${46 * k + 2}Q66 ${50 * k + 4} ${66 + 66 * k} ${46 * k + 2}`,
        0.45,
        '#fdedbc',
        0.5,
      );
    }
    soft(x, 44, 22, 22, 12, '#fff3c4', 0.4);
    soft(x, 112, 40, 34, 22, '#2c1a0c', 0.6);
  });
  yield;
  line(x, brim, 1, '#2a1a0c');
  line(x, 'M5 45 C22 50.6 42 47.4 66 47 C90 47.4 108 50.6 125 45', 1.5, '#7c5a26');
  /* cordão do chapéu */
  cord(x, 'M43.6 48 C42 64 46 80 58 93', 1.2, '#cf5a44', '#741f1e');
  cord(x, 'M86.6 48 C88.4 64 85 80 74 93', 1.2, '#b84636', '#5e181a');
  cord(x, 'M58 93 C62 96 70 96 74 93', 1.2, '#cf5a44', '#741f1e');
}

function* crone(x: Ctx, m: Mood): Generator<void> {
  const T: Tones = ['#4e484c', '#8b8583', '#beb8ae', '#f5f0e4'],
    skin: Tones = ['#7c4636', '#b57c5e', '#d9a983', '#ebc6a2', '#f8dfc2'];
  neck(x, skin);
  yield;
  robe(x, {
    cloth: ['#24161f', '#4b303f', '#734e5e', '#a87f88'],
    bands: [
      ['#e6dcc4', '#9a8c76'],
      ['#a08040', '#594320'],
      ['#3a2a36', '#1d141b'],
    ],
    print: petals('#c79aa0', '#e8d08c'),
  });
  yield;
  chignon(x, T, 121, -4);
  yield;
  face(
    x,
    {
      shape: WOMAN,
      skin,
      iris: ['#1c1416', '#54433a', '#9a8470'],
      brow: '#a7a09a',
      browW: 1.7,
      arch: 2.6,
      eyeH: 5,
      eyeW: 11.8,
      lip: '#b3685a',
      lipDark: '#5e2c28',
      mouth: 10.2,
      smile: 1.5,
      blush: 0.24,
      age: 1.1,
      nose: 1.05,
    },
    m,
  );
  yield;
  /* covinhas de quem sorriu muito */
  for (const [a, s] of [
    [51, -1],
    [82, 1],
  ] as const) {
    stroke(x, [a, 72, a + s * 2, 75, a + s * 2, 79, a, 82], 0.8, skin[0]!, 0.5, true);
    stroke(x, [a - s * 2, 68, a, 69.6, a + s * 2, 69.6, a + s * 4, 68], 0.7, skin[0]!, 0.42, true);
  }
  for (const k of [61, 64.6, 69.6, 73])
    stroke(x, [k, 76.6, k + 0.2, 77.6, k, 78, k + 0.2, 78.8], 0.5, skin[0]!, 0.4, true);
  swept(x, T, 123, -2);
  yield;
  /* pente de madeira e um grampo simples */
  fill(x, 'M56 16.6 C62 11.6 72 11.6 77.6 16.4 L76 21 C71 17.4 62.6 17.4 57.6 21Z', '#1a1014');
  fill(
    x,
    'M57.2 16.8 C62.4 12.8 71.4 12.8 76.4 16.6 L75.2 19.6 C70.6 16.4 63 16.4 58.4 19.6Z',
    fade(x, 57, 0, 77, 0, [0, '#c08a56'], [0.5, '#8a5834'], [1, '#54321e']),
  );
  for (let i = 0; i < 9; i++)
    line(x, `M${59.6 + i * 1.8} ${18.2 - sin((i / 8) * 3.1) * 2}v1.6`, 0.4, '#3a2014');
  cord(x, 'M79 13 L94 6', 1.6, '#b98a58', '#5e3c22');
  bead(x, 94, 6, 2.4, ['#1f3a34', '#3f7a68', '#7dbba0', '#d4f0dc']);
}

const PEARL: Tones = ['#8f6f86', '#d3a9ac', '#f4d6cc', '#fdeade', '#fffaf4'];
/** a deusa; dark: desacordada, tomada pelos males da esfera */
const goddess = (dark: boolean) =>
  function* (x: Ctx, m: Mood): Generator<void> {
    const T: Tones = dark
        ? ['#12061c', '#3a1840', '#7a2c58', '#e07c88']
        : ['#14366e', '#2c6fb6', '#5bb2ea', '#d2f3ff'],
      skin: Tones = dark ? ['#4a3048', '#8c6a7c', '#bfa0a8', '#dcc4c6', '#efe0e0'] : PEARL,
      halo = dark ? ['#ffb0a0', '#c02838'] : ['#f2fbff', '#a6e2ff'];
    /* aro de luz atrás da cabeça */
    for (const [r, w, a] of [
      [52, 7, 0.22],
      [52, 3.4, 0.5],
      [52, 1.4, 1],
      [44, 0.7, 0.7],
    ] as const) {
      x.globalAlpha = a;
      x.strokeStyle = halo[a === 1 ? 0 : 1]!;
      x.lineWidth = w;
      x.beginPath();
      x.arc(65, 52, r, 0, TAU);
      x.stroke();
    }
    x.globalAlpha = 1;
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * TAU;
      line(
        x,
        `M${65 + Math.cos(a) * 55} ${52 + sin(a) * 55}L${65 + Math.cos(a) * (i % 2 ? 59 : 64)} ${52 + sin(a) * (i % 2 ? 59 : 64)}`,
        1,
        dark ? '#e04848' : '#d9f4ff',
        0.8,
      );
    }
    yield;
    /* cabelo comprido, solto dos dois lados */
    lock(x, [48, 24, 18, 40, 24, 84, 6, 124], [64, 20, 50, 48, 50, 92, 40, 126], 70, T, 101, 0.32);
    yield;
    lock(x, [68, 20, 98, 36, 100, 84, 92, 126], [84, 24, 116, 42, 108, 84, 126, 124], 66, T, 102, 0.32, 0.9);
    yield;
    lock(x, [44, 40, 24, 60, 10, 78, 10, 104], [50, 38, 36, 66, 28, 86, 14, 110], 26, T, 103, 0.4);
    yield;
    lock(x, [84, 38, 100, 66, 104, 84, 120, 106], [90, 40, 110, 60, 122, 76, 124, 100], 26, T, 104, 0.4);
    yield;
    neck(x, skin);
    yield;
    robe(x, {
      cloth: dark
        ? ['#0c0612', '#24102c', '#40204a', '#84507c']
        : ['#0c1230', '#1c2756', '#33457f', '#6f8cc8'],
      bands: [
        ['#ffffff', '#aab2cc'],
        ['#4ba3c2', '#1f5876'],
        ['#e6bb5e', '#8a6426'],
      ],
      print: (q) => {
        /* arabescos de ouro e flores */
        for (let i = 0; i < 9; i++) {
          const X = 10 + i * 14,
            Y = 104 + ((i * 7) % 16),
            s = i % 2 ? 1 : -1;
          stroke(q, [X, Y, X + s * 3, Y - 6, X + s * 9, Y - 5, X + s * 8, Y + 1], 1.1, '#e8bd62', 0.9, true);
          stroke(
            q,
            [X + s * 8, Y + 1, X + s * 6, Y + 3, X + s * 4, Y + 1, X + s * 6, Y - 1],
            0.9,
            '#e8bd62',
            0.9,
          );
        }
        petals('#f3a8bd', '#ffe9a0')(q);
      },
    });
    yield;
    face(
      x,
      {
        shape: WOMAN,
        skin,
        iris: ['#0f2f66', '#2f7fd6', '#9fe4ff'],
        brow: dark ? '#4a1c44' : '#2b5f9e',
        browW: 1.5,
        arch: 1.8,
        eyeH: 8,
        eyeW: 13.2,
        lip: dark ? '#8c4a5c' : '#d8717c',
        lipDark: '#7c3444',
        mouth: 8.6,
        smile: 0.5,
        blush: dark ? 0 : 0.3,
        lashes: true,
        nose: 0.7,
      },
      dark ? { ...m, shut: true } : m,
    );
    yield;
    /* alto da cabeça */
    lock(x, [66, 16, 42, 12, 32, 34, 37, 64], [66, 21, 50, 22, 43, 40, 43, 58], 60, T, 105, 0.4);
    yield;
    lock(x, [66, 16, 90, 12, 99, 34, 93, 64], [66, 21, 82, 22, 88, 40, 87, 58], 60, T, 106, 0.4, 0.88);
    yield;
    /* franja reta, na altura das sobrancelhas */
    for (const [i, a, b] of [
      [0, 42.6, 51],
      [1, 49.4, 58],
      [2, 56.6, 65.4],
      [3, 64, 73],
      [4, 71.6, 80],
      [5, 78.6, 87.4],
    ] as const) {
      const r = 58 + i * 2.8;
      lock(
        x,
        [r, 18, a - 1, 26, a - 0.6, 38, a, 51],
        [r + 4, 18, b + 0.6, 26, b + 0.8, 38, b, 50.4],
        22,
        T,
        107 + i,
        0.55,
      );
      yield;
    }
    /* mechas cortadas retas ao lado do rosto */
    lock(x, [41, 44, 36, 58, 37, 76, 35, 98], [48, 48, 45, 62, 45, 78, 43, 97], 28, T, 114, 0.34);
    yield;
    lock(x, [85, 47, 87, 62, 87, 78, 88, 97], [91.6, 44, 96, 58, 95, 76, 96, 98], 28, T, 115, 0.34, 0.9);
    yield;
    /* flor de sakura com pingentes */
    for (const [X, Y, r] of [
      [88, 30, 7.4],
      [96.4, 38.4, 4.6],
    ] as const) {
      for (let k = 0; k < 5; k++) {
        const q = (k / 5) * TAU - 1.3,
          a = X + Math.cos(q) * r * 0.68,
          b = Y + sin(q) * r * 0.68;
        for (const [s, c] of [
          [1.16, '#5a2440'],
          [0.98, '#ee95ae'],
          [0.66, '#fcd3dc'],
          [0.3, '#fff4f4'],
        ] as const) {
          x.fillStyle = c;
          x.beginPath();
          x.ellipse(a, b, r * 0.6 * s, r * 0.48 * s, q, 0, TAU);
          x.fill();
        }
      }
      bead(x, X, Y, r * 0.22, GOLD);
    }
    for (const [X, n] of [
      [94, 5],
      [98, 7],
    ] as const) {
      line(x, `M${X} 42V${43 + n * 3.2}`, 0.6, '#e8bd62');
      for (let i = 0; i < n; i++)
        bead(x, X, 44 + i * 3.2, 1, i % 2 ? GOLD : ['#1f6a68', '#4fbcae', '#a8f0e0', '#ffffff']);
      bead(x, X, 45 + n * 3.2, 1.6, CORAL);
    }
    /* pontos de luz */
    for (let i = 0; i < 26; i++) {
      const X = 12 + hash(i, 21) * 108,
        Y = 6 + hash(i, 22) * 90;
      if (Math.abs(X - 65) < 24 && Y > 20) continue;
      soft(x, X, Y, 2.4, 2.4, dark ? '#ff5a48' : '#d8f6ff', 0.9);
      x.fillStyle = dark ? '#ffc0a8' : '#ffffff';
      x.fillRect(X - 0.4, Y - 0.4, 0.9, 0.9);
    }
    if (dark) {
      /* os males: veias vermelhas que sobem pelo pescoço e pelo rosto, e uma névoa escura */
      for (const d of [
        'M54 98 C52 90 49 84 50 76 C50 70 46 66 45 59',
        'M50 76 C54 74 56 70 55 66',
        'M50 84 C46 82 45 78 45 73',
        'M78 97 C80 89 83 84 82 77 C82 71 86 67 86 60',
        'M82 77 C78 75 77 71 78 67',
        'M81 86 C85 83 86 79 86 74',
        'M66 104 C64 98 66 94 65 89',
      ]) {
        line(x, d, 2.6, '#4a0818', 0.55);
        line(x, d, 1.2, '#c01c30', 0.95);
        line(x, d, 0.45, '#ff8a7c', 0.9);
      }
      yield;
      for (let i = 0; i < 9; i++) {
        const s = i % 2 ? 1 : -1,
          X = 65 + s * (34 + (i % 4) * 7);
        smear(
          x,
          `M${X} ${128 - i * 3} C${X + s * 14} ${108 - i * 4} ${X - s * 12} ${90 - i * 5} ${X + s * 6} ${66 - i * 6}`,
          7,
          i % 3 ? '#1c0410' : '#7c1024',
          0.5,
        );
      }
    }
  };

const SITTERS: Partial<Record<Face, Sitter>> = {
  ...HIGH_SITTERS,
  ...CITY_SITTERS,
  ...OVERLORD_SITTERS,
  crone: { back: ['#3a221c', '#b0774a'], paint: crone },
  matsumai: { back: ['#101c44', '#6fb8e6'], paint: goddess(false) },
  matsumaiDark: { back: ['#16040e', '#8c1c30'], paint: goddess(true) },
  odashi: { back: ['#1d2a3c', '#5b7590'], paint: odashi },
  atsu: { back: ['#3a1f2a', '#a06a62'], paint: atsu },
  mother: { back: ['#33261c', '#a37e4e'], paint: mother },
  elder: { back: ['#26301f', '#77824e'], paint: elder },
  hostess: { back: ['#1e2a40', '#6c7ea0'], paint: hostess },
  farmer: { back: ['#22362f', '#7d9a5a'], paint: farmer },
};

/* ---------- da pintura para os pontos ---------- */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
type Rgb = [number, number, number];
/** diferença entre duas cores; o matiz pesa mais, para a pele não ganhar manchas cinzentas */
const gap = (q: Rgb, r: number, g: number, b: number): number => {
  const x = q[0] - r,
    y = q[1] - g,
    z = q[2] - b;
  return x * x * 0.9 + y * y * 1.3 + z * z * 0.7 + (x - y) ** 2 * 1.4 + (y - z) ** 2 * 0.8;
};
function nearest(pal: Rgb[], r: number, g: number, b: number): number {
  let least = 1e9,
    best = 0;
  for (let i = 0; i < pal.length; i++) {
    const e = gap(pal[i]!, r, g, b);
    if (e < least) {
      least = e;
      best = i;
    }
  }
  return best;
}
/** escolhe as cores que melhor representam a pintura, partindo o conjunto sempre no maior intervalo */
function* pick(p: Uint8ClampedArray): Generator<void, Rgb[]> {
  const all: Rgb[] = [];
  /* um ponto a cada três já basta */
  for (let i = 0; i < p.length; i += 12) if (p[i + 3]! > 127) all.push([p[i]!, p[i + 1]!, p[i + 2]!]);
  const span = (b: Rgb[]) => {
    let axis = 0,
      wide = -1;
    for (let k = 0; k < 3; k++) {
      let lo = 255,
        hi = 0;
      for (const c of b) {
        lo = min(lo, c[k]!);
        hi = Math.max(hi, c[k]!);
      }
      if (hi - lo > wide) {
        wide = hi - lo;
        axis = k;
      }
    }
    return { b, axis, size: b.length > 1 ? wide * b.length ** 0.26 : 0 };
  };
  const boxes = [span(all)];
  while (boxes.length < COLORS) {
    boxes.sort((a, b) => b.size - a.size);
    const { b, axis, size } = boxes.shift()!;
    b.sort((c, d) => c[axis]! - d[axis]!);
    const half = b.length >> 1;
    if (!size) {
      boxes.push({ b, axis, size });
      break;
    }
    boxes.push(span(b.slice(0, half)), span(b.slice(half)));
  }
  let pal = boxes.map(({ b }) => [0, 1, 2].map((k) => b.reduce((s, c) => s + c[k]!, 0) / b.length) as Rgb);
  /* cada cor vai para o meio dos pontos que a usam */
  for (let n = 0; n < 4; n++) {
    yield;
    const sum = pal.map(() => [0, 0, 0, 0]);
    for (const c of all) {
      const s = sum[nearest(pal, ...c)]!;
      for (let k = 0; k < 3; k++) s[k]! += c[k]!;
      s[3]!++;
    }
    pal = pal.map((c, i) => (sum[i]![3] ? ([0, 1, 2].map((k) => sum[i]![k]! / sum[i]![3]!) as Rgb) : c));
  }
  return pal;
}

const palettes = new Map<Face, Rgb[]>();
function* dots(who: Face, big: HTMLCanvasElement): Generator<void, HTMLCanvasElement> {
  const { w, h } = PORTRAIT,
    c = sheet(w, h),
    x = ctxOf(c),
    half = sheet(w * 2, h * 2),
    y = ctxOf(half);
  y.drawImage(big, 0, 0, w * 2, h * 2);
  x.drawImage(half, 0, 0, w, h);
  const d = x.getImageData(0, 0, w, h),
    p = d.data;
  let pal = palettes.get(who);
  if (!pal) palettes.set(who, (pal = yield* pick(p)));
  yield;
  const known = new Map<number, Rgb>(),
    solid = new Uint8Array(w * h);
  for (let i = 0; i < solid.length; i++) {
    const a = i * 4;
    if (p[a + 3]! < 128) continue;
    solid[i] = 1;
    const n = (BAYER[((i % w) & 3) + (floor(i / w) & 3) * 4]! / 15 - 0.5) * 7,
      r = p[a]! + n,
      g = p[a + 1]! + n,
      b = p[a + 2]! + n,
      key = (floor(r + 8) << 18) | (floor(g + 8) << 9) | floor(b + 8);
    let best = known.get(key);
    if (!best) known.set(key, (best = pal[nearest(pal, r, g, b)]!));
    p.set(best, a);
  }
  for (let i = 0; i < solid.length; i++) {
    const a = i * 4,
      X = i % w;
    p[a + 3] = solid[i] ? 255 : 0;
    /* contorno escuro em volta da figura */
    if (!solid[i] && ((X > 0 && solid[i - 1]) || (X < w - 1 && solid[i + 1]) || solid[i - w] || solid[i + w]))
      p.set([20, 11, 18, 255], a);
  }
  x.putImageData(d, 0, 0);
  return c;
}

/** fundo: luz atrás da cabeça e uma estampa de ondas bem apagada */
function backdrop(x: Ctx, [far, near]: [string, string]): void {
  const { w, h } = PORTRAIT,
    steps = Array.from({ length: 11 }, (_, k) => mix(far, near, min(1, k / 9)));
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const row = floor(j / 8),
        a = ((i + (row % 2) * 8) % 16) - 8,
        b = 8 - (j % 8),
        r = Math.hypot(a, b),
        wave = r < 8 && floor(r) % 3 === 1 ? 0.07 : 0,
        k = cl(1 - Math.hypot(i - w * 0.42, (j - h * 0.36) * 0.9) / 96) ** 1.3 * 0.85 + wave,
        n = BAYER[(i & 3) + (j & 3) * 4]! / 16;
      x.fillStyle = steps[cl(floor(k * 9 + n), 0, 10)]!;
      x.fillRect(i, j, 1, 1);
    }
}

/** expressões: parado, falando e piscando */
export type Look = 'calm' | 'talk' | 'blink';
const LOOKS: Look[] = ['calm', 'talk', 'blink'];
const done = new Map<string, HTMLCanvasElement>();

function* paint(who: Face, look: Look): Generator<void> {
  const s = SITTERS[who],
    key = `${who}/${look}`;
  if (!s || done.has(key)) return;
  /* as cores são escolhidas sempre pelo rosto parado, para não mudarem quando ele pisca */
  if (look !== 'calm') yield* paint(who, 'calm');
  const { w, h } = PORTRAIT,
    big = sheet(w * BIG, h * BIG),
    q = ctxOf(big);
  q.setTransform(ZOOM, 0, 0, ZOOM, -15 * ZOOM, -4 * ZOOM);
  yield* s.paint(q, { shut: look === 'blink', open: look === 'talk' });
  yield;
  const small = yield* dots(who, big);
  yield;
  const c = sheet(w, h),
    x = ctxOf(c);
  backdrop(x, s.back);
  x.drawImage(small, 0, 0);
  done.set(key, c);
}
/** retrato pronto; se ainda não foi pintado, pinta agora */
export function portrait(who: Face, look: Look): HTMLCanvasElement | undefined {
  for (const _ of paint(who, look));
  return done.get(`${who}/${look}`);
}
/** pinta todos com antecedência */
export function* sittings(): Generator<void> {
  for (const who of Object.keys(SITTERS) as Face[]) for (const look of LOOKS) yield* paint(who, look);
}
