import { createStore } from './createStore';

/** VIDA E ESTAMINA de quem joga. Mude aqui os valores. */
export const FULL = 100;
/** quanta estamina cada ação gasta */
export const COST = { punch: 5, strong: 20, dodge: 18, jump: 6 };
/** segundos sem gastar até ela começar a voltar, e quanto volta por segundo */
const REST = 0.5;
const REGAIN = 32;

/** o que as barras mostram, em números inteiros; tired conta as vezes em que faltou estamina */
export const vitals = createStore({ life: FULL, stamina: FULL, tired: 0 });

let stamina = FULL;
let rest = 0;
const show = () => vitals.set({ stamina: Math.round(stamina) });

/** vida e estamina cheias, ao começar ou continuar um jogo */
export function refill(): void {
  stamina = FULL;
  rest = 0;
  vitals.set({ life: FULL, stamina: FULL, tired: 0 });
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

/** recupera o fôlego com o tempo */
export function breathe(dt: number): void {
  rest -= dt;
  if (rest > 0 || stamina >= FULL) return;
  stamina = Math.min(FULL, stamina + REGAIN * dt);
  show();
}
