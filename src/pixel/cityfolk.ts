import type { CityId } from '../art/cityScript';
import { TAU, hash, sin, type Ctx } from '../art/util';
import type { Tones } from './draw';
import {
  CORAL,
  FAIR,
  GOLD,
  MAN,
  SKIN,
  WOMAN,
  bead,
  cord,
  crosses,
  face,
  fade,
  fill,
  inside,
  line,
  lock,
  neck,
  robe,
  smear,
  soft,
  stripes,
  stroke,
  waves,
  type Mood,
  type Sitter,
} from './easel';
import { headband, roots, smudge, stubble } from './highfolk';

/*
 * RETRATOS DA CIDADE DO GRANDE SHOGUNATO, pintados no mesmo cavalete dos outros.
 */

/* ---------- armaduras, chapéus e contas ---------- */
/** ombreiras de lâminas laqueadas, costuradas com cordões, e a gola de metal */
function* armor(x: Ctx, T: Tones, lace: string, laceDark: string): Generator<void> {
  for (const s of [-1, 1]) {
    for (let r = 4; r >= 0; r--) {
      const y = 97 + r * 6.6,
        a = 65 + s * (30 + r * 1.6),
        b = 65 + s * (60 + r * 2.4),
        d = `M${a} ${y} C${a + s * 10} ${y - 3} ${b - s * 8} ${y} ${b} ${y + 5} L${b + s * 1.6} ${y + 13} C${b - s * 8} ${y + 8} ${a + s * 10} ${y + 6} ${a + s * 1} ${y + 9}Z`;
      fill(x, d, fade(x, 0, y - 2, 0, y + 11, [0, T[3]!], [0.25, T[2]!], [0.7, T[1]!], [1, T[0]!]));
      line(x, d, 0.9, '#120a10');
      for (let i = 0; i < 9; i++) {
        const u = (i + 0.5) / 9,
          X = a + (b - a) * u,
          Y = y + u * u * 5;
        cord(x, `M${X} ${Y + 1.4}l${s * 0.5} 5.4`, 1.5, lace, laceDark);
      }
      line(
        x,
        `M${a} ${y + 0.6} C${a + s * 10} ${y - 2} ${b - s * 8} ${y + 1} ${b} ${y + 5.6}`,
        0.6,
        '#fff0d0',
        0.45,
      );
    }
    yield;
  }
  /* peitoral, no meio */
  const d = 'M40 128 L45 112 C56 121 76 121 86 111 L92 128Z';
  fill(x, d, fade(x, 40, 110, 92, 128, [0, T[3]!], [0.4, T[1]!], [1, T[0]!]));
  line(x, d, 1, '#120a10');
  for (let i = 0; i < 12; i++)
    cord(x, `M${45 + i * 3.8} ${120 + sin((i / 11) * 3.1) * 1.6}v5`, 1.5, lace, laceDark);
  bead(x, 65, 119.6, 2.4, GOLD);
}

