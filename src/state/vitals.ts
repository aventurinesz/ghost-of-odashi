import { createStore } from './createStore';
import { TOP, costOf, stats, worth, type Stat } from './stats';

/* VIDA E ESTAMINA de quem joga. O máximo de cada uma vem dos atributos, em stats.ts. */
/** quanta estamina cada ação gasta */
export const COST = {
  punch: 5,
  strong: 20,
  dodge: 18,
  jump: 6,
  leap: 8,
  naginata: 6,
  kanabo: 9,
  charged: 24,
  light: 22,
};
/** segundos sem gastar até ela começar a voltar, e quanto volta por segundo */
const REST = 0.5;
const REGAIN = 32;

/** o que as barras mostram, em números inteiros; tired conta as vezes em que faltou estamina */
export const vitals = createStore({ life: worth('life'), stamina: worth('stamina'), tired: 0 });

let stamina = worth('stamina');
let rest = 0;
const show = () => vitals.set({ stamina: Math.round(stamina) });

/** vida e estamina cheias, ao começar ou continuar um jogo */
export function refill(): void {
  stamina = worth('stamina');
  rest = 0;
  vitals.set({ life: worth('life'), stamina, tired: 0 });
}

/** troca experiência por um nível de atributo; false quando ela não basta */
export function raise(stat: Stat): boolean {
  const s = stats.get(),
    level = s[stat],
    cost = costOf(level);
  if (level >= TOP || s.xp < cost) return false;
  const before = worth(stat);
  stats.set({ xp: s.xp - cost, [stat]: level + 1 });
  /* o que o máximo cresceu já vem cheio */
  const more = worth(stat) - before;
  if (stat === 'life') vitals.set({ life: vitals.get().life + more });
  if (stat === 'stamina') {
    stamina += more;
    show();
  }
  return true;
}

/** gasta a estamina de uma ação; false, sem gastar nada, quando não há o bastante */
export function spend(act: keyof typeof COST): boolean {
  if (stamina < COST[act]) {
    vitals.set({ tired: vitals.get().tired + 1 });
    return false;
  }
  stamina -= COST[act];
  rest = REST;
  show();
  return true;
}

/** perde vida; true quando ela acaba */
export function hurt(n: number): boolean {
  const life = Math.max(0, vitals.get().life - n);
  vitals.set({ life });
  return life === 0;
}

/** recupera vida, sem passar do máximo */
export function mend(n: number): void {
  vitals.set({ life: Math.min(worth('life'), vitals.get().life + Math.round(n)) });
}

/** recupera o fôlego com o tempo */
export function breathe(dt: number): void {
  rest -= dt;
  const full = worth('stamina');
  if (rest > 0 || stamina >= full) return;
  stamina = Math.min(full, stamina + REGAIN * dt);
  show();
}
