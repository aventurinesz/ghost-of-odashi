import { cl, cos, hash, sin, type Ctx } from '../art/util';
import { audio } from '../audio/AudioDirector';
import { CUT_BACK, MOON } from '../pixel/moves';
import type { Light } from '../pixel/night';
import { person, type Pose } from '../pixel/people';
import { leafBurst, windAura, windCut, windMoon } from '../pixel/windblade';
import { allied, game } from '../state/game';
import { AIDS, AID_REST, mate, type Aid } from '../state/mate';
import { STORM_HIT, WIND_HIT, type Spot } from './blows';
import type { Player } from './Player';
import { walk } from './walk';
import { look, walker, type Walker } from './walker';

/*
 * A TROCA: quem joga sai de campo em folhas, Arashi entra, usa uma habilidade e devolve o lugar. São os mesmos golpes
 * da luta contra ele.
 */
/** LÂMINAS DE VENTO: quando saem os dois leques, em segundos, e quando ele vai embora */
const FANS = [0.3, 0.56];
const TURNS = [
  [-0.38, 0, 0.38],
  [-0.19, 0.19],
];
const WIND_LONG = 0.95;
const MOON_FAST = 300;
const MOON_LIFE = 0.85;
/** MIL FOLHAS: ele some, os cortes começam, ele volta, guarda a espada, tudo se abre e ele vai embora */
const STORM = { gone: 0.55, cuts: 0.75, back: 2.05, sheathe: 2.45, burst: 2.75, end: 3.35 };
const CUTS = 16;
/** até onde Mil Folhas alcança, e quanto o tempo dos inimigos fica devagar */
const STORM_WIDE = 230;
const CRAWL = 0.05;
/** até onde ele procura um inimigo para mirar */
const SEEK = 250;
/** depois da troca, quem joga ainda não apanha por este tempo, em segundos */
const GRACE = 0.45;
const CUT_SHOWN = 0.42;

/** segundos que faltam do descanso de cada habilidade: valem em qualquer lugar */
const rest: Record<Aid, number> = { wind: 0, storm: 0 };
export function readyMate(): void {
  rest.wind = rest.storm = 0;
  mate.set({ wind: 0, storm: 0 });
}

interface Blade extends Spot {
  dx: number;
  dy: number;
  t: number;
  seen: Set<object>;
}
interface Slash {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  t: number;
  seed: number;
}

export class Mate {
  /** a habilidade em andamento; undefined quando ele está fora de campo */
  private aid: Aid | undefined;
  private t = 0;
  private clock = 0;
  private step = 0;
  private grace = 0;
  private turn: [number, number] = [0, 1];
  private body: Walker = walker(0, 0, 'down');
  private blades: Blade[] = [];
  private cuts: Slash[] = [];
  private bursts: (Spot & { t: number })[] = [];
  private shade = 0;
  private flare = 0;

  constructor(private readonly p: Player) {
    mate.set({ out: false });
  }

  /** ele está em campo, no lugar de quem joga? */
  get out(): boolean {
    return this.aid !== undefined;
  }
  /** logo depois da troca, os golpes ainda passam direto */
  get shielded(): boolean {
    return this.out || this.grace > 0;
  }
  /** a velocidade do mundo em volta: na técnica final, quase tudo para */
  get flow(): number {
    return this.aid === 'storm' && this.t < STORM.burst ? CRAWL : 1;
  }

  update(dt: number, control: boolean): void {
    this.clock += dt;
    this.grace -= dt;
    this.flare = Math.max(0, this.flare - dt * 2.4);
    this.cuts = this.cuts.filter((c) => (c.t += dt / CUT_SHOWN) < 1);
    this.bursts = this.bursts.filter((b) => (b.t += dt / 0.55) < 1);
    for (const a of AIDS) {
      if (rest[a] <= 0) continue;
      rest[a] = Math.max(0, rest[a] - dt);
      /* o botão só se redesenha quando muda um pedacinho do círculo */
      const shown = Math.ceil((rest[a] / AID_REST[a]) * 60) / 60;
      if (mate.get()[a] !== shown) mate.set({ [a]: shown });
    }
    this.flying(dt, control);
    /* um roteiro começou: ele devolve o lugar na mesma hora */
    if (!control && this.out) this.back();
    this.shade = this.aid === 'storm' ? this.shade : Math.max(0, this.shade - dt * 2);
    if (this.aid) {
      this.t += dt;
      if (this.aid === 'wind') this.fanning();
      else this.storming();
    } else if (control) for (const a of AIDS) if (walk.wants(a, 320)) return this.call(a);
  }

