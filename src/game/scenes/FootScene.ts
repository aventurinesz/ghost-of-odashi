import { fade } from '../../art/frame';
import { HERMIT_NAME, HERMIT_TALK, WEARY } from '../../art/hermitScript';
import { cl, lerp, sin, ss, type Ctx } from '../../art/util';
import type { SceneSpeech } from '../../art/villageScript';
import { YURAI_TALK, type Port } from '../../art/yuraiScript';
import { audio } from '../../audio/AudioDirector';
import { glow, mood, openView, showView } from '../../pixel/draw';
import {
  DOOR,
  END,
  FOOT,
  FOOT_LIGHTS,
  FOOT_PROPS,
  FOOT_SOLID,
  START,
  footAir,
  footBack,
  footMap,
  footOpen,
  openDoor,
} from '../../pixel/foothill';
import type { Prop } from '../../pixel/house';
import { FIRE, ROOM, ROOM_PROPS, SEAT, bowl, fallenCloth, roomAir, roomFire, roomMap } from '../../pixel/hut';
import { haze, shafts, skyShade } from '../../pixel/land';
import { burst } from '../../pixel/matsumai';
import { night, type Light } from '../../pixel/night';
import { person } from '../../pixel/people';
import { swoon } from '../../pixel/swoon';
import { tasks } from '../../state/tasks';
import { game, since, travels, type Origin } from '../../state/game';
import { autosave, saveAt } from '../../state/save';
import { refill } from '../../state/vitals';
import { Player } from '../Player';
import { Voices, stroll, wait, type Script } from '../stage';
import { walk } from '../walk';
import { blocks, look, touches, walker, type Walker } from '../walker';
import { Warp, ask, chosen, landing } from '../warp';
import { StageScene } from './StageScene';

/** com fome e sede, anda mais devagar; quanto da visão isso leva */
const WEAK_PACE = 0.52;
const WEAK_EBB = 0.2;
/** até que distância da porta dá para bater ou conversar */
const REACH = 40;
/** a cor do ar: de madrugada, ao chegar na casinha e depois da sopa */
const DARK = 0.84;
const DAWN = 0.5;
const DAY = 0.14;
const LATE = 0.74;

/** O pé da montanha: a chegada com fome, a casinha da velha senhora e a conversa sobre o braço de luz. */
export class FootScene extends StageScene {
  private t = 0;
  private player!: Player;
  private host: Walker | undefined;
  private hostLow = false;
  private voices!: Voices;
  private script!: Script;
  /** quem joga está no comando? */
  private control = false;
  /** o roteiro está levando quem joga pela mão? */
  private led = false;
  /** a cena se passa dentro da casinha? */
  private inside = false;
  private dark = 1;
  /** quanto da noite ainda resta, de 1 a 0 */
  private gloom = DARK;
  /** quanto a porta já abriu */
  private door = 0;
  private aim: { x: number; y: number } | undefined;
  /** fraqueza na visão, de 0 a 1 */
  private ebb = 0;
  /** tigela nas mãos de quem joga: com água ou com sopa; lift: quanto já subiu até a boca */
  private cup: { soup: boolean; lift: number } | undefined;
  /** o pano que cobria o braço: quanto já caiu */
  private cloth: number | undefined;
  /** segundos desde o clarão do braço */
  private blast: number | undefined;
  private warp = new Warp();
  /** já sabe abrir portais? */
  private skilled = false;

  constructor() {
    super('foot');
  }

