import { fade } from '../art/frame';
import { H, W } from '../art/surface';
import { abs, cl, ctxOf, floor, hash, sheet, sin, ss, type Ctx } from '../art/util';
import type { Hero } from '../state/game';
import { DIRT, STONE } from './dream';
import {
  R,
  TREE,
  cloud,
  form,
  mood,
  openView,
  sakuraTree,
  shadow,
  showView,
  sway,
  tone,
  type Tones,
} from './draw';
import { plume, shafts, skyShade, tuft } from './land';
import { person } from './people';
import { bush, chochin, hen, house } from './village';

/*
 * A TELA DE ENTRADA, com os mesmos desenhos do jogo: uma manhã calma na vila natal, em frente à nossa casa.
 * Aqui só entra o que se vê no começo da história.
 */
const GRASS: Tones = ['#2c4632', '#3b5a3a', '#4f6e43', '#66834d', '#879d5b'];

interface Stage {
  w: number;
  h: number;
  /** meio do caminho, o pé da casa e onde fica quem joga */
  mid: number;
  base: number;
  hero: number;
  /** largura da casa */
  wide: number;
}
/** em pé, a cena fica no alto e o menu embaixo; deitada, a cena fica à direita */
function measure(across = W, down = H): Stage {
  const s = Math.max(1, floor(Math.min(across / 180, down / 228))),
    w = Math.ceil(across / s),
    h = Math.ceil(down / s),
    tall = w < h,
    base = Math.max(134, floor(h * (tall ? 0.36 : 0.64)));
  return {
    w,
    h,
    mid: floor(tall ? w / 2 : w * 0.7),
    base,
    hero: base + (tall ? 40 : 48),
    wide: tall ? 148 : 180,
  };
}
/** folga em volta, para a câmera andar com o mouse */
const PAD = 8;
/** o caminho sai reto da porta e depois serpenteia */
const bend = (s: Stage, Y: number): number =>
  s.mid + sin((Y - s.base) * 0.026) * 10 * cl((Y - s.base - 30) / 60);

let ground: HTMLCanvasElement | undefined;
let made = '';
let job: Generator<void, HTMLCanvasElement> | undefined;
let jobFor = '';
const name = ({ w, h }: Stage) => `${w}x${h}`;

function* paint(s: Stage): Generator<void, HTMLCanvasElement> {
  const w = s.w + PAD * 2,
    h = s.h + PAD * 2,
    c = sheet(w, h),
    x = ctxOf(c);
  for (let j = 0; j < h; j++) {
    const Y = j - PAD;
    for (let i = 0; i < w; i++) {
      const X = i - PAD,
        d = Y < s.base ? 9 : abs(X - bend(s, Y)) - 17 - cloud(X, Y, 9, 3) * 8,
        soft = cloud(X, Y, 34) * 0.5 + cloud(X, Y, 9, 2) * 0.36 + hash(X, Y) * 0.16;
      R(x, tone(d < 0 ? DIRT : GRASS, cl(soft + 0.06 - (abs(d) < 2 ? 0.2 : 0), 0, 0.99), X, Y), i, j, 1, 1);
    }
    if (j % 6 === 0) yield;
  }
  x.translate(PAD, PAD);
  /* as pedras do caminho, duas a duas */
  for (let j = 0; s.base + 10 + j * 13 < s.h + 20; j++)
    for (const k of [0, 1]) {
      const Y = s.base + 8 + j * 13 + hash(j, k) * 2,
        sw = 14 + floor(hash(k, j) * 4);
      form(
        x,
        bend(s, Y) - 17 + k * 17 + (j % 2) * 2,
        Y,
        sw,
        11,
        STONE,
        (u, v, a, b) => {
          const q = v * 2 - 1;
          if (u ** 4 + q ** 4 > 0.92) return -1;
          return cl(
            0.66 - q * 0.26 - u * 0.12 + (hash(a + j, b + k) - 0.5) * 0.26 - (q > 0.55 ? 0.25 : 0),
            0,
            0.99,
          );
        },
        '#2a241c',
      );
    }
  yield;
  /* capim, flores do campo e pétalas caídas */
  for (let i = 0; i < (w * h) / 90; i++) {
    const X = floor(hash(i, 21) * s.w),
      Y = floor(hash(i, 22) * s.h);
    if (abs(X - bend(s, Y)) < 28 && Y > s.base) continue;
    if (i % 3) tuft(x, X, Y, GRASS, i);
    else if (i % 4 === 0) {
      R(x, '#33502f', X, Y + 1, 1, 3);
      R(x, ['#e6dcc0', '#d9a84e', '#93a0cc'][(i % 5) % 3]!, X - 1, Y - 1, 3, 2);
    } else R(x, i % 2 ? '#b87888' : '#e3bcb8', X, Y, 2, 1);
  }
  yield;
  for (const [X, Y, kind] of grove(s))
    if (deep(s, X, Y)) {
      shadow(x, X + 6, Y - 3, 38, 11, 0.32);
      x.drawImage(sakuraTree(kind), X - TREE.w / 2, Y - TREE.h + 6);
      yield;
    }
  home = sheet(s.wide + 60, 162);
  const q = ctxOf(home);
  q.translate(24, 146);
  house(q, { X: 0, base: 0, w: s.wide, thatch: true, door: s.wide / 2 });
  for (const k of [-1, 1]) chochin(q, s.wide / 2 + k * 28, -38);
  return c;
}
let home: HTMLCanvasElement | undefined;
/** as árvores do alto da tela não se mexem */
const deep = (s: Stage, X: number, Y: number): boolean => Y < s.base - 40 || abs(X - s.mid) > 210;
/** adianta a pintura por alguns milésimos de segundo; true quando já dá para mostrar */
export function stepOverture(ms: number, across = W, down = H): boolean {
  const s = measure(across, down),
    id = name(s);
  if (made === id) return true;
  if (!job || jobFor !== id) {
    job = paint(s);
    jobFor = id;
  }
  for (const end = performance.now() + ms; performance.now() < end;) {
    const r = job.next();
    if (!r.done) continue;
    ground = r.value;
    made = id;
    job = undefined;
    return true;
  }
  return false;
}

