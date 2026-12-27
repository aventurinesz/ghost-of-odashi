import { fade } from '../art/frame';
import { H, W } from '../art/surface';
import { TAU, abs, cl, cos, ctxOf, floor, hash, sheet, sin, ss, type Ctx } from '../art/util';
import type { Hero } from '../state/game';
import { BLOOD, cracks } from './brush';
import { DIRT, STONE, lantern, torii } from './dream';
import {
  R,
  TREE,
  cloud,
  form,
  glow,
  mood,
  openView,
  sakuraTree,
  shadow,
  showView,
  sway,
  tone,
  type Tones,
} from './draw';
import { bank, tuft } from './land';
import { matsumai, type Spirit } from './matsumai';
import { night } from './night';
import { person } from './people';
import { sphere, withered } from './sakuraField';

/*
 * A TELA DE ENTRADA, com os mesmos desenhos do jogo: de noite, no fim de um caminho de lanternas, quem joga encontra
 * Matsumai e a esfera dos males, que já queima a terra em volta.
 */
const LAWN: Tones = ['#241c34', '#342a44', '#483852', '#644a62', '#866274'];
const ROT: Tones = ['#0e060e', '#1e0c18', '#341422', '#4c1c2a', '#6c2834'];
const BLADE: Tones = ['#2c2a44', '#443c58', '#645070', '#8a6a80'];

interface Stage {
  w: number;
  h: number;
  /** meio do caminho, e onde ficam o portal, ela e quem joga */
  mid: number;
  gate: number;
  hero: number;
}
/** em pé, a cena fica no alto e o menu embaixo; deitada, a cena fica à direita */
function measure(across = W, down = H): Stage {
  const s = Math.max(1, floor(Math.min(across / 180, down / 228))),
    w = Math.ceil(across / s),
    h = Math.ceil(down / s),
    tall = w < h,
    gate = floor(tall ? h * 0.32 : h * 0.52);
  return { w, h, mid: floor(tall ? w / 2 : w * 0.7), gate, hero: gate + (tall ? 58 : 66) };
}
/** folga em volta, para a câmera andar com o mouse */
const PAD = 8;
const bend = (s: Stage, Y: number): number =>
  s.mid + sin((Y - s.gate) * 0.022) * 9 * cl((Y - s.gate - 40) / 60);
/** quanto a esfera já queimou aquele ponto do chão */
const burnt = (s: Stage, X: number, Y: number): number =>
  cl(1.1 - Math.hypot((X - s.mid - 34) * 0.8, (Y - s.gate + 14) * 1.15) / 104);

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
        d = abs(X - bend(s, Y)) - 25 - cloud(X, Y, 9, 3) * 9,
        sick = burnt(s, X, Y) + (cloud(X, Y, 26, 8) - 0.5) * 0.5 + (cloud(X, Y, 7, 6) - 0.5) * 0.24,
        soft = cloud(X, Y, 34) * 0.5 + cloud(X, Y, 9, 2) * 0.36 + hash(X, Y) * 0.16;
      R(
        x,
        sick > 0.5
          ? tone(ROT, cl(soft - (sick - 0.5) * 0.4, 0, 0.99), X, Y)
          : tone(d < 0 ? DIRT : LAWN, cl(soft - (abs(d) < 2 ? 0.2 : 0) - cl(sick) * 0.5, 0, 0.99), X, Y),
        i,
        j,
        1,
        1,
      );
    }
    if (j % 6 === 0) yield;
  }
  x.translate(PAD, PAD);
  /* lajes gastas */
  for (let j = 0; s.gate + j * 13 < s.h + 20; j++)
    for (let i = 0; i < 3; i++) {
      const Y = s.gate + 2 + j * 13 + hash(j, i) * 2,
        sw = 13 + floor(hash(i, j) * 5),
        X = bend(s, Y) - 25 + i * 17 + (j % 2) * 3 + hash(j, i + 5) * 2;
      if (hash(i + 3, j) < 0.1) continue;
      form(
        x,
        X,
        Y,
        sw,
        10,
        STONE,
        (u, v, a, b) => {
          const q = v * 2 - 1;
          if (u ** 4 + q ** 4 > 0.92) return -1;
          return cl(
            0.6 - q * 0.26 - u * 0.12 + (hash(a + X, b + Y) - 0.5) * 0.26 - (q > 0.55 ? 0.25 : 0),
            0,
            0.99,
          );
        },
        '#1c161c',
      );
    }
  yield;
  /* capim, pétalas caídas e brasas */
  for (let i = 0; i < (w * h) / 26; i++) {
    const X = floor(hash(i, 21) * s.w),
      Y = floor(hash(i, 22) * s.h),
      sick = burnt(s, X, Y);
    if (sick > 0.45) {
      if (i % 4 === 0) R(x, i % 8 ? '#2c0c18' : '#a02c30', X, Y, 1, 1 + (i % 3));
    } else if (abs(X - bend(s, Y)) > 36 && i % 3 === 0) tuft(x, X, Y, BLADE, i);
    else if (i % 2) {
      R(x, '#5c3448', X, Y + 1, 2, 1);
      R(x, i % 5 ? '#b87888' : '#e3bcb8', X, Y, 2, 1);
    }
  }
  yield;
  for (const [X, Y, kind, dry] of grove(s))
    if (deep(s, X, Y)) {
      shadow(x, X + 6, Y - 3, 38, 11, 0.4);
      x.drawImage(dry ? withered(kind) : sakuraTree(kind), X - TREE.w / 2, Y - TREE.h + 6);
      if (kind === 0) yield;
    }
  return c;
}
/** longe do caminho, as árvores não se mexem */
const deep = (s: Stage, X: number, Y: number): boolean => abs(X - bend(s, Y)) > 150;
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

