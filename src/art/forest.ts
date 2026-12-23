import {
  TAU,
  abs,
  cl,
  cos,
  ctxOf,
  floor,
  hash,
  lerp,
  max,
  min,
  mk,
  pow,
  sin,
  type Ctx,
  type Pt,
} from './util';

/* Cada árvore = 1 tronco (de 12) + 1 copa (de 12), em 48 combinações, espelhadas ou não: 96 formas.
   A forma é a mesma em todas as distâncias; só a nitidez muda, sempre com transição gradual. */
const NT = 12;
function limbShape(x: Ctx, p: Pt[], w0: number, w1: number, r: () => number) {
  /* galho com volume, casca, lenticelas e fendas */
  const n = p.length - 1,
    wf = (u: number) => lerp(w0, w1, pow(u, 0.8)),
    nrm = (i: number): Pt => {
      const a = p[max(0, i - 1)],
        b = p[min(n, i + 1)],
        m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return [-(b[1] - a[1]) / m, (b[0] - a[0]) / m];
    };
  const at = (u: number, v: number): Pt => {
    const i = min(n - 1, floor(u * n)),
      q = u * n - i,
      N = nrm(i),
      M = nrm(i + 1),
      w = (wf(u) / 2) * v;
    return [
      lerp(p[i][0] + N[0] * w, p[i + 1][0] + M[0] * w, q),
      lerp(p[i][1] + N[1] * w, p[i + 1][1] + M[1] * w, q),
    ];
  };
  const strip = (a: number, b: number, c: string) => {
    x.beginPath();
    for (let i = 0; i <= 16; i++) x.lineTo(...at(i / 16, a));
    for (let i = 16; i >= 0; i--) x.lineTo(...at(i / 16, b));
    x.closePath();
    x.fillStyle = c;
    x.fill();
  };
  strip(-1, 1, '#3b2029');
  strip(-0.92, 0.62, '#573440');
  strip(-0.86, 0.2, '#704753');
  strip(-0.8, -0.3, '#8d6069');
  const line = (q: Pt[], c: string, w: number) => {
    x.strokeStyle = c;
    x.lineWidth = w;
    x.beginPath();
    q.forEach((a, i) => (i ? x.lineTo(a[0], a[1]) : x.moveTo(a[0], a[1])));
    x.stroke();
  };
  if (w0 < 5) return;
  for (let i = 0; i < w0 * 1.1; i++) {
    const v = r() * 1.8 - 0.9,
      u = r() * 0.8,
      l = 0.1 + r() * 0.22,
      q: Pt[] = [];
    for (let k = 0; k <= 5; k++)
      q.push(at(min(1, u + (l * k) / 5), cl(v + sin(k * 1.7 + i) * 0.09, -0.95, 0.95)));
    line(q, i % 3 ? 'rgba(36,16,24,.6)' : 'rgba(190,142,146,.4)', 0.5 + r() * 0.7);
  }
  for (let i = 0; i < w0 * 2.6; i++) {
    const u = r(),
      v = r() * 1.6 - 0.85,
      l = 0.12 + r() * 0.4;
    line(
      [at(u, v), at(u + 0.004, min(0.95, v + l / 2)), at(u, min(0.97, v + l))],
      i % 4 ? 'rgba(40,18,27,.62)' : 'rgba(214,170,168,.55)',
      0.7 + r() * 0.9,
    );
  }
}
function makeTrunk(id: number) {
  const c = mk(640, 640),
    x = ctxOf(c);
  x.scale(2, 2);
  x.lineCap = 'round';
  let n = 1;
  const r = () => hash(id * 31.7 + 5, n++);
  /* silhueta própria: largura, inclinação, curva, altura da forquilha, tronco duplo */
  const wide = [19, 13, 25, 16, 30, 14, 21, 17, 27, 12, 23, 18][id],
    lean = [-22, 14, 4, 34, -8, -36, 24, -14, 10, 26, -28, 0][id],
    bend = [14, -20, -8, -16, 12, 18, -24, 22, -14, 10, -12, 26][id],
    fork = [214, 190, 226, 204, 236, 196, 218, 182, 224, 200, 210, 192][id],
    twin = id % 4 === 2;
  const grow = (x0: number, y0: number, a: number, l: number, w: number, d: number) => {
    const p: Pt[] = [[x0, y0]];
    let X = x0,
      Y = y0,
      A = a;
    const k = 5;
    for (let i = 0; i < k; i++) {
      A += (r() - 0.5) * 0.5;
      X += (cos(A) * l) / k;
      Y += (sin(A) * l) / k;
      p.push([X, Y]);
    }
    limbShape(x, p, w, w * 0.55, r);
    if (d > 0) {
      const m = r() > 0.55 ? 3 : 2;
      for (let j = 0; j < m; j++)
        grow(X, Y, A + (j - (m - 1) / 2) * (0.6 + r() * 0.5), l * (0.66 + r() * 0.2), w * 0.55, d - 1);
    }
  };
  const stem = (bx: number, w: number, ln: number, bd: number, fy: number) => {
    /* raízes aparentes */
    for (let i = 0; i < 7; i++) {
      const s = (i - 3) / 3,
        q: Pt[] = [
          [bx + s * w * 0.3, 290],
          [bx + s * w * 0.62, 303],
          [bx + s * w * (1.05 + r() * 0.3), 310 + r() * 3],
          [bx + s * w * (1.5 + r() * 0.8), 314 + r() * 4],
        ];
      limbShape(x, q, w * 0.42, 1.2, r);
    }
    const p: Pt[] = [];
    for (let i = 0; i <= 9; i++) {
      const u = i / 9;
      p.push([bx + ln * u + bd * sin(u * 3.14) + (r() - 0.5) * w * 0.16, 310 - (310 - fy) * u]);
    }
    const e = p[9],
      a = Math.atan2(e[1] - p[7][1], e[0] - p[7][0]),
      m = 2 + Number(id % 3 > 0);
    for (let j = 0; j < m; j++)
      grow(e[0], e[1] + 4, a + (j - (m - 1) / 2) * (0.55 + r() * 0.35), 38 + r() * 16, w * 0.62, 2);
    limbShape(x, p, w * 1.18, w * 0.74, r);
    /* nós e ocos */
    for (let i = 0; i < 1 + (id % 3); i++) {
      const q = p[2 + floor(r() * 5)],
        k = w * (0.07 + r() * 0.07),
        X = q[0] + (r() - 0.6) * w * 0.4;
      for (const [f, cc] of [
        [1.7, '#8a5c66'],
        [1.3, '#4b2a35'],
        [0.8, '#210d15'],
      ] as const) {
        x.fillStyle = cc;
        x.beginPath();
        x.ellipse(X, q[1], k * f * 0.75, k * f, r() * 0.3, 0, TAU);
        x.fill();
      }
    }
    /* musgo de um lado, mais denso na base */
    for (let i = 0; i < w * (id % 2 ? 9 : 4); i++) {
      const u = pow(r(), 2),
        q = p[floor(u * 8.9)];
      x.fillStyle = ['#6f8a4e', '#8ba862', '#546d3e'][i % 3];
      x.globalAlpha = 0.75;
      x.beginPath();
      x.ellipse(
        q[0] - w * (0.5 - r() * 0.36),
        q[1] + (r() - 0.5) * 11,
        0.8 + r() * 1.7,
        0.7 + r() * 1.2,
        0,
        0,
        TAU,
      );
      x.fill();
    }
    x.globalAlpha = 1;
  };
  if (twin) {
    stem(172, wide * 0.62, 30, -10, fork - 12);
    stem(148, wide * 0.74, -24, 8, fork);
  } else stem(160 - lean * 0.35, wide, lean, bend, fork);
  /* pétalas e capim junto às raízes */
  for (let i = 0; i < 150; i++) {
    const a = (r() + r() - 1) * 62,
      y = 316 - r() * 7 * (1 - abs(a) / 70);
    x.fillStyle = ['#f7b3c8', '#ffd9e3', '#e88fae', '#fff0f3'][i % 4];
    x.beginPath();
    x.ellipse(160 + a, y, 1 + r() * 1.6, 0.7 + r(), r() * 3, 0, TAU);
    x.fill();
  }
  return c;
}
function makeCanopy(id: number) {
  const c = mk(640, 640),
    x = ctxOf(c);
  x.scale(2, 2);
  let n = 1;
  const r = () => hash(id * 17.3 + 3, n++),
    rx = [122, 100, 130, 112, 126, 96, 118, 108, 128, 104, 116, 122][id],
    ry = [72, 88, 62, 84, 70, 92, 66, 80, 76, 86, 60, 82][id],
    ox = [0, 8, -6, 12, -10, 4, -12, 6, 0, -8, 10, -4][id],
    bl: [number, number, number][] = [];
  for (let i = 0; i < 32; i++) {
    const a = r() * TAU,
      q = Math.sqrt(r()) * (1 + 0.14 * sin(a * 3 + id));
    bl.push([160 + ox + cos(a) * q * rx, 128 + sin(a) * q * ry, 19 + r() * 24]);
  }
  for (let i = 0; i < 4 + (id % 4); i++)
    bl.push([160 + ox + (r() - 0.5) * rx * 1.9, 172 + r() * 34, 11 + r() * 9]);
  bl.sort((a, b) => b[1] - a[1]);
  const P = [
    ['#a8446f', '#c9628c', '#e78bae', '#f7afc6', '#ffd0dd', '#fff1f3'],
    ['#b4567c', '#d67c9e', '#efa3bd', '#fbc6d5', '#ffe1e8', '#fffafa'],
    ['#96355f', '#bb4c7a', '#da719a', '#f096b4', '#fcbccd', '#ffe5ea'],
  ][id % 3];
  for (const [bx, by, br] of bl)
    for (let i = 0; i < br * 5; i++) {
      const a = r() * TAU,
        q = Math.sqrt(r()),
        px = cos(a) * q * br,
        py = sin(a) * q * br * 0.8,
        L = 0.5 - (py / br) * 0.42 - (px / br) * 0.18 - (by - 130) / 210 + (r() - 0.5) * 0.35;
      x.fillStyle = P[cl(floor(L * 6), 0, 5)];
      x.beginPath();
      x.ellipse(bx + px, by + py, 1.5 + r() * 2.3, 1.2 + r() * 1.6, a, 0, TAU);
      x.fill();
    }
  return c;
}
const HAZE = ['#f6b6c8', '#f9c3cf', '#fbd2d6', '#fde0de'];
function hazed(c: HTMLCanvasElement, a: number, col: string) {
  const o = mk(c.width, c.height),
    x = ctxOf(o);
  x.drawImage(c, 0, 0);
  x.globalCompositeOperation = 'source-atop';
  x.globalAlpha = a;
  x.fillStyle = col;
  x.fillRect(0, 0, o.width, o.height);
  return o;
}
export function shrink(c: HTMLCanvasElement, w: number) {
  const o = mk(w, (w * c.height) / c.width),
    x = ctxOf(o);
  x.imageSmoothingQuality = 'high';
  x.drawImage(c, 0, 0, o.width, o.height);
  return o;
}
export const trunk: HTMLCanvasElement[] = [],
  crown: HTMLCanvasElement[] = [],
  NC = 48,
  combo = (c: number): Pt => [c % NT, (c * 5 + floor(c / NT) * 3) % NT];
