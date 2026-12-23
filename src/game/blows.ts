/*
 * OS GOLPES de quem joga. Mude aqui o tempo, o alcance e o dano de cada um.
 */
import { CUT, CUT_BACK, PALM } from '../pixel/blade';
import { worth } from '../state/stats';

export interface Blow {
  /** duração, em segundos */
  time: number;
  /** impulso do corpo para a frente */
  step: number;
  damage: number;
  /** alcance, em pontos, e abertura: 1 só bem à frente, 0 meia-volta, -1 em volta toda */
  reach: number;
  arc: number;
  /** pega todos os que estiverem ao alcance, ou só o mais próximo? */
  all: boolean;
  /** quanto empurra e quanto levanta quem apanha */
  push: number;
  lift: number;
  /** o tempo quase para por um instante quando acerta, em segundos */
  stop: number;
  /** tremor da tela */
  shake: number;
}
/** os ataques fortes começam nesta posição da lista; os três primeiros são os socos da sequência */
export const STRONG = 3;
export const isStrong = (n: number): boolean => n >= STRONG && n < CUT;
/** AS SEQUÊNCIAS: de mãos vazias e, depois de ganhar a katana, corte, corte e soco de luz */
export const FISTS: readonly number[] = [0, 1, 2];
export const SWORD: readonly number[] = [CUT, CUT_BACK, PALM];
export const BLOWS: readonly Blow[] = [
  /* esquerda e direita: rápidos e baratos */
  {
    time: 0.27,
    step: 60,
    damage: 8,
    reach: 34,
    arc: 0.5,
    all: false,
    push: 110,
    lift: 80,
    stop: 0.03,
    shake: 0,
  },
  {
    time: 0.27,
    step: 70,
    damage: 10,
    reach: 34,
    arc: 0.5,
    all: false,
    push: 120,
    lift: 80,
    stop: 0.03,
    shake: 0,
  },
  /* de baixo para cima: fecha a sequência */
  {
    time: 0.4,
    step: 130,
    damage: 16,
    reach: 36,
    arc: 0.4,
    all: false,
    push: 170,
    lift: 125,
    stop: 0.06,
    shake: 0,
  },
  /* soco carregado: muito dano em um só */
  {
    time: 0.72,
    step: 260,
    damage: 36,
    reach: 42,
    arc: 0.6,
    all: false,
    push: 230,
    lift: 110,
    stop: 0.09,
    shake: 3,
  },
  /* chute frontal: o mais rápido, alcança e empurra longe */
  {
    time: 0.7,
    step: 230,
    damage: 30,
    reach: 48,
    arc: 0.6,
    all: false,
    push: 330,
    lift: 90,
    stop: 0.08,
    shake: 2.5,
  },
  /* chute giratório: menos dano, mas pega todos em volta */
  {
    time: 0.86,
    step: 120,
    damage: 26,
    reach: 46,
    arc: -1,
    all: true,
    push: 220,
    lift: 110,
    stop: 0.07,
    shake: 2.5,
  },
  /* martelo: o mais forte, e o chão treme sob todos à frente */
  {
    time: 0.82,
    step: 170,
    damage: 40,
    reach: 44,
    arc: 0.1,
    all: true,
    push: 120,
    lift: 190,
    stop: 0.11,
    shake: 5,
  },
  /* katana: dois cortes largos, no mesmo tempo dos socos, que pegam todos à frente */
  {
    time: 0.27,
    step: 60,
    damage: 11,
    reach: 40,
    arc: 0.1,
    all: true,
    push: 100,
    lift: 70,
    stop: 0.03,
    shake: 0,
  },
  {
    time: 0.27,
    step: 70,
    damage: 13,
    reach: 40,
    arc: 0.1,
    all: true,
    push: 110,
    lift: 80,
    stop: 0.03,
    shake: 0,
  },
  /* soco com a força do braço de luz: fecha a sequência e lança longe */
  {
    time: 0.4,
    step: 150,
    damage: 24,
    reach: 50,
    arc: 0.3,
    all: true,
    push: 260,
    lift: 140,
    stop: 0.07,
    shake: 2.5,
  },
  /* a onda do salto duplo: empurra todos em volta */
  {
    time: 0.3,
    step: 0,
    damage: 10,
    reach: 46,
    arc: -1,
    all: true,
    push: 200,
    lift: 120,
    stop: 0,
    shake: 0,
  },
];

/** BÔNUS: golpe no ar, golpe saindo do rolamento e ataque forte logo depois de acertar o terceiro soco */
export const BOOST = { air: 1.25, rush: 1.3, finish: 1.25 };
/** cada golpe varia um pouco, para mais ou para menos */
const VARY = 0.08;

/** um golpe a caminho: de onde saiu, para onde vai e o que carrega */
export interface Swing {
  x: number;
  y: number;
  dx: number;
  dy: number;
  blow: Blow;
  strong: boolean;
  /** multiplicador do dano; acima de 1 quando há bônus */
  boost: number;
}
export type Spot = { x: number; y: number };

export const damageOf = ({ blow, boost }: Swing): number =>
  Math.round(blow.damage * boost * (1 + worth('strength') / 100) * (1 + (Math.random() * 2 - 1) * VARY));

/** experiência de um golpe no treino: quanto mais difícil o golpe, mais ele ensina */
export const lessonOf = ({ blow, boost }: Swing): number =>
  Math.max(1, Math.round((blow.damage * boost) / 8));

/** quem o golpe alcança, do mais perto para o mais longe */
export function caught<T extends Spot>(s: Swing, all: readonly T[]): T[] {
  const { reach, arc } = s.blow,
    far = (o: Spot) => Math.hypot(o.x - s.x, (o.y - 3 - s.y) * 1.1);
  return all
    .filter((o) => {
      const d = far(o);
      return d < reach && (d < 12 || ((o.x - s.x) * s.dx + (o.y - 3 - s.y) * s.dy) / d >= arc);
    })
    .sort((a, b) => far(a) - far(b))
    .slice(0, s.blow.all ? undefined : 1);
}
