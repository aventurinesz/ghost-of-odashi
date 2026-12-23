import { H, W } from '../art/surface';
import { cl, lerp, type Ctx } from '../art/util';
import { audio } from '../audio/AudioDirector';
import { R, type View } from '../pixel/draw';
import { HEAVY, person, type Facing } from '../pixel/people';
import { game } from '../state/game';
import { walk, type Act } from './walk';
import { look, steer, walker, type IsFree, type Walker } from './walker';

/** velocidade, em pontos por segundo, e pontos andados a cada quadro da animação */
export const HERO_SPEED = 104;
export const HERO_PACE = 1.8;
/** ESQUIVA (rolamento): duração, descanso até a próxima (segundos) e velocidade no começo e no fim */
const DODGE_TIME = 0.5;
const DODGE_REST = 0.25;
const DODGE_FAST = 250;
const DODGE_SLOW = 104;
/** quanto tempo o rastro fica na tela */
const TRAIL = 0.16;

/** SALTO: duração (segundos) e altura (pontos) */
const JUMP_TIME = 0.52;
const JUMP_HIGH = 24;
/** SOCOS: duração de cada golpe da sequência, impulso para a frente e tempo para emendar o próximo */
const PUNCH_TIME = [0.27, 0.27, 0.4, 0.72, 0.7, 0.86, 0.82];
const PUNCH_STEP = [60, 70, 130];
const PUNCH_CHAIN = 0.35;
/**
 * ATAQUES FORTES: começam nesta posição da lista acima e saem por sorteio.
 * Na ordem: soco carregado, chute frontal, chute giratório e martelo.
 */
const STRONG = 3;
const STRONG_STEP = [260, 230, 200, 170];
const SHAKE = [3, 2.5, 2.5, 5];
/** instante em que o golpe dispara, em segundos */
const strongAt = (n: number) => PUNCH_TIME[n]! * HEAVY;

/**
 * DIREÇÃO DO GOLPE: qualquer ângulo. O desenho usa dezesseis: o lado para onde o corpo olha e quanto o
 * braço ou a perna se inclina a partir dele, em passos de 22,5 graus.
 */
function pose(dx: number, dy: number): { facing: Facing; tilt: number } {
  const i = (Math.round((Math.atan2(dy, dx) / Math.PI) * 8) + 16) % 16;
  if (i <= 2 || i >= 14) return { facing: 'right', tilt: i > 8 ? i - 16 : i };
  if (i >= 6 && i <= 10) return { facing: 'left', tilt: 8 - i };
  return i < 8 ? { facing: 'down', tilt: 4 - i } : { facing: 'up', tilt: i - 12 };
}

interface Dodge {
  /** segundos desde o começo */
  t: number;
  dx: number;
  dy: number;
  /** de onde partiu, para a poeira */
  x: number;
  y: number;
}
interface Echo {
  x: number;
  y: number;
  facing: Facing;
  roll: number;
  at: number;
}

/** Quem joga: anda, salta, rola e bate do mesmo jeito em qualquer lugar. A câmera vai junto. */
export class Player {
  readonly body: Walker;
  readonly cam: { x: number; y: number; vx: number; vy: number };
  private t = 0;
  /** a última esquiva; continua guardada até a poeira baixar */
  private dodge: Dodge | undefined;
  private trail: Echo[] = [];
  /** segundos desde que saiu do chão; -1 com os pés nele */
  private air = -1;
  /** segundos desde a última aterrissagem */
  private landed = 9;
  /** golpe atual ou o último dado, com o tempo desde o começo */
  private blow = { n: 2, t: 9, dx: 0, dy: 1, tilt: 0 };
  /** o que a tela mostra, para saber para onde o mouse aponta */
  private shown = { ox: 0, oy: 0, scale: 1 };
  /** o que é duro o bastante para um golpe bater e soltar lascas */
  hard: IsFree = () => false;
  /** último golpe que acertou algo duro */
  private knock = { x: 0, y: 0, at: -9, strong: false };
  /** qual pé tocou o chão por último */
  private foot = 0;
  /** último ataque forte sorteado */
  private lastStrong = -1;

  constructor(
    x: number,
    y: number,
    facing: Facing,
    private readonly isFree: IsFree,
    cam = { x, y: y - 20 },
  ) {
    this.body = walker(x, y, facing);
    this.cam = { ...cam, vx: 0, vy: 0 };
  }

  /** põe quem joga, e a câmera, num lugar do mapa */
  place(x: number, y: number): void {
    Object.assign(this.body, { x, y, vx: 0, vy: 0 });
    Object.assign(this.cam, { x, y: y - 20, vx: 0, vy: 0 });
  }

  /** no meio de um salto, rolamento ou golpe */
  get busy(): boolean {
    return this.hitting || this.air >= 0 || (!!this.dodge && this.dodge.t < DODGE_TIME);
  }

