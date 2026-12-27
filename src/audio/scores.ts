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

/* ---------- a vila natal destruída: a melodia das manhãs de casa, lenta e com notas faltando ---------- */
function ruinsTurn(K: Instruments, turn: number): void {
  MORNING[turn % 2]!.forEach(([a, m], i) => {
    if ((i + turn) % 3 === 2) return;
    K.koto(a * 1.45, m - 12, 0.13);
    if (i % 4 === 0) K.harp(a * 1.45 + 0.5, m, 0.03);
  });
  [
    [38, 45, 53],
    [34, 41, 50],
    [36, 43, 51],
    [33, 45, 52],
  ].forEach((c, i) => K.pad(i * 5.5 - 0.4, i * 5.5 + 6.6, c, 0.024));
  if (turn % 2) K.flute(9, 3.4, 69, 0.02);
  K.bell(21, 62, 0.02);
}

/* ---------- o ataque: tambores e acordes apertados, em ré menor ---------- */
function siegeTurn(K: Instruments, turn: number): void {
  const beat = 0.29,
    pattern =
      turn % 2
        ? [3, 0, 1, 2, 0, 2, 1, 1, 3, 0, 1, 2, 2, 1, 2, 2]
        : [3, 0, 1, 2, 0, 2, 1, 0, 3, 0, 1, 2, 0, 2, 3, 1];
  for (let bar = 0; bar < 2; bar++)
    pattern.forEach((v, i) => {
      const a = (bar * 16 + i) * beat;
      if (v) K.thud(a, 0.12 * v, v === 3 ? 44 : 62);
      if (v > 1) K.pat(a, 0.12 * v, 900);
    });
  const roots = [38, 38, 39, 37];
  roots.forEach((m, i) => K.pad(i * 8 * beat, (i * 8 + 9) * beat, [m, m + 7, m + 12], 0.024, 'sawtooth'));
  /* cordas que insistem no mesmo desenho */
  for (let i = 0; i < 32; i++)
    K.koto(
      i * beat,
      [62, 65, 62, 63, 62, 68, 65, 63][i % 8]! + (i >= 16 && turn % 2 ? 1 : 0),
      i % 4 ? 0.1 : 0.17,
    );
  if (turn % 2) K.flute(4 * beat, 6 * beat, 81, 0.035);
  K.flute(20 * beat, 5 * beat, 80, 0.03);
}

/* ---------- o Yurai-chefe em chamas: tambores mais cerrados, e o tema do ataque subindo ---------- */
function overlordTurn(K: Instruments, turn: number): void {
  const beat = 0.25,
    drums = [3, 1, 2, 1, 3, 1, 2, 2, 3, 1, 2, 1, 3, 2, 3, 2],
    up = turn % 4 > 1 ? 1 : 0;
  for (let i = 0; i < 32; i++) {
    const v = drums[i % 16]!,
      a = i * beat;
    if (v > 1 || i % 4 === 1) K.thud(a, 0.1 * v, v === 3 ? 42 : 58);
    if (v > 1) K.pat(a, 0.1 * v, 1100);
    /* koto grave, que corre sem parar */
    K.koto(a, [50, 50, 62, 57, 50, 63, 62, 56][i % 8]! + up, i % 4 ? 0.1 : 0.18);
  }
  [38, 41, 36, 37].forEach((m, i) =>
    K.pad(
      i * 8 * beat,
      (i * 8 + 8.6) * beat,
      [m, m + 7, m + 12, m + 15].map((n) => n + up),
      0.02,
      'sawtooth',
    ),
  );
  /* a melodia: teimosa e triste, porque tanto orgulho não o deixa parar */
  (turn % 2
    ? [
        [0, 5, 86],
        [6, 2, 84],
        [8, 6, 81],
        [16, 5, 82],
        [22, 2, 81],
        [24, 7, 77],
      ]
    : [
        [0, 3, 74],
        [4, 3, 77],
        [8, 7, 81],
        [16, 3, 80],
        [20, 3, 77],
        [24, 7, 74],
      ]
  ).forEach(([a, d, m]) => K.flute(a! * beat, d! * beat, m! + up, 0.036));
  K.bell(0, 62 + up, 0.03);
}

