import { createStore } from './createStore';

export type CaptionMode = 'normal' | 'big' | 'off';
export type Quality = 'low' | 'mid' | 'high';

export interface Settings {
  volume: number;
  captions: CaptionMode;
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

const KEY = 'odashi-opcoes';
/** nomes curtos do formato salvo desde a primeira versão do jogo */
interface Saved {
  vol: number;
  cap: CaptionMode;
  qual: Quality;
  chosen: boolean;
}

function load(): Settings {
  const base: Settings = { volume: 80, captions: 'normal', quality: 'high', chosen: false };
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Saved>;
    if (typeof s.vol === 'number') base.volume = Math.min(100, Math.max(0, s.vol));
    if (s.cap === 'normal' || s.cap === 'big' || s.cap === 'off') base.captions = s.cap;
    if (s.qual && s.qual in QUALITY) base.quality = s.qual;
    base.chosen = s.chosen === true;
  } catch {
    /* navegador sem armazenamento: vale o padrão */
  }
  return base;
}

export const settings = createStore<Settings>(load());

settings.subscribe(() => {
  const s = settings.get();
  const saved: Saved = { vol: s.volume, cap: s.captions, qual: s.quality, chosen: s.chosen };
  try {
    localStorage.setItem(KEY, JSON.stringify(saved));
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
