import { abs, cl, ctxOf, floor, hash, sheet, sin, type Ctx } from '../art/util';
import {
  DARK,
  INK,
  OAK,
  PALE,
  R,
  cloud,
  form,
  glow,
  rim,
  shadow,
  tone,
  turned,
  wood,
  type Tones,
} from './draw';
import { embers, houseMap, type Prop } from './house';

/** DENTRO DA CASINHA: um cômodo só, com o braseiro no meio. */
const FLOOR = 234;
/** o chão termina em FLOOR; a folga embaixo deixa as pessoas acima da caixa de fala */
export const ROOM = { w: 320, h: 336 };
/** as brasas; e onde cada um se senta */
export const FIRE = { x: 160, y: 176 };
export const SEAT = { hero: { x: 241, y: 188 }, host: { x: 86, y: 188 } };
/** diferença entre o braseiro da nossa casa, de onde vem o desenho, e o daqui */
const SHIFT = { x: -464, y: -116 };

const CLAY: Tones = ['#3a2a24', '#513c2f', '#6a503d', '#82664d', '#9a7d5f'];
const IRON: Tones = ['#17141b', '#26232c', '#3b3843', '#5a5664', '#8d8998'];
const STRAW: Tones = ['#4f3a1e', '#6e522c', '#8c6c3c', '#a98a52', '#c9ad74'];
const POT: Tones = ['#231a1c', '#3a2a28', '#54403a', '#745a4c', '#98785f'];
const WHITE: Tones = ['#77706a', '#989084', '#b8af9c', '#d3cab4'];
const BLUE: Tones = ['#17242f', '#263a48', '#3b5563', '#5d7a85', '#93a9ab'];
const GREEN: Tones = ['#2c3a2a', '#425236', '#5e6e42', '#829058'];