/* ---------- depois do golpe: só o coração e um zumbido ---------- */
function numbTurn(K: Instruments): void {
  for (const a of [0, 1.25, 2.6]) {
    K.thud(a, 0.5, 40);
    K.thud(a + 0.26, 0.3, 36);
  }
  K.pad(-0.2, 4.4, [98], 0.004, 'sine');
  K.pad(-0.2, 4.4, [38, 45], 0.014);
}

/* ---------- o bosque: flauta sozinha sobre acordes menores ---------- */
const PARTING: Note[][] = [
  [
    [1, 74],
    [2.6, 77],
    [3.8, 76],
    [5.4, 74],
    [8.6, 72],
    [10, 74],
    [12, 69],
  ],
  [
    [1, 81],
    [2.8, 79],
    [4.2, 77],
    [6, 76],
    [8.6, 77],
    [10.2, 76],
    [12, 74],
  ],
];
function groveTurn(K: Instruments, turn: number): void {
  [
    [50, 57, 65],
    [46, 53, 62],
    [43, 50, 58],
    [45, 52, 57],
  ].forEach((c, i) => {
    K.pad(i * 4 - (i ? 0.4 : 0), i * 4 + 5.2, c, 0.017);
    c.forEach((m, j) => K.koto(i * 4 + j * 0.62 + 0.1, m + 12, 0.11));
  });
  PARTING[turn % 2]!.forEach(([a, m], i, all) =>
    K.flute(a, Math.max(1.1, (all[i + 1]?.[0] ?? 15) - a - 0.3), m, 0.04),
  );
  if (turn % 2 === 0) K.bell(14.4, 74, 0.02);
}

/* ---------- Matsumai: harpa, sinos e a melodia da entrada, bem devagar ---------- */
const GRACE: [number, number, number][][] = [
  [
    [1, 2.4, 74],
    [4, 1.6, 78],
    [6, 1.8, 81],
    [8.4, 2.6, 79],
    [12, 3, 76],
  ],
  [
    [1, 2.4, 81],
    [4, 1.6, 83],
    [6, 1.8, 86],
    [8.4, 2.6, 85],
    [12, 3, 78],
  ],
];
function spiritTurn(K: Instruments, turn: number): void {
  [
    [50, 57, 62, 66],
    [55, 62, 66, 71],
    [52, 59, 64, 67],
    [57, 61, 64, 69],
  ].forEach((c, i) => {
    K.pad(i * 4 - (i ? 0.5 : 0), i * 4 + 5.2, c.slice(0, 3), 0.017);
    [0, 1, 2, 3, 2, 3, 2, 1].forEach((n, j) => K.harp(i * 4 + j * 0.5, c[n]! + 12, j ? 0.035 : 0.055));
  });
  GRACE[turn % 2]!.forEach(([a, d, m]) => K.flute(a, d, m, 0.032));
  K.bell(turn % 2 ? 3 : 7, 90, 0.018);
  K.bell(14.5, 93, 0.014);
}

/* ---------- a caminho das montanhas: koto firme e um tambor de passo ---------- */
const ROAD: Note[][] = [
  [
    [0, 62],
    [1, 69],
    [1.5, 71],
    [2.5, 74],
    [4, 76],
    [5.5, 74],
    [6.5, 71],
    [8, 69],
    [9, 71],
    [10, 74],
    [11, 78],
    [12, 76],
    [14, 74],
  ],
  [
    [0, 66],
    [1, 69],
    [2, 74],
    [3, 78],
    [4, 81],
    [5.5, 78],
    [6.5, 76],
    [8, 74],
    [9.5, 71],
    [11, 69],
    [12, 66],
    [14, 62],
  ],
];
function roadTurn(K: Instruments, turn: number): void {
  ROAD[turn % 2]!.forEach(([a, m]) => K.koto(a, m, 0.2));
  [
    [50, 57, 62],
    [47, 54, 62],
    [43, 50, 59],
    [45, 52, 61],
  ].forEach((c, i) => K.pad(i * 4 - (i ? 0.4 : 0), i * 4 + 5, c, 0.018));
  for (let i = 0; i < 16; i++) K.thud(i, i % 4 ? 0.07 : 0.17, i % 2 ? 66 : 50);
  if (turn % 2) {
    K.flute(4, 2.6, 81, 0.03);
    K.flute(8, 2, 78, 0.03);
    K.flute(12, 3, 76, 0.03);
  }
}

