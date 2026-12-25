import { TAU, abs, cos, ctxOf, floor, max, min, sheet, sin, type Ctx } from '../art/util';
import type { WeaponId } from '../art/arsenal';
import { PALM, VOLCANO, WHIRL, hold, overhead, second, swingAt, twoHands, whirlAt, wielded } from './moves';
import { stowed, trail, whirl, wield } from './weapons';
import { bow, crescent, dot, lance, rgba, sparks, type Paint } from './brush';
import { R, shadow } from './draw';
import { sack } from './rice';

/*
 * PERSONAGENS EM PIXEL. Cada um é montado por peças (cabelo, rosto, mangas, saia...) em 24 quadros
 * de caminhada. Pernas e tronco são imagens separadas: o tronco sobe, desce e respira sem saltos. Depois, "crisp" deixa só as cores da paleta e contorna a figura.
 */
type Family = 'odashi' | 'atsu' | 'mother';
export type Who =
  | Family
  | 'elder'
  | 'hostess'
  | 'merchant'
  | 'farmer'
  | 'sweeper'
  | 'neighbor'
  | 'carpenter'
  | 'weaver'
  | 'kid'
  | 'crone'
  | 'smith'
  | 'master'
  | 'hunter'
  | 'healer'
  | 'miner'
  | 'girl'
  | 'refugee'
  | 'trader'
  | 'striker'
  | 'captain'
  | 'monk'
  | 'cook'
  | 'bard'
  | 'gardener'
  | 'guard'
  | 'noble'
  | 'lady'
  | 'courier'
  | 'shogun'
  | 'herald'
  | 'veteran';
export type Facing = 'down' | 'up' | 'left' | 'right';
type Side = 'down' | 'up' | 'side';

/** o contorno · k h H L cabelo, do escuro ao brilho · S s pele · R r q roupa · t T gola · O P faixa · M l m saia */
type Key =
  | 'o'
  | 'k'
  | 'h'
  | 'H'
  | 'L'
  | 'S'
  | 's'
  | 'b'
  | 'R'
  | 'r'
  | 'q'
  | 't'
  | 'T'
  | 'O'
  | 'P'
  | 'M'
  | 'l'
  | 'm'
  | 'e'
  | 'i'
  | 'w'
  | 'W'
  | 'x'
  | 'y'
  | 'z';
/** o braço de luz: contorno, corpo, claro e miolo */
const LIGHT = { '1': '#1d5fd0', '2': '#3f9dff', '3': '#9fe2ff', '4': '#ffffff' };
type Shade = Key | keyof typeof LIGHT;
type Look = {
  legs: number;
  colors: Record<Key, string>;
  /** de quem empresta o corpo e o corte de cabelo */
  body?: Family;
  hat?: boolean;
  beard?: boolean;
  /** lenço amarrado na cabeça */
  scarf?: boolean;
  /** faixa amarrada na testa */
  band?: boolean;
  /** avental de couro */
  apron?: boolean;
  /** pele de animal nos ombros */
  fur?: boolean;
  /** manchas de carvão no rosto */
  soot?: boolean;
  /** rugas no rosto */
  aged?: boolean;
  /** armadura de lâminas, com ombreiras */
  armor?: boolean;
  /** careca: as cores do cabelo são as da pele */
  bald?: boolean;
  /** colar de contas grandes */
  beads?: boolean;
};

const base = {
  S: '#b9805f',
  s: '#e6b48e',
  b: '#8f5442',
  e: '#1c1216',
  w: '#d9ceb6',
  W: '#948873',
  z: '#5c2424',
};
const FAMILY: Record<Family, Look> = {
  odashi: {
    legs: 19,
    colors: {
      ...base,
      o: '#0f0d14',
      k: '#16161f',
      h: '#272935',
      H: '#3e4352',
      L: '#646c7e',
      R: '#1a2a44',
      r: '#2b4568',
      q: '#48698f',
      t: '#cfc3a8',
      T: '#857862',
      O: '#5e1f24',
      P: '#8f3530',
      M: '#25232b',
      l: '#3d3a44',
      m: '#5a5661',
      i: '#6b4a2c',
      x: '#9c2f2c',
      y: '#a8823e',
    },
  },
  atsu: {
    legs: 18,
    colors: {
      ...base,
      o: '#150c10',
      k: '#33190f',
      h: '#532c1b',
      H: '#7a4629',
      L: '#a8693c',
      R: '#4c1520',
      r: '#7a2630',
      q: '#a54640',
      t: '#d6c8ac',
      T: '#8a7a62',
      O: '#6e4c1e',
      P: '#a8782f',
      M: '#272130',
      l: '#403648',
      m: '#605268',
      i: '#6b4a2c',
      x: '#c9b48a',
      y: '#d0a04a',
    },
  },
  mother: {
    legs: 23,
    colors: {
      ...base,
      o: '#120d0e',
      k: '#1f1513',
      h: '#33241f',
      H: '#524037',
      L: '#7a6454',
      R: '#2c3d36',
      r: '#45594c',
      q: '#667a66',
      t: '#d6cab0',
      T: '#87786a',
      O: '#3d2230',
      P: '#643848',
      M: '#304239',
      l: '#45594c',
      m: '#61765f',
      i: '#6b4a2c',
      x: '#9c2f2c',
      y: '#c29a4c',
    },
  },
};

/** cores da roupa de um morador: roupa (3 tons), faixa (2) e calça ou saia (3) */
const dressed = (from: Family, roupa: string[], faixa: string[], baixo: string[], more: object = {}) => ({
  ...FAMILY[from].colors,
  R: roupa[0]!,
  r: roupa[1]!,
  q: roupa[2]!,
  O: faixa[0]!,
  P: faixa[1]!,
  M: baixo[0]!,
  l: baixo[1]!,
  m: baixo[2]!,
  ...more,
});
const GRAY = { k: '#6a6664', h: '#938e88', H: '#b3aea4', L: '#cfcabd', S: '#a5765a', s: '#d3a27e' };
/* MORADORES DA VILA */
const LOOKS = {
  ...FAMILY,
  elder: {
    legs: 16,
    body: 'odashi',
    beard: true,
    colors: dressed(
      'odashi',
      ['#3a3630', '#5a5447', '#7a7260'],
      ['#4a2c22', '#74472f'],
      ['#2a2622', '#423c34', '#5e564a'],
      GRAY,
    ),
  },
  hostess: {
    legs: 22,
    body: 'mother',
    colors: dressed(
      'mother',
      ['#5c2f1e', '#8a4a2c', '#ae6c42'],
      ['#26344e', '#40557a'],
      ['#54301f', '#7e4630', '#a06444'],
    ),
  },
  merchant: {
    legs: 19,
    body: 'odashi',
    colors: dressed(
      'odashi',
      ['#24443c', '#38655a', '#588678'],
      ['#6a4a1c', '#a07a34'],
      ['#2c2620', '#463c32', '#64584a'],
    ),
  },
  farmer: {
    legs: 18,
    body: 'odashi',
    hat: true,
    colors: dressed(
      'odashi',
      ['#453a2a', '#6b5b40', '#8c7a58'],
      ['#6e522c', '#a98a52'],
      ['#26303a', '#3c4a56', '#5a6a76'],
      {
        y: '#c4a468',
        S: '#94623f',
        s: '#c08a62',
      },
    ),
  },
  sweeper: {
    legs: 21,
    body: 'mother',
    scarf: true,
    colors: dressed(
      'mother',
      ['#6e6a62', '#989286', '#bab4a4'],
      ['#5e1c1b', '#8a3428'],
      ['#5a1f1e', '#7e302a', '#9c4a3c'],
    ),
  },
  neighbor: {
    legs: 21,
    body: 'mother',
    colors: dressed(
      'mother',
      ['#2b3557', '#445180', '#6874a2'],
      ['#6a4a1c', '#a8823e'],
      ['#28314f', '#3e4a74', '#5c6994'],
      {
        h: '#4a2f22',
        H: '#6c4832',
      },
    ),
  },
  carpenter: {
    legs: 20,
    body: 'odashi',
    colors: dressed(
      'odashi',
      ['#4e2418', '#743a26', '#965840'],
      ['#1f2a3c', '#34455e'],
      ['#2a2a30', '#43434c', '#60606a'],
    ),
  },
  weaver: {
    legs: 20,
    body: 'mother',
    scarf: true,
    colors: dressed(
      'mother',
      ['#43284a', '#64406c', '#87608c'],
      ['#44502c', '#6b7a44'],
      ['#3c2542', '#583a60', '#785680'],
    ),
  },
  kid: {
    legs: 11,
    body: 'odashi',
    colors: dressed(
      'odashi',
      ['#6a4a1a', '#98702a', '#bd9446'],
      ['#4e2020', '#7c3830'],
      ['#2c3a34', '#455a50', '#62786c'],
      {
        h: '#38241c',
        H: '#54392b',
        k: '#20140f',
      },
    ),
  },
  crone: {
    legs: 17,
    body: 'mother',
    aged: true,
    colors: dressed(
      'mother',
      ['#4a3140', '#6e4a58', '#936c74'],
      ['#5a4420', '#8f7034'],
      ['#3a2a36', '#584150', '#77606c'],
      GRAY,
    ),
  },
  /* A VILA DOS FERREIROS */
  smith: {
    legs: 20,
    body: 'odashi',
    band: true,
    apron: true,
    soot: true,
    colors: dressed(
      'odashi',
      ['#5c2a16', '#8a4422', '#b06638'],
      ['#4a3020', '#6e4a30'],
      ['#2c2a32', '#474350', '#656072'],
      { k: '#2a130c', h: '#54281a', H: '#7c4028', L: '#a8623c', x: '#d8c8a4' },
    ),
  },
  master: {
    legs: 19,
    body: 'odashi',
    beard: true,
    band: true,
    apron: true,
    colors: dressed(
      'odashi',
      ['#22262e', '#383f4a', '#545d6a'],
      ['#5e1f24', '#8f3530'],
      ['#26222a', '#3c3742', '#56505e'],
      { ...GRAY, x: '#a8342c' },
    ),
  },
  hunter: {
    legs: 21,
    body: 'atsu',
    fur: true,
    colors: dressed(
      'atsu',
      ['#22382e', '#365444', '#53745e'],
      ['#4e3018', '#7a5028'],
      ['#2e261e', '#483c30', '#665646'],
      { k: '#12121a', h: '#23232e', H: '#3a3b4a', L: '#5c6074', w: '#b9a486', W: '#7a6850' },
    ),
  },
  healer: {
    legs: 22,
    body: 'mother',
    scarf: true,
    colors: dressed(
      'mother',
      ['#3c5a5c', '#5f8482', '#8aaaa4'],
      ['#6a5a2c', '#9c8a4a'],
      ['#2c4648', '#46686a', '#678a8a'],
    ),
  },
  miner: {
    legs: 18,
    body: 'odashi',
    scarf: true,
    soot: true,
    colors: dressed(
      'odashi',
      ['#3a3a40', '#585860', '#7a7a82'],
      ['#6a4a1c', '#a07a34'],
      ['#2c241e', '#463a30', '#62544a'],
      { t: '#c9a13c', T: '#8a6a20' },
    ),
  },
  girl: {
    legs: 11,
    body: 'atsu',
    colors: dressed(
      'atsu',
      ['#7a2c46', '#b04a62', '#d47c88'],
      ['#4a5a2c', '#74884a'],
      ['#4a2038', '#6e3450', '#8e506a'],
    ),
  },
  refugee: {
    legs: 20,
    body: 'mother',
    scarf: true,
    aged: true,
    colors: dressed(
      'mother',
      ['#3e3630', '#5e5348', '#7e7264'],
      ['#4a2c22', '#74472f'],
      ['#342c28', '#4e443c', '#6a5e54'],
      { t: '#8a7a68', T: '#5c5044', ...{ h: '#4a4442', H: '#6e6662' } },
    ),
  },
  trader: {
    legs: 21,
    body: 'mother',
    colors: dressed(
      'mother',
      ['#4a1e52', '#70347a', '#985a9e'],
      ['#8a6a1c', '#d0a43c'],
      ['#2a2244', '#403664', '#5c5284'],
      { h: '#2a1c2c', H: '#4a3650' },
    ),
  },
  striker: {
    legs: 20,
    body: 'odashi',
    band: true,
    apron: true,
    colors: dressed(
      'odashi',
      ['#3a4450', '#586674', '#7c8c98'],
      ['#4a3020', '#6e4a30'],
      ['#26262c', '#3e3e46', '#5a5a64'],
      { x: '#d8c8a4' },
    ),
  },
  /* A CIDADE DO GRANDE SHOGUNATO */
  captain: {
    legs: 21,
    body: 'odashi',
    armor: true,
    aged: true,
    colors: dressed(
      'odashi',
      ['#2c2834', '#4a4658', '#767288'],
      ['#4a1614', '#7a2a24'],
      ['#241a34', '#3a2a52', '#584474'],
      { k: '#1c1b20', h: '#35343c', H: '#66646e', L: '#a8a6ae', x: '#d04a34', y: '#e0b244' },
    ),
  },
  monk: {
    legs: 18,
    body: 'mother',
    bald: true,
    beads: true,
    aged: true,
    colors: dressed(
      'mother',
      ['#93500e', '#cf8420', '#f0b450'],
      ['#4a1c2c', '#7a3c50'],
      ['#84460c', '#b87018', '#dc9a38'],
      {
        k: '#c48c68',
        h: '#e6b48e',
        H: '#f2cca6',
        L: '#fde4c6',
        x: '#6a3418',
        y: '#a45c34',
        w: '#f6efe0',
        W: '#c4b496',
      },
    ),
  },
  cook: {
    legs: 18,
    body: 'odashi',
    band: true,
    apron: true,
    colors: dressed(
      'odashi',
      ['#1f4a78', '#3a76ac', '#74a8d4'],
      ['#7a1e1a', '#b8392c'],
      ['#26262c', '#3e3e46', '#5a5a64'],
      { i: '#e4dac4', x: '#f6efe0', k: '#1c1412', h: '#342624', H: '#5a4844' },
    ),
  },
  bard: {
    legs: 20,
    body: 'atsu',
    colors: dressed(
      'atsu',
      ['#642a5c', '#a4508a', '#dc88b0'],
      ['#8a641c', '#e0b850'],
      ['#4a2050', '#74386e', '#a05c94'],
      { k: '#12202e', h: '#234056', H: '#3e6c86', L: '#84c0d0', x: '#ffd0dc' },
    ),
  },
  gardener: {
    legs: 18,
    body: 'atsu',
    hat: true,
    apron: true,
    colors: dressed(
      'atsu',
      ['#2c5424', '#4c7e38', '#84b05c'],
      ['#8a5e26', '#b88a44'],
      ['#3a2a1e', '#5a4430', '#7c6248'],
      { y: '#dcb868', i: '#8a5a36' },
    ),
  },
  guard: {
    legs: 20,
    body: 'odashi',
    hat: true,
    armor: true,
    colors: dressed(
      'odashi',
      ['#26303e', '#42526a', '#6e8298'],
      ['#1c2430', '#343f50'],
      ['#1c2c48', '#2f466c', '#4c6894'],
      { y: '#76879a', x: '#5a88c8', w: '#c8bca4', W: '#8a7e6a' },
    ),
  },
  noble: {
    legs: 21,
    body: 'odashi',
    colors: dressed(
      'odashi',
      ['#3c1a4a', '#5e3270', '#8a5a9c'],
      ['#8a6a1c', '#d0a43c'],
      ['#1e2436', '#323c58', '#525f82'],
      { k: '#14141a', h: '#26262e', H: '#42424e' },
    ),
  },
  lady: {
    legs: 22,
    body: 'mother',
    colors: dressed(
      'mother',
      ['#7a2c3c', '#b85464', '#e08c90'],
      ['#2c4a5c', '#4c7c90'],
      ['#6a2638', '#a04658', '#cc747c'],
      { k: '#141018', h: '#26202a', H: '#463c4c', x: '#ffd0dc' },
    ),
  },
  /* O CASTELO */
  courier: {
    legs: 20,
    body: 'odashi',
    band: true,
    colors: dressed(
      'odashi',
      ['#1d4a4e', '#2f7672', '#6fb0a0'],
      ['#8a5e1c', '#d8a63c'],
      ['#23262e', '#3a4048', '#5c646c'],
      { x: '#e8c04a', k: '#22140e', h: '#40281a', H: '#684630' },
    ),
  },
  shogun: {
    legs: 21,
    body: 'odashi',
    armor: true,
    beard: true,
    aged: true,
    colors: dressed(
      'odashi',
      ['#4a0e18', '#7c1a26', '#b43c3c'],
      ['#8a6414', '#e8bc48'],
      ['#1c1418', '#30222a', '#4c3840'],
      { k: '#17161a', h: '#2a282e', H: '#5a5860', L: '#9c9aa2', x: '#e8bc48', y: '#e8bc48' },
    ),
  },
  herald: {
    legs: 20,
    body: 'odashi',
    band: true,
    colors: dressed(
      'odashi',
      ['#3a2a1c', '#5e4630', '#8c7050'],
      ['#4a1614', '#8c2c24'],
      ['#262226', '#3e383c', '#5c5458'],
      { x: '#c8402c', k: '#141014', h: '#282228', H: '#463c44' },
    ),
  },
  /* AS TERMAS */
  veteran: {
    legs: 21,
    body: 'odashi',
    fur: true,
    band: true,
    colors: dressed(
      'odashi',
      ['#1c2030', '#323a50', '#566280'],
      ['#5c2a14', '#9c5424'],
      ['#241c1a', '#3e322c', '#5e4e44'],
      {
        ...{ k: '#141016', h: '#2a2228', H: '#463a40', L: '#75645f', x: '#3a6a78' },
        ...{ S: '#a87050', s: '#dca67c', w: '#c0a888', W: '#7c6448' },
      },
    ),
  },
} as Record<Who, Look>;

