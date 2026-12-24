import { TAU, abs, cl, cos, ctxOf, floor, hash, lerp, max, min, sheet, sin, type Ctx } from '../art/util';
import { copy } from './beasts';
import { R, glow, shadow } from './draw';
import {
  BLOOD,
  SMOKE,
  SOUL,
  bolt,
  cracks,
  crescent,
  dustRing,
  enso,
  rocks,
  sparks,
  swoosh,
  type Paint,
} from './brush';
import { brush, crisp } from './people';

/*
 * O YURAI-CHEFE: um general de armadura queimada, com máscara de osso, chifres de ouro e uma espada enorme.
 * Na segunda fase a armadura e a máscara se partem, e o fogo de dentro toma conta. Mude aqui as cores e as poses.
 */
export type Phase = 1 | 2;
export type Move =
  | 'walk'
  /** corte de cima para baixo, e a volta dele, de baixo para cima */
  | 'wind'
  | 'cut'
  | 'rewind'
  | 'uncut'
  /** salto esmagador */
  | 'crouch'
  | 'air'
  | 'land'
  /** a espada cravada no chão */
  | 'raise'
  | 'plant'
  | 'roar'
  | 'hurt'
  | 'kneel';

const C = {
  o: '#0d0609',
  a: '#1b151f',
  A: '#322a38',
  s: '#5c5064',
  S: '#8f8298',
  r: '#54101a',
  R: '#961d22',
  e: '#d2452c',
  g: '#74461a',
  G: '#c4882c',
  Y: '#ffd368',
  m: '#eadbbd',
  M: '#ab9070',
  w: '#d9d4de',
  W: '#8d859b',
  k: '#3c0c14',
  K: '#701a20',
  f: '#ff7a34',
  F: '#ffc45c',
  v: '#fff3cc',
  p: '#33183f',
  P: '#542a63',
};
/** folha no tamanho 1, onde ficam os pés nela e quanto ela cresce */
const W = 160,
  H = 112,
  CX = 78,
  FOOT = 100;
const SIZE = 1.9;
/** quadros de uma passada e de cada movimento */
const BEATS = 12;
const STEPS = 6;
/** comprimento da lâmina */
const BLADE = 37;

type At = readonly [number, number];
interface Pose {
  hip: At;
  chest: At;
  head: At;
  /** a mão da espada e a outra */
  hand: At;
  off: At;
  /** para onde a lâmina aponta, em radianos: 0 à frente, negativo para cima */
  sword: number;
  /** pés: quanto à frente, e quanto fora do chão */
  near: At;
  far: At;
  /** boca aberta */
  gape: number;
}
const pose = (o: Partial<Pose>): Pose => ({
  ...{ hip: [0, -23], chest: [2, -38], head: [6, -50], hand: [12, -25], off: [11, -28] },
  ...{ sword: -3.5, near: [-7, 0], far: [8, 0], gape: 0 },
  ...o,
});
/** de pé, com as pernas quase esticadas */
const TALL = 4.5;
const up = ([a, b]: At): At => [a, b - TALL];
const tall = (o: Partial<Pose>): Pose => {
  const p = pose(o);
  return { ...p, hip: up(p.hip), chest: up(p.chest), head: up(p.head), hand: up(p.hand), off: up(p.off) };
};
const REST = tall({});
const POSES = {
  wind: tall({
    hip: [-3, -23],
    chest: [-4, -38],
    head: [-1, -50],
    hand: [-7, -51],
    off: [-2, -49],
    sword: -2.3,
    near: [-12, 0],
    gape: 0.5,
  }),
  cut: tall({
    hip: [5, -21],
    chest: [10, -34],
    head: [16, -45],
    hand: [25, -25],
    off: [21, -27],
    sword: 0.3,
    near: [-12, 0],
    far: [17, 0],
    gape: 1,
  }),
  rewind: pose({
    hip: [3, -20],
    chest: [6, -32],
    head: [12, -43],
    hand: [14, -17],
    off: [12, -20],
    sword: 1.1,
    near: [-11, 0],
    far: [15, 0],
    gape: 0.4,
  }),
  uncut: tall({
    hip: [5, -23],
    chest: [8, -38],
    head: [13, -50],
    hand: [21, -48],
    off: [18, -46],
    sword: -1.1,
    near: [-10, 0],
    far: [16, 0],
    gape: 1,
  }),
  crouch: pose({
    hip: [-2, -16],
    chest: [1, -30],
    head: [7, -41],
    hand: [-6, -25],
    off: [2, -24],
    sword: -3.3,
    near: [-10, 0],
    far: [11, 0],
    gape: 0.3,
  }),
  air: pose({
    hip: [0, -27],
    chest: [3, -42],
    head: [8, -53],
    hand: [1, -62],
    off: [5, -60],
    sword: -2,
    near: [-11, 7],
    far: [8, 11],
    gape: 1,
  }),
  land: pose({
    hip: [1, -15],
    chest: [8, -27],
    head: [16, -37],
    hand: [25, -13],
    off: [21, -15],
    sword: 0.2,
    near: [-13, 0],
    far: [14, 0],
    gape: 0.8,
  }),
  raise: pose({
    hip: [0, -24],
    chest: [2, -40],
    head: [5, -52],
    hand: [12, -62],
    off: [15, -59],
    sword: 1.57,
    gape: 0.6,
  }),
  plant: pose({
    hip: [2, -20],
    chest: [7, -34],
    head: [13, -44],
    hand: [21, -35],
    off: [24, -33],
    sword: 1.57,
    near: [-9, 0],
    far: [13, 0],
    gape: 1,
  }),
  roar: tall({
    hip: [-1, -24],
    chest: [-2, -40],
    head: [0, -53],
    hand: [-14, -33],
    off: [19, -38],
    sword: 2.5,
    near: [-10, 0],
    far: [11, 0],
    gape: 1,
  }),
  hurt: tall({
    hip: [-3, -21],
    chest: [-6, -34],
    head: [-5, -45],
    hand: [3, -21],
    off: [9, -25],
    sword: -3.5,
    near: [-12, 0],
    far: [7, 0],
    gape: 0.7,
  }),
  kneel: pose({
    hip: [-3, -13],
    chest: [3, -27],
    head: [10, -36],
    hand: [18, -34],
    off: [20, -31],
    sword: 1.57,
    near: [-15, 0],
    far: [9, 0],
  }),
} satisfies Record<string, Pose>;
/** de que pose para que pose cada movimento vai */
const PATHS: Record<Exclude<Move, 'walk'>, readonly [Pose, Pose]> = {
  wind: [REST, POSES.wind],
  cut: [POSES.wind, POSES.cut],
  rewind: [POSES.cut, POSES.rewind],
  uncut: [POSES.rewind, POSES.uncut],
  crouch: [REST, POSES.crouch],
  air: [POSES.crouch, POSES.air],
  land: [POSES.air, POSES.land],
  raise: [REST, POSES.raise],
  plant: [POSES.raise, POSES.plant],
  roar: [REST, POSES.roar],
  hurt: [REST, POSES.hurt],
  kneel: [POSES.hurt, POSES.kneel],
};
const between = (a: At, b: At, u: number): At => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];