function* build(): Generator<void> {
  const { w } = ROOM,
    c = sheet(ROOM.w, ROOM.h),
    x = ctxOf(c);
  R(x, '#0c080b', 0, 0, w, ROOM.h);
  for (let j = 0; j < 9; j++) {
    let X = 16 - floor(hash(j, 5) * 50);
    for (let i = 0; X < w - 16; i++) {
      const long = 64 + floor(hash(i, j + 3) * 50),
        a = Math.max(16, X),
        b = Math.min(w - 16, X + long);
      if (b > a) {
        wood(
          x,
          a,
          90 + j * 16,
          b - a,
          16,
          i % 2 ? OAK : ['#2f1e19', '#432b21', '#573929', '#6c4a35', '#876146'],
          i + j * 5,
        );
        R(x, '#24130f', b - 1, 90 + j * 16, 1, 16);
      }
      X += long;
    }
  }
  yield;
  /* esteira de palha em volta do fogo */
  form(x, 48, 116, 224, 104, STRAW, (u, v, i, j) =>
    cl(
      0.56 +
        ((floor(i / 3) + floor(j / 3)) % 2 ? 0.1 : -0.06) +
        (hash(i, j) - 0.5) * 0.12 -
        (abs(u) > 0.965 || abs(v - 0.5) > 0.47 ? 0.34 : 0),
      0,
      0.99,
    ),
  );
  x.drawImage(houseMap(), 574, 250, 100, 68, 574 + SHIFT.x, 250 + SHIFT.y, 100, 68);

  yield;

  /* parede do fundo, de barro */
  for (let j = 14; j < 90; j++) {
    if (j % 8 === 0) yield;
    for (let i = 16; i < w - 16; i++)
      R(
        x,
        tone(
          CLAY,
          cl(
            0.56 +
              (cloud(i, j, 15, 4) - 0.5) * 0.5 +
              (hash(i, j) - 0.5) * 0.12 -
              (j < 32 ? (32 - j) * 0.02 : 0),
            0,
            0.99,
          ),
          i,
          j,
        ),
        i,
        j,
        1,
        1,
      );
  }
  for (let i = 0; i < 24; i++) wood(x, 16 + i * 12, 72, 12, 18, DARK, i);
  wood(x, 16, 68, w - 32, 5, OAK, 2);

  /* janela de treliça com o amanhecer */
  R(x, INK, 129, 24, 62, 40);
  for (let j = 0; j < 36; j++)
    for (let i = 0; i < 58; i++) {
      const hill = 21 - sin(i * 0.11 + 0.6) * 9 - sin(i * 0.31) * 2;
      R(
        x,
        j > hill
          ? tone(['#4a4a66', '#646280', '#8a7f98'], 1 - (j - hill) / 22, i, j)
          : tone(['#d98a68', '#efb07c', '#f7d6a0', '#fbeec8'], 1 - j / 30, i, j),
        131 + i,
        26 + j,
        1,
        1,
      );
    }
  for (let i = 0; i < 6; i++) wood(x, 131 + i * 11, 26, 3, 36, DARK, i);
  wood(x, 129, 42, 62, 3, OAK, 4);
  wood(x, 125, 62, 70, 5, OAK, 5);
  rim(x, 125, 62, 70, 5);

  yield;

  /* prateleiras com louça */
  for (const y of [38, 58]) {
    wood(x, 28, y, 82, 5, OAK, y);
    rim(x, 28, y, 82, 5);
    R(x, 'rgba(20,8,10,.4)', 29, y + 6, 80, 3);
  }
  [WHITE, BLUE, POT, WHITE, GREEN].forEach((T, i) => {
    turned(x, 38 + i * 15, 27 + (i % 2) * 2, 12, 10 - (i % 2) * 2, T, (v) =>
      i % 2 ? 1 - v * v * 0.5 : 0.6 + 0.4 * sin(v * 3),
    );
    turned(x, 38 + i * 15, 50, 11, 7, [BLUE, WHITE, POT, BLUE, WHITE][i]!, (v) => 1 - v * v * 0.5);
  });

  /* nabos, ervas e chapéu de palha na parede */
  R(x, '#b9935a', 206, 24, 52, 1);
  for (let i = 0; i < 5; i++) {
    const X = 210 + i * 11;
    R(x, '#b9935a', X, 25, 1, 5);
    for (const a of [-3, 0, 2]) R(x, GREEN[a ? 1 : 3]!, X + a, 29, 2, i % 2 ? 6 : 12);
    if (i % 2) turned(x, X + 0.5, 35, 8, 20, WHITE, (v) => 0.95 * (1 - v ** 3 * 0.85));
  }
  form(x, 264, 26, 36, 20, STRAW, (u, v, i, j) =>
    v < abs(u) * 0.86 || v > 1 - u * u * 0.1
      ? -1
      : cl(0.8 - v * 0.35 - u * 0.2 + ((i + j) % 4 === 0 ? -0.14 : 0), 0, 0.99),
  );

  for (const X of [16, 114, 198, 296]) {
    wood(x, X, 14, 8, 78, OAK, X);
    rim(x, X, 14, 8, 77);
  }
  wood(x, 0, 0, w, 14, DARK, 1);
  R(x, INK, 0, 14, w, 1);
  for (let j = 0; j < 14; j++)
    R(x, `rgba(22,8,20,${(0.44 * (1 - j / 14)).toFixed(2)})`, 16, 90 + j, w - 32, 1);

  yield;

  /* paredes dos lados e da frente, vistas por cima, com a porta por onde se entra */
  for (const X of [0, w - 16]) {
    wood(x, X, 0, 16, FLOOR + 16, DARK, X + 1);
    rim(x, X, 0, 16, FLOOR + 16);
  }
  wood(x, 0, FLOOR, 142, 16, DARK, 8);
  wood(x, 178, FLOOR, 142, 16, DARK, 9);
  for (const X of [0, 178]) rim(x, X, FLOOR, 142, 16);
  wood(x, 142, FLOOR, 36, 16, PALE, 3);
  base = c;
}
let base: HTMLCanvasElement | undefined;
let building: Generator<void> | undefined;
export function stepRoom(): boolean {
  if (!base) (building ??= build()).next();
  return !!base;
}
export function roomMap(): HTMLCanvasElement {
  while (!stepRoom());
  return base!;
}

