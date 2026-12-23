import { hash } from '../art/util';
import type { Instruments, Note } from './Instruments';

/* ---------- cutscene: koto em miyako-bushi, cordas graves e taikos ---------- */
const KOTO: Note[] = [
  [1.2, 74],
  [2.6, 69],
  [3.4, 70],
  [4.6, 67],
  [6, 62],
  [6, 74],
  [7, 75],
  [7.6, 74],
  [8.6, 69],
  [9.6, 70],
  [10.2, 69],
  [11.2, 67],
  [12.2, 62],
  [12.2, 69],
  [13, 70],
  [13.5, 74],
  [14, 75],
  [15, 79],
  [16.2, 74],
  [18, 81],
  [18.35, 79],
  [18.7, 75],
  [19.05, 74],
  [19.4, 70],
  [19.75, 69],
  [20.1, 67],
  [20.6, 62],
  [21.6, 74],
  [22.6, 79],
  [23.6, 81],
  [24.6, 82],
  [25.8, 81],
  [27.6, 74],
  [27.6, 62],
  [28.8, 70],
  [29.6, 69],
  [30.4, 81],
  [30.7, 86],
  [31.8, 79],
  [33.6, 67],
  [33.6, 55],
  [34.6, 74],
  [35.4, 75],
  [36.2, 74],
  [37, 70],
  [38, 69],
  [39, 63],
];
const KOTO_LOW: Note[] = [
  [42.5, 50],
  [44.7, 51],
  [46.9, 50],
  [50, 62],
  [51.5, 63],
  [53, 62],
  [54.5, 55],
  [56, 50],
  [59.2, 62],
  [60.2, 63],
  [61.2, 69],
];

export function filmScore(K: Instruments): void {
  K.wind(
    [
      [1, 400],
      [9, 900],
      [17, 500],
      [40, 300],
      [50, 900],
      [57, 200],
    ],
    [
      [3, 0.05],
      [9, 0.11],
      [18, 0.05],
      [40, 0.03],
      [51, 0.16],
      [57, 0.02],
      [59, 0.0001],
    ],
    64,
  );
  KOTO.forEach(([a, m]) => K.koto(a, m));
  KOTO_LOW.forEach(([a, m]) => K.koto(a, m, 0.5));
  K.pad(0.2, 9, [50, 57, 62], 0.035);
  K.pad(6, 18, [43, 55, 62, 70], 0.04);
  K.pad(16.5, 28.5, [50, 57, 65, 69, 74], 0.045);
  K.pad(27, 34.5, [46, 58, 65, 74], 0.04);
  K.pad(33, 41, [43, 55, 62, 70], 0.04);
  K.pad(39, 49, [38, 39, 50], 0.05, 'sawtooth');
  K.pad(47.5, 58, [38, 45, 50, 51, 57], 0.05, 'sawtooth');
  K.pad(49, 57.5, [74, 75], 0.016);
  K.pad(58.6, 64.3, [50, 57], 0.03);
  K.bell(17.6, 86);
  K.bell(20.5, 93);
  K.bell(30.6, 98);
  /* o coração da esfera */
  for (let k = 27; k < 38; k++) {
    K.thud(k * 1.5 + 0.12, 0.75);
    K.thud(k * 1.5 + 0.42, 0.45);
  }
  K.thud(48.3, 1, 75);
  K.thud(57.9, 1, 50);
}

/* ---------- entrada: harpa, flauta e acordes claros em sol maior ---------- */
const BAR = 3;
/** duração de cada volta, em segundos */
const TITLE_LOOP = BAR * 8;

const CHORDS = [
  [
    [55, 62, 67, 71],
    [64, 67, 71, 74],
    [60, 64, 67, 71],
    [62, 67, 69, 74],
    [55, 62, 67, 71],
    [59, 62, 66, 71],
    [60, 64, 67, 74],
    [62, 66, 69, 74],
  ],
  [
    [60, 64, 67, 71],
    [62, 66, 69, 74],
    [59, 62, 66, 71],
    [64, 67, 71, 74],
    [60, 64, 67, 74],
    [59, 62, 67, 71],
    [57, 60, 64, 67],
    [62, 67, 69, 74],
  ],
];
/** [segundo, duração, nota] */
const MELODY: [number, number, number][][] = [
  [
    [3, 1.4, 74],
    [4.5, 1.3, 76],
    [6, 2.4, 79],
    [9, 1.4, 78],
    [10.5, 1.2, 74],
    [12, 2.6, 71],
    [16.5, 1.2, 74],
    [18, 1.4, 76],
    [19.5, 1.2, 79],
    [21, 2.6, 81],
  ],
  [
    [0, 1.4, 79],
    [1.5, 1.3, 76],
    [3, 2.4, 78],
    [6, 1, 74],
    [7, 0.9, 76],
    [8, 0.9, 78],
    [9, 2.6, 79],
    [13.5, 1.3, 83],
    [15, 1.4, 81],
    [16.5, 1.3, 79],
    [18, 2.4, 76],
    [21, 2.4, 74],
  ],
];

