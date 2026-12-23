import type { CityTask } from '../art/cityScript';
import { TASKS } from '../art/smithScript';
import { game } from './game';
import { earn } from './purse';
import { learn } from './stats';

/* MISSÕES SECUNDÁRIAS: quanto já se fez de cada uma. Os textos ficam em art/smithScript.ts e art/cityScript.ts. */
export type TaskId = 'cat' | 'hammers' | 'herbs' | 'beasts' | 'bounty' | CityTask;
/** de 0 ao total enquanto se cumpre; -1 depois de entregue; ausente quando ninguém pediu ainda */
export type Tasks = Partial<Record<TaskId, number>>;
export const TASK_IDS = Object.keys(TASKS) as TaskId[];
const DONE = -1;

const get = (id: TaskId): number | undefined => game.get().tasks[id];
const put = (id: TaskId, n: number) => game.set({ tasks: { ...game.get().tasks, [id]: n } });

export const tasks = {
  accept: (id: TaskId) => put(id, 0),
  /** alguém já pediu e ela ainda não foi entregue? */
  open: (id: TaskId): boolean => (get(id) ?? DONE) >= 0,
  asked: (id: TaskId): boolean => get(id) !== undefined,
  /** tudo feito: falta só voltar a quem pediu */
  ready: (id: TaskId): boolean => (get(id) ?? DONE) >= TASKS[id].total,
  over: (id: TaskId): boolean => get(id) === DONE,
  /** mais uma parte cumprida; true quando era a última */
  advance: (id: TaskId): boolean => {
    const n = get(id);
    if (n === undefined || n < 0 || n >= TASKS[id].total) return false;
    put(id, n + 1);
    return n + 1 === TASKS[id].total;
  },
  /** entrega a missão, recebe as moedas e devolve a experiência ganha */
  finish: (id: TaskId): number => {
    put(id, DONE);
    earn(TASKS[id].coins);
    return learn(TASKS[id].xp);
  },
};

/** lê as missões de um jogo salvo, ignorando o que estiver estragado */
export function readTasks(raw: unknown): Tasks {
  const out: Tasks = {};
  if (raw && typeof raw === 'object')
    for (const id of TASK_IDS) {
      const n = (raw as Record<string, unknown>)[id];
      if (typeof n === 'number' && Number.isInteger(n) && n >= DONE) out[id] = Math.min(n, TASKS[id].total);
    }
  return out;
}