/* ---------- pessoas ---------- */
function* captain(x: Ctx, m: Mood): Generator<void> {
  const T: Tones = ['#0e0d12', '#2a2930', '#56545e', '#a8a6ae'],
    skin: Tones = ['#6a3626', '#a86e4c', '#d09a70', '#e6b88c', '#f6d6ac'];
  /* coque de guerreiro, amarrado no alto */
  lock(x, [58, 20, 50, 8, 56, -4, 70, -3], [74, 20, 82, 10, 80, 0, 72, -2], 40, T, 301, 0.42);
  yield;
  cord(x, 'M57 14 C62 17 70 17 76 13', 3.4, '#b8392c', '#5a1614');
  lock(x, [43, 40, 38, 52, 40, 62, 42, 72], [51, 38, 48, 52, 47, 62, 46, 70], 20, T, 302, 0.35);
  yield;
  lock(x, [83, 40, 88, 52, 88, 62, 87, 70], [89, 42, 93, 54, 91, 64, 88, 72], 20, T, 303, 0.35);
  yield;
  neck(x, skin, 4);
  yield;
  robe(x, {
    wide: 6,
    cloth: ['#160e24', '#34224c', '#574074', '#8a72a8'],
    bands: [
      ['#e4dac2', '#94866c'],
      ['#7a2a24', '#3c1210'],
    ],
    print: crosses('#a890c4', 0.35),
  });
  yield;
  yield* armor(x, ['#120e16', '#2c2834', '#4c4858', '#8c889c'], '#d04a34', '#6a1a18');
  yield;
  face(
    x,
    {
      shape: MAN,
      skin,
      iris: ['#120e0c', '#46382c', '#94805e'],
      brow: '#26242a',
      browW: 3.8,
      arch: 0.2,
      eyeH: 5.4,
      eyeW: 12.4,
      lip: '#a05a48',
      lipDark: '#4a201a',
      mouth: 11,
      smile: -0.5,
      blush: 0.12,
      age: 0.62,
      nose: 1.4,
    },
    m,
  );
  yield;
  /* cicatriz que atravessa o olho */
  for (const [c, w, a] of [
    [skin[0]!, 2.2, 0.8],
    ['#f8dcc0', 0.9, 0.95],
  ] as const)
    stroke(x, [48, 42, 50, 52, 51, 66, 48, 78], w, c, a, true);
  roots(x, T[0]!);
  lock(x, [43, 56, 34, 34, 46, 12, 65, 13], [47, 47, 47, 32, 56, 22, 66, 18], 56, T, 304, 0.5);
  yield;
  lock(x, [87, 56, 96, 34, 86, 12, 67, 13], [84, 47, 85, 32, 77, 22, 67, 18], 54, T, 305, 0.5, 0.86);
  yield;
  lock(x, [50, 40, 50, 28, 58, 18, 65, 13], [80, 40, 80, 28, 74, 18, 68, 13], 46, T, 306, 0.5);
  yield;
  /* mechas brancas nas têmporas */
  for (const [a, b, c, d] of [
    [44, 52, 56, 17],
    [46, 48, 59, 16],
    [86, 52, 75, 17],
  ] as const)
    stroke(x, [a, b, a - 2, b - 14, c - 8, d + 6, c, d], 1.6, '#d8d6da', 0.8, true);
  /* bigode e cavanhaque */
  const drop = m.open ? 2.4 : 0;
  lock(x, [66.6, 76.6, 58, 76, 55, 80, 53, 86], [66.6, 79.6, 61, 80, 58, 83.6, 55, 87], 26, T, 307, 0.45);
  yield;
  lock(
    x,
    [67.4, 76.6, 76, 76, 79, 80, 81, 85],
    [67.4, 79.6, 73, 80, 76, 83.6, 79, 87],
    26,
    T,
    308,
    0.45,
    0.86,
  );
  yield;
  lock(
    x,
    [60, 85 + drop, 60, 91, 62, 96, 66, 101],
    [73.6, 85 + drop, 74, 91, 71, 96, 67.6, 101],
    40,
    T,
    309,
    0.35,
  );
}