  init({ at, warp }: { at?: { x: number; y: number }; warp?: Origin } = {}): void {
    const { quest } = game.get(),
      fed = since(quest, 'climb'),
      free = (x: number, y: number) =>
        footOpen(x, y) &&
        !FOOT_SOLID.some((b) => touches(x, y, b.x, b.y, b.w, b.h)) &&
        !(this.host && blocks(this.host, this.player.body, x, y));
    this.t = 0;
    this.skilled = travels(quest);
    this.warp = new Warp();
    if (warp) at = landing('foot');
    this.control = this.led = this.inside = this.hostLow = false;
    this.dark = 1;
    /* na noite em que se volta da vila natal, ainda não amanheceu */
    this.gloom = quest === 'travel' ? LATE : fed ? DAY : DARK;
    this.door = fed ? 1 : 0;
    this.ebb = fed ? 0 : WEAK_EBB;
    this.aim = this.cup = this.cloth = this.blast = undefined;
    this.host = fed ? walker(DOOR.x, DOOR.y + 1, 'down') : undefined;
    walk.clear();
    this.player = new Player(START.x, START.y, 'up', free);
    this.player.hard = (x, y) => !footOpen(x, y) || FOOT_SOLID.some((b) => touches(x, y, b.x, b.y, b.w, b.h));
    if (at && free(at.x, at.y)) this.player.place(at.x, Math.max(END + 30, at.y));
    else if (fed) this.player.place(DOOR.x, DOOR.y + 40);
    this.player.slow = fed ? 1 : WEAK_PACE;
    this.player.wrapped = !fed;
    this.voices = new Voices(() => this.player.jolt(3, 0.6));
    refill();
    if (!warp) audio.mood('road');
    game.set({ talk: undefined, near: undefined, captionOn: false, free: false, night: false });
    game.set({ travel: undefined, going: undefined });
    this.script = this.story(fed, warp);
  }

  protected paint(dt: number): void {
    this.t += dt;
    audio.feed();
    this.script.next(dt);
    if (this.blast !== undefined && (this.blast += dt) > 1.4) this.blast = undefined;
    if (!this.led) this.player.update(dt, this.control);
    this.player.follow(dt, this.aim);
    if (this.control) autosave(dt, 'foot', this.player.body);
    if (this.inside) this.drawRoom();
    else this.drawOutside();
    if (this.dark > 0) fade(0x050103, Math.ceil(this.dark * 16) / 16);
    this.warp.over(dt);
  }

  /* ---------- o roteiro ---------- */
  private *story(fed: boolean, warp?: Origin): Script {
    if (warp) {
      const { x, y } = this.player.body;
      this.dark = 0;
      this.aim = { x, y: y - 34 };
      yield* this.warp.arrive(this.player, warp, (a, b, v) => this.lead(a, b, v));
      this.aim = undefined;
      audio.mood('road');
    } else yield* wait(1.2, (u) => (this.dark = 1 - u));
    if (!fed) {
      yield* this.arrive();
      yield* this.meet();
      yield* this.meal();
      yield* this.reveal();
      yield* this.leave();
    }
    yield* this.climb();
  }

  /** anda livre até done dizer que chega; back é dito a quem tenta voltar para o bosque */
  private *roam(back: SceneSpeech[], done: (dt: number) => boolean): Script {
    const { player, voices } = this,
      h = player.body;
    game.set({ free: true });
    this.control = true;
    walk.clear();
    let asked = false;
    while (!done(yield)) {
      if (!footBack(h.y)) asked = false;
      else if (!asked && !player.busy) {
        asked = true;
        this.control = false;
        yield* voices.say(back);
        this.control = true;
      }
    }
    this.control = false;
    game.set({ free: false, near: undefined, captionOn: false });
  }

  /** perto da porta, mostra o que dá para fazer; true quando quem joga pede */
  private asks(label: string): boolean {
    const { body: h, busy } = this.player,
      door = Math.hypot(h.x - DOOR.x, (h.y - DOOR.y - 6) * 1.1) < REACH,
      near = door ? label : undefined;
    if (game.get().near !== near) game.set({ near });
    /* a escolha do destino abre por cima, sem interromper o passeio */
    if (this.skilled && !busy && walk.wants('portal')) {
      walk.done('portal');
      ask('foot');
    }
    if (!near || busy || !walk.wants('talk')) return false;
    walk.done('talk');
    return true;
  }

  /** leva quem joga até um ponto */
  private *lead(x: number, y: number, speed: number): Script {
    this.led = true;
    for (let dt = 0; !this.player.goTo(x, y, dt, speed);) dt = yield;
    this.led = false;
  }

