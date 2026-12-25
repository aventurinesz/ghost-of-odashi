import { TAU, cl, cos, floor, hash, sin, type Ctx } from '../art/util';
import { audio } from '../audio/AudioDirector';
import { SOUL, dot, ease, enso, rgba, sparks } from '../pixel/brush';
import { glow } from '../pixel/draw';
import { tide } from '../pixel/lightArts';
import { game } from '../state/game';
import { wait, type Script } from './stage';
import { walk } from './walk';

/*
 * A MEDITAÇÃO: um círculo de luz cresce e encolhe com a respiração. Quem joga aperta quando ele encontra o traço de
 * tinta. Quanto mais certo, mais harmonia. Mude aqui a dificuldade.
 */
const BREATHS = 6;
/** o traço fica neste raio ao inspirar e ao expirar; o círculo parte destes outros */
const IN = { from: 10, goal: 58 };
const OUT = { from: 84, goal: 30 };
/** velocidade do círculo, em pontos por segundo, e quanto acelera a cada respiração */
const PACE = 20;
const HASTE = 2.4;
/** folga, em pontos, para um acerto perfeito e para um bom */
const PERFECT = 3.6;
const GOOD = 9;
/** harmonia de cada acerto, e o prêmio de quem não erra nenhum */
const POINTS = { perfect: 3, good: 2, miss: 0 };
const WHOLE = 4;

type Mark = keyof typeof POINTS;
const WORDS: Record<Mark, string> = {
  perfect: 'Em perfeita harmonia',
  good: 'A luz se acalma',
  miss: 'A mente se distraiu...',
};

/** uma pétala que aponta para fora: cheia por dentro, com a borda e a nervura claras */
function petal(x: Ctx, X: number, Y: number, a: number, lit: number): void {
  const long = 30,
    c = cos(a),
    s = sin(a);
  for (let r = 0; r <= long; r++) {
    const u = r / long,
      half = 9.5 * sin(Math.PI * u ** 0.75) * (1 - u * 0.25);
    for (let q = -Math.ceil(half); q <= half; q++) {
      const edge = half - Math.abs(q) < 1.5,
        vein = Math.abs(q) < 1 && u > 0.12 && u < 0.8,
        shine = edge ? 1 : vein ? 0.7 : 0.26 + 0.4 * u * lit;
      dot(
        x,
        rgba(edge && lit > 0.5 ? SOUL[0] : SOUL[edge || vein ? 1 : 2], lit * shine),
        X + c * (r - long / 2) - s * q,
        Y + s * (r - long / 2) + c * q,
        1,
      );
    }
  }
}

export class Meditation {
  /** harmonia juntada até aqui */
  score = 0;
  /** quanto o mundo em volta já se apagou, de 0 a 1 */
  hush = 0;
  private t = 0;
  private marks: Mark[] = [];
  private ring: { r: number; goal: number } | undefined;
  private pulse: { r: number; t: number; mark: Mark } | undefined;
  private bloom = 9;

  /** respira até o fim, ou até quem joga desistir; tell: aviso na tela */
  *run(tell: (text: string, seconds: number) => void): Script {
    this.score = 0;
    this.marks = [];
    yield* wait(1.2, (u) => (this.hush = u));
    for (let i = 0; i < BREATHS && game.get().breathing; i++) {
      const { from, goal } = i % 2 ? OUT : IN,
        way = Math.sign(goal - from),
        ring = (this.ring = { r: from, goal });
      let mark: Mark | undefined;
      audio.breath(i % 2 === 1);
      walk.done('talk');
      while (!mark && game.get().breathing) {
        ring.r += way * (PACE + HASTE * i) * (yield);
        const off = (ring.r - goal) * way;
        if (walk.wants('talk', 140)) {
          walk.done('talk');
          /* muito cedo ainda não conta: evita perder a respiração por um toque sem querer */
          if (off > -22)
            mark = Math.abs(off) <= PERFECT ? 'perfect' : Math.abs(off) <= GOOD ? 'good' : 'miss';
        } else if (off > GOOD) mark = 'miss';
      }
      if (!mark) break;
      this.marks.push(mark);
      this.score += POINTS[mark];
      this.pulse = { r: ring.r, t: 0, mark };
      this.ring = undefined;
      if (mark === 'miss') audio.tired();
      else audio.chime(this.marks.filter((m) => m !== 'miss').length, mark === 'perfect');
      tell(WORDS[mark], 1);
      yield* wait(0.65);
    }
    this.ring = undefined;
    if (this.marks.length === BREATHS && !this.marks.includes('miss')) this.score += WHOLE;
  }
  /** a respiração chegou ao fim, sem desistir? */
  get whole(): boolean {
    return this.marks.length === BREATHS;
  }
  /** a luz se abre: subiu de nível */
  flourish(): void {
    this.bloom = 0;
  }
  *wake(): Script {
    const from = this.hush;
    yield* wait(1, (u) => (this.hush = from * (1 - u)));
  }