/* ---------- junto do fogo da velha senhora: koto sem pressa e uma flauta baixa ---------- */
const HEARTH: Note[][] = [
  [
    [0, 62],
    [1.5, 66],
    [3, 69],
    [4, 71],
    [6, 69],
    [8, 66],
    [9.5, 64],
    [11, 62],
    [12, 64],
    [14, 57],
  ],
  [
    [0, 69],
    [1.5, 71],
    [3, 74],
    [4, 71],
    [6, 66],
    [8, 69],
    [9.5, 66],
    [11, 64],
    [12, 62],
  ],
];
function hearthTurn(K: Instruments, turn: number): void {
  HEARTH[turn % 2]!.forEach(([a, m]) => K.koto(a, m, 0.17));
  [
    [50, 57, 66],
    [55, 59, 66],
    [47, 54, 62],
    [45, 57, 64],
  ].forEach((c, i) => K.pad(i * 4 - (i ? 0.4 : 0), i * 4 + 5, c, 0.016));
  if (turn % 2) {
    K.flute(4, 3, 74, 0.024);
    K.flute(8.5, 2.4, 69, 0.024);
    K.flute(12, 3, 66, 0.024);
  }
}

/* ---------- vila dos ferreiros: martelos no compasso, koto alegre e flauta ---------- */
const ANVIL: Note[][] = [
  [
    [0, 62],
    [0.5, 69],
    [1, 71],
    [2, 74],
    [2.5, 71],
    [3, 69],
    [4, 66],
    [5, 69],
    [5.5, 71],
    [6, 74],
    [7, 76],
    [8, 78],
    [8.5, 76],
    [9, 74],
    [10, 71],
    [11, 69],
    [12, 71],
    [13, 69],
    [13.5, 66],
    [14, 62],
  ],
  [
    [0, 74],
    [1, 78],
    [1.5, 76],
    [2, 74],
    [3, 71],
    [4, 74],
    [5, 71],
    [5.5, 69],
    [6, 66],
    [8, 69],
    [8.5, 71],
    [9, 74],
    [10, 78],
    [11, 81],
    [12, 78],
    [13, 76],
    [14, 74],
  ],
];
function forgeTurn(K: Instruments, turn: number): void {
  ANVIL[turn % 2]!.forEach(([a, m]) => K.koto(a, m, 0.19));
  [
    [50, 57, 62],
    [55, 59, 62],
    [47, 54, 62],
    [45, 52, 61],
  ].forEach((c, i) => K.pad(i * 4 - (i ? 0.4 : 0), i * 4 + 5, c, 0.016));
  for (let i = 0; i < 16; i++) {
    K.thud(i, i % 2 ? 0.07 : 0.16, i % 2 ? 66 : 50);
    /* a bigorna responde ao tambor */
    if (i % 4 === 2) K.bell(i, 86, 0.012);
    if (i % 4 === 3) K.bell(i + 0.5, 93, 0.007);
  }
  if (turn % 2 === 0) return;
  K.flute(4, 1.6, 81, 0.028);
  K.flute(6, 1.6, 78, 0.028);
  K.flute(12, 3, 83, 0.026);
}