const PIECES: [number, [number, number, number, number], (x: Ctx) => void][] = [
  [
    /* pote grande de água, com concha */
    116,
    [18, 66, 52, 56],
    (x) => {
      shadow(x, 44, 114, 19, 5);
      turned(x, 42, 76, 36, 40, POT, (v) => (v < 0.1 ? 0.8 : 0.72 + 0.28 * sin(v * 3)));
      R(x, INK, 28, 75, 28, 7);
      R(x, '#3f7fa8', 29, 76, 26, 5);
      R(x, '#a8dcec', 33, 77, 10, 1);
      for (let k = 0; k < 13; k++) R(x, PALE[k % 2 ? 3 : 2]!, 45 + k * 0.6, 77 - k, 2, 1);
    },
  ],
  [
    /* baú com ferragens e uma flor seca em cima */
    118,
    [242, 58, 62, 66],
    (x) => {
      shadow(x, 274, 117, 28, 5);
      wood(x, 248, 84, 48, 12, OAK, 5);
      wood(x, 248, 96, 48, 20, DARK, 6);
      rim(x, 248, 84, 48, 32);
      R(x, INK, 248, 96, 48, 1);
      for (const a of [252, 288]) R(x, IRON[3]!, a, 96, 3, 20);
      R(x, IRON[4]!, 269, 101, 7, 6);
      turned(x, 260, 71, 11, 15, BLUE, (v) => (v < 0.2 ? 0.55 : 0.55 + 0.42 * sin((v - 0.1) * 3.2)));
      for (let i = 0; i < 7; i++) R(x, i % 2 ? '#c98a93' : '#a98a52', 254 + i * 2, 60 + ((i * 5) % 9), 2, 3);
    },
  ],
  [
    /* cama dobrada */
    230,
    [250, 192, 52, 42],
    (x) => {
      shadow(x, 278, 229, 24, 5);
      for (const [j, T] of [
        [16, ['#6d6460', '#9c9084', '#c6baa8', '#e4dac8']],
        [8, ['#2a2036', '#463856', '#665676', '#8a7a98']],
        [0, ['#6d6460', '#9c9084', '#c6baa8', '#e4dac8']],
      ] as [number, Tones][])
        form(x, 256, 198 + j, 42, 13, T, (u, v) =>
          abs(u) ** 8 + abs(v * 2 - 1) ** 6 > 1 ? -1 : 0.9 - v * 0.6,
        );
    },
  ],
  [
    /* cesto com lenha */
    228,
    [18, 184, 50, 48],
    (x) => {
      shadow(x, 42, 227, 20, 5);
      for (let i = 0; i < 5; i++) wood(x, 28 + i * 6, 188 + ((i * 3) % 7), 5, 22, i % 2 ? PALE : OAK, i);
      form(x, 24, 204, 38, 22, STRAW, (u, v, i, j) =>
        abs(u) > 1 - v * 0.18
          ? -1
          : cl(0.7 - u * 0.25 - v * 0.2 + ((floor(i / 4) + floor(j / 4)) % 2 ? 0.1 : -0.1), 0, 0.99),
      );
    },
  ],
  [
    /* panela pendurada sobre o fogo */
    178,
    [134, 88, 54, 84],
    (x) => {
      R(x, INK, 159, 88, 3, 52);
      R(x, '#8d8998', 160, 88, 1, 52);
      for (let a = -15; a <= 15; a++) R(x, INK, 160 + a, 150 - Math.sqrt(225 - a * a) * 0.72, 2, 2);
      turned(x, 160, 148, 38, 21, IRON, (v) => (v < 0.14 ? 1 : 0.94 - (v - 0.14) ** 2 * 0.6));
      form(x, 145, 146, 30, 7, ['#8a6a3c', '#b89456', '#dcc084'], (u, v) =>
        u * u + (v * 2 - 1) ** 2 > 1 ? -1 : 0.8 - v * 0.4,
      );
      for (const [a, b] of [
        [-8, 149],
        [2, 148],
        [7, 150],
      ] as const)
        R(x, a > 5 ? '#6e8a4c' : '#f2ead6', 160 + a, b, 4, 1);
    },
  ],
];
const kept: (HTMLCanvasElement | undefined)[] = [];
export const ROOM_PROPS: Prop[] = PIECES.map(([line, [X, Y, w, h], paint], i) => ({
  base: line,
  draw: (x) => {
    let c = kept[i];
    if (!c) {
      kept[i] = c = sheet(w, h);
      const q = ctxOf(c);
      q.translate(-X, -Y);
      paint(q);
    }
    x.drawImage(c, X, Y);
  },
}));

