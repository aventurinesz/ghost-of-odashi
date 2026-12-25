import type { Ctx } from '../art/util';
import { audio } from '../audio/AudioDirector';
import { mendRise, ray, rayCharge, tide, veil, veilBreak } from '../pixel/lightArts';
import type { Light } from '../pixel/night';
import { game, mastered } from '../state/game';
import { REST, TIDE_HEAL, VEIL_TIME, light, radiance, veilHits, type Art } from '../state/light';
import { worth } from '../state/stats';
import { mend, spend } from '../state/vitals';
import { LANCE_HIT, TIDE_HIT, VEIL_HIT, type Spot } from './blows';
import type { Player } from './Player';
import { walk } from './walk';

/*
 * AS HABILIDADES DE LUZ em ação: uma de cada vez, a que estiver escolhida. Os valores ficam em state/light.ts
 * e o dano, em blows.ts.
 */
/** tempos, em segundos: a palma junta a luz, o raio aparece, a onda corre, a vida volta, o véu se desfaz */
const CHARGE = 0.2;
const RAY = 0.55;
const TIDE = 0.7;
const MEND = 1;
const BREAK = 0.5;
/** quanto tempo o braço fica erguido */
const POSE = 0.42;
/** até onde vai o raio, e a distância entre os pontos em que ele fere */
const RAY_LONG = 250;
const RAY_STEP = 24;
const TIDE_WIDE = 104;
/** depois de segurar um golpe, o véu dá este tempo antes de contar outro */
const GRACE = 0.4;

/** segundos até poder usar de novo, e quanto era ao todo: vale para as três, em qualquer lugar */
let rest = 0;
let full = 1;
/** pronta outra vez, como ao começar uma luta */
export function readyArts(): void {
  rest = 0;
  light.set({ rest: 0 });
}

export class Radiance {
  private t = 0;
  private cast = 9;
  private dome: { t: number; hits: number } | undefined;
  private struck: { turn: number; t: number } | undefined;
  private broken: (Spot & { t: number }) | undefined;
  private grace = 0;
  private pulse = false;
  private beam: (Spot & { dx: number; dy: number; t: number; long: number }) | undefined;
  private wave: (Spot & { t: number; seen: Set<object>; healed: number }) | undefined;
  private healing = 9;

  constructor(private readonly p: Player) {}

  /** o braço está erguido, soltando a luz? De 0 a 1 */
  get pose(): number | undefined {
    return this.cast < POSE ? Math.min(1, this.cast / 0.1) : undefined;
  }

  update(dt: number, control: boolean): void {
    this.t += dt;
    this.cast += dt;
    this.grace -= dt;
    this.healing += dt / MEND;
    this.tick(dt);
    if (this.struck && (this.struck.t += dt / 0.45) >= 1) this.struck = undefined;
    if (this.broken && (this.broken.t += dt / BREAK) >= 1) this.broken = undefined;
    if (this.dome && (this.dome.t += dt) >= VEIL_TIME) this.shatter();
    if (this.pulse) {
      /* quem bateu no véu é empurrado */
      this.pulse = false;
      const { x, y } = this.p.body;
      if (control) this.p.swat({ x, y, dx: 0, dy: 0, blow: VEIL_HIT, strong: true, boost: 1 });
    }
    this.shooting(dt, control);
    this.flowing(dt, control);
    if (control && !this.p.mate.out && walk.wants('light', 320)) this.use();
  }
  private tick(dt: number): void {
    if (rest <= 0) return;
    rest = Math.max(0, rest - dt);
    /* o botão só se redesenha quando muda um pedacinho do círculo */
    const shown = Math.ceil((rest / full) * 40) / 40;
    if (light.get().rest !== shown) light.set({ rest: shown });
  }

  private use(): void {
    const { p } = this;
    if (!mastered(game.get().quest) || !p.radiant || p.wrapped || p.rolling || p.tier > 0) return;
    const spot = walk.spot('light');
    walk.done('light');
    if (rest > 0 || !spend('light')) return audio.tired();
    const { art } = light.get();
    rest = full = REST[art];
    light.set({ rest: 1 });
    this.release(art, spot);
  }
  /** a luz sai; num roteiro, é só para ver, sem gastar nem ferir */
  release(art: Art, spot?: Spot): void {
    const { p } = this,
      { x, y } = p.body;
    this.cast = 0;
    const [dx, dy] = p.toFace(spot);
    if (art === 'veil') {
      this.dome = { t: 0, hits: veilHits() };
      audio.veil();
    } else if (art === 'lance') {
      this.beam = { x, y, dx, dy, t: -CHARGE, long: 0 };
      audio.ray();
    } else {
      this.wave = { x, y, t: 0, seen: new Set(), healed: 0 };
      this.heal(TIDE_HEAL.cast);
      audio.tide();
      p.jolt(3, 0.35);
    }
  }