/** cerejeiras: x, pé e tipo; a frente da casa e o caminho ficam livres */
function grove(s: Stage): [number, number, number][] {
  const all: [number, number, number][] = [];
  for (let row = 0; row * 56 < s.h + 150; row++)
    for (let i = -1; i * 104 < s.w + 60; i++) {
      const X = floor(i * 104 + (row % 2) * 52 + hash(i, row) * 40),
        Y = floor(20 + row * 56 + hash(row, i + 40) * 26),
        side = abs(X - s.mid);
      if (Y > s.base - 70 && side < s.wide / 2 + 62) continue;
      /* clareiras, por onde entra o sol */
      if (cloud(X, Y, 110, 5) > 0.52) continue;
      all.push([X, Y, (((i * 3 + row) % 4) + 4) % 4]);
    }
  /* e uma sempre ao lado da casa, com a copa por cima do quintal */
  all.push([s.mid + floor(s.wide / 2) + 44, s.base + 28, 0]);
  return all;
}
let trees: ReturnType<typeof grove> = [];
let grown = '';

/** px e py: posição suavizada do mouse, de -1 a 1; leaving: segundos desde a escolha no menu, ou -1 */
export function paintOverture(t: number, px: number, py: number, hero: Hero, leaving: number): void {
  const v = openView(180, 228, true),
    { x } = v,
    s = measure(),
    { mid, base, wide } = s,
    away = ss(0, 1.5, leaving),
    ox = cl(px * 5, -PAD, PAD),
    oy = cl(py * 3 + away * 6, -PAD, PAD);
  if (grown !== name(s)) {
    trees = grove(s).filter(([X, Y]) => !deep(s, X, Y));
    grown = name(s);
  }
  if (ground) x.drawImage(ground, -PAD - ox, -PAD - oy);
  x.save();
  x.translate(-ox, -oy);
  const left = mid - wide / 2,
    things: [number, () => void][] = trees.map(([X, Y, kind]) => [
      Y,
      () => {
        shadow(x, X + 6, Y - 3, 38, 11, 0.32);
        sway(x, sakuraTree(kind), X - TREE.w / 2, Y - TREE.h + 6, t, 2);
      },
    ]);
  things.push([base, () => home && x.drawImage(home, left - 24, base - 146)]);
  things.push([base + 14, () => bush(x, left - 4, base + 14, 0)]);
  things.push([base + 9, () => bush(x, left + wide - 2, base + 9, 1)]);
  /* quem joga olha a manhã em volta; ao escolher no menu, segue pelo caminho */
  const Y = s.hero + floor(away * 26),
    facing =
      leaving >= 0 ? 'down' : (['down', 'down', 'left', 'down', 'right'] as const)[floor(t / 3.2) % 5]!;
  things.push([
    Y,
    () => person(x, hero, bend(s, Y), Y, { facing, t, moving: away > 0 && away < 1, step: t * 26 }),
  ]);
  /* as galinhas ciscam no quintal */
  [
    [-62, 34],
    [-84, 52],
    [58, 60],
  ].forEach(([dx, dy], i) => {
    const X = mid + dx! + sin(t * 0.23 + i * 2) * 12,
      at = base + dy!,
      calmly = sin(t * 0.23 + i * 2 + 1.57);
    things.push([
      at,
      () =>
        hen(x, X, at, {
          brown: i % 2 === 0,
          s: calmly > 0 ? 1 : -1,
          t,
          z: 0,
          peck: floor(t * 2.4 + i * 1.7) % 4 === 0,
          running: false,
          flap: false,
          mad: false,
        }),
    ]);
  });
  things.sort((a, b) => a[0] - b[0]).forEach(([, draw]) => draw());
  /* o café da manhã no fogo */
  plume(x, mid + wide * 0.24, base - 118, t, { high: 74, wind: 34, r: 10, a: 0.42, rate: 0.12 });
  butterflies(x, s, t);
  x.restore();

  skyShade(v, t, ox, oy, 0.5);
  shafts(v, t, ox, 0.26);
  petals(x, s, t);
  /* uma sombra leve por trás das letras */
  const tall = s.w < s.h,
    veil = tall
      ? x.createLinearGradient(0, s.h * 0.42, 0, s.h * 0.72)
      : x.createLinearGradient(0, 0, s.w * 0.5, 0);
  veil.addColorStop(0, `rgba(14,20,24,${tall ? 0 : 0.62})`);
  veil.addColorStop(1, `rgba(14,20,24,${tall ? 0.62 : 0})`);
  x.fillStyle = veil;
  x.fillRect(0, 0, s.w, s.h);
  mood(v, '20,10,24', 0.2, '#fffaf0');
  showView(v.scale, true);
  /* a luz chega e vai embora em degraus, como no resto do jogo */
  fade(0x050103, floor((1 - ss(0, 1.8, t)) * 12) / 12);
  if (leaving >= 0) fade(0x050103, floor(ss(0.3, 1.45, leaving) * 12) / 12);
}