function titleIntro(K: Instruments): void {
  [67, 71, 74, 79, 83, 86].forEach((m, i) => K.harp(0.1 + i * 0.11, m, 0.07));
  K.wind([[2, 700]], [[4, 0.012]]);
}

/** as voltas pares e ímpares têm acordes e melodia diferentes */
function titleTurn(K: Instruments, turn: number): void {
  const v = turn % 2;
  CHORDS[v]!.forEach((c, i) => {
    const a = i * BAR;
    K.pad(a - (i ? 0.5 : 0), a + BAR + 1.2, c.slice(0, 3), 0.013);
    [0, 1, 2, 3, 2, 1].forEach((n, j) =>
      K.harp(a + j * 0.5 + hash(i, j + v * 9) * 0.018, c[n]! + (j === 3 ? 12 : 0), j ? 0.05 : 0.075),
    );
  });
  MELODY[v]!.forEach(([a, d, m]) => K.flute(a, d, m));
  K.harp(23.2, 86, 0.03);
  K.harp(23.5, 91, 0.025);
}

/* ---------- fim do sonho: sinos e acordes suspensos ---------- */
function dreamTurn(K: Instruments, turn: number): void {
  const chords = [
    [50, 57, 62, 69],
    [55, 62, 67, 71],
    [47, 54, 62, 69],
    [52, 59, 67, 71],
  ];
  chords.forEach((c, i) => {
    K.pad(i * 4, i * 4 + 5, c.slice(0, 3), 0.018);
    c.forEach((m, j) => K.harp(i * 4 + j * 0.7 + 0.3, m + 12, 0.045));
  });
  K.bell(turn % 2 ? 6 : 2, 81, 0.02);
  K.bell(11, 86, 0.016);
}

/* ---------- manhã em casa: koto e flauta em pentatônica de ré ---------- */
const MORNING: Note[][] = [
  [
    [0, 62],
    [1, 69],
    [1.5, 71],
    [2.5, 74],
    [4, 71],
    [5, 69],
    [6, 66],
    [8, 64],
    [9, 66],
    [9.5, 69],
    [10.5, 71],
    [12, 69],
    [13, 66],
    [14, 62],
  ],
  [
    [0, 66],
    [1, 69],
    [2, 74],
    [2.5, 76],
    [4, 74],
    [5, 71],
    [6.5, 69],
    [8, 71],
    [9, 74],
    [10, 69],
    [11, 66],
    [12, 64],
    [13, 62],
  ],
];
function homeTurn(K: Instruments, turn: number): void {
  MORNING[turn % 2]!.forEach(([a, m]) => K.koto(a, m, 0.2));
  [
    [50, 57, 62],
    [47, 54, 62],
    [55, 59, 62],
    [50, 57, 66],
  ].forEach((c, i) => K.pad(i * 4, i * 4 + 5, c, 0.012));
  if (turn % 2) {
    K.flute(4, 2.4, 78, 0.03);
    K.flute(8, 1.4, 76, 0.03);
    K.flute(12, 2.6, 74, 0.03);
  }
}

/* ---------- noite do festival: tambor, koto e flauta ---------- */
const DRUM: [number, number, number][] = [
  [0, 0.34, 52],
  [0.75, 0.16, 74],
  [1, 0.26, 52],
  [1.5, 0.16, 74],
  [1.75, 0.16, 74],
];
const FEAST: Note[][] = [
  [
    [0, 74],
    [0.5, 76],
    [1, 79],
    [2, 81],
    [2.5, 79],
    [3, 76],
    [4, 74],
    [4.5, 71],
    [5, 74],
    [6, 76],
    [7, 69],
  ],
  [
    [0, 81],
    [0.5, 83],
    [1, 81],
    [2, 79],
    [2.5, 76],
    [3, 79],
    [4, 76],
    [4.5, 74],
    [5, 71],
    [6, 69],
    [7, 74],
  ],
];
function festivalTurn(K: Instruments, turn: number): void {
  for (let bar = 0; bar < 4; bar++) DRUM.forEach(([a, v, f]) => K.thud(bar * 2 + a, v, f));
  FEAST[turn % 2]!.forEach(([a, m]) => K.koto(a, m - 12, 0.2));
  if (turn % 4 > 1)
    FEAST[turn % 2]!.forEach(([a, m], i, all) => K.flute(a, ((all[i + 1]?.[0] ?? 8) - a) * 0.8, m, 0.03));
}

interface Loop {
  /** duração de cada volta, em segundos */
  length: number;
  /** espera entre a introdução e a primeira volta */
  wait: number;
  intro: (K: Instruments) => void;
  turn: (K: Instruments, turn: number) => void;
}
export type LoopName = 'title' | 'dream' | 'home' | 'festival';
export const LOOPS: Record<LoopName, Loop> = {
  title: { length: TITLE_LOOP, wait: 1.4, intro: titleIntro, turn: titleTurn },
  dream: { length: 16, wait: 0.4, intro: () => {}, turn: dreamTurn },
  home: { length: 16, wait: 3, intro: (K) => K.wind([[2, 500]], [[4, 0.008]]), turn: homeTurn },
  festival: { length: 8, wait: 0.6, intro: () => {}, turn: festivalTurn },
};