export interface Pose {
  facing?: Facing;
  /** passos dados; só importa quando moving */
  step?: number;
  moving?: boolean;
  /** tempo, para respirar e piscar */
  t?: number;
  asleep?: boolean;
  /** altura do salto, em pontos, e se já está caindo */
  z?: number;
  falling?: boolean;
  /** no salto duplo: o braço de luz empurra para baixo */
  lifting?: boolean;
  /** a arma que carrega */
  weapon?: WeaponId | undefined;
  /** joelhos absorvendo a queda, de 1 a 0 */
  land?: number;
  /** soco: qual da sequência (0, 1, 2) ou qual ataque forte (3 a 6), soco de luz (9) ou golpe de arma, como em moves.ts, e o momento dele, de 0 a 1 */
  /** tilt: inclinação do golpe, em passos de 22,5 graus; de lado, positiva para baixo; de frente ou de costas, para a direita */
  punch?: { n: number; k: number; tilt?: number } | undefined;
  /** rolamento, de 0 (começo) a 1 (de pé outra vez) */
  roll?: number;
  /** rastro: só a figura, sem sombra */
  ghost?: boolean;
  /** tamanho da passada, de 0 a 1: cresce com a velocidade */
  pace?: number;
  /** ajoelhado ou sentado */
  low?: boolean;
  talking?: boolean;
  /** mexendo nas panelas, de costas */
  cooking?: boolean;
  /** sacola de arroz nas costas */
  sack?: boolean;
  /** sem o braço esquerdo */
  maimed?: boolean;
  /** com o braço esquerdo feito de luz */
  radiant?: boolean;
  /** o braço de luz está coberto por um pano */
  wrapped?: boolean;
  /** desenha só o que é feito de luz, para brilhar por cima da noite */
  glowing?: boolean;
}

const CW = 56,
  CH = 76,
  CX = 28,
  FOOT = 70;
/** quadros de uma passada completa, com os dois pés */
export const STEPS = 24;
const cache = new Map<string, Sprite>();

/** deixa só cores da paleta, sem bordas borradas, e acrescenta o contorno */
export function crisp(c: HTMLCanvasElement, colors: Record<string, string>): void {
  const x = ctxOf(c),
    d = x.getImageData(0, 0, c.width, c.height),
    p = d.data,
    rgb = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)),
    pal = Object.values(colors).map(rgb),
    ink = rgb(colors['o']!),
    solid = new Uint8Array(c.width * c.height);
  for (let i = 0; i < solid.length; i++) {
    const a = i * 4;
    if (p[a + 3]! < 120) {
      p[a + 3] = 0;
      continue;
    }
    solid[i] = 1;
    let best = pal[0]!,
      least = 1e9;
    for (const q of pal) {
      const e = (q[0]! - p[a]!) ** 2 + (q[1]! - p[a + 1]!) ** 2 + (q[2]! - p[a + 2]!) ** 2;
      if (e < least) {
        least = e;
        best = q;
      }
    }
    p.set([best[0]!, best[1]!, best[2]!, 255], a);
  }
  for (let i = 0; i < solid.length; i++)
    if (!solid[i] && (solid[i - 1] || solid[i + 1] || solid[i - c.width] || solid[i + c.width]))
      p.set([ink[0]!, ink[1]!, ink[2]!, 255], i * 4);
  x.putImageData(d, 0, 0);
}

/** separa numa folha só os pontos feitos de luz */
function onlyLight(c: HTMLCanvasElement): HTMLCanvasElement {
  const out = sheet(c.width, c.height),
    x = ctxOf(out),
    d = ctxOf(c).getImageData(0, 0, c.width, c.height),
    p = d.data,
    bright = new Set(Object.values(LIGHT).map((s) => parseInt(s.slice(1), 16)));
  for (let i = 0; i < p.length; i += 4)
    if (!bright.has((p[i]! << 16) | (p[i + 1]! << 8) | p[i + 2]!)) p[i + 3] = 0;
  x.putImageData(d, 0, 0);
  return out;
}

interface Frame {
  side: Side;
  /** 0 a STEPS - 1 andando; -1 parado */
  f: number;
  /** tamanho da passada: menor ao arrancar e ao parar */
  amp: number;
  shut: boolean;
  low: boolean;
  talk: boolean;
  cook: number;
  /** 0 no chão, 1 subindo, 2 caindo, 3 empurrado pela onda do braço de luz */
  air: number;
  /** golpe da sequência (0, 1 ou 2), ataque forte (3 soco, 4 chute frontal, 5 chute giratório, 6 martelo), soco de luz (9), golpe de arma (moves.ts) ou nenhum (-1) */
  blow: number;
  /** inclinação do golpe, como em Pose */
  tilt: number;
  /** braço do golpe, de 0 (recolhido) a 1 (esticado); no ataque forte, até -1 (puxado para trás) */
  reach: number;
  gone: Gone;
  /** qual braço é feito de luz, contado como o que falta */
  light: Gone;
  /** esse braço está enrolado em um pano */
  wrap: boolean;
}

/**
 * Qual braço do desenho falta: 0 nenhum, 1 o de trás (de frente, o da direita da tela), -1 o da frente
 * (de costas, o da esquerda da tela). É sempre o braço esquerdo da pessoa.
 */
type Gone = -1 | 0 | 1;
const goneAt = (facing: Facing): Gone => (facing === 'down' || facing === 'right' ? 1 : -1);

interface Sprite {
  legs: HTMLCanvasElement;
  top: HTMLCanvasElement;
  /** só os pontos feitos de luz */
  light?: HTMLCanvasElement | undefined;
}

/** pincéis: elipse, polígono, retângulo e membro (braço, perna, mecha), sempre com uma cor da paleta */
export function brush<K extends string>(at: () => Ctx, C: Record<K, string>) {
  const P = (k: K, ...pts: [number, number][]) => {
    const x = at();
    x.fillStyle = C[k];
    x.beginPath();
    pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b)));
    x.fill();
  };
  return {
    P,
    E: (k: K, a: number, b: number, rx: number, ry: number) => {
      const x = at();
      x.fillStyle = C[k];
      x.beginPath();
      x.ellipse(a, b, rx, ry, 0, 0, TAU);
      x.fill();
    },
    D: (k: K, a: number, b: number, w = 1, h = 1) => {
      const x = at();
      x.fillStyle = C[k];
      x.fillRect(floor(a), floor(b), w, h);
    },
    /** pedaço de um ponto a outro, com a largura em cada ponta */
    limb: (k: K, a: number, b: number, wa: number, c: number, d: number, wd: number) => {
      const n = Math.hypot(c - a, d - b) || 1,
        u = -(d - b) / n,
        v = (c - a) / n;
      P(
        k,
        [a + u * wa, b + v * wa],
        [a - u * wa, b - v * wa],
        [c - u * wd, d - v * wd],
        [c + u * wd, d + v * wd],
      );
    },
  };
}