  /** a trilha, com fome e sede, enquanto o dia nasce */
  private *arrive(): Script {
    const h = this.player.body;
    let said = WEARY.filter(([y]) => h.y < y - 40).length,
      left = 0;
    yield* this.roam(HERMIT_TALK.fraco, (dt) => {
      const way = cl((START.y - h.y) / (START.y - DOOR.y - 40));
      this.gloom = Math.min(this.gloom, lerp(DARK, DAWN, way));
      this.ebb = WEAK_EBB * (0.6 + 0.4 * sin(this.t * 1.3));
      const next = WEARY[said];
      if (next && h.y < next[0] && left < 0.8) {
        said++;
        left = 3.8;
        this.player.jolt(1.5, 0.4);
        game.set({ caption: next[1], captionOn: true });
        if (said === WEARY.length) game.set({ quest: 'starve' });
      } else if (left > 0 && (left -= dt) <= 0) game.set({ captionOn: false });
      return this.asks('Bater na porta');
    });
  }

  /** ele bate, ela abre, e as pernas dele falham */
  private *meet(): Script {
    const { player, voices } = this,
      h = player.body;
    game.set({ quest: 'starve' });
    saveAt('foot', { x: DOOR.x, y: DOOR.y + 46 });
    yield* this.lead(DOOR.x, DOOR.y + 10, 46);
    h.facing = 'up';
    this.aim = { x: DOOR.x, y: DOOR.y + 26 };
    yield* wait(0.4);
    audio.rap();
    yield* wait(0.9);
    yield* voices.say(HERMIT_TALK.bater);
    yield* wait(0.5);
    yield* voices.say(HERMIT_TALK.dentro);
    yield* this.lead(DOOR.x, DOOR.y + 34, 40);
    h.facing = 'up';
    audio.door();
    yield* wait(0.5, (u) => (this.door = u));
    this.host = walker(DOOR.x, DOOR.y + 1, 'down');
    yield* wait(0.6);
    yield* voices.say(HERMIT_TALK.porta);
    yield* wait(0.3);
    player.low = true;
    player.jolt(3, 0.5);
    audio.land();
    yield* wait(0.8, (u) => (this.ebb = lerp(WEAK_EBB, 0.5, u)));
    yield* stroll(this.host, DOOR.x, DOOR.y + 14, 60);
    yield* voices.say(HERMIT_TALK.queda);
    yield* wait(1.2, (u) => (this.dark = u));
  }

  private seat(): void {
    const { hero, host } = SEAT,
      { player } = this;
    this.inside = true;
    player.place(hero.x, hero.y);
    player.body.facing = 'left';
    player.low = true;
    this.host = walker(host.x, host.y, 'right');
    this.hostLow = true;
    /* mostra a sala inteira primeiro, e só depois desce para perto dos dois */
    this.aim = { x: FIRE.x, y: 112 };
    Object.assign(player.cam, this.aim);
  }

  /** leva a tigela à boca algumas vezes */
  private *sip(times: number): Script {
    const cup = this.cup!;
    for (let i = 0; i < times; i++) {
      yield* wait(0.5, (u) => (cup.lift = ss(0, 1, u)));
      audio.sip();
      yield* wait(0.6);
      yield* wait(0.4, (u) => (cup.lift = 1 - ss(0, 1, u)));
      yield* wait(0.25);
    }
  }

  /** junto do fogo: primeiro a água, depois a sopa */
  private *meal(): Script {
    const { voices } = this;
    this.seat();
    audio.mood('hearth');
    yield* wait(0.8);
    yield* wait(1.2, (u) => (this.dark = 1 - u));
    yield* wait(0.8);
    this.aim = { x: FIRE.x, y: FIRE.y + 32 };
    yield* wait(1.2);
    yield* voices.say(HERMIT_TALK.agua);
    this.cup = { soup: false, lift: 0 };
    yield* wait(0.4);
    const weak = this.ebb;
    yield* this.sip(2);
    yield* wait(0.8, (u) => (this.ebb = weak * (1 - u)));
    this.cup = undefined;
    yield* voices.say(HERMIT_TALK.sopa);
    this.cup = { soup: true, lift: 0 };
    yield* wait(0.4);
    yield* this.sip(3);
    yield* voices.say(HERMIT_TALK.elogio);
  }