  /** control: false quando os comandos não valem, como durante uma conversa */
  update(dt: number, control: boolean): void {
    this.t += dt;
    const h = this.body,
      go = (x: number, y: number) => steer(h, x, y, dt, HERO_SPEED, HERO_PACE, this.isFree);
    if (!control) {
      const { facing } = h;
      this.landed += dt;
      this.blow.t += dt;
      if (this.dodge) this.dodge.t += dt;
      go(0, 0);
      h.facing = facing;
      return;
    }
    this.jumping(dt);
    if (this.dodging(dt)) return;
    this.punching(dt);
    const { x: dx, y: dy } = walk,
      n = Math.hypot(dx, dy) || 1,
      busy = this.hitting,
      /* batendo no chão, os pés quase não saem do lugar */
      speed = HERO_SPEED * (this.heavy ? 0 : busy && this.air < 0 ? 0.2 : 1),
      { facing } = h;
    go((dx / n) * speed, (dy / n) * speed);
    this.treading();
    if (busy) {
      /* não vira no meio do golpe */
      h.facing = facing;
      h.turn = 0;
    }
  }

  /** anda em linha reta até um ponto, sem escolha de quem joga; true ao chegar */
  goTo(x: number, y: number, dt: number, speed: number): boolean {
    this.t += dt;
    this.landed += dt;
    this.blow.t += dt;
    const h = this.body,
      left = Math.hypot(x - h.x, y - h.y);
    if (left <= speed * dt) {
      h.x = x;
      h.y = y;
      return true;
    }
    h.vx = ((x - h.x) / left) * speed;
    h.vy = ((y - h.y) / left) * speed;
    steer(h, h.vx, h.vy, dt, HERO_SPEED, HERO_PACE);
    return false;
  }

  /** a câmera desliza e olha um pouco adiante de quem anda */
  follow(dt: number, aim?: { x: number; y: number }): void {
    const { cam, body: h } = this,
      pull = 4.6,
      x = aim?.x ?? h.x + h.vx * 0.42,
      y = aim?.y ?? h.y - 20 + h.vy * 0.36;
    cam.vx += ((x - cam.x) * pull - 2 * cam.vx) * pull * dt;
    cam.vy += ((y - cam.y) * pull - 2 * cam.vy) * pull * dt;
    cam.x += cam.vx * dt;
    cam.y += cam.vy * dt;
  }

  /** segundos desde o impacto do ataque forte; negativo quando não houve */
  private get since(): number {
    return this.blow.n >= STRONG ? this.blow.t - strongAt(this.blow.n) : -1;
  }

  /** canto do mapa que aparece no alto da tela, à esquerda */
  frame(v: View, map: { w: number; h: number }): { ox: number; oy: number } {
    const { body: h, since } = this,
      q = (n: number) => Math.round(n * v.scale) / v.scale,
      /* em telas maiores que o mapa, ele fica no centro */
      axis = (c: number, view: number, size: number) =>
        view >= size ? (size - view) >> 1 : q(cl(c - view / 2, 0, size - view)),
      /* arredonda junto com a pessoa, para ela não tremer na tela */
      snap = (c: number, a: number) => q(a) - q(a - c),
      /* tremor curto no impacto do ataque forte */
      quake = since > 0 && since < 0.22 ? SHAKE[this.blow.n - STRONG]! * (1 - since / 0.22) : 0;
    const ox = axis(snap(this.cam.x, h.x) + quake * Math.sin(since * 95), v.w, map.w),
      oy = axis(snap(this.cam.y, h.y) + quake * 0.6 * Math.cos(since * 80), v.h, map.h);
    this.shown = { ox, oy, scale: v.scale };
    return { ox, oy };
  }

  private get hitting(): boolean {
    return this.blow.t < PUNCH_TIME[this.blow.n]!;
  }

  private get heavy(): boolean {
    return this.hitting && this.blow.n >= STRONG;
  }

  /** para onde a criança olha, como direção no chão */
  private ahead(): [number, number] {
    const f = this.body.facing;
    return [Number(f === 'right') - Number(f === 'left'), Number(f === 'down') - Number(f === 'up')];
  }

  /** para onde o golpe vai: o ponteiro do mouse, as teclas de andar ou, parado, para onde se olha */
  private aim(act: Act): [number, number] {
    const spot = walk.spot(act),
      { ox, oy, scale } = this.shown;
    let { x: dx, y: dy } = walk;
    if (spot) {
      /* mede a partir do meio do corpo */
      const a = (spot.x / window.innerWidth) * (W / scale) + ox - this.body.x,
        b = (spot.y / window.innerHeight) * (H / scale) + oy - (this.body.y - 18);
      if (Math.hypot(a, b) > 6) [dx, dy] = [a, b];
    }
    if (!dx && !dy) return this.ahead();
    const n = Math.hypot(dx, dy);
    return [dx / n, dy / n];
  }

