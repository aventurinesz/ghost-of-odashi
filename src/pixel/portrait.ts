import { TAU, cl, ctxOf, floor, hash, lerp, min, mix, sheet, sin, type Ctx } from '../art/util';
import type { Tones } from './draw';
import type { Who } from './people';

/** quem tem retrato: as pessoas e a deusa */
export type Face = Who | 'matsumai';

/*
 * RETRATOS de quem conversa. Cada um é pintado bem grande, com fios de cabelo, dobras e estampas,
 * e depois reduzido para pontos com poucas cores, como o resto do jogo.
 */
export const PORTRAIT = { w: 144, h: 160 };
/** quantas vezes maior é a pintura antes de virar pontos */
const BIG = 4;
const ZOOM = 1.45 * BIG;
const COLORS = 84;

/** momento do rosto: olhos fechados, boca aberta */
interface Mood {
  shut: boolean;
  open: boolean;
}
/** curva: começo, dois pontos de controle e fim */
type Curve = readonly [number, number, number, number, number, number, number, number];

/* ---------- pincéis ---------- */
const fill = (x: Ctx, d: string, c: string | CanvasGradient, a = 1): void => {
  x.globalAlpha = a;
  x.fillStyle = c;
  x.fill(new Path2D(d));
  x.globalAlpha = 1;
};
const line = (x: Ctx, d: string, w: number, c: string, a = 1): void => {
  x.globalAlpha = a;
  x.strokeStyle = c;
  x.lineWidth = w;
  x.lineCap = x.lineJoin = 'round';
  x.stroke(new Path2D(d));
  x.globalAlpha = 1;
};
/** traço de bordas macias, para dobras e sombras */
const smear = (x: Ctx, d: string, w: number, c: string, a: number): void => {
  for (let k = 5; k > 0; k--) line(x, d, (w * k) / 5, c, a / 3.2);
};
/** mancha macia de luz ou sombra */
const soft = (x: Ctx, X: number, Y: number, rx: number, ry: number, c: string, a: number): void => {
  const q = x.createRadialGradient(0, 0, 0, 0, 0, 1);
  q.addColorStop(0, mix(c, c, 0, a));
  q.addColorStop(0.5, mix(c, c, 0, a * 0.55));
  q.addColorStop(1, mix(c, c, 0, 0));
  x.save();
  x.translate(X, Y);
  x.scale(rx, ry);
  x.fillStyle = q;
  x.fillRect(-1, -1, 2, 2);
  x.restore();
};
const inside = (x: Ctx, d: string, paint: () => void): void => {
  x.save();
  x.clip(new Path2D(d));
  paint();
  x.restore();
};
const fade = (x: Ctx, a: number, b: number, c: number, d: number, ...stops: [number, string][]) => {
  const q = x.createLinearGradient(a, b, c, d);
  for (const [k, color] of stops) q.addColorStop(k, color);
  return q;
};
const at = (c: Curve, t: number): [number, number] => {
  const u = 1 - t,
    a = u * u * u,
    b = 3 * u * u * t,
    d = 3 * u * t * t,
    e = t * t * t;
  return [a * c[0] + b * c[2] + d * c[4] + e * c[6], a * c[1] + b * c[3] + d * c[5] + e * c[7]];
};
/** pincelada que começa cheia e termina em ponta */
function stroke(x: Ctx, c: Curve, w: number, color: string | CanvasGradient, a = 1, both = false): void {
  const N = 14,
    left: [number, number][] = [],
    right: [number, number][] = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N,
      [px, py] = at(c, t),
      [qx, qy] = at(c, min(1, t + 0.02)),
      [ox, oy] = at(c, t - (t > 0.98 ? 0.02 : 0)),
      dx = t > 0.98 ? px - ox : qx - px,
      dy = t > 0.98 ? py - oy : qy - py,
      l = Math.hypot(dx, dy) || 1,
      r = (w / 2) * (both ? sin(Math.PI * cl(t, 0.04, 0.96)) : (1 - t) ** 0.55 * min(1, 0.45 + t * 5));
    left.push([px - (dy / l) * r, py + (dx / l) * r]);
    right.push([px + (dy / l) * r, py - (dx / l) * r]);
  }
  x.globalAlpha = a;
  x.fillStyle = color;
  x.beginPath();
  for (const [X, Y] of [...left, ...right.reverse()]) x.lineTo(X, Y);
  x.fill();
  x.globalAlpha = 1;
}
/**
 * Mecha de cabelo entre duas curvas, da raiz à ponta, com os fios pintados um a um.
 * shine diz em que altura da mecha bate a luz.
 */
function lock(x: Ctx, A: Curve, B: Curve, n: number, T: Tones, seed: number, shine = 0.35, power = 1): void {
  const root = at(A, 0),
    tip = at(A, 1),
    ink = T[0]!;
  x.beginPath();
  for (let i = 0; i <= 16; i++) x.lineTo(...at(A, i / 16));
  for (let i = 16; i >= 0; i--) x.lineTo(...at(B, i / 16));
  x.closePath();
  x.fillStyle = fade(x, ...root, ...tip, [0, T[0]!], [shine, T[1]!], [1, T[0]!]);
  x.fill();
  x.strokeStyle = ink;
  x.lineWidth = 0.7;
  x.stroke();
  for (let i = 0; i < n; i++) {
    const u = hash(seed, i),
      b = hash(seed + 3, i),
      c = A.map((v, k) => lerp(v, B[k]!, cl(u + (hash(i, k + seed) - 0.5) * 0.12))) as unknown as Curve,
      peak = cl(shine + (hash(i, seed + 7) - 0.5) * 0.16, 0.08, 0.86),
      /* a luz vem da esquerda: o lado de lá da mecha fica mais escuro */
      top = b * power > 0.62 ? T[3]! : b > 0.3 ? T[2]! : T[1]!;
    stroke(
      x,
      c,
      0.45 + hash(i, seed + 5) * 0.9,
      fade(
        x,
        c[0],
        c[1],
        c[6],
        c[7],
        [0, T[0]!],
        [peak * 0.45, T[1]!],
        [peak, top],
        [min(0.95, peak + 0.2), T[1]!],
        [1, T[b > 0.5 ? 1 : 0]!],
      ),
      0.85,
    );
  }
}

/* ---------- rosto ---------- */
interface Head {
  /** contorno do rosto */
  shape: string;
  /** pele: sombra funda, sombra, tom, luz, brilho */
  skin: Tones;
  /** olho: escuro, meio, claro */
  iris: Tones;
  brow: string;
  browW: number;
  /** quanto a sobrancelha sobe para fora */
  arch: number;
  /** altura e largura dos olhos */
  eyeH: number;
  eyeW: number;
  lip: string;
  lipDark: string;
  /** largura da boca e quanto ela sorri */
  mouth: number;
  smile: number;
  blush: number;
  /** cílios longos */
  lashes?: boolean;
  /** rugas, de 0 a 1 */
  age?: number;
  /** nariz: quão forte ele é */
  nose: number;
}
const YOUTH =
  'M41.5 48 C41 60 42.5 69 46.5 76 C51 83 59 89.5 65.5 89.5 C72 89.5 79.5 83 83 76 C86.5 69 87 60 86.5 48 C85 32 76 24 64 24 C52 24 43 32 41.5 48Z';
const WOMAN =
  'M42.5 48 C42 60 43 68 47 75.5 C51.5 83 60 89.5 65.7 89.5 C71.5 89.5 79 83 82.5 75.5 C86 68 86.2 60 85.8 48 C84.5 32 76 24 64 24 C52 24 44 32 42.5 48Z';
const MAN =
  'M41 48 C40.5 62 41.5 71 45 78 C48.5 85 57 92 65.5 92 C74 92 81 85 84 78 C87 71 87.5 62 87 48 C85.5 32 76 24 64 24 C52 24 42.5 32 41 48Z';