/* ---------- caçada na montanha: vento, tambores espaçados e koto em alerta ---------- */
function huntTurn(K: Instruments, turn: number): void {
  const beat = 0.5;
  [3, 0, 0, 1, 2, 0, 1, 0, 3, 0, 1, 1, 2, 0, 2, 1].forEach((v, i) => {
    for (const bar of [0, 8]) if (v) K.thud(bar + i * beat, 0.08 * v, v === 3 ? 46 : 60);
  });
  [
    [38, 50, 57],
    [41, 53, 60],
    [43, 50, 58],
    [45, 52, 60],
  ].forEach((c, i) => K.pad(i * 4 - (i ? 0.4 : 0), i * 4 + 5, c, 0.018));
  for (let i = 0; i < 32; i++)
    if (i % 8 !== 7 && (turn % 2 || i % 3 !== 1))
      K.koto(
        i * beat,
        [62, 69, 65, 69, 62, 72, 69, 65][i % 8]! + (i >= 16 && i < 24 ? 5 : 0),
        i % 4 ? 0.08 : 0.15,
      );
  K.flute(turn % 2 ? 2 : 6, 3, 77, 0.03);
  K.flute(turn % 2 ? 10 : 12, 3, turn % 2 ? 81 : 74, 0.03);
}

/* ---------- a cidade do grande shogunato: koto cheio, tambores de festa e flauta clara ---------- */
const CAPITAL: Note[][] = [
  [
    [0, 74],
    [0.5, 76],
    [1, 78],
    [2, 81],
    [3, 78],
    [3.5, 76],
    [4, 74],
    [5, 71],
    [6, 74],
    [7, 76],
    [8, 78],
    [8.5, 81],
    [9, 83],
    [10, 81],
    [11, 78],
    [12, 76],
    [13, 74],
    [13.5, 71],
    [14, 69],
  ],
  [
    [0, 81],
    [1, 83],
    [1.5, 81],
    [2, 78],
    [3, 76],
    [4, 78],
    [4.5, 81],
    [5, 86],
    [6, 83],
    [7, 81],
    [8, 78],
    [9, 76],
    [9.5, 74],
    [10, 76],
    [11, 78],
    [12, 74],
    [14, 69],
    [15, 71],
  ],
];
function cityTurn(K: Instruments, turn: number): void {
  CAPITAL[turn % 2]!.forEach(([a, m]) => {
    K.koto(a, m, 0.17);
    if (a % 2 === 0) K.koto(a + 0.02, m - 12, 0.1);
  });
  [
    [50, 57, 62, 66],
    [55, 59, 62, 67],
    [47, 54, 62, 66],
    [45, 52, 57, 61],
  ].forEach((c, i) => K.pad(i * 4 - (i ? 0.4 : 0), i * 4 + 5, c, 0.015));
  for (let i = 0; i < 32; i++) {
    const v = [3, 0, 1, 0, 2, 0, 1, 1][i % 8]!;
    if (v) K.thud(i * 0.5, 0.06 * v, v === 3 ? 48 : 64);
  }
  K.flute(turn % 2 ? 2 : 4, 1.7, 86, 0.026);
  K.flute(turn % 2 ? 4 : 6, 1.7, 83, 0.026);
  K.flute(12, 3, turn % 2 ? 78 : 81, 0.026);
  if (turn % 2 === 0) K.bell(15, 86, 0.014);
}

