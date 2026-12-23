import { ATTACK_TALK, TO_BE_CONTINUED } from '../../art/attackScript';
import { fade } from '../../art/frame';
import { lerp, ss } from '../../art/util';
import { audio } from '../../audio/AudioDirector';
import { mood, openView, showView } from '../../pixel/draw';
import { eyelids } from '../../pixel/dream';
import {
  CLEARING,
  END,
  GROVE,
  GROVE_PROPS,
  atBack,
  farFire,
  groveAir,
  groveMap,
  moonlight,
  openAt,
  trail,
} from '../../pixel/grove';
import type { Prop } from '../../pixel/house';
import { night, type Light } from '../../pixel/night';
import { person } from '../../pixel/people';
import { cinders } from '../../pixel/ruin';
import { game } from '../../state/game';
import { autosave, saveAt } from '../../state/save';
import { refill } from '../../state/vitals';
import { Player } from '../Player';
import { Voices, wait, type Script } from '../stage';
import { walk } from '../walk';
import { look, steer, walker, type Walker } from '../walker';
import { StageScene } from './StageScene';

export const GROVE_OVER = 'grove-over';
interface Mother {
  body: Walker;
  kneel: boolean;
}
/** onde a mãe deita quem joga */
export const BED = { x: CLEARING.x, y: CLEARING.y };
/** com dor, anda mais devagar */
const HURT_PACE = 0.8;

/** O bosque, de noite: a despedida da mãe e a fuga pela trilha. */
export class GroveScene extends StageScene {
  private t = 0;
  private player!: Player;
  private mother: Mother | undefined;
  private voices!: Voices;
  private script!: Script;
  /** quem joga está no comando? */
  private control = false;
  /** pálpebras: 2 abertas, 0 fechadas */
  private lids = 2;
  /** força do clarão da vila */
  private fire = 0.8;
  /** a tela escurecida, de 0 a 1 */
  private dark = 0;
  private aim: { x: number; y: number } | undefined;

  constructor() {
    super('grove');
  }

  init({ at }: { at?: { x: number; y: number } } = {}): void {
    this.t = 0;
    this.mother = this.aim = undefined;
    this.control = false;
    this.fire = 0.8;
    this.dark = 1;
    walk.clear();
    this.player = new Player(BED.x, BED.y, 'down', openAt);
    this.player.slow = HURT_PACE;
    this.player.hard = (x, y) => !openAt(x, y);
    this.voices = new Voices(() => this.quake());
    refill();
    audio.mood('grove');
    game.set({ talk: undefined, near: undefined, captionOn: false, night: true });
    const fled = game.get().quest === 'flee';
    if (fled && at && openAt(at.x, at.y)) this.player.place(at.x, Math.max(END + 30, at.y));
    this.lids = fled ? 2 : 0;
    this.script = this.story(fled);
  }

  /** um estrondo na vila, que chega abafado até aqui */
  private quake(): void {
    this.player.jolt(3, 0.9);
    this.fire = 1.7;
    audio.boom(0.5);
  }

  protected paint(dt: number): void {
    this.t += dt;
    audio.feed();
    this.script.next(dt);
    this.fire += (0.8 - this.fire) * (1 - Math.exp(-dt * 1.4));
    this.player.update(dt, this.control);
    this.player.follow(dt, this.aim);
    if (this.control) autosave(dt, 'grove', this.player.body);
    this.draw();
  }

  /* ---------- o roteiro ---------- */
  private *story(fled: boolean): Script {
    if (fled) yield* wait(0.7, (u) => (this.dark = 1 - u));
    else yield* this.farewell();
    yield* this.flight();
  }

  private *farewell(): Script {
    const { player, voices } = this,
      h = player.body,
      m: Mother = (this.mother = { body: walker(BED.x + 2, BED.y - 9, 'down'), kneel: true });
    game.set({ free: false });
    player.lying = { fall: 1, shut: true };
    this.aim = { x: h.x, y: h.y - 22 };
    yield* wait(1.6);
    this.dark = 0;
    yield* voices.say(ATTACK_TALK.chamado);
    /* abre os olhos aos poucos, pisca e abre de vez */
    player.lying = { fall: 1, shut: false };
    yield* wait(1.1, (u) => (this.lids = 0.7 * ss(0, 1, u)));
    yield* wait(0.5, (u) => (this.lids = 0.7 * (1 - ss(0, 1, u))));
    yield* wait(1.5, (u) => (this.lids = 2 * ss(0, 1, u)));
    yield* wait(0.5);
    yield* voices.say(ATTACK_TALK.bosque.slice(0, 4));

    /* senta com a ajuda dela */
    yield* wait(0.45, (u) => (player.lying = { fall: 1 - u, shut: false }));
    player.lying = undefined;
    player.low = true;
    m.body.x = h.x + 27;
    m.body.y = h.y - 1;
    m.body.facing = 'left';
    h.facing = 'right';
    yield* wait(0.5);
    yield* voices.say(ATTACK_TALK.bosque.slice(4));

    /* ela se levanta */
    m.kneel = false;
    yield* wait(0.7);
    yield* voices.say(ATTACK_TALK.adeus);
    yield* wait(0.8);

    /* anda na direção do fogo, para, e olha para trás uma última vez */
    this.aim = undefined;
    yield* this.go(CLEARING.x + 14, CLEARING.y + 58, 52);
    this.aim = { x: h.x + 6, y: h.y + 4 };
    h.facing = 'down';
    yield* wait(0.5);
    player.low = false;
    yield* voices.say(ATTACK_TALK.chama);
    yield* wait(0.9);
    m.body.facing = 'up';
    m.body.turn = 0;
    yield* wait(1.1);
    yield* voices.say(ATTACK_TALK.ultima);
    yield* wait(0.5);
    yield* this.go(CLEARING.x, GROVE.h + 30, 168);
    this.mother = undefined;
    yield* wait(1.1);
    this.quake();
    yield* wait(2);
    this.aim = undefined;
    game.set({ quest: 'flee' });
    saveAt('grove', BED);
  }