/** quadros do rolamento */
const TURNS = 28;
/** um ponto do corpo: [quanto está à frente, altura do chão] */
type Joint = [number, number];
interface Tumble {
  /** momento, de 0 a 1 */
  at: number;
  hip: Joint;
  chest: Joint;
  head: Joint;
  hand: Joint;
  knee: Joint;
  foot: Joint;
  /** giro da cabeça para a frente, em graus */
  spin: number;
}
/* POSES DO ROLAMENTO: lança o corpo, apoia as mãos, passa pelos ombros e pelas costas e se levanta */
const TUMBLE: Tumble[] = [
  {
    at: 0,
    hip: [-1, 18],
    chest: [5, 27],
    head: [10, 33],
    hand: [13, 20],
    knee: [3, 10],
    foot: [-3, 1],
    spin: 25,
  },
  {
    at: 0.16,
    hip: [-3, 17],
    chest: [5, 14],
    head: [10, 9],
    hand: [12, 1],
    knee: [-7, 11],
    foot: [-13, 5],
    spin: 95,
  },
  {
    at: 0.34,
    hip: [1, 18],
    chest: [-1, 8],
    head: [4, 6],
    hand: [9, 8],
    knee: [8, 15],
    foot: [4, 21],
    spin: 175,
  },
  {
    at: 0.52,
    hip: [5, 7],
    chest: [-4, 7],
    head: [-8, 11],
    hand: [7, 12],
    knee: [9, 16],
    foot: [14, 11],
    spin: 280,
  },
  {
    at: 0.7,
    hip: [-2, 7],
    chest: [0, 16],
    head: [4, 22],
    hand: [9, 11],
    knee: [8, 11],
    foot: [4, 1],
    spin: 368,
  },
  {
    at: 0.86,
    hip: [-1, 14],
    chest: [3, 24],
    head: [6, 31],
    hand: [8, 17],
    knee: [5, 9],
    foot: [0, 1],
    spin: 376,
  },
  {
    at: 1,
    hip: [0, 19],
    chest: [1, 30],
    head: [1, 38],
    hand: [2, 19],
    knee: [1, 10],
    foot: [0, 1],
    spin: 362,
  },
];
function tumbleAt(u: number): Tumble {
  const i = max(
      1,
      TUMBLE.findIndex((k) => k.at >= u),
    ),
    a = TUMBLE[i - 1]!,
    b = TUMBLE[i]!,
    k = (u - a.at) / (b.at - a.at),
    mix = (m: number, n: number) => m + (n - m) * k,
    j = (m: Joint, n: Joint): Joint => [mix(m[0], n[0]), mix(m[1], n[1])];
  return {
    at: u,
    hip: j(a.hip, b.hip),
    chest: j(a.chest, b.chest),
    head: j(a.head, b.head),
    hand: j(a.hand, b.hand),
    knee: j(a.knee, b.knee),
    foot: j(a.foot, b.foot),
    spin: mix(a.spin, b.spin),
  };
}

const rolls = new Map<string, HTMLCanvasElement>();
const rollLights = new Map<string, HTMLCanvasElement>();
/** um quadro do rolamento, com os pés de quem rola em (CX, FOOT) */
function tumble(
  who: Who,
  side: Side,
  f: number,
  gone: Gone,
  light: Gone,
  wrap = false,
  glowing = false,
): HTMLCanvasElement {
  const key = `${who}${side}${f}/${gone}${light}${wrap}`,
    known = rolls.get(key);
  if (known && glowing) {
    let bright = rollLights.get(key);
    if (!bright) rollLights.set(key, (bright = onlyLight(known)));
    return bright;
  }
  if (known) return known;
  const C: Record<Shade, string> = { ...LOOKS[who].colors, ...LIGHT },
    c = sheet(CW, CH + 10),
    x = ctxOf(c),
    { E, P, D, limb } = brush(() => x, C),
    boy = who === 'odashi',
    { hip, chest, head, hand, knee, foot, spin } = tumbleAt(f / (TURNS - 1)),
    a = (spin * Math.PI) / 180,
    hand3: Shade = wrap ? 't' : '3',
    limb2: Shade = wrap ? 't' : '2';
  x.translate(CX, FOOT);

  if (side === 'side') {
    const at = ([m, n]: Joint, dx = 0): [number, number] => [m + dx, -n],
      seg = (k: Shade, m: [number, number], wm: number, n: [number, number], wn: number) => {
        limb(k, m[0], m[1], wm, n[0], n[1], wn);
        E(k, m[0], m[1], wm, wm);
        E(k, n[0], n[1], wn, wn);
      },
      leg = (near: boolean, dx: number) => {
        const h = at(hip, dx * 0.4),
          k = at(knee, dx),
          s = at(foot, dx),
          toe = Math.atan2(k[1] - s[1], k[0] - s[0]) + Math.PI / 2;
        seg(near ? 'w' : 'W', k, 2.2, s, 1.6);
        limb(
          'i',
          s[0] - cos(toe) * 1.6,
          s[1] - sin(toe) * 1.6,
          1.4,
          s[0] + cos(toe) * 3.4,
          s[1] + sin(toe) * 3.4,
          1.2,
        );
        seg(near ? 'l' : 'M', h, 4.2, k, 3.6);
        if (near) limb('m', h[0], h[1] - 1.6, 0.6, k[0], k[1] - 1.6, 0.6);
      },
      arm = (near: boolean, dx: number) => {
        const s = at(chest, dx * 0.5),
          h = at(hand, dx),
          e: [number, number] = [(s[0] + h[0]) / 2 - 1, (s[1] + h[1]) / 2 + 1.4];
        const bright = light === (near ? -1 : 1);
        E(bright ? hand3 : 's', h[0], h[1], 1.8, 1.8);
        seg(bright ? limb2 : near ? 'w' : 'W', e, 1.9, h, 1.4);
        if (bright && !wrap) limb('4', e[0], e[1], 0.6, h[0], h[1], 0.6);
        seg(near ? 'r' : 'R', s, 2.6, e, 2.8);
        if (near) limb('q', s[0] - 1, s[1] - 1, 0.7, e[0] - 1, e[1] - 1.4, 0.7);
      };
    if (gone !== 1) arm(false, 2.4);
    leg(false, 2.6);
    /* tronco, com as costas arredondadas */
    const h = at(hip),
      s = at(chest),
      n = Math.hypot(s[0] - h[0], s[1] - h[1]) || 1,
      back: [number, number] = [
        (h[0] + s[0]) / 2 + ((s[1] - h[1]) / n) * 1.8,
        (h[1] + s[1]) / 2 - ((s[0] - h[0]) / n) * 1.8,
      ];
    seg('R', h, 4.6, back, 5.2);
    seg('R', back, 5.2, s, 4.6);
    seg('r', [h[0] - 0.4, h[1] - 0.8], 3.8, [back[0] - 0.4, back[1] - 0.8], 4.4);
    seg('r', [back[0] - 0.4, back[1] - 0.8], 4.4, [s[0], s[1] - 0.6], 3.8);
    leg(true, 0);
    /* faixa, atravessada na cintura */
    const ux = (back[0] - h[0]) / (n / 2),
      uy = (back[1] - h[1]) / (n / 2),
      bx = h[0] + ux * 2,
      by = h[1] + uy * 2;
    limb('O', bx - uy * 4.6, by + ux * 4.6, 1.7, bx + uy * 4.6, by - ux * 4.6, 1.7);
    limb('y', bx - uy * 4.6, by + ux * 4.6, 0.5, bx + uy * 4.6, by - ux * 4.6, 0.5);
    /* cabeça */
    x.save();
    x.translate(head[0], -head[1]);
    x.rotate(a);
    if (boy) {
      P('k', [-2, -6], [-6, -10], [-11, -9], [-15, -3], [-10, -4], [-5, -4]);
      limb('H', -6, -8, 0.6, -11, -6, 0.6);
    } else {
      P('k', [-5, -2], [-2, 5], [-6, 9], [-13, 9], [-9, 5]);
      limb('H', -6, 2, 0.6, -9, 7, 0.6);
    }
    E('k', -0.8, -0.4, 6.8, 6.8);
    P('s', [-1, -3], [5.4, -3], [5.8, 0.4], [7, 2.4], [5.6, 3.2], [5, 5.6], [1.4, 6.2], [-1.4, 3.6]);
    P('S', [-1.4, 3], [1.4, 5.4], [5, 5], [5, 6], [1.4, 6.2], [-1.4, 4]);
    limb('e', 2.8, 1, 0.7, 5.4, 1, 0.7);
    P(
      'h',
      [-6.6, 1],
      [-6.4, -3.6],
      [-3.4, -6.4],
      [1, -7],
      [4.6, -5.4],
      [6, -2],
      [3.6, -3],
      [2.4, -1],
      [0.6, -2.4],
      [-0.6, 1.6],
      [-3, 3.4],
    );
    limb('H', -3.4, -4.6, 0.9, 1.6, -5.4, 0.9);
    if (boy) limb('x', -3.4, -7.6, 1, -1.6, -5.6, 1);
    else limb('x', -6, 1.4, 1, -4, 4, 1);
    x.restore();
    if (gone !== -1) arm(true, 0);
  } else {
    /* de frente e de costas: o que está à frente aparece mais embaixo (ou mais em cima) na tela */
    const dir = side === 'down' ? 1 : -1,
      y = ([m, n]: Joint) => -n + m * 0.5 * dir,
      near = ([m, n]: Joint) => m * dir + n * 0.5,
      parts: [number, () => void][] = [];
    for (const s of [-1, 1]) {
      const lit = s < 0;
      parts.push([
        near(foot),
        () => {
          limb(lit ? 'w' : 'W', s * 4.4, y(knee), 2.3, s * 3.8, y(foot), 1.8);
          E(lit ? 'w' : 'W', s * 4.2, y(knee), 2.3, 2.3);
          E('i', s * 3.8, y(foot), 2.6, 1.7);
        },
      ]);
      parts.push([
        near([(hip[0] + knee[0]) / 2, (hip[1] + knee[1]) / 2]) + 0.1,
        () => {
          limb(lit ? 'l' : 'M', s * 3, y(hip), 4, s * 4.4, y(knee), 3.6);
          E(lit ? 'l' : 'M', s * 4.4, y(knee), 3.7, 3.4);
          E(lit ? 'l' : 'M', s * 3, y(hip), 4, 3.6);
          if (lit) limb('m', -5, y(hip), 0.6, -6, y(knee), 0.6);
        },
      ]);
      if (gone !== s)
        parts.push([
          near([(chest[0] + hand[0]) / 2, (chest[1] + hand[1]) / 2]),
          () => {
            const ex = s * 8.6,
              ey = (y(chest) + y(hand)) / 2 + 1;
            E(light === s ? hand3 : 's', s * 7.6, y(hand), 1.8, 1.8);
            limb(light === s ? limb2 : lit ? 'w' : 'W', ex, ey, 2, s * 7.6, y(hand) - 0.6, 1.6);
            limb(lit ? 'r' : 'R', s * 5.6, y(chest), 2.8, ex, ey + 0.6, 2.9);
            E(lit ? 'r' : 'R', ex, ey, 2.9, 2.4);
            E(lit ? 'r' : 'R', s * 5.4, y(chest), 2.9, 2.9);
          },
        ]);
    }
    parts.push([
      near([(chest[0] + hip[0]) / 2, (chest[1] + hip[1]) / 2]),
      () => {
        const h = y(hip),
          s = y(chest);
        E('R', 0, h, 6, 4.2);
        E('R', 0, s, 7.4, 4.8);
        P('R', [-6, h], [6, h], [7.4, s], [-7.4, s]);
        E('r', -0.8, s - 0.4, 6.2, 4);
        P('r', [-5.6, h], [3.4, h], [4.8, s], [-6.8, s]);
        const b = h + (s - h) * 0.12;
        P('O', [-6, b - 2], [6, b - 2], [6, b + 1.8], [-6, b + 1.8]);
        P('y', [-6, b + 0.2], [6, b + 0.2], [6, b + 1.2], [-6, b + 1.2]);
      },
    ]);
    parts.push([
      near(head) + 1.5,
      () => {
        const Y = y(head),
          /* para onde o rosto e o alto da cabeça apontam, vistos na tela */
          faceY = sin(a) * 4 + cos(a) * 2 * dir,
          seen = cos(a) * dir * 0.85 - sin(a) * 0.5,
          crown = -cos(a) * 7 + sin(a) * 3.5 * dir;
        if (boy) {
          limb('k', 1, Y + crown * 0.8, 2, 5, Y + crown * 1.5 + 2, 2.4);
          limb('k', 5, Y + crown * 1.5 + 2, 2.4, 9, Y + crown * 1.2 + 6, 0.8);
        } else {
          limb('k', 3, Y - crown * 0.4, 2.4, 6.4, Y - crown * 1.2, 2.2);
          limb('k', 6.4, Y - crown * 1.2, 2.2, 7.4, Y - crown * 1.8, 0.8);
        }
        E('k', 0, Y, 7, 6.8);
        E('h', -0.5, Y - 0.6, 6.2, 5.8);
        limb('H', -3.6, Y - 3.4, 0.9, 0.4, Y - 4.2, 0.9);
        if (seen > 0.12) {
          const v = Math.min(1, seen + 0.15);
          E('S', 0, Y + faceY * 0.6, 5.6, 5.2 * v);
          E('s', -0.4, Y + faceY * 0.6, 5, 4.8 * v);
          const up = Math.sign(cos(a)) || 1,
            top = Y + faceY * 0.6 - up * 4.6 * v;
          P(
            'h',
            [-5.8, top],
            [5.8, top],
            [4.4, top + up * 3 * v],
            [2, top + up * 1.6 * v],
            [0, top + up * 3.2 * v],
            [-2.4, top + up * 1.6 * v],
            [-4.8, top + up * 3.4 * v],
          );
          if (v > 0.45) for (const k of [-4, 2]) D('e', k, Y + faceY * 0.6 + up * 0.8, 2, 1);
        }
        D('x', boy ? 0 : 3, Y + (boy ? crown * 0.85 : -crown * 0.5) - 1, 3, 2);
      },
    ]);
    parts.sort((m, n) => m[0] - n[0]).forEach(([, draw]) => draw());
  }
  crisp(c, light && !wrap ? C : LOOKS[who].colors);
  rolls.set(key, c);
  return glowing ? tumble(who, side, f, gone, light, wrap, true) : c;
}