/* ---------- o portal: vozes graves, tambor lento e a flauta de Matsumai, distante, dentro do túnel ---------- */
function portalIntro(K: Instruments): void {
  /* um acorde fechado que cresce até o portal se rasgar, em 1 segundo */
  K.pad(-0.1, 1.9, [26, 38, 45, 50], 0.05, 'sawtooth');
  K.pad(0, 1.2, [57, 62], 0.022, 'sawtooth');
  for (const [a, v] of [
    [0, 0.12],
    [0.34, 0.16],
    [0.6, 0.22],
    [0.8, 0.28],
  ] as const)
    K.thud(a, v, 46);
  /* aberto: o tambor grande, o acorde inteiro e o koto no fundo */
  K.thud(1, 0.5, 34);
  K.pad(1, 4.4, [38, 45, 50, 53], 0.042, 'sawtooth');
  for (const [a, m, v] of [
    [1.1, 38, 0.34],
    [1.6, 50, 0.24],
    [2.1, 51, 0.2],
    [2.6, 45, 0.28],
  ] as const)
    K.koto(a, m, v);
  K.flute(1.7, 1.5, 69, 0.036);
}
function portalTurn(K: Instruments, turn: number): void {
  const root = [38, 36, 34, 37][turn % 4]!;
  K.pad(-0.3, 4.6, [root - 12, root, root + 7, root + 12], 0.044, 'sawtooth');
  K.pad(0, 4.4, [root + 19, root + 24], 0.012);
  /* tambor de marcha, pesado no primeiro tempo */
  [3, 0, 0, 1, 2, 0, 1, 1].forEach((v, i) => {
    if (v) K.thud(i * 0.5, 0.13 * v, v === 3 ? 36 : 52);
    if (v > 1) K.pat(i * 0.5, 0.08 * v, 520);
  });
  /* koto grave que não para, como água por baixo do gelo */
  for (let i = 0; i < 16; i++)
    K.koto(i * 0.25, root + [0, 12, 7, 12, 13, 12, 7, 5][i % 8]!, i % 4 ? 0.09 : 0.17);
  (turn % 2
    ? [
        [0.2, 1.5, 74],
        [2, 1.8, 70],
      ]
    : [
        [0.2, 0.8, 69],
        [1.2, 0.6, 70],
        [2, 1.8, 74],
      ]
  ).forEach(([at, d, m]) => K.flute(at!, d!, m!, 0.034));
}
/* ---------- o castelo: tambores raros, acordes fundos e um koto que mede cada nota ---------- */
function castleTurn(K: Instruments, turn: number): void {
  const roots = turn % 2 ? [34, 41] : [38, 36];
  roots.forEach((root, i) => {
    K.pad(i * 8 - 0.4, i * 8 + 8.6, [root, root + 7, root + 12], 0.03, 'sawtooth');
    K.pad(i * 8, i * 8 + 8.2, [root + 24, root + 31], 0.012);
    K.thud(i * 8, 0.3, 38);
    K.thud(i * 8 + 0.7, 0.12, 38);
  });
  for (const [a, m, v] of turn % 2
    ? ([
        [1, 62, 0.2],
        [2.5, 63, 0.16],
        [4, 57, 0.2],
        [6.5, 55, 0.14],
        [9, 57, 0.2],
        [10.5, 62, 0.16],
        [12, 65, 0.2],
        [13.5, 63, 0.14],
      ] as const)
    : ([
        [1, 50, 0.24],
        [2, 57, 0.18],
        [3, 62, 0.2],
        [5.5, 63, 0.16],
        [9, 55, 0.22],
        [11, 57, 0.18],
        [13, 50, 0.22],
      ] as const))
    K.koto(a, m, v);
  if (turn % 2) K.flute(4.5, 3, 69, 0.02);
  K.bell(15, 74, 0.016);
}