  /** ao estender a tigela, o pano escorrega do braço; e os dois conversam sobre ele */
  private *reveal(): Script {
    const { player, voices } = this,
      h = player.body,
      host = this.host!;
    yield* wait(0.5);
    this.cup = undefined;
    this.cloth = 0;
    player.wrapped = false;
    this.blast = 0;
    audio.mood('spirit');
    audio.arrive();
    yield* wait(0.8, (u) => (this.cloth = u));
    /* ela se levanta de susto */
    this.hostLow = false;
    yield* stroll(host, SEAT.host.x - 14, SEAT.host.y, 70);
    host.facing = 'right';
    host.turn = 0;
    yield* voices.say(HERMIT_TALK.susto);

    /* dá a volta no fogo e se ajoelha ao lado dele */
    yield* stroll(host, 104, 222, 48);
    yield* stroll(host, h.x - 42, 222, 48);
    yield* stroll(host, h.x - 23, h.y + 3, 40);
    host.facing = 'right';
    host.turn = 0;
    yield* wait(0.4);
    this.hostLow = true;
    yield* wait(0.8);
    yield* voices.say(HERMIT_TALK.toque);
    yield* wait(0.5);
    this.cloth = undefined;
    yield* voices.say(HERMIT_TALK.pano);
    audio.mood('hearth');
    yield* voices.say(HERMIT_TALK.caminho);
    this.cup = { soup: true, lift: 0 };
    yield* this.sip(1);
    yield* wait(1.4, (u) => (this.dark = u));
  }

  /** de volta lá fora, já de dia e com as forças de novo */
  private *leave(): Script {
    const { player, voices } = this,
      h = player.body;
    this.inside = false;
    this.cup = undefined;
    this.gloom = DAY;
    this.ebb = 0;
    this.door = 1;
    this.hostLow = player.low = false;
    this.host = walker(DOOR.x, DOOR.y + 1, 'down');
    player.place(DOOR.x, DOOR.y + 36);
    h.facing = 'up';
    this.aim = { x: DOOR.x, y: DOOR.y + 26 };
    Object.assign(player.cam, this.aim);
    refill();
    audio.mood('road');
    yield* wait(0.9);
    yield* wait(1.2, (u) => (this.dark = 1 - u));
    yield* voices.say(HERMIT_TALK.despedida);
    this.aim = undefined;
    player.slow = 1;
    game.set({ quest: 'climb' });
    saveAt('foot', h);
    audio.success();
  }

  /** os degraus da montanha, até a crista de pedra da vila dos ferreiros */
  private *climb(): Script {
    const { player, voices } = this,
      h = player.body;
    while (h.y > END) {
      let talk = false,
        to: Port | undefined;
      yield* this.roam(
        HERMIT_TALK.volta,
        () => !!(to = chosen()) || (talk = this.asks(`Conversar: ${HERMIT_NAME}`)) || h.y <= END,
      );
      if (to) return yield* this.depart(to);
      if (!talk) break;
      h.facing = Math.abs(h.x - DOOR.x) > 22 ? (h.x > DOOR.x ? 'left' : 'right') : 'up';
      h.turn = 0;
      if (!this.skilled) yield* voices.say(HERMIT_TALK.depois);
      else if (game.get().met.includes('high-crone'))
        yield* voices.say(tasks.over('meals') ? YURAI_TALK.senhoraFilho : YURAI_TALK.senhoraDepois);
      else {
        yield* voices.say(YURAI_TALK.senhora);
        game.set({ met: [...game.get().met, 'high-crone'] });
        saveAt('foot', h);
      }
    }
    saveAt('foot', { x: h.x, y: END + 50 });
    yield* wait(1.4, (u) => (this.dark = u));
    this.scene.start('smiths', {});
    for (;;) yield;
  }

  private *depart(to: Port): Script {
    const { x, y } = this.player.body;
    this.aim = { x, y: y - 40 };
    yield* this.warp.depart(this.player, to, (a, b, v) => this.lead(a, b, v));
    saveAt(to, landing(to));
    this.scene.start(to, { warp: 'foot' });
    for (;;) yield;
  }