  private call(aid: Aid): void {
    const { p } = this;
    if (!allied(game.get().quest) || p.rolling || p.tier > 0 || p.lying || p.sunk || p.vanish) return;
    const spot = walk.spot(aid);
    walk.done(aid);
    if (rest[aid] > 0) return audio.tired();
    this.turn = this.aimed(spot);
    rest[aid] = AID_REST[aid];
    const { x, y, facing } = p.body;
    this.body = walker(x, y, facing);
    this.aid = aid;
    this.t = this.step = 0;
    mate.set({ [aid]: 1, out: true });
    p.arts.settle();
    this.puff();
    audio.leaves();
    if (aid === 'storm') {
      audio.gather();
      game.set({ caption: 'Arte do vento: Mil Folhas', captionOn: true });
    }
  }
  /** o ponteiro do mouse ou, sem ele, o inimigo mais próximo */
  private aimed(spot: Spot | undefined): [number, number] {
    const { p } = this,
      { x, y } = p.body,
      near = p
        .targets()
        .map((o) => ({ dx: o.x - x, dy: o.y - y, far: Math.hypot(o.x - x, o.y - y) }))
        .filter((o) => o.far < SEEK && o.far > 4)
        .sort((a, b) => a.far - b.far)[0],
      ahead = p.toFace(spot);
    if (spot || !near) return ahead;
    const turn: [number, number] = [near.dx / near.far, near.dy / near.far];
    p.look(...turn);
    return turn;
  }
  private back(): void {
    const { p } = this;
    if (this.aid === 'storm') game.set({ captionOn: false });
    this.aid = undefined;
    this.grace = GRACE;
    this.puff();
    p.body.vx = p.body.vy = 0;
    mate.set({ out: false });
    audio.leaves();
  }
  private puff(): void {
    this.bursts.push({ x: this.body.x, y: this.body.y, t: 0 });
  }

  /* ---------- Lâminas de Vento ---------- */
  private fanning(): void {
    const { t, step, p } = this;
    if (step < FANS.length && t >= FANS[step]!) {
      const at = Math.atan2(this.turn[1], this.turn[0]),
        { x, y } = this.body;
      for (const a of TURNS[step]!)
        this.blades.push({ x, y, dx: cos(at + a), dy: sin(at + a), t: 0, seen: new Set() });
      this.step++;
      audio.moon();
      p.jolt(2.5, 0.18);
    }
    if (t >= WIND_LONG) this.back();
  }
  private flying(dt: number, control: boolean): void {
    const { p } = this;
    this.blades = this.blades.filter((b) => {
      b.t += dt;
      b.x += b.dx * MOON_FAST * dt;
      b.y += b.dy * MOON_FAST * 0.9 * dt;
      if (control && b.t < MOON_LIFE * 0.85) {
        const { x, y, dx, dy, seen } = b,
          spots = p.swat({ x, y, dx, dy, blow: WIND_HIT, strong: true, boost: 1, seen });
        if (spots.length) {
          p.flash(spots, dx, dy, true, 'katana');
          audio.knock(true);
        }
      }
      /* na parede, a lâmina se desfaz */
      if (p.hard(b.x, b.y)) b.t = Math.max(b.t, MOON_LIFE * 0.86);
      return b.t < MOON_LIFE;
    });
  }

