import { CASTLE_NAME, CASTLE_TALK, MEMORY, TURMOIL } from '../../art/castleScript';
import { fade } from '../../art/frame';
import type { SceneSpeech } from '../../art/villageScript';
import { audio } from '../../audio/AudioDirector';
import {
  HALL_DOOR,
  HALL_GUARDS,
  HALL_LAND,
  HALL_LIGHTS,
  HALL_PROPS,
  HALL_SEAT,
  HALL_SOLID,
  THRONE,
  hallAir,
  hallMap,
  hallOpen,
} from '../../pixel/castle';
import { glow, mood, openView, showView } from '../../pixel/draw';
import type { Prop } from '../../pixel/house';
import { night } from '../../pixel/night';
import { person, type Facing, type Who } from '../../pixel/people';
import { game, since, type Origin } from '../../state/game';
import { autosave, saveAt } from '../../state/save';
import { refill } from '../../state/vitals';
import { FIELD_START } from '../../pixel/sakuraField';
import { Player } from '../Player';
import { Voices, stroll, wait, type Script } from '../stage';
import { walk } from '../walk';
import { look, walker, type Walker } from '../walker';
import { Warp } from '../warp';
import { warmFirst } from '../warm';
import { bumps } from './HighScene';
import { StageScene } from './StageScene';

/** a partir desta altura do salão, a audiência começa */
const NEAR = 318;
/** perto da porta */
const LEAVING = 520;
/** na cidade, em frente ao portão do castelo */
const BRIDGE = { x: 880, y: 384 };
/** onde o mensageiro para */
const BEARER = { x: HALL_SEAT.x + 40, y: HALL_SEAT.y + 18 };

/** onde se chega pelo portal, no meio do tapete */
const RUG = { x: HALL_SEAT.x, y: 336 };

/** O salão do shogun: a audiência, a notícia dos ataques, o portal que sai do controle e, na volta, o relato. */
export class CastleScene extends StageScene {
  private t = 0;
  private player!: Player;
  private voices!: Voices;
  private script!: Script;
  private warp = new Warp();
  /** quem joga está no comando? E está sendo levado pela mão? */
  private control = false;
  private led = false;
  private dark = 1;
  private aim: { x: number; y: number } | undefined;
  private herald: Walker | undefined;
  /** o brilho do braço, quando a lembrança volta */
  private spark = 0;

  constructor() {
    super('castle');
  }

  init({ at, warp }: { at?: { x: number; y: number }; warp?: Origin } = {}): void {
    this.t = this.spark = 0;
    this.dark = 1;
    this.control = this.led = false;
    this.aim = this.herald = undefined;
    this.warp = new Warp();
    walk.clear();
    const free = (x: number, y: number) =>
        hallOpen(x, y) &&
        !bumps(HALL_SOLID, x, y) &&
        !(this.herald && Math.hypot(x - this.herald.x, (y - this.herald.y) * 1.5) < 18),
      { quest } = game.get(),
      asked = quest === 'summoned',
      back = since(quest, 'report'),
      /* a audiência que não chegou ao fim recomeça da porta */
      fresh = asked || quest === 'report',
      spot = warp ? RUG : fresh ? HALL_DOOR : at && free(at.x, at.y) ? at : HALL_SEAT;
    this.player = new Player(spot.x, spot.y, 'up', free);
    this.player.hard = (x, y) => !free(x, y);
    this.voices = new Voices(() => this.player.jolt(3, 0.6));
    refill();
    game.set({ talk: undefined, near: undefined, captionOn: false, free: false, night: false });
    game.set({ travel: undefined, going: undefined });
    if (!warp) audio.mood('castle');
    warmFirst(back ? 'city' : 'field');
    if (!asked && !back) this.herald = walker(BEARER.x, BEARER.y, 'up');
    this.script = back ? this.comeback(warp) : this.story(asked);
  }

  protected paint(dt: number): void {
    this.t += dt;
    audio.feed();
    this.script.next(dt);
    if (!this.led) this.player.update(dt, this.control);
    this.player.follow(dt, this.aim);
    if (this.control) autosave(dt, 'castle', this.player.body);
    this.draw();
    if (this.dark > 0) fade(0x050103, Math.ceil(this.dark * 16) / 16);
    this.warp.over(dt);
  }

  /* ---------- o roteiro ---------- */
  private *lead(x: number, y: number, speed: number): Script {
    this.led = true;
    for (let dt = 0; !this.player.goTo(x, y, dt, speed);) dt = yield;
    this.led = false;
  }
  /** quem joga anda livre até acontecer algo; each recebe cada quadro e devolve true para parar */
  private *roam(each: () => boolean): Script {
    walk.clear();
    game.set({ free: true });
    this.control = true;
    while (!each() || this.player.busy) yield;
    this.control = false;
    walk.clear();
    game.set({ free: false, near: undefined });
  }
  private near(label: string | undefined): void {
    if (game.get().near !== label) game.set({ near: label });
  }
  private *say(lines: SceneSpeech[]): Script {
    this.control = false;
    yield* this.voices.say(lines);
  }

