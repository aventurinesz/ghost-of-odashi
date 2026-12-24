import type { WeaponId } from '../art/arsenal';
import { TAU, abs, cl, cos, floor, hash, sin, type Ctx } from '../art/util';
import {
  EARTH,
  SMOKE,
  SOUL,
  STEEL,
  bolt,
  bow,
  cracks,
  crescent,
  dot,
  dustRing,
  ease,
  enso,
  lance,
  puff,
  pyre,
  rgba,
  rocks,
  sparks,
  spatter,
} from './brush';
import { glow } from './draw';
import { GLOW } from './weapons';

/* OS CLARÕES: a força do braço de luz, os golpes carregados e o impacto de cada arma. u vai de 0 a 1. */

/** o soco de luz: uma lança curta de força que rasga o ar, com raios em volta */
export function palmBlast(x: Ctx, X: number, Y: number, dx: number, dy: number, u: number): void {
  if (u <= 0 || u >= 1) return;
  const open = ease(u * 1.5),
    fade = (1 - u) ** 1.1,
    turn = Math.atan2(dy, dx),
    beat = floor(u * 9);
  glow(x, X + dx * 16, Y + dy * 13, 26 + 44 * open, '60,140,255', 0.75 * fade);
  if (u < 0.2) glow(x, X, Y, 26, '235,248,255', 1 - u * 4);
  /* o estouro à frente: três lâminas de pressão, cada uma mais longe e mais fina */
  for (const [far, size, wide, late] of [
    [10, 20, 11, 0],
    [24, 15, 7, 0.08],
    [35, 9, 4, 0.16],
  ] as const) {
    const k = cl((u - late) / (1 - late));
    if (!k) continue;
    const r = size * (0.7 + 0.5 * ease(k)),
      back = far * open - r * 0.7;
    bow(x, X + dx * back, Y + dy * back * 0.9, r, turn, 1.35, 0.95, {
      paint: SOUL,
      wide,
      age: k ** 1.6,
      seed: far + beat,
      ink: 0.35,
    });
  }
  lance(x, X, Y, turn, -10, 20 + 46 * open, {
    paint: SOUL,
    wide: 13 * fade + 2,
    age: u,
    seed: 8,
    lead: -0.3,
  });
  /* raios que se agarram ao braço e ao alvo */
  for (let i = 0; i < 2; i++) {
    const a = turn + (hash(i, beat) - 0.5) * 1.6,
      r = 24 + hash(beat, i + 4) * 26 * open;
    bolt(x, X, Y, X + cos(a) * r, Y + sin(a) * r * 0.9, 5, beat * 7 + i, fade * 0.95, SOUL);
  }
  sparks(x, X + dx * 12, Y + dy * 10, turn, 1.7, 16, 62, u, SOUL, 4, 3);
}

/** a onda do salto duplo: o ar é esmagado contra o chão */
export function liftWave(x: Ctx, X: number, Y: number, u: number): void {
  if (u <= 0 || u >= 1) return;
  const open = ease(u * 1.2),
    fade = (1 - u) ** 1.1,
    beat = floor(u * 8);
  glow(x, X, Y + 4, 22 + 34 * open, '56,132,255', 0.8 * fade);
  dustRing(x, X, Y + 6, 40, u, 12, ['206,220,238', '128,146,176', '58,66,92']);
  /* a frente da onda, partida em quatro pinceladas que não se encontram */
  for (let i = 0; i < 4; i++) {
    const a = i * 1.57 + 0.4 + hash(i, 2) * 0.4;
    crescent(x, X, Y + 5, 10 + 30 * open, a, a + 1.25, 0.42, {
      paint: SOUL,
      wide: 9 * fade + 3,
      age: u,
      seed: i + 3,
      ink: 0.4,
      lead: 0,
    });
  }
  /* a força que desce do braço */
  if (u < 0.5)
    for (let i = 0; i < 5; i++) {
      const s = (i - 2) * 7,
        k = cl(u * 2 + hash(i, 8) * 0.3);
      lance(x, X + s * 0.5, Y - 14 - hash(i, 4) * 8, 1.57 - s * 0.035, 14 * k, 12 + 22 * k, {
        paint: SOUL,
        wide: i === 2 ? 8 : 4,
        age: k ** 2,
        seed: i,
        ink: 0.2,
      });
    }
  for (let i = 0; i < 3; i++) {
    const a = hash(i, beat + 3) * TAU;
    bolt(x, X, Y, X + cos(a) * 32 * open, Y + 5 + sin(a) * 13 * open, 4, beat * 5 + i, fade, SOUL);
  }
}