function* monk(x: Ctx, m: Mood): Generator<void> {
  const skin: Tones = ['#8a4c38', '#c4886a', '#e2b28c', '#f2cca6', '#fde4c6'];
  neck(x, skin, 1);
  yield;
  robe(x, {
    wide: 2,
    cloth: ['#4a2206', '#93500e', '#cf8420', '#f4be5c'],
    bands: [
      ['#f6efe0', '#a89c84'],
      ['#6a3a1c', '#341808'],
    ],
    print: stripes('#ffd88c', 0.25),
  });
  yield;
  /* manto atravessado no ombro, de retalhos com fio dourado */
  const mantle = 'M2 128 C6 110 20 101 38 98 L60 128Z';
  fill(x, mantle, fade(x, 6, 98, 58, 128, [0, '#8a4a5c'], [0.5, '#5e2a3c'], [1, '#34121e']));
  inside(x, mantle, () => {
    for (let i = 0; i < 6; i++) {
      line(x, `M${i * 12 - 4} 128 L${i * 12 + 18} 94`, 0.9, '#e8bd62', 0.8);
      line(x, `M0 ${102 + i * 7} L64 ${112 + i * 7}`, 0.7, '#e8bd62', 0.6);
    }
  });
  line(x, mantle, 1, '#1a1014');
  yield;
  /* o alto da cabeça, sem um fio de cabelo */
  const dome = 'M41 56 C36 32 46 16.6 64.6 16.6 C83 16.6 92 32 87 56Z';
  fill(x, dome, fade(x, 42, 18, 88, 50, [0, skin[3]!], [0.45, skin[2]!], [1, skin[1]!]));
  line(x, dome, 0.8, skin[0]!);
  face(
    x,
    {
      shape: MAN,
      skin,
      iris: ['#1a100c', '#5a3e28', '#a87e50'],
      brow: '#e6e0d6',
      browW: 3.4,
      arch: 2.6,
      eyeH: 4.6,
      eyeW: 12,
      lip: '#b8705c',
      lipDark: '#5a2c22',
      mouth: 10.6,
      smile: 1.3,
      blush: 0.26,
      age: 0.7,
      nose: 1.2,
    },
    m,
  );
  yield;
  /* a testa se junta ao alto da cabeça, sem a sombra do cabelo */
  const top =
    'M41.8 47 C38 31 47 17.6 64.6 17.6 C82 17.6 91 31 86.6 47 C80 42 72 41 64 41 C56 41 48 42 41.8 47Z';
  inside(x, 'M36 14H94V52H36Z', () => {
    fill(x, top, fade(x, 44, 20, 88, 46, [0, skin[3]!], [0.45, skin[2]!], [1, skin[1]!]));
    soft(x, 63, 45, 23, 7, skin[2]!, 0.8);
    soft(x, 56, 27, 13, 8, '#fff6e4', 0.75);
    soft(x, 53, 24, 5, 3, '#ffffff', 0.7);
    soft(x, 86, 36, 9, 18, skin[0]!, 0.5);
  });
  for (const y of [38, 42.4])
    stroke(x, [51, y + 0.8, 58, y - 0.8, 71, y - 0.8, 79, y + 0.8], 0.9, skin[0]!, 0.45, true);
  /* seis marcas de incenso */
  for (let i = 0; i < 6; i++) {
    x.fillStyle = skin[0]!;
    x.globalAlpha = 0.6;
    x.beginPath();
    x.arc(62 + (i % 3) * 4, 21.6 + Math.floor(i / 3) * 4, 0.9, 0, TAU);
    x.fill();
  }
  x.globalAlpha = 1;
  yield;
  /* colar de contas enormes, com um pingente */
  for (let i = 0; i < 17; i++) {
    const u = i / 16,
      q = Math.PI * u;
    bead(
      x,
      65 - Math.cos(q) * 25,
      97 + sin(q) * 22,
      i === 8 ? 4.4 : 3.5,
      i % 4 === 0
        ? ['#123a34', '#2c7c6c', '#6cc4a8', '#e0fff0']
        : ['#2c1208', '#64301a', '#a45c34', '#ecb488'],
    );
  }
  for (const d of [-1.4, 1.4]) cord(x, `M${65 + d} 123 l${d} 6`, 2, '#c8503c', '#5a1814');
}