const LASH = '#1a0f14';
function eye(x: Ctx, X: number, Y: number, w: number, p: Head, m: Mood, out: -1 | 1): void {
  const h = p.eyeH,
    a = w / 2,
    old = p.age ?? 0,
    /* o canto de fora é um pouco mais alto */
    L = out < 0 ? -0.7 : 0.7,
    Q = -L;
  x.save();
  x.translate(X, Y);
  soft(x, 0, -h * 0.55, a * 1.35, h * 0.95, p.skin[1]!, 0.5);
  soft(x, out * a * 0.7, h * 0.7, a * 0.9, h * 0.5, p.skin[1]!, 0.35);
  if (m.shut) {
    const d = `M${-a} ${L * 0.6} C${-a * 0.4} ${h * 0.55} ${a * 0.4} ${h * 0.55} ${a} ${Q * 0.6}`;
    smear(x, d, 3, p.skin[1]!, 0.5);
    line(x, d, 1.25, LASH);
    if (p.lashes)
      for (const k of [0.62, 0.82, 1])
        stroke(
          x,
          [out * a * k, 0.6, out * a * k, 1.6, out * (a * k + 1), 2, out * (a * k + 1.8), 1.9],
          0.7,
          LASH,
        );
  } else {
    const white = `M${-a} ${L} C${-a * 0.6} ${-h * 0.62} ${a * 0.55} ${-h * 0.66} ${a} ${Q} C${a * 0.55} ${h * 0.56} ${-a * 0.5} ${h * 0.58} ${-a} ${L}Z`;
    fill(x, white, fade(x, 0, -h / 2, 0, h / 2, [0, '#a99a98'], [0.4, '#e9e0d6'], [1, '#f6efe4']));
    inside(x, white, () => {
      const r = h * 0.5,
        ix = 0.5;
      x.fillStyle = p.iris[0]!;
      x.beginPath();
      x.ellipse(ix, -0.2, r * 0.98, r * 1.06, 0, 0, TAU);
      x.fill();
      x.fillStyle = fade(x, 0, -r, 0, r, [0, p.iris[0]!], [0.45, p.iris[1]!], [1, p.iris[2]!]);
      x.beginPath();
      x.ellipse(ix, -0.1, r * 0.82, r * 0.92, 0, 0, TAU);
      x.fill();
      /* raios da íris */
      for (let i = 0; i < 14; i++) {
        const q = (i / 14) * TAU;
        line(
          x,
          `M${ix + Math.cos(q) * r * 0.42} ${sin(q) * r * 0.45}L${ix + Math.cos(q) * r * 0.78} ${sin(q) * r * 0.86}`,
          0.25,
          p.iris[i % 2 ? 2 : 0]!,
          0.6,
        );
      }
      x.fillStyle = '#0c070b';
      x.beginPath();
      x.ellipse(ix, -0.1, r * 0.4, r * 0.46, 0, 0, TAU);
      x.fill();
      /* sombra da pálpebra */
      fill(
        x,
        `M${-a} ${-h}H${a}V${-h * 0.2}C${a * 0.4} ${-h * 0.42} ${-a * 0.4} ${-h * 0.42} ${-a} ${-h * 0.14}Z`,
        '#2a1820',
        0.42,
      );
      x.fillStyle = '#fffaf0';
      x.beginPath();
      x.ellipse(ix - r * 0.38, -r * 0.42, r * 0.27, r * 0.3, 0, 0, TAU);
      x.fill();
      x.globalAlpha = 0.7;
      x.beginPath();
      x.ellipse(ix + r * 0.4, r * 0.45, r * 0.15, r * 0.15, 0, 0, TAU);
      x.fill();
      x.globalAlpha = 1;
    });
    /* pálpebras e cílios */
    stroke(
      x,
      [-a * 0.7, h * 0.36, -a * 0.2, h * 0.52, a * 0.3, h * 0.52, a * 0.8, h * 0.3],
      0.7,
      p.skin[0]!,
      0.75,
      true,
    );
    fill(
      x,
      `M${-a - (out < 0 ? 0.9 : 0.1)} ${L + 0.1} C${-a * 0.6} ${-h * 0.86} ${a * 0.55} ${-h * 0.9} ${a + (out > 0 ? 0.9 : 0.1)} ${Q + 0.1} C${a * 0.55} ${-h * 0.58} ${-a * 0.55} ${-h * 0.54} ${-a} ${L + 0.5}Z`,
      LASH,
    );
    if (p.lashes)
      for (const [k, l] of [
        [0.7, 1.5],
        [0.88, 1.9],
        [1.02, 2.2],
      ] as const)
        stroke(
          x,
          [
            out * a * k,
            -h * 0.34 * (1.3 - k),
            out * (a * k + l * 0.4),
            -h * 0.36,
            out * (a * k + l * 0.8),
            -h * 0.4,
            out * (a * k + l),
            -h * 0.5,
          ],
          0.75,
          LASH,
        );
  }
  /* dobra da pálpebra */
  stroke(
    x,
    [-a * 0.9, -h * 0.5, -a * 0.4, -h * 1.02, a * 0.4, -h * 1.04, a * 0.95, -h * 0.5],
    0.65,
    p.skin[0]!,
    0.7,
    true,
  );
  if (old) {
    /* bolsas embaixo e pés de galinha */
    stroke(
      x,
      [-a * 0.8, h * 0.75, -a * 0.2, h * 1.15, a * 0.4, h * 1.1, a * 0.9, h * 0.65],
      0.8,
      p.skin[0]!,
      0.6 * old,
      true,
    );
    for (const k of [-0.5, 0.35, 1.1])
      stroke(
        x,
        [
          out * (a + 1.4),
          k * 1.2,
          out * (a + 2.6),
          k * 1.6,
          out * (a + 3.6),
          k * 2.4,
          out * (a + 4.6),
          k * 3.4,
        ],
        0.6,
        p.skin[0]!,
        0.65 * old,
        true,
      );
  }
  x.restore();
}

function brow(x: Ctx, X: number, Y: number, w: number, p: Head, out: -1 | 1): void {
  const c: Curve = [
    X - (out * w) / 2,
    Y + 0.8,
    X - out * w * 0.1,
    Y - p.arch * 0.6,
    X + out * w * 0.25,
    Y - p.arch - 0.6,
    X + (out * w) / 2,
    Y + 0.2 - p.arch * 0.2,
  ];
  stroke(x, c, p.browW, p.brow, 0.9);
  /* fios */
  for (let i = 0; i < 16; i++) {
    const t = i / 17,
      [a, b] = at(c, t),
      s = p.browW * 0.5 * (1 - t * 0.6);
    stroke(
      x,
      [a, b + s, a + out * 0.8, b, a + out * 1.6, b - s * 0.6, a + out * 2.6, b - s * 0.7],
      0.45,
      p.brow,
      0.9,
    );
  }
}

function face(x: Ctx, p: Head, m: Mood): void {
  const [deep, shade, base, light, glow] = p.skin as [string, string, string, string, string],
    old = p.age ?? 0;
  /* orelha do lado da luz */
  fill(x, 'M43 57 C39 53 36.6 56 37.4 61 C38 66 40.5 70 43.6 69Z', base);
  line(x, 'M43 57 C39 53 36.6 56 37.4 61 C38 66 40.5 70 43.6 69', 0.7, deep);
  smear(x, 'M42 59 C39.5 57.5 38.8 60 40.4 63 C41 65 41 66 42.4 66.6', 1.4, deep, 0.7);

  fill(x, p.shape, fade(x, 42, 40, 88, 80, [0, light], [0.45, base], [1, shade]));
  inside(x, p.shape, () => {
    /* volume: testa, maçãs do rosto, queixo e o lado da sombra */
    soft(x, 57, 45, 20, 13, glow, 0.5);
    soft(x, 89, 62, 15, 36, deep, 0.62);
    soft(x, 82, 82, 16, 13, deep, 0.42);
    soft(x, 44, 82, 9, 12, shade, 0.6);
    soft(x, 51, 69, 9, 6, glow, 0.55);
    soft(x, 78, 69, 6, 4.5, light, 0.4);
    soft(x, 65, 85, 6.5, 4, light, 0.6);
    soft(x, 66, 92, 15, 4.5, deep, 0.5);
    /* rosado do rosto */
    soft(x, 51, 71, 9, 5, p.lip, p.blush);
    soft(x, 79, 71, 7.5, 5, p.lip, p.blush);
    soft(x, 67.5, 71, 4, 3.4, p.lip, p.blush * 0.6);
    /* sombra que o cabelo faz na testa */
    fill(x, 'M38 22H92V46C80 41 72 45 64 42 C56 45 48 42 38 50Z', deep, 0.32);
  });
  /* olhos fundos ao lado do nariz */
  soft(x, 61.5, 59, 4, 6, shade, 0.7);
  soft(x, 72, 59, 3.6, 6, deep, 0.4);

  eye(x, 54, 62, p.eyeW, p, m, -1);
  eye(x, 77.6, 62, p.eyeW * 0.88, p, m, 1);
  brow(x, 53.4, 53.4 - (p.eyeH - 6.4) * 0.6, p.eyeW + 2.6, p, -1);
  brow(x, 78, 53.4 - (p.eyeH - 6.4) * 0.6, p.eyeW * 0.88 + 2.2, p, 1);

  /* nariz: dorso, ponta e narinas */
  const n = p.nose;
  smear(x, 'M69.4 58 C69 63 70.6 67 71.4 70.6', 2.6 * n, deep, 0.42);
  stroke(x, [66.2, 58, 66, 62, 66.4, 66, 66.8, 70], 1.7, glow, 0.6, true);
  soft(x, 67.3, 71.4, 2.6 * n, 2.1, glow, 0.8);
  smear(x, 'M63.6 74.6 C65.4 75.8 69 76 71.2 74.4', 1.8, deep, 0.5);
  stroke(x, [63, 74.4, 63.6, 73.4, 64.8, 73.8, 65.6, 74.8], 1.05, deep, 0.95, true);
  stroke(x, [69, 74.8, 69.8, 73.7, 71, 73.4, 71.8, 74.2], 1.05, deep, 0.95, true);
  stroke(x, [72.4, 74, 73.4, 72.6, 73, 71, 71.9, 70.4], 0.7, deep, 0.7 * n, true);
  stroke(x, [62.5, 74, 61.7, 72.8, 62, 71.4, 62.8, 70.8], 0.6, deep, 0.5 * n, true);
  soft(x, 67.2, 77, 1.6, 1.6, shade, 0.6);

  /* boca */
  const c = 67,
    y = 80.6,
    a = p.mouth / 2,
    s = p.smile;
  if (m.open) {
    const o = `M${c - a * 0.86} ${y - s * 0.6} C${c - a * 0.3} ${y - 1.2} ${c + a * 0.3} ${y - 1.2} ${c + a * 0.86} ${y - s * 0.6} C${c + a * 0.55} ${y + 4.4} ${c - a * 0.55} ${y + 4.4} ${c - a * 0.86} ${y - s * 0.6}Z`;
    fill(x, o, '#3c1218');
    inside(x, o, () => {
      fill(x, `M${c - a} ${y - 2}H${c + a}V${y + 0.7}H${c - a}Z`, '#efe6d8');
      soft(x, c, y + 3.6, a * 0.7, 1.8, '#c0605a', 0.95);
    });
    line(x, o, 0.75, p.lipDark);
    stroke(
      x,
      [c - a * 0.7, y + 3.5, c - a * 0.2, y + 5, c + a * 0.3, y + 5, c + a * 0.7, y + 3.4],
      1.2,
      p.lip,
      0.8,
      true,
    );
  } else {
    /* lábio de cima, em sombra, e o de baixo, com brilho */
    fill(
      x,
      `M${c - a} ${y - s} C${c - a * 0.5} ${y - 1.5} ${c - a * 0.25} ${y - 2} ${c} ${y - 1.4} C${c + a * 0.25} ${y - 2} ${c + a * 0.5} ${y - 1.5} ${c + a} ${y - s} C${c + a * 0.4} ${y + 0.9} ${c - a * 0.4} ${y + 0.9} ${c - a} ${y - s}Z`,
      p.lip,
      0.8,
    );
    fill(
      x,
      `M${c - a * 0.8} ${y - s * 0.4} C${c - a * 0.4} ${y + 3.1} ${c + a * 0.4} ${y + 3.1} ${c + a * 0.8} ${y - s * 0.4} C${c + a * 0.3} ${y + 0.9} ${c - a * 0.3} ${y + 0.9} ${c - a * 0.8} ${y - s * 0.4}Z`,
      p.lip,
      0.62,
    );
    stroke(
      x,
      [c - a, y - s, c - a * 0.4, y + 0.9, c + a * 0.4, y + 0.9, c + a, y - s],
      1,
      p.lipDark,
      1,
      true,
    );
    line(
      x,
      `M${c - a} ${y - s}L${c - a - 0.5} ${y - s - 0.4}M${c + a} ${y - s}L${c + a + 0.4} ${y - s - 0.4}`,
      0.8,
      p.lipDark,
    );
    soft(x, c - 1, y + 1.5, a * 0.4, 0.8, glow, 0.8);
  }
  smear(
    x,
    `M${c - a * 0.5} ${y + (m.open ? 5.6 : 3.8)} C${c - 1} ${y + (m.open ? 6.4 : 4.6)} ${c + 1} ${y + (m.open ? 6.4 : 4.6)} ${c + a * 0.5} ${y + (m.open ? 5.6 : 3.8)}`,
    1.6,
    deep,
    0.4,
  );

  if (old) {
    /* o tempo no rosto: testa, bochechas e boca */
    for (const [v, w] of [
      [47.6, 15],
      [44, 12],
    ] as const) {
      stroke(x, [66 - w, v + 0.8, 60, v - 0.8, 71, v - 0.8, 66 + w, v + 0.6], 0.9, deep, 0.55 * old, true);
      stroke(x, [66 - w, v + 1.7, 60, v + 0.2, 71, v + 0.2, 66 + w, v + 1.6], 0.7, glow, 0.4 * old, true);
    }
    stroke(x, [61, 72.4, 57.4, 75, 56.4, 79, 57.2, 82.6], 1.1, deep, 0.75 * old, true);
    stroke(x, [73.6, 72.4, 77, 75, 77.6, 79, 76.6, 82.6], 1.1, deep, 0.75 * old, true);
    stroke(x, [65.4, 53, 65, 55, 65.2, 56, 65.8, 57.4], 0.8, deep, 0.6 * old, true);
    stroke(x, [68.8, 53, 69.2, 55, 69, 56, 68.6, 57.4], 0.8, deep, 0.6 * old, true);
  }
  line(x, p.shape, 0.7, deep, 0.9);
}

