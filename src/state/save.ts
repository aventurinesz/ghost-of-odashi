import type { WeaponId } from '../art/arsenal';
import { EMBER, HOME_GONE, QUESTS, game, type Hero, type Quest } from './game';
import { light, readLight, type Light } from './light';
import { readPurse } from './purse';
import { improved, readStats, stats, type Stats } from './stats';
import { readTasks, type Tasks } from './tasks';

const PLACES = [
  'home',
  'village',
  'grove',
  'foot',
  'smiths',
  'peak',
  'ruins',
  'city',
  'castle',
  'field',
  'springs',
  'nokori',
] as const;
/** O JOGO SALVO: fica guardado no navegador e é atualizado sozinho enquanto se joga. */
export interface Save {
  hero: Hero;
  quest: Quest;
  /** quantas plantações já foram colhidas */
  reaped: number;
  /** parte da aula do Ancião */
  lesson: number;
  /** quanto já se fez da missão principal, e as secundárias */
  count: number;
  tasks: Tasks;
  coins: number;
  weapons: WeaponId[];
  weapon: WeaponId;
  stats: Stats;
  /** o poder de luz; jogos salvos antes da meditação não o têm */
  light: Light;
  /** com quem já se conversou */
  met: string[];
  place: (typeof PLACES)[number];
  x: number;
  y: number;
  /** versão dos mapas em que x e y foram anotados */
  maps?: number;
}
/** 2: a vila dos ferreiros ficou maior */
const MAPS = 2;

const KEY = 'odashi-jogo';
/** de quanto em quanto tempo se salva, em segundos */
const EVERY = 1;

export function readSave(): Save | undefined {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<Save> | null;
    /* jogos salvos quando a história ainda acabava na entrega do arroz */
    if (s && ['done', 'festival'].includes(s.quest as string)) s.quest = 'elder';
    if (
      !s ||
      (s.hero !== 'odashi' && s.hero !== 'atsu') ||
      !s.quest ||
      s.quest === 'none' ||
      !QUESTS.includes(s.quest) ||
      !s.place ||
      !PLACES.includes(s.place) ||
      !Number.isFinite(s.x) ||
      !Number.isFinite(s.y)
    )
      return undefined;
    if (s.place === 'smiths' && s.maps !== MAPS)
      /* a crista do sul só mudou de lugar; na vila, recomeça ao lado da praça */
      Object.assign(s, s.quest === 'cross' ? { x: s.x! + 240, y: s.y! + 350 } : { x: 856, y: 786 });
    const saved = readStats(s.stats),
      tasks = readTasks(s.tasks),
      purse = readPurse(s, s.quest, tasks),
      met = Array.isArray(s.met) ? s.met.filter((m) => typeof m === 'string') : [];
    /* venceu o gigante de antes: o comandante pede a caçada de novo, agora contra o Yurai-chefe */
    if (tasks.giant && !met.includes(EMBER)) {
      delete tasks.giant;
      delete tasks.patrol;
    }
    /* quem já tinha melhorado um atributo já cumpriu a missão do treino */
    if (s.quest === 'train' && improved(saved)) s.quest = 'free';
    /* antes, o primeiro portal dava na vila dos ferreiros: a conversa na mina recomeça, e leva à vila natal */
    if (s.quest === 'travel' && !met.includes(HOME_GONE))
      Object.assign(s, { quest: 'called', place: 'peak', x: 450, y: 1160 });
    /* o capítulo terminava com ela acordada: agora a conversa continua no campo */
    if (s.quest === 'woken') s.place = 'field';
    /* a história já tinha sido contada e se saiu de casa: o ataque começa na vila */
    if (s.quest === 'told' && s.place === 'village') s.quest = 'attack';
    return {
      hero: s.hero,
      quest: s.quest,
      reaped: s.reaped === 1 ? 1 : 0,
      lesson: s.lesson === 1 || s.lesson === 2 ? s.lesson : 0,
      count: Number.isInteger(s.count) ? Math.max(0, Math.min(3, s.count!)) : 0,
      tasks,
      ...purse,
      stats: saved,
      light: readLight(s.light),
      met,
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
  const { hero, quest, reaped, lesson, count, tasks, coins, weapons, weapon, met } = game.get(),
    { level, harmony, art, bloom } = light.get();
  if (!last || quest === 'none') return;
  try {
    localStorage.setItem(
      KEY,
      JSON.stringify({
        hero,
        quest,
        reaped,
        lesson,
        count,
        tasks,
        coins,
        weapons,
        weapon,
        met,
        stats: stats.get(),
        light: { level, harmony, art, bloom },
        ...last,
        maps: MAPS,
      } satisfies Save),
    );
  } catch {
    /* sem armazenamento, o jogo segue sem salvar */
  }
}

/** guarda a história num lugar escolhido */
export function saveAt(place: Save['place'], at: { x: number; y: number }): void {
  since = 0;
  last = { place, x: Math.round(at.x), y: Math.round(at.y) };
  saveNow();
}

/** chamado a cada quadro em que quem joga está solto pelo cenário */
export function autosave(dt: number, place: Save['place'], at: { x: number; y: number }): void {
  since += dt;
  if (since >= EVERY) saveAt(place, at);
}
