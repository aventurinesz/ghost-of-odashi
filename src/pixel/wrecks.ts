import { hash, type Ctx } from '../art/util';
import { blaze, ruined, scorch } from './ruin';
import { VILLAGE_PROPS, type VillageProp } from './village';

/*
 * O QUE O ATAQUE DESTRÓI: quais construções e árvores pegam fogo, e quando cada uma desaba.
 */
export interface Wreck {
  prop: VillageProp;
  /** segundos até desabar; 0, já caiu quando se chega; Infinity, só quando a cena mandar */
  at: number;
  /** quanto o telhado afunda, em pontos, e quanto do desenho some */
  sag: number;
  thin: number;
  /** labaredas: x, pé e tamanho */
  fire: [number, number, 0 | 1 | 2][];
}

/** labaredas pelo telhado e pelas paredes de uma casa */
function roof(p: VillageProp): Wreck['fire'] {
  const [X, , w] = p.area,
    long = w - 60,
    out: Wreck['fire'] = [];
  for (let i = 0; i < 11; i++)
    out.push([
      X + 24 + (long * (i + 0.5)) / 11,
      p.base - 34 - hash(i, X) * 48,
      hash(i, p.base) > 0.45 ? 2 : 1,
    ]);
  for (const u of [0.06, 0.34, 0.72, 0.96]) out.push([X + 24 + long * u, p.base + 2, u > 0.5 ? 1 : 0]);
  return out;
}
/** duas labaredas no que é pequeno */
const pile = (p: VillageProp): Wreck['fire'] => {
  const [X, , w] = p.area;
  return [
    [X + w * 0.38, p.base - 5, 1],
    [X + w * 0.62, p.base - 1, 0],
  ];
};

const of = (n: number) => VILLAGE_PROPS[n]!;
const house = (n: number, at: number): Wreck => ({
  prop: of(n),
  at,
  sag: 40,
  thin: 0.4,
  fire: roof(of(n)),
});
const thing = (n: number, at = 0): Wreck => ({
  prop: of(n),
  at,
  sag: 12,
  thin: 0.42,
  fire: pile(of(n)),
});
/** a casa de quem joga, que só pega fogo no fim, e a que desaba na chegada */
export const HOME: Wreck = house(0, Infinity);
export const NEIGHBOR: Wreck = house(1, Infinity);

export const WRECKS: Wreck[] = [
  HOME,
  NEIGHBOR,
  house(2, 20), // casa de chá
  house(3, 0),
  house(4, 0),
  thing(5, 20), // guarda-sol
  thing(7), // barraca
  thing(9), // quadro de avisos
  thing(13), // carroça
  thing(14), // barris
  /* as cerejeiras são as que têm esta largura; de cada três, duas queimam */
  ...VILLAGE_PROPS.filter((p) => p.area[2] === 128)
    .filter((_, i) => i % 3 !== 2)
    .map((prop): Wreck => {
      const X = prop.area[0] + 64;
      return {
        prop,
        at: 0,
        sag: 0,
        thin: 0.56,
        fire: [
          [X - 26, prop.base - 74, 1],
          [X + 20, prop.base - 84, 1],
          [X + 2, prop.base, 0],
        ],
      };
    }),
];
/** o banco do gato, que já fugiu, e o varal */
export const GONE = new Set([of(6), VILLAGE_PROPS.at(-1)]);

/** fogo solto pelos caminhos */
export const EMBERS: [number, number, 0 | 1 | 2][] = [
  [292, 432, 1],
  [306, 437, 0],
  [452, 470, 1],
  [560, 440, 0],
  [718, 470, 1],
  [688, 606, 1],
  [700, 611, 0],
  [548, 610, 1],
  [610, 790, 1],
  [668, 838, 0],
  [420, 706, 1],
  [932, 498, 1],
  [946, 503, 0],
  [1190, 540, 1],
];
/** terra queimada: x, y e desenho */
export const BURNT: [number, number, number][] = [
  [252, 396, 0],
  [408, 440, 1],
  [560, 520, 2],
  [700, 540, 0],
  [636, 640, 1],
  [640, 800, 2],
  [330, 712, 0],
  [860, 530, 1],
  [980, 520, 2],
  [1200, 520, 0],
];

const kept = new Map<Wreck, HTMLCanvasElement>();
export function remains(w: Wreck): HTMLCanvasElement {
  let c = kept.get(w);
  if (!c) kept.set(w, (c = ruined(w.prop, w.sag, w.thin)));
  return c;
}

/**
 * As labaredas de uma construção. k: quanto o fogo já tomou, de 0 a 1. bright: escolhe as que se pintam
 * outra vez por cima da noite, para brilhar.
 */
export function burning(
  x: Ctx,
  w: Wreck,
  k: number,
  down: boolean,
  t: number,
  bright?: (X: number, Y: number) => boolean,
): void {
  w.fire.forEach(([X, Y, size], i) => {
    if (i / w.fire.length >= k || (bright && !bright(X, Y))) return;
    /* depois do desabamento, o fogo desce junto com o telhado */
    blaze(x, X, down && Y < w.prop.base - 20 ? Y + w.sag * 0.5 : Y, size, t);
  });
}

/** prepara adiantado o que vai estar destruído */
export function* ashes(): Generator<void> {
  const x = document.createElement('canvas').getContext('2d')!;
  for (const w of WRECKS) {
    remains(w);
    yield;
  }
  for (const n of [0, 1, 2]) {
    scorch(x, 0, 0, n, 0);
    yield;
  }
}