function* cook(x: Ctx, m: Mood): Generator<void> {
  const T: Tones = ['#120c0c', '#2e2220', '#564440', '#94807a'],
    skin: Tones = ['#8c4632', '#c8805a', '#ecb286', '#f8cea2', '#ffe4c0'];
  lock(x, [58, 24, 46, 8, 58, 0, 72, 4], [76, 22, 80, 12, 76, 4, 74, 4], 34, T, 321, 0.42);
  yield;
  lock(x, [43, 42, 37, 52, 39, 62, 42, 70], [50, 40, 48, 52, 47, 60, 46, 68], 18, T, 322, 0.35);
  yield;
  lock(x, [83, 42, 89, 52, 89, 62, 87, 70], [89, 42, 94, 54, 92, 64, 89, 72], 18, T, 323, 0.35);
  yield;
  neck(x, skin, 5);
  yield;
  robe(x, {
    wide: 6,
    cloth: ['#0e2440', '#1f4a78', '#3a76ac', '#84b4dc'],
    bands: [
      ['#fdf6e6', '#b4a890'],
      ['#c8402e', '#641814'],
    ],
    print: waves('#d8ecfa', 0.5),
  });
  yield;
  /* avental branco, com uns respingos de caldo */
  const bib = 'M36 128 L44 113 C55 120 77 120 88 112 L96 128Z';
  fill(x, bib, fade(x, 36, 112, 96, 128, [0, '#ffffff'], [0.5, '#eee4d2'], [1, '#b8a890']));
  line(x, bib, 1, '#1a1014');
  for (const [a, b, r] of [
    [54, 123, 2],
    [58, 126, 1.2],
    [79, 122, 1.6],
  ] as const)
    soft(x, a, b, r * 1.6, r * 1.3, '#b8641c', 0.9);
  yield;
  face(
    x,
    {
      shape: MAN,
      skin,
      iris: ['#1c0f08', '#5e3818', '#b07c3c'],
      brow: '#241a18',
      browW: 3.6,
      arch: 3.4,
      eyeH: 6.8,
      eyeW: 12.4,
      lip: '#c4644e',
      lipDark: '#64241c',
      mouth: 16,
      smile: 2.6,
      blush: 0.5,
      age: 0.24,
      nose: 1.5,
    },
    m,
  );
  yield;
  /* bochechas cheias */
  soft(x, 46, 77, 8, 7, skin[3]!, 0.7);
  soft(x, 85, 78, 5, 6, skin[2]!, 0.6);
  stubble(x, '#2c1c18', 240);
  roots(x, T[0]!);
  lock(x, [43, 50, 35, 28, 48, 13, 66, 15], [47, 45, 47, 32, 56, 22, 66, 20], 46, T, 324, 0.45);
  yield;
  lock(x, [87, 50, 96, 28, 84, 13, 66, 15], [84, 45, 85, 32, 77, 22, 67, 20], 44, T, 325, 0.45, 0.86);
  yield;
  /* toalha torcida em volta da cabeça */
  headband(x, '#f6efe0', '#ffffff', '#a89a86');
  for (let i = 0; i < 12; i++) {
    const X = 43 + i * 3.9,
      Y = 42.6 - sin((i / 11) * Math.PI) * 3.4;
    line(x, `M${X} ${Y + 2.4}l2.4 -4.6`, 1.3, i % 2 ? '#2c5a94' : '#b8aa94', 0.85);
  }
  /* pauzinhos presos na toalha */
  for (const [a, b] of [
    [0, 0],
    [4, -1.6],
  ] as const) {
    line(x, `M${82 + a} ${50 + b}L${100 + a} ${18 + b}`, 3.2, '#1a1014');
    line(x, `M${82 + a} ${50 + b}L${100 + a} ${18 + b}`, 2, '#c8402e');
    line(x, `M${95 + a} ${27 + b}L${100 + a} ${18 + b}`, 2, '#e8bd62');
  }
  /* vapor que sobe do panelão */
  for (let i = 0; i < 3; i++)
    smear(
      x,
      `M${14 + i * 9} 126 C${6 + i * 9} 108 ${24 + i * 9} 96 ${14 + i * 9} ${74 - i * 5}`,
      4.4,
      '#fff4e4',
      0.16,
    );
}