  /** som de cada passo: são dois por passada */
  private treading(): void {
    const { body: h } = this,
      foot = Math.floor(h.step / 12);
    if (h.moving && h.pace > 0.3 && this.air < 0 && foot !== this.foot) audio.step();
    this.foot = foot;
  }

  /** o golpe chegou ao fim do braço: acertou algo? */
  private strike(strong: boolean): void {
    const { dx, dy } = this.blow,
      { x, y } = this.body,
      far = [12, 20, strong ? 28 : 22].find((d) => this.hard(x + dx * d, y + dy * d * 0.8));
    if (far === undefined) return;
    this.knock = {
      x: x + dx * (far + 4),
      y: y - lerp(20, dy < 0 ? 26 : 8, Math.abs(dy)),
      at: this.t,
      strong,
    };
    audio.knock(strong);
  }

  private jumping(dt: number): void {
    this.landed += dt;
    if (this.air >= 0) {
      this.air += dt;
      if (this.air >= JUMP_TIME) {
        this.air = -1;
        this.landed = 0;
        audio.land();
      }
    }
    const rolling = this.dodge && this.dodge.t < DODGE_TIME;
    if (this.air < 0 && !rolling && !this.heavy && walk.wants('jump')) {
      walk.done('jump');
      this.air = 0;
      audio.jump();
    }
  }

  /** sorteia um ataque forte, sem repetir o que acabou de sair */
  private drawStrong(): number {
    const kinds = STRONG_STEP.map((_, i) => STRONG + i).filter((n) => n !== this.lastStrong);
    return (this.lastStrong = kinds[Math.floor(Math.random() * kinds.length)]!);
  }

  private punching(dt: number): void {
    const b = this.blow,
      h = this.body;
    const before = b.t;
    b.t += dt;
    if (b.n >= STRONG && before < strongAt(b.n) && b.t >= strongAt(b.n)) {
      /* o golpe dispara e leva o corpo junto */
      const { dx, dy } = b;
      h.vx += dx * STRONG_STEP[b.n - STRONG]!;
      h.vy += dy * STRONG_STEP[b.n - STRONG]!;
      audio.strong(b.n - STRONG);
      this.strike(true);
    }
    const reach = PUNCH_TIME[b.n]! * 0.34;
    if (b.n < STRONG && before < reach && b.t >= reach) this.strike(false);
    /* o ataque forte precisa dos pés no chão */
    const strong = walk.wants('strong') && this.air < 0;
    if (this.hitting || (!strong && !walk.wants('punch'))) return;
    const [dx, dy] = this.aim(strong ? 'strong' : 'punch'),
      { facing, tilt } = pose(dx, dy);
    walk.done('punch');
    if (strong) walk.done('strong');
    /* emendando os golpes: esquerda, direita e o último de baixo para cima */
    const n = strong ? this.drawStrong() : b.n < 2 && b.t < PUNCH_TIME[b.n]! + PUNCH_CHAIN ? b.n + 1 : 0;
    this.blow = { n, t: 0, dx, dy, tilt };
    h.facing = facing;
    h.turn = 0;
    if (strong) return;
    h.vx += dx * PUNCH_STEP[n]!;
    h.vy += dy * PUNCH_STEP[n]!;
    audio.punch(n);
  }

  /** começa ou continua a esquiva; false quando ela não está acontecendo */
  private dodging(dt: number): boolean {
    const h = this.body;
    if (this.dodge) this.dodge.t += dt;
    /* com a sacola nas costas não dá para rolar */
    const loaded = game.get().quest === 'carry';
    if (
      !loaded &&
      walk.wants('dodge') &&
      this.air < 0 &&
      (!this.dodge || this.dodge.t > DODGE_TIME + DODGE_REST)
    ) {
      walk.done('dodge');
      this.blow.t = 9;
      /* vai para onde se está andando; parado, vai para onde se está olhando */
      let { x: dx, y: dy } = walk;
      if (!dx && !dy) [dx, dy] = this.ahead();
      const n = Math.hypot(dx, dy);
      this.dodge = { t: 0, dx: dx / n, dy: dy / n, x: h.x, y: h.y };
      h.facing = dx ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
      h.turn = 0;
      audio.dodge();
    }
    const d = this.dodge;
    if (!d || d.t >= DODGE_TIME) return false;
    const u = d.t / DODGE_TIME,
      v = lerp(DODGE_FAST, DODGE_SLOW, u * u);
    h.vx = d.dx * v;
    h.vy = d.dy * v;
    if (this.isFree(h.x + h.vx * dt, h.y)) h.x += h.vx * dt;
    else h.vx = 0;
    if (this.isFree(h.x, h.y + h.vy * dt)) h.y += h.vy * dt;
    else h.vy = 0;
    h.moving = true;
    h.pace = 1;
    h.step = 0;
    const last = this.trail.at(-1);
    if (!last || this.t - last.at > 0.05)
      this.trail.push({ x: h.x, y: h.y, facing: h.facing, roll: u, at: this.t });
    return true;
  }

