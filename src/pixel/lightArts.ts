import { TAU, abs, cl, cos, floor, hash, sin, type Ctx } from '../art/util';
import { SOUL, bolt, bow, crescent, dot, dustRing, ease, enso, lance, rgba, sparks } from './brush';
import { glow } from './draw';

/* AS HABILIDADES DO BRAÇO DE LUZ: o véu, a lança e a maré. u vai de 0 a 1. */

/**
 * VÉU DA LUA: uma cúpula de luz em volta do corpo. open: de 0, fechada, a 1, inteira; left: quanto resta dela;
 * hit: onde bateram nela por último, e há quanto tempo, de 0 a 1
 */
export function veil(
  x: Ctx,
  X: number,
  Y: number,
  open: number,
  left: number,
  t: number,
  hit: { turn: number; u: number } | undefined,
): void {
  if (open <= 0) return;
  const r = 34 * ease(open),
    high = 50 * ease(open),
    blink = left < 0.22 ? 0.55 + 0.45 * sin(t * 26) : 1,
    a = cl(open * 1.4) * blink,
    beat = floor(t * 12);
  glow(x, X, Y - 20, 58, '60,140,255', 0.42 * a);
  enso(x, X, Y, r + 3, 1, SOUL, 0.75 * a, 4);
  /* a casca: pontos de luz numa malha que gira devagar, mais acesos na beirada */
  for (let j = 0; j < 11; j++) {
    const v = (j + 0.5) / 11,
      ring = Math.sqrt(1 - v * v),
      n = floor(32 * ring) + 4;
    for (let i = 0; i < n; i++) {
      const q = (i / n) * TAU + t * (j % 2 ? 0.7 : -0.5) + j,
        front = sin(q),
        edge = abs(cos(q));
      let bright = (front > 0 ? 0.3 : 0.12) + 0.6 * edge ** 6 + (hash(i + beat, j) > 0.96 ? 0.7 : 0);
      if (hit) {
        /* a pancada corre pela casca, em onda, a partir de onde bateu */
        const gap = abs(((((q - hit.turn + Math.PI) % TAU) + TAU) % TAU) - Math.PI);
        bright += cl(1 - abs(gap - hit.u * 3.4) * 2.4) * (1 - hit.u) * 1.3;
      }
      dot(
        x,
        rgba(SOUL[bright > 0.8 ? 0 : 1], bright * a),
        X + cos(q) * r * ring,
        Y - v * high + front * r * ring * 0.42,
        bright > 0.9 ? 2 : 1,
      );
    }
  }
  /* o contorno, em duas pinceladas que se encontram no alto */
  for (const s of [-1, 1])
    crescent(x, X, Y - 6, r + 2, s < 0 ? Math.PI : 0, s < 0 ? Math.PI * 1.5 : -Math.PI / 2, 1.32, {
      paint: SOUL,
      wide: 6,
      age: 0.12,
      seed: 3 + s,
      ink: 0,
      alpha: a,
      whole: true,
    });
  if (hit && hit.u < 1) {
    const px = X + cos(hit.turn) * r,
      py = Y - 18 + sin(hit.turn) * r * 0.5;
    glow(x, px, py, 32, '215,240,255', 1 - hit.u);
    sparks(x, px, py, hit.turn, 2.4, 16, 44, hit.u, SOUL, 8, 6);
    for (let i = 0; i < 3; i++)
      bolt(
        x,
        px,
        py,
        X + cos(hit.turn + (i - 1) * 1.3) * r,
        Y - 20 - hash(i, beat) * 24,
        6,
        beat + i,
        1 - hit.u,
        SOUL,
      );
  }
}
/** o véu se desfaz em lascas de luz */
export function veilBreak(x: Ctx, X: number, Y: number, u: number): void {
  if (u <= 0 || u >= 1) return;
  glow(x, X, Y - 20, 60, '90,170,255', 0.6 * (1 - u));
  for (let i = 0; i < 26; i++) {
    const q = hash(i, 1) * TAU,
      v = hash(i, 2),
      far = 34 + ease(u) * 30;
    lance(
      x,
      X + cos(q) * far * Math.sqrt(1 - v * v),
      Y - v * 47 + sin(q) * far * 0.42 + u * u * 18,
      q,
      -4,
      5,
      { paint: SOUL, wide: 3, age: u, seed: i, ink: 0 },
    );
  }
  dustRing(x, X, Y, 42, u, 10, ['206,226,248', '128,156,196', '58,72,112']);
}