/** brasas e luz do fogo, por baixo das pessoas */
export function roomFire(x: Ctx, t: number): void {
  x.save();
  x.translate(SHIFT.x, SHIFT.y);
  embers(x, t);
  x.restore();
}
/** por cima da penumbra: o brilho do fogo, o feixe da janela e o vapor da panela */
export function roomAir(x: Ctx, t: number): void {
  const f = 0.05 * sin(t * 9) + 0.04 * sin(t * 15.3);
  glow(x, FIRE.x, FIRE.y - 4, 118, '255,126,48', 0.34 + f);
  x.save();
  x.globalCompositeOperation = 'screen';
  x.fillStyle = 'rgba(255,206,150,.1)';
  x.beginPath();
  for (const [X, Y] of [
    [131, 28],
    [189, 28],
    [240, 214],
    [150, 214],
  ] as const)
    x.lineTo(X, Y);
  x.fill();
  x.restore();
  for (let i = 0; i < 8; i++) {
    const u = (t * 0.24 + i / 8) % 1,
      r = floor(2 + u * 8);
    x.fillStyle = `rgba(255,246,236,${(0.3 * sin(u * 3.14)).toFixed(2)})`;
    x.fillRect(floor(FIRE.x + sin(u * 5 + i * 1.7) * 7) - r, floor(146 - u * 50) - (r >> 1), r * 2, r);
  }
  for (let i = 0; i < 16; i++) {
    const u = (t * 0.05 + hash(i, 1)) % 1;
    x.fillStyle = `rgba(255,236,200,${(0.7 * sin(u * 3.14)).toFixed(2)})`;
    x.fillRect(floor(140 + hash(i, 2) * 60 + u * 40 + sin(t + i) * 4), floor(44 + u * 150), 1, 1);
  }
}

/** tigela na mão, com o meio da boca em (X, Y); hot: com vapor */
export function bowl(x: Ctx, X: number, Y: number, t: number, hot: boolean): void {
  turned(x, X, Y, 12, 7, hot ? POT : BLUE, (v) => 1 - v * v * 0.5);
  R(x, hot ? '#dcc084' : '#a8dcec', X - 4, Y, 8, 1);
  if (!hot) return;
  for (let i = 0; i < 3; i++) {
    const u = (t * 0.6 + i / 3) % 1;
    x.fillStyle = `rgba(255,248,240,${(0.5 * sin(u * 3.14)).toFixed(2)})`;
    x.fillRect(floor(X - 2 + i * 2 + sin(u * 6 + i) * 2), floor(Y - 3 - u * 11), 2, 2);
  }
}

/** o pano que cobria o braço: cai de (X, Y) até o chão, em ground; u: de 0 a 1 */
export function fallenCloth(x: Ctx, X: number, Y: number, ground: number, u: number): void {
  const y = Y + (ground - Y) * u * u,
    flat = u >= 1;
  for (let i = 0; i < 9; i++) {
    const a = flat ? X - 9 + i * 2 : X + sin(i * 0.8 + u * 9) * 4,
      b = flat ? y - 2 + sin(i * 1.3) * 1.4 : y - i * 2;
    R(x, INK, a - 1, b - 1, 5, 4);
  }
  for (let i = 0; i < 9; i++) {
    const a = flat ? X - 9 + i * 2 : X + sin(i * 0.8 + u * 9) * 4,
      b = flat ? y - 2 + sin(i * 1.3) * 1.4 : y - i * 2;
    R(x, i % 3 ? '#d6cab0' : '#a4957e', a, b, 3, 2);
  }
}