function* bard(x: Ctx, m: Mood): Generator<void> {
  const T: Tones = ['#0a1220', '#1b3148', '#36607c', '#84c0d0'];
  /* cabelo solto, comprido, que cai pelas costas */
  lock(x, [44, 36, 26, 56, 30, 92, 18, 124], [52, 34, 48, 60, 50, 92, 40, 128], 44, T, 331, 0.4);
  yield;
  lock(x, [82, 34, 88, 60, 86, 92, 92, 128], [90, 36, 106, 58, 102, 92, 114, 124], 44, T, 332, 0.4);
  yield;
  neck(x, FAIR);
  yield;
  robe(x, {
    cloth: ['#2a0e2c', '#642a5c', '#a4508a', '#e898bc'],
    bands: [
      ['#fff6ec', '#bca898'],
      ['#3a6a8c', '#173248'],
      ['#e8c060', '#8a641c'],
    ],
    print: (q) => {
      /* garças de papel e notas ao vento */
      for (let i = 0; i < 13; i++) {
        const X = 10 + ((i * 41) % 112),
          Y = 102 + ((i * 17) % 24);
        fill(q, `M${X} ${Y}l5 -4 l1 4 l6 -2 l-5 5 l-4 -1 l-3 3Z`, i % 3 ? '#ffe8f0' : '#ffd878', 0.85);
      }
    },
  });
  yield;
  face(
    x,
    {
      shape: WOMAN,
      skin: FAIR,
      iris: ['#0c1a2c', '#2c5c8c', '#84c4e8'],
      brow: '#1e3044',
      browW: 1.7,
      arch: 2.6,
      eyeH: 7.4,
      eyeW: 13.4,
      lip: '#d05c6c',
      lipDark: '#722636',
      mouth: 9.6,
      smile: 0.8,
      blush: 0.34,
      lashes: true,
      nose: 0.75,
    },
    m,
  );
  yield;
  /* um traço de pintura no canto dos olhos */
  stroke(x, [47, 61, 44.6, 60.4, 43.6, 59, 43, 57], 1.6, '#c8384c', 0.8, true);
  stroke(x, [83, 61, 84.4, 60.4, 85, 59, 85.4, 57], 1.4, '#c8384c', 0.8, true);
  roots(x, T[0]!);
  lock(x, [66, 16, 44, 10, 33, 30, 38, 66], [66, 22, 52, 24, 46, 38, 43, 62], 60, T, 333, 0.42);
  yield;
  lock(x, [66, 16, 90, 10, 99, 30, 91, 68], [66, 22, 80, 24, 87, 38, 87, 62], 58, T, 334, 0.42, 0.86);
  yield;
  lock(x, [70, 18, 58, 24, 48, 34, 46, 52], [76, 20, 70, 34, 58, 44, 48, 54], 40, T, 335, 0.5);
  yield;
  lock(x, [75, 20, 82, 28, 87, 38, 86, 54], [79, 19, 89, 28, 93, 40, 88, 58], 24, T, 336, 0.45);
  yield;
  /* grinalda de flores */
  for (const [X, Y, r, c] of [
    [47, 27, 5, '#ffd0dc'],
    [40.6, 36, 4.2, '#ffffff'],
    [55, 20, 3.8, '#ffb0c4'],
    [38, 45, 3.2, '#ffc4d4'],
  ] as const) {
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * TAU + X;
      x.fillStyle = '#7a2c44';
      x.beginPath();
      x.ellipse(X + Math.cos(a) * r * 0.62, Y + sin(a) * r * 0.62, r * 0.66, r * 0.5, a, 0, TAU);
      x.fill();
      x.fillStyle = c;
      x.beginPath();
      x.ellipse(X + Math.cos(a) * r * 0.62, Y + sin(a) * r * 0.62, r * 0.56, r * 0.4, a, 0, TAU);
      x.fill();
    }
    bead(x, X, Y, r * 0.24, GOLD);
  }
  yield;
  /* braço do instrumento, por cima do ombro */
  line(x, 'M88 128 L112 62', 8, '#1a1014');
  line(x, 'M88 128 L112 62', 6.4, '#5e2c18');
  line(x, 'M86.8 126 L110.6 62', 2, '#b46c3c');
  for (const k of [-1.4, 0, 1.4]) line(x, `M${88 + k} 128 L${112 + k} 62`, 0.45, '#fff4d8', 0.9);
  for (let i = 0; i < 4; i++) {
    const X = 111 - i * 2.4,
      Y = 65 + i * 6.6;
    line(x, `M${X - 7} ${Y - 1}L${X + 8} ${Y + 3}`, 2.6, '#1a1014');
    line(x, `M${X - 7} ${Y - 1}L${X + 8} ${Y + 3}`, 1.4, '#e8d8b4');
    bead(x, X + (i % 2 ? 8 : -7), Y + (i % 2 ? 3 : -1), 1.8, CORAL);
  }
  fill(x, 'M108 62 C106 54 112 48 119 51 C116 54 117 58 116 64Z', '#5e2c18');
  line(x, 'M108 62 C106 54 112 48 119 51 C116 54 117 58 116 64Z', 1, '#1a1014');
}