/* ---------- o campo de sakuras: a canção de Matsumai, desafinada e sem chão ---------- */
function fieldTurn(K: Instruments, turn: number): void {
  K.pad(-0.4, 8.6, [37, 44, 50], 0.03, 'sawtooth');
  K.pad(7.6, 16.4, [36, 42, 51], 0.03, 'sawtooth');
  /* a harpa quase acerta a melodia, meio tom fora do lugar */
  for (const [a, m] of turn % 2
    ? ([
        [0.6, 74],
        [2.1, 78],
        [3.4, 73],
        [6.2, 69],
        [9, 75],
        [10.8, 72],
        [13.1, 67],
      ] as const)
    : ([
        [0.4, 81],
        [1.7, 78],
        [3.3, 74],
        [5, 73],
        [8.6, 79],
        [10.4, 75],
        [12.6, 66],
      ] as const)) {
    K.harp(a, m, 0.075);
    /* o eco volta torto */
    K.harp(a + 0.42, m - 1, 0.03);
  }
  K.flute(5.6, 2.6, turn % 2 ? 73 : 74, 0.02);
  K.flute(13.6, 2.2, 66, 0.02);
  /* o coração da esfera */
  for (let i = 0; i < 8; i++) {
    K.thud(i * 2, 0.13, 40);
    K.thud(i * 2 + 0.28, 0.08, 38);
  }
  K.bell(7.5, 85, 0.014);
}
/* ---------- as termas: koto sem pressa, flauta longa e gotas de água ---------- */
function springsTurn(K: Instruments, turn: number): void {
  [
    [45, 52, 57, 61],
    [42, 49, 57, 61],
    [38, 45, 54, 57],
    [40, 47, 54, 59],
  ].forEach((c, i) => K.pad(i * 4 - 0.4, i * 4 + 5, c, 0.018));
  for (const [a, m, v] of turn % 2
    ? ([
        [0, 69, 0.2],
        [1.5, 73, 0.16],
        [2, 76, 0.18],
        [4, 78, 0.18],
        [5.5, 76, 0.14],
        [6, 73, 0.16],
        [8, 74, 0.18],
        [9.5, 73, 0.14],
        [10, 69, 0.17],
        [12, 71, 0.18],
        [13, 66, 0.13],
        [14, 64, 0.16],
      ] as const)
    : ([
        [0, 57, 0.22],
        [1, 64, 0.16],
        [2, 69, 0.18],
        [3, 71, 0.14],
        [4, 73, 0.2],
        [6.5, 71, 0.14],
        [8, 66, 0.2],
        [9, 69, 0.15],
        [10, 74, 0.18],
        [12, 71, 0.18],
        [14, 68, 0.15],
      ] as const))
    K.koto(a, m, v);
  /* gotas que caem na água */
  for (let i = 0; i < 6; i++) K.harp(0.7 + i * 2.6, [88, 93, 85, 90, 81, 88][i]!, 0.026);
  K.flute(turn % 2 ? 2.5 : 5, 3.2, turn % 2 ? 81 : 76, 0.022);
  K.flute(turn % 2 ? 10.5 : 12.5, 2.8, turn % 2 ? 78 : 73, 0.022);
  for (let i = 0; i < 4; i++) K.thud(i * 4, 0.09, 45);
  if (turn % 2 === 0) K.bell(15, 81, 0.012);
}

/* ---------- o teste do caçador: taiko e koto, um passo de cada vez ---------- */
function duelTurn(K: Instruments, turn: number): void {
  const beat = 0.3,
    drums = [3, 0, 0, 1, 2, 0, 1, 0, 3, 0, 1, 1, 2, 0, 1, 2];
  for (let i = 0; i < 32; i++) {
    const v = drums[i % 16]!,
      a = i * beat;
    if (v) K.thud(a, 0.11 * v, v === 3 ? 46 : 64);
    if (v === 2) K.pat(a, 0.12, 1300);
    if (i % 2 === 0) K.koto(a, [50, 57, 62, 63, 62, 57, 55, 57][(i / 2) % 8]!, i % 8 ? 0.13 : 0.2);
  }
  [38, 38, 43, 45].forEach((m, i) => K.pad(i * 8 * beat, (i * 8 + 8.6) * beat, [m, m + 7, m + 12], 0.018));
  (turn % 2
    ? [
        [0, 3, 74],
        [4, 3, 75],
        [8, 6, 79],
        [16, 3, 81],
        [20, 3, 79],
        [24, 7, 74],
      ]
    : [
        [4, 2, 69],
        [6, 2, 70],
        [8, 7, 74],
        [20, 2, 70],
        [22, 2, 69],
        [24, 7, 67],
      ]
  ).forEach(([a, d, m]) => K.flute(a! * beat, d! * beat, m!, 0.03));
}
/* ---------- a espada do vento: a mesma melodia, correndo ---------- */
function galeTurn(K: Instruments, turn: number): void {
  const beat = 0.24,
    drums = [3, 1, 1, 2, 1, 1, 3, 1, 1, 2, 1, 1, 3, 1, 2, 2],
    up = turn % 4 > 1 ? 2 : 0;
  for (let i = 0; i < 32; i++) {
    const v = drums[i % 16]!,
      a = i * beat;
    K.thud(a, 0.09 * v, v === 3 ? 42 : 66);
    if (v > 1) K.pat(a, 0.09 * v, 1500);
    K.koto(a, [62, 69, 74, 75, 74, 69, 67, 69][i % 8]! + up, i % 4 ? 0.09 : 0.17);
    if (i % 4 === 0) K.koto(a, [38, 38, 43, 45][(i >> 3) % 4]! + up, 0.2);
  }
  [38, 43, 39, 45].forEach((m, i) =>
    K.pad(
      i * 8 * beat,
      (i * 8 + 8.6) * beat,
      [m, m + 7, m + 12].map((n) => n + up),
      0.018,
      'sawtooth',
    ),
  );
  (turn % 2
    ? [
        [0, 5, 86],
        [6, 2, 87],
        [8, 7, 91],
        [16, 5, 93],
        [22, 2, 91],
        [24, 7, 86],
      ]
    : [
        [0, 3, 81],
        [4, 3, 82],
        [8, 7, 86],
        [16, 3, 82],
        [20, 3, 81],
        [24, 7, 79],
      ]
  ).forEach(([a, d, m]) => K.flute(a! * beat, d! * beat, m! - 12 + up, 0.036));
  K.bell(0, 62 + up, 0.03);
}
/* ---------- a meditação: quase silêncio, com sinos longe ---------- */
function calmTurn(K: Instruments, turn: number): void {
  [
    [38, 45, 50],
    [43, 50, 55],
  ].forEach((c, i) => K.pad(i * 8 - 0.5, i * 8 + 9.5, c, 0.03, 'sine'));
  K.pad(-0.5, 17, [62, 69], 0.006);
  [74, 81, 79, 86].forEach((m, i) => K.bell(1.5 + i * 4, m - (turn % 2 ? 5 : 0), 0.012));
  for (let i = 0; i < 5; i++) K.harp(2.8 + i * 2.9, [86, 81, 88, 79, 93][(i + turn) % 5]!, 0.018);
  if (turn % 2) K.flute(6, 5, 69, 0.016);
}

