import { lerp } from '../art/util';
import { STEPS, type Facing } from '../pixel/people';

/** Alguém que anda: posição, velocidade e em que ponto do passo está. */
export interface Walker {
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: Facing;
  /** posição intermediária ao dar meia-volta, e quanto tempo ela ainda dura */
  via: Facing;
  turn: number;
  step: number;
  moving: boolean;
  /** velocidade em relação ao passo cheio, de 0 a 1 */
  pace: number;
}
export const walker = (x: number, y: number, facing: Facing): Walker => ({
  x,
  y,
  vx: 0,
  vy: 0,
  facing,
  via: facing,
  turn: 0,
  step: 0,
  moving: false,
  pace: 0,
});
const OPPOSITE: Record<Facing, Facing> = { left: 'right', right: 'left', up: 'down', down: 'up' };

/** o que person() precisa saber de quem anda */
export const look = (w: Walker) => ({ ...w, facing: w.turn > 0 ? w.via : w.facing });

export type IsFree = (x: number, y: number) => boolean;

/** os pés de quem está em (x, y) encostam na caixa? */
export const touches = (x: number, y: number, X: number, Y: number, w: number, h: number): boolean =>
  x + 9 > X && x - 9 < X + w && y > Y && y - 7 < Y + h;

/** alguém parado em m ocupa lugar para h, que quer ir a (x, y); se já estão encostados, dá para se afastar */
export function blocks(m: Walker, h: Walker, x: number, y: number): boolean {
  if (m.moving || !touches(x, y, m.x - 9, m.y - 7, 18, 7)) return false;
  const away = Math.hypot(x - m.x, y - m.y) > Math.hypot(h.x - m.x, h.y - m.y);
  return !(away && touches(h.x, h.y, m.x - 9, m.y - 7, 18, 7));
}

/**
 * Anda com peso: a velocidade cresce e some aos poucos, e o passo acompanha o chão percorrido.
 * (tx, ty) é a velocidade desejada; top, a velocidade cheia; pace, os pontos andados por quadro.
 */
export function steer(
  w: Walker,
  tx: number,
  ty: number,
  dt: number,
  top: number,
  pace: number,
  isFree?: IsFree,
): void {
  const wants = tx !== 0 || ty !== 0,
    k = 1 - Math.exp(-dt * (wants ? 7 : 9)),
    { x, y } = w;
  w.vx = lerp(w.vx, tx, k);
  w.vy = lerp(w.vy, ty, k);
  if (!wants && Math.hypot(w.vx, w.vy) < 4) w.vx = w.vy = 0;
  /* um eixo de cada vez: ao encostar em algo, a pessoa desliza ao longo dele */
  if (!isFree || isFree(x + w.vx * dt, y)) w.x += w.vx * dt;
  else w.vx = 0;
  if (!isFree || isFree(w.x, y + w.vy * dt)) w.y += w.vy * dt;
  else w.vy = 0;

  const went = Math.hypot(w.x - x, w.y - y),
    speed = dt > 0 ? went / dt : 0;
  w.moving = speed > top * 0.05;
  w.pace = lerp(w.pace, Math.min(1, speed / top), 1 - Math.exp(-dt * 16));
  /* parado, o próximo passo começa com os pés juntos */
  w.step = w.moving ? w.step + went / (pace * (0.45 + 0.55 * w.pace)) : STEPS / 4;

  w.turn = Math.max(0, w.turn - dt);
  if (!wants) return;
  const side: Facing = tx > 0 ? 'right' : 'left',
    along: Facing = ty > 0 ? 'down' : 'up',
    ax = Math.abs(tx),
    ay = Math.abs(ty),
    /* na diagonal, continua olhando para onde já olhava */
    next = ax > ay * 1.2 ? side : ay > ax * 1.2 ? along : w.facing === along ? along : side;
  if (next === w.facing) return;
  if (next === OPPOSITE[w.facing]) {
    w.via = next === side ? 'down' : 'right';
    w.turn = 0.12;
  }
  w.facing = next;
}
