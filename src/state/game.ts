import type { WeaponId } from '../art/arsenal';
import type { Port } from '../art/yuraiScript';
import { createStore } from './createStore';
import type { Face } from '../pixel/portrait';
import type { Save } from './save';
import type { Tasks } from './tasks';

export type Hero = 'odashi' | 'atsu';

/** loading -> gate (pétala na água) -> title (entrada) -> film (cutscene) -> choose (escolha) -> home (casa) */
export type Mode = 'loading' | 'failed' | 'gate' | 'title' | 'film' | 'choose' | 'home';

/** a história até aqui: sem pedido -> ir à plantação -> levar a sacola -> falar com o Ancião -> aula -> treinar até a primeira melhoria -> treino livre -> à noite, voltar para casa -> história de Matsumai contada -> a vila é atacada -> levado ao bosque, sem um braço -> fuga -> salvo por Matsumai, a caminho da vila dos ferreiros -> com fome, ao pé da montanha -> alimentado pela velha senhora, pronto para subir -> atravessar as fendas no alto da montanha -> conhecer o ferreiro desastrado -> aprender o combo da katana -> pedir o trabalho -> a primeira caçada -> caçador da montanha, mandado para casa ao anoitecer -> acordado pela voz, atrás da luz até a mina -> caçador de Yurais, de volta à vila natal destruída, à procura da mãe -> pronto para abrir portais para qualquer lugar -> na cidade do grande shogunato -> caçando com a guarda da cidade -> chamado ao castelo pelo carteiro -> depois da audiência, tentando encontrar Matsumai -> no campo de sakuras -> Matsumai despertada, a conversa com ela -> com o poder de entrar em Nokori, de volta ao shogun -> a caminho do caçador das termas -> caçador encontrado, horas de conversa -> desafiado a lutar na clareira de bambu -> vencido, falta meditar pela primeira vez -> a luz do braço sob controle, com as três habilidades -> último desafio -> Arashi no grupo, à espera na frente da casa dele -> a noite sem lua, atacados -> com a ordem do comandante, a caminho de Nokori */
export const QUESTS = [
  'none',
  'go',
  'carry',
  'elder',
  'lesson',
  'train',
  'free',
  'return',
  'told',
  'attack',
  'lost',
  'flee',
  'forge',
  'starve',
  'climb',
  'cross',
  'smith',
  'blade',
  'job',
  'hunt',
  'hunter',
  'called',
  'mourn',
  'travel',
  'city',
  'yurai',
  'summoned',
  'seek',
  'field',
  'woken',
  'report',
  'south',
  'ally',
  'duel',
  'calm',
  'focus',
  'trial',
  'bond',
  'dread',
  'nokori',
] as const;
export type Quest = (typeof QUESTS)[number];
/** a história já chegou a este ponto? */
export const since = (q: Quest, point: Quest): boolean => QUESTS.indexOf(q) >= QUESTS.indexOf(point);
/** a missão do treino já acabou? */
export const trained = (q: Quest): boolean => since(q, 'free');
/** já perdeu o braço? */
export const maimed = (q: Quest): boolean => q === 'lost' || q === 'flee';
/** já tem o braço de luz? */
export const radiant = (q: Quest): boolean => since(q, 'forge');
/** já ganhou a katana curta? */
export const armed = (q: Quest): boolean => since(q, 'blade');
/** já conhece a meditação? */
export const meditates = (q: Quest): boolean => since(q, 'calm');
/** já controla as habilidades de luz? */
export const mastered = (q: Quest): boolean => since(q, 'focus');
/** Arashi já luta ao lado de quem joga? */
export const allied = (q: Quest): boolean => since(q, 'bond');
/** o arroz já foi entregue? */
export const delivered = (q: Quest): boolean => since(q, 'elder');

/** nome guardado no jogo salvo quando o Yurai-chefe dá o poder dele ao braço de luz */
export const EMBER = 'overlord';
/** o braço de luz já ficou mais forte? */
export const empowered = (): boolean => game.get().met.includes(EMBER);
/** a mentira de Kurogane ainda está entre quem joga e Matsumai? Acaba quando se vê o que ela carrega */
export const doubting = (q = game.get().quest, met = game.get().met): boolean =>
  met.includes(EMBER) && !since(q, 'woken');
