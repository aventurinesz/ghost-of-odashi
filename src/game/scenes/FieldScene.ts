import { WHISPERED } from '../../art/cityScript';
import { CASTLE_TALK, DRIFTING, FIELD_NAME, NOKORI_POWER } from '../../art/castleScript';
import { fade } from '../../art/frame';
import { cl, lerp, sin, ss } from '../../art/util';
import { audio } from '../../audio/AudioDirector';
import { glow, mood, openView, showView } from '../../pixel/draw';
import { eyelids } from '../../pixel/dream';
import type { Prop } from '../../pixel/house';
import { haze } from '../../pixel/land';
import { burst, matsumai, type Spirit } from '../../pixel/matsumai';
import { night } from '../../pixel/night';
import {
  FAR,
  FIELD_END,
  FIELD_LAND,
  FIELD_PROPS,
  FIELD_SOLID,
  FIELD_START,
  SHRINE,
  SPHERE,
  bestow,
  cleanse,
  drift,
  fieldAir,
  fieldBack,
  fieldGround,
  fieldLights,
  fieldOpen,
  rot,
  siphon,
  sphere,
  taint,
  veins,
} from '../../pixel/sakuraField';
import { HEART, swoon } from '../../pixel/swoon';
import { HALL_DOOR } from '../../pixel/castle';
import { doubting, game, since } from '../../state/game';
import { wilt } from '../../state/light';
import { autosave, saveAt } from '../../state/save';
import { refill } from '../../state/vitals';
import { Player } from '../Player';
import { Voices, wait, type Script } from '../stage';
import { walk } from '../walk';
import { Warp } from '../warp';
import { warmFirst } from '../warm';
import { bumps } from './HighScene';
import { StageScene } from './StageScene';

/** quanto a visão falha enquanto se procura por ela, e ao encontrá-la e depois que ela acorda */
const BLUR = 0.52;
const SHOCK = 0.32;
/** o quanto a visão falha enquanto ele absorve os males */
const STRAIN = 0.4;
const CLEARER = 0.2;
/** a força dos males na esfera depois que ela acorda, e depois que ela os recolhe */
const LEFT = 0.35;
const CALM = 0.08;
/** as pernas pesam */
const PACE = 0.62;
/** de onde se absorvem os males */
const STAND = { x: SHRINE.x, y: SHRINE.y + 62 };

/**
 * O campo das sakuras infinitas: a visão turva, Matsumai tomada pelos males da esfera, o despertar dela e a conversa
 * em que ela entrega o poder de entrar na Dimensão Nokori.
 */
export class FieldScene extends StageScene {
  private t = 0;
  private player!: Player;
  private voices!: Voices;
  private script!: Script;
  private control = false;
  private led = false;
  private dark = 0;
  private lids = 2;
  private pale = 0;
  private ebb = BLUR;
  private pulse = 0;
  private aim: { x: number; y: number } | undefined;
  private spirit!: Spirit;
  /** a força dos males: na esfera, no chão e no fio que a liga a Matsumai */
  private evil = 1;
  private bond = 1;
  /** os males que o braço de luz puxa */
  private pull = 0;
  /** a corrupção que corre da terra para ela */
  private sweep = 0;
  /** o poder a caminho do braço: quanto já andou, e a força */
  private gift = { u: 0, k: 0 };
  private warp = new Warp();
  private blasts: { x: number; y: number; t: number; size: number }[] = [];

  constructor() {
    super('field');
  }