function* gardener(x: Ctx, m: Mood): Generator<void> {
  const T: Tones = ['#1e0f0a', '#4a2a1a', '#7e5030', '#c49060'],
    skin: Tones = ['#7c4230', '#b87a56', '#dfa87c', '#f0c69a', '#fce0ba'];
  lock(x, [43, 40, 33, 58, 38, 82, 30, 106], [51, 38, 48, 58, 48, 82, 42, 108], 30, T, 341, 0.35);
  yield;
  lock(x, [84, 40, 88, 58, 87, 80, 92, 104], [90, 40, 98, 58, 96, 80, 101, 102], 28, T, 342, 0.35);
  yield;
  neck(x, skin);
  yield;
  robe(x, {
    cloth: ['#10240e', '#2c5424', '#558a3c', '#a4cc74'],
    bands: [
      ['#fbf2da', '#a89a7c'],
      ['#c87434', '#663410'],
    ],
    print: (q) => {
      for (let i = 0; i < 20; i++) {
        const X = 6 + ((i * 39) % 120),
          Y = 100 + ((i * 23) % 27),
          a = hash(i, 9) * TAU;
        for (const s of [-1, 1])
          stroke(
            q,
            [
              X,
              Y,
              X + Math.cos(a + s * 0.6) * 2,
              Y + sin(a + s * 0.6) * 2,
              X + Math.cos(a + s * 0.5) * 4,
              Y + sin(a + s * 0.5) * 4,
              X + Math.cos(a) * 6,
              Y + sin(a) * 6,
            ],
            1.8,
            '#d8f0a0',
            0.7,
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
      skin,
      iris: ['#14200c', '#46702c', '#a4cc64'],
      brow: '#3c2214',
      browW: 2.3,
      arch: 2.8,
      eyeH: 7.2,
      eyeW: 12.8,
      lip: '#c0644e',
      lipDark: '#622a20',
      mouth: 11,
      smile: 1.1,
      blush: 0.42,
      lashes: true,
      age: 0.2,
      nose: 0.95,
    },
    m,
  );
  yield;
  for (let i = 0; i < 12; i++) {
    x.fillStyle = '#9c5434';
    x.globalAlpha = 0.55;
    x.beginPath();
    x.arc((i % 2 ? 47 : 74) + hash(i, 5) * 10, 69 + hash(i, 6) * 5, 0.6, 0, TAU);
    x.fill();
  }
  x.globalAlpha = 1;
  smudge(x, 78, 75, 3.6, 0.4);
  smudge(x, 50, 78, 2.6, -0.5);
  roots(x, T[0]!);
  lock(x, [66, 24, 48, 26, 40, 40, 40, 64], [67, 32, 58, 38, 48, 48, 44, 62], 40, T, 343, 0.5);
  yield;
  lock(x, [66, 24, 84, 26, 91, 40, 90, 64], [67, 32, 76, 38, 84, 48, 87, 62], 38, T, 344, 0.5, 0.86);
  yield;
  /* chapéu de palha, trançado fio a fio */
  const hat = 'M8 46 C22 26 44 6 64 2 C86 6 108 26 122 46 C104 37 84 33 65 33 C46 33 26 37 8 46Z';
  soft(x, 65, 44, 40, 10, '#1c0c08', 0.6);
  fill(x, hat, fade(x, 20, 10, 112, 46, [0, '#f0d488'], [0.45, '#cda252'], [1, '#7c5422']));
  inside(x, hat, () => {
    for (let i = 0; i <= 44; i++) {
      const X = 4 + i * 2.8;
      line(x, `M64 1 Q${64 + (X - 64) * 0.55} 18 ${X} 48`, 0.6, i % 3 ? '#8a5e26' : '#fff0b8', 0.6);
    }
    for (let k = 1; k < 7; k++)
      line(
        x,
        `M${64 - k * 9.4} ${k * 7.4} Q64 ${k * 4.6 - 3} ${64 + k * 9.4} ${k * 7.4}`,
        0.9,
        '#6e4818',
        0.6,
      );
    soft(x, 104, 40, 26, 14, '#3c200c', 0.6);
  });
  line(x, hat, 1.1, '#1a1014');
  yield;
  cord(x, 'M42 40 C39 58 42 84 60 95', 1.8, '#e0603c', '#6a2010');
  cord(x, 'M88 40 C92 58 88 84 68 95', 1.8, '#e0603c', '#6a2010');
  bead(x, 64, 95.6, 2.4, CORAL);
  /* azaleia e folhas na aba */
  for (const [a, b] of [
    [30, 30],
    [38, 25],
  ] as const)
    stroke(x, [a + 4, b + 4, a - 4, b + 4, a - 9, b, a - 12, b - 5], 5, '#4a7c34', 1, true);
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * TAU - 1.5;
    x.fillStyle = '#8c1c4c';
    x.beginPath();
    x.ellipse(38 + Math.cos(a) * 4.4, 29 + sin(a) * 4.4, 4.6, 3, a, 0, TAU);
    x.fill();
    x.fillStyle = '#f06a9c';
    x.beginPath();
    x.ellipse(38 + Math.cos(a) * 4.4, 29 + sin(a) * 4.4, 3.9, 2.4, a, 0, TAU);
    x.fill();
  }
  bead(x, 38, 29, 1.6, GOLD);
}

function* guard(x: Ctx, m: Mood): Generator<void> {
  const T: Tones = ['#120c0c', '#2c201c', '#54403a', '#8c7468'];
  lock(x, [43, 42, 38, 54, 40, 64, 42, 74], [50, 40, 48, 54, 47, 62, 46, 72], 18, T, 351, 0.35);
  yield;
  lock(x, [84, 42, 88, 54, 88, 64, 87, 72], [89, 42, 93, 54, 91, 64, 88, 74], 18, T, 352, 0.35);
  yield;
  neck(x, SKIN, 1);
  yield;
  robe(x, {
    wide: 2,
    cloth: ['#0e1a30', '#22395e', '#3e5c8c', '#7c9cc8'],
    bands: [
      ['#efe6d2', '#9c907a'],
      ['#26344e', '#101a2c'],
    ],
  });
  yield;
  yield* armor(x, ['#101620', '#26303e', '#46566a', '#8ca0b4'], '#5a88c8', '#1c3460');
  yield;
  face(
    x,
    {
      shape: MAN,
      skin: SKIN,
      iris: ['#1a100a', '#5c4024', '#a87e48'],
      brow: '#2c1e18',
      browW: 2.6,
      arch: 3.2,
      eyeH: 7.8,
      eyeW: 12.6,
      lip: '#bc6c56',
      lipDark: '#5c2a20',
      mouth: 9.6,
      smile: 0,
      blush: 0.3,
      nose: 1,
    },
    m,
  );
  yield;
  stubble(x, '#4a3228', 90);
  roots(x, T[0]!);
  lock(x, [66, 26, 50, 28, 42, 40, 41, 58], [67, 34, 58, 40, 50, 46, 45, 56], 30, T, 353, 0.45);
  yield;
  lock(x, [66, 26, 82, 28, 89, 40, 89, 58], [67, 34, 75, 40, 83, 46, 87, 56], 30, T, 354, 0.45, 0.86);
  yield;
  /* chapéu de ferro da guarda */
  const hat = 'M14 45 C26 25 46 9 65 7 C84 9 104 25 116 45 C100 38 82 35 65 35 C48 35 30 38 14 45Z';
  soft(x, 65, 45, 38, 9, '#140a10', 0.65);
  fill(x, hat, fade(x, 24, 12, 108, 46, [0, '#a4b0c0'], [0.3, '#5c6a7c'], [0.7, '#333e4c'], [1, '#171d28']));
  inside(x, hat, () => {
    for (const X of [14, 34, 50, 65, 80, 96, 116])
      line(x, `M65 6 Q${65 + (X - 65) * 0.5} 20 ${X} 47`, 1, '#141a24', 0.7);
    for (const X of [16, 36, 51.4]) line(x, `M66 6 Q${66 + (X - 66) * 0.5} 20 ${X} 47`, 0.6, '#dce6f0', 0.6);
    soft(x, 48, 22, 12, 6, '#f4faff', 0.6);
  });
  line(x, hat, 1.2, '#120a10');
  line(x, 'M16 44.4 C32 37 48 34 65 34 C82 34 98 37 114 44.4', 1.6, '#c89a40');
  for (let i = 0; i < 9; i++) bead(x, 24 + i * 10.2, 42 - sin((i / 8) * Math.PI) * 7.6, 1.2, GOLD);
  yield;
  /* o emblema dourado: três folhas */
  bead(x, 65, 23, 7.4, ['#3c2408', '#7a5418', '#c8942c', '#f4cc6c']);
  for (let k = 0; k < 3; k++) {
    const a = (k / 3) * TAU - Math.PI / 2;
    x.fillStyle = '#3c2408';
    x.beginPath();
    x.ellipse(65 + Math.cos(a) * 3.4, 23 + sin(a) * 3.4, 2.7, 2.1, a, 0, TAU);
    x.fill();
  }
  bead(x, 65, 5.8, 2.6, GOLD);
  cord(x, 'M42 42 C40 60 44 86 62 95', 2.2, '#e4dac2', '#7c705a');
  cord(x, 'M88 42 C91 60 86 86 68 95', 2.2, '#e4dac2', '#7c705a');
  bead(x, 65, 95.6, 2.2, ['#7c705a', '#b0a48a', '#e4dac2', '#ffffff']);
  /* uma gota de suor */
  bead(x, 88.6, 52, 1.7, ['#5c94c0', '#a8d4f0', '#e4f6ff', '#ffffff']);
}

export const CITY_SITTERS: Record<CityId, Sitter> = {
  captain: { back: ['#1c1226', '#8c5a5c'], paint: captain },
  monk: { back: ['#2a1a12', '#d09a4c'], paint: monk },
  cook: { back: ['#3a1a10', '#e09a50'], paint: cook },
  bard: { back: ['#1c1a3c', '#c884b0'], paint: bard },
  gardener: { back: ['#14261a', '#8cb868'], paint: gardener },
  guard: { back: ['#121a2a', '#6c8cb4'], paint: guard },
};