/** os guardas ainda têm medo do braço, por causa do que ele gritou? */
export const feared = (): boolean => empowered() && !since(game.get().quest, 'nokori');
/** de onde dá para abrir um portal: os destinos e a montanha dos caçadores */
export type Origin = Port | 'peak' | 'castle' | 'field' | 'springs' | 'nokori';
/** no vale das termas, onde se abre a passagem para Nokori */
export const NOKORI_CAMP = { x: 316, y: 1364 };
const RELIC_IDS = ['sino', 'barco', 'pedra'] as const;
export const relicKey = (id: (typeof RELIC_IDS)[number]): string => `relic-${id}`;
/** o que ainda não se olhou de perto em Nokori */
export const relicsLeft = () => RELIC_IDS.filter((id) => !game.get().met.includes(relicKey(id)));
const TRACE_IDS = ['casa', 'anciao', 'bosque'] as const;
export const traceKey = (id: (typeof TRACE_IDS)[number]): string => `trace-${id}`;
/** onde ainda não se procurou na vila natal */
export const tracesLeft = () => TRACE_IDS.filter((id) => !game.get().met.includes(traceKey(id)));
/** nome guardado no jogo salvo depois de procurar pela mãe na vila natal */
export const HOME_GONE = 'ruins-end';
/** já sabe abrir portais com o braço de luz? */
export const travels = (q: Quest): boolean => since(q, 'travel');

export interface GameState {
  mode: Mode;
  /** o menu já pode aparecer (a onda da pétala abriu o mundo) */
  titleReady: boolean;
  /** "Novo jogo" foi escolhido e a tela está se dissolvendo */
  leaving: boolean;
  paused: boolean;
  muted: boolean;
  caption: string;
  captionOn: boolean;
  /** personagem escolhido, ou em destaque na tela de escolha */
  hero: Hero;
  /** fala na tela; o jogo espera quem joga continuar */
  /** warped: a voz sai distorcida, e a fala também */
  talk: { who: string; face: Face; text: string; warped?: boolean } | undefined;
  /** o que dá para fazer aqui perto, como conversar ou abrir a porta */
  near: string | undefined;
  /** meditando: as teclas só acompanham a respiração */
  breathing: boolean;
  /** forjando com o ferreiro: as teclas só batem o martelo */
  forging: boolean;
  /** tocando com a musicista: de quem é a vez e a corda que soa */
  song: { turn: boolean; lit: number | undefined; wrong: boolean } | undefined;
  /** quem joga já pode andar */
  free: boolean;
  quest: Quest;
  /** quantas plantações já foram colhidas */
  reaped: number;
  /** em que parte da aula do Ancião se está: 0, 1 ou 2 */
  lesson: number;
  /** quanto já se fez da missão principal: combos no treino da katana ou javalis da primeira caçada */
  count: number;
  /** as missões secundárias */
  tasks: Tasks;
  /** moedas na bolsa */
  coins: number;
  /** as armas compradas, e a que está em uso */
  weapons: WeaponId[];
  weapon: WeaponId;
  /** a loja da vendedora está aberta */
  shop: boolean;
  /** onde se está, enquanto a escolha do destino do portal está aberta */
  travel: Origin | undefined;
  /** o destino escolhido */
  going: Port | undefined;
  /** já é noite? Ela chega quando o Ancião volta à praça */
  night: boolean;
  /** com quem já se conversou */
  met: string[];
  /** jogo salvo que vai abrir quando a tela de entrada terminar de sumir */
  resume: Save | undefined;
}

export const game = createStore<GameState>({
  mode: 'loading',
  titleReady: false,
  leaving: false,
  paused: false,
  muted: false,
  caption: '',
  captionOn: false,
  hero: 'odashi',
  talk: undefined,
  near: undefined,
  breathing: false,
  forging: false,
  song: undefined,
  free: false,
  quest: 'none',
  reaped: 0,
  lesson: 0,
  count: 0,
  tasks: {},
  coins: 0,
  weapons: [],
  weapon: 'katana',
  shop: false,
  travel: undefined,
  going: undefined,
  night: false,
  met: [],
  resume: undefined,
});

/** quem pede menos movimento no sistema não recebe paralaxe nem a onda de abertura */
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