/** LUA AZUL, o golpe carregado da katana: uma lua crescente que voa na direção (dx, dy) */
export function moon(x: Ctx, X: number, Y: number, dx: number, dy: number, u: number, t: number): void {
  if (u >= 1) return;
  const turn = Math.atan2(dy, dx),
    late = u > 0.62 ? (u - 0.62) / 0.38 : 0,
    fade = 1 - late,
    size = 17 + 15 * Math.min(1, u * 5),
    beat = floor(t * 18),
    cx = X - dx * size * 0.7,
    cy = Y - dy * size * 0.65;
  glow(x, X, Y, 62, '46,116,255', 0.7 * fade);
  glow(x, X, Y, 24, '190,226,255', 0.4 * fade);
  /* o vento que ela arrasta: riscos compridos de tinta e luz */
  for (let i = 0; i < 6; i++) {
    const life = (t * 3.2 + hash(i, 6)) % 1,
      s = (hash(i, floor(t * 3.2 + hash(i, 6))) - 0.5) * 1.9,
      ox = -dy * size * s,
      oy = dx * size * s * 0.92,
      from = -8 - (1 - Math.abs(s)) * 8 - life * 34;
    lance(x, X + ox, Y + oy, turn, from - 10 - 22 * (1 - life), from, {
      paint: SOUL,
      wide: 2 + hash(i, 3) * 4,
      age: Math.min(1, 0.2 + life * 0.7 + late),
      seed: i,
      ink: 0.6,
      alpha: 0.8,
    });
  }
  /* a lua: gume branco por fora, tinta por dentro */
  for (const [k, wide, ink] of [
    [1, 17, 0.85],
    [0.86, 7, 0],
  ] as const)
    bow(x, cx, cy, size * k * 1.15, turn, 1.6, 0.96, {
      paint: SOUL,
      wide,
      age: late,
      seed: (beat >> 1) + wide,
      ink,
      alpha: k,
    });
  for (let i = 0; i < 2; i++) {
    const a = turn + (i ? 1.3 : -1.3);
    bolt(
      x,
      cx + cos(a) * size,
      cy + sin(a) * size,
      X - dx * (20 + hash(beat, i) * 22),
      Y - dy * 20 + (hash(beat, i + 5) - 0.5) * 34,
      6,
      beat + i * 9,
      0.8 * fade,
      SOUL,
    );
  }
}

/** uma rachadura do VULCÃO: o chão se abre, pedras saltam e o fogo sobe */
export function eruption(x: Ctx, X: number, Y: number, u: number, big = 1): void {
  if (u <= 0 || u >= 1) return;
  const open = ease(Math.min(1, u * 2)),
    fade = u < 0.4 ? 1 : 1 - (u - 0.4) / 0.6,
    paint = GLOW.kanabo;
  cracks(x, X, Y, 27 * big, open, Math.min(1, fade * 1.6), 1.1 * fade, paint, 9);
  glow(x, X, Y - 14, 58 * big, '255,96,30', 0.75 * fade);
  if (u < 0.16) glow(x, X, Y - 4, 34 * big, '255,240,200', 1 - u * 6);
  dustRing(x, X, Y, 30 * big, u, 9, SMOKE);
  /* a fumaça sobe acima do fogo e fica depois dele */
  for (let i = 0; i < 7; i++) {
    const k = cl(u * 1.25 - i * 0.05);
    puff(
      x,
      X + (hash(i, 4) - 0.5) * 24 * big + sin(u * 5 + i) * 3,
      Y - k * (52 + i * 8) * big,
      (3 + k * 9) * big,
      0.5 * k * (1 - u),
      SMOKE,
    );
  }
  pyre(
    x,
    X,
    Y,
    12 * big,
    66 * big * sin(Math.min(1, u * 1.9) * Math.PI * 0.6),
    u * 0.7 + hash(floor(X), 1),
    fade,
    paint,
  );
  sparks(x, X, Y - 6, -1.57, 1.5, 14, 74 * big, u, paint, 26, floor(X) % 50);
  rocks(x, X, Y, u * 1.1, 7, 62 * big, 40 * big);
}

/** a martelada da clava no chão: a terra afunda, racha e levanta poeira */
export function thump(x: Ctx, X: number, Y: number, u: number): void {
  if (u <= 0 || u >= 1) return;
  const open = ease(u * 1.6);
  cracks(x, X, Y, 38, open, (1 - u) ** 0.6, 0.7 * (1 - u * 1.4), GLOW.kanabo, 10);
  for (let i = 0; i < 3; i++) {
    const a = i * 2.09 + 0.3;
    crescent(x, X, Y, 12 + 32 * open, a, a + 1.7, 0.43, {
      paint: ['255,236,206', '206,158,116', '104,72,64'],
      wide: 8 * (1 - u) + 2,
      age: u,
      seed: i + 5,
      lead: 0,
    });
  }
  dustRing(x, X, Y, 42, u, 14);
  rocks(x, X, Y, u * 1.05, 9, 74, 26);
}