  /** o raio sai de uma vez, para na primeira parede e fere cada um uma vez só */
  private shooting(dt: number, control: boolean): void {
    const b = this.beam;
    if (!b) return;
    const before = b.t;
    b.t += dt;
    if (before < 0 && b.t >= 0) {
      const seen = new Set<object>(),
        { p } = this;
      b.x = p.body.x;
      b.y = p.body.y;
      for (b.long = RAY_STEP; b.long < RAY_LONG; b.long += RAY_STEP) {
        const x = b.x + b.dx * b.long,
          y = b.y + b.dy * b.long * 0.92;
        if (control) {
          const spots = p.swat({ x, y, dx: b.dx, dy: b.dy, blow: LANCE_HIT, strong: true, boost: 1, seen });
          if (spots.length) {
            p.flash(spots, b.dx, b.dy, true, 'katana');
            audio.knock(true);
          }
        }
        if (b.long > RAY_STEP && p.hard(x, y)) break;
      }
      p.body.vx -= b.dx * 120;
      p.body.vy -= b.dy * 90;
      p.jolt(6, 0.4);
    }
    if (b.t > RAY) this.beam = undefined;
  }

  /** a onda cresce, fere quem ela alcança e devolve um pouco de vida por cada um */
  private flowing(dt: number, control: boolean): void {
    const w = this.wave;
    if (!w) return;
    w.t += dt / TIDE;
    if (w.t >= 1) return void (this.wave = undefined);
    if (!control) return;
    const reach = 14 + (TIDE_WIDE - 14) * (1 - (1 - Math.min(1, w.t * 1.35)) ** 3),
      spots = this.p.swat({
        ...{ x: w.x, y: w.y, dx: 0, dy: 0, strong: true, boost: 1, seen: w.seen },
        blow: { ...TIDE_HIT, reach },
      });
    if (!spots.length) return;
    this.p.flash(spots, 0, -1, true, undefined);
    audio.knock(true);
    /* muita gente em volta não vira vida sem fim */
    const more = Math.min(spots.length, 5 - w.healed);
    w.healed += more;
    if (more > 0) this.heal(TIDE_HEAL.each * more);
  }
  private heal(percent: number): void {
    this.healing = 0;
    mend((worth('life') * percent * radiance()) / 100);
  }

  /** um golpe chegou: o véu o segura? */
  guard(from: Spot): boolean {
    if (this.grace > 0 || this.p.mate.shielded) return true;
    if (!this.dome) return false;
    const { x, y } = this.p.body;
    this.grace = GRACE;
    this.pulse = true;
    this.struck = { turn: Math.atan2(from.y - y, from.x - x), t: 0 };
    this.p.jolt(2.5, 0.2);
    audio.guard();
    if (--this.dome.hits <= 0) this.shatter();
    return true;
  }
  /** a luta acabou: o véu se recolhe */
  settle(): void {
    this.dome = undefined;
  }
  private shatter(): void {
    const { x, y } = this.p.body;
    this.dome = undefined;
    this.broken = { x, y, t: 0 };
    audio.shatter();
  }

  /** luz que as habilidades espalham pela noite */
  lights(): Light[] {
    const { x, y } = this.p.body,
      { beam: b, wave: w } = this,
      out: Light[] = [];
    if (this.dome) out.push([x, y - 20, 90, 0.7]);
    if (w) out.push([w.x, w.y - 8, 190, 0.9 * (1 - w.t)]);
    if (b && b.t > 0)
      for (let r = 0; r < b.long; r += 60)
        out.push([b.x + b.dx * r, b.y - 20 + b.dy * r * 0.92, 90, 0.9 * (1 - b.t / RAY)]);
    return out;
  }
  draw(x: Ctx): void {
    const { p, dome, beam: b, wave: w, broken, struck, t } = this,
      { x: X, y: Y } = p.body;
    if (w) tide(x, w.x, w.y, TIDE_WIDE, w.t);
    if (this.healing < 1) mendRise(x, X, Y, this.healing);
    if (dome)
      veil(
        x,
        X,
        Y,
        Math.min(1, dome.t / 0.22),
        1 - dome.t / VEIL_TIME,
        t,
        struck && { turn: struck.turn, u: struck.t },
      );
    if (broken) veilBreak(x, broken.x, broken.y, broken.t);
    if (!b) return;
    if (b.t < 0) rayCharge(x, X + b.dx * 16, Y - 22 + b.dy * 10, 1 + b.t / CHARGE, t);
    else ray(x, b.x + b.dx * 14, b.y - 22 + b.dy * 10, b.dx, b.dy, b.long, b.t / RAY + 0.001);
  }
}