function build(who: Who, o: Frame): Sprite {
  const {
      legs,
      colors,
      body = who,
      hat,
      beard,
      scarf,
      aged,
      band,
      apron,
      fur,
      soot,
      armor,
      bald,
      beads,
    } = LOOKS[who],
    C: Record<Shade, string> = { ...colors, ...LIGHT },
    c = sheet(CW, CH),
    { side, low } = o,
    mom = body === 'mother',
    girl = body === 'atsu',
    boy = body === 'odashi',
    /** só o herói tem o cabelo comprido preso no alto */
    tail = who === 'odashi',
    walk = o.f >= 0,
    ph = (max(0, o.f) / STEPS) * TAU,
    /** balanço geral: 1 com a perna da frente adiantada, -1 com ela atrás */
    sw = walk ? cos(ph) * o.amp : 0,
    /** na tela, "para a frente" é para baixo ou para cima */
    dir = side === 'up' ? -1 : 1;
  /** cada perna: metade do tempo apoiada, indo para trás com o chão; na outra metade, no ar */
  const gait = (s: number) => {
    if (o.air === 1 || o.air === 3)
      return s > 0 ? { fwd: 0.45, up: 1.1, late: 0 } : { fwd: -0.6, up: 0.35, late: 1 };
    if (o.air === 2) return s > 0 ? { fwd: 0.35, up: 0.45, late: 0 } : { fwd: -0.35, up: 0.15, late: 0 };
    if (!walk) return { fwd: 0, up: 0, late: 0 };
    const q = (o.f / STEPS + (s > 0 ? 0 : 0.5)) % 1;
    return q < 0.5
      ? { fwd: (1 - 4 * q) * o.amp, up: 0, late: q > 0.34 ? 1 : 0 }
      : { fwd: -cos((q - 0.5) * TAU) * o.amp, up: sin((q - 0.5) * TAU) * o.amp, late: q < 0.67 ? 1 : 0 };
  };
  const kicks = o.blow === 4 || o.blow === 5,
    slant = o.tilt * STEP * (side === 'down' ? -1 : 1),
    cuts = !!wielded(o.blow),
    pair = twoHands(o.blow),
    /* qual braço bate: com uma arma, o de carne, e o outro só ajuda a segurar as grandes; no soco de luz, o de luz; nos outros, conforme o golpe */
    far = o.gone ? o.gone < 0 : cuts ? o.light < 0 : o.blow === PALM ? o.light > 0 : o.blow === 1;
  let x = ctxOf(c);
  const { E, P, D, limb } = brush(() => x, C);
  x.translate(CX, FOOT);
  const wy = -(2 + (low ? 5 : legs)),
    half = side === 'side' ? 4.4 : 5.6;

  /* ---- pernas, que não sobem com a respiração ---- */
  if (low) {
    P('l', [-half, wy], [half, wy], [9.5, 0], [-9.5, 0]);
    P('m', [-half + 1, wy], [-half + 3, wy], [-4, 0], [-7.5, 0]);
    P('M', [half - 2, wy], [half, wy], [9.5, 0], [4.5, 0]);
  } else if (mom) {
    for (const s of [-1, 1]) {
      const { fwd, up: u } = gait(s),
        fx = side === 'side' ? fwd * 6 + 1 : s * 2.6,
        up = side === 'side' ? u * 1.8 : u * 1.6 - fwd * dir * 1.4;
      E(s < 0 ? 'w' : 'W', fx, -1.4 - up, 2.8, 1.7);
    }
    const hem = side === 'side' ? 5 + abs(sw) * 2 : 6.4;
    P('l', [-half, wy], [half, wy], [hem, -3], [-hem, -3]);
    P('m', [-half + 1, wy], [-half + 2.4, wy], [-hem + 3, -3], [-hem + 1.4, -3]);
    P('M', [half - 2, wy], [half, wy], [hem, -3], [hem - 3, -3]);
    P('O', [-hem, -4.4], [hem, -4.4], [hem, -3], [-hem, -3]);
    if (side !== 'up') {
      const a = side === 'side' ? 1.2 : 0;
      P(
        'W',
        [a - 3.4, wy],
        [a + 3.4, wy],
        [a + 4.2, Math.min(-5, wy + 15)],
        [a - 4.2, Math.min(-5, wy + 15)],
      );
      P('w', [a - 3.4, wy], [a + 1.4, wy], [a + 1.6, Math.min(-6, wy + 14)], [a - 4, Math.min(-6, wy + 14)]);
    }
  } else
    for (const s of side === 'side' ? [-1, 1] : gait(1).fwd * dir > 0 ? [-1, 1] : [1, -1]) {
      /* hakama preso no joelho, perneiras de pano e sandália de palha */
      const lit = side === 'side' ? s > 0 : s < 0,
        { fwd, up, late } = gait(s),
        kick = kicks && (side === 'side' ? s > 0 : s < 0),
        e = o.reach;
      let fx = s * 3.5,
        fy = fwd * dir * 2.2 - up * 3.4,
        kx = s * 3.7,
        ky = -9 + fy * 0.55;
      if (side === 'side') {
        /* o joelho sai da distância entre quadril e tornozelo, como numa perna de verdade */
        const hip = wy + 2.4 + abs(sw) * 1.4,
          /* a perna esticada mede o mesmo que a perna parada: de pé, o joelho fica reto */
          bone = (legs - 2.7) / 2;
        fx = fwd * 9.5 + 0.4;
        fy = -up * 4.4;
        if (kick && e < 0) {
          /* joelho sobe antes do chute */
          fx = 0.4 - e * 3.6;
          fy = e * (legs - 9);
        } else if (kick) {
          /* a perna gira no quadril até apontar para a frente */
          const a = e * ((o.blow === 5 ? 1.95 : 1.62) - slant * (slant < 0 ? 0.8 : 0.72));
          fx = sin(a) * bone * (1.96 + e * 0.44);
          fy = hip + cos(a) * bone * 1.96 + 2.4;
        }
        const dy = -2.4 + fy - hip,
          far = Math.hypot(fx, dy),
          bend = Math.sqrt(max(0, bone * bone - (far * far) / 4));
        kx = fx / 2 + (dy / far) * bend;
        ky = hip + dy / 2 - (fx / far) * bend;
      } else if (kick && e < 0) {
        fx = -3.5 + e;
        fy = e * 8;
        kx = -3.7 + e * 1.4;
        ky = -9 + e * (legs - 13);
      } else if (kick) {
        const [ax, ay] =
          o.blow === 5
            ? [-3.5 - e * 13, wy + 1 - e]
            : side === 'down'
              ? [-3.5 + o.tilt * 9, wy + 11]
              : [-4 - e * 11 + o.tilt * (o.tilt > 0 ? 28 : 3), wy + 7 - e * 5];
        fx = -3.5 + (ax + 3.5) * e;
        fy = (ay + 2.4) * e;
        kx = o.blow === 5 ? fx * 0.6 : -4.4 - e * (side === 'up' ? 2 : 0);
        ky = -9 + (wy + 13) * e;
      }
      const ay = -2.4 + fy;
      limb(lit ? 'w' : 'W', kx, ky, 2.4, fx, ay, 1.7);
      for (const b of [0.4, 0.75]) {
        const a = kx + (fx - kx) * b,
          c3 = ky + (ay - ky) * b;
        limb('T', a - 1.8, c3 - 0.4, 0.5, a + 1.8, c3 + 0.4, 0.5);
      }
      /* pé: o calcanhar sobe ao empurrar o chão e a ponta sobe antes de pisar */
      const heel = side === 'side' && late ? 1.8 : 0,
        toe = side === 'side' && fwd > 0.6 ? 1.3 : 0,
        tip = side === 'side' ? 4 : 2.5;
      if (kick && e > 0.4) {
        const out = side === 'side' ? 1 : -1;
        if (o.blow === 5) limb('i', fx - out, ay, 1.9, fx + out * 4.4, ay - 0.6, 1.3);
        else if (side === 'side') limb('i', fx + 1.2, ay + 2.4, 1.5, fx + 2, ay - 4, 1.3);
        else if (side === 'down') {
          /* a sola da sandália vem na direção de quem olha */
          E('i', fx, ay, 3.6, 4.4);
          E('T', fx, ay - 0.4, 2.2, 2.9);
          limb('i', fx - 2, ay - 1.6, 0.5, fx + 2, ay - 1.6, 0.5);
        } else E('i', fx, ay - 1.4, 2.4, 2.8);
      } else
        P(
          'i',
          [fx - 2.4, -1.9 + fy - heel],
          [fx + tip, -1.9 + fy - toe],
          [fx + tip, fy - toe],
          [fx - 2.4, fy - heel],
        );
      if (side !== 'up' && !(kick && e > 0.4)) D('S', fx + (side === 'side' ? 1 : -1), -2 + fy, 2, 1);
      const top = side === 'side' ? 0 : s * 2.8,
        wide = boy ? 4.6 : 3.8;
      if (kick) {
        limb(lit ? 'l' : 'M', top, wy + 2, 3.8, kx, ky, wide - 0.4);
        E(lit ? 'l' : 'M', kx, ky, wide - 0.6, wide - 0.8);
        if (lit) limb('m', top, wy + 0.6, 0.6, kx, ky - 1.8, 0.6);
        continue;
      }
      P(
        lit ? 'l' : 'M',
        [top - 3.2, wy],
        [top + 3.2, wy],
        [kx + wide, ky - 1.5],
        [kx + wide - 1.4, ky + 1],
        [kx - wide + 1.4, ky + 1],
        [kx - wide, ky - 1.5],
      );
      if (lit) P('m', [top - 2, wy + 3], [top - 0.8, wy + 3], [kx - 1.4, ky - 1], [kx - 2.8, ky - 1]);
      P(lit ? 'M' : 'o', [top + 0.8, wy + 4], [top + 1.7, wy + 4], [kx + 2.2, ky], [kx + 1, ky]);
    }

  /* cós: fica escondido pela faixa quando o tronco sobe */
  P(
    boy || girl || low ? 'M' : 'l',
    [-half + 0.8, wy - 2.6],
    [half - 0.8, wy - 2.6],
    [half - 0.8, wy + 1],
    [-half + 0.8, wy + 1],
  );

  /* ---- da cintura para cima: outra imagem, que se move com suavidade em person() ---- */
  const upper = sheet(CW, CH);
  x = ctxOf(upper);
  x.translate(CX, FOOT);
  const sh = wy - 12,
    hc = sh - 7,
    drift = walk
      ? side === 'side'
        ? -1.6 * o.amp - sin(ph * 2 - 0.9) * 1.1 * o.amp
        : sin(ph - 0.8) * 1.6 * o.amp
      : 0;

  /* aba do quimono abaixo da faixa */
  if (!mom && !low) {
    const f = girl ? 8 : 5,
      k = half + (girl ? 1.6 : 1);
    P(
      'r',
      [-half, wy],
      [half, wy],
      [k, wy + f],
      [0.8, wy + f - 1],
      [0, wy + 2],
      [-0.8, wy + f - 1],
      [-k, wy + f],
    );
    P('R', [half - 2.2, wy], [half, wy], [k, wy + f], [k - 3, wy + f - 0.6]);
    P(girl ? 'P' : 'q', [-k, wy + f - 1], [-1, wy + f - 2], [-1, wy + f - 1], [-k, wy + f]);
  }

  /* cabelo comprido que fica atrás do corpo */
  if (side === 'down') {
    if (girl) P('k', [-7.4, hc], [7.4, hc], [6.6 + drift, sh + 3], [-6.4 + drift, sh + 3]);
    if (tail)
      P(
        'k',
        [3, hc - 8],
        [7, hc - 11],
        [11 + drift, hc - 7],
        [10 + drift * 1.5, hc + 1],
        [8 + drift, hc - 4],
        [5, hc - 6],
      );
  }

  const arm = (ax: number, ay: number, ex: number, ey: number, hx: number, hy: number, lit: boolean) => {
    if (o.gone && lit === o.gone < 0) {
      /* a manga amarrada com um pano claro, de ponta solta */
      const bx = side === 'side' ? ax - 0.8 : ax * 1.3,
        by = ay + 5.4;
      limb(lit ? 'r' : 'R', ax, ay, 2.4, bx, by, 3);
      if (lit) limb('q', ax - 1, ay, 0.7, bx - 1.4, by - 1, 0.7);
      limb('t', bx - 2.8, by + 0.4, 1.3, bx + 2.8, by + 0.8, 1.3);
      limb('T', bx - 2.6, by + 1.8, 0.5, bx + 2.6, by + 2.2, 0.5);
      limb('t', bx, by + 1.6, 0.8, bx - 1 + drift * 0.7, by + 7, 0.6);
      return;
    }
    if (o.light && lit === o.light < 0) {
      /* a manga acaba no meio do braço; dali em diante, só luz */
      const mx = (ax + ex) / 2,
        my = (ay + ey) / 2 + 0.6;
      if (o.wrap) {
        /* um pano claro dá voltas do cotovelo até a mão, com uma ponta solta */
        E('t', hx, hy + 0.6, 2.1, 2.1);
        limb('t', mx, my, 2.5, ex, ey, 2.5);
        limb('t', ex, ey, 2.5, hx, hy, 2);
        for (const k of [0.15, 0.5, 0.85]) {
          const a = ex + (hx - ex) * k,
            b = ey + (hy - ey) * k;
          limb('T', a - 2, b - 0.6, 0.45, a + 2, b + 0.6, 0.45);
        }
        limb('t', hx, hy, 0.8, hx - 1 + drift * 0.7, hy + 6, 0.5);
        limb(lit ? 'r' : 'R', ax, ay, 2.5, mx, my, 3);
        return;
      }
      E('3', hx, hy + 0.6, 2.1, 2.1);
      limb('2', mx, my, 2.4, ex, ey, 2.3);
      E('2', ex, ey, 2.3, 2.3);
      limb('2', ex, ey, 2.3, hx, hy, 1.8);
      limb('3', mx - 0.6, my, 1, ex - 0.6, ey, 1);
      limb('3', ex - 0.6, ey, 1, hx - 0.4, hy, 1);
      limb('4', ex - 0.4, ey, 0.55, hx - 0.2, hy + 0.4, 0.6);
      limb('1', ex + 1.5, ey + 0.6, 0.45, hx + 1.3, hy - 1, 0.4);
      limb(lit ? 'r' : 'R', ax, ay, 2.5, mx, my, 3);
      if (lit) limb('q', ax - 1, ay, 0.7, mx - 1.4, my - 1, 0.7);
      return;
    }
    E('s', hx, hy + 0.6, 1.7, 1.8);
    if (mom) {
      limb(lit ? 'r' : 'R', ax, ay, 2.3, hx, hy - 0.6, 3);
      if (lit) limb('q', ax - 1, ay, 0.6, hx - 1.6, hy - 1, 0.7);
    } else {
      /* braçadeira amarrada no antebraço e manga curta por cima */
      limb(lit ? 'w' : 'W', ex, ey, 1.9, hx, hy - 0.6, 1.5);
      limb('T', (ex + hx) / 2 - 1.6, (ey + hy) / 2, 0.5, (ex + hx) / 2 + 1.6, (ey + hy) / 2 + 0.6, 0.5);
      limb(lit ? 'r' : 'R', ax, ay, 2.4, ex, ey + 1, 3.1);
      if (lit) limb('q', ax - 1, ay, 0.7, ex - 1.6, ey, 0.7);
    }
  };

  /** mão e cotovelo de um braço de lado durante o golpe */
  const swing = (hits: boolean): [number, number, number, number] => {
    if (o.blow === 6) {
      /* martelo: as duas mãos descrevem um arco, do alto da cabeça até a frente dos joelhos */
      const a = -0.62 + o.reach * (1.2 + o.tilt * 0.16);
      return [
        cos(a + 0.25) * 8,
        sh + 2 + sin(a + 0.25) * 8,
        cos(a) * 16,
        sh + 2 + sin(a) * (a < 0 ? 19 : 15),
      ];
    }
    if (cuts && (hits || pair)) {
      const h = hold('side', o.blow, o.reach, slant),
        [gx, gy] = hits ? [h.x, h.y] : second('side', o.blow, o.reach, slant);
      return [gx * 0.45 - 1.4, sh + 4.6 + gy * 0.45, gx, sh + gy];
    }
    if (!hits) return [1.4, sh + 8, 5.4, sh + 4.6];
    /* no chute, o braço vai para trás e equilibra o corpo */
    if (kicks) return [-5, sh + 6.4, -8 - max(0, o.reach) * 2, sh + 9 - max(0, o.reach) * 3];
    const e = o.reach,
      up = o.blow === 2,
      hx = up ? 2 + e * 11 : 2.6 + e * (o.blow === 3 ? 15.4 : 13.4),
      hy = up ? sh + 9 - e * 12 : sh + 5.4 - e * 2.6;
    if (e < 0) return [e * 9.5, sh + 7, 2.6 + e * 8, sh + 5.4 - e];
    /* o braço todo gira no ombro até a direção do golpe */
    const y0 = sh + 2.6,
      /* o gancho já sobe sozinho */
      spin = slant * e * (up && slant < 0 ? 0.35 : 1),
      [ex, ey] = turnBy(
        spin,
        hx * 0.5 - (1 - e) * 2.4,
        (y0 - 0.2 + hy) / 2 + (1 - e) * 3 + (up ? 2.4 : 0) - y0,
      ),
      [gx, gy] = turnBy(spin, hx, hy - y0);
    return [ex, ey + y0, gx, gy + y0];
  };
  /* o braço de trás aparece quando balança ou bate */
  if (side === 'side' && o.blow >= 0) arm(1, sh + 2.6, ...swing(far), false);
  else if (side === 'side' && o.air === 3 && o.light > 0) arm(1, sh + 2.6, 4.4, sh + 8, 5.4, wy + 7, false);
  else if (side === 'side' && o.air)
    arm(0.6, sh + 2.6, 4.4, sh + 5.4, 8.6, sh + (o.air === 1 ? 2.4 : -0.6), false);
  else if (side === 'side' && walk)
    arm(0.6, sh + 2.6, sw * 2.6 + 0.4, sh + 7.4, sw * 7 + 1, wy + 1.6 - max(0, sw) * 2.6, false);

  /* tronco */
  const sw2 = side === 'side' ? 4.8 : 7.4;
  P(
    'r',
    [-sw2, sh + 2],
    [-sw2 + 3.6, sh - 0.6],
    [sw2 - 3.6, sh - 0.6],
    [sw2, sh + 2],
    [half, wy + 1],
    [-half, wy + 1],
  );
  P(
    'q',
    [-sw2 + 0.6, sh + 2],
    [-sw2 + 3.8, sh],
    [-sw2 + 4, sh + 1.4],
    [-half + 1.4, sh + 7],
    [-half, sh + 7],
  );
  P('R', [sw2 - 3, sh + 0.4], [sw2, sh + 2], [half, wy + 1], [half - 2.6, wy + 1]);

  if (side === 'down') {
    P('s', [-2, sh - 2.4], [2, sh - 2.4], [1.6, sh + 1], [0, sh + 4]);
    P('S', [-2, sh - 1.6], [2, sh - 1.6], [1.8, sh], [-1.8, sh]);
    P('T', [3.8, sh - 1], [1.8, sh - 1], [-2.6, sh + 7], [-0.8, sh + 8]);
    P('t', [-3.8, sh - 1], [-1.8, sh - 1], [2.6, sh + 7], [0.8, sh + 8]);
  } else if (side === 'side') {
    P('s', [-1, sh - 2.4], [2.6, sh - 2.4], [2.4, sh], [-1, sh]);
    P('t', [1.2, sh - 0.8], [3.2, sh - 0.4], [3.4, sh + 7], [2, sh + 6]);
  }
  /* corda que prende as mangas para a ação */
  if (girl) {
    if (side === 'up') {
      limb('x', -5.6, sh + 1, 0.7, 4.6, sh + 8, 0.7);
      limb('x', 5.6, sh + 1, 0.7, -4.6, sh + 8, 0.7);
    } else if (side === 'down') for (const s of [-1, 1]) limb('x', s * 4.4, sh, 0.7, s * 5.4, sh + 6, 0.7);
    else limb('x', -2.4, sh, 0.7, -3.2, sh + 6, 0.7);
  }
  /* faixa */
  P('O', [-half - 0.4, wy - 3.4], [half + 0.4, wy - 3.4], [half + 0.4, wy + 0.8], [-half - 0.4, wy + 0.8]);
  P('P', [-half, wy - 3.4], [half - 3, wy - 3.4], [half - 3, wy - 2], [-half, wy - 2]);
  P('y', [-half - 0.4, wy - 1], [half + 0.4, wy - 1], [half + 0.4, wy], [-half - 0.4, wy]);
  if (!mom && side === 'down') {
    /* nó da faixa com as pontas soltas */
    D('P', 2, wy - 3, 3, 3);
    limb('O', 3.4, wy, 0.9, 3 + drift * 0.6, wy + 6, 1);
    limb('P', 4.6, wy, 0.7, 5.4 + drift * 0.6, wy + 5, 0.8);
  }
  if (side === 'up') {
    if (mom) {
      P('O', [-4.4, wy - 6], [4.4, wy - 6], [4.6, wy + 1], [-4.6, wy + 1]);
      P('P', [-3.4, wy - 5], [2, wy - 5], [2, wy - 1], [-3.4, wy - 1]);
    } else {
      D('P', -2, wy - 4, 4, 4);
      limb('O', -1, wy, 0.9, -2 + drift * 0.6, wy + 7, 1);
      limb('P', 1.4, wy, 0.8, 2 + drift * 0.6, wy + 6, 0.9);
    }
  }

  if (apron && side !== 'up') {
    /* avental de couro, com a alça no pescoço e marcas de queimado */
    const a = side === 'side' ? 1.6 : 0,
      w = side === 'side' ? 3 : 4.6;
    P('i', [a - w + 1, sh + 4], [a + w - 1, sh + 4], [a + w, wy + 9], [a - w, wy + 9]);
    limb('i', a - w + 1.4, sh + 4, 0.6, a - 1.6, sh - 0.6, 0.6);
    limb('i', a + w - 1.4, sh + 4, 0.6, a + 1.6, sh - 0.6, 0.6);
    P('O', [a - w - 0.4, wy - 2], [a + w + 0.4, wy - 2], [a + w + 0.4, wy], [a - w - 0.4, wy]);
    D('o', a + 1, wy + 4, 1, 1);
    D('o', a - 2, wy + 6, 2, 1);
  }
  if (fur) {
    /* gola de pele, com os tufos caindo nos ombros */
    const w = side === 'side' ? 5.4 : 8.4;
    E('W', 0, sh + 1.6, w, 3.4);
    E('w', -0.8, sh + 0.8, w - 1, 2.4);
    for (let i = -2; i <= 2; i++)
      P(
        i % 2 ? 'W' : 'w',
        [i * w * 0.4 - 1.6, sh + 2.6],
        [i * w * 0.4 + 1.6, sh + 2.6],
        [i * w * 0.42, sh + 6.4],
      );
  }

  if (o.blow >= 0) {
    if (side === 'side') arm(-0.4, sh + 2.4, ...swing(!far), true);
    else
      for (const s of [1, -1]) {
        /* de frente o punho cresce na direção de quem olha; de costas, some para a frente */
        if (o.blow === 6) {
          const v = (o.reach + 1) / 2,
            low = side === 'down' ? wy + 7 : sh - 3;
          arm(
            s * 6,
            sh + 2.4,
            s * (9 - v),
            sh - 6 + v * (side === 'down' ? 14 : 9),
            s * (1.8 + (side === 'up' ? v * 4 : 0)) + o.tilt * v * 5,
            sh - 16 + v * (low - sh + 16),
            s < 0,
          );
          if (v > 0.8 && side === 'down' && s < 0) {
            /* as duas mãos fechadas uma sobre a outra */
            const m = o.tilt * 5;
            E('s', m, low + 0.8, 3, 2.4);
            limb('S', m - 2.4, low + 1.2, 0.5, m + 2.4, low + 1.2, 0.5);
          }
          continue;
        }
        /* de costas, bate o braço do lado do alvo, para o corpo não o esconder */
        const right = o.blow < 3 && !o.gone && side === 'up' && o.tilt ? o.tilt > 0 : far,
          hits = !kicks && s > 0 === right,
          e = hits ? o.reach : 0,
          up = o.blow === 2;
        if (cuts && (hits || pair)) {
          const h = hold(side, o.blow, o.reach, slant),
            [gx, gy] = hits ? [h.x, h.y] : second(side, o.blow, o.reach, slant);
          arm(s * 6, sh + 2.4, s * 4.6 + gx * 0.45, sh + 4 + gy * 0.4, gx, sh + gy, s < 0);
          continue;
        }
        if (e < 0) {
          /* punho armado ao lado do ombro */
          arm(
            s * 6,
            sh + 2.4,
            s * (8.4 - e * 3),
            sh + 6.4,
            s * (5 - e * 4.6),
            sh + 5 + e * (side === 'down' ? 3 : -3),
            s < 0,
          );
          continue;
        }
        if (side === 'down') {
          const hy = sh + 5 + e * (up ? 1 : 8),
            hx = s * (4.6 - e * 1.6) + o.tilt * e * 8;
          arm(s * 6, sh + 2.4, s * (8.4 - e * 1.6) + o.tilt * e * 3, sh + 6.6 + e * 2, hx, hy, s < 0);
          if (e > 0.4)
            E(o.light === s ? (o.wrap ? 't' : '3') : 's', hx, hy + 0.8, 1.7 + e * 1.1, 1.8 + e * 0.9);
        } else
          arm(
            s * 6,
            sh + 2.4,
            s * (8.4 + e * 0.6) + o.tilt * e * 2,
            sh + 5 - e * 4,
            s * (7.4 + e * 1.4) + o.tilt * e * 7,
            sh + 3 - e * (up ? 17 : 13),
            s < 0,
          );
      }
  } else if (o.air) {
    /* braços abertos para se equilibrar no ar */
    const h = o.air === 1 ? 6 : 1.5;
    if (side === 'side') {
      if (o.air === 3 && o.light < 0) arm(-0.4, sh + 2.4, -0.4, sh + 8, 2, wy + 7, true);
      else arm(-0.4, sh + 2.4, -4.6, sh + 6, -7.6, sh + h, true);
    } else
      for (const s of [1, -1])
        if (o.air === 3 && o.light === s) arm(s * 6, sh + 2.4, s * 8.4, sh + 8, s * 7, wy + 7, s < 0);
        else arm(s * 6, sh + 2.4, s * 9.4, sh + 5, s * 12, sh + h, s < 0);
  } else if (side === 'side') {
    const hx = low ? 4 : -sw * 7 + 0.8,
      hy = low ? wy : wy + 2 - max(0, -sw) * 2.6 - abs(sw) * 0.5;
    arm(-0.4, sh + 2.4, hx * 0.35 - 0.8, sh + 7.4, hx, hy, true);
  } else if (o.cook >= 0) {
    const m = sin((o.cook / 12) * TAU) * 1.6;
    arm(-6, sh + 2.4, -8.6, sh + 5, -8, sh + 4 + m * 0.4, true);
    arm(6, sh + 2.4, 8.6, sh + 5, 7.6 + m, sh + 3, false);
  } else
    for (const s of [1, -1]) {
      const inn = low ? 5 : 0;
      arm(
        s * 6,
        sh + 2.4,
        s * 8.2,
        sh + 7.4,
        s * (8.8 - inn - max(0, -s * sw * dir) * 1.6),
        wy + (low ? 0 : 2) - s * sw * dir * 2.2,
        s < 0,
      );
    }

  /* ---- cabeça ---- */
  if (side === 'up') {
    E('S', 0, sh - 0.6, 2.4, 1.6);
    E('k', 0, hc, 7.2, 7.6);
    E('h', -0.6, hc - 0.8, 6.2, 6.4);
    E('H', -1.6, hc - 3.4, 3.8, 2.4);
    for (const a of [-3.4, 0.4, 3.6]) limb('k', a * 0.6, hc - 5, 0.5, a, hc + 5, 0.6);
    D('L', -4, hc - 5, 3, 1);
    if (girl) {
      P(
        'k',
        [-6.6, hc],
        [6.6, hc],
        [3.4, sh + 2],
        [4 + drift, wy - 3],
        [0.6 + drift, wy + 1],
        [-3.4 + drift, wy - 3],
        [-3.4, sh + 2],
      );
      P(
        'h',
        [-4.6, hc + 2],
        [2.6, hc + 2],
        [1.6, sh + 2],
        [1.8 + drift, wy - 4],
        [-2 + drift, wy - 4],
        [-2.2, sh + 2],
      );
      limb('H', -1.6, sh + 3, 0.6, -1 + drift, wy - 5, 0.6);
      D('x', -3, sh + 1, 6, 2);
    }
    if (tail) {
      P(
        'k',
        [-2.4, hc - 8],
        [2.4, hc - 8],
        [3.2 + drift * 0.5, hc + 5],
        [0.4 + drift, hc + 12],
        [-2.6 + drift * 0.5, hc + 5],
      );
      limb('H', -0.8, hc - 6, 0.6, -0.6 + drift * 0.6, hc + 6, 0.6);
      D('x', -2, hc - 8, 4, 2);
    }
  } else if (side === 'down') {
    /* rosto mais longo, com queixo marcado */
    P(
      's',
      [-6, hc - 3],
      [6, hc - 3],
      [5.8, hc + 2.4],
      [4.2, hc + 5.4],
      [1.6, hc + 7.2],
      [-1.6, hc + 7.2],
      [-4.2, hc + 5.4],
      [-5.8, hc + 2.4],
    );
    P(
      'S',
      [6, hc - 3],
      [5.8, hc + 2.4],
      [4.2, hc + 5.4],
      [1.6, hc + 7.2],
      [0.4, hc + 7.2],
      [3.4, hc + 4],
      [4.2, hc - 1],
    );
    D('S', -5, hc - 2, 10, 1);
    for (const s of [-1, 1]) {
      const a = s < 0 ? -4 : 2;
      /* sobrancelha firme e olho estreito */
      D('k', s < 0 ? -5 : 2, hc - 1, 3, 1);
      if (o.shut) D('e', a, hc + 2, 2, 1);
      else {
        D('e', a, hc + 1, 2, 1);
        D('w', s < 0 ? -4 : 3, hc + 2);
        D('e', s < 0 ? -3 : 2, hc + 2);
        if (!boy) D('e', s < 0 ? -5 : 4, hc + 1);
      }
    }
    D('S', 0, hc + 3, 1, 1);
    D(o.talk ? 'z' : 'b', -1, hc + 5, 2, o.talk ? 2 : 1);
    x.fillStyle = C.h;
    x.beginPath();
    x.ellipse(0, hc - 0.6, 7.2, 7.8, 0, Math.PI, TAU);
    const cut: [number, number][] = boy
      ? [
          [7, 3],
          [5.6, 1],
          [5, -2.6],
          [3.4, -0.6],
          [2, -3.4],
          [0.4, -0.4],
          [-1.6, -3.6],
          [-3.4, -0.8],
          [-5, -3],
          [-5.8, 1.4],
          [-7, 4],
        ]
      : girl
        ? [
            [7.2, 6],
            [5.6, 6],
            [5.4, -1],
            [3.6, -3],
            [1.4, -4.6],
            [-1.4, -1.4],
            [-4.4, -1.6],
            [-5.6, 0],
            [-5.8, 7],
            [-7.4, 6],
          ]
        : [
            [6.8, 2],
            [5.6, 1],
            [4.6, -3],
            [0.8, -5.2],
            [-0.8, -5.2],
            [-4.6, -3],
            [-5.6, 1],
            [-6.8, 2],
          ];
    cut.forEach(([a, b]) => x.lineTo(a, hc + b));
    x.fill();
    P('k', [7.2, hc - 1], [7.2, hc + (girl ? 6 : 2)], [5.6, hc + (girl ? 6 : 1)], [5, hc - 4], [3, hc - 7]);
    E('H', -2, hc - 5, 3.6, 1.8);
    D('L', -4, hc - 6, 3, 1);
    for (const a of mom ? [-3, 3] : [-2.6, 1, 4]) limb('k', a * 0.4, hc - 7, 0.4, a, hc - 3, 0.5);
    if (girl) {
      /* rabo de cavalo baixo, sobre o ombro */
      P('k', [5, hc + 5], [7.6, hc + 5], [8 + drift, sh + 6], [6 + drift, sh + 11], [4 + drift, sh + 6]);
      P('h', [5, hc + 6], [6.4, hc + 6], [6.4 + drift, sh + 6], [5.6 + drift, sh + 9], [4.6 + drift, sh + 6]);
      D('x', 5, sh, 3, 2);
    }
    if (tail) {
      P('h', [2, hc - 8], [5, hc - 11], [8, hc - 11], [6, hc - 8], [3, hc - 7]);
      D('x', 2, hc - 9, 2, 3);
    }
  } else {
    P(
      's',
      [-3, hc - 3],
      [6, hc - 3],
      [6.2, hc + 0.6],
      [7.4, hc + 2.6],
      [6.2, hc + 3.2],
      [6, hc + 5.4],
      [4.4, hc + 7],
      [1, hc + 6.6],
      [-2, hc + 4],
    );
    P('S', [-2, hc + 3], [1, hc + 5], [4.4, hc + 6], [4.4, hc + 7], [1, hc + 6.6], [-2, hc + 4.6]);
    D('S', 0, hc - 2, 6, 1);
    D('k', 3, hc - 1, 3, 1);
    if (o.shut) D('e', 3, hc + 2, 2, 1);
    else {
      D('e', 3, hc + 1, 3, 1);
      D('w', 3, hc + 2);
      D('e', 4, hc + 2);
    }
    D(o.talk ? 'z' : 'b', 4, hc + 5, 2, o.talk ? 2 : 1);
    x.fillStyle = C.h;
    x.beginPath();
    x.ellipse(-0.6, hc - 0.6, 7.2, 7.8, 0, Math.PI * 0.86, TAU);
    const cut: [number, number][] = mom
      ? [
          [5, -3.4],
          [2, -3.6],
          [0, 0],
          [-1, 3],
          [-3, 5.6],
          [-6, 5],
        ]
      : girl
        ? [
            [6.4, -2],
            [4, -2.8],
            [1.6, -1],
            [0.8, 5],
            [-1, 6.6],
            [-5.6, 7],
          ]
        : [
            [6.6, -1],
            [5, -3.4],
            [3.8, -0.6],
            [2, -3.2],
            [1, 0.6],
            [0.2, 3.6],
            [-1, 2],
            [-2.4, 6],
            [-6, 5],
          ];
    cut.forEach(([a, b]) => x.lineTo(a, hc + b));
    x.fill();
    P('k', [-7.6, hc - 1], [-5.4, hc - 1], [-3, hc + 6], [-6, hc + 5]);
    E('S', -0.4, hc + 2, 1.1, 1.6);
    E('H', -1, hc - 5, 3.8, 1.8);
    D('L', -3, hc - 6, 4, 1);
    if (girl) {
      P(
        'k',
        [-7, hc + 2],
        [-3, hc + 5],
        [-4 + drift * 0.6, sh + 4],
        [-6 + drift * 1.4, wy - 2],
        [-9 + drift * 1.4, wy - 5],
        [-8 + drift * 0.6, sh + 2],
      );
      limb('H', -6.2, sh - 1, 0.6, -7 + drift * 1.2, sh + 6, 0.6);
      D('x', -7, sh - 2, 4, 2);
    }
    if (tail) {
      P(
        'k',
        [-3, hc - 8],
        [-6, hc - 11],
        [-10, hc - 10],
        [-13 + drift, hc - 4],
        [-13 + drift * 1.6, hc + 3],
        [-9 + drift * 0.6, hc - 3],
        [-6, hc - 6],
      );
      limb('H', -6, hc - 9, 0.6, -10 + drift * 0.6, hc - 5, 0.6);
      D('x', -5, hc - 9, 2, 3);
    }
  }
  if (mom && !bald) {
    /* coque com um palito de metal */
    const a = side === 'side' ? -4 : 0;
    E('k', a, hc - 8, 4.4, 3.4);
    E('h', a - 0.4, hc - 8.6, 3.4, 2.4);
    D('H', a - 2, hc - 10, 3, 1);
    limb('y', a - 6.4, hc - 7, 0.6, a + 6, hc - 9.6, 0.6);
  }
  /* detalhes dos moradores */
  const away = side === 'side' ? 1 : 0;
  if (boy && !tail && !hat) {
    /* coque curto no alto da cabeça */
    E('k', away * -3, hc - 8, 3, 2.4);
    E('h', away * -3 - 0.4, hc - 8.6, 2.2, 1.6);
  }
  if (beard && side !== 'up') {
    const a = away * 4;
    P(
      'w',
      [a - 4, hc + 3.6],
      [a + (away ? 2.4 : 4), hc + 3.6],
      [a + 2, hc + 10],
      [a, hc + 13],
      [a - 2.4, hc + 9],
    );
    P('W', [a + 1, hc + 6], [a + (away ? 2.4 : 4), hc + 4], [a + 2, hc + 10], [a, hc + 13]);
    D(o.talk ? 'z' : 'b', a - 1 + away, hc + 5, 2, o.talk ? 2 : 1);
    D('w', a - 4, hc - 2, 3, 1);
    if (!away) D('w', 2, hc - 2, 3, 1);
  }
  if (aged && side !== 'up') {
    /* marcas da idade ao lado da boca e debaixo dos olhos */
    if (away) {
      D('S', 2, hc + 4, 1, 2);
      D('S', 3, hc + 3, 2, 1);
      D('H', 3, hc - 1, 3, 1);
    } else
      for (const s of [-1, 1]) {
        D('S', s < 0 ? -3 : 2, hc + 4, 1, 2);
        D('S', s < 0 ? -5 : 3, hc + 3, 2, 1);
        D('H', s < 0 ? -5 : 2, hc - 1, 3, 1);
      }
  }
  if (band) {
    /* faixa na testa, com o nó e as pontas atrás */
    if (away) {
      P('x', [-7, hc - 3.6], [6, hc - 4.6], [6.4, hc - 2.4], [-7, hc - 1.4]);
      limb('x', -7, hc - 2, 0.9, -11 + drift, hc + 2, 0.6);
    } else P('x', [-7, hc - 4.6], [7, hc - 4.6], [7, hc - 2.4], [-7, hc - 2.4]);
    if (side === 'up') for (const s of [-1, 1]) limb('x', 0, hc - 3, 1, s * 2 + drift, hc + 4, 0.7);
  }
  if (soot && side !== 'up') {
    D('W', away ? 2 : -5, hc + 3, 2, 1);
    D('W', away ? 5 : 3, hc + 4, 2, 1);
    D('W', away ? 1 : -4, hc + 4, 1, 1);
  }
  if (armor) {
    /* peitoral de lâminas e ombreiras, costurados com cordões */
    const w = away ? 4.8 : 6.4;
    P('R', [-w, sh + 1.6], [w, sh + 1.6], [w - 0.6, wy - 3], [-w + 0.6, wy - 3]);
    P('r', [-w, sh + 1.6], [w - 3, sh + 1.6], [w - 3.4, wy - 3], [-w + 0.6, wy - 3]);
    for (let j = sh + 4; j < wy - 3; j += 3) limb('x', -w + 0.6, j, 0.5, w - 0.6, j, 0.5);
    /* saiote */
    for (let i = -1; i <= 1; i++) {
      const a = i * w * 0.72;
      P(i < 1 ? 'r' : 'R', [a - 2.2, wy + 0.6], [a + 2.2, wy + 0.6], [a + 2.8, wy + 7], [a - 2.8, wy + 7]);
      limb('x', a - 2.2, wy + 3.4, 0.5, a + 2.2, wy + 3.4, 0.5);
      limb('q', a - 2.4, wy + 6.4, 0.5, a + 2.4, wy + 6.4, 0.5);
    }
    for (const s of away ? [0] : [1, -1]) {
      const a = s * 8.4,
        lit = s < 1;
      P(
        lit ? 'r' : 'R',
        [a - 3.2 + s * 0.6, sh - 0.4],
        [a + 3 - s * 0.6, sh - 0.4],
        [a + 3.6, sh + 8],
        [a - 3.6, sh + 8],
      );
      limb('q', a - 2.8, sh + 0.2, 0.6, a + 2.6, sh + 0.2, 0.6);
      for (const j of [2.8, 5.4]) limb('x', a - 3, sh + j, 0.5, a + 3, sh + j, 0.5);
      limb('y', a - 3.4, sh + 7.8, 0.5, a + 3.4, sh + 7.8, 0.5);
    }
  }
  if (beads)
    for (let i = 0; i < 9; i++) {
      const u = i / 8,
        r = away ? 4 : 6;
      if (side === 'up' && i % 8) continue;
      E(i % 2 ? 'x' : 'y', (u - 0.5) * 2 * r + away, sh - 0.4 + sin(u * Math.PI) * 7, 1.2, 1.2);
    }
  if (scarf) {
    P(
      't',
      [-7.6, hc - 1],
      [-6.4, hc - 6],
      [-2, hc - 9],
      [3, hc - 9],
      [6.6, hc - 6],
      [7.4, hc - 2.4],
      [0, hc - 5],
    );
    P('T', [2, hc - 9], [6.6, hc - 6], [7.4, hc - 2.4], [3.4, hc - 4]);
    if (side === 'up') E('t', 0, hc - 3, 7.2, 5.4);
    if (away) P('T', [-8, hc], [-5.4, hc - 2], [-6, hc + 5], [-9, hc + 4]);
  }
  if (hat) {
    /* chapéu de palha em cone */
    P('y', [-14, hc - 0.6], [-1, hc - 12], [1, hc - 12], [14, hc - 0.6], [6, hc + 1.4], [-6, hc + 1.4]);
    P('P', [1, hc - 12], [14, hc - 0.6], [6, hc + 1.4], [3, hc + 1.4]);
    P('O', [-14, hc - 0.6], [14, hc - 0.6], [6, hc + 1.4], [-6, hc + 1.4]);
    limb('O', -5, hc - 7, 0.4, 5, hc - 7, 0.4);
    limb('w', -10, hc - 3, 0.5, -3, hc - 9, 0.5);
  }
  crisp(c, colors);
  crisp(upper, o.light && !o.wrap ? C : colors);
  return { legs: c, top: upper, light: o.light && !o.wrap ? onlyLight(upper) : undefined };
}