/** borboletas à toa sobre as flores */
function butterflies(x: Ctx, s: Stage, t: number): void {
  for (let i = 0; i < 4; i++) {
    const X = s.mid + (hash(i, 7) - 0.5) * 190 + sin(t * 0.5 + i * 2) * 24,
      Y = s.base + 24 + hash(i, 8) * 60 + sin(t * 1.1 + i) * 8,
      open = floor(t * 9 + i) % 2,
      c = ['#f0d890', '#e8e4f0', '#e0a0a8'][i % 3]!;
    R(x, '#2a1c20', X, Y, 1, 2);
    R(x, c, X - 1 - open, Y - 1, 1 + open, 2);
    R(x, c, X + 1, Y - 1, 1 + open, 2);
  }
}
/** as pétalas atravessam a tela com a brisa, as de perto maiores */
function petals(x: Ctx, { w, h }: Stage, t: number): void {
  for (let i = 0; i < 44; i++) {
    const near = i % 8 === 0,
      X = (hash(i, 1) * (w + 40) + t * (near ? 34 : 12 + (i % 5) * 4) + sin(t * 1.3 + i) * 6) % (w + 40),
      Y = (hash(i, 2) * (h + 40) + t * (near ? 20 : 8 + (i % 4) * 3)) % (h + 40),
      f = floor(t * 5 + i) % 3;
    R(x, '#c98a9c', X - 20, Y - 20, near ? 4 : f ? 2 : 1, near ? (f ? 3 : 2) : f === 1 ? 2 : 1);
    R(x, '#ffe0e4', X - 20, Y - 20, near ? 2 : 1, 1);
  }
}
