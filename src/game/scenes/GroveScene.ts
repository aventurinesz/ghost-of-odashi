import { ATTACK_TALK, TO_BE_CONTINUED } from '../../art/attackScript';
import { fade } from '../../art/frame';
import { DAZE, SPIRIT_TALK } from '../../art/spiritScript';
import { cl, lerp, ss } from '../../art/util';
import { audio } from '../../audio/AudioDirector';
import { beast, eyes, type Mode } from '../../pixel/beasts';
import { glow, mood, openView, showView } from '../../pixel/draw';
import { eyelids } from '../../pixel/dream';
import {
  CLEARING,
  END,
  GLADE,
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
import type { SceneSpeech } from '../../art/villageScript';
import type { Prop } from '../../pixel/house';
import { burst, healing, matsumai, type Spirit } from '../../pixel/matsumai';
import { night, type Light } from '../../pixel/night';
import { person } from '../../pixel/people';
import { cinders } from '../../pixel/ruin';
import { HEART, swoon } from '../../pixel/swoon';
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
/** criatura que segue o rastro de quem está ferido */
interface Stalker {
  x: number;
  y: number;
  s: number;
  mode: Mode;
  step: number;
  melt: number;
}
/** onde a mãe deita quem joga */
export const BED = { x: CLEARING.x, y: CLEARING.y };
/** com dor, anda mais devagar */
const HURT_PACE = 0.8;
/** quase sem forças, mais devagar ainda */
const LAST_PACE = 0.4;
/** a partir desta altura do mapa, a visão começa a falhar */
const DAZED = 1250;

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
  /** quanto da visão já se foi, de 0 a 1 */
  private ebb = 0;
  /** segundos até a próxima batida do coração */
  private pulse = 0;
  private spirit: Spirit | undefined;
  private stalkers: Stalker[] = [];
  /** a energia azul: força e quanto dela já se juntou no ombro */
  private energy = { k: 0, bind: 0 };
  /** segundos desde cada clarão */
  private blasts: { x: number; y: number; t: number; size: number }[] = [];

  constructor() {
    super('grove');
  }

  init({ at }: { at?: { x: number; y: number } } = {}): void {
    this.t = 0;
    this.mother = this.aim = this.spirit = undefined;
    this.ebb = this.pulse = 0;
    this.stalkers = [];
    this.energy = { k: 0, bind: 0 };
    this.blasts = [];
    this.control = false;
    this.fire = 0.8;
    this.dark = 1;
    walk.clear();
    this.player = new Player(BED.x, BED.y, 'down', openAt);
    this.player.slow = HURT_PACE;
    this.player.hard = (x, y) => !openAt(x, y);
    this.voices = new Voices(() => this.quake());
    refill();
    const { quest } = game.get(),
      healed = quest === 'forge',
      fled = quest === 'flee' || healed;
    audio.mood(healed ? 'road' : 'grove');
    game.set({ talk: undefined, near: undefined, captionOn: false, night: true });
    if (healed) this.player.slow = 1;
    if (fled && at && openAt(at.x, at.y)) {
      /* quem parou perto da clareira recomeça um pouco antes dela */
      const y = healed ? Math.max(END + 30, at.y) : Math.max(GLADE.y + 150, at.y);
      this.player.place(y === at.y ? at.x : trail(y), y);
    }
    if (!healed) this.ebb = this.lost();
    this.lids = fled ? 2 : 0;
    this.script = this.story(fled, healed);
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
    for (const b of this.blasts) b.t += dt;
    this.blasts = this.blasts.filter((b) => b.t < 1.4);
    if (this.ebb > 0.12 && (this.pulse -= dt) <= 0) {
      this.pulse = HEART;
      audio.heart(cl(this.ebb * 1.1));
    }
    this.player.follow(dt, this.aim);
    if (this.control) autosave(dt, 'grove', this.player.body);
    this.draw();
  }

  /* ---------- o roteiro ---------- */
  private *story(fled: boolean, healed: boolean): Script {
    if (fled) yield* wait(0.7, (u) => (this.dark = 1 - u));
    else yield* this.farewell();
    if (!healed) {
      yield* this.flight();
      yield* this.encounter();
    }
    yield* this.road();
  }

  /** quanto da visão a distância já percorrida levou, de 0 a 1 */
  private lost(): number {
    return cl((DAZED - this.player.body.y) / (DAZED - GLADE.y)) ** 1.15;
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

  /** anda livre até uma altura do mapa; each roda a cada quadro, e back é dito a quem volta */
  private *roam(until: number, back: SceneSpeech[], each?: (dt: number) => void): Script {
    const { player, voices } = this,
      h = player.body;
    game.set({ free: true });
    this.control = true;
    walk.clear();
    let asked = false;
    while (h.y > until) {
      /* o yield fica fora da chamada: sem each, ele não seria executado */
      const dt = yield;
      each?.(dt);
      if (!atBack(h.y)) asked = false;
      else if (!asked && !player.busy) {
        asked = true;
        this.control = false;
        yield* voices.say(back);
        this.control = true;
      }
    }
    /* termina o golpe ou o salto antes de a cena começar */
    this.control = false;
    game.set({ free: false, captionOn: false });
  }

  /** quanto mais anda, mais a visão falha e mais as pernas pesam */
  private *flight(): Script {
    const { player } = this;
    let said = DAZE.filter(([k]) => k < this.ebb).length,
      left = 0;
    yield* this.roam(GLADE.y + 6, ATTACK_TALK.volta, (dt) => {
      /* voltar não devolve o sangue que se perdeu */
      const goal = Math.max(this.ebb, this.lost());
      this.ebb += (goal - this.ebb) * (1 - Math.exp(-dt * 3));
      player.slow = lerp(HURT_PACE, LAST_PACE, this.ebb);
      if (this.ebb > 0.6) audio.mood('numb');
      const next = DAZE[said];
      if (next && this.ebb > next[0]) {
        said++;
        left = 3.6;
        game.set({ caption: next[1], captionOn: true });
        player.jolt(2, 0.5);
      } else if (left > 0 && (left -= dt) <= 0) game.set({ captionOn: false });
    });
  }

  private flash(x: number, y: number, size: number): void {
    this.blasts.push({ x, y, t: 0, size });
  }

  /** as forças acabam, os monstros chegam, e Matsumai aparece */
  private *encounter(): Script {
    const { player, voices } = this,
      h = player.body;
    audio.mood('numb');
    yield* wait(0.5);
    h.facing = 'left';
    player.low = true;
    player.jolt(3, 0.5);
    this.aim = { x: h.x - 8, y: h.y - 26 };
    yield* wait(1.1, (u) => (this.ebb = Math.max(this.ebb, 0.9 * u)));
    yield* voices.say(SPIRIT_TALK.joelhos);
    yield* wait(1, (u) => (this.lids = 2 - 0.9 * ss(0, 1, u)));

    /* eles seguiram o rastro */
    audio.growl(false);
    this.stalkers = [
      [104, -26, 46, -13],
      [-116, 14, -52, 8],
      [92, 58, 42, 30],
    ].map(([x, y]) => ({ x: h.x + x!, y: h.y + y!, s: x! > 0 ? -1 : 1, mode: 'walk', step: 0, melt: 0 }));
    const from = this.stalkers.map(({ x, y }) => ({ x, y })),
      to = [
        [46, -13],
        [-52, 8],
        [42, 30],
      ];
    yield* wait(2.6, (u) =>
      this.stalkers.forEach((f, i) => {
        f.x = lerp(from[i]!.x, h.x + to[i]![0]!, u);
        f.y = lerp(from[i]!.y, h.y + to[i]![1]!, u);
        f.step = u * 2.4 + i * 0.3;
      }),
    );
    yield* voices.say(SPIRIT_TALK.monstros);
    yield* wait(0.8, (u) => (this.lids = 1.1 - 0.55 * ss(0, 1, u)));
    for (const f of this.stalkers) f.mode = 'wind';
    audio.growl(true);
    yield* wait(0.55);

    /* um clarão azul os desfaz */
    const g: Spirit = (this.spirit = { x: h.x - 47, y: h.y - 4, here: 0, cast: false });
    audio.mood('spirit');
    audio.arrive();
    this.flash(g.x, g.y - 34, 1.3);
    player.jolt(4, 0.5);
    this.lids = 2;
    for (const f of this.stalkers) f.mode = 'hurt';
    yield* wait(1.3, (u) => {
      for (const f of this.stalkers) f.melt = u;
      this.ebb = lerp(0.9, 0.5, u);
    });
    audio.dissolve();
    this.stalkers = [];
    this.aim = { x: h.x - 23, y: h.y - 34 };
    yield* wait(2.4, (u) => (g.here = ss(0, 1, u)));
    yield* wait(0.4);
    yield* voices.say(SPIRIT_TALK.chegada);

    /* a cura: a visão volta ao normal */
    g.cast = true;
    yield* wait(0.5);
    audio.mend();
    yield* wait(3.6, (u) => {
      this.energy.k = cl(u * 3);
      this.ebb = 0.5 * (1 - ss(0.15, 0.95, u));
    });
    this.ebb = 0;
    yield* voices.say(SPIRIT_TALK.estranho);

    /* a energia corre para o ombro e toma a forma de um braço */
    audio.mend();
    yield* wait(1.9, (u) => {
      this.energy.bind = ss(0, 1, u);
      g.here = 1 - 0.25 * Math.sin(u * Math.PI);
    });
    audio.awaken();
    player.jolt(6, 0.8);
    this.flash(h.x, h.y - 22, 1.5);
    /* pisca entre existir e não existir, até firmar */
    yield* wait(1.1, (u) => {
      const on = u > 0.75 || Math.sin(u * 46) > 0.6 - u * 1.4;
      player.radiant = on;
      player.maimed = !on;
      this.energy.k = 1 - u;
    });
    player.radiant = true;
    player.maimed = false;
    this.energy = { k: 0, bind: 0 };
    g.cast = false;
    yield* wait(0.5);
    player.low = false;
    yield* wait(0.6);
    yield* voices.say(SPIRIT_TALK.braco);

    /* o espírito não aguenta mais ficar */
    yield* wait(1.2, (u) => (g.here = 1 - 0.45 * u));
    yield* voices.say(SPIRIT_TALK.adeus);
    yield* wait(1.8, (u) => (g.here = 0.55 * (1 - u)));
    this.flash(g.x, g.y - 40, 0.6);
    this.spirit = undefined;
    yield* wait(1.4);
    h.facing = 'down';
    yield* wait(0.7);
    yield* voices.say(SPIRIT_TALK.sozinho);
    this.aim = undefined;
    player.slow = 1;
    audio.mood('road');
    game.set({ quest: 'forge' });
    saveAt('grove', { x: h.x, y: h.y });
  }

  /** a caminho das montanhas; a história, por enquanto, para no fim da trilha */
  private *road(): Script {
    yield* this.roam(END, SPIRIT_TALK.volta);
    saveAt('grove', { x: trail(END + 60), y: END + 60 });
    game.set({ caption: TO_BE_CONTINUED });
    yield* wait(1.8, (u) => (this.dark = u));
    game.set({ captionOn: true });
    yield* wait(4);
    game.set({ captionOn: false });
    yield* wait(1.2);
    this.game.events.emit(GROVE_OVER);
    for (;;) yield;
  }

  private draw(): void {
    const { t, player, mother, voices, spirit, energy } = this,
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
    for (const f of this.stalkers)
      things.push({
        base: f.y,
        draw: () => beast(x, 'imp', f.x, f.y, { s: f.s, mode: f.mode, step: f.step, melt: f.melt }),
      });
    things.sort((a, b) => a.base - b.base).forEach((p) => p.draw(x, t));
    x.restore();
    const lights: Light[] = [
      [h.x, h.y - 18, 78, 0.55],
      [CLEARING.x, GROVE.h, 260, 0.9 * fire],
    ];
    for (const f of this.stalkers) lights.push([f.x, f.y - 16, 40, 0.6 * (1 - f.melt)]);
    if (mother) lights.push([mother.body.x, mother.body.y - 18, 60, 0.4]);
    night(v, ox, oy, t, 1, lights, []);
    x.save();
    x.translate(-ox, -oy);
    moonlight(x, t, oy, v.h);
    farFire(x, t, fire);
    groveAir(x, t, oy, v.h);
    for (const f of this.stalkers) if (!f.melt) eyes(x, 'imp', f.x, f.y, f.s, t + f.x);
    if (spirit) {
      /* a luz dela alcança o chão e quem está perto */
      glow(x, spirit.x + 18, spirit.y - 6, 120, '60,130,230', 0.34 * spirit.here);
      matsumai(x, spirit, t, talks && voices.speaker === 'matsumai');
      healing(x, { x: spirit.x + 19, y: spirit.y - 48 }, h, energy.k, energy.bind, t);
    }
    player.shine(x);
    x.restore();
    if (fire > 0.3) cinders(x, v.w, v.h, t, Math.round(22 * Math.min(1, fire)), ox, oy);
    mood(v, '4,6,16', 0.66, '#dfe6ff');
    swoon(v, this.ebb, t);
    /* os clarões atravessam até a visão turva */
    x.save();
    x.translate(-ox, -oy);
    for (const b of this.blasts) burst(x, b.x, b.y, b.t / 1.4, b.size);
    x.restore();
    if (this.lids < 2) eyelids(this.lids, v.w, v.h, x);
    showView(v.scale, true);
    if (this.dark > 0) fade(0x050103, Math.ceil(this.dark * 16) / 16);
  }
}