/** árvores: x e pé a partir do meio do caminho e do portal; as de perto da esfera já secaram */
function grove(s: Stage): [number, number, number, boolean][] {
  const all: [number, number, number, boolean][] = [];
  for (let row = 0; row * 43 < s.h + 150; row++)
    for (let i = -1; i * 80 < s.w + 60; i++) {
      const X = floor(i * 80 + (row % 2) * 40 + hash(i, row) * 34),
        Y = floor(12 + row * 43 + hash(row, i + 40) * 22),
        side = abs(X - bend(s, Y));
      /* nada na frente do portal, dela nem do caminho */
      if (Y > s.gate - 26 && side < 96 + (Y > s.gate + 40 ? 12 : 0)) continue;
      /* clareiras no meio da mata, por onde se vê o chão */
      if (side > 120 && cloud(X, Y, 90, 5) > 0.56) continue;
      all.push([X, Y, (((i * 3 + row) % 4) + 4) % 4, burnt(s, X, Y - 10) + hash(i, row + 9) * 0.3 > 0.42]);
    }
  return all;
}
let trees: ReturnType<typeof grove> = [];
let grown = '';

/** px e py: posição suavizada do mouse, de -1 a 1; leaving: segundos desde a escolha no menu, ou -1 */
export function paintOverture(t: number, px: number, py: number, hero: Hero, leaving: number): void {
  const v = openView(180, 228, true),
    { x } = v,
    s = measure(),
    { mid, gate } = s,
    away = ss(0, 1.5, leaving),
    beat = Math.max(0, sin(t * 1.7)) ** 6,
    ox = cl(px * 5, -PAD, PAD),
    oy = cl(py * 3 - away * 6, -PAD, PAD);
  if (grown !== name(s)) {
    trees = grove(s).filter(([X, Y]) => !deep(s, X, Y));
    grown = name(s);
  }
  if (ground) x.drawImage(ground, -PAD - ox, -PAD - oy);
  x.save();
  x.translate(-ox, -oy);
  cracks(x, mid + 26, gate + 4, 84, 1, 0.9, 0.5 + 0.4 * beat, BLOOD, 12);

  const she: Spirit = { x: mid, y: gate + 14, here: 1, cast: false, shut: true },
    orb = { x: mid + 47, y: gate - 46 },
    lamps: [number, number][] = [];
  for (let Y = gate + 34; Y < s.h + 20; Y += 58)
    for (const k of [-1, 1]) lamps.push([bend(s, Y) + k * 47, Y]);
  const things: [number, () => void][] = trees.map(([X, Y, kind, dry]) => [
    Y,
    () => {
      shadow(x, X + 6, Y - 3, 38, 11, 0.4);
      sway(x, dry ? withered(kind) : sakuraTree(kind), X - TREE.w / 2, Y - TREE.h + 6, t, 2);
    },
  ]);
  things.push([gate, () => torii(x, mid, gate)]);
  for (const [X, Y] of lamps) things.push([Y, () => lantern(x, X, Y, t)]);
  const stand = { x: bend(s, s.hero), y: s.hero - floor(away * 10) },
    pose = { facing: 'up', t, radiant: true, moving: away > 0 && away < 1, step: t * 26 } as const;
  things.push([stand.y, () => person(x, hero, stand.x, stand.y, pose)]);
  things.sort((a, b) => a[0] - b[0]).forEach(([, draw]) => draw());
  x.restore();

  night(
    v,
    ox,
    oy,
    t,
    0.86,
    [
      [stand.x - 6, stand.y - 24, 58, 0.6],
      [mid, gate - 30, 130, 0.7],
      ...lamps.map(([X, Y]): [number, number, number, number] => [X, Y - 30, 58, 0.9]),
    ],
    [],
  );

  x.save();
  x.translate(-ox, -oy);
  /* o chão em brasa em volta da esfera, no compasso dela */
  x.save();
  x.translate(mid + 26, gate + 4);
  x.scale(1, 0.5);
  glow(x, 0, 0, 120, '230,24,44', 0.3 + 0.3 * beat);
  x.restore();
  for (const [X, Y] of lamps) glow(x, X, Y - 31, 34, '255,160,76', 0.4 + 0.05 * sin(t * 8 + X));
  matsumai(x, she, t, false);
  sphere(x, orb.x, orb.y, t, 0.7 + 0.3 * beat);
  embers(x, orb, t);
  person(x, hero, stand.x, stand.y, { ...pose, glowing: true });
  glow(x, stand.x - 8, stand.y - 24, 26, '90,180,255', 0.45);
  x.restore();

  for (let i = 0; i < 6; i++)
    bank(x, ((hash(i, 2) * 700 + t * 7) % (s.w + 300)) - 150, s.h * (0.2 + i * 0.16), 230, 34, 0.12);
  petals(x, s, t);
  const tall = s.w < s.h,
    veil = tall
      ? x.createLinearGradient(0, s.h * 0.45, 0, s.h * 0.75)
      : x.createLinearGradient(0, 0, s.w * 0.55, 0);
  veil.addColorStop(0, `rgba(8,4,14,${tall ? 0 : 0.7})`);
  veil.addColorStop(1, `rgba(8,4,14,${tall ? 0.7 : 0})`);
  x.fillStyle = veil;
  x.fillRect(0, 0, s.w, s.h);
  mood(v, '6,3,12', 0.72, '#ffffff');
  showView(v.scale, true);
  /* a luz chega e vai embora em degraus, como no resto do jogo */
  fade(0x050103, floor((1 - ss(0, 1.8, t)) * 12) / 12);
  if (leaving >= 0) fade(0x050103, floor(ss(0.3, 1.45, leaving) * 12) / 12);
}

