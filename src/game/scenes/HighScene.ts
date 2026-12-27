import { fade } from '../../art/frame';
import { TASK_DONE, TASKS } from '../../art/smithScript';
import { cl, type Ctx } from '../../art/util';
import type { Port } from '../../art/yuraiScript';
import { PETALS } from '../../art/spiritScript';
import { WHISPERED } from '../../art/cityScript';
import { audio } from '../../audio/AudioDirector';
import type { LoopName } from '../../audio/scores';
import { mood, openView, pixelPetals, showView, type View } from '../../pixel/draw';
import { haze, shafts, skyShade } from '../../pixel/land';
import { petalsGiven } from '../../pixel/flower';
import { fog, kitten, lostHammer, snowfall } from '../../pixel/highland';
import type { Box, Prop } from '../../pixel/house';
import { burst, matsumai, type Spirit } from '../../pixel/matsumai';
import { night, type Light } from '../../pixel/night';
import type { VillageProp } from '../../pixel/village';
import { doubting, game, travels, type Origin } from '../../state/game';
import { autosave, saveAt, type Save } from '../../state/save';
import { PETALS_MAX, light, wilt } from '../../state/light';
import { worth } from '../../state/stats';
import { tasks, type TaskId } from '../../state/tasks';
import { mend, refill } from '../../state/vitals';
import { Player } from '../Player';
import { Voices, wait, type Script } from '../stage';
import { footing, passes, type Land } from '../terrain';
import { walk } from '../walk';
import { touches } from '../walker';
import { Warp, ask, chosen, landing } from '../warp';
import { StageScene } from './StageScene';

/** a que distância se pega uma coisa do chão */
const PICK = 17;
/** segundos que um aviso fica na tela */
const TELL = 3.6;
/** velocidade ao escorregar pela face de uma pedra */
const SLIP = 210;
/** por quantos pontos ainda dá para se agarrar na beirada */
const GRAB = 10;

/** algo caído no mapa, que se recolhe ao passar por cima */
export interface Item {
  /** nome guardado no jogo salvo depois de recolhido */
  key: string;
  task: TaskId;
  x: number;
  y: number;
  draw: (x: Ctx, X: number, Y: number, t: number) => void;
}
/** algo que dá para fazer num lugar: conversar, abrir, descansar */
export interface Offer {
  x: number;
  y: number;
  reach: number;
  label: string;
  act: () => Script;
}
/** o que muda de um lugar para o outro na hora de desenhar */
export interface Look {
  map: HTMLCanvasElement;
  props: readonly VillageProp[];
  lights: Light[];
  /** quanto já escureceu, de 0 a 1 */
  gloom: number;
  /** luzes e ar próprios do lugar, por cima da noite */
  air: (x: Ctx) => void;
  /** no chão, embaixo de todos */
  ground?: (x: Ctx) => void;
  snow: number;
  /** o que se vê além da terra, em pontos da tela; sem ele, só o escuro e a névoa */
  sky?: (v: View, ox: number, oy: number) => void;
  /** pétalas no vento, no lugar da neve */
  petals?: number;
}

/**
 * Base dos lugares do alto da montanha e da cidade: fendas em que se cai, pedras em que se sobe saltando, coisas para
 * recolher, avisos na tela e pequenos roteiros que tomam o comando por um instante.
 */
export abstract class HighScene extends StageScene {
  protected t = 0;
  protected player!: Player;
  protected voices!: Voices;
  protected dark = 1;
  protected aim: { x: number; y: number } | undefined;
  /** o roteiro em andamento; sem ele, quem joga está no comando */
  private script: Script | undefined;
  /** o roteiro está levando quem joga pela mão? */
  private led = false;
  private left = 0;
  /** nível do chão em que se pisa */
  private level = 0;
  /** dentro de uma casa não há fendas, pedras nem coisas perdidas */
  protected inside = false;
  /** último lugar firme, para onde se volta depois de cair */
  private safe = { x: 0, y: 0, level: 0 };
  protected warp = new Warp();
  /** Matsumai, que vem quando a vida acaba; o que ela dá, e o clarão */
  private angel: Spirit | undefined;
  private given = { u: 0, k: 0 };
  private flashed = 9;
  /** a música do lugar */
  private song: LoopName = 'forge';