/** o corpo num quadro: f é o quadro da passada, ou a parte do movimento */
function posed(move: Move, f: number): Pose {
  if (move === 'walk') {
    const ph = (f / BEATS) * TAU,
      bob = sin(ph * 2) * 0.8,
      foot = (a: number): At => [cos(a) * 9 + 1, max(0, sin(a)) * 4.5];
    return tall({
      hip: [0, -23 + bob],
      chest: [2.5, -38 + bob],
      head: [7, -50 + bob * 0.7],
      hand: [12 + sin(ph) * 1.6, -25 + bob],
      off: [11 - sin(ph) * 2, -28 + bob],
      sword: -3.5 + sin(ph) * 0.06,
      near: foot(ph),
      far: foot(ph + Math.PI),
    });
  }
  const [a, b] = PATHS[move],
    u = f / (STEPS - 1),
    k = u * u * (3 - 2 * u);
  return {
    hip: between(a.hip, b.hip, k),
    chest: between(a.chest, b.chest, k),
    head: between(a.head, b.head, k),
    hand: between(a.hand, b.hand, k),
    off: between(a.off, b.off, k),
    sword: lerp(a.sword, b.sword, k),
    near: between(a.near, b.near, k),
    far: between(a.far, b.far, k),
    gape: lerp(a.gape, b.gape, k),
  };
}

/** a junta entre dois pontos, com ossos de tamanho m e n, dobrada para o lado side */
function joint(a: At, b: At, m: number, n: number, side: number): At {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    d = cl(Math.hypot(dx, dy), 1, m + n - 0.2),
    along = (m * m - n * n + d * d) / (2 * d),
    out = Math.sqrt(max(0, m * m - along * along)) * side;
  return [a[0] + (dx / d) * along - (dy / d) * out, a[1] + (dy / d) * along + (dx / d) * out];
}