  /* ---------- o desenho ---------- */
  private people(x: Ctx): Prop[] {
    const { t, player, host, voices, cup } = this,
      h = player.body,
      flap = Math.floor(t * 7) % 2 === 0,
      out: Prop[] = [
        {
          base: this.warp.floor(h.y),
          draw: () => {
            player.draw(x, flap && voices.speaker === 'hero');
            if (cup) bowl(x, h.x - 8 + cup.lift * 2, h.y - 14 - cup.lift * 11, t, cup.soup);
          },
        },
      ];
    if (host)
      out.push({
        base: host.y,
        draw: () =>
          person(x, 'crone', host.x, host.y, {
            ...look(host),
            t,
            low: this.hostLow,
            talking: flap && voices.speaker === 'crone',
          }),
      });
    return out;
  }

  private drawOutside(): void {
    const { t, player, gloom } = this,
      h = player.body,
      v = openView(180, 228, true),
      { x } = v,
      { ox, oy } = player.frame(v, FOOT);
    x.fillStyle = '#0a0c12';
    x.fillRect(0, 0, v.w, v.h);
    x.save();
    x.translate(-ox, -oy);
    x.drawImage(footMap(), 0, 0);
    /* em telas mais largas que o lugar, ele continua espelhado dos dois lados */
    if (v.w > FOOT.w)
      for (const side of [0, FOOT.w * 2]) {
        x.save();
        x.translate(side, 0);
        x.scale(-1, 1);
        x.drawImage(footMap(), 0, 0);
        x.restore();
      }
    const things: Prop[] = FOOT_PROPS.filter(
      ({ area: [X, Y, w, a] }) => X < ox + v.w && X + w > ox && Y < oy + v.h && Y + a > oy,
    );
    /* a porta faz parte da parede: fica atrás de quem está na frente dela */
    things.push({ base: DOOR.y - 3, draw: () => openDoor(x, this.door) }, ...this.people(x));
    things.push(...this.warp.props());
    things.sort((a, b) => a.base - b.base).forEach((p) => p.draw(x, t));
    x.restore();
    const day = cl((DARK - gloom) / (DARK - DAY));
    skyShade(v, t, ox, oy, day);
    const lights: Light[] = [[h.x, h.y - 18, 74, 0.4], ...this.warp.lights()];
    if (this.door > 0) lights.push([DOOR.x, DOOR.y + 4, 84, this.door]);
    night(v, ox, oy, t, gloom, lights, FOOT_LIGHTS);
    x.save();
    x.translate(-ox, -oy);
    footAir(x, t, day);
    this.warp.air(x, h, t);
    player.shine(x);
    x.restore();
    haze(v, t, ox, oy, lerp(0.16, 0.05, day));
    shafts(v, t, ox, 0.15 * day);
    mood(v, '6,6,16', lerp(0.3, 0.6, gloom), '#f2ecf4');
    swoon(v, this.ebb, t);
    showView(v.scale, true);
  }

  private drawRoom(): void {
    const { t, player, blast, cloth } = this,
      h = player.body,
      v = openView(180, 228, true),
      { x } = v,
      { ox, oy } = player.frame(v, ROOM);
    x.fillStyle = '#0c080b';
    x.fillRect(0, 0, v.w, v.h);
    x.save();
    x.translate(-ox, -oy);
    x.drawImage(roomMap(), 0, 0);
    roomFire(x, t);
    if (cloth !== undefined) fallenCloth(x, h.x - 9, h.y - 14, h.y + 7, cloth);
    [...ROOM_PROPS, ...this.people(x)].sort((a, b) => a.base - b.base).forEach((p) => p.draw(x, t));
    x.restore();
    night(v, ox, oy, t, 0.6, [[FIRE.x, FIRE.y, 175, 0.95]], [[FIRE.x, 44, 60, 0.5]], false);
    x.save();
    x.translate(-ox, -oy);
    roomAir(x, t);
    if (!player.wrapped) glow(x, h.x - 4, h.y - 16, 120, '70,140,255', 0.26);
    player.shine(x);
    if (blast !== undefined) burst(x, h.x - 5, h.y - 18, blast / 1.4, 0.6);
    x.restore();
    mood(v, '10,5,8', 0.5, '#fff4ea');
    swoon(v, this.ebb, t);
    showView(v.scale, true);
  }
}