function neck(x: Ctx, [deep, shade, base, light]: Tones, w = 0): void {
  const d = `M${54 - w} 76 C${55 - w} 88 ${54 - w} 93 ${49 - w} 98 L64 124 L${83 + w} 98 C${78 + w} 93 ${77 + w} 88 ${77 + w} 76Z`;
  fill(x, d, fade(x, 50, 0, 82, 0, [0, light!], [0.4, base!], [1, shade!]));
  inside(x, d, () => {
    /* sombra do queixo, tendões e clavículas */
    fill(x, 'M44 74H90V90C82 97 72 100 65 99 C58 98 52 93 44 84Z', deep!, 0.62);
    smear(x, 'M59 94 C60 100 62 106 64.5 110', 2, shade!, 0.8);
    smear(x, 'M75 92 C73 100 69 106 66.5 110', 2.6, deep!, 0.6);
    smear(x, 'M50 101 C56 101 60 104 63 108', 1.8, deep!, 0.45);
    soft(x, 57, 101, 4, 4, light!, 0.7);
  });
  line(x, d, 0.7, deep!);
}

/* ---------- roupa ---------- */
interface Robe {
  /** roupa, do escuro ao claro */
  cloth: Tones;
  /** golas, de dentro para fora: [cor, sombra] */
  bands: [string, string][];
  /** estampa, pintada por cima do pano e por baixo das dobras */
  print?: (x: Ctx) => void;
  /** ombros mais largos */
  wide?: number;
}
function robe(x: Ctx, { cloth, bands, print, wide = 0 }: Robe): void {
  const [ink, dark, base, light] = cloth as [string, string, string, string],
    a = 8 - wide,
    b = 122 + wide,
    whole = `M${a} 128 C${a + 1} 112 ${a + 9} 104 ${a + 23} 100 C40 97 47 95 51 91 L65 116 L79 91 C84 95 92 97 ${b - 23} 100 C${b - 9} 104 ${b - 1} 112 ${b} 128Z`,
    over = `M79 90 C84 95 92 97 ${b - 23} 100 C${b - 9} 104 ${b - 1} 112 ${b} 128 H50 L56 117 C66 110 74 102 79 90Z`;
  const panel = (d: string) => {
    fill(x, d, fade(x, a, 96, b, 122, [0, light], [0.35, base], [1, dark]));
    inside(x, d, () => {
      print?.(x);
      /* a trama do tecido */
      for (let i = 0; i < 60; i++) line(x, `M${a} ${90 + i * 0.7}H${b}`, 0.16, i % 2 ? ink : light, 0.22);
      /* dobras que descem dos ombros */
      for (const [f, w, o] of [
        ['M34 99 C31 106 30 114 32 126', 4, 0.6],
        ['M45 97 C42 106 44 114 48 124', 3.2, 0.5],
        ['M21 104 C19 111 18 118 20 126', 3.4, 0.5],
        ['M92 99 C98 106 99 114 96 126', 4.6, 0.7],
        ['M107 104 C111 111 111 118 109 126', 3.6, 0.6],
        ['M82 100 C80 108 76 116 70 124', 3, 0.5],
      ] as const)
        smear(x, f, w, ink, o);
      for (const f of [
        'M30 101 C27 108 27 114 28 124',
        'M41 99 C38 107 40 115 43 124',
        'M88 100 C93 107 94 114 91 125',
      ])
        smear(x, f, 1.7, light, 0.5);
      soft(x, 27, 101, 17, 6, light, 0.6);
      soft(x, 116, 122, 26, 24, ink, 0.6);
      smear(x, 'M51 92 C54 101 58 110 64 118', 9, ink, 0.4);
    });
    line(x, d, 0.9, ink);
  };
  const band = (d: string, [c, s]: [string, string]) => {
    line(x, d, 6.4, '#1a1014');
    line(x, d, 5.2, s);
    line(x, d, 3.6, c);
    smear(x, d, 1.6, '#fff4dc', 0.2);
  };
  const n = bands.length;
  panel(whole);
  bands.forEach((c, i) => {
    const k = (i - n + 1) * 3.6;
    band(`M${50.6 - k} ${90 - k * 0.2} C${52 - k} 100 ${59 - k} 110 ${70 - k} 122`, c);
  });
  panel(over);
  bands.forEach((c, i) => {
    const k = (i - n + 1) * 3.6;
    band(`M${79.4 + k} ${89.4 - k * 0.2} C${77 + k} 101 ${67 + k} 111 ${50 + k} 124`, c);
  });
}

/* estampas */
const waves = (c: string, a: number) => (x: Ctx) => {
  for (let j = 0; j < 8; j++)
    for (let i = 0; i < 14; i++)
      for (const r of [4.6, 3, 1.5]) {
        const X = i * 9.4 + (j % 2) * 4.7,
          Y = 98 + j * 4.4;
        line(x, `M${X - r} ${Y}A${r} ${r} 0 0 1 ${X + r} ${Y}`, 0.6, c, a);
      }
};
const crosses = (c: string, a: number) => (x: Ctx) => {
  /* ponto de sashiko: linhas de costura que se cruzam */
  for (let i = 0; i < 24; i++)
    for (let j = 0; j < 8; j++) {
      const X = i * 5.6 + (j % 2) * 2.8,
        Y = 94 + j * 4.6;
      line(x, `M${X - 1.4} ${Y}h2.8M${X} ${Y - 1.4}v2.8`, 0.55, c, a);
    }
};
const stripes = (c: string, a: number) => (x: Ctx) => {
  for (let i = 0; i < 40; i++)
    line(x, `M${i * 3.4} 88 C${i * 3.4 - 2} 104 ${i * 3.4 - 1} 114 ${i * 3.4} 128`, i % 3 ? 0.4 : 1, c, a);
};
const petals = (c: string, d: string) => (x: Ctx) => {
  for (let i = 0; i < 22; i++) {
    const X = 6 + ((i * 37) % 118),
      Y = 98 + ((i * 17) % 28),
      r = 1.7 + hash(i, 2) * 1.2,
      q = hash(i, 5) * TAU;
    for (let k = 0; k < 5; k++) {
      const b = q + (k / 5) * TAU;
      x.fillStyle = c;
      x.globalAlpha = 0.85;
      x.beginPath();
      x.ellipse(X + Math.cos(b) * r, Y + sin(b) * r, r * 0.85, r * 0.55, b, 0, TAU);
      x.fill();
    }
    x.globalAlpha = 1;
    x.fillStyle = d;
    x.fillRect(X - 0.5, Y - 0.5, 1, 1);
  }
};