function build(phase: Phase, move: Move, f: number): HTMLCanvasElement {
  const c = sheet(W * SIZE, H * SIZE),
    x = ctxOf(c),
    { E, P, limb } = brush(() => x, C),
    q = posed(move, f),
    { hip, chest, head, hand, off } = q,
    wild = phase === 2,
    ph = (f / (move === 'walk' ? BEATS : STEPS)) * TAU;
  x.scale(SIZE, SIZE);
  x.translate(CX, FOOT);

  /* ---------- a capa rasgada e a juba, atrás de tudo ---------- */
  const [cx, cy] = chest,
    [hx, hy] = hip;
  for (let i = 0; i < 7; i++) {
    const w = sin(ph + i * 0.8) * 2.4,
      X = cx - 5 - i * 1.7,
      end = hx - 13 - i * 2.4 + w,
      low = hy + 17 - (i % 3) * 5 - i * 0.6;
    P(i % 2 ? 'p' : 'P', [X + 4, cy - 5 + i], [X - 2, cy - 3 + i], [end - 2, low], [end + 2.6, low - 4]);
    if (i % 2) limb('r', X, cy + i, 0.6, end, low - 4, 0.4);
  }

  /* ---------- pernas: calças largas, joelheiras e grevas ---------- */
  const leg = (near: boolean) => {
    const [fx, up] = near ? q.near : q.far,
      from: At = [hx + (near ? -2 : 3), hy + 1],
      to: At = [fx, -4 - up],
      bend = joint(from, to, 12.5, 11.5, -1),
      /* o joelho nunca passa do chão */
      k: At = [bend[0], Math.min(bend[1], -4 - up)];
    limb(near ? 'P' : 'p', from[0], from[1], 6, k[0], k[1], 4.8);
    if (near) limb('p', from[0] + 2, from[1] + 2, 1.2, k[0] + 1.6, k[1], 0.8);
    limb(near ? 'A' : 'a', k[0], k[1], 3.8, to[0], to[1], 2.9);
    if (near) {
      limb('s', k[0] + 1, k[1] + 1, 0.8, to[0] + 0.8, to[1], 0.6);
      limb('R', k[0] - 2, k[1] + 5, 0.7, k[0] + 2.6, k[1] + 5.4, 0.7);
    }
    E(near ? 'R' : 'r', k[0] + 1, k[1], 3.6, 3.4);
    if (near) E('G', k[0] + 1.6, k[1] - 0.4, 1.7, 1.6);
    /* bota com garras */
    limb(near ? 'A' : 'a', to[0] - 1.6, -2.4 - up, 2.4, to[0] + 4, -1.6 - up, 1.8);
    for (const s of [0, 2])
      limb(near ? 'm' : 'M', to[0] + 3 + s, -2.2 - up, 1, to[0] + 6.6 + s, -0.6 - up, 0.4);
  };
  leg(false);

  /* ---------- a espada ---------- */
  const [gx, gy] = hand,
    ux = cos(q.sword),
    uy = sin(q.sword),
    /* um ponto da espada: along no comprimento, side na largura; a lâmina é levemente curva */
    on = (along: number, side: number): [number, number] => {
      const bend = -((along / BLADE) ** 2) * 4 + side;
      return [gx + ux * along - uy * bend, gy + uy * along + ux * bend];
    };
  const sword = () => {
    limb('r', ...on(-9, 0), 1.5, ...on(3, 0), 1.5);
    for (const i of [-7, -4, -1]) limb('G', ...on(i, -1.4), 0.5, ...on(i + 1.4, 1.4), 0.5);
    /* guarda */
    limb('G', ...on(4, -4.4), 1.3, ...on(4, 4.4), 1.3);
    limb('Y', ...on(4.4, -3), 0.5, ...on(4.4, 2), 0.5);
    const edge = (side: number) => [6, 14, 22, 30].map((i) => on(i, side));
    P(wild ? 'K' : 'a', ...edge(-2.6), on(BLADE, 0.6), ...edge(2.6).reverse());
    P(wild ? 'f' : 's', ...edge(-0.2), on(BLADE - 1, 0.6), ...edge(2.4).reverse());
    P(wild ? 'v' : 'S', ...edge(1.2), on(BLADE - 1.4, 0.7), ...edge(2.4).reverse());
    /* lascas no gume e, na segunda fase, línguas de fogo */
    if (!wild) for (const i of [12, 19, 27]) limb('e', ...on(i, -1.6), 0.6, ...on(i + 4, -1), 0.4);
    else
      for (let i = 0; i < 8; i++) {
        const a = 7 + i * 3.8,
          up = 3 + hash(i, f + 3) * 4.6;
        P(i % 2 ? 'f' : 'F', on(a - 1.8, -2.2), on(a - 2.6, -2.4 - up), on(a + 1.6, -2.2));
      }
  };

  /* ---------- braços: o de trás, e os dois de fogo da segunda fase ---------- */
  const shoulder = (near: boolean): At => [cx + (near ? -1.5 : 4), cy - 3.5];
  const arm = (near: boolean) => {
    const s = shoulder(near),
      h = near ? hand : off,
      e = joint(s, h, 11.5, 11.5, 1),
      bare = wild && near;
    limb(bare ? 'K' : near ? 'R' : 'r', s[0], s[1], 4.2, e[0], e[1], 3.4);
    limb(bare ? 'K' : near ? 'A' : 'a', e[0], e[1], 3.4, h[0], h[1], 2.6);
    if (bare) {
      limb('f', s[0], s[1] + 1, 0.8, e[0], e[1], 0.6);
      limb('F', e[0], e[1], 0.6, h[0], h[1], 0.5);
      limb('e', s[0] - 1.6, s[1], 0.7, e[0] - 1.6, e[1], 0.6);
    } else if (near) {
      limb('s', e[0], e[1] - 1, 0.8, h[0], h[1] - 0.8, 0.6);
      limb(
        'G',
        lerp(e[0], h[0], 0.7) - 1.6,
        lerp(e[1], h[1], 0.7) - 2,
        0.7,
        lerp(e[0], h[0], 0.7) + 1.6,
        lerp(e[1], h[1], 0.7) + 2,
        0.7,
      );
    }
    E(near ? 'K' : 'k', h[0], h[1], 3, 2.8);
    for (const i of [-1.4, 0.4, 2])
      limb(
        near ? 'm' : 'M',
        h[0] + ux * i,
        h[1] + uy * i,
        0.9,
        h[0] + ux * i + 1.4,
        h[1] + uy * i + 2.4,
        0.4,
      );
  };
  if (wild) {
    for (const s of [0, 1]) {
      const w = sin(ph + s * 2) * 2,
        from: At = [cx - 4, cy - 6 + s * 5],
        e: At = [cx - 17 + s * 2, cy - 17 + s * 14 + w],
        h: At = [cx - 13 - s * 9 + w, cy - 31 + s * 25];
      limb('e', from[0], from[1], 2.6, e[0], e[1], 2.2);
      limb('f', from[0], from[1], 1.4, e[0], e[1], 1.2);
      limb('e', e[0], e[1], 2.2, h[0], h[1], 1.7);
      limb('F', e[0], e[1], 1, h[0], h[1], 0.8);
      for (const a of [-0.6, 0, 0.6])
        limb('F', h[0], h[1], 1, h[0] + cos(-1.7 - s * 1.1 + a) * 7, h[1] + sin(-1.7 - s * 1.1 + a) * 7, 0.3);
    }
  }
  arm(false);
  leg(true);

  /* ---------- saiote de placas ---------- */
  for (let i = 0; i < 4; i++) {
    const X = hx - 7.5 + i * 4.4,
      sway = sin(ph + i) * 0.7 + (i - 1.5) * 0.8,
      broken = wild && i === 2;
    for (let j = 0; j < (broken ? 1 : 3); j++) {
      const Y = hy - 2 + j * 4,
        o = (sway * (j + 1)) / 3;
      P(
        j % 2 ? 'R' : 'A',
        [X + o, Y],
        [X + 4.2 + o, Y],
        [X + 4.6 + o * 1.4, Y + 3.8],
        [X - 0.4 + o * 1.4, Y + 3.8],
      );
      limb(j === 2 ? 'G' : 'e', X + o, Y + 3.3, 0.45, X + 4.2 + o, Y + 3.3, 0.45);
    }
  }
  /* ---------- tronco: couraça com fileiras de cordões ---------- */
  limb('a', hx, hy, 7, cx, cy, 9.6);
  E('a', cx, cy - 1, 10, 8);
  for (let j = 0; j < 5; j++) {
    const u = j / 4,
      X = lerp(cx, hx, u),
      Y = lerp(cy - 4, hy - 3, u),
      w = lerp(8.6, 6.4, u);
    limb(j % 2 ? 'R' : 'A', X - w + 1, Y, 1.4, X + w, Y + 0.6, 1.4);
    limb('s', X + w * 0.1, Y - 1, 0.4, X + w * 0.8, Y - 0.6, 0.4);
    for (let i = 0; i < 5; i++)
      limb('e', X - w + 2.4 + i * 3.2, Y + 0.6, 0.4, X - w + 3.4 + i * 3.2, Y + 2.2, 0.4);
  }
  /* cinto de corda, com o nó de ouro */
  limb('g', hx - 7, hy - 2.6, 1.6, hx + 7.4, hy - 2, 1.6);
  limb('Y', hx - 6, hy - 3.2, 0.5, hx + 6, hy - 2.6, 0.5);
  E('G', hx + 3, hy - 2.2, 2.6, 2.4);
  E('Y', hx + 2.6, hy - 2.8, 1, 0.9);
  if (wild) {
    /* a couraça partida, com o fogo à mostra */
    P(
      'k',
      [cx + 1, cy - 8],
      [cx + 8, cy - 5],
      [cx + 7, cy + 2],
      [cx + 3, cy + 9],
      [cx, cy + 3],
      [cx - 3, cy - 1],
    );
    P('f', [cx + 2.4, cy - 5], [cx + 6.4, cy - 3], [cx + 5, cy + 1], [cx + 2.8, cy + 6], [cx + 1.4, cy + 1]);
    P('v', [cx + 3, cy - 3], [cx + 5, cy - 2], [cx + 3.6, cy + 2]);
    for (const [a, b] of [
      [-7, 2],
      [-5, 8],
      [8, 8],
      [-4, -9],
    ] as const)
      limb('f', cx + 2, cy, 0.7, cx + a, cy + b, 0.3);
  } else {
    /* brasão de ouro no peito */
    E('G', cx + 3.4, cy - 1, 3, 3);
    E('r', cx + 3.6, cy - 1, 1.9, 1.9);
    E('Y', cx + 2.6, cy - 2.4, 0.8, 0.7);
  }

  /* ---------- cabeça: juba, elmo, chifres e máscara ---------- */
  const [a, b] = head,
    open = q.gape * 3.2;
  limb('k', cx + 2, cy - 5, 4, a - 1, b + 2, 3.6);
  for (let i = 0; i < 11; i++) {
    const w = sin(ph + i * 0.9) * 1.8,
      long = 12 + ((i * 5) % 7) * 1.7,
      up = wild ? -8 - (i % 4) * 2.6 : i * 1.5,
      X = a - 4 - i * 0.5,
      Y = b - 4 + i * 0.95;
    P(
      wild ? (i % 3 ? (i % 2 ? 'f' : 'e') : 'F') : i % 2 ? 'W' : 'w',
      [X + 2.4, Y - 1.8],
      [X + 1.4, Y + 2.2],
      [X - long, Y + up + w],
    );
  }
  /* abas do elmo, em camadas */
  for (let j = 0; j < 3; j++) {
    P(
      j % 2 ? 'R' : 'A',
      [a - 6 - j * 1.2, b - 2 + j * 3],
      [a + 1, b - 1 + j * 2.4],
      [a, b + 2 + j * 2.4],
      [a - 8.4 - j * 1.4, b + 1.4 + j * 3],
    );
    limb('G', a - 8 - j * 1.4, b + 1.2 + j * 3, 0.45, a, b + 1.7 + j * 2.4, 0.45);
  }
  const horn = (dx: number, dark: boolean, whole: boolean) => {
    const T = dark ? ['g', 'g', 'G'] : ['G', 'Y', 'Y'],
      p: At[] = [
        [a + dx, b - 6],
        [a + dx + 7, b - 11],
        [a + dx + 9, b - 18],
        [a + dx + 5, b - 26],
      ];
    for (let i = 0; i < (whole ? 3 : 1); i++)
      limb(
        T[i ? 0 : 0] as 'G',
        p[i]![0],
        p[i]![1],
        2.3 - i * 0.6,
        p[i + 1]![0],
        p[i + 1]![1],
        [1.7, 1.1, 0.2][i]!,
      );
    for (let i = 0; i < (whole ? 3 : 1); i++)
      limb(T[1] as 'Y', p[i]![0] - 0.4, p[i]![1] - 0.6, 0.7, p[i + 1]![0] - 0.4, p[i + 1]![1], 0.3);
    if (!whole) limb('f', p[1]![0] - 1, p[1]![1] - 1, 0.7, p[1]![0] + 1, p[1]![1] + 1, 0.7);
  };
  horn(3.4, true, true);
  /* rosto por baixo da máscara */
  E('k', a + 2, b + 1, 6, 6);
  P('o', [a + 1, b + 3], [a + 8, b + 3], [a + 7, b + 6 + open], [a + 1.6, b + 5.6 + open]);
  if (open > 1.4) P(wild ? 'F' : 'e', [a + 2.6, b + 4.4], [a + 6.8, b + 4.4], [a + 6, b + 4.6 + open * 0.6]);
  /* queixo de osso, que se abre */
  P(
    'M',
    [a + 0.4, b + 4 + open * 0.6],
    [a + 7.6, b + 4.6 + open],
    [a + 6.4, b + 8 + open],
    [a + 2, b + 7.4 + open],
  );
  for (const i of [0, 1, 2])
    P(
      'm',
      [a + 2.6 + i * 1.7, b + 5 + open],
      [a + 4 + i * 1.7, b + 5 + open],
      [a + 3.3 + i * 1.7, b + 2.8 + open],
    );
  /* máscara de osso: testa franzida, maçã do rosto e presas */
  P(
    'm',
    [a - 1, b - 5],
    [a + 6.8, b - 5.4],
    [a + 9, b - 1],
    [a + 9.6, b + 2],
    [a + 7.8, b + 4],
    [a + 1, b + 4],
    [a - 1.6, b],
  );
  P('M', [a - 1, b - 1], [a + 2, b + 0.6], [a + 2.4, b + 4], [a, b + 3.4]);
  limb('R', a + 1, b + 1.6, 0.5, a + 4, b + 3, 0.5);
  limb('R', a + 3.4, b - 4.8, 0.6, a + 4.2, b - 2.6, 0.4);
  P('o', [a + 1.6, b - 2.4], [a + 7.6, b - 0.8], [a + 7, b + 1], [a + 2.6, b + 0.6]);
  P(wild ? 'v' : 'F', [a + 3, b - 1.2], [a + 6.8, b - 0.2], [a + 5.8, b + 0.6], [a + 3.6, b + 0.2]);
  for (const i of [0, 1, 2])
    P('m', [a + 3 + i * 2, b + 3.6], [a + 4.6 + i * 2, b + 3.6], [a + 3.8 + i * 2, b + 6.2]);
  if (wild) {
    /* metade da máscara caiu */
    P(
      'K',
      [a - 1.4, b - 5],
      [a + 3.4, b - 5.4],
      [a + 2, b - 2.4],
      [a + 3.6, b],
      [a + 1.6, b + 4.2],
      [a - 1.8, b + 2],
    );
    limb('f', a + 3.4, b - 5, 0.5, a + 2, b - 2.4, 0.5);
    limb('f', a + 2, b - 2.4, 0.5, a + 3.4, b, 0.5);
    limb('f', a + 3.4, b, 0.5, a + 1.6, b + 4, 0.5);
    E('v', a + 0.6, b - 0.8, 1.3, 1);
  }
  /* cúpula do elmo */
  P(
    'a',
    [a - 7, b - 3],
    [a - 6, b - 8],
    [a - 1.4, b - 11.6],
    [a + 4, b - 10.6],
    [a + 7.6, b - 7],
    [a + 8.4, b - 4.4],
  );
  P('A', [a - 4.6, b - 5], [a - 3.6, b - 8.6], [a, b - 10.6], [a + 3.4, b - 9.6], [a + 5.6, b - 6]);
  for (const i of [-3.6, 0, 3.4]) limb('s', a + i, b - 5, 0.4, a + i * 0.4 + 0.4, b - 10.6, 0.3);
  limb('G', a - 7.4, b - 3.6, 1, a + 9.4, b - 4.8, 1);
  limb('Y', a - 1, b - 4.4, 0.4, a + 9, b - 5.1, 0.4);
  horn(0, false, !wild);

  sword();
  arm(true);
  /* ---------- ombreira da frente ---------- */
  if (!wild) {
    const [sx, sy] = shoulder(true);
    for (let j = 0; j < 4; j++) {
      const Y = sy - 5 + j * 3.6,
        w = 5.4 + j * 0.5;
      P(j % 2 ? 'R' : 'A', [sx - w, Y + 0.6], [sx + w - 1, Y], [sx + w, Y + 3.4], [sx - w - 0.6, Y + 4]);
      limb(j === 3 ? 'G' : 'e', sx - w, Y + 3.4, 0.5, sx + w, Y + 2.8, 0.5);
    }
    limb('G', sx - 5.6, sy - 4.8, 0.8, sx + 5, sy - 5.4, 0.8);
  }
  crisp(c, C);
  return c;
}

