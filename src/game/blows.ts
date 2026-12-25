/*
 * OS GOLPES de quem joga. Mude aqui o tempo, o alcance e o dano de cada um.
 */
import type { WeaponId } from '../art/arsenal';
import {
  BASH,
  BASH_BACK,
  CHOP,
  CUT,
  CUT_BACK,
  MOON,
  PALM,
  SLAM,
  SWEEP,
  THRUST,
  VOLCANO,
  WHIRL,
} from '../pixel/moves';
import { empowered } from '../state/game';
import { radiance } from '../state/light';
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
  /** golpe do braço de luz: fica mais forte com o poder do Yurai-chefe */
  light?: true;
}
/** os ataques fortes começam nesta posição da lista; os três primeiros são os socos da sequência */
export const STRONG = 3;
export const isStrong = (n: number): boolean => n >= STRONG && n < CUT;
/** AS SEQUÊNCIAS: de mãos vazias e com cada arma */
export const FISTS: readonly number[] = [0, 1, 2];
export const CHAINS: Record<WeaponId, readonly number[]> = {
  katana: [CUT, CUT_BACK, PALM],
  naginata: [THRUST, SWEEP, CHOP],
  kanabo: [BASH, BASH_BACK, SLAM],
};
/** OS CARREGADOS: segurar o ataque por este tempo, em segundos, e soltar */
export const CHARGE = 0.55;
export const CHARGED: Record<WeaponId, number> = { katana: MOON, naginata: WHIRL, kanabo: VOLCANO };
export const isCharged = (n: number): boolean => n === MOON || n === WHIRL || n === VOLCANO;
/** a Nevasca bate a cada volta: em que partes do golpe */
export const WHIRL_BEATS: readonly number[] = [0.1, 0.32, 0.54, 0.76];
/** a Lua Azul voa: velocidade, em pontos por segundo, e por quanto tempo */
export const MOON_SPEED = 330;
export const MOON_LIFE = 0.5;
/** o Vulcão abre rachaduras em linha: a que distâncias, e com que intervalo */
export const CRACKS: readonly number[] = [40, 68, 96, 124];
export const CRACK_GAP = 0.085;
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
    light: true,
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
    light: true,
  },
  /* Lua Azul, da katana: o corte de perto; a lua que voa está em MOON_HIT */
  {
    time: 0.46,
    step: 190,
    damage: 32,
    reach: 46,
    arc: 0,
    all: true,
    push: 200,
    lift: 110,
    stop: 0.08,
    shake: 3,
    light: true,
  },
  /* naginata: estocada longa e reta, varrida larga e corte por cima */
  {
    time: 0.34,
    step: 110,
    damage: 12,
    reach: 68,
    arc: 0.82,
    all: true,
    push: 120,
    lift: 60,
    stop: 0.03,
    shake: 0,
  },
  {
    time: 0.38,
    step: 50,
    damage: 14,
    reach: 62,
    arc: -0.1,
    all: true,
    push: 150,
    lift: 80,
    stop: 0.035,
    shake: 0,
  },
  {
    time: 0.5,
    step: 120,
    damage: 24,
    reach: 64,
    arc: 0.45,
    all: true,
    push: 210,
    lift: 130,
    stop: 0.07,
    shake: 2.5,
  },
  /* Nevasca: este dano a cada volta, em todos em volta */
  {
    time: 1,
    step: 0,
    damage: 15,
    reach: 62,
    arc: -1,
    all: true,
    push: 110,
    lift: 60,
    stop: 0.025,
    shake: 1.5,
  },
  /* kanabo: duas pancadas pesadas e uma martelada que sacode o chão */
  {
    time: 0.5,
    step: 90,
    damage: 22,
    reach: 46,
    arc: 0.15,
    all: true,
    push: 230,
    lift: 100,
    stop: 0.07,
    shake: 1.5,
  },
  {
    time: 0.5,
    step: 100,
    damage: 24,
    reach: 46,
    arc: 0.15,
    all: true,
    push: 240,
    lift: 110,
    stop: 0.07,
    shake: 1.5,
  },
  {
    time: 0.7,
    step: 130,
    damage: 44,
    reach: 52,
    arc: 0.1,
    all: true,
    push: 170,
    lift: 200,
    stop: 0.12,
    shake: 5,
  },
  /* Vulcão: a pancada; o fogo que corre pelo chão está em FIRE_HIT */
  {
    time: 0.85,
    step: 150,
    damage: 46,
    reach: 54,
    arc: 0,
    all: true,
    push: 200,
    lift: 210,
    stop: 0.12,
    shake: 7,
  },
];
/** a lua que voa, em cada um por quem passa */
export const MOON_HIT: Blow = {
  time: 1,
  step: 0,
  damage: 26,
  reach: 30,
  arc: -0.9,
  all: true,
  push: 200,
  lift: 100,
  stop: 0.02,
  shake: 0,
  light: true,
};
/** cada rachadura em fogo; ninguém é queimado duas vezes pelo mesmo golpe */
export const FIRE_HIT: Blow = {
  time: 1,
  step: 0,
  damage: 30,
  reach: 30,
  arc: -1,
  all: true,
  push: 150,
  lift: 210,
  stop: 0.02,
  shake: 0,
};