/* ---------- enfeites ---------- */
/** cordão ou fita com volume */
const cord = (x: Ctx, d: string, w: number, c: string, dark: string): void => {
  line(x, d, w + 1, '#1a1014');
  line(x, d, w, dark);
  line(x, d, w * 0.55, c);
};
const bead = (x: Ctx, X: number, Y: number, r: number, T: Tones): void => {
  x.fillStyle = '#1a1014';
  x.beginPath();
  x.arc(X, Y, r + 0.6, 0, TAU);
  x.fill();
  const q = x.createRadialGradient(X - r * 0.35, Y - r * 0.4, 0, X, Y, r);
  T.forEach((c, i) => q.addColorStop(1 - i / (T.length - 1), c));
  x.fillStyle = q;
  x.beginPath();
  x.arc(X, Y, r, 0, TAU);
  x.fill();
};
const GOLD: Tones = ['#5e3d16', '#a8752c', '#dba948', '#fbe3a0'];
const CORAL: Tones = ['#4e1414', '#96281f', '#cf4a34', '#f6a27c'];

const SKIN: Tones = ['#8a4a3c', '#c58466', '#e6b48e', '#f3cda8', '#fce3c4'];
const FAIR: Tones = ['#935448', '#cf9078', '#efc4a2', '#f9dabb', '#ffeed8'];

/* ---------- pessoas ---------- */
/** pinta aos poucos: cada yield é uma pausa, para o jogo não travar enquanto isso */
type Paint = (x: Ctx, m: Mood) => Generator<void>;
interface Sitter {
  /** fundo: cor de longe e a luz atrás da cabeça */
  back: [string, string];
  paint: Paint;
}

function* odashi(x: Ctx, m: Mood): Generator<void> {
  const T: Tones = ['#0e0f18', '#1f2433', '#3a4560', '#7488a8'];
  /* rabo de cavalo alto, preso com fita vermelha */
  lock(x, [80, 20, 98, 2, 116, 18, 108, 62], [76, 26, 84, 24, 96, 36, 99, 68], 46, T, 11, 0.34);
  yield;
  lock(x, [82, 18, 106, 4, 122, 30, 114, 54], [80, 22, 100, 18, 106, 34, 104, 58], 26, T, 12, 0.4);
  yield;
  lock(x, [40, 40, 34, 56, 38, 74, 43, 86], [52, 34, 50, 56, 50, 72, 49, 82], 20, T, 13, 0.3);
  yield;
  lock(x, [80, 40, 90, 56, 90, 72, 86, 86], [92, 40, 96, 58, 94, 74, 88, 90], 20, T, 14, 0.3);
  yield;
  neck(x, SKIN);
  yield;
  robe(x, {
    cloth: ['#101a2e', '#1f3354', '#33537c', '#5c82ac'],
    bands: [
      ['#efe6d0', '#a39681'],
      ['#26395c', '#131d33'],
    ],
    print: crosses('#a8c0d8', 0.5),
  });
  yield;
  face(
    x,
    {
      shape: YOUTH,
      skin: SKIN,
      iris: ['#1b1218', '#4e3428', '#96694a'],
      brow: '#1a1a26',
      browW: 2.4,
      arch: 1.5,
      eyeH: 7.4,
      eyeW: 12.6,
      lip: '#c4705c',
      lipDark: '#6b2f2a',
      mouth: 10,
      smile: 0.5,
      blush: 0.22,
      nose: 1,
    },
    m,
  );
  yield;
  /* alto da cabeça, puxado para trás até a fita */
  lock(x, [40, 52, 34, 24, 54, 10, 82, 19], [45, 46, 48, 30, 62, 22, 80, 25], 54, T, 15, 0.42);
  yield;
  lock(x, [45, 47, 48, 28, 66, 18, 83, 22], [87, 50, 88, 36, 84, 26, 80, 22], 54, T, 16, 0.4, 0.86);
  yield;
  /* franja em mechas soltas */
  lock(x, [58, 22, 46, 28, 42, 42, 41, 62], [66, 24, 54, 32, 49, 42, 44, 56], 18, T, 17, 0.42);
  yield;
  lock(x, [60, 22, 52, 32, 50, 42, 48, 53], [70, 24, 62, 34, 58, 42, 50, 52], 18, T, 18, 0.45);
  yield;
  lock(x, [64, 22, 60, 34, 60, 44, 59, 55], [76, 24, 71, 36, 68, 44, 60, 53], 20, T, 19, 0.45);
  yield;
  lock(x, [70, 23, 70, 34, 72, 44, 71, 53], [81, 26, 82, 36, 80, 44, 72, 52], 18, T, 20, 0.45);
  yield;
  lock(x, [76, 24, 81, 34, 83, 44, 83, 55], [85, 28, 90, 38, 89, 46, 84, 54], 16, T, 21, 0.42);
  yield;
  lock(x, [82, 27, 89, 38, 90, 52, 87, 66], [87, 31, 94, 42, 93, 54, 88, 65], 14, T, 22, 0.36);
  yield;
  for (const c of [
    [62, 21, 50, 14, 44, 18, 38, 26],
    [70, 19, 66, 12, 60, 11, 54, 14],
    [52, 26, 40, 32, 36, 42, 36, 50],
  ] as Curve[])
    stroke(x, c, 0.9, T[2]!, 0.9);
  cord(x, 'M79 17 C83 19 84 23 82 27', 4.4, '#d2493a', '#7c1e20');
  cord(x, 'M83 24 C90 28 92 33 90 39', 2, '#d2493a', '#7c1e20');
  cord(x, 'M82 25 C85 31 85 36 82 41', 1.8, '#b8382e', '#6a181c');
}

function* atsu(x: Ctx, m: Mood): Generator<void> {
  const T: Tones = ['#26120d', '#532a1a', '#8c5030', '#d4935a'];
  lock(x, [44, 26, 26, 46, 30, 84, 26, 122], [62, 22, 50, 50, 50, 90, 50, 124], 60, T, 31, 0.3);
  yield;
  lock(x, [70, 24, 92, 40, 92, 84, 88, 120], [86, 26, 104, 46, 102, 88, 106, 122], 56, T, 32, 0.3);
  yield;
  neck(x, FAIR);
  yield;
  robe(x, {
    cloth: ['#320c18', '#661c2a', '#972f38', '#c9604f'],
    bands: [
      ['#f3e9d4', '#ab9c86'],
      ['#c48a34', '#7a5019'],
      ['#6c1c2a', '#380e18'],
    ],
    print: petals('#e0987e', '#f6d68c'),
  });
  yield;
  face(
    x,
    {
      shape: WOMAN,
      skin: FAIR,
      iris: ['#2a1410', '#7a4622', '#cf8c46'],
      brow: '#4a2618',
      browW: 1.9,
      arch: 1.7,
      eyeH: 7.9,
      eyeW: 12.8,
      lip: '#cf6a62',
      lipDark: '#75302f',
      mouth: 9,
      smile: 0.7,
      blush: 0.34,
      lashes: true,
      nose: 0.8,
    },
    m,
  );
  yield;
  lock(x, [66, 19, 44, 15, 34, 32, 38, 60], [66, 23, 52, 24, 45, 38, 42, 54], 56, T, 33, 0.42);
  yield;
  lock(x, [66, 19, 88, 14, 96, 32, 91, 60], [66, 23, 80, 24, 85, 38, 87, 54], 56, T, 34, 0.42, 0.86);
  yield;
  /* franja dividida no meio */
  lock(x, [65, 21, 54, 26, 47, 38, 43, 56], [66, 23, 62, 34, 56, 44, 48, 51], 32, T, 35, 0.45);
  yield;
  lock(x, [64, 22, 60, 32, 58, 42, 56, 52], [67, 23, 66, 34, 64, 44, 58, 51], 14, T, 36, 0.48);
  yield;
  lock(x, [66, 22, 72, 32, 77, 42, 79, 52], [68, 21, 80, 26, 88, 38, 88, 56], 32, T, 37, 0.45);
  yield;
  /* mechas que emolduram o rosto */
  lock(x, [43, 36, 36, 54, 40, 76, 35, 104], [47, 40, 43, 58, 48, 78, 42, 106], 24, T, 38, 0.36);
  yield;
  lock(x, [86, 38, 90, 56, 87, 74, 89, 92], [91, 36, 97, 56, 98, 74, 97, 92], 24, T, 39, 0.36);
  yield;
  lock(x, [89, 95, 86, 104, 88, 114, 92, 122], [97, 95, 103, 104, 102, 114, 97, 124], 22, T, 40, 0.3);
  yield;
  /* fita clara que prende a mecha */
  cord(x, 'M88 91.4 C91 94 95 94 98.4 91.4', 3.6, '#f0dfb4', '#a48c5c');
  cord(x, 'M94 94 C99 98 101 103 99.6 108', 1.8, '#f0dfb4', '#a48c5c');
  cord(x, 'M92.4 94.6 C92 99 89 103 86 105', 1.7, '#e0cc9c', '#94794c');
  /* trança fina por cima da testa, como uma tiara */
  const band: Curve = [39.4, 47, 44, 24, 84, 22, 91.4, 47];
  line(x, 'M39.4 47 C44 24 84 22 91.4 47', 6.2, T[0]!);
  line(x, 'M39.4 47 C44 24 84 22 91.4 47', 4.8, T[1]!);
  for (let i = 0; i < 26; i++) {
    const [a, b] = at(band, (i + 0.5) / 26),
      [c, d] = at(band, (i + 0.6) / 26),
      l = Math.hypot(c - a, d - b),
      ux = (c - a) / l,
      uy = (d - b) / l,
      s = i % 2 ? 1 : -1,
      /* cada gomo atravessa a trança na diagonal, ora para um lado, ora para o outro */
      p = (k: number, n: number): [number, number] => [a + ux * k - uy * n * s, b + uy * k + ux * n * s];
    stroke(x, [...p(-1.8, -2.3), ...p(-0.4, -1.4), ...p(0.6, 0.2), ...p(1.8, 1)], 2.5, T[0]!, 0.9, true);
    stroke(
      x,
      [...p(-1.5, -2.1), ...p(-0.4, -1.3), ...p(0.5, 0), ...p(1.5, 0.7)],
      1.6,
      T[i > 4 && i < 14 ? 3 : 2]!,
      1,
      true,
    );
  }
}