/** fagulhas que a esfera solta */
function embers(x: Ctx, at: { x: number; y: number }, t: number): void {
  for (let i = 0; i < 26; i++) {
    const u = (t * (0.16 + hash(i, 1) * 0.14) + i / 26) % 1,
      a = hash(i, 2) * TAU + u * 1.6,
      r = 16 + u * 62;
    if (u > 0.9 && i % 2) continue;
    R(
      x,
      u < 0.3 ? '#ffb07a' : u < 0.65 ? '#d8383c' : '#6c1424',
      at.x + cos(a) * r,
      at.y + sin(a) * r * 0.7 - u * 26,
      1,
      1,
    );
  }
}
/** as pétalas atravessam a tela com o vento, as de perto maiores */
function petals(x: Ctx, { w, h }: Stage, t: number): void {
  for (let i = 0; i < 64; i++) {
    const near = i % 8 === 0,
      X = (hash(i, 1) * (w + 40) + t * (near ? 46 : 16 + (i % 5) * 5) + sin(t * 1.3 + i) * 6) % (w + 40),
      Y = (hash(i, 2) * (h + 40) + t * (near ? 26 : 9 + (i % 4) * 4)) % (h + 40),
      f = floor(t * 5 + i) % 3,
      red = hash(i, 5) < 0.18;
    R(
      x,
      red ? '#7c1a28' : '#c98a9c',
      X - 20,
      Y - 20,
      near ? 4 : f ? 2 : 1,
      near ? (f ? 3 : 2) : f === 1 ? 2 : 1,
    );
    R(x, red ? '#e04c44' : '#ffe0e4', X - 20, Y - 20, near ? 2 : 1, 1);
  }
}