/* ---------- os quadros prontos ---------- */
interface Drawn {
  c: HTMLCanvasElement;
  white?: HTMLCanvasElement;
  melt: HTMLCanvasElement[];
}
const cache = new Map<string, Drawn>();
function drawn(phase: Phase, move: Move, f: number): Drawn {
  const key = `${phase}${move}${f}`;
  let d = cache.get(key);
  if (!d) cache.set(key, (d = { c: build(phase, move, f), melt: [] }));
  return d;
}
/** etapas até se desfazer por completo */
const MELTS = 9;

export interface Stance {
  /** 1 olha para a direita, -1 para a esquerda */
  s: number;
  phase: Phase;
  move: Move;
  /** quanto do movimento já se fez, de 0 a 1; andando, a parte da passada */
  u: number;
  z?: number;
  white?: boolean;
  /** quanto já saiu do chão, e quanto já se desfez, de 0 a 1 */
  out?: number;
  melt?: number;
}
const frameOf = ({ move, u }: Stance): number =>
  move === 'walk' ? floor((((u % 1) + 1) % 1) * BEATS) % BEATS : Math.round(cl(u) * (STEPS - 1));

/** desenha o chefe com os pés em (X, Y) */
export function overlord(x: Ctx, X: number, Y: number, o: Stance): void {
  const { z = 0, out = 1, melt = 0 } = o,
    d = drawn(o.phase, o.move, frameOf(o)),
    { width: w, height: h } = d.c;
  let c = d.c;
  if (melt > 0) {
    /* vira cinza de cima para baixo */
    const n = Math.min(MELTS - 1, floor(melt * MELTS));
    c = d.melt[n] ??= copy(d.c, (q) => {
      for (let j = 0; j < h; j += 2)
        for (let i = 0; i < w; i += 2)
          if (hash(i, j) * 0.55 + (j / h) * 0.75 < ((n + 1) / MELTS) * 1.3) q.clearRect(i, j, 2, 2);
    });
  } else if (o.white)
    c = d.white ??= copy(d.c, (q) => {
      q.globalCompositeOperation = 'source-in';
      q.fillStyle = '#ffe9d2';
      q.fillRect(0, 0, w, h);
    });
  if (out > 0.3 && melt < 0.6) shadow(x, X, Y - 1, max(12, 32 - z * 0.12), max(4, 9 - z * 0.03), 0.42);
  x.save();
  x.translate(Math.round(X), Math.round(Y - z));
  if (out < 1) {
    x.beginPath();
    x.rect(-w, -h * 1.4, w * 2, h * 1.4);
    x.clip();
    x.translate(0, Math.round((1 - out) * 128));
  }
  x.scale(o.s, 1);
  x.drawImage(c, Math.round(-CX * SIZE), Math.round(-FOOT * SIZE));
  x.restore();
}