/** momento do ataque forte em que o braço dispara */
export const HEAVY = 0.42;
/** braço do ataque forte: puxa devagar, segura, dispara de uma vez e volta */
function heave(k: number, n: number): number {
  if (k < 0.28) return -sin((k / 0.28) * (Math.PI / 2));
  if (k < HEAVY) return -1;
  const shot = -1 + 2 * (1 - (1 - (k - HEAVY) / 0.08) ** 2),
    back = 1 - ((k - 0.74) / 0.26) ** 1.4;
  /* a perna sai já levantada; as mãos do martelo não voltam para o alto */
  if (k < 0.5) return n === 4 || n === 5 ? max(0.55, shot) : shot;
  return k < 0.74 ? 1 : n === 6 ? max(0.6, back) : back;
}

/** no chute giratório, o corpo dá uma volta inteira antes de bater */
const AROUND: Facing[] = ['right', 'down', 'left', 'up'];
function spun(facing: Facing, k: number): Facing {
  if (k < 0.12 || k >= HEAVY) return facing;
  const i = AROUND.indexOf(facing) + floor(((k - 0.12) / (HEAVY - 0.12)) * 4);
  return AROUND[i % 4]!;
}

/** onde cada ataque forte acerta, por lado: [x, altura a partir dos ombros] */
const HITS: Record<number, Record<Side, [number, number]>> = {
  3: { side: [23, 3], down: [-3, 18], up: [-9, -15] },
  4: { side: [24, 13], down: [-3.5, 24], up: [-16, 9] },
  6: { side: [17, 31], down: [0, 38], up: [0, 14] },
};

