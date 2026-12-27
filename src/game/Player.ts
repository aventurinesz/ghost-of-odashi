import { H, W } from '../art/surface';
import { cl, lerp, type Ctx } from '../art/util';
import { audio } from '../audio/AudioDirector';
import type { WeaponId } from '../art/arsenal';
import { eruption, gather, impact, liftWave, moon, palmBlast, thump } from '../pixel/bursts';
import { EARTH, dustRing, puff, rocks } from '../pixel/brush';
import { R, glow, type View } from '../pixel/draw';
import { MOON, PALM, SLAM, SWEEP, VOLCANO, WAVE, WHIRL, wielded } from '../pixel/moves';
import { HEAVY, person, type Facing, type Pose } from '../pixel/people';
import { armed, game, maimed, radiant } from '../state/game';
import { radar } from '../state/radar';
import { SHAKE, settings } from '../state/settings';
import { breathe, spend, type COST } from '../state/vitals';
import {
  BLOWS,
  BOOST,
  CHAINS,
  CHARGE,
  CHARGED,
  CRACKS,
  CRACK_GAP,
  FIRE_HIT,
  FISTS,
  MOON_HIT,
  MOON_LIFE,
  MOON_SPEED,
  STRONG,
  WHIRL_BEATS,
  isCharged,
  isStrong,
  type Spot,
  type Swing,
} from './blows';
import { hover, type Mark } from './cursor';
import { Mate } from './mate';
import { Radiance } from './radiance';
import { walk, type Act } from './walk';
import { look, steer, walker, type IsFree, type Walker } from './walker';

/** velocidade, em pontos por segundo, e pontos andados a cada quadro da animação */
export const HERO_SPEED = 104;
export const HERO_PACE = 1.8;
/** ESQUIVA (rolamento): duração, descanso até a próxima (segundos) e velocidade no começo e no fim */
const DODGE_TIME = 0.5;
const DODGE_REST = 0.1;
const DODGE_FAST = 250;
const DODGE_SLOW = 104;
/** quanto tempo o rastro fica na tela */
const TRAIL = 0.16;

/** SALTO: duração (segundos) e altura (pontos) */
const JUMP_TIME = 0.52;
const JUMP_HIGH = 24;
const JUMP_UP = (4 * JUMP_HIGH) / JUMP_TIME;
const GRAVITY = (2 * JUMP_UP) / JUMP_TIME;
/** SALTO DUPLO: o empurrão da onda do braço de luz, e quanto tempo o braço fica apontado para baixo */
const LEAP_UP = 215;
const LEAP_POSE = 0.26;
/** quanto tempo os clarões da onda e do soco de luz ficam na tela */
const WAVE_SHOWN = 0.45;
const PALM_SHOWN = 0.36;
/** SOCOS: tempo para emendar o próximo da sequência, em segundos */
const PUNCH_CHAIN = 0.4;
/** um botão apertado até este tempo antes da hora ainda vale, em milésimos de segundo */
const EAGER = 320;
/** a partir desta parte do rolamento um golpe pode sair dele, e até quando conta como tal, em segundos */
const RUSH_FROM = 0.5;
const RUSH_UNTIL = 0.15;
const RUSH_STEP = 230;
/** até onde o corpo procura um alvo para se aproximar */
const SEEK = 66;
/** enquanto o braço ou a perna está esticado, ainda acerta quem alcançar: até esta parte do golpe */
const ACTIVE = { punch: 0.6, strong: HEAVY + 0.16 };
/** instante em que o ataque forte dispara, em segundos */
const strongAt = (n: number) => BLOWS[n]!.time * HEAVY;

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