/** o fogo dos olhos, do peito e da espada, por cima da noite */
export function overlordAir(x: Ctx, X: number, Y: number, o: Stance, t: number): void {
  const { z = 0, out = 1, melt = 0, phase } = o;
  if (out < 1 || melt > 0.5) return;
  const q = posed(o.move, frameOf(o)),
    put = (a: number, b: number): [number, number] => [X + o.s * a * SIZE, Y - z + b * SIZE],
    [ex, ey] = put(q.head[0] + 5, q.head[1]),
    beat = 1 + 0.14 * sin(t * 7);
  glow(x, ex, ey, 13, '255,190,90', 0.6 * beat);
  R(x, '#fff3cc', ex - 2, ey - 1, 4, 2);
  /* o rastro dos olhos */
  for (let i = 1; i < 7; i++)
    R(x, `rgba(255,170,70,${0.5 - i * 0.07})`, ex - o.s * i * 3, ey - 1 - i * 0.5 + sin(t * 9 + i), 3, 1);
  if (phase === 1) return;
  const [cx, cy] = put(q.chest[0] + 3, q.chest[1]);
  glow(x, cx, cy, 44, '255,110,40', 0.42 * beat);
  for (const i of [14, 25, 36]) {
    const [a, b] = put(q.hand[0] + cos(q.sword) * i, q.hand[1] + sin(q.sword) * i);
    glow(x, a, b, 24, '255,130,50', 0.42 * beat);
  }
  /* brasas que sobem do corpo */
  for (let i = 0; i < 26; i++) {
    const u = (t * (0.5 + hash(i, 1) * 0.5) + hash(i, 2)) % 1;
    x.globalAlpha = 1 - u;
    R(
      x,
      i % 3 ? '#ff8a3c' : '#ffe08a',
      cx + (hash(i, 3) - 0.5) * 58 + sin(t * 3 + i) * 5,
      cy + 34 - u * 104,
      i % 4 ? 2 : 3,
      i % 4 ? 2 : 3,
    );
  }
  x.globalAlpha = 1;
}