  update(dt: number): void {
    this.t += dt;
    this.bloom += dt / 1.2;
    if (this.pulse && (this.pulse.t += dt / 0.8) >= 1) this.pulse = undefined;
  }

  /** (X, Y): os pés de quem medita; w e h: tamanho da vista */
  draw(x: Ctx, X: number, Y: number, w: number, h: number): void {
    const { hush, t, ring, pulse, marks } = this,
      C = Y - 17;
    if (hush > 0) {
      x.fillStyle = `rgba(4,6,20,${(0.62 * hush).toFixed(3)})`;
      x.fillRect(X - w, Y - h, w * 2, h * 2);
      glow(x, X, C, 110, '46,110,230', 0.5 * hush);
      /* pontos de luz que sobem devagar */
      for (let i = 0; i < 60; i++) {
        const v = (t * (0.05 + hash(i, 1) * 0.07) + hash(i, 2)) % 1,
          a = hash(i, 3) * TAU,
          r = 20 + hash(i, 4) * 130;
        dot(
          x,
          rgba(SOUL[i % 3 ? 1 : 0], hush * sin(v * Math.PI) * (0.4 + 0.6 * hash(i, floor(t * 5)))),
          X + cos(a) * r + sin(t + i) * 5,
          Y + sin(a) * r * 0.6 - v * 70 + 20,
          i % 5 ? 1 : 2,
        );
      }
      /* a flor de lótus: uma pétala para cada respiração; as que deram certo ficam acesas */
      for (let i = 0; i < BREATHS; i++) {
        const mark = marks[i],
          a = -Math.PI / 2 + (i / BREATHS) * TAU,
          lit = mark === 'perfect' ? 1 : mark === 'good' ? 0.66 : 0.17,
          px = X + cos(a) * 98,
          py = C + sin(a) * 74;
        if (mark && mark !== 'miss') glow(x, px, py, 24, '92,170,255', 0.6 * lit * hush);
        petal(x, px, py, a, (lit + (mark ? 0.06 * sin(t * 3 + i) : 0)) * hush);
      }
    }
    if (ring) {
      /* o traço de tinta, parado, e o círculo que respira */
      enso(x, X, C, ring.goal, 1, SOUL, 0.7, 5, 1);
      const near = cl(1 - Math.abs(ring.r - ring.goal) / 14);
      glow(x, X, C, ring.r + 20, '86,164,255', 0.24 + 0.4 * near);
      this.circle(x, X, C, ring.r, 0.75 + 0.25 * near, near > 0.6 ? 2 : 1);
      this.circle(x, X, C, ring.r - 2, 0.35, 1);
    }
    if (pulse) {
      const { r, t: u, mark } = pulse,
        k = 1 - u;
      if (mark === 'miss') this.circle(x, X, C + u * 8, r, 0.4 * k, 1);
      else {
        const more = mark === 'perfect' ? 1 : 0.55;
        glow(x, X, C, r + 50, '140,206,255', 0.7 * k * more);
        this.circle(x, X, C, r + 34 * ease(u), k, 2);
        this.circle(x, X, C, r + 16 * ease(u), k * 0.7, 1);
        sparks(x, X, C, 0, TAU, floor(30 * more), r + 50, u, SOUL, 6, 3);
      }
    }
    if (this.bloom < 1) {
      tide(x, X, Y, 120, this.bloom);
      const k = sin(cl(this.bloom * 1.3) * Math.PI);
      for (let j = 0; j < 150; j += 2)
        for (const s of [-1, 1])
          dot(
            x,
            rgba(SOUL[j % 6 ? 1 : 0], k * (1 - j / 150)),
            X + s * (8 + 5 * sin(j * 0.09 - t * 14)) * (0.4 + k),
            Y - j,
            2,
          );
      glow(x, X, Y - 50, 90, '120,196,255', 0.7 * k);
    }
  }
  private circle(x: Ctx, X: number, Y: number, r: number, a: number, s: number): void {
    if (r <= 1) return;
    const n = Math.ceil(r * TAU * (s > 1 ? 0.7 : 1));
    for (let i = 0; i < n; i++) {
      const q = (i / n) * TAU,
        wave = r + sin(q * 5 + this.t * 2) * 0.9;
      dot(
        x,
        rgba(SOUL[hash(i, 3) > 0.3 ? 0 : 1], a * (0.7 + 0.3 * sin(q * 3 - this.t * 3))),
        X + cos(q) * wave,
        Y + sin(q) * wave,
        s,
      );
    }
  }
}