/* ---------- Nokori: uma canção de ninar que anda um pouco fora do lugar ---------- */
function nokoriTurn(K: Instruments, turn: number): void {
  /* duas notas quase iguais, uma ao lado da outra, fazem o ar ondular */
  [
    [45, 52, 59],
    [44, 51, 58.2],
  ].forEach((c, i) => {
    K.pad(i * 10 - 0.6, i * 10 + 11, c, 0.026, 'sine');
    K.pad(
      i * 10,
      i * 10 + 10.6,
      c.map((m) => m + 0.14),
      0.018,
      'sine',
    );
  });
  const tune = (
    turn % 2
      ? [
          [0, 76],
          [1.7, 72],
          [3.4, 71],
          [5.3, 65],
          [8, 69],
          [10.2, 75],
          [12, 71],
          [14.1, 68],
          [16.6, 64],
        ]
      : [
          [0.4, 69],
          [2, 72],
          [3.7, 76],
          [5.6, 75],
          [8.6, 71],
          [10.6, 68],
          [12.4, 71],
          [14.6, 77],
          [17, 76],
        ]
  ) as [number, number][];
  for (const [a, m] of tune) {
    K.koto(a, m, 0.13);
    /* o eco volta desafinado, e às vezes chega antes da nota */
    K.harp(a + 0.62, m + 12.3, 0.018);
    K.harp(Math.max(0, a - 0.36), m - 11.8, 0.014);
  }
  /* uma caixinha de música que perde a conta */
  for (let i = 0; i < 13; i++)
    K.harp(1 + i * 1.37, [88, 84, 83, 89, 81, 87, 80][(i + turn) % 7]! + (i % 3 ? 0 : 0.25), 0.012);
  K.flute(turn % 2 ? 4 : 11, 5, turn % 2 ? 63.2 : 64.8, 0.018);
  K.bell(19, 57.4, 0.022);
  if (turn % 2) K.bell(9, 70.6, 0.012);
}
/* ---------- a noite sem lua: um coração enorme debaixo da terra ---------- */
function dreadTurn(K: Instruments, turn: number): void {
  for (let i = 0; i < 6; i++) {
    K.thud(i * 1.6, 0.42, 34);
    K.thud(i * 1.6 + 0.3, 0.26, 32);
    if (i % 2) K.pat(i * 1.6 + 0.8, 0.14, 700);
  }
  [
    [26, 32, 38],
    [27, 33, 39],
  ].forEach((c, i) => K.pad(i * 4.8, i * 4.8 + 5.2, c, 0.024, 'sawtooth'));
  K.pad(0, 9.8, [62, 63], 0.006, 'sawtooth');
  [50, 51, 56, 50, 57, 56, 51, 45].forEach((m, i) => K.koto(i * 1.2, m, i % 4 ? 0.12 : 0.2));
  if (turn % 2) K.flute(3.2, 4, 75, 0.024);
  else K.bell(4.8, 44, 0.05);
}