/** cabelo de senhora, preso no alto */
function chignon(x: Ctx, T: Tones, seed: number, full: number): void {
  lock(x, [54, 18, 48, -2 - full, 80, -4 - full, 78, 17], [58, 20, 58, 10, 72, 8, 75, 19], 40, T, seed, 0.45);
  lock(x, [53, 17, 56, 8, 74, 6, 80, 16], [56, 24, 62, 20, 72, 20, 78, 23], 22, T, seed + 1, 0.4);
}
function swept(x: Ctx, T: Tones, seed: number, full: number): void {
  /* laterais cheias, puxadas da testa para o coque */
  lock(x, [43, 62, 30 - full, 42, 38, 18, 62, 16], [46, 54, 45, 40, 52, 30, 64, 20], 58, T, seed, 0.5);
  lock(
    x,
    [87, 62, 100 + full, 42, 92, 18, 70, 16],
    [84, 53, 86, 40, 80, 30, 68, 20],
    54,
    T,
    seed + 1,
    0.5,
    0.86,
  );
  lock(x, [46, 50, 46, 36, 54, 24, 64, 17], [66, 32, 66, 28, 66, 22, 67, 18], 34, T, seed + 2, 0.5);
  lock(x, [84, 50, 86, 36, 78, 24, 69, 17], [66, 32, 66, 28, 67, 22, 67, 18], 34, T, seed + 3, 0.5, 0.86);
  /* fios soltos junto das orelhas */
  stroke(x, [44, 56, 41, 66, 43, 74, 40.6, 84], 1.5, T[1]!);
  stroke(x, [45, 56, 43.4, 64, 45, 70, 43.4, 78], 0.8, T[2]!);
  stroke(x, [86.6, 56, 89, 66, 87, 74, 89.6, 82], 1.5, T[1]!);
}

function* mother(x: Ctx, m: Mood): Generator<void> {
  const T: Tones = ['#170e0e', '#38261f', '#66493a', '#aa8468'];
  neck(x, FAIR);
  yield;
  robe(x, {
    cloth: ['#16241f', '#2d463b', '#4d6b58', '#84a184'],
    bands: [
      ['#f3ead6', '#a89c88'],
      ['#7c465a', '#43212f'],
      ['#33493e', '#192822'],
    ],
    print: waves('#a9c0a0', 0.55),
  });
  yield;
  chignon(x, T, 51, 0);
  yield;
  face(
    x,
    {
      shape: WOMAN,
      skin: FAIR,
      iris: ['#1e1210', '#573a28', '#9c7048'],
      brow: '#33211c',
      browW: 1.7,
      arch: 1.9,
      eyeH: 6.5,
      eyeW: 12.4,
      lip: '#c25a56',
      lipDark: '#6e2a2c',
      mouth: 10.4,
      smile: 1.1,
      blush: 0.24,
      lashes: true,
      age: 0.16,
      nose: 0.85,
    },
    m,
  );
  yield;
  swept(x, T, 53, 0);
  yield;
  /* pente dourado e grampo com contas */
  fill(x, 'M56 16.6 C62 11.6 72 11.6 77.6 16.4 L76 21 C71 17.4 62.6 17.4 57.6 21Z', '#1a1014');
  fill(
    x,
    'M57.2 16.8 C62.4 12.8 71.4 12.8 76.4 16.6 L75.2 19.6 C70.6 16.4 63 16.4 58.4 19.6Z',
    fade(x, 57, 0, 77, 0, [0, '#fbe3a0'], [0.5, '#c8913a'], [1, '#7c5420']),
  );
  for (let i = 0; i < 9; i++)
    line(x, `M${59.6 + i * 1.8} ${18.2 - sin((i / 8) * 3.1) * 2}v1.6`, 0.4, '#5e3d16');
  cord(x, 'M80 14 L98 4', 1.7, '#f0cc74', '#8a5e24');
  bead(x, 97.6, 4.6, 3.2, CORAL);
  cord(x, 'M92 8.4 C93.4 14 92.6 19 93.6 24', 0.7, '#f0cc74', '#8a5e24');
  bead(x, 93.6, 25, 1.7, GOLD);
}

function* hostess(x: Ctx, m: Mood): Generator<void> {
  const T: Tones = ['#0f0c12', '#292129', '#4e3f48', '#957c80'];
  neck(x, FAIR);
  yield;
  robe(x, {
    cloth: ['#371509', '#74351f', '#aa5c34', '#dd9660'],
    bands: [
      ['#f4ead4', '#aa9b84'],
      ['#4d6a98', '#22324f'],
    ],
    print: (q) => {
      /* folhas de chá */
      for (let i = 0; i < 26; i++) {
        const X = 6 + ((i * 41) % 118),
          Y = 97 + ((i * 13) % 30),
          s = i % 2 ? 1 : -1;
        stroke(q, [X, Y, X + s, Y - 2, X + s * 3, Y - 3, X + s * 5, Y - 2.6], 2.4, '#f0c890', 0.8, true);
        stroke(q, [X, Y, X - s, Y - 1.6, X - s * 2, Y - 3, X - s * 2.2, Y - 5], 2.1, '#e0a868', 0.8, true);
      }
    },
  });
  yield;
  chignon(x, T, 61, 2);
  yield;
  face(
    x,
    {
      shape: WOMAN,
      skin: ['#8e4c40', '#cd8b70', '#eebe9a', '#f8d6b4', '#ffecd4'],
      iris: ['#1a1016', '#40303a', '#83646a'],
      brow: '#241a20',
      browW: 1.6,
      arch: 2.6,
      eyeH: 6.2,
      eyeW: 12.8,
      lip: '#c8372f',
      lipDark: '#701a1c',
      mouth: 10.6,
      smile: 1.5,
      blush: 0.36,
      lashes: true,
      nose: 0.8,
    },
    m,
  );
  yield;
  /* pintinha perto da boca */
  x.fillStyle = '#4a2020';
  x.beginPath();
  x.arc(76.4, 78.6, 0.75, 0, TAU);
  x.fill();
  swept(x, T, 63, 4);
  yield;
  /* franja de lado */
  lock(x, [60, 20, 48, 24, 43, 36, 43, 54], [68, 22, 62, 36, 54, 46, 44, 53], 40, T, 67, 0.48);
  yield;
  /* flores de sakura e contas pendentes */
  cord(x, 'M52 12 L36 20', 1.5, '#f0cc74', '#8a5e24');
  for (const [X, Y, r] of [
    [43, 22, 4.2],
    [50, 15.4, 3.6],
    [38, 29, 3],
  ] as const) {
    for (let k = 0; k < 5; k++) {
      const q = (k / 5) * TAU - 1.2,
        a = X + Math.cos(q) * r * 0.72,
        b = Y + sin(q) * r * 0.72;
      for (const [s, c] of [
        [1.18, '#4a1828'],
        [0.92, '#d98296'],
        [0.55, '#fbdcd8'],
      ] as const) {
        x.fillStyle = c;
        x.beginPath();
        x.ellipse(a, b, r * 0.62 * s, r * 0.5 * s, q, 0, TAU);
        x.fill();
      }
    }
    bead(x, X, Y, r * 0.24, GOLD);
  }
  for (const [X, n] of [
    [35.6, 5],
    [38.4, 6],
  ] as const)
    for (let i = 0; i < n; i++) bead(x, X, 34 + i * 3, 0.95, i % 2 ? GOLD : CORAL);
}