  init({ at }: { at?: { x: number; y: number } } = {}): void {
    /* ela já acordou, e a conversa ainda não acabou */
    const awake = since(game.get().quest, 'woken');
    this.t = this.pulse = this.pale = this.pull = this.dark = this.sweep = 0;
    this.gift = { u: 0, k: 0 };
    this.warp = new Warp();
    rot.reach = FAR;
    this.ebb = awake ? CLEARER : BLUR;
    this.lids = 2;
    this.evil = awake ? LEFT : 1;
    this.bond = awake ? 0 : 1;
    this.blasts = [];
    this.control = this.led = false;
    this.aim = undefined;
    this.spirit = { ...SHRINE, here: 1, cast: false, evil: awake ? 0 : 1, shut: !awake };
    walk.clear();
    const free = (x: number, y: number) => fieldOpen(x, y) && !bumps(FIELD_SOLID, x, y);
    this.player = new Player(FIELD_START.x, FIELD_START.y, 'up', free);
    this.player.slow = PACE;
    this.player.hard = (x, y) => !free(x, y);
    this.voices = new Voices(() => this.player.jolt(3, 0.6));
    this.voices.warped = true;
    refill();
    if (awake) this.player.place(STAND.x, STAND.y);
    else if (at) {
      /* quem parou perto dela recomeça um pouco antes */
      const y = Math.max(FIELD_END + 90, at.y);
      this.player.place(y === at.y && free(at.x, y) ? at.x : drift(y), y);
    }
    audio.mood('field');
    game.set({ talk: undefined, near: undefined, captionOn: false, free: false, night: false });
    game.set({ travel: undefined, going: undefined });
    warmFirst(awake ? 'field' : 'castle');
    this.script = awake ? this.reunion() : this.story(!at);
  }

  protected paint(dt: number): void {
    this.t += dt;
    audio.feed();
    this.script.next(dt);
    if (!this.led) this.player.update(dt, this.control);
    for (const b of this.blasts) b.t += dt;
    this.blasts = this.blasts.filter((b) => b.t < 1.4);
    if (this.ebb > 0.3 && (this.pulse -= dt) <= 0) {
      this.pulse = HEART;
      audio.heart(cl(this.ebb * 0.8));
    }
    this.player.follow(dt, this.aim);
    if (this.control) autosave(dt, 'field', this.player.body);
    this.draw();
    this.warp.over(dt);
  }

  private *lead(x: number, y: number, speed: number): Script {
    this.led = true;
    for (let dt = 0; !this.player.goTo(x, y, dt, speed);) dt = yield;
    this.led = false;
  }
  private flash(x: number, y: number, size: number): void {
    this.blasts.push({ x, y, t: 0, size });
  }

  /* ---------- o roteiro ---------- */
  private *story(fallen: boolean): Script {
    if (fallen) yield* this.fall();
    else {
      this.dark = 1;
      yield* wait(0.9, (u) => (this.dark = 1 - u));
    }
    yield* this.wander();
    yield* this.rescue();
    yield* this.talk();
  }
  /** o jogo foi fechado no meio da conversa: ela recomeça */
  private *reunion(): Script {
    this.dark = 1;
    this.aim = { x: SHRINE.x, y: SHRINE.y - 4 };
    yield* wait(1.2, (u) => (this.dark = 1 - u));
    yield* this.talk();
  }

  /** o portal o cospe no chão; ele acorda sem entender onde está */
  private *fall(): Script {
    const { player, voices } = this,
      h = player.body;
    this.pale = 1;
    this.lids = 0;
    this.ebb = 1;
    player.lying = { fall: 1, shut: true };
    this.aim = { x: h.x, y: h.y - 24 };
    player.jolt(8, 1.2);
    audio.crash();
    yield* wait(1.4, (u) => (this.pale = 1 - u));
    yield* wait(1);
    player.lying = { fall: 1, shut: false };
    yield* wait(1.2, (u) => (this.lids = 0.8 * ss(0, 1, u)));
    yield* wait(0.6, (u) => (this.lids = 0.8 * (1 - ss(0, 1, u))));
    yield* wait(1.6, (u) => (this.lids = 2 * ss(0, 1, u)));
    yield* voices.say(CASTLE_TALK.acordar.slice(0, 1));
    yield* wait(0.6, (u) => (player.lying = { fall: 1 - u, shut: false }));
    player.lying = undefined;
    player.low = true;
    yield* wait(0.8);
    yield* voices.say(CASTLE_TALK.acordar.slice(1, 2));
    player.low = false;
    h.facing = 'up';
    this.aim = { x: h.x, y: h.y - 70 };
    yield* wait(1.8, (u) => (this.ebb = lerp(1, BLUR, u)));
    game.set({ caption: FIELD_NAME, captionOn: true });
    yield* wait(3.2);
    game.set({ captionOn: false });
    yield* voices.say(CASTLE_TALK.acordar.slice(2));
    this.aim = undefined;
  }