/** a força se juntando enquanto se segura o ataque; full: de 0 a 1, já pode soltar */
export function gather(x: Ctx, by: WeaponId, X: number, Y: number, full: number, t: number): void {
  const paint = GLOW[by],
    [, , deep] = paint,
    ready = full >= 1,
    beat = ready ? 0.82 + 0.18 * sin(t * 13) : full,
    tick = floor(t * 14);
  glow(x, X, Y - 18, 26 + 26 * full, deep, 0.5 * beat);
  /* o círculo de uma pincelada só, que se fecha quando a força está pronta */
  enso(x, X, Y, 23, Math.min(1, full * 1.02), paint, 0.35 + 0.6 * beat, 4);
  if (ready) enso(x, X, Y, 29 + sin(t * 5), 1, paint, 0.32, 9);
  for (let i = 0; i < 16; i++) {
    const v = (t * (ready ? 1.5 : 1.9) + hash(i, 1)) % 1,
      a = hash(i, 2) * TAU;
    if (ready) {
      /* labaredas finas sobem em volta do corpo */
      const X0 = X + cos(a) * 19,
        Y0 = Y + sin(a) * 8 - v * 46;
      for (let j = 0; j < 9 * (1 - v); j++)
        dot(x, rgba(paint[j < 2 ? 0 : j < 5 ? 1 : 2], (1 - v) * 0.9), X0 + sin(v * 7 + i) * 2, Y0 + j);
    } else {
      /* o ar é puxado para a arma, em riscos */
      const r = (1 - v) ** 1.5 * 46;
      for (let j = 0; j < 3 + 7 * v; j++) {
        const q = r + j;
        dot(
          x,
          rgba(paint[j < 2 ? 0 : 1], v * (0.25 + 0.75 * full) * (1 - j / 11)),
          X + cos(a) * q,
          Y - 20 + sin(a) * q * 0.8,
        );
      }
    }
  }
  if (ready && hash(tick, 1) > 0.35) {
    const a = hash(tick, 2) * TAU;
    bolt(
      x,
      X + cos(a) * 21,
      Y + sin(a) * 9,
      X + cos(a + 1) * 12,
      Y - 24 - hash(tick, 3) * 18,
      5,
      tick,
      0.8,
      paint,
      0,
    );
  }
}

/** onde a arma acertou */
export function impact(
  x: Ctx,
  by: WeaponId | undefined,
  X: number,
  Y: number,
  turn: number,
  strong: boolean,
  u: number,
): void {
  if (u >= 1) return;
  const paint = by ? GLOW[by] : STEEL,
    open = ease(u * 1.4),
    big = strong ? 1.45 : 1,
    seed = floor(abs(X * 3 + Y)) % 97;
  if (u < 0.24) glow(x, X, Y, 26 * big, by === 'kanabo' ? '255,190,110' : '225,240,255', 0.85 * (1 - u * 4));
  if (by === 'katana') {
    /* um talho só, fino e comprido, que continua aberto por um instante */
    const a = turn + 1.05,
      long = 36 * big * (0.55 + 0.45 * open);
    lance(x, X, Y, a, -long, long, { paint, wide: 7 * big * (1 - u) + 1, age: u * 0.9, seed, lead: -0.4 });
  } else if (by === 'naginata') {
    /* lascas de gelo, facetadas: um lado claro e outro escuro */
    for (let i = 0; i < 9; i++) {
      const a = turn + (i / 9) * TAU + hash(i, seed) * 0.5,
        long = (9 + hash(i, seed + 1) * 17) * big,
        from = long * u * 0.9;
      for (let r = from; r < long * (0.4 + 0.6 * open); r += 0.8) {
        const w = (1 - r / long) * 3.2;
        for (let o = -w; o <= w; o += 1)
          dot(
            x,
            rgba(o < -0.6 ? paint[0] : o < 0.8 ? paint[1] : paint[2], 1 - u),
            X + cos(a) * r - sin(a) * o,
            Y + (sin(a) * r + cos(a) * o) * 0.9,
          );
      }
    }
  } else {
    /* pancada: o ar se comprime em volta do ponto */
    const r = (by ? 24 : 17) * big * (0.6 + 0.4 * open);
    bow(x, X + cos(turn) * (8 * open - r * 0.6), Y + sin(turn) * (8 * open - r * 0.6), r, turn, 1.3, 0.94, {
      paint,
      wide: (by ? 13 : 7) * (1 - u) + 1,
      age: u,
      seed,
      ink: 0.9,
    });
    /* espinhos de luz que saltam do ponto da pancada */
    for (let i = 0; i < 6; i++) {
      const a = turn + (i / 6) * TAU + hash(i, seed) * 0.8,
        far = (9 + hash(i, seed + 2) * 15) * big;
      lance(x, X, Y, a, far * open * 0.8, far * (0.5 + 0.5 * open), {
        paint,
        wide: 4,
        age: u,
        seed: i,
        ink: 0,
      });
    }
    if (by)
      for (let i = 0; i < 5; i++)
        puff(
          x,
          X + cos(i * 1.3) * r * 0.7,
          Y + sin(i * 1.3) * r * 0.5 - u * 12,
          3 + 6 * open,
          0.5 * (1 - u),
          SMOKE,
        );
    else if (strong) dustRing(x, X, Y + 6, 20, u, 7, EARTH);
  }
  spatter(x, X, Y, turn, 1.7, strong ? 15 : 8, 34 * big, u, undefined, seed);
  sparks(x, X, Y, turn, 1.5, strong ? 15 : 8, 44 * big, u, paint, by === 'kanabo' ? 16 : 9, seed);
}