  protected abstract readonly place: Extract<
    Save['place'],
    'smiths' | 'peak' | 'ruins' | 'city' | 'springs' | 'nokori'
  >;
  protected abstract land(): Land;
  /** construções, árvores e pessoas paradas */
  protected abstract blocked(x: number, y: number): boolean;
  protected abstract items(): readonly Item[];
  protected abstract offers(): Offer[];
  /** a cada quadro em que quem joga está no comando */
  protected abstract play(dt: number): void;
  /** as pessoas do lugar, que se mexem até durante as conversas */
  protected abstract stir(dt: number): void;
  /** bichos e criaturas */
  protected live(_dt: number): void {}
  protected abstract draw(): void;
  /** por que não dá para abrir um portal agora, se for o caso */
  protected barred(): string | undefined {
    return undefined;
  }

  /** chamado no init de cada lugar */
  protected enter(x: number, y: number, facing: 'up' | 'down'): void {
    this.t = this.left = this.level = 0;
    this.dark = 1;
    this.led = false;
    this.aim = this.script = this.angel = undefined;
    this.flashed = 9;
    this.warp = new Warp();
    walk.clear();
    this.player = new Player(x, y, facing, (a, b) => this.free(a, b));
    this.player.hard = (a, b) => this.blocked(a, b);
    this.player.onLand = () => this.landed();
    this.voices = new Voices(() => this.player.jolt(3, 0.6));
    if (!this.steady(x, y)) this.settle();
    this.level = footing(this.land(), this.player.body.x, this.player.body.y).lv;
    this.keep();
    refill();
    game.set({ talk: undefined, near: undefined, captionOn: false, free: false, night: false });
    game.set({ travel: undefined, going: undefined });
  }

  protected paint(dt: number): void {
    this.t += dt;
    this.flashed += dt;
    audio.feed();
    if (this.left > 0 && (this.left -= dt) <= 0) game.set({ captionOn: false });
    if (this.script) {
      if (this.script.next(dt).done) {
        this.script = undefined;
        this.release();
      }
    } else this.roam(dt);
    if (!this.led) this.player.update(dt, !this.script);
    this.stir(dt);
    this.live(dt * this.player.mate.flow);
    this.player.follow(dt, this.aim);
    this.draw();
    if (this.dark > 0) fade(0x050103, Math.ceil(this.dark * 16) / 16);
    this.warp.over(dt);
  }

  /* ---------- quem comanda ---------- */
  /** um roteiro toma o comando até terminar */
  protected act(script: Script): void {
    this.script = script;
    walk.clear();
    game.set({ free: false, near: undefined });
  }
  /** há um roteiro em andamento? */
  protected get staged(): boolean {
    return !!this.script;
  }
  private release(): void {
    this.led = false;
    this.aim = undefined;
    walk.clear();
    game.set({ free: true });
  }

  private roam(dt: number): void {
    const { player } = this,
      h = player.body;
    if (!game.get().free) game.set({ free: true });
    const to = chosen();
    if (to) return this.act(this.depart(to));
    if (travels(game.get().quest) && !player.busy && walk.wants('portal')) {
      walk.done('portal');
      const why = this.barred();
      if (!why) return ask(this.place);
      audio.tired();
      this.tell(why, 2.4);
    }
    if (player.tier === 0 && !this.inside) {
      if (this.steady(h.x, h.y)) this.keep();
      this.collect();
    }
    this.play(dt);
    /* o que aconteceu neste quadro pode ter começado um roteiro */
    if (this.script) return;
    autosave(dt, this.place, this.safe);
    const o = player.busy
        ? undefined
        : this.offers()
            .map((o) => ({ o, far: Math.hypot(o.x - h.x, (o.y - h.y) * 1.1) }))
            .filter(({ o, far }) => far < o.reach)
            .sort((a, b) => a.far - b.far)[0]?.o,
      near = o?.label;
    if (game.get().near !== near) game.set({ near });
    if (o && walk.wants('talk')) this.act(o.act());
  }

  /** leva quem joga até um ponto */
  protected *lead(x: number, y: number, speed: number): Script {
    this.led = true;
    for (let dt = 0; !this.player.goTo(x, y, dt, speed);) dt = yield;
    this.led = false;
  }
  /** vira para alguém */
  protected face(x: number, y: number): void {
    const h = this.player.body,
      dx = x - h.x,
      dy = y - h.y;
    h.facing = Math.abs(dx) > Math.abs(dy) * 0.8 ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
    h.turn = 0;
  }
  protected *veil(to: 0 | 1, seconds = 0.8): Script {
    yield* wait(seconds, (u) => (this.dark = to ? u : 1 - u));
  }