  /** anda entre as árvores até enxergar a luz vermelha */
  private *wander(): Script {
    const { player, voices } = this,
      h = player.body,
      far = () => cl((FIELD_START.y - h.y) / (FIELD_START.y - FIELD_END));
    let said = DRIFTING.filter(([k]) => k < far()).length,
      left = 0,
      asked = false;
    walk.clear();
    game.set({ free: true });
    this.control = true;
    while (h.y > FIELD_END || player.busy) {
      const dt = yield,
        next = DRIFTING[said];
      /* a visão vai e volta, em ondas */
      this.ebb = BLUR + 0.1 * sin(this.t * 0.7) + 0.1 * far();
      if (next && far() > next[0]) {
        said++;
        left = 3.8;
        game.set({ caption: next[1], captionOn: true });
        player.jolt(2, 0.5);
      } else if (left > 0 && (left -= dt) <= 0) game.set({ captionOn: false });
      if (!fieldBack(h.y)) asked = false;
      else if (!asked && !player.busy) {
        asked = true;
        this.control = false;
        game.set({ free: false });
        yield* voices.say(CASTLE_TALK.volta);
        game.set({ free: true });
        this.control = true;
      }
    }
    this.control = false;
    game.set({ free: false, captionOn: false });
  }

  /** encontra Matsumai, e puxa para si uma parte dos males */
  private *rescue(): Script {
    const { player, voices, spirit } = this,
      h = player.body,
      T = CASTLE_TALK;
    saveAt('field', { x: drift(FIELD_END + 90), y: FIELD_END + 90 });
    this.aim = { x: SHRINE.x + 12, y: SHRINE.y - 14 };
    audio.growl(true);
    player.jolt(3, 0.8);
    /* o susto clareia um pouco a visão */
    const dim = this.ebb;
    yield* wait(1.6, (u) => (this.ebb = lerp(dim, SHOCK, u)));
    yield* voices.say(T.encontra.slice(0, 1));
    yield* this.lead(STAND.x, STAND.y, 74);
    h.facing = 'up';
    h.turn = 0;
    yield* wait(0.6);
    yield* voices.say(T.encontra.slice(1));
    yield* wait(0.3);
    yield* voices.say(T.absorve);

    /* a mentira de Kurogane segura o braço, até quem joga decidir em quem acreditar */
    if (doubting()) {
      audio.gather();
      yield* wait(0.8, (u) => (player.casting = 0.6 * u));
      audio.growl(true);
      player.jolt(5, 0.8);
      this.flash(h.x - 8, h.y - 30, 0.6);
      game.set({ caption: WHISPERED.field, captionOn: true });
      yield* wait(0.5, (u) => (player.casting = 0.6 * (1 - u)));
      player.casting = undefined;
      player.low = true;
      yield* wait(2.4);
      yield* voices.say(T.recusa.slice(0, 1));
      game.set({ captionOn: false });
      yield* wait(0.5);
      player.low = false;
      yield* voices.say(T.recusa.slice(1));
    }

    /* o braço de luz se ergue, e os males mudam de caminho */
    audio.gather();
    yield* wait(1, (u) => (player.casting = ss(0, 1, u)));
    audio.tear();
    player.jolt(6, 1);
    yield* wait(2.2, (u) => {
      this.pull = ss(0, 0.5, u);
      this.bond = 1 - 0.6 * u;
      this.ebb = lerp(this.ebb, STRAIN, 0.05);
    });
    yield* voices.say(T.aguenta);
    audio.boom(0.9);
    player.jolt(7, 2.6);
    yield* wait(2.8, (u) => {
      this.bond = 0.4 * (1 - u);
      spirit.evil = 1 - ss(0.1, 0.95, u);
      this.evil = lerp(1, LEFT, u);
      this.ebb = STRAIN + 0.12 * sin(u * Math.PI);
    });
    this.bond = 0;
    spirit.evil = 0;

    /* um clarão azul fecha a esfera, e o que saiu dela fica no braço */
    audio.awaken();
    player.jolt(6, 0.8);
    this.flash(h.x, h.y - 26, 1.5);
    this.flash(SHRINE.x, SHRINE.y - 40, 1.2);
    yield* wait(1, (u) => {
      this.pull = 1 - u;
      player.casting = 1 - u;
      this.ebb = lerp(STRAIN, CLEARER, u);
    });
    player.casting = undefined;
    this.pull = 0;
    player.low = true;
    yield* wait(1.4);

    /* ela acorda */
    this.aim = { x: SHRINE.x, y: SHRINE.y - 4 };
    audio.arrive();
    yield* wait(1.5);
    spirit.shut = false;
    yield* wait(0.9);
    player.low = false;
    yield* wait(0.5);
    yield* voices.say(T.acorda);
    game.set({ quest: 'woken' });
    saveAt('field', STAND);
  }

