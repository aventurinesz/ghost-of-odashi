import { createStore } from './createStore';

export type Quality = 'low' | 'mid' | 'high';
export type Shake = 'normal' | 'soft' | 'off';
export type Pace = 'normal' | 'fast' | 'instant';
export type Challenge = 'story' | 'normal' | 'hard';

export interface Settings {
  /** volumes, de 0 a 100; o geral vale por cima dos outros três */
  volume: number;
  music: number;
  effects: number;
  voices: number;
  /** falas e avisos com letra grande */
  big: boolean;
  /** legendas do filme de abertura; os avisos do jogo aparecem sempre */
  subtitles: boolean;
  shake: Shake;
  /** velocidade das falas */
  pace: Pace;
  challenge: Challenge;
  quality: Quality;
  /** a pessoa escolheu a qualidade, então o jogo não mexe mais nela */
  chosen: boolean;
}

export interface QualityProfile {
  /** maior lado da imagem, em px */
  maxSide: number;
  scale: number;
  petals: number;
  bloom: boolean;
}

export const QUALITY: Record<Quality, QualityProfile> = {
  low: { maxSide: 900, scale: 0.55, petals: 0.5, bloom: false },
  mid: { maxSide: 1350, scale: 0.78, petals: 0.75, bloom: true },
  high: { maxSide: 1920, scale: 1, petals: 1, bloom: true },
};

/** quanto a tela treme */
export const SHAKE: Record<Shake, number> = { normal: 1, soft: 0.4, off: 0 };
/** milésimos de segundo por letra; zero mostra a fala inteira */
export const PACE: Record<Pace, number> = { normal: 30, fast: 12, instant: 0 };
/** quanto dos golpes chega em quem joga */
const CHALLENGE: Record<Challenge, number> = { story: 0.5, normal: 1, hard: 1.5 };
/** o dano de um golpe, já com a dificuldade; nunca menos que 1 */
export const toll = (n: number): number => Math.max(1, Math.round(n * CHALLENGE[settings.get().challenge]));

/** quem pede menos movimento no aparelho já começa com a tela mais quieta e as falas inteiras */
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const DEFAULTS: Settings = {
  volume: 80,
  music: 100,
  effects: 100,
  voices: 100,
  big: false,
  subtitles: true,
  shake: 'normal',
  pace: calm ? 'instant' : 'normal',
  challenge: 'normal',
  quality: 'high',
  chosen: false,
};

const KEY = 'odashi-opcoes';
/** nomes curtos do formato salvo desde a primeira versão do jogo */
interface Saved {
  vol: number;
  /** até 2026-12-26, tamanho e legendas eram uma escolha só */
  cap: 'normal' | 'big' | 'off';
  qual: Quality;
  chosen: boolean;
}

function load(): Settings {
  const base = { ...DEFAULTS };
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Saved & Settings>,
      level = (v: unknown, or: number) => (typeof v === 'number' ? Math.min(100, Math.max(0, v)) : or);
    base.volume = level(s.vol, base.volume);
    base.music = level(s.music, base.music);
    base.effects = level(s.effects, base.effects);
    base.voices = level(s.voices, base.voices);
    base.big = s.big ?? s.cap === 'big';
    base.subtitles = s.subtitles ?? s.cap !== 'off';
    if (s.shake && s.shake in SHAKE) base.shake = s.shake;
    if (s.pace && s.pace in PACE) base.pace = s.pace;
    if (s.challenge && s.challenge in CHALLENGE) base.challenge = s.challenge;
    if (s.qual && s.qual in QUALITY) base.quality = s.qual;
    base.chosen = s.chosen === true;
  } catch {
    /* navegador sem armazenamento: vale o padrão */
  }
  return base;
}

export const settings = createStore<Settings>(load());

settings.subscribe(() => {
  const { volume: vol, quality: qual, ...rest } = settings.get();
  try {
    localStorage.setItem(KEY, JSON.stringify({ vol, qual, ...rest }));
  } catch {
    /* idem */
  }
});

export const profile = (): QualityProfile => QUALITY[settings.get().quality];

/** computador lento e nenhuma escolha feita: desce um nível */
export function lowerQuality(): void {
  const { quality, chosen } = settings.get();
  if (!chosen && quality !== 'low') settings.set({ quality: quality === 'high' ? 'mid' : 'low' });
}