const EMBER: Paint = ['255,243,204', '255,140,54', '178,38,20'];

/** o caminho da lâmina no ar; u de 0 a 1; up: de baixo para cima; wild: em chamas */
export function arc(x: Ctx, X: number, Y: number, s: number, u: number, up: boolean, wild: boolean): void {
  if (u >= 1) return;
  const from = up ? 1.25 : -2.3,
    to = up ? -1.4 : 0.6,
    go = min(1, u * 2.3),
    age = cl((u - 0.38) / 0.62),
    paint = wild ? EMBER : BLOOD;
  for (const [r, wide, seed] of [
    [88, 34, 3],
    [96, 6, 11],
  ] as const)
    swoosh(
      x,
      (q, v) => {
        const a = from + (to - from) * go * q;
        return [X + s * (14 + cos(a) * (r - v)), Y - 58 + sin(a) * (r - v) * 0.92];
      },
      { paint, long: abs(to - from) * go * r, wide, age, seed, lead: 0.7, ink: 0.95 },
    );
  const a = from + (to - from) * go,
    turn = a + (up ? -1.3 : 1.3);
  sparks(
    x,
    X + s * (14 + cos(a) * 84),
    Y - 58 + sin(a) * 78,
    s > 0 ? turn : Math.PI - turn,
    1.3,
    wild ? 20 : 12,
    64,
    u,
    paint,
    wild ? -14 : 18,
    7,
  );
}

