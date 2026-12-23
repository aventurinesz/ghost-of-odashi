import { createStore } from './createStore';
import type { Who } from '../pixel/people';
import type { Save } from './save';

export type Hero = 'odashi' | 'atsu';

/** loading -> gate (pétala na água) -> title (entrada) -> film (cutscene) -> choose (escolha) -> home (casa) */
export type Mode = 'loading' | 'failed' | 'gate' | 'title' | 'film' | 'choose' | 'home';

/** a história até aqui: sem pedido -> ir à plantação -> levar a sacola -> entregue -> noite do festival */
export type Quest = 'none' | 'go' | 'carry' | 'done' | 'festival';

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
  talk: { who: string; face: Who; text: string } | undefined;
  /** o que dá para fazer aqui perto, como conversar ou abrir a porta */
  near: string | undefined;
  /** quem joga já pode andar */
  free: boolean;
  quest: Quest;
  /** quantas plantações já foram colhidas */
  reaped: number;
  /** com quem já se conversou */
  met: string[];
  /** jogo salvo que vai abrir quando a tela de entrada terminar de sumir */
  resume: Save | undefined;
  /** aviso grande no meio da tela escura, como a passagem dos dias */
  card: string | undefined;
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
  free: false,
  quest: 'none',
  reaped: 0,
  met: [],
  resume: undefined,
  card: undefined,
});

/** quem pede menos movimento no sistema não recebe paralaxe nem a onda de abertura */
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