/** Lança Celeste: em cada um que o raio atravessa */
export const LANCE_HIT: Blow = {
  time: 1,
  step: 0,
  damage: 52,
  reach: 26,
  arc: -0.9,
  all: true,
  push: 260,
  lift: 120,
  stop: 0.02,
  shake: 0,
  light: true,
};
/** Maré Serena: em cada um que a onda alcança; o tamanho dela fica em radiance.ts */
export const TIDE_HIT: Blow = {
  time: 1,
  step: 0,
  damage: 24,
  reach: 100,
  arc: -1,
  all: true,
  push: 230,
  lift: 130,
  stop: 0,
  shake: 0,
  light: true,
};
/** Lâminas de Vento, de Hayate: cada uma das cinco */
export const WIND_HIT: Blow = {
  time: 1,
  step: 0,
  damage: 24,
  reach: 24,
  arc: -1,
  all: true,
  push: 170,
  lift: 70,
  stop: 0,
  shake: 0,
};
/** Mil Folhas, de Hayate: em todos em volta; o tamanho fica em mate.ts */
export const STORM_HIT: Blow = {
  time: 1,
  step: 0,
  damage: 120,
  reach: 230,
  arc: -1,
  all: true,
  push: 240,
  lift: 170,
  stop: 0,
  shake: 0,
};
/** Véu da Lua: o empurrão em quem bate nele */
export const VEIL_HIT: Blow = {
  time: 1,
  step: 0,
  damage: 8,
  reach: 62,
  arc: -1,
  all: true,
  push: 270,
  lift: 100,
  stop: 0,
  shake: 0,
  light: true,
};

/** BÔNUS: golpe no ar, golpe saindo do rolamento e ataque forte logo depois de acertar o terceiro soco */
export const BOOST = { air: 1.25, rush: 1.3, finish: 1.25 };
/** quanto os golpes do braço de luz crescem com o poder do Yurai-chefe */
export const EMBER_BOOST = 1.25;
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
  /** quem este golpe já acertou e não acerta outra vez */
  seen?: Set<object>;
}
export type Spot = { x: number; y: number };

export const damageOf = ({ blow, boost }: Swing): number =>
  Math.round(
    blow.damage *
      boost *
      (blow.light ? radiance() * (empowered() ? EMBER_BOOST : 1) : 1) *
      (1 + worth('strength') / 100) *
      (1 + (Math.random() * 2 - 1) * VARY),
  );

/** experiência de um golpe no treino: quanto mais difícil o golpe, mais ele ensina */
export const lessonOf = ({ blow, boost }: Swing): number =>
  Math.max(1, Math.round((blow.damage * boost) / 8));

/** quem o golpe alcança, do mais perto para o mais longe */
export function caught<T extends Spot & object>(s: Swing, all: readonly T[]): T[] {
  const { reach, arc } = s.blow,
    far = (o: Spot) => Math.hypot(o.x - s.x, (o.y - 3 - s.y) * 1.1);
  const hit = all
    .filter((o) => {
      const d = far(o);
      return (
        !s.seen?.has(o) && d < reach && (d < 12 || ((o.x - s.x) * s.dx + (o.y - 3 - s.y) * s.dy) / d >= arc)
      );
    })
    .sort((a, b) => far(a) - far(b))
    .slice(0, s.blow.all ? undefined : 1);
  hit.forEach((o) => s.seen?.add(o));
  return hit;
}