  draw(x: Ctx, talking = false): void {
    const { t, body: h, since } = this,
      who = game.get().hero;
    const d = this.dodge,
      roll = d && d.t < DODGE_TIME ? d.t / DODGE_TIME : undefined;
    /* rastro que se apaga */
    this.trail = this.trail.filter((e) => t - e.at < TRAIL);
    for (const e of this.trail) {
      x.globalAlpha = 0.32 * (1 - (t - e.at) / TRAIL);
      person(x, who, e.x, e.y, { facing: e.facing, roll: e.roll, t, ghost: true });
    }
    x.globalAlpha = 1;
    /* poeira levantada no impulso */
    if (d && d.t < 0.5)
      for (let i = 0; i < 9; i++) {
        const u = d.t / 0.5,
          far = (6 + (i % 4) * 5) * (1 - (1 - u) ** 2),
          a = (i / 9) * Math.PI * 2,
          size = 2 + ((i + 1) % 3);
        R(
          x,
          `rgba(255,240,214,${(0.5 * (1 - u)).toFixed(2)})`,
          d.x - d.dx * far + Math.cos(a) * far * 0.7,
          d.y - 2 - d.dy * far * 0.5 + Math.sin(a) * far * 0.3 - u * 5,
          size,
          size,
        );
      }
    const u = this.air / JUMP_TIME,
      z = this.air >= 0 ? 4 * JUMP_HIGH * u * (1 - u) : 0,
      { n, t: spent, tilt } = this.blow;
    /* poeira que o ataque forte levanta atrás dos pés */
    if (since > 0 && since < 0.45) {
      const { dx, dy } = this.blow,
        k = since / 0.45,
        far = 1 - (1 - k) ** 2;
      for (let i = 0; i < 10; i++) {
        const side = (i % 5) - 2,
          back = 6 + far * (10 + (i % 3) * 7);
        R(
          x,
          `rgba(255,240,214,${(0.55 * (1 - k)).toFixed(2)})`,
          h.x - dx * back - dy * side * (4 + far * 3),
          h.y - 2 - dy * back * 0.6 + dx * side * 2 - k * (3 + (i % 4) * 2),
          2 + (i % 2),
          2 + (i % 2),
        );
      }
    }
    /* poeira ao tocar o chão */
    if (this.landed < 0.35)
      for (let i = 0; i < 8; i++) {
        const k = this.landed / 0.35,
          s = i < 4 ? -1 : 1;
        R(
          x,
          `rgba(255,240,214,${(0.5 * (1 - k)).toFixed(2)})`,
          h.x + s * (6 + (i % 4) * 3 + k * 9),
          h.y - 2 - (i % 4) * k * 3,
          2 + (i % 2),
          2,
        );
      }
    person(x, who, h.x, h.y, {
      ...look(h),
      talking,
      t,
      sack: game.get().quest === 'carry',
      roll,
      z,
      falling: u > 0.5,
      land: Math.max(0, 1 - this.landed / 0.14),
      punch: this.hitting ? { n, k: spent / PUNCH_TIME[n]!, tilt } : undefined,
    });
    /* lascas de onde o golpe acertou */
    const { knock } = this,
      hit = (t - knock.at) / (knock.strong ? 0.42 : 0.28);
    if (hit < 1)
      for (let i = 0; i < (knock.strong ? 14 : 8); i++) {
        const a = i * 2.4,
          far = (1 - (1 - hit) ** 2) * (knock.strong ? 20 : 12) * (0.6 + (i % 3) * 0.2),
          size = hit < 0.5 ? 2 : 1;
        R(
          x,
          ['#fff0cc', '#d9b077', '#8f684a'][i % 3]!,
          knock.x + Math.cos(a) * far,
          knock.y + Math.sin(a) * far * 0.8 + hit * hit * 12,
          size,
          size,
        );
      }
    /* poeirinha dos passos */
    if (h.moving && z === 0)
      for (let i = 0; i < 3; i++) {
        const u = (h.step / 12 + i / 3) % 1,
          back = h.facing === 'right' ? -1 : h.facing === 'left' ? 1 : 0;
        R(
          x,
          `rgba(255,240,214,${(0.5 * (1 - u)).toFixed(2)})`,
          h.x - 4 + i * 3 + back * u * 12,
          h.y - 1 - u * 5,
          2,
          2,
        );
      }
  }
}