/** um passo de inclinação dos golpes */
const STEP = TAU / 16;
/** gira um ponto em volta da origem */
const turnBy = (a: number, X: number, Y: number): [number, number] => [
  X * cos(a) - Y * sin(a),
  X * sin(a) + Y * cos(a),
];

/** a cor do ar cortado por um punho ou um pé */
const AIR: Paint = ['255,250,238', '240,208,158', '150,104,84'];
/** para onde aponta um golpe reto, em cada lado do corpo */
const AHEAD: Record<Side, number> = { side: 0, down: TAU / 4, up: -TAU / 4 };

/** soco: o ar rasgado pelo punho; no terceiro, um gancho de baixo para cima */
function jab(x: Ctx, side: Side, sh: number, k: number, n: number, slant: number, right: boolean): void {
  if (k < 0.18 || k > 0.68) return;
  const age = max(0, (k - 0.3) / 0.38),
    go = min(1, (k - 0.18) / 0.12),
    turn = AHEAD[side] + slant,
    look = { paint: AIR, age, seed: n + 2, ink: 0.55 };
  if (n === 2) {
    const [a, b] = turnBy(slant, side === 'side' ? 5 : 0, side === 'side' ? 0 : side === 'down' ? 7 : -9);
    crescent(x, a, sh + 5 + b, 19, turn + 1.25, turn + 1.25 - 2.5 * go, side === 'side' ? 1 : 0.8, {
      ...look,
      wide: 10,
      lead: 0.7,
    });
    return;
  }
  const hand = side === 'side' ? 0 : (right ? 1 : -1) * (side === 'down' ? 3 : 9),
    [a, b] = turnBy(slant, hand, side === 'side' ? 1 : 0);
  lance(x, a, sh + 3 + b, turn, 6 + 10 * age, 20 + 16 * go, { ...look, wide: 8, lead: 0.7 });
  /* dois riscos de vento, um de cada lado do braço */
  for (const s of [-1, 1])
    lance(
      x,
      a - sin(turn) * s * 6,
      sh + 3 + b + cos(turn) * s * 6,
      turn,
      4 + (s + 1) * 3 + 14 * age,
      14 + (s + 1) * 2 + 10 * go + 6 * age,
      { ...look, wide: 2, seed: s + 6, ink: 0, alpha: 0.7 },
    );
}