  /* ---------- quando a vida acaba ---------- */
  /** ela troca uma pétala por mais um fôlego. Sem pétalas, ou com a dúvida no caminho, quem joga desmaia */
  protected *collapse(faint: Script): Script {
    const { quest } = game.get();
    if (!travels(quest)) return yield* faint;
    if (doubting()) yield* this.refused();
    else if (light.get().bloom > 0) return yield* this.spared();
    else this.tell(PETALS.empty, 5);
    yield* faint;
  }
  /** ao lado de quem joga, cada vez mais apagada */
  private *beside(): Script {
    const h = this.player.body,
      reach = doubting() ? 72 : 46,
      side = this.free(h.x + reach, h.y) ? reach : -reach,
      weak = 0.92 - 0.17 * light.get().bloom,
      g: Spirit = (this.angel = { x: h.x + side, y: h.y - 2, here: 0, cast: false, weak });
    h.vx = h.vy = 0;
    this.player.low = true;
    this.player.pain = 0;
    this.player.arts.settle();
    this.face(g.x, g.y);
    this.aim = { x: h.x + side / 2, y: h.y - 26 };
    audio.arrive();
    yield* wait(0.8, (u) => (g.here = u));
  }
  private *parting(): Script {
    const g = this.angel!;
    yield* wait(0.7, (u) => (g.here = 1 - u));
    this.angel = undefined;
    this.player.low = false;
  }
  private *spared(): Script {
    const { player } = this,
      first = !this.met('spared');
    yield* this.beside();
    if (first) yield* this.voices.say(PETALS.first.slice(0, 1));
    const g = this.angel!,
      weak = g.weak!;
    g.cast = true;
    audio.mend();
    yield* wait(1.3, (u) => {
      this.given = { u, k: Math.min(1, u * 3) };
      g.weak = weak + 0.17 * u;
    });
    this.given.k = 0;
    this.flashed = 0;
    audio.awaken();
    player.jolt(6, 0.7);
    wilt(1);
    mend(worth('life') * 0.6);
    g.cast = false;
    this.tell(`${PETALS.name}: ${light.get().bloom} de ${PETALS_MAX}`, 3.4);
    if (first) yield* this.voices.say(PETALS.first.slice(1));
    else yield* wait(0.3);
    this.meet('spared');
    this.store();
    yield* this.parting();
    /* um instante para sair do meio dos inimigos */
    player.pain = 1.6;
  }
  /** a voz de Kurogane chega primeiro, e o braço se fecha para ela */
  private *refused(): Script {
    const { player } = this,
      first = !this.met('refused');
    yield* this.beside();
    audio.growl(true);
    player.jolt(4, 0.8);
    this.tell(WHISPERED.refused[Math.floor(this.t) % WHISPERED.refused.length]!, first ? 3.4 : 2.2);
    yield* wait(first ? 2.6 : 1.5, (u) => (player.casting = 0.5 * (1 - u)));
    player.casting = undefined;
    audio.dissolve();
    yield* this.parting();
    if (first) this.meet('refused');
    this.tell(WHISPERED.why, 5);
  }

  /* ---------- a viagem pelo portal ---------- */
  /** escolhe a música do lugar; quem chega por um portal só a ouve depois que ele se fecha */
  protected tune(song: LoopName, warp?: Origin): void {
    this.song = song;
    if (!warp) audio.mood(song);
  }
  protected *depart(to: Port): Script {
    const { x, y } = this.player.body;
    this.aim = { x, y: y - 40 };
    yield* this.warp.depart(this.player, to, (a, b, v) => this.lead(a, b, v));
    saveAt(to, landing(to));
    this.scene.start(to, { warp: this.place });
    for (;;) yield;
  }
  /** sai do portal que se abre aqui; from: de onde veio */
  protected *emerge(from: Origin): Script {
    const { x, y } = this.player.body;
    this.dark = 0;
    this.aim = { x, y: y - 34 };
    yield* this.warp.arrive(this.player, from, (a, b, v) => this.lead(a, b, v));
    this.aim = undefined;
    audio.mood(this.song);
  }