  /* ---------- Mil Folhas ---------- */
  private storming(): void {
    const { t, p } = this,
      reached = (at: number, step: number) => {
        if (this.step !== step || t < at) return false;
        this.step++;
        return true;
      };
    this.shade = t < STORM.burst ? 0.74 * cl(t / STORM.gone) : 0.74 * cl(1 - (t - STORM.burst) * 2.2);
    if (reached(STORM.gone, 0)) {
      this.puff();
      audio.leaves();
    }
    for (let i = 0; i < CUTS; i++)
      if (reached(STORM.cuts + (i / CUTS) ** 0.85 * 1.05, 1 + i)) {
        this.cut(i);
        audio.slice(i % 2 === 0);
        p.jolt(2.2, 0.1);
      }
    if (reached(STORM.back, CUTS + 1)) {
      this.puff();
      this.body.facing = 'down';
    }
    if (reached(STORM.sheathe, CUTS + 2)) audio.sheathe();
    if (reached(STORM.burst, CUTS + 3)) {
      for (let i = 0; i < 11; i++) this.cut(i * 3 + 1);
      this.flare = 0.8;
      audio.storm();
      p.jolt(9, 0.8);
      const { x, y } = this.body,
        spots = p.swat({
          x,
          y,
          dx: 0,
          dy: 1,
          blow: { ...STORM_HIT, reach: STORM_WIDE },
          strong: true,
          boost: 1,
        });
      if (spots.length) p.flash(spots, 0, -1, true, 'katana');
    }
    if (t >= STORM.end) this.back();
  }
  /** um corte: passa por cima de um dos inimigos ou, sem nenhum, em volta dele */
  private cut(i: number): void {
    const { x, y } = this.body,
      near = this.p.targets().filter((o) => Math.hypot(o.x - x, o.y - y) < STORM_WIDE),
      o = near.length ? near[i % near.length]! : { x, y },
      wide = near.length ? 26 : 90,
      a = i * 2.4 + 0.35,
      X = o.x + (hash(i, 5) - 0.5) * wide,
      Y = o.y - 20 + (hash(i, 6) - 0.5) * wide * 0.7,
      long = 105 + hash(i, 7) * 50;
    this.cuts.push({
      ...{ x0: X - cos(a) * long, y0: Y - sin(a) * long * 0.62 },
      ...{ x1: X + cos(a) * long, y1: Y + sin(a) * long * 0.62 },
      t: 0,
      seed: i * 7 + 1,
    });
  }

  /* ---------- o desenho ---------- */
  private get punch(): Pose['punch'] {
    const { aid, t } = this;
    if (aid === 'wind') {
      const from = t >= FANS[1]! ? FANS[1]! : FANS[0]!;
      return { n: t >= FANS[1]! ? CUT_BACK : MOON, k: t < from ? 0 : cl(0.14 + (t - from) / 0.3) };
    }
    return t < STORM.gone ? { n: MOON, k: 0 } : undefined;
  }
  /** no lugar de quem joga, entre as outras pessoas e coisas */
  draw(x: Ctx): void {
    const { aid, t, body: b } = this;
    if (aid === 'storm' && t > STORM.gone && t < STORM.back) return;
    x.globalAlpha = cl(t / 0.12);
    person(x, 'veteran', b.x, b.y, { ...look(b), t: this.clock, weapon: 'katana', punch: this.punch });
    x.globalAlpha = 1;
  }
  lights(): Light[] {
    const { x, y } = this.body,
      out: Light[] = [];
    if (this.aid) out.push([x, y - 20, 90, 0.8]);
    for (const b of this.blades) out.push([b.x, b.y - 14, 64, 0.8]);
    for (const c of this.cuts) out.push([(c.x0 + c.x1) / 2, (c.y0 + c.y1) / 2, 130, 0.8 * (1 - c.t)]);
    return out;
  }
  /** vento, cortes e folhas, por cima da noite */
  over(x: Ctx): void {
    const { aid, t, body: b, clock } = this,
      { cam } = this.p,
      cover = (rgb: string, a: number) => {
        if (a <= 0.01) return;
        x.fillStyle = `rgba(${rgb},${a.toFixed(3)})`;
        x.fillRect(cam.x - 900, cam.y - 700, 1800, 1400);
      };
    cover('3,10,14', this.shade);
    if (aid && !(aid === 'storm' && t > STORM.gone && t < STORM.back)) {
      /* no escuro, só ele continua visível */
      if (this.shade > 0.05) this.draw(x);
      windAura(x, b.x, b.y, clock, cl(t / 0.2));
    }
    for (const m of this.blades) windMoon(x, m.x, m.y - 16, m.dx, m.dy, m.t / MOON_LIFE, clock);
    for (const c of this.cuts) windCut(x, c.x0, c.y0, c.x1, c.y1, c.t + 0.01, c.seed);
    for (const p of this.bursts) leafBurst(x, p.x, p.y, p.t);
    cover('224,255,240', this.flare * 0.8);
  }
}