  private *story(asked: boolean): Script {
    const { player } = this,
      h = player.body;
    yield* wait(1, (u) => (this.dark = 1 - u));
    if (asked) {
      game.set({ caption: CASTLE_NAME, captionOn: true });
      let shown = 3.4,
        last = this.t;
      yield* this.roam(() => {
        shown -= this.t - last;
        last = this.t;
        if (shown <= 0 && game.get().captionOn) game.set({ captionOn: false });
        return h.y < NEAR;
      });
      game.set({ captionOn: false });
      yield* this.audience();
    }
    yield* this.search();
  }

  private *audience(): Script {
    const { player, voices } = this,
      h = player.body,
      T = CASTLE_TALK;
    /* primeiro, o salão inteiro, com o biombo de ouro; depois, a câmera desce até os dois */
    this.aim = { x: THRONE.x, y: 126 };
    /* dá a volta pelo tapete, sem atravessar lanternas nem guardas */
    if (Math.abs(h.x - HALL_SEAT.x) > 24) yield* this.lead(HALL_SEAT.x, Math.max(h.y, 300), 84);
    yield* this.lead(HALL_SEAT.x, HALL_SEAT.y, 84);
    h.facing = 'up';
    yield* wait(0.6);
    /* ajoelha-se diante dele */
    player.low = true;
    yield* wait(0.7);
    this.aim = { x: THRONE.x, y: 182 };
    yield* wait(1);
    yield* voices.say(T.audiencia);
    player.low = false;
    yield* wait(0.5);
    yield* voices.say(T.matsumai);
    yield* voices.say(T.nokori);

    /* a porta se abre com um estrondo */
    audio.door();
    player.jolt(3, 0.4);
    const m = (this.herald = walker(HALL_DOOR.x + 6, HALL_DOOR.y + 6, 'up'));
    this.aim = { x: THRONE.x, y: 262 };
    h.facing = 'down';
    yield* stroll(m, HALL_SEAT.x + 14, 300, 168);
    yield* stroll(m, BEARER.x, BEARER.y, 130);
    m.facing = 'up';
    m.turn = 0;
    h.facing = 'right';
    this.aim = { x: THRONE.x + 10, y: 192 };
    yield* voices.say(T.mensagem.slice(0, 1));
    h.facing = 'up';
    yield* voices.say(T.mensagem.slice(1));
    yield* voices.say(T.pedido);

    /* a lembrança: o braço se acende */
    audio.mend();
    game.set({ caption: MEMORY, captionOn: true });
    yield* wait(3.8, (u) => {
      this.spark = Math.sin(Math.min(1, u * 1.6) * Math.PI * 0.5);
      player.casting = Math.min(0.55, u * 1.5);
    });
    game.set({ captionOn: false });
    yield* wait(0.6, (u) => {
      this.spark = 1 - u;
      player.casting = 0.55 * (1 - u);
    });
    player.casting = undefined;
    this.spark = 0;
    yield* voices.say(T.lembranca);
    audio.success();
    game.set({ quest: 'seek' });
    saveAt('castle', HALL_SEAT);
    this.aim = undefined;
  }

  /** livre no salão, até abrir o portal pensando nela */
  private *search(): Script {
    const { player } = this,
      h = player.body,
      T = CASTLE_TALK;
    for (;;) {
      let next: 'portal' | 'talk' | 'door' = 'portal';
      yield* this.roam(() => {
        if (player.busy) {
          this.near(undefined);
          return false;
        }
        const close = Math.hypot(h.x - THRONE.x, h.y - 192) < 22;
        this.near(close ? 'Conversar: Shogun' : 'Abrir o portal');
        if (h.y > LEAVING) next = 'door';
        else if (walk.wants('portal')) next = 'portal';
        else if (walk.wants('talk')) next = close ? 'talk' : 'portal';
        else return false;
        return true;
      });
      /* o compilador não vê a troca feita dentro da função */
      const what = next as string;
      if (what === 'talk') {
        h.facing = 'up';
        yield* this.say(T.espera);
      } else if (what === 'door') {
        yield* this.say(T.fica);
        yield* this.lead(HALL_DOOR.x, LEAVING - 26, 80);
      } else break;
    }
    yield* this.leave();
  }