  /** ela limpa a terra, ouve o que aconteceu e entrega o poder de entrar em Nokori */
  private *talk(): Script {
    const { player, voices, spirit } = this,
      h = player.body,
      T = CASTLE_TALK;
    yield* voices.say(T.corrupcao);

    /* a corrupção se solta da terra e volta para ela, de fora para dentro */
    this.aim = { x: SHRINE.x, y: SHRINE.y + 24 };
    audio.gather();
    spirit.cast = true;
    yield* wait(1.1, (u) => (this.sweep = u));
    audio.tear();
    player.jolt(3, 5);
    const from = this.evil,
      blur = this.ebb;
    let drum = 0;
    yield* wait(5.6, (u) => {
      rot.reach = FAR * (1 - ss(0, 1, u));
      this.evil = lerp(from, CALM, u);
      this.ebb = lerp(blur, 0, ss(0.4, 1, u));
      if (u > drum * 0.2) {
        drum++;
        audio.boom(0.35);
      }
    });
    rot.reach = 0;
    audio.awaken();
    player.jolt(5, 0.8);
    this.flash(SHRINE.x, SHRINE.y - 40, 1.7);
    yield* wait(0.9, (u) => (this.sweep = 1 - u));
    spirit.cast = false;
    voices.warped = false;
    audio.mood('spirit');
    yield* wait(1.6);
    this.aim = { x: SHRINE.x, y: SHRINE.y - 4 };
    yield* voices.say(T.limpo);
    yield* voices.say(T.relato);

    /* ela fecha os olhos e pensa */
    yield* wait(0.5);
    spirit.shut = true;
    yield* wait(2.4);
    audio.tired();
    yield* voices.say(T.suspiro.slice(0, 1));
    spirit.shut = false;
    yield* wait(0.5);
    yield* voices.say(T.suspiro.slice(1));
    yield* voices.say(T.como);
    yield* voices.say(T.passado);
    yield* voices.say(T.oferta);

    /* o poder se forma no peito dela, e atravessa até o braço */
    spirit.cast = true;
    audio.mend();
    yield* wait(1.5, (u) => {
      this.gift.k = u;
      player.casting = ss(0.2, 1, u);
    });
    yield* wait(2.6, (u) => {
      this.gift.u = ss(0, 1, u);
      spirit.weak = 0.62 * u;
    });
    wilt(2);
    audio.awaken();
    player.jolt(6, 0.9);
    this.flash(h.x - 8, h.y - 40, 1.4);
    game.set({ caption: NOKORI_POWER, captionOn: true });
    yield* wait(0.5, (u) => (this.gift.k = 1 - u));
    spirit.cast = false;
    yield* wait(1, (u) => (player.casting = 1 - u));
    player.casting = undefined;
    yield* wait(2.4);
    game.set({ captionOn: false });
    yield* voices.say(T.poder);
    yield* voices.say(T.termas);
    yield* this.leave();
  }