/** ataque forte: o ar é puxado para o punho e, no golpe, a pincelada estoura */
function force(x: Ctx, side: Side, sh: number, k: number, n: number, tilt: number, slant: number): void {
  if (k > 0.08 && k < HEAVY) {
    const [hx, hy] =
      n === 6
        ? [side === 'side' ? -2 : 0, sh - 18]
        : n > 3
          ? [side === 'side' ? 4 : -4, -9]
          : side === 'side'
            ? [-7, sh + 6]
            : [-9.6, side === 'down' ? sh + 2 : sh + 8];
    for (let i = 0; i < 9; i++) {
      const u = (k * 4.2 + i / 9) % 1,
        a = i * 2.4,
        far = 19 * (1 - u) ** 1.4;
      for (let j = 0; j < 2 + 4 * u; j++)
        dot(
          x,
          rgba(AIR[j < 2 ? 0 : 1], u * (1 - j / 7)),
          hx + cos(a) * (far + j),
          hy + sin(a) * (far + j) * 0.9,
        );
    }
    return;
  }
  if (k < 0.44 || k > 0.88) return;
  const u = (k - 0.44) / 0.44,
    go = min(1, u / 0.18),
    age = max(0, (u - 0.18) / 0.82),
    turn = AHEAD[side] + slant,
    [px, py] = (HITS[n] ?? HITS[3]!)[side],
    /* o soco gira no ombro e o chute, no quadril; o martelo só muda o ponto do chão */
    axle = n === 4 ? 13 : 3,
    look = { paint: AIR, age, seed: n, ink: 0.85 };
  if (n === 5) {
    /* a perna varre uma meia-lua larga em volta do corpo */
    const way = side === 'down' ? -1 : 1,
      front = (side === 'side' ? 0.5 : side === 'down' ? 2.4 : -2.4) + slant;
    for (const [r, wide] of [
      [31, 13],
      [38, 4],
    ] as const)
      crescent(x, 0, sh + 12, r + 3 * age, front - way * 3.4 * go, front, 0.46, {
        ...look,
        wide,
        seed: r,
        lead: 0.7,
      });
    const [a, b] = [cos(front) * 30, sh + 12 + sin(front) * 14];
    sparks(x, a, b, front + way * 1.2, 1.4, 9, 30, age, AIR, 6, 5);
    return;
  }
  if (n === 6) {
    /* os dois punhos descem: o rastro cai na vertical e o chão responde (ver thump) */
    if (side === 'side') {
      crescent(x, -4, sh + 6 + tilt * 4, 33, -2.1, -2.1 + 3.1 * go, 1, { ...look, wide: 17, lead: 0.8 });
      crescent(x, -4, sh + 6 + tilt * 4, 38, -1.5, -1.5 + 2.4 * go, 1, { ...look, wide: 3, seed: 8 });
    } else
      for (const [r, wide] of [
        [20, 11],
        [27, 3],
      ] as const)
        bow(x, px + tilt * 12, sh + py - r + 5 * go, r, TAU / 4, 1.2 * go, 0.8, { ...look, wide, seed: r });
    return;
  }
  const [tx, ty] = turnBy(slant, side === 'up' && tilt > 0 ? 9 : px, py - axle),
    hx = tx,
    hy = sh + axle + ty,
    open = 1 - (1 - u) ** 3;
  lance(x, hx, hy, turn, -20, 1 + 6 * go, { ...look, wide: n === 4 ? 12 : 9, lead: 0.7 });
  /* duas paredes de ar comprimido, que correm para a frente */
  for (const [r, wide, far] of [
    [19, 9, 3],
    [13, 4, 16],
  ] as const) {
    const back = far * open + 9 - r;
    bow(x, hx + cos(turn) * back, hy + sin(turn) * back, r * (0.75 + 0.25 * open), turn, 1.25, 0.95, {
      ...look,
      wide,
      seed: r,
      ink: 0.5,
    });
  }
  sparks(x, hx, hy, turn, 1.5, 13, 42, u, AIR, 9, n);
}
function sprite(who: Who, o: Frame): Sprite {
  const key = `${who}${o.side}${o.f}/${o.amp}${o.shut}${o.low}${o.talk}${o.cook}/${o.air}${o.blow}${o.reach}/${o.tilt}/${o.gone}${o.light}${o.wrap}`;
  let c = cache.get(key);
  if (!c) cache.set(key, (c = build(who, o)));
  return c;
}