interface Loop {
  /** duração de cada volta, em segundos */
  length: number;
  /** espera entre a introdução e a primeira volta */
  wait: number;
  intro: (K: Instruments) => void;
  turn: (K: Instruments, turn: number) => void;
}
export type LoopName =
  | 'title'
  | 'dream'
  | 'home'
  | 'siege'
  | 'numb'
  | 'grove'
  | 'spirit'
  | 'road'
  | 'hearth'
  | 'forge'
  | 'hunt'
  | 'ruins'
  | 'city'
  | 'portal'
  | 'overlord'
  | 'castle'
  | 'field'
  | 'springs'
  | 'duel'
  | 'gale'
  | 'calm'
  | 'nokori'
  | 'dread';
export const LOOPS: Record<LoopName, Loop> = {
  title: { length: TITLE_LOOP, wait: 1.4, intro: titleIntro, turn: titleTurn },
  dream: { length: 16, wait: 0.4, intro: () => {}, turn: dreamTurn },
  home: { length: 16, wait: 3, intro: (K) => K.wind([[2, 500]], [[4, 0.008]]), turn: homeTurn },
  siege: { length: 9.28, wait: 0.2, intro: () => {}, turn: siegeTurn },
  numb: { length: 4, wait: 0.6, intro: () => {}, turn: numbTurn },
  grove: { length: 16, wait: 1.5, intro: (K) => K.wind([[3, 380]], [[4, 0.02]]), turn: groveTurn },
  spirit: { length: 16, wait: 1.2, intro: () => {}, turn: spiritTurn },
  road: { length: 16, wait: 0.8, intro: (K) => K.wind([[3, 420]], [[4, 0.012]]), turn: roadTurn },
  hearth: { length: 16, wait: 0.8, intro: () => {}, turn: hearthTurn },
  forge: { length: 16, wait: 0.8, intro: (K) => K.wind([[2, 420]], [[4, 0.01]]), turn: forgeTurn },
  hunt: { length: 16, wait: 1, intro: (K) => K.wind([[2, 380]], [[4, 0.02]]), turn: huntTurn },
  ruins: { length: 22, wait: 1.4, intro: (K) => K.wind([[3, 300]], [[4, 0.03]]), turn: ruinsTurn },
  city: { length: 16, wait: 0.8, intro: () => {}, turn: cityTurn },
  portal: { length: 4, wait: 3.2, intro: portalIntro, turn: portalTurn },
  overlord: { length: 8, wait: 0.2, intro: () => {}, turn: overlordTurn },
  springs: { length: 16, wait: 1, intro: (K) => K.wind([[3, 460]], [[4, 0.012]]), turn: springsTurn },
  duel: { length: 9.6, wait: 0.3, intro: () => {}, turn: duelTurn },
  gale: { length: 7.68, wait: 0.2, intro: (K) => K.wind([[1, 700]], [[2, 0.03]]), turn: galeTurn },
  nokori: { length: 20, wait: 1, intro: (K) => K.wind([[3, 300]], [[4, 0.014]]), turn: nokoriTurn },
  dread: { length: 9.6, wait: 0.2, intro: () => {}, turn: dreadTurn },
  calm: { length: 16, wait: 0.6, intro: () => {}, turn: calmTurn },
  castle: { length: 16, wait: 0.6, intro: () => {}, turn: castleTurn },
  field: { length: 16, wait: 1, intro: (K) => K.wind([[3, 340]], [[4, 0.03]]), turn: fieldTurn },
};