  private *leave(): Script {
    const { player } = this,
      h = player.body;
    /* no tapete, longe do estrado e das colunas, há espaço para o portal */
    if (Math.abs(h.x - HALL_SEAT.x) > 26 || h.y < 262) yield* this.lead(HALL_SEAT.x, Math.max(264, h.y), 90);
    this.aim = { x: h.x, y: h.y - 40 };
    let said = 0;
    yield* this.warp.depart(
      player,
      'field',
      (a, b, v) => this.lead(a, b, v),
      (u) => {
        const next = TURMOIL[said];
        if (next && u > next[0]) {
          said++;
          game.set({ caption: next[1], captionOn: true });
        }
        if (u > 0.95) game.set({ captionOn: false });
      },
    );
    game.set({ quest: 'field', captionOn: false });
    saveAt('field', FIELD_START);
    this.scene.start('field', {});
    for (;;) yield;
  }

  /* ---------- a volta ---------- */
  /** chega do campo das sakuras, conta tudo ao shogun e sai pela porta */
  private *comeback(warp: Origin | undefined): Script {
    const { player, voices } = this,
      h = player.body,
      T = CASTLE_TALK;
    if (warp) {
      this.dark = 0;
      this.aim = { x: h.x, y: h.y - 34 };
      yield* this.warp.arrive(player, warp, (a, b, v) => this.lead(a, b, v));
      audio.mood('castle');
      this.aim = undefined;
    } else yield* wait(1, (u) => (this.dark = 1 - u));
    if (game.get().quest === 'report') {
      if (!warp) yield* this.roam(() => h.y < NEAR);
      this.aim = { x: THRONE.x, y: 182 };
      if (Math.abs(h.x - HALL_SEAT.x) > 24) yield* this.lead(HALL_SEAT.x, Math.max(h.y, 300), 84);
      yield* this.lead(HALL_SEAT.x, HALL_SEAT.y, 84);
      h.facing = 'up';
      yield* wait(0.5);
      yield* voices.say(T.volteiShogun);
      audio.success();
      game.set({ quest: 'south' });
      saveAt('castle', HALL_SEAT);
      this.aim = undefined;
    }
    let asks = false;
    for (;;) {
      yield* this.roam(() => {
        const close = !player.busy && Math.hypot(h.x - THRONE.x, h.y - 192) < 40;
        this.near(close ? 'Conversar: Shogun' : undefined);
        asks = close && walk.wants('talk');
        return asks || h.y > LEAVING;
      });
      if (!asks) break;
      h.facing = 'up';
      yield* this.say(T.vaShogun);
    }
    /* desce a ponte do castelo, de volta à cidade */
    audio.door();
    yield* wait(0.8, (u) => (this.dark = u));
    saveAt('city', BRIDGE);
    this.scene.start('city', { at: BRIDGE });
    for (;;) yield;
  }

  /* ---------- o desenho ---------- */
  private draw(): void {
    const { t, player, voices, herald } = this,
      h = player.body,
      v = openView(180, 228, true),
      { x } = v,
      { ox, oy } = player.frame(v, HALL_LAND),
      talks = Math.floor(t * 7) % 2 === 0,
      someone = (who: Who, X: number, Y: number, facing: Facing, low = false): Prop => ({
        base: Y,
        draw: () => person(x, who, X, Y, { facing, t: t + X, low, talking: talks && voices.speaker === who }),
      }),
      things: Prop[] = [
        ...HALL_PROPS.filter(
          ({ area: [X, Y, w, a] }) => X < ox + v.w && X + w > ox && Y < oy + v.h && Y + a > oy,
        ),
        ...this.warp.props(),
        ...HALL_GUARDS.map(([X, Y, facing]) => someone('guard', X, Y, facing)),
        someone('shogun', THRONE.x, THRONE.y, 'down', true),
        {
          base: this.warp.floor(h.y),
          draw: () => player.draw(x, talks && voices.speaker === 'hero'),
        },
      ];
    if (herald)
      things.push({
        base: herald.y,
        draw: () =>
          person(x, 'herald', herald.x, herald.y, {
            ...look(herald),
            t,
            low: Math.hypot(herald.vx, herald.vy) < 6 && herald.y < 300,
            talking: talks && voices.speaker === 'herald',
          }),
      });
    x.fillStyle = '#0a0608';
    x.fillRect(0, 0, v.w, v.h);
    x.save();
    x.translate(-ox, -oy);
    x.drawImage(hallMap(), 0, 0);
    things.sort((a, b) => a.base - b.base).forEach((p) => p.draw(x, t));
    x.restore();
    night(v, ox, oy, t, 0.6, [[h.x, h.y - 18, 60, 0.3], ...this.warp.lights()], HALL_LIGHTS, false);
    x.save();
    x.translate(-ox, -oy);
    hallAir(x, t);
    if (this.spark > 0) glow(x, h.x, h.y - 26, 110, '90,180,255', 0.55 * this.spark);
    player.shine(x);
    this.warp.air(x, h, t);
    x.restore();
    mood(v, '14,4,8', 0.5, '#fff2e0');
    showView(v.scale, true);
  }
}