/** Desenha a pessoa com os pés em (X, Y), que podem ser posições quebradas. */
export function person(x: Ctx, who: Who, X: number, Y: number, o: Pose = {}): void {
  const {
      facing: ahead = 'down',
      step = 0,
      moving = false,
      t = 0,
      low = false,
      pace = 1,
      roll,
      z = 0,
      land = 0,
      punch,
    } = o,
    facing =
      punch?.n === 5
        ? spun(ahead, punch.k)
        : punch?.n === WHIRL
          ? AROUND[(AROUND.indexOf(ahead) + floor((whirlAt(punch.k) / TAU) * 4)) % 4]!
          : ahead,
    side = facing === 'left' || facing === 'right' ? 'side' : facing,
    gone = o.maimed ? goneAt(facing) : 0,
    light = o.radiant ? goneAt(facing) : 0,
    wrap = !!o.wrapped,
    glowing = !!o.glowing,
    /* girando, o corpo ainda não aponta para o alvo */
    tilt = (facing === ahead && punch?.tilt) || 0,
    /* o mesmo ângulo, no sentido em que a tela gira */
    slant = tilt * STEP * (side === 'down' ? -1 : 1),
    beatOf = t + who.length,
    air = z > 0.5 ? (o.lifting ? 3 : o.falling ? 2 : 1) : 0,
    /* parado e batendo, um pé vai à frente para dar firmeza */
    heavy = !!punch && punch.n >= 3 && punch.n < 7,
    cut = !!punch && !!wielded(punch.n),
    kick = punch?.n === 4 || punch?.n === 5,
    /* no martelo, um pulinho enquanto as mãos sobem */
    hop =
      punch?.n === 6 && punch.k > 0.14 && punch.k < 0.46
        ? 7 * sin(((punch.k - 0.14) / 0.32) * Math.PI)
        : /* no Vulcão, um salto de verdade antes da pancada */
          punch?.n === VOLCANO && punch.k > 0.02 && punch.k < 0.32
          ? 15 * sin(((punch.k - 0.02) / 0.3) * Math.PI)
          : 0,
    stance = !!punch && (!moving || heavy) && !air,
    going = moving && !stance,
    amp = stance ? (heavy && punch.k > HEAVY ? 1 : 0.6) : moving ? max(1, Math.round(pace * 5)) / 5 : 1,
    /* recua um pouco, estica depressa, segura e recolhe */
    hit = !punch
      ? 0
      : heavy
        ? heave(punch.k, punch.n)
        : punch.k < 0.16
          ? -0.35 * sin((punch.k / 0.16) * Math.PI)
          : punch.k < 0.36
            ? 1 - (1 - (punch.k - 0.16) / 0.2) ** 3
            : punch.k < 0.56
              ? 1
              : 1 - ((punch.k - 0.56) / 0.44) ** 1.5,
    s = sprite(who, {
      side,
      f: air || kick ? -1 : stance ? 0 : moving ? floor(step) % STEPS : -1,
      amp,
      air,
      blow: punch ? punch.n : -1,
      tilt: hit > 0 || cut ? tilt : 0,
      reach: cut ? swingAt(punch.n, punch.k) : Math.round(max(heavy ? -1 : 0, hit) * 6) / 6,
      shut: !!o.asleep || beatOf % 3.7 < 0.13,
      low,
      talk: !!o.talking,
      cook: o.cooking ? floor(t * 14) % 12 : -1,
      gone,
      light,
      wrap,
    }),
    /* menor passo possível na tela: um pixel de verdade */
    fine = x.getTransform().a || 1,
    q = (n: number) => Math.round(n * fine) / fine,
    ph = (step / STEPS) * TAU,
    /* o tronco desce quando os pés se afastam, sobe quando eles se cruzam e pende para o pé de apoio */
    push = hit * (kick ? (hit < 0 ? 1 : -1.6) : heavy ? (hit < 0 ? 2.4 : 3.6) : punch?.n === 2 ? 3 : 2),
    rise =
      land * 2.6 +
      (side === 'down' ? push * 0.7 : side === 'up' ? -push * 0.6 : push * 0.6 * sin(slant)) +
      (air ? 0 : going ? (0.8 * cos(ph * 2) - 0.3) * pace : -0.45 - 0.45 * sin(beatOf * 2.1)),
    lean =
      (side === 'side' ? push : 0) +
      (!going || air ? 0 : side === 'side' ? 0.9 * pace : -sin(ph) * 0.9 * pace);
  x.save();
  x.translate(q(X), q(Y));
  if (!o.ghost && !glowing)
    shadow(x, 2, -1, (low ? 12 : roll === undefined ? 10 : 11) - (z + hop) * 0.16, 3.6 - (z + hop) * 0.06);
  x.translate(0, q(-z - hop));
  if (facing === 'left') x.scale(-1, 1);
  if (roll !== undefined) {
    x.drawImage(
      tumble(who, side, Math.min(TURNS - 1, floor(roll * TURNS)), gone, light, wrap, glowing),
      -CX,
      -FOOT,
    );
    x.restore();
    return;
  }
  if (glowing) {
    if (s.light) x.drawImage(s.light, q(lean) - CX, q(rise) - FOOT);
    /* a lâmina também ilumina a noite */
    if (cut && punch.n !== WHIRL && side !== 'up') {
      x.translate(q(lean), q(rise));
      trail(x, side, -(14 + LOOKS[who].legs), punch.n, punch.k, slant, true);
    }
    x.restore();
    return;
  }
  const swordAt = (draw: (hip: number, sh: number) => void) => {
    x.save();
    x.translate(q(lean), q(rise));
    draw(-(2 + LOOKS[who].legs), -(14 + LOOKS[who].legs));
    x.restore();
  };
  const { weapon } = o,
    spinning = punch?.n === WHIRL,
    /* por sobre a cabeça, a arma passa na frente do próprio rastro */
    over = cut && !spinning && overhead(side, punch.n),
    streak = () => cut && swordAt((_, sh) => trail(x, side, sh, punch.n, punch.k, slant)),
    keep = () => weapon && swordAt((hip, sh) => stowed(x, weapon, side, sh, hip, cut));
  /* a bainha fica do lado de lá do corpo, olhando para a direita; as armas grandes, sempre atrás dele */
  if (weapon === 'katana' ? facing === 'right' : side !== 'up') keep();
  if (over && side === 'up') streak();
  if (cut && !spinning && side === 'up') swordAt((_, sh) => wield(x, side, sh, punch.n, punch.k, slant));
  if (spinning) swordAt((_, sh) => whirl(x, sh, punch.k, false));
  x.drawImage(s.legs, -CX, -FOOT);
  if (weapon === 'katana' && side === 'down') keep();
  const load = (w: number, h: number, a: number) =>
    sack(x, q(lean) + a, q(rise) - LOOKS[who].legs - (side === 'up' ? 1 : 8), w, h);
  /* a sacola fica atrás do corpo; de costas, na frente dele */
  if (o.sack && side !== 'up') load(side === 'side' ? 15 : 24, 20, side === 'side' ? -8 : 0);
  x.drawImage(s.top, q(lean) - CX, q(rise) - FOOT);
  if (side === 'up' || (weapon === 'katana' && facing === 'left')) keep();
  if (spinning) swordAt((_, sh) => whirl(x, sh, punch.k, true));
  else if (cut) {
    if (over && side === 'down') streak();
    if (side !== 'up') swordAt((_, sh) => wield(x, side, sh, punch.n, punch.k, slant));
    if (!over) streak();
  }
  if (o.sack && side === 'up') load(19, 17, 0);
  else if (o.sack) {
    /* corda que a prende, atravessada no peito */
    const Y = q(rise) - LOOKS[who].legs - 13;
    for (let i = 0; i < 9; i++)
      R(
        x,
        i % 3 ? '#8c6c3c' : '#5e4628',
        q(lean) + (side === 'side' ? 3 - i * 0.7 : 5 - i * 1.2),
        Y + i,
        2,
        1,
      );
  }
  if (punch && heavy) force(x, side, -(14 + LOOKS[who].legs), punch.k, punch.n, tilt, slant);
  else if (punch && punch.n < 3)
    jab(
      x,
      side,
      -(14 + LOOKS[who].legs),
      punch.k,
      punch.n,
      slant,
      gone ? gone < 0 : side === 'up' && tilt ? tilt > 0 : punch.n === 1,
    );
  x.restore();
}
/** só a cabeça, para quem está deitado: (X, Y) é o meio do rosto */
export function sleeper(x: Ctx, who: Who, X: number, Y: number, asleep: boolean): void {
  const c = sprite(who, {
      side: 'down',
      f: -1,
      amp: 1,
      shut: asleep,
      low: true,
      talk: false,
      cook: -1,
      air: 0,
      blow: -1,
      tilt: 0,
      reach: 0,
      gone: 0,
      light: 0,
      wrap: false,
    }).top,
    face = FOOT - 26;
  x.drawImage(c, 0, 0, CW, face + 16, floor(X) - CX, floor(Y) - face, CW, face + 16);
}