function* elder(x: Ctx, m: Mood): Generator<void> {
  const T: Tones = ['#4a4648', '#85807e', '#b9b4ab', '#f2ede0'],
    skin: Tones = ['#74402f', '#ab7355', '#d3a27e', '#e6bf9b', '#f5d9ba'];
  lock(x, [58, 20, 46, 2, 64, 0, 68, 21], [74, 20, 86, 2, 68, 0, 64, 21], 40, T, 71, 0.4);
  yield;
  lock(x, [58, 19, 52, 6, 74, 2, 76, 17], [62, 20, 60, 11, 72, 9, 72, 20], 24, T, 70, 0.4);
  yield;
  lock(x, [44, 34, 32, 50, 36, 70, 40, 84], [52, 34, 46, 54, 46, 72, 47, 82], 26, T, 72, 0.35);
  yield;
  lock(x, [82, 34, 88, 54, 88, 72, 86, 82], [88, 34, 98, 50, 94, 70, 92, 84], 26, T, 73, 0.35);
  yield;
  neck(x, skin);
  yield;
  robe(x, {
    cloth: ['#1e1b18', '#403a30', '#655c4b', '#978b72'],
    bands: [
      ['#ddd2b8', '#94866e'],
      ['#7a4a30', '#40241a'],
      ['#2c2822', '#151210'],
    ],
    print: stripes('#b5a888', 0.42),
  });
  yield;
  face(
    x,
    {
      shape: MAN,
      skin,
      iris: ['#1c1414', '#4c4440', '#8d857a'],
      brow: '#e9e3d4',
      browW: 3.4,
      arch: 2.2,
      eyeH: 5.2,
      eyeW: 12,
      lip: '#ad6450',
      lipDark: '#5a2a22',
      mouth: 10,
      smile: 0.6,
      blush: 0.14,
      age: 1,
      nose: 1.3,
    },
    m,
  );
  yield;
  /* sobrancelhas que caem para os lados */
  for (let i = 0; i < 9; i++) {
    const s = i * 0.6;
    stroke(
      x,
      [50 - s, 52.6, 46 - s * 0.6, 51, 43.6 - s * 0.4, 54, 42.6 - s * 0.3, 59 + (i % 3)],
      0.8,
      T[i % 3 ? 3 : 1]!,
    );
    stroke(
      x,
      [81 + s, 52.6, 85 + s * 0.5, 51, 87 + s * 0.3, 54, 87.6 + s * 0.2, 58 + (i % 3)],
      0.8,
      T[i % 3 ? 2 : 1]!,
    );
  }
  /* cabelo ralo, puxado para o coque */
  lock(x, [42, 56, 34, 34, 46, 18, 64, 17], [46, 46, 48, 34, 56, 27, 66, 21], 60, T, 74, 0.5);
  yield;
  lock(x, [88, 56, 96, 34, 86, 18, 68, 17], [84, 46, 84, 34, 77, 27, 67, 21], 56, T, 75, 0.5, 0.84);
  yield;
  lock(x, [47, 45, 50, 34, 58, 24, 65, 18], [67, 34, 67, 28, 67, 22, 67, 18], 30, T, 76, 0.5);
  yield;
  lock(x, [83, 45, 82, 34, 76, 24, 69, 18], [67, 34, 67, 28, 67, 22, 67, 18], 30, T, 77, 0.5);
  yield;
  cord(x, 'M57.6 17.6 C62 20.4 71 20.4 75 17.4', 2.4, '#8a4a34', '#4a2218');
  cord(x, 'M50 11 L82 14', 1.3, '#c49a5c', '#6e4a24');
  /* barba comprida e bigode, abertos em volta da boca */
  const drop = m.open ? 2 : 0;
  const beard: Tones = ['#77726f', '#a39d96', '#cbc5ba', '#f6f1e6'];
  lock(
    x,
    [43.6, 67, 44, 86, 53, 98, 61, 118],
    [57, 84.6 + drop, 60, 92, 63, 104, 66, 122],
    80,
    beard,
    78,
    0.22,
  );
  yield;
  lock(
    x,
    [76.6, 84.6 + drop, 74, 92, 71, 104, 68, 122],
    [86.6, 67, 86, 86, 79, 98, 72, 118],
    70,
    beard,
    79,
    0.22,
    0.86,
  );
  yield;
  lock(
    x,
    [58, 85 + drop, 60, 98, 62, 110, 66, 125],
    [76, 85 + drop, 75, 98, 72, 110, 68, 125],
    70,
    beard,
    80,
    0.25,
  );
  yield;
  lock(x, [66.6, 76.6, 58, 76, 53, 82, 50, 95], [66.6, 79.6, 61, 80, 58, 86, 53, 95], 30, beard, 81, 0.35);
  yield;
  lock(
    x,
    [67.4, 76.6, 76, 76, 81, 82, 83, 94],
    [67.4, 79.6, 73, 80, 76, 86, 80, 94],
    30,
    beard,
    82,
    0.35,
    0.9,
  );
  yield;
}

function* farmer(x: Ctx, m: Mood): Generator<void> {
  const T: Tones = ['#120f12', '#28242a', '#453f45', '#6f686a'],
    skin: Tones = ['#5a2e1c', '#8c5636', '#b87c54', '#d39a6e', '#ebbd90'];
  /* o avesso do chapéu */
  fill(x, 'M6 45 C28 34 104 34 124 45 C104 56 28 56 6 45Z', '#1c120e');
  for (let i = 0; i < 40; i++) line(x, `M66 33L${6 + i * 3} 48`, 0.5, i % 2 ? '#6b4a26' : '#38220f', 0.8);
  lock(x, [42, 40, 37, 54, 39, 66, 42, 74], [50, 38, 48, 54, 47, 64, 46, 72], 20, T, 91, 0.4);
  yield;
  lock(x, [82, 38, 86, 54, 86, 64, 86, 72], [88, 40, 92, 54, 91, 66, 88, 74], 20, T, 92, 0.4);
  yield;
  neck(x, skin, 2);
  yield;
  robe(x, {
    wide: 4,
    cloth: ['#261d14', '#4c3e2a', '#776445', '#a9946b'],
    bands: [['#33302f', '#171415']],
    print: (q) => {
      /* kasuri: risquinhos claros no pano tingido */
      for (let i = 0; i < 90; i++) {
        const X = hash(i, 1) * 132,
          Y = 94 + hash(i, 2) * 34;
        line(q, i % 2 ? `M${X} ${Y}h2.4` : `M${X} ${Y}v2`, 0.7, '#d8c69a', 0.55);
      }
      /* remendo costurado */
      fill(q, 'M22 106 L37 104 L39 117 L24 119Z', '#4d5f6c');
      line(q, 'M22 106 L37 104 L39 117 L24 119Z', 0.6, '#1d2830');
      for (let i = 0; i < 6; i++)
        line(
          q,
          `M${23.4 + i * 2.7} ${107.6 - i * 0.35}v1.6M${25.4 + i * 2.5} ${116 - i * 0.3}v1.6`,
          0.5,
          '#d8d0b8',
        );
    },
  });
  yield;
  face(
    x,
    {
      shape: MAN,
      skin,
      iris: ['#170e0c', '#4a2e1c', '#8d5f34'],
      brow: '#1c1719',
      browW: 3,
      arch: 1.4,
      eyeH: 5.8,
      eyeW: 12,
      lip: '#a45a42',
      lipDark: '#4c2018',
      mouth: 12.4,
      smile: 1.5,
      blush: 0.2,
      age: 0.5,
      nose: 1.35,
    },
    m,
  );
  yield;
  /* barba por fazer */
  inside(x, MAN, () => {
    for (let i = 0; i < 420; i++) {
      const X = 44 + hash(i, 6) * 42,
        Y = 74 + hash(i, 7) * 18,
        d = Math.hypot((X - 66.5) / 7.6, (Y - 81.5) / 3.6);
      if (d < 1 || (Y < 79 && Math.abs(X - 66.5) < 15 && (Y < 76.4 || Math.abs(X - 66.5) > 7))) continue;
      x.fillStyle = '#2a1a16';
      x.globalAlpha = 0.5;
      x.fillRect(X, Y, 0.55, 0.8);
    }
    x.globalAlpha = 1;
    /* sombra da aba sobre os olhos */
    x.fillStyle = fade(
      x,
      0,
      40,
      0,
      66,
      [0, 'rgba(38,16,18,.85)'],
      [0.45, 'rgba(38,16,18,.5)'],
      [1, 'rgba(38,16,18,0)'],
    );
    x.fillRect(36, 30, 60, 38);
  });
  yield;
  /* toalhinha no pescoço */
  lock(
    x,
    [46, 86, 48, 96, 58, 104, 68, 104],
    [40, 94, 46, 106, 58, 113, 70, 111],
    26,
    ['#6f6a62', '#b0a896', '#ddd4be', '#f8f2e0'],
    93,
    0.5,
  );
  yield;
  lock(
    x,
    [84, 86, 82, 96, 74, 102, 64, 104],
    [91, 94, 86, 106, 76, 111, 64, 111],
    26,
    ['#6f6a62', '#a59d8c', '#cfc6b0', '#efe8d4'],
    94,
    0.5,
  );
  yield;
  lock(
    x,
    [62, 104, 60, 110, 56, 118, 55, 126],
    [70, 104, 70, 112, 68, 120, 66, 127],
    18,
    ['#6f6a62', '#a59d8c', '#d6cdb8', '#f4eddb'],
    95,
    0.4,
  );
  yield;
  for (const d of ['M43 90 C48 101 57 108 66 107.6', 'M88 90 C84 101 76 106.6 68 107.4'])
    line(x, d, 0.9, '#3d5a80', 0.9);
  /* chapéu de palha: aba, trama e luz */
  const brim = 'M4 44 C16 34 48 10 66 1 C84 10 114 34 126 44 C108 50 90 46.4 66 46 C42 46.4 22 50 4 44Z';
  fill(
    x,
    brim,
    fade(x, 14, 20, 118, 44, [0, '#f0d694'], [0.4, '#cda658'], [0.75, '#93702f'], [1, '#5c4219']),
  );
  inside(x, brim, () => {
    for (let i = 0; i < 84; i++) {
      const X = -6 + i * 1.72;
      line(
        x,
        `M66 0Q${lerp(66, X, 0.55)} 24 ${X} 52`,
        0.5,
        i % 3 ? '#7c5a22' : '#fbe8b0',
        i % 3 ? 0.65 : 0.5,
      );
    }
    for (let j = 1; j < 9; j++) {
      const k = j / 9;
      line(
        x,
        `M${66 - 66 * k} ${46 * k + 1}Q66 ${50 * k + 3} ${66 + 66 * k} ${46 * k + 1}`,
        0.75,
        '#5a3f18',
        0.75,
      );
      line(
        x,
        `M${66 - 66 * k} ${46 * k + 2}Q66 ${50 * k + 4} ${66 + 66 * k} ${46 * k + 2}`,
        0.45,
        '#fdedbc',
        0.5,
      );
    }
    soft(x, 44, 22, 22, 12, '#fff3c4', 0.4);
    soft(x, 112, 40, 34, 22, '#2c1a0c', 0.6);
  });
  yield;
  line(x, brim, 1, '#2a1a0c');
  line(x, 'M5 45 C22 50.6 42 47.4 66 47 C90 47.4 108 50.6 125 45', 1.5, '#7c5a26');
  /* cordão do chapéu */
  cord(x, 'M43.6 48 C42 64 46 80 58 93', 1.2, '#cf5a44', '#741f1e');
  cord(x, 'M86.6 48 C88.4 64 85 80 74 93', 1.2, '#b84636', '#5e181a');
  cord(x, 'M58 93 C62 96 70 96 74 93', 1.2, '#cf5a44', '#741f1e');
}