  /* ---------- avisos e missões ---------- */
  protected tell(text: string, seconds = TELL): void {
    this.left = seconds;
    game.set({ caption: text, captionOn: true });
  }
  /** entrega uma missão secundária e conta a experiência */
  protected deliver(id: TaskId): void {
    const xp = tasks.finish(id);
    audio.success();
    audio.coin();
    this.tell(
      `${TASK_DONE}: ${TASKS[id].name} (+${TASKS[id].coins} moedas${xp ? `, +${xp} de experiência` : ''})`,
    );
    this.store();
  }
  protected met(key: string): boolean {
    return game.get().met.includes(key);
  }
  protected meet(key: string): void {
    if (!this.met(key)) game.set({ met: [...game.get().met, key] });
  }
  protected store(): void {
    saveAt(this.place, this.safe);
  }

  /** as coisas que ainda estão no chão */
  private lying(): Item[] {
    return this.items().filter((i) => tasks.open(i.task) && !this.met(i.key));
  }
  private collect(): void {
    const h = this.player.body;
    for (const i of this.lying()) {
      if (Math.hypot(i.x - h.x, i.y - h.y) > PICK) continue;
      this.meet(i.key);
      const all = tasks.advance(i.task),
        { total, back } = TASKS[i.task];
      audio.pick();
      this.tell(all ? back : `${game.get().tasks[i.task] ?? 0} de ${total}`, all ? TELL : 1.8);
      this.store();
    }
  }