  /** a mãe anda até um ponto; se ele fica fora do mapa, ela some por ali */
  private *go(x: number, y: number, speed: number): Script {
    const m = this.mother!.body;
    for (let dt = 0; ; dt = yield) {
      const left = Math.hypot(x - m.x, y - m.y);
      if (left < 4) break;
      steer(m, ((x - m.x) / left) * speed, ((y - m.y) / left) * speed, dt, speed, 1.4);
    }
    for (let i = 0; i < 10; i++) steer(m, 0, 0, yield, speed, 1.4);
  }

  private *flight(): Script {
    const { player, voices } = this,
      h = player.body;
    game.set({ free: true });
    this.control = true;
    walk.clear();
    let asked = false;
    while (h.y > END) {
      yield;
      /* quem tenta voltar lembra do que ela pediu */
      if (!atBack(h.y)) asked = false;
      else if (!asked && !player.busy) {
        asked = true;
        this.control = false;
        yield* voices.say(ATTACK_TALK.volta);
        this.control = true;
      }
    }
    /* a trilha continua, mas a história, por enquanto, para aqui */
    this.control = false;
    saveAt('grove', { x: trail(END + 60), y: END + 60 });
    game.set({ free: false, caption: TO_BE_CONTINUED });
    yield* wait(1.8, (u) => (this.dark = u));
    game.set({ captionOn: true });
    yield* wait(4);
    game.set({ captionOn: false });
    yield* wait(1.2);
    this.game.events.emit(GROVE_OVER);
    for (;;) yield;
  }

  private draw(): void {
    const { t, player, mother, voices } = this,
      h = player.body,
      v = openView(180, 228, true),
      { x } = v,
      { ox, oy } = player.frame(v, GROVE),
      talks = Math.floor(t * 7) % 2 === 0,
      /* quanto mais longe da vila, mais fraco o clarão dela */
      fire = this.fire * lerp(0.12, 1, ss(500, 1300, h.y));
    x.fillStyle = '#060a12';
    x.fillRect(0, 0, v.w, v.h);
    x.save();
    x.translate(-ox, -oy);
    x.drawImage(groveMap(), 0, 0);
    /* em telas mais largas que o bosque, a mata continua espelhada dos dois lados */
    if (v.w > GROVE.w)
      for (const side of [0, GROVE.w * 2]) {
        x.save();
        x.translate(side, 0);
        x.scale(-1, 1);
        x.drawImage(groveMap(), 0, 0);
        x.restore();
      }
    const things: Prop[] = GROVE_PROPS.filter(
      ({ area: [X, Y, w, a] }) => X < ox + v.w && X + w > ox && Y < oy + v.h && Y + a > oy,
    );
    things.push({ base: h.y, draw: () => player.draw(x, talks && voices.speaker === 'hero') });
    if (mother) {
      const { body: m, kneel } = mother;
      things.push({
        base: m.y,
        draw: () =>
          person(x, 'mother', m.x, m.y, {
            ...look(m),
            t,
            low: kneel,
            talking: talks && voices.speaker === 'mother',
          }),
      });
    }
    things.sort((a, b) => a.base - b.base).forEach((p) => p.draw(x, t));
    x.restore();
    const lights: Light[] = [
      [h.x, h.y - 18, 78, 0.55],
      [CLEARING.x, GROVE.h, 260, 0.9 * fire],
    ];
    if (mother) lights.push([mother.body.x, mother.body.y - 18, 60, 0.4]);
    night(v, ox, oy, t, 1, lights, []);
    x.save();
    x.translate(-ox, -oy);
    moonlight(x, t, oy, v.h);
    farFire(x, t, fire);
    groveAir(x, t, oy, v.h);
    x.restore();
    if (fire > 0.3) cinders(x, v.w, v.h, t, Math.round(22 * Math.min(1, fire)), ox, oy);
    mood(v, '4,6,16', 0.66, '#dfe6ff');
    if (this.lids < 2) eyelids(this.lids, v.w, v.h, x);
    showView(v.scale, true);
    if (this.dark > 0) fade(0x050103, Math.ceil(this.dark * 16) / 16);
  }
}