function* crone(x: Ctx, m: Mood): Generator<void> {
  const T: Tones = ['#4e484c', '#8b8583', '#beb8ae', '#f5f0e4'],
    skin: Tones = ['#7c4636', '#b57c5e', '#d9a983', '#ebc6a2', '#f8dfc2'];
  neck(x, skin);
  yield;
  robe(x, {
    cloth: ['#24161f', '#4b303f', '#734e5e', '#a87f88'],
    bands: [
      ['#e6dcc4', '#9a8c76'],
      ['#a08040', '#594320'],
      ['#3a2a36', '#1d141b'],
    ],
    print: petals('#c79aa0', '#e8d08c'),
  });
  yield;
  chignon(x, T, 121, -4);
  yield;
  face(
    x,
    {
      shape: WOMAN,
      skin,
      iris: ['#1c1416', '#54433a', '#9a8470'],
      brow: '#a7a09a',
      browW: 1.7,
      arch: 2.6,
      eyeH: 5,
      eyeW: 11.8,
      lip: '#b3685a',
      lipDark: '#5e2c28',
      mouth: 10.2,
      smile: 1.5,
      blush: 0.24,
      age: 1.1,
      nose: 1.05,
    },
    m,
  );
  yield;
  /* covinhas de quem sorriu muito */
  for (const [a, s] of [
    [51, -1],
    [82, 1],
  ] as const) {
    stroke(x, [a, 72, a + s * 2, 75, a + s * 2, 79, a, 82], 0.8, skin[0]!, 0.5, true);
    stroke(x, [a - s * 2, 68, a, 69.6, a + s * 2, 69.6, a + s * 4, 68], 0.7, skin[0]!, 0.42, true);
  }
  for (const k of [61, 64.6, 69.6, 73])
    stroke(x, [k, 76.6, k + 0.2, 77.6, k, 78, k + 0.2, 78.8], 0.5, skin[0]!, 0.4, true);
  swept(x, T, 123, -2);
  yield;
  /* pente de madeira e um grampo simples */
  fill(x, 'M56 16.6 C62 11.6 72 11.6 77.6 16.4 L76 21 C71 17.4 62.6 17.4 57.6 21Z', '#1a1014');
  fill(
    x,
    'M57.2 16.8 C62.4 12.8 71.4 12.8 76.4 16.6 L75.2 19.6 C70.6 16.4 63 16.4 58.4 19.6Z',
    fade(x, 57, 0, 77, 0, [0, '#c08a56'], [0.5, '#8a5834'], [1, '#54321e']),
  );
  for (let i = 0; i < 9; i++)
    line(x, `M${59.6 + i * 1.8} ${18.2 - sin((i / 8) * 3.1) * 2}v1.6`, 0.4, '#3a2014');
  cord(x, 'M79 13 L94 6', 1.6, '#b98a58', '#5e3c22');
  bead(x, 94, 6, 2.4, ['#1f3a34', '#3f7a68', '#7dbba0', '#d4f0dc']);
}

const PEARL: Tones = ['#8f6f86', '#d3a9ac', '#f4d6cc', '#fdeade', '#fffaf4'];
function* matsumai(x: Ctx, m: Mood): Generator<void> {
  const T: Tones = ['#14366e', '#2c6fb6', '#5bb2ea', '#d2f3ff'];
  /* aro de luz atrás da cabeça */
  for (const [r, w, a] of [
    [52, 7, 0.22],
    [52, 3.4, 0.5],
    [52, 1.4, 1],
    [44, 0.7, 0.7],
  ] as const) {
    x.globalAlpha = a;
    x.strokeStyle = a === 1 ? '#f2fbff' : '#a6e2ff';
    x.lineWidth = w;
    x.beginPath();
    x.arc(65, 52, r, 0, TAU);
    x.stroke();
  }
  x.globalAlpha = 1;
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * TAU;
    line(
      x,
      `M${65 + Math.cos(a) * 55} ${52 + sin(a) * 55}L${65 + Math.cos(a) * (i % 2 ? 59 : 64)} ${52 + sin(a) * (i % 2 ? 59 : 64)}`,
      1,
      '#d9f4ff',
      0.8,
    );
  }
  yield;
  /* cabelo comprido, solto dos dois lados */
  lock(x, [48, 24, 18, 40, 24, 84, 6, 124], [64, 20, 50, 48, 50, 92, 40, 126], 70, T, 101, 0.32);
  yield;
  lock(x, [68, 20, 98, 36, 100, 84, 92, 126], [84, 24, 116, 42, 108, 84, 126, 124], 66, T, 102, 0.32, 0.9);
  yield;
  lock(x, [44, 40, 24, 60, 10, 78, 10, 104], [50, 38, 36, 66, 28, 86, 14, 110], 26, T, 103, 0.4);
  yield;
  lock(x, [84, 38, 100, 66, 104, 84, 120, 106], [90, 40, 110, 60, 122, 76, 124, 100], 26, T, 104, 0.4);
  yield;
  neck(x, PEARL);
  yield;
  robe(x, {
    cloth: ['#0c1230', '#1c2756', '#33457f', '#6f8cc8'],
    bands: [
      ['#ffffff', '#aab2cc'],
      ['#4ba3c2', '#1f5876'],
      ['#e6bb5e', '#8a6426'],
    ],
    print: (q) => {
      /* arabescos de ouro e flores */
      for (let i = 0; i < 9; i++) {
        const X = 10 + i * 14,
          Y = 104 + ((i * 7) % 16),
          s = i % 2 ? 1 : -1;
        stroke(q, [X, Y, X + s * 3, Y - 6, X + s * 9, Y - 5, X + s * 8, Y + 1], 1.1, '#e8bd62', 0.9, true);
        stroke(
          q,
          [X + s * 8, Y + 1, X + s * 6, Y + 3, X + s * 4, Y + 1, X + s * 6, Y - 1],
          0.9,
          '#e8bd62',
          0.9,
        );
      }
      petals('#f3a8bd', '#ffe9a0')(q);
    },
  });
  yield;
  face(
    x,
    {
      shape: WOMAN,
      skin: PEARL,
      iris: ['#0f2f66', '#2f7fd6', '#9fe4ff'],
      brow: '#2b5f9e',
      browW: 1.5,
      arch: 1.8,
      eyeH: 8,
      eyeW: 13.2,
      lip: '#d8717c',
      lipDark: '#7c3444',
      mouth: 8.6,
      smile: 0.5,
      blush: 0.3,
      lashes: true,
      nose: 0.7,
    },
    m,
  );
  yield;
  /* alto da cabeça */
  lock(x, [66, 16, 42, 12, 32, 34, 37, 64], [66, 21, 50, 22, 43, 40, 43, 58], 60, T, 105, 0.4);
  yield;
  lock(x, [66, 16, 90, 12, 99, 34, 93, 64], [66, 21, 82, 22, 88, 40, 87, 58], 60, T, 106, 0.4, 0.88);
  yield;
  /* franja reta, na altura das sobrancelhas */
  for (const [i, a, b] of [
    [0, 42.6, 51],
    [1, 49.4, 58],
    [2, 56.6, 65.4],
    [3, 64, 73],
    [4, 71.6, 80],
    [5, 78.6, 87.4],
  ] as const) {
    const r = 58 + i * 2.8;
    lock(
      x,
      [r, 18, a - 1, 26, a - 0.6, 38, a, 51],
      [r + 4, 18, b + 0.6, 26, b + 0.8, 38, b, 50.4],
      22,
      T,
      107 + i,
      0.55,
    );
    yield;
  }
  /* mechas cortadas retas ao lado do rosto */
  lock(x, [41, 44, 36, 58, 37, 76, 35, 98], [48, 48, 45, 62, 45, 78, 43, 97], 28, T, 114, 0.34);
  yield;
  lock(x, [85, 47, 87, 62, 87, 78, 88, 97], [91.6, 44, 96, 58, 95, 76, 96, 98], 28, T, 115, 0.34, 0.9);
  yield;
  /* flor de sakura com pingentes */
  for (const [X, Y, r] of [
    [88, 30, 7.4],
    [96.4, 38.4, 4.6],
  ] as const) {
    for (let k = 0; k < 5; k++) {
      const q = (k / 5) * TAU - 1.3,
        a = X + Math.cos(q) * r * 0.68,
        b = Y + sin(q) * r * 0.68;
      for (const [s, c] of [
        [1.16, '#5a2440'],
        [0.98, '#ee95ae'],
        [0.66, '#fcd3dc'],
        [0.3, '#fff4f4'],
      ] as const) {
        x.fillStyle = c;
        x.beginPath();
        x.ellipse(a, b, r * 0.6 * s, r * 0.48 * s, q, 0, TAU);
        x.fill();
      }
    }
    bead(x, X, Y, r * 0.22, GOLD);
  }
  for (const [X, n] of [
    [94, 5],
    [98, 7],
  ] as const) {
    line(x, `M${X} 42V${43 + n * 3.2}`, 0.6, '#e8bd62');
    for (let i = 0; i < n; i++)
      bead(x, X, 44 + i * 3.2, 1, i % 2 ? GOLD : ['#1f6a68', '#4fbcae', '#a8f0e0', '#ffffff']);
    bead(x, X, 45 + n * 3.2, 1.6, CORAL);
  }
  /* pontos de luz */
  for (let i = 0; i < 26; i++) {
    const X = 12 + hash(i, 21) * 108,
      Y = 6 + hash(i, 22) * 90;
    if (Math.abs(X - 65) < 24 && Y > 20) continue;
    soft(x, X, Y, 2.4, 2.4, '#d8f6ff', 0.9);
    x.fillStyle = '#ffffff';
    x.fillRect(X - 0.4, Y - 0.4, 0.9, 0.9);
  }
}