  /* ---------- o chão ---------- */
  protected free(x: number, y: number): boolean {
    const { body: h, dropping } = this.player;
    if (dropping) {
      /* descendo sobre uma pedra mais alta, pousa nela, em vez de passar direto */
      const { kind, lv, rise } = footing(this.land(), h.x, h.y);
      if (kind === 'top' && lv > this.level) {
        const next = footing(this.land(), x, y);
        if (next.kind !== 'top' || next.rise !== rise) return false;
      }
    }
    return passes(this.land(), x, y, this.level, this.player.tier) && !this.blocked(x, y);
  }
  /** chão firme em volta, e não só embaixo dos pés */
  private steady(x: number, y: number): boolean {
    const land = this.land();
    return (
      !this.blocked(x, y) &&
      [
        [0, 0],
        [-7, 0],
        [7, 0],
        [0, -6],
        [0, 6],
      ].every(([a, b]) => {
        const f = footing(land, x + a!, y + b!);
        return f.kind === 'land' || f.kind === 'top';
      })
    );
  }
  private keep(): void {
    const { x, y } = this.player.body;
    this.safe = { x, y, level: this.level };
  }
  /** leva os pés ao ponto livre mais próximo */
  private settle(): void {
    const { player } = this,
      { x, y } = player.body;
    for (let r = 4; r < 160; r += 6)
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2,
          X = x + Math.cos(a) * r,
          Y = y + Math.sin(a) * r;
        if (footing(this.land(), X, Y).lv === 0 && this.steady(X, Y)) return player.place(X, Y);
      }
  }

  /** os pés tocaram o chão depois de um salto */
  private landed(): void {
    if (this.inside) return;
    const h = this.player.body,
      f = footing(this.land(), h.x, h.y);
    if (f.kind === 'gap') {
      const edge = this.edge(h.x, h.y);
      this.act(edge ? this.grab(edge) : this.plunge());
    } else if (f.kind === 'face') this.act(this.slip());
    else this.level = f.lv;
  }
  /** a beirada mais próxima, se faltou pouco */
  private edge(x: number, y: number): { x: number; y: number } | undefined {
    for (let r = 1; r <= GRAB; r++)
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2,
          X = x + Math.cos(a) * r,
          Y = y + Math.sin(a) * r;
        if (footing(this.land(), X, Y).kind === 'land' && !this.blocked(X, Y))
          return { x: X + Math.cos(a) * 3, y: Y + Math.sin(a) * 3 };
      }
    return undefined;
  }
  /** se puxa para cima da beirada */
  private *grab(to: { x: number; y: number }): Script {
    const h = this.player.body,
      { x, y } = h;
    h.vx = h.vy = 0;
    yield* wait(0.12, (u) => {
      h.x = x + (to.x - x) * u;
      h.y = y + (to.y - y) * u;
    });
    this.level = footing(this.land(), h.x, h.y).lv;
  }
  /** não alcançou o topo: escorrega até a base da pedra */
  private *slip(): Script {
    const h = this.player.body;
    h.vx = h.vy = 0;
    for (;;) {
      const f = footing(this.land(), h.x, h.y);
      this.level = f.lv;
      if (f.kind === 'gap') return yield* this.plunge();
      if (f.kind !== 'face') return;
      h.y += SLIP * (yield);
    }
  }
  /** caiu na fenda: some na névoa e volta ao último lugar firme */
  private *plunge(): Script {
    const { player, safe } = this;
    player.body.vx = player.body.vy = 0;
    audio.plunge();
    yield* wait(0.55, (u) => (player.sunk = Math.max(0.01, u)));
    yield* this.veil(1, 0.25);
    player.sunk = 0;
    player.place(safe.x, safe.y);
    this.level = safe.level;
    player.pain = 0.6;
    yield* this.veil(0, 0.35);
  }
  /** põe quem joga em outro lugar do mapa */
  protected move(x: number, y: number): void {
    this.player.place(x, y);
    this.level = 0;
    this.keep();
  }

  /* ---------- o desenho ---------- */
  protected scenery(look: Look, more: Prop[]): void {
    const { t, player } = this,
      h = player.body,
      land = this.land(),
      v = openView(180, 228, true),
      { x } = v,
      { ox, oy } = player.frame(v, land),
      seen = ([X, Y, w, a]: readonly number[]) =>
        X! < ox + v.w && X! + w! > ox && Y! < oy + v.h && Y! + a! > oy;
    x.fillStyle = '#1c2234';
    x.fillRect(0, 0, v.w, v.h);
    look.sky?.(v, ox, oy);
    x.save();
    x.translate(-ox, -oy);
    x.drawImage(look.map, 0, 0);
    if (!look.sky) fog(x, t, land, ox, oy, v.w, v.h);
    look.ground?.(x);
    const things: Prop[] = [
      ...look.props.filter((p) => seen(p.area)),
      ...more,
      ...this.warp.props(),
      ...this.lying().map((i): Prop => ({ base: i.y, draw: () => i.draw(x, i.x, i.y, t) })),
      { base: this.warp.floor(h.y), draw: () => this.hero(x) },
    ];
    things.sort((a, b) => a.base - b.base).forEach((p) => p.draw(x, t));
    x.restore();
    skyShade(v, t, ox, oy, 1 - look.gloom);
    night(
      v,
      ox,
      oy,
      t,
      look.gloom,
      [[h.x, h.y - 18, 70, 0.4], ...this.warp.lights(), ...player.arts.lights(), ...player.mate.lights()],
      look.lights,
    );
    x.save();
    x.translate(-ox, -oy);
    look.air(x);
    this.warp.air(x, h, t);
    player.shine(x);
    if (this.angel) {
      const g = this.angel,
        { u, k } = this.given;
      matsumai(x, g, t, Math.floor(t * 7) % 2 === 0 && this.voices.speaker === 'matsumai');
      if (k > 0) petalsGiven(x, { x: g.x, y: g.y - 42 }, { x: h.x - 6, y: h.y - 22 }, u);
    }
    if (this.flashed < 1.2) burst(x, h.x, h.y - 22, this.flashed / 1.2, 1.5);
    x.restore();
    haze(v, t, ox, oy, (look.snow ? 0.17 : 0.03) + look.gloom * 0.07);
    if (!look.snow) shafts(v, t, ox, 0.15 * cl(1 - look.gloom * 2));
    if (look.snow) snowfall(x, v.w, v.h, t, ox, oy, look.snow);
    if (look.petals) pixelPetals(x, v.w, v.h, t, look.petals);
    this.close(v, look.gloom);
  }
  protected close(v: View, gloom: number): void {
    mood(v, '6,8,18', 0.26 + gloom * 0.3, '#eef2fa');
    showView(v.scale, true);
  }

  /** quem joga, com o gatinho no ombro se ele foi resgatado */
  protected hero(x: Ctx): void {
    const { player, t } = this,
      h = player.body;
    player.draw(x, Math.floor(t * 7) % 2 === 0 && this.voices.speaker === 'hero');
    if (
      !tasks.ready('cat') ||
      player.lying ||
      player.rolling ||
      player.sunk ||
      player.vanish ||
      player.mate.out
    )
      return;
    const s = h.facing === 'left' ? -1 : 1;
    kitten(x, h.x - s * 7, h.y - 32 - player.height, t, s);
  }
}

/** esbarra numa destas caixas? */
export const bumps = (boxes: readonly Box[], x: number, y: number): boolean =>
  boxes.some((b) => touches(x, y, b.x, b.y, b.w, b.h));
export const hammersAt = (spots: readonly (readonly [number, number])[], from: number): Item[] =>
  spots.map(([x, y], i) => ({ key: `item-hammer-${from + i}`, task: 'hammers', x, y, draw: lostHammer }));