for (let i = 0; i < NT; i++) {
  trunk.push(makeTrunk(i));
  crown.push(makeCanopy(i));
}
/* treeM = árvore montada em resolução média, [combinação*2+espelho] */
export const treeM: HTMLCanvasElement[] = [];
{
  const T = trunk.map((c) => shrink(c, 256)),
    C = crown.map((c) => shrink(c, 256));
  for (let c = 0; c < NC; c++)
    for (const fl of [1, -1]) {
      const [a, b] = combo(c),
        m = mk(256, 256),
        x = ctxOf(m);
      if (fl < 0) {
        x.translate(256, 0);
        x.scale(-1, 1);
      }
      x.drawImage(T[a], 0, 0);
      x.drawImage(C[b], 0, 0);
      treeM.push(hazed(m, 0.12, HAZE[0]));
    }
}
/* A floresta é feita de fileiras de 16 árvores (56 unidades). De perto cada árvore é desenhada sozinha;
   de longe usa-se a MESMA fileira já pronta, então nada muda de forma nem de lugar. */
export const RT = 16,
  SP = 3.5,
  CHW = RT * SP,
  PAD = 4,
  SH = 7,
  GAP = 2.6;
/** x: posição na fileira · s: altura · w: largura relativa · c: combinação · i: índice em treeM */
export interface Tree {
  x: number;
  s: number;
  w: number;
  c: number;
  i: number;
}
export const rows: Tree[][] = [];
for (let r = 0; r < RT; r++) {
  const a: Tree[] = [];
  for (let J = 0; J < RT; J++) {
    const c = (J * 5 + r * 7) % NC;
    a.push({
      x: J * SP + hash(J, r + 3) * 2.6,
      s: 5 + hash(r + 9, J) * 1.8,
      w: 0.9 + hash(J, r * 2 + 5) * 0.22,
      c,
      i: c * 2 + (hash(r * 3 + 1, J) > 0.5 ? 1 : 0),
    });
  }
  rows.push(a);
}
/* perto da câmera as árvores abrem para os lados e saem do quadro inteiras, sem ficar transparentes */
export const part = (X: number, z: number) => (z < 5.5 ? X + (X < 0 ? -1 : 1) * pow(5.5 - z, 2) * 0.34 : X);
export const rowOf = (k: number, i: number) => floor(hash(k * 1.7 + 3, i * 5.3 + 11) * RT);
/* strips[nível][com trilha?][fileira] */
export const strips = [24, 12, 6, 3].map((): [HTMLCanvasElement[], HTMLCanvasElement[]] => [[], []]);
for (let gp = 0; gp < 2; gp++)
  for (let r = 0; r < RT; r++) {
    const U = 24,
      c = mk((CHW + PAD * 2) * U, SH * U),
      x = ctxOf(c);
    x.imageSmoothingQuality = 'high';
    for (const a of rows[r]) {
      if (gp && abs(a.x - CHW / 2) < GAP) continue;
      const s = a.s * U,
        w = s * a.w;
      x.drawImage(treeM[a.i], (PAD + a.x) * U - w / 2, SH * U - s * 0.985, w, s);
    }
    let m = c;
    [0.15, 0.25, 0.38, 0.56].forEach((h, l) => {
      if (l) m = shrink(m, m.width / 2);
      strips[l][gp].push(hazed(m, h, HAZE[l ? min(3, l) : 1]));
    });
  }
export const scr = mk(640, 640),
  scx = ctxOf(scr);
