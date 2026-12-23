import { game, type Hero, type Quest } from './game';

/** O JOGO SALVO: fica guardado no navegador e é atualizado sozinho enquanto se joga. */
export interface Save {
  hero: Hero;
  quest: Quest;
  /** quantas plantações já foram colhidas */
  reaped: number;
  /** com quem já se conversou */
  met: string[];
  place: 'home' | 'village';
  x: number;
  y: number;
}

const KEY = 'odashi-jogo';
/** de quanto em quanto tempo se salva, em segundos */
const EVERY = 1;

export function readSave(): Save | undefined {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<Save> | null;
    /* jogos salvos quando a história ainda tinha um festival depois da entrega */
    if (s && (s.quest as string) === 'festival') s.quest = 'done';
    if (
      !s ||
      (s.hero !== 'odashi' && s.hero !== 'atsu') ||
      (s.quest !== 'go' && s.quest !== 'carry' && s.quest !== 'done') ||
      (s.place !== 'home' && s.place !== 'village') ||
      !Number.isFinite(s.x) ||
      !Number.isFinite(s.y)
    )
      return undefined;
    return {
      hero: s.hero,
      quest: s.quest,
      reaped: s.reaped === 1 ? 1 : 0,
      met: Array.isArray(s.met) ? s.met.filter((m) => typeof m === 'string') : [],
      place: s.place,
      x: s.x!,
      y: s.y!,
    };
  } catch {
    /* navegador sem armazenamento, ou texto estragado: é como não ter jogo salvo */
    return undefined;
  }
}

let last: Pick<Save, 'place' | 'x' | 'y'> | undefined;
let since = 0;

/** guarda a história até aqui, no último lugar seguro por onde se passou */
export function saveNow(): void {
  const { hero, quest, reaped, met } = game.get();
  if (!last || quest === 'none') return;
  try {
    localStorage.setItem(KEY, JSON.stringify({ hero, quest, reaped, met, ...last } satisfies Save));
  } catch {
    /* sem armazenamento, o jogo segue sem salvar */
  }
}

/** chamado a cada quadro em que quem joga está solto pelo cenário */
export function autosave(dt: number, place: Save['place'], at: { x: number; y: number }): void {
  since += dt;
  if (since < EVERY) return;
  since = 0;
  last = { place, x: Math.round(at.x), y: Math.round(at.y) };
  saveNow();
}