  /** abre um portal de volta para o salão do shogun */
  private *leave(): Script {
    const { player } = this;
    game.set({ quest: 'report' });
    saveAt('castle', HALL_DOOR);
    yield* this.lead(STAND.x, STAND.y + 74, 70);
    this.aim = { x: STAND.x, y: STAND.y + 30 };
    yield* this.warp.depart(player, 'city', (a, b, v) => this.lead(a, b, v), undefined, 'castle');
    this.scene.start('castle', { warp: 'field' });
    for (;;) yield;
  }

  /* ---------- o desenho ---------- */
  private draw(): void {
    const { t, player, voices, spirit, evil, bond } = this,
      h = player.body,
      v = openView(180, 228, true),
      { x } = v,
      { ox, oy } = player.frame(v, FIELD_LAND),
      talks = Math.floor(t * 7) % 2 === 0,
      close = oy < SHRINE.y + 220,
      chest = { x: SHRINE.x, y: SHRINE.y - 42 };
    x.fillStyle = '#2a1430';
    x.fillRect(0, 0, v.w, v.h);
    x.save();
    x.translate(-ox, -oy);
    fieldGround(x);
    /* em telas mais largas que o campo, ele continua espelhado: as sakuras não acabam */
    if (v.w > FIELD_LAND.w)
      for (const side of [0, FIELD_LAND.w * 2]) {
        x.save();
        x.translate(side, 0);
        x.scale(-1, 1);
        fieldGround(x);
        x.restore();
      }
    if (close) veins(x, t, evil * cl(rot.reach / 200));
    const things: Prop[] = FIELD_PROPS.filter(
      ({ area: [X, Y, w, a] }) => X < ox + v.w && X + w > ox && Y < oy + v.h && Y + a > oy,
    );
    things.push(...this.warp.props());
    things.push({
      base: this.warp.floor(h.y),
      draw: () => player.draw(x, talks && voices.speaker === 'hero'),
    });
    things.sort((a, b) => a.base - b.base).forEach((p) => p.draw(x, t));
    x.restore();
    night(
      v,
      ox,
      oy,
      t,
      0.26,
      [[h.x, h.y - 18, 84, 0.5], ...fieldLights(t, evil), ...this.warp.lights()],
      [],
      false,
    );
    x.save();
    x.translate(-ox, -oy);
    if (close) {
      if (evil < 1) glow(x, SHRINE.x, SHRINE.y - 6, 120, '60,130,230', 0.34 * (1 - (spirit.evil ?? 0)));
      cleanse(x, rot.reach, this.sweep, t);
      matsumai(x, spirit, t, talks && voices.speaker === 'matsumai');
      taint(x, chest, bond, t);
      sphere(x, SPHERE.x, SPHERE.y, t, evil);
    }
    player.shine(x);
    if (this.pull > 0) {
      const hand = { x: h.x - 8, y: h.y - 44 };
      siphon(x, chest, hand, this.pull, t);
      siphon(x, SPHERE, hand, this.pull * 0.7, t + 3);
    }
    bestow(x, chest, { x: h.x - 8, y: h.y - 44 }, this.gift.u, this.gift.k, t);
    this.warp.air(x, h, t);
    fieldAir(x, t, ox, oy, v.w, v.h);
    x.restore();
    haze(v, t, ox, oy, 0.12);
    mood(v, '40,10,44', 0.5, '#ffe6f0');
    swoon(v, this.ebb, t, true);
    /* os clarões atravessam até a visão turva */
    x.save();
    x.translate(-ox, -oy);
    for (const b of this.blasts) burst(x, b.x, b.y, b.t / 1.4, b.size);
    x.restore();
    if (this.lids < 2) eyelids(this.lids, v.w, v.h, x);
    showView(v.scale, true);
    if (this.dark > 0) fade(0x050103, Math.ceil(this.dark * 16) / 16);
    else if (this.pale > 0) fade(0xffe4ee, Math.ceil(this.pale * 16) / 16);
  }
}