/** onde o salto vai cair: um círculo de tinta vermelha, e outro que se fecha nele; u de 0 a 1 */
export function target(x: Ctx, X: number, Y: number, r: number, u: number, t: number): void {
  x.save();
  x.translate(X, Y);
  x.scale(1, 0.68);
  glow(x, 0, 0, r, '255,40,20', 0.2 + 0.5 * u);
  x.restore();
  enso(x, X, Y, r, 1, BLOOD, 0.75 + 0.25 * sin(t * 16), 5, 0.68);
  enso(x, X, Y, r * (1 - u) + 5, 1, EMBER, 0.4 + 0.6 * u, 8, 0.68);
  cracks(x, X, Y, r * 0.7, u, 0.4 + 0.6 * u, u, EMBER, 9);
}
/** a onda de quando ele cai: a terra racha, e pedra e poeira correm para fora */
export function shock(x: Ctx, X: number, Y: number, r: number, u: number): void {
  if (u >= 1) return;
  const open = 1 - (1 - u) ** 3;
  cracks(x, X, Y, r * 1.1, open, (1 - u) ** 0.5, 1 - u, EMBER, 13);
  for (let i = 0; i < 4; i++) {
    const a = i * 1.57 + 0.5;
    crescent(x, X, Y, r * (0.4 + 0.75 * open), a, a + 1.35, 0.68, {
      paint: EMBER,
      wide: 17 * (1 - u) + 3,
      age: u,
      seed: i + 2,
      lead: 0,
      ink: 0.9,
    });
  }
  dustRing(x, X, Y, r * 1.15, u, 18);
  dustRing(x, X, Y, r * 0.7, u, 10, SMOKE);
  rocks(x, X, Y, u, 14, r * 2, 54);
}
/** o aviso do fogo que vai sair do chão: rachaduras que se acendem */
export function crack(x: Ctx, X: number, Y: number, u: number): void {
  cracks(x, X, Y, 24, cl(u * 1.6), 0.6 + 0.4 * u, 0.25 + u, EMBER, 8);
  glow(x, X, Y, 12 + 14 * u, '255,90,30', 0.55 * u);
}