/** LANÇA CELESTE: o raio reto. long: até onde ele foi; u: de quando sai até se apagar */
export function ray(x: Ctx, X: number, Y: number, dx: number, dy: number, long: number, u: number): void {
  if (u <= 0 || u >= 1) return;
  const turn = Math.atan2(dy, dx),
    go = ease(u * 5),
    late = cl((u - 0.3) / 0.7),
    to = long * go,
    beat = floor(u * 14);
  for (let r = 0; r <= to; r += 44)
    glow(x, X + dx * r, Y + dy * r * 0.92, 46 * (1 - late * 0.5), '50,126,255', 0.62 * (1 - late));
  if (u < 0.25) glow(x, X, Y, 44, '235,248,255', 1 - u * 4);
  /* o corpo do raio: tinta por fora, luz por dentro, e o miolo branco que some por último */
  lance(x, X, Y, turn, -6, to, { paint: SOUL, wide: 25 * (1 - late) + 2, age: late, seed: beat, lead: -0.2 });
  lance(x, X, Y, turn, 0, to, {
    paint: ['255,255,255', '214,238,255', '116,192,255'],
    wide: 10 * (1 - late) + 1,
    age: late ** 2,
    seed: beat + 7,
    ink: 0,
    lead: 0,
  });
  /* dois fios que se enroscam em volta dele */
  for (const s of [0, Math.PI])
    for (let r = 0; r < to; r += 1.5) {
      const k = r * 0.075 - u * 16 + s,
        w = sin(k),
        o = w * (11 + 8 * late);
      dot(
        x,
        rgba(SOUL[w > 0.6 ? 0 : 1], (1 - late) * (0.5 + 0.5 * cos(k))),
        X + dx * r - dy * o,
        Y + (dy * r + dx * o) * 0.92,
        2,
      );
    }
  /* anéis de pressão que ele deixa pelo caminho */
  for (let i = 0; i < 4; i++) {
    const at = 26 + i * 54,
      k = cl((u - i * 0.05) / 0.6);
    if (at > to || !k || k >= 1) continue;
    bow(x, X + dx * at, Y + dy * at * 0.92, 12 + 16 * ease(k), turn, 1.25, 0.95, {
      paint: SOUL,
      wide: 7 * (1 - k) + 1,
      age: k,
      seed: i + 2,
      ink: 0.3,
    });
  }
  if (go <= 0.9) return;
  const ex = X + dx * to,
    ey = Y + dy * to * 0.92;
  glow(x, ex, ey, 46, '150,214,255', 0.9 * (1 - u));
  sparks(x, ex, ey, turn, 4.4, 26, 62, u, SOUL, 12, 11);
  for (let i = 0; i < 4; i++) {
    const a = turn + (hash(i, beat) - 0.5) * 3;
    bolt(x, ex, ey, ex + cos(a) * 34, ey + sin(a) * 30, 7, beat * 3 + i, 1 - late, SOUL);
  }
}
/** a luz se junta na palma antes do raio sair */
export function rayCharge(x: Ctx, X: number, Y: number, u: number, t: number): void {
  if (u <= 0 || u >= 1) return;
  glow(x, X, Y, 14 + 26 * u, '110,190,255', 0.9 * u);
  for (let i = 0; i < 18; i++) {
    const a = hash(i, 3) * TAU + t * 5,
      r = (1 - ((u * 1.5 + hash(i, 4)) % 1)) * 42;
    lance(x, X, Y, a, r, r + 9, { paint: SOUL, wide: 2, age: 1 - u, seed: i, ink: 0 });
  }
}

/** MARÉ SERENA: a onda redonda, com braços em espiral como uma flor que se abre; r: até onde ela vai */
export function tide(x: Ctx, X: number, Y: number, r: number, u: number): void {
  if (u <= 0 || u >= 1) return;
  const open = ease(u * 1.35),
    fade = (1 - u) ** 0.9;
  glow(x, X, Y - 6, 40 + r * open * 0.9, '56,132,255', 0.75 * fade);
  if (u < 0.2) glow(x, X, Y - 16, 46, '230,246,255', 1 - u * 5);
  dustRing(x, X, Y, r * 0.95, u, 20, ['196,220,248', '116,150,196', '50,66,108']);
  /* as pétalas: cada uma é uma pincelada que gira enquanto se afasta */
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU + open * 1.5;
    crescent(x, X, Y, 14 + (r - 14) * open, a, a + 0.92, 0.6, {
      paint: SOUL,
      wide: 15 * fade + 3,
      age: u ** 1.4,
      seed: i + 2,
      ink: 0.35,
      lead: 0.4,
    });
    crescent(x, X, Y, 8 + (r * 0.62 - 8) * ease(u * 1.1), a + 0.5, a - 0.35, 0.6, {
      paint: SOUL,
      wide: 9 * fade + 2,
      age: u,
      seed: i + 20,
      ink: 0,
      lead: 0.3,
    });
  }
  /* colunas finas de água de luz que sobem na frente da onda */
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * TAU + hash(i, 2) * 0.2,
      q = r * open * (0.86 + hash(i, 5) * 0.14),
      high = 22 * sin(cl(u * 1.6 + hash(i, 6) * 0.2) * Math.PI);
    for (let j = 0; j < high; j++)
      dot(
        x,
        rgba(SOUL[j > high - 4 ? 0 : 1], fade * (1 - j / (high + 6))),
        X + cos(a) * q,
        Y + sin(a) * q * 0.6 - j,
      );
  }
}
/** a vida que volta: gotas de luz que sobem em volta do corpo */
export function mendRise(x: Ctx, X: number, Y: number, u: number): void {
  if (u <= 0 || u >= 1) return;
  glow(x, X, Y - 20, 40, '120,226,190', 0.6 * sin(u * Math.PI));
  for (let i = 0; i < 20; i++) {
    const v = cl(u * 1.5 - hash(i, 1) * 0.5);
    if (!v || v >= 1) continue;
    const a = hash(i, 2) * TAU + v * 3,
      r = 20 * (1 - v * 0.5);
    for (let j = 0; j < 6; j++)
      dot(
        x,
        rgba(j < 2 ? '236,255,246' : '120,226,190', (1 - v) * (1 - j / 7)),
        X + cos(a) * r,
        Y + sin(a) * r * 0.4 - v * 50 + j,
        j < 2 ? 2 : 1,
      );
  }
}