const SITTERS: Partial<Record<Face, Sitter>> = {
  crone: { back: ['#3a221c', '#b0774a'], paint: crone },
  matsumai: { back: ['#101c44', '#6fb8e6'], paint: matsumai },
  odashi: { back: ['#1d2a3c', '#5b7590'], paint: odashi },
  atsu: { back: ['#3a1f2a', '#a06a62'], paint: atsu },
  mother: { back: ['#33261c', '#a37e4e'], paint: mother },
  elder: { back: ['#26301f', '#77824e'], paint: elder },
  hostess: { back: ['#1e2a40', '#6c7ea0'], paint: hostess },
  farmer: { back: ['#22362f', '#7d9a5a'], paint: farmer },
};

/* ---------- da pintura para os pontos ---------- */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
type Rgb = [number, number, number];
/** diferença entre duas cores; o matiz pesa mais, para a pele não ganhar manchas cinzentas */
const gap = (q: Rgb, r: number, g: number, b: number): number => {
  const x = q[0] - r,
    y = q[1] - g,
    z = q[2] - b;
  return x * x * 0.9 + y * y * 1.3 + z * z * 0.7 + (x - y) ** 2 * 1.4 + (y - z) ** 2 * 0.8;
};
function nearest(pal: Rgb[], r: number, g: number, b: number): number {
  let least = 1e9,
    best = 0;
  for (let i = 0; i < pal.length; i++) {
    const e = gap(pal[i]!, r, g, b);
    if (e < least) {
      least = e;
      best = i;
    }
  }
  return best;
}
/** escolhe as cores que melhor representam a pintura, partindo o conjunto sempre no maior intervalo */
function* pick(p: Uint8ClampedArray): Generator<void, Rgb[]> {
  const all: Rgb[] = [];
  /* um ponto a cada três já basta */
  for (let i = 0; i < p.length; i += 12) if (p[i + 3]! > 127) all.push([p[i]!, p[i + 1]!, p[i + 2]!]);
  const span = (b: Rgb[]) => {
    let axis = 0,
      wide = -1;
    for (let k = 0; k < 3; k++) {
      let lo = 255,
        hi = 0;
      for (const c of b) {
        lo = min(lo, c[k]!);
        hi = Math.max(hi, c[k]!);
      }
      if (hi - lo > wide) {
        wide = hi - lo;
        axis = k;
      }
    }
    return { b, axis, size: b.length > 1 ? wide * b.length ** 0.26 : 0 };
  };
  const boxes = [span(all)];
  while (boxes.length < COLORS) {
    boxes.sort((a, b) => b.size - a.size);
    const { b, axis, size } = boxes.shift()!;
    b.sort((c, d) => c[axis]! - d[axis]!);
    const half = b.length >> 1;
    if (!size) {
      boxes.push({ b, axis, size });
      break;
    }
    boxes.push(span(b.slice(0, half)), span(b.slice(half)));
  }
  let pal = boxes.map(({ b }) => [0, 1, 2].map((k) => b.reduce((s, c) => s + c[k]!, 0) / b.length) as Rgb);
  /* cada cor vai para o meio dos pontos que a usam */
  for (let n = 0; n < 4; n++) {
    yield;
    const sum = pal.map(() => [0, 0, 0, 0]);
    for (const c of all) {
      const s = sum[nearest(pal, ...c)]!;
      for (let k = 0; k < 3; k++) s[k]! += c[k]!;
      s[3]!++;
    }
    pal = pal.map((c, i) => (sum[i]![3] ? ([0, 1, 2].map((k) => sum[i]![k]! / sum[i]![3]!) as Rgb) : c));
  }
  return pal;
}

const palettes = new Map<Face, Rgb[]>();
function* dots(who: Face, big: HTMLCanvasElement): Generator<void, HTMLCanvasElement> {
  const { w, h } = PORTRAIT,
    c = sheet(w, h),
    x = ctxOf(c),
    half = sheet(w * 2, h * 2),
    y = ctxOf(half);
  y.drawImage(big, 0, 0, w * 2, h * 2);
  x.drawImage(half, 0, 0, w, h);
  const d = x.getImageData(0, 0, w, h),
    p = d.data;
  let pal = palettes.get(who);
  if (!pal) palettes.set(who, (pal = yield* pick(p)));
  yield;
  const known = new Map<number, Rgb>(),
    solid = new Uint8Array(w * h);
  for (let i = 0; i < solid.length; i++) {
    const a = i * 4;
    if (p[a + 3]! < 128) continue;
    solid[i] = 1;
    const n = (BAYER[((i % w) & 3) + (floor(i / w) & 3) * 4]! / 15 - 0.5) * 7,
      r = p[a]! + n,
      g = p[a + 1]! + n,
      b = p[a + 2]! + n,
      key = (floor(r + 8) << 18) | (floor(g + 8) << 9) | floor(b + 8);
    let best = known.get(key);
    if (!best) known.set(key, (best = pal[nearest(pal, r, g, b)]!));
    p.set(best, a);
  }
  for (let i = 0; i < solid.length; i++) {
    const a = i * 4,
      X = i % w;
    p[a + 3] = solid[i] ? 255 : 0;
    /* contorno escuro em volta da figura */
    if (!solid[i] && ((X > 0 && solid[i - 1]) || (X < w - 1 && solid[i + 1]) || solid[i - w] || solid[i + w]))
      p.set([20, 11, 18, 255], a);
  }
  x.putImageData(d, 0, 0);
  return c;
}

/** fundo: luz atrás da cabeça e uma estampa de ondas bem apagada */
function backdrop(x: Ctx, [far, near]: [string, string]): void {
  const { w, h } = PORTRAIT,
    steps = Array.from({ length: 11 }, (_, k) => mix(far, near, min(1, k / 9)));
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const row = floor(j / 8),
        a = ((i + (row % 2) * 8) % 16) - 8,
        b = 8 - (j % 8),
        r = Math.hypot(a, b),
        wave = r < 8 && floor(r) % 3 === 1 ? 0.07 : 0,
        k = cl(1 - Math.hypot(i - w * 0.42, (j - h * 0.36) * 0.9) / 96) ** 1.3 * 0.85 + wave,
        n = BAYER[(i & 3) + (j & 3) * 4]! / 16;
      x.fillStyle = steps[cl(floor(k * 9 + n), 0, 10)]!;
      x.fillRect(i, j, 1, 1);
    }
}

/** expressões: parado, falando e piscando */
export type Look = 'calm' | 'talk' | 'blink';
const LOOKS: Look[] = ['calm', 'talk', 'blink'];
const done = new Map<string, HTMLCanvasElement>();

function* paint(who: Face, look: Look): Generator<void> {
  const s = SITTERS[who],
    key = `${who}/${look}`;
  if (!s || done.has(key)) return;
  /* as cores são escolhidas sempre pelo rosto parado, para não mudarem quando ele pisca */
  if (look !== 'calm') yield* paint(who, 'calm');
  const { w, h } = PORTRAIT,
    big = sheet(w * BIG, h * BIG),
    q = ctxOf(big);
  q.setTransform(ZOOM, 0, 0, ZOOM, -15 * ZOOM, -4 * ZOOM);
  yield* s.paint(q, { shut: look === 'blink', open: look === 'talk' });
  yield;
  const small = yield* dots(who, big);
  yield;
  const c = sheet(w, h),
    x = ctxOf(c);
  backdrop(x, s.back);
  x.drawImage(small, 0, 0);
  done.set(key, c);
}
/** retrato pronto; se ainda não foi pintado, pinta agora */
export function portrait(who: Face, look: Look): HTMLCanvasElement | undefined {
  for (const _ of paint(who, look));
  return done.get(`${who}/${look}`);
}
/** pinta todos com antecedência */
export function* sittings(): Generator<void> {
  for (const who of Object.keys(SITTERS) as Face[]) for (const look of LOOKS) yield* paint(who, look);
}