/** o poder dele corre para o braço de luz: sai vermelho e chega azul; k: força */
export function bequest(
  x: Ctx,
  from: { x: number; y: number },
  to: { x: number; y: number },
  k: number,
  t: number,
): void {
  if (k <= 0) return;
  glow(x, from.x, from.y, 46, '255,120,50', 0.6 * k);
  glow(x, to.x, to.y, 52, '90,180,255', 0.6 * k);
  const long = Math.hypot(to.x - from.x, to.y - from.y),
    beat = floor(t * 12);
  for (let n = 0; n < 6; n++) {
    /* cada fio de energia faz a sua curva, e muda de cor no meio do caminho */
    const high = 6 + n * 9,
      path = (u: number, v: number): [number, number] => {
        const w = sin(u * Math.PI);
        return [
          lerp(from.x, to.x, u) + sin(u * 9 + t * 5 + n) * 6 * w,
          lerp(from.y, to.y, u) - w * high + cos(u * 8 + t * 4 + n * 1.7) * 6 * w + v * w,
        ];
      },
      look = { long: long * 0.6, wide: 5, age: 0.15, seed: n + (beat >> 1), ink: 0.5, alpha: k, lead: 0.4 };
    swoosh(x, (u, v) => path(u * 0.55, v), { ...look, paint: EMBER });
    swoosh(x, (u, v) => path(0.42 + u * 0.58, v), { ...look, paint: SOUL });
  }
  const mx = lerp(from.x, to.x, 0.5),
    my = lerp(from.y, to.y, 0.5) - 20 + sin(t * 7) * 8;
  bolt(x, from.x, from.y, mx, my, 11, beat, k, EMBER);
  bolt(x, mx, my, to.x, to.y, 11, beat + 5, k, SOUL);
}

/** pinta adiantado, um quadro por vez */
export function* forgeOverlord(phases: readonly Phase[] = [1, 2]): Generator<void> {
  for (const phase of phases) {
    for (let f = 0; f < BEATS; f++) {
      drawn(phase, 'walk', f);
      yield;
    }
    for (const move of Object.keys(PATHS) as (keyof typeof PATHS)[]) {
      if (phase === 1 && !['wind', 'cut', 'air', 'land', 'roar', 'hurt'].includes(move)) continue;
      for (let f = 0; f < STEPS; f++) {
        drawn(phase, move, f);
        yield;
      }
    }
  }
}