/** o que um golpe carregado deixa solto no mundo: a lua que voa ou o fogo que corre pelo chão */
interface Surge {
  kind: 'moon' | 'fire';
  /** de onde partiu */
  x: number;
  y: number;
  dx: number;
  dy: number;
  /** segundos desde que se soltou */
  t: number;
  /** quantas rachaduras já se abriram, e até quantas podem se abrir */
  open: number;
  most: number;
  boost: number;
  seen: Set<object>;
}
/** quanto dura o fogo de cada rachadura */
const FIRE_SHOWN = 0.6;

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
  /** o arco do salto: de que altura e com que impulso começou, e em que instante do ar */
  private arc = { z: 0, up: 0, at: 0 };
  /** a onda do salto duplo: de onde saiu, e quando; undefined enquanto não se usou neste salto */
  private leap: { x: number; y: number; at: number } | undefined;
  private wave: { x: number; y: number; at: number } | undefined;
  /** chamada quando os pés tocam o chão depois de um salto */
  onLand: () => void = () => {};
  /** caindo num buraco: de 0, na beirada, a 1, sumido lá embaixo */
  sunk = 0;
  /** segundos desde a última aterrissagem */
  private landed = 9;
  /** golpe atual ou o último dado, com o tempo desde o começo */
  private blow = { n: 2, t: 9, dx: 0, dy: 1, tilt: 0, boost: 1, done: true };
  /** quanto ainda dura a pausa do impacto, em segundos */
  private stop = 0;
  /** tempo que a pausa tirou do golpe: ele o recupera logo depois, para durar sempre o mesmo */
  private owed = 0;
  /** quando o terceiro soco acertou, para o ataque forte que vier em seguida */
  private opened = -9;
  /** clarões de onde os golpes acertaram */
  private sparks: (Spot & { at: number; strong: boolean; by: WeaponId | undefined; turn: number })[] = [];
  /** segundos segurando o ataque; 0 quando não se está carregando */
  private charge = 0;
  private surges: Surge[] = [];
  /** onde a martelada bateu no chão */
  private quake: Spot & { at: number } = { x: 0, y: 0, at: -9 };
  /** o que a tela mostra, para saber para onde o mouse aponta */
  private shown = { ox: 0, oy: 0, scale: 1 };
  /** o que é duro o bastante para um golpe bater e soltar lascas */
  hard: IsFree = () => false;
  /** quem o golpe acertou? Devolve os pontos do impacto */
  swat: (s: Swing) => Spot[] = () => [];
  /** quem pode apanhar: o golpe se ajeita na direção do mais próximo */
  targets: () => readonly Spot[] = () => [];
  /** quem ameaça quem joga: os pontos vermelhos do minimapa */
  foes: () => readonly Spot[] = () => [];
  /** em cima de quem o cursor vira um punho enfaixado */
  marks: () => readonly Mark[] = () => [];
  /** caído: quanto já tombou, de 0 (de pé) a 1 (deitado), e se está de olhos fechados */
  lying: { fall: number; shut: boolean } | undefined;
  /** para que lado a cabeça cai: 1 direita, -1 esquerda */
  private side = 1;
  /** último golpe que acertou algo duro */
  private knock = { x: 0, y: 0, at: -9, strong: false, turn: 0 };
  /** sem o braço esquerdo */
  maimed = maimed(game.get().quest);
  /** com o braço esquerdo feito de luz */
  radiant = radiant(game.get().quest);
  /** já tem uma arma */
  armed = armed(game.get().quest);
  /** com um pano enrolado no braço de luz */
  wrapped = false;
  /** de joelhos */
  low = false;
  /** quanto da velocidade normal: 1 é o passo inteiro */
  slow = 1;
  /** o braço de luz erguido, abrindo um portal: de 0 a 1 */
  casting: number | undefined;
  /** entrando num portal: de 0, inteiro, a 1, já do outro lado */
  vanish = 0;
  /** segundos ainda sentindo o último golpe que levou; enquanto isso, nada mais o acerta */
  pain = 0;
  /** tremor de terra: força, duração e quanto já passou */
  private tremor = { power: 0, time: 1, t: 1 };
  /** qual pé tocou o chão por último */
  private foot = 0;
  /** as habilidades de luz */
  readonly arts = new Radiance(this);
  /** Arashi, que entra no lugar de quem joga */
  readonly mate = new Mate(this);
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

  /** a arma em uso */
  get weapon(): WeaponId | undefined {
    return this.armed ? game.get().weapon : undefined;
  }

  /** rolando, nada o acerta */
  get rolling(): boolean {
    return !!this.dodge && this.dodge.t < DODGE_TIME;
  }

  /** a terra treme: força, em pontos, e duração, em segundos */
  jolt(power: number, time: number): void {
    this.tremor = { power, time, t: 0 };
  }

  /** leva um golpe vindo de um lado e é empurrado para o outro */
  hit(dx: number, dy: number): void {
    this.pain = 0.75;
    this.drop();
    this.body.vx += dx * 190;
    this.body.vy += dy * 150;
    this.jolt(4, 0.22);
    audio.wound();
  }

  /** perde a força que estava juntando */
  private drop(): void {
    this.charge = 0;
    walk.loose();
  }

  /** desmaia: larga o que estava fazendo */
  faint(): void {
    this.charge = 0;
    this.air = -1;
    this.dodge = undefined;
    this.trail = [];
    this.blow = { ...this.blow, n: 0, t: 9 };
    this.stop = 0;
    this.lying = { fall: 0, shut: true };
    /* cai para o lado que tem espaço */
    const { x, y } = this.body;
    this.side = [12, 24, 36].every((d) => this.isFree(x + d, y)) ? 1 : -1;
    walk.clear();
    audio.faint();
  }

  /** até onde este salto sobe: 0 com os pés no chão, 1 no ar, 2 depois da onda do braço de luz */
  get tier(): number {
    return this.air < 0 ? 0 : this.leap ? 2 : 1;
  }

  /** no ar, já descendo? */
  get dropping(): boolean {
    return this.air >= 0 && this.arc.up < GRAVITY * (this.air - this.arc.at);
  }

  /** altura dos pés, em pontos */
  get height(): number {
    if (this.air < 0) return 0;
    const { z, up, at } = this.arc,
      s = this.air - at;
    return Math.max(0, z + up * s - (GRAVITY * s * s) / 2);
  }

  /** no meio de um salto, rolamento ou golpe */
  get busy(): boolean {
    return this.hitting || this.air >= 0 || this.rolling || this.mate.out;
  }

  /** control: false quando os comandos não valem, como durante uma conversa */
  update(dt: number, control: boolean): void {
    breathe(dt);
    this.pain = Math.max(0, this.pain - dt);
    this.tremor.t += dt;
    /* no impacto, quem bate quase congela por um instante: é o peso do golpe */
    if (this.stop > 0) {
      this.stop -= dt;
      this.owed += dt * 0.92;
      dt *= 0.08;
    }
    this.t += dt;
    const h = this.body,
      go = (x: number, y: number) => steer(h, x, y, dt, HERO_SPEED, HERO_PACE, this.isFree);
    this.surging(dt, control);
    this.arts.update(dt, control);
    this.mate.update(dt, control);
    if (this.mate.out) {
      /* fora de campo: espera a vez */
      h.vx = h.vy = 0;
      h.moving = false;
      this.landed += dt;
      this.blow.t = 9;
      this.drop();
      return;
    }
    if (!control) {
      this.charge = 0;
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
      casting = this.arts.pose !== undefined,
      speed =
        HERO_SPEED *
        this.slow *
        (casting ? 0.25 : busy && this.air < 0 ? this.stride : this.charge ? 0.5 : 1),
      { facing } = h;
    go((dx / n) * speed, (dy / n) * speed);
    this.treading();
    if (this.charge && !busy && walk.grip?.spot) {
      /* carregando com o mouse, olha para onde ele aponta */
      h.facing = pose(...this.toward(walk.grip.spot)).facing;
      h.turn = 0;
    }
    if (busy || casting) {
      /* não vira no meio do golpe */
      h.facing = facing;
      h.turn = 0;
    }
  }

  /** anda em linha reta até um ponto, sem escolha de quem joga; true ao chegar */
  goTo(x: number, y: number, dt: number, speed: number): boolean {
    this.t += dt;
    breathe(dt);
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
    if (this.blow.n === SLAM || this.blow.n === VOLCANO) return this.blow.t - BLOWS[this.blow.n]!.time * 0.34;
    return isStrong(this.blow.n) ? this.blow.t - strongAt(this.blow.n) : -1;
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
      calm = SHAKE[settings.get().shake],
      quake = since > 0 && since < 0.22 ? calm * BLOWS[this.blow.n]!.shake * (1 - since / 0.22) : 0,
      { power, time, t } = this.tremor,
      shake = t < time ? calm * power * (1 - t / time) ** 1.5 : 0;
    /* o tremor vem depois do limite do mapa, para se sentir também nos cantos */
    const ox =
        axis(snap(this.cam.x, h.x) + quake * Math.sin(since * 95), v.w, map.w) + q(shake * Math.sin(t * 71)),
      oy =
        axis(snap(this.cam.y, h.y) + quake * 0.6 * Math.cos(since * 80), v.h, map.h) +
        q(shake * 0.7 * Math.cos(t * 59));
    this.shown = { ox, oy, scale: v.scale };
    hover(this.marks(), ox, oy, v.scale);
    /* o minimapa acompanha daqui; se for noite, a cena diz logo depois */
    Object.assign(radar, { land: map, body: h, foes: this.foes, gloom: 0 });
    return { ox, oy };
  }

  private get hitting(): boolean {
    return this.blow.t < BLOWS[this.blow.n]!.time;
  }

  private get heavy(): boolean {
    return this.hitting && isStrong(this.blow.n);
  }

  /** quanto do passo sobra durante um golpe no chão */
  private get stride(): number {
    if (this.blow.n === WHIRL) return 0.8;
    if (!isStrong(this.blow.n)) return this.since > 0 ? 0.1 : 0.45;
    /* preparando, anda devagar; no impacto, finca os pés */
    return this.since < 0 ? 0.3 : this.since < 0.2 ? 0.05 : 0.45;
  }

  /** o alvo mais próximo que está mais ou menos nessa direção */
  private mark(dx: number, dy: number): { dx: number; dy: number; far: number } | undefined {
    const { x, y } = this.body;
    return this.targets()
      .map((o) => {
        const a = o.x - x,
          b = o.y - 3 - y,
          far = Math.hypot(a, b) || 1;
        return { dx: a / far, dy: b / far, far };
      })
      .filter((o) => o.far < SEEK && o.far > 6 && o.dx * dx + o.dy * dy > 0.6)
      .sort((a, b) => a.far - b.far)[0];
  }

  /** leva o corpo junto com o golpe, e mais um pouco se o alvo está logo adiante */
  private lunge(step: number): void {
    const { dx, dy, n } = this.blow,
      o = this.mark(dx, dy),
      /* a lança bate de mais longe */
      near = BLOWS[n]!.reach > 60 ? 42 : 24,
      more = o ? cl((o.far - near) * 10, 0, 280) : 0,
      /* encostado no alvo, não há para onde ir */
      v = o && o.far < near ? step * 0.3 : Math.max(step, more);
    this.body.vx += dx * v;
    this.body.vy += dy * v;
  }

  /** para onde a criança olha, como direção no chão */
  private ahead(): [number, number] {
    const f = this.body.facing;
    return [Number(f === 'right') - Number(f === 'left'), Number(f === 'down') - Number(f === 'up')];
  }

  /** para onde o golpe vai: o ponteiro do mouse, as teclas de andar ou, parado, para onde se olha */
  private aim(act: Act, spot = walk.spot(act)): [number, number] {
    let { x: dx, y: dy } = walk;
    if (spot) [dx, dy] = this.toward(spot);
    if (!dx && !dy) [dx, dy] = this.ahead();
    const n = Math.hypot(dx, dy);
    dx /= n;
    dy /= n;
    /* sem o mouse, o golpe se ajeita para o alvo mais próximo daquele lado */
    const o = spot ? undefined : this.mark(dx, dy);
    return o ? [o.dx, o.dy] : [dx, dy];
  }

  /** olha para uma direção */
  look(dx: number, dy: number): void {
    this.body.facing = pose(dx, dy).facing;
    this.body.turn = 0;
  }

  /** vira para onde uma habilidade vai sair, e devolve a direção */
  toFace(spot: Spot | undefined): [number, number] {
    const [dx, dy] = this.aim('light', spot);
    this.body.facing = pose(dx, dy).facing;
    this.body.turn = 0;
    this.blow.t = 9;
    this.drop();
    return [dx, dy];
  }

  /** de quem joga até um ponto da janela, medido a partir do meio do corpo */
  private toward(spot: Spot): [number, number] {
    const { ox, oy, scale } = this.shown,
      a = (spot.x / window.innerWidth) * (W / scale) + ox - this.body.x,
      b = (spot.y / window.innerHeight) * (H / scale) + oy - (this.body.y - 18);
    return Math.hypot(a, b) > 6 ? [a, b] : this.ahead();
  }

  /** som de cada passo: são dois por passada */
  private treading(): void {
    const { body: h } = this,
      foot = Math.floor(h.step / 12);
    if (h.moving && h.pace > 0.3 && this.air < 0 && foot !== this.foot) audio.step();
    this.foot = foot;
  }

  /** o golpe chegou ao fim do braço: acertou algo? */
  private strike(strong: boolean, first: boolean): void {
    const { dx, dy, n, boost } = this.blow,
      { x, y } = this.body,
      blow = BLOWS[n]!,
      spots = this.swat({ x, y, dx, dy, blow, strong, boost });
    if (spots.length) {
      this.blow.done = true;
      this.flash(spots, dx, dy, strong || boost > 1, wielded(n));
      this.stop = blow.stop * (boost > 1 ? 1.3 : 1);
      if (n === 2 || n === PALM) this.opened = this.t;
      if (n === PALM) this.jolt(blow.shake, 0.2);
      audio.knock(strong || boost > 1);
      return;
    }
    if (!first) return;
    const far = [12, 20, strong ? 28 : 22].find((d) => this.hard(x + dx * d, y + dy * d * 0.8));
    if (far === undefined) return;
    this.knock = {
      x: x + dx * (far + 4),
      y: y - lerp(20, dy < 0 ? 26 : 8, Math.abs(dy)),
      at: this.t,
      strong,
      turn: Math.atan2(dy, dx),
    };
    audio.knock(strong);
  }

  /** clarões onde o golpe pegou */
  flash(spots: Spot[], dx: number, dy: number, strong: boolean, by: WeaponId | undefined): void {
    const turn = Math.atan2(dy, dx);
    for (const s of spots)
      this.sparks.push({ x: s.x - dx * 5, y: s.y, at: this.t, strong, by, turn: turn + Math.random() - 0.5 });
  }

  /** a lua e o fogo seguem sozinhos, e acertam cada um uma vez só */
  private surging(dt: number, control: boolean): void {
    this.surges = this.surges.filter((s) => {
      s.t += dt;
      const strike = (x: number, y: number, blow: typeof FIRE_HIT, by: WeaponId) => {
        if (!control) return;
        const { dx, dy, boost, seen } = s,
          spots = this.swat({ x, y, dx, dy, blow, strong: true, boost, seen });
        if (!spots.length) return;
        this.flash(spots, dx, dy, true, by);
        audio.knock(true);
      };
      if (s.kind === 'moon') {
        const x = s.x + s.dx * MOON_SPEED * s.t,
          y = s.y + s.dy * MOON_SPEED * s.t;
        strike(x, y, MOON_HIT, 'katana');
        /* bateu numa parede: se desfaz */
        if (this.hard(x, y) && s.t < MOON_LIFE * 0.65) s.t = MOON_LIFE * 0.65;
        return s.t < MOON_LIFE;
      }
      while (s.open < s.most && s.t >= s.open * CRACK_GAP) {
        const [x, y] = this.crack(s, s.open);
        if (this.hard(x, y)) {
          s.most = s.open;
          break;
        }
        s.open++;
        strike(x, y, FIRE_HIT, 'kanabo');
        this.jolt(3.5, 0.2);
        audio.flame(s.open);
      }
      return s.t < s.most * CRACK_GAP + FIRE_SHOWN;
    });
  }
  private crack(s: Surge, i: number): [number, number] {
    return [s.x + s.dx * CRACKS[i]!, s.y + s.dy * CRACKS[i]! * 0.9];
  }
  private unleash(kind: Surge['kind']): void {
    const { dx, dy, boost } = this.blow,
      { x, y } = this.body;
    this.surges.push({
      ...{ kind, dx, dy, boost, t: 0, open: 0, most: CRACKS.length, seen: new Set() },
      x: kind === 'moon' ? x + dx * 18 : x,
      y: kind === 'moon' ? y + dy * 14 : y,
    });
  }

  /** segurando o ataque, a arma junta força; ao soltar, sai o golpe carregado */
  private charging(dt: number): void {
    const { weapon } = this;
    if (!weapon || this.hitting || this.air >= 0) return void (this.charge = 0);
    if (walk.grip) {
      const before = this.charge;
      this.charge += dt;
      if (before === 0) audio.gather();
      if (before < CHARGE && this.charge >= CHARGE) audio.ready();
      return;
    }
    const full = this.charge >= CHARGE;
    this.charge = 0;
    if (!full) return;
    if (!spend('charged')) return audio.tired();
    const n = CHARGED[weapon],
      [dx, dy] = this.aim('punch', this.pointed),
      { facing, tilt } = pose(dx, dy);
    this.blow = { n, t: 0, dx, dy, tilt, boost: 1, done: false };
    this.owed = 0;
    this.body.facing = facing;
    this.body.turn = 0;
    this.lunge(BLOWS[n]!.step);
    if (n === WHIRL) audio.whirl();
    else if (n === MOON) audio.moon();
    else audio.club(2);
  }
  /** para onde o mouse apontava enquanto se carregava */
  private pointed: Spot | undefined;

  /** a estamina dá para esta ação? Se não der, o pedido é esquecido */
  private can(act: 'punch' | 'strong' | 'dodge' | 'jump'): boolean {
    const { weapon } = this,
      cost: keyof typeof COST = act === 'punch' && weapon && weapon !== 'katana' ? weapon : act;
    if (spend(cost)) return true;
    walk.done(act);
    audio.tired();
    return false;
  }

  private jumping(dt: number): void {
    this.landed += dt;
    if (this.air >= 0) {
      this.air += dt;
      if (this.air > this.arc.at && this.height <= 0) {
        this.air = -1;
        this.leap = undefined;
        this.landed = 0;
        audio.land();
        this.onLand();
      } else if (this.radiant && !this.wrapped && !this.leap && walk.wants('jump')) this.leaping();
    }
    if (this.air < 0 && !this.rolling && !this.heavy && walk.wants('jump') && this.can('jump')) {
      walk.done('jump');
      this.air = 0;
      this.arc = { z: 0, up: JUMP_UP, at: 0 };
      audio.jump();
    }
  }

  /** no ar, o braço de luz solta uma onda para baixo, que empurra para cima e acerta quem estiver em volta */
  private leaping(): void {
    walk.done('jump');
    if (!spend('leap')) {
      audio.tired();
      return;
    }
    const { x, y } = this.body,
      [dx, dy] = this.ahead(),
      z = this.height;
    this.arc = { z, up: LEAP_UP, at: this.air };
    this.leap = this.wave = { x, y: y - z, at: this.t };
    this.swat({ x, y, dx, dy, blow: BLOWS[WAVE]!, strong: false, boost: 1 });
    audio.leap();
  }

  /** sorteia um ataque forte, sem repetir o que acabou de sair */
  private drawStrong(): number {
    const kinds = BLOWS.map((_, i) => i).filter((n) => isStrong(n) && n !== this.lastStrong);
    return (this.lastStrong = kinds[Math.floor(Math.random() * kinds.length)]!);
  }

  private punching(dt: number): void {
    const b = this.blow,
      h = this.body;
    const before = b.t,
      back = this.stop > 0 ? 0 : Math.min(this.owed, dt);
    this.owed -= back;
    b.t += dt + back;
    if (isStrong(b.n) && before < strongAt(b.n) && b.t >= strongAt(b.n)) {
      /* o golpe dispara e leva o corpo junto */
      this.lunge(BLOWS[b.n]!.step);
      audio.strong(b.n - STRONG);
    }
    const { time } = BLOWS[b.n]!,
      reach = time * 0.34;
    const heavy = isStrong(b.n),
      from = heavy ? strongAt(b.n) : reach,
      until = time * (heavy ? ACTIVE.strong : ACTIVE.punch);
    if (b.n === WHIRL) {
      /* um golpe a cada volta; o último joga longe */
      const beat = WHIRL_BEATS.findIndex((u) => before < u * time && b.t >= u * time);
      if (beat >= 0) {
        b.boost = beat === WHIRL_BEATS.length - 1 ? 1.6 : 1;
        this.strike(true, true);
      }
    } else if (!b.done && b.t >= from && before < until) this.strike(heavy || isCharged(b.n), before < from);
    if (before < from && b.t >= from) {
      if (b.n === MOON) this.unleash('moon');
      if (b.n === VOLCANO) this.unleash('fire');
      if (b.n === SLAM || b.n === VOLCANO) {
        this.quake = { x: h.x + b.dx * 32, y: h.y + b.dy * 26, at: this.t };
        audio.boom(b.n === SLAM ? 0.35 : 0.7);
      }
    }
    this.pointed = walk.grip?.spot ?? this.pointed;
    this.charging(dt);
    /* o ataque forte precisa dos pés no chão */
    const strong = walk.wants('strong', EAGER) && this.air < 0;
    if (this.hitting || (!strong && !walk.wants('punch', EAGER))) return;
    if (!this.can(strong ? 'strong' : 'punch')) return;
    const [dx, dy] = this.aim(strong ? 'strong' : 'punch'),
      { facing, tilt } = pose(dx, dy);
    walk.done('punch');
    this.charge = 0;
    this.pointed = undefined;
    if (strong) walk.done('strong');
    /* emendando os golpes da sequência; o último é o mais forte */
    const rush = !!this.dodge && this.dodge.t < DODGE_TIME + RUSH_UNTIL,
      { weapon } = this,
      chain = weapon ? CHAINS[weapon] : FISTS,
      last = b.t < time + PUNCH_CHAIN ? chain.indexOf(b.n) : -1,
      /* do rolamento já sai o golpe que fecha a sequência */
      n = strong ? this.drawStrong() : chain[rush ? 2 : (last + 1) % 3]!,
      boost = Math.max(
        rush ? BOOST.rush : 1,
        this.air >= 0 ? BOOST.air : 1,
        strong && this.t - this.opened < 0.6 ? BOOST.finish : 1,
      );
    this.blow = { n, t: 0, dx, dy, tilt, boost, done: false };
    this.owed = 0;
    /* um rolamento e um terceiro soco valem para um golpe só */
    if (rush) this.dodge!.t = DODGE_TIME + RUSH_UNTIL;
    if (strong) this.opened = -9;
    h.facing = facing;
    h.turn = 0;
    if (strong) return;
    this.lunge(rush ? RUSH_STEP : BLOWS[n]!.step);
    if (n === PALM) audio.palm();
    else if (weapon === 'katana') audio.slice(n === chain[0]);
    else if (weapon === 'naginata') audio.sweep(chain.indexOf(n));
    else if (weapon) audio.club(chain.indexOf(n));
    else audio.punch(n);
  }

  /** começa ou continua a esquiva; false quando ela não está acontecendo */
  private dodging(dt: number): boolean {
    const h = this.body;
    if (this.dodge) this.dodge.t += dt;
    /* com a sacola nas costas não dá para rolar */
    const loaded = game.get().quest === 'carry';
    if (
      !loaded &&
      walk.wants('dodge', EAGER) &&
      this.air < 0 &&
      (!this.dodge || this.dodge.t > DODGE_TIME + DODGE_REST) &&
      this.can('dodge')
    ) {
      walk.done('dodge');
      this.blow.t = 9;
      this.charge = 0;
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
    /* um golpe pedido no fim do rolamento sai direto dele */
    if (d.t > DODGE_TIME * RUSH_FROM && (walk.wants('punch', EAGER) || walk.wants('strong', EAGER))) {
      d.t = DODGE_TIME;
      return false;
    }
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

  /** deitado de costas; desmaiado, só o bafo curto mostra que está vivo */
  private drawLying(x: Ctx, fall: number, shut: boolean): void {
    const { t, body: h } = this,
      who = game.get().hero,
      flat = fall >= 1,
      /* cai em poucos quadros, como o resto da animação */
      turn = (Math.round(fall * 4) / 4) * (Math.PI / 2);
    if (flat)
      for (let i = -2; i <= 2; i++)
        R(x, 'rgba(16,10,24,0.28)', h.x - 26 + Math.abs(i) * 3, h.y - 1 + i * 2, 54 - Math.abs(i) * 6, 2);
    x.save();
    x.translate(Math.round(h.x - 26 * fall * this.side), Math.round(h.y - 6 * fall));
    x.scale(this.side, 1);
    if (flat) x.transform(0, 1, -1, 0, 0, 0);
    else x.rotate(turn);
    person(x, who, 0, 0, {
      facing: 'down',
      t,
      asleep: shut,
      ghost: true,
      maimed: this.maimed,
      radiant: this.radiant,
      sack: game.get().quest === 'carry',
    });
    x.restore();
    if (!flat || !shut) return;
    const u = (t * 0.55) % 1;
    for (let i = 0; i < 3; i++)
      puff(
        x,
        h.x + (24 + i * 2 + u * 9) * this.side,
        h.y - 14 - u * 12 - i * 2,
        1.5 + u * 3.5,
        0.34 * Math.sin(u * Math.PI),
        ['236,240,248', '206,214,230', '170,180,204'],
      );
  }

  /** como o corpo está agora, para person() */
  private pose(talking = false): Pose {
    /** o braço de luz erguido, num portal ou numa habilidade */
    const raised = this.casting ?? this.arts.pose,
      d = this.dodge,
      { leap } = this,
      { n, t: spent, tilt } = this.blow;
    return {
      ...look(this.body),
      talking,
      t: this.t,
      maimed: this.maimed,
      radiant: this.radiant,
      weapon: this.weapon,
      wrapped: this.wrapped,
      low: this.low,
      sack: game.get().quest === 'carry',
      roll: d && d.t < DODGE_TIME ? d.t / DODGE_TIME : undefined,
      z: this.height,
      falling: this.air < 0 || this.dropping,
      lifting: !!leap && this.t - leap.at < LEAP_POSE,
      land: Math.max(0, 1 - this.landed / 0.14),
      punch:
        raised !== undefined
          ? { n: PALM, k: 0.16 + 0.24 * raised }
          : this.hitting
            ? { n, k: spent / BLOWS[n]!.time, tilt }
            : this.charge > 0.06 && this.weapon
              ? { n: this.weapon === 'naginata' ? SWEEP : CHARGED[this.weapon], k: 0 }
              : undefined,
    };
  }

  /** o braço de luz, por cima da noite */
  shine(x: Ctx): void {
    if (this.mate.out) {
      this.force(x);
      return;
    }
    if (!this.radiant || this.lying || this.sunk || this.vanish > 0.4) return;
    const { t, body: h } = this,
      pose = this.pose(),
      { z = 0 } = pose,
      side = { down: 8, up: -8, left: 0, right: 3 }[h.facing],
      X = h.x + side,
      Y = h.y - 21 - z,
      beat = 1 + 0.12 * Math.sin(t * 3.1) + 0.05 * Math.sin(t * 11);
    if (this.wrapped) {
      /* só um resto de luz atravessa o pano */
      glow(x, X, Y, 24, '90,170,255', 0.2 * beat);
      return;
    }
    glow(x, X, Y, 46, '70,150,255', 0.42 * beat);
    glow(x, X, Y, 17, '170,225,255', 0.4 * beat);
    person(x, game.get().hero, h.x, h.y, { ...pose, glowing: true });
    /* faíscas que se soltam dele */
    for (let i = 0; i < 6; i++) {
      const u = (t * 0.7 + i / 6) % 1;
      x.globalAlpha = 1 - u;
      R(
        x,
        i % 2 ? '#8fdcff' : '#ffffff',
        X + Math.sin(i * 2.4 + t) * 5 - h.vx * 0.09 * u,
        Y + 8 - u * 20 - h.vy * 0.09 * u,
        1,
        1,
      );
    }
    x.globalAlpha = 1;
    this.force(x);
  }

  /** a onda do salto duplo e os anéis do soco de luz */
  private force(x: Ctx): void {
    const { t, wave, blow: b, body: h, weapon } = this;
    this.arts.draw(x);
    if (weapon && this.charge > 0.06) gather(x, weapon, h.x, h.y, Math.min(1, this.charge / CHARGE), t);
    for (const s of this.surges)
      if (s.kind === 'moon')
        moon(
          x,
          s.x + s.dx * MOON_SPEED * s.t,
          s.y + s.dy * MOON_SPEED * s.t - 20,
          s.dx,
          s.dy,
          s.t / MOON_LIFE,
          t,
        );
      else
        for (let i = 0; i < s.open; i++)
          eruption(x, ...this.crack(s, i), (s.t - i * CRACK_GAP) / FIRE_SHOWN, 0.85 + i * 0.12);
    if (wave) liftWave(x, wave.x, wave.y, (t - wave.at) / WAVE_SHOWN);
    if (b.n === PALM)
      palmBlast(
        x,
        h.x + b.dx * 14,
        h.y - 25 - this.height + b.dy * 10,
        b.dx,
        b.dy,
        (b.t - BLOWS[PALM]!.time * 0.3) / PALM_SHOWN,
      );
    this.mate.over(x);
  }

  /** solto no ar, dentro do túnel de luz, de costas para quem vê */
  adrift(x: Ctx, X: number, Y: number): void {
    const pose: Pose = {
      ...this.pose(),
      ...{ facing: 'up', moving: false, z: 6, falling: true, ghost: true, punch: undefined },
    };
    glow(x, X, Y - 26, 60, '90,180,255', 0.4);
    person(x, game.get().hero, X, Y, pose);
    if (this.radiant) person(x, game.get().hero, X, Y, { ...pose, glowing: true });
  }

  draw(x: Ctx, talking = false): void {
    if (this.mate.out) return this.mate.draw(x);
    if (this.vanish > 0) {
      /* some no portal: vai ficando mais longe e mais claro */
      if (this.vanish >= 1) return;
      const k = 1 - 0.2 * this.vanish;
      x.save();
      x.globalAlpha = 1 - this.vanish;
      x.translate(this.body.x, this.body.y - 4 * this.vanish);
      x.scale(k, k);
      person(x, game.get().hero, 0, 0, { ...this.pose(), ghost: true });
      x.restore();
      return;
    }
    if (this.sunk > 0) {
      /* cai no buraco: encolhe e some na sombra */
      const k = 1 - 0.65 * this.sunk;
      x.save();
      x.globalAlpha = 1 - this.sunk;
      x.translate(this.body.x, this.body.y + 34 * this.sunk);
      x.scale(k, k);
      person(x, game.get().hero, 0, 0, { ...this.pose(), z: 6, falling: true, ghost: true });
      x.restore();
      return;
    }
    if (this.lying) {
      this.drawLying(x, this.lying.fall, this.lying.shut);
      return;
    }
    const { t, body: h, since } = this,
      who = game.get().hero;
    const d = this.dodge;
    /* rastro que se apaga */
    this.trail = this.trail.filter((e) => t - e.at < TRAIL);
    for (const e of this.trail) {
      x.globalAlpha = 0.32 * (1 - (t - e.at) / TRAIL);
      person(x, who, e.x, e.y, {
        facing: e.facing,
        roll: e.roll,
        t,
        ghost: true,
        maimed: this.maimed,
        radiant: this.radiant,
        wrapped: this.wrapped,
      });
    }
    x.globalAlpha = 1;
    /* poeira levantada no impulso, que fica para trás */
    if (d && d.t < 0.6)
      for (let i = 0; i < 9; i++) {
        const u = d.t / 0.6,
          far = (4 + (i % 5) * 8) * (1 - (1 - u) ** 2),
          s = (i % 3) - 1;
        puff(
          x,
          d.x - d.dx * far * 0.5 - d.dy * s * (5 + u * 8),
          d.y - 2 - d.dy * far * 0.4 + d.dx * s * 3 - u * 7,
          2.5 + u * (3 + (i % 3) * 2),
          0.55 * (1 - u),
          EARTH,
        );
      }
    const pose = this.pose(talking);
    thump(x, this.quake.x, this.quake.y, (t - this.quake.at) / 0.5);
    /* poeira que o ataque forte levanta atrás dos pés */
    if (since > 0 && since < 0.5) {
      const { dx, dy } = this.blow,
        k = since / 0.5,
        far = 1 - (1 - k) ** 2;
      for (let i = 0; i < 9; i++) {
        const side = (i % 3) - 1,
          back = 5 + far * (8 + (i % 4) * 9);
        puff(
          x,
          h.x - dx * back - dy * side * (4 + far * 7),
          h.y - 2 - dy * back * 0.6 + dx * side * 3 - k * 6,
          2 + k * (4 + (i % 3) * 2),
          0.6 * (1 - k),
          EARTH,
        );
      }
    }
    /* poeira ao tocar o chão */
    if (this.landed < 0.4) dustRing(x, h.x, h.y - 1, 22, 0.05 + (this.landed / 0.4) * 0.95, 9);
    /* pisca enquanto sente o golpe */
    if (this.pain > 0 && Math.floor(this.pain * 18) % 2) x.globalAlpha = 0.4;
    person(x, who, h.x, h.y, pose);
    x.globalAlpha = 1;
    /* o impacto; cada arma tem o seu */
    this.sparks = this.sparks.filter((s) => t - s.at < 0.3);
    for (const s of this.sparks) impact(x, s.by, s.x, s.y, s.turn, s.strong, (t - s.at) / 0.3);
    /* lascas de onde o golpe acertou */
    const { knock } = this,
      hit = (t - knock.at) / (knock.strong ? 0.45 : 0.32);
    if (hit < 1) {
      impact(x, undefined, knock.x, knock.y, knock.turn, knock.strong, hit);
      rocks(x, knock.x, knock.y + 4, hit, knock.strong ? 8 : 4, knock.strong ? 46 : 28, 14);
    }
    /* poeirinha dos passos */
    if (h.moving && !pose.z)
      for (let i = 0; i < 2; i++) {
        const u = (h.step / 12 + i / 2) % 1,
          back = h.facing === 'right' ? -1 : h.facing === 'left' ? 1 : 0;
        puff(x, h.x - 3 + i * 5 + back * u * 13, h.y - 1 - u * 4, 1.5 + u * 2.5, 0.38 * (1 - u), EARTH);
      }
  }
}
