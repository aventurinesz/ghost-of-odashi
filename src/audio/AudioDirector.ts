import { OVERLORD_NAME } from '../art/cityScript';
import { settings } from '../state/settings';
import { Instruments } from './Instruments';
import { LOOPS, filmScore, type LoopName } from './scores';

/** Toda a música é sintetizada na hora com Web Audio: o jogo não carrega nenhum arquivo de som. */
class AudioDirector {
  private ctx: AudioContext | undefined;
  private track: Instruments | undefined;
  private startedAt = 0;
  private nextTurn = 0;
  private turn = 0;
  private playing: LoopName | 'film' | undefined;
  private silenced = false;

  constructor() {
    settings.subscribe(() => this.applyVolume());
  }

  /** o navegador só libera som depois de um toque ou tecla */
  unlock(): void {
    try {
      this.ctx ??= new AudioContext();
      void this.ctx.resume();
    } catch {
      this.ctx = undefined; /* sem áudio, o jogo segue mudo */
    }
  }

  /** começa uma música que se repete: entrada, fim do sonho ou manhã em casa */
  loop(name: LoopName): void {
    const K = this.swap(name, 0.7);
    if (!K || !this.ctx) return;
    K.base = this.ctx.currentTime + 0.05;
    this.turn = 0;
    LOOPS[name].intro(K);
    this.nextTurn = K.base + LOOPS[name].wait;
  }

  /** troca a música do lugar, se já não for ela que toca */
  mood(name: LoopName): void {
    if (this.playing !== name) this.loop(name);
  }

  /** agenda a próxima volta da música um pouco antes de a atual acabar */
  feed(): void {
    const { ctx, track, playing } = this;
    if (!ctx || !track || !playing || playing === 'film' || ctx.state !== 'running') return;
    if (ctx.currentTime < this.nextTurn - 1) return;
    track.base = Math.max(this.nextTurn, ctx.currentTime + 0.02);
    this.nextTurn = track.base + LOOPS[playing].length;
    LOOPS[playing].turn(track, this.turn++);
  }

  /** arpejo que acompanha a saída da entrada */
  farewell(): void {
    if (!this.ctx || !this.track) return;
    this.track.base = this.ctx.currentTime;
    [74, 79, 83, 86, 91].forEach((m, i) => this.track?.harp(i * 0.09, m, 0.08));
  }

  /** som da esquiva, por cima da música */
  dodge(): void {
    if (!this.ctx || !this.track) return;
    this.track.base = this.ctx.currentTime;
    this.track.whoosh(0);
    this.track.thud(0.14, 0.14, 70);
  }

  /** soco: n é o golpe da sequência; o último é mais grave */
  punch(n: number): void {
    if (!this.ctx || !this.track) return;
    this.track.base = this.ctx.currentTime;
    this.track.whoosh(0, 0.2 + n * 0.05);
    this.track.thud(0.05, n === 2 ? 0.2 : 0.09, n === 2 ? 58 : 84);
  }
  /** ataque forte, no instante em que dispara: 0 soco, 1 chute frontal, 2 chute giratório, 3 martelo */
  strong(kind: number): void {
    if (!this.ctx || !this.track) return;
    this.track.base = this.ctx.currentTime;
    const [wind, weight, tone] = (
      [
        [0.42, 0.42, 44],
        [0.36, 0.36, 56],
        [0.6, 0.3, 64],
        [0.3, 0.6, 36],
      ] as const
    )[kind] ?? [0.42, 0.42, 44];
    this.track.whoosh(0, wind);
    this.track.thud(0.04, weight, tone);
    this.track.thud(0.05, 0.16, tone * 2.2);
  }
  /** corte da katana: o primeiro desce, o segundo sobe */
  slice(first: boolean): void {
    const { ctx, track: K } = this;
    if (!ctx || !K) return;
    K.base = ctx.currentTime;
    K.whoosh(0, 0.34);
    K.pat(0.02, 0.2, first ? 5200 : 6400);
    K.bell(0.02, first ? 103 : 106, 0.012);
  }
  /** naginata: estocada, varrida e corte por cima */
  sweep(n: number): void {
    const { ctx, track: K } = this;
    if (!ctx || !K) return;
    K.base = ctx.currentTime;
    K.whoosh(0, 0.36 + n * 0.08);
    K.pat(0.03, 0.16, 7200 - n * 900);
    K.bell(0.04, [108, 105, 101][n] ?? 105, 0.014);
  }
  /** clava: o ar pesado antes da pancada; n: qual da sequência */
  club(n: number): void {
    const { ctx, track: K } = this;
    if (!ctx || !K) return;
    K.base = ctx.currentTime;
    K.whoosh(0, 0.5 + n * 0.06);
    K.thud(0.13, 0.3 + n * 0.1, 62 - n * 10);
  }
  /** a arma começa a juntar força, e fica pronta */
  gather(): void {
    const { ctx, track: K } = this;
    if (!ctx || !K) return;
    K.base = ctx.currentTime;
    K.rumble(0, 0.6, 0.12, 900);
    [62, 66, 69, 74].forEach((m, i) => K.harp(0.08 + i * 0.12, m, 0.025 + i * 0.008));
  }
  ready(): void {
    const { ctx, track: K } = this;
    if (!ctx || !K) return;
    K.base = ctx.currentTime;
    K.bell(0, 93, 0.05);
    K.harp(0, 86, 0.07);
  }
  /** Lua Azul */
  moon(): void {
    const { ctx, track: K } = this;
    if (!ctx || !K) return;
    K.base = ctx.currentTime;
    K.whoosh(0, 0.6);
    K.pat(0.1, 0.4, 5200);
    K.thud(0.12, 0.4, 58);
    K.bell(0.12, 98, 0.05);
    [98, 93, 90, 86, 81].forEach((m, i) => K.harp(0.14 + i * 0.05, m, 0.06));
  }
  /** Nevasca: a lança corta o ar a cada volta */
  whirl(): void {
    const { ctx, track: K } = this;
    if (!ctx || !K) return;
    K.base = ctx.currentTime;
    K.rumble(0, 1, 0.2, 3400);
    [0.04, 0.26, 0.48, 0.7].forEach((a, i) => {
      K.whoosh(a, 0.4 + i * 0.07);
      K.bell(a + 0.05, 100 + i * 2, 0.02);
    });
  }
  /** Vulcão: uma rachadura se abre; n: qual delas */
  flame(n: number): void {
    const { ctx, track: K } = this;
    if (!ctx || !K) return;
    K.base = ctx.currentTime;
    K.thud(0, 0.6, 54 - n * 4);
    K.rumble(0, 0.5, 0.36, 900 + n * 200);
    K.pat(0, 0.4, 1200);
  }
  /** uma moeda entra na bolsa */
  coin(): void {
    const { ctx, track: K } = this;
    if (!ctx || !K) return;
    K.base = ctx.currentTime;
    K.bell(0, 98 + Math.floor(Math.random() * 3), 0.03);
    K.blip(0.05, 103, 0.035);
  }
  /** soco com a força do braço de luz */
  palm(): void {
    const { ctx, track: K } = this;
    if (!ctx || !K) return;
    K.base = ctx.currentTime;
    K.whoosh(0, 0.4);
    K.thud(0.1, 0.55, 46);
    K.rumble(0.1, 0.4, 0.22, 2400);
    [81, 88, 93].forEach((m, i) => K.harp(0.09 + i * 0.03, m, 0.07));
  }
  /** a onda do salto duplo */
  leap(): void {
    const { ctx, track: K } = this;
    if (!ctx || !K) return;
    K.base = ctx.currentTime;
    K.whoosh(0, 0.34);
    K.thud(0, 0.4, 64);
    [74, 81, 86, 93].forEach((m, i) => K.harp(i * 0.035, m, 0.06));
  }
  /** martelada numa bigorna; v: de 0, longe, a 1, aqui do lado */
  anvil(v: number): void {
    const { ctx, track: K } = this;
    if (!ctx || !K) return;
    K.base = ctx.currentTime;
    K.pat(0, 0.3 * v, 4200);
    K.bell(0, 96, 0.03 * v);
    K.bell(0.01, 103, 0.014 * v);
  }
  /** uma pilha de baldes e ferramentas vem abaixo */
  crash(): void {
    const { ctx, track: K } = this;
    if (!ctx || !K) return;
    K.base = ctx.currentTime;
    K.rumble(0, 0.7, 0.4, 1600);
    [0, 0.13, 0.22, 0.4, 0.62, 0.8, 0.94].forEach((a, i) => {
      K.pat(a, 0.7 - i * 0.08, 1400 + ((i * 7) % 4) * 900);
      K.bell(a, 86 + ((i * 5) % 12), 0.05 - i * 0.005);
    });
  }
  /** caiu num buraco */
  plunge(): void {
    const { ctx, track: K } = this;
    if (!ctx || !K) return;
    K.base = ctx.currentTime;
    K.whoosh(0, 0.3);
    [81, 77, 72, 66, 60].forEach((m, i) => K.blip(i * 0.07, m, 0.06));
  }
  /** javali: bufa antes de correr */
  snort(): void {
    const { ctx, track: K } = this;
    if (!ctx || !K) return;
    K.base = ctx.currentTime;
    K.snarl(0, 0.24, 84, 0.12);
    K.pat(0.16, 0.3, 500);
    K.pat(0.36, 0.3, 420);
  }
  meow(): void {
    const { ctx, track: K } = this;
    if (!ctx || !K) return;
    K.base = ctx.currentTime;
    [79, 84, 86, 84, 80].forEach((m, i) => K.blip(i * 0.06, m, 0.07));
  }
  /** achou alguma coisa */
  pick(): void {
    const { ctx, track: K } = this;
    if (!ctx || !K) return;
    K.base = ctx.currentTime;
    [81, 86, 93].forEach((m, i) => K.harp(i * 0.07, m, 0.09));
  }
  jump(): void {
    if (!this.ctx || !this.track) return;
    this.track.base = this.ctx.currentTime;
    this.track.whoosh(0, 0.12);
  }
  land(): void {
    if (!this.ctx || !this.track) return;
    this.track.base = this.ctx.currentTime;
    this.track.thud(0, 0.16, 66);
  }

  /** faltou estamina: dois toques abafados */
  tired(): void {
    if (!this.ctx || !this.track) return;
    this.track.base = this.ctx.currentTime;
    this.track.pat(0, 0.16, 260);
    this.track.pat(0.09, 0.12, 200);
  }

  /** cacarejo de uma galinha que apanhou */
  cluck(): void {
    if (!this.ctx || !this.track) return;
    this.track.base = this.ctx.currentTime;
    const m = 80 + Math.floor(Math.random() * 4);
    this.track.pat(0, 0.3, 900);
    [m, m + 5, m - 2].forEach((n, i) => this.track?.blip(0.03 + i * 0.07, n, 0.09));
  }
  /** as galinhas perderam a paciência */
  squawk(): void {
    if (!this.ctx || !this.track) return;
    this.track.base = this.ctx.currentTime;
    [76, 83, 88, 91, 90, 86, 91, 95].forEach((m, i) => this.track?.blip(0.12 + i * 0.08, m, 0.13));
    this.track.whoosh(0.3, 0.3);
  }
  /** bicada */
  peck(): void {
    if (!this.ctx || !this.track) return;
    this.track.base = this.ctx.currentTime;
    this.track.pat(0, 0.4, 1800);
    this.track.blip(0.03, 86 + Math.floor(Math.random() * 6), 0.07);
  }
  /** caiu desmaiado */
  faint(): void {
    if (!this.ctx || !this.track) return;
    this.track.base = this.ctx.currentTime;
    this.track.thud(0.24, 0.5, 48);
    [79, 74, 70, 65].forEach((m, i) => this.track?.harp(0.3 + i * 0.14, m, 0.08));
  }

  /** a terra treme; far: de 0, longe, a 1, aqui */
  boom(far = 1): void {
    const { ctx, track: K } = this;
    if (!ctx || !K) return;
    K.base = ctx.currentTime;
    K.thud(0, 0.95 * far, 34);
    K.thud(0.09, 0.6 * far, 26);
    K.pat(0, 0.8 * far, 420);
    K.rumble(0, 1.9, 0.8 * far, 150);
  }
  /** rosnado de uma criatura que sai do chão */
  growl(big: boolean): void {
    const { ctx, track: K } = this;
    if (!ctx || !K) return;
    K.base = ctx.currentTime;
    K.rumble(0, 0.5, 0.3, 300);
    K.snarl(0.15, 0.5, big ? 58 : 92, big ? 0.16 : 0.1);
  }
  /** urro da gigante */
  roar(v: number): void {
    const { ctx, track: K } = this;
    if (!ctx || !K) return;
    K.base = ctx.currentTime;
    K.snarl(0, 1.5, 44, 0.42 * v);
    K.snarl(0.05, 1.3, 67, 0.26 * v);
    K.rumble(0, 1.5, 0.6 * v, 700);
  }
  /** garras no ar */
  swipe(): void {
    if (!this.ctx || !this.track) return;
    this.track.base = this.ctx.currentTime;
    this.track.whoosh(0, 0.3);
  }
  /** golpe que quem joga levou */
  wound(): void {
    if (!this.ctx || !this.track) return;
    this.track.base = this.ctx.currentTime;
    this.track.pat(0, 0.6, 700);
    this.track.thud(0, 0.4, 72);
  }
  /** o golpe que muda tudo */
  slash(): void {
    const { ctx, track: K } = this;
    if (!ctx || !K) return;
    K.base = ctx.currentTime;
    K.whoosh(0, 0.7);
    K.pat(0.03, 1, 3200);
    K.thud(0.04, 0.9, 40);
    K.bell(0.05, 97, 0.07);
  }
  /** uma criatura vira cinza */
  dissolve(): void {
    const { ctx, track: K } = this;
    if (!ctx || !K) return;
    K.base = ctx.currentTime;
    K.snarl(0, 0.35, 110, 0.1);
    K.rumble(0.05, 0.6, 0.24, 1800);
  }
  /** o coração, na cabeça de quem está fraco; v: de 0 a 1 */
  heart(v: number): void {
    const { ctx, track: K } = this;
    if (!ctx || !K) return;
    K.base = ctx.currentTime;
    K.thud(0, 0.7 * v, 42);
    K.thud(0.23, 0.42 * v, 36);
  }
  /** a deusa chega: um clarão e sinos que sobem */
  arrive(): void {
    const { ctx, track: K } = this;
    if (!ctx || !K) return;
    K.base = ctx.currentTime;
    K.thud(0, 0.7, 52);
    K.rumble(0, 1.4, 0.3, 2600);
    [74, 78, 81, 85, 86, 90, 93, 98].forEach((m, i) => K.harp(0.05 + i * 0.075, m, 0.085));
    K.bell(0.1, 98, 0.06);
    K.pad(0, 5, [62, 66, 69, 74], 0.03);
  }
  /** a energia azul corre e fecha a ferida */
  mend(): void {
    const { ctx, track: K } = this;
    if (!ctx || !K) return;
    K.base = ctx.currentTime;
    for (let i = 0; i < 22; i++)
      K.harp(i * 0.15, 74 + ([0, 4, 7, 11, 14, 11, 7, 4][i % 8] ?? 0) + (i >> 3) * 2, 0.045);
    K.pad(0, 4.4, [62, 69, 74, 78], 0.028);
  }
  /** a luz toma a forma de um braço */
  awaken(): void {
    const { ctx, track: K } = this;
    if (!ctx || !K) return;
    K.base = ctx.currentTime;
    K.thud(0, 0.95, 40);
    K.thud(0.05, 0.5, 80);
    K.rumble(0, 1.8, 0.5, 3200);
    K.bell(0, 86, 0.1);
    K.bell(0.08, 93, 0.07);
    [62, 69, 74, 81, 86, 93].forEach((m, i) => K.harp(0.02 + i * 0.04, m, 0.1));
    K.pad(0, 4, [50, 57, 62, 66], 0.04);
  }
  /** o portal rasga o ar */
  tear(): void {
    const { ctx, track: K } = this;
    if (!ctx || !K) return;
    K.base = ctx.currentTime;
    K.whoosh(0, 0.7);
    K.whoosh(0.16, 0.5);
    K.pat(0, 0.6, 5200);
    K.thud(0.06, 0.5, 38);
    K.rumble(0, 1.5, 0.34, 2800);
  }
  /** sai do outro portal: a melodia chega em casa */
  emerge(): void {
    const { ctx, track: K } = this;
    if (!ctx || !K) return;
    K.base = ctx.currentTime;
    K.whoosh(0, 0.6);
    K.thud(0.04, 0.7, 48);
    K.rumble(0, 1.1, 0.24, 2600);
    K.bell(0.05, 98, 0.05);
    [62, 69, 74, 78, 81, 86, 90, 93].forEach((m, i) => K.harp(0.05 + i * 0.07, m, 0.08));
    K.pad(0, 3.4, [50, 57, 62, 66], 0.034);
    [
      [0.55, 0.4, 81],
      [1, 0.4, 85],
      [1.45, 1.5, 86],
    ].forEach(([a, d, m]) => K.flute(a!, d!, m!, 0.045));
  }
  /** o portal se fecha */
  seal(): void {
    const { ctx, track: K } = this;
    if (!ctx || !K) return;
    K.base = ctx.currentTime;
    K.whoosh(0.1, 0.4);
    [98, 93, 90, 86, 81, 74].forEach((m, i) => K.harp(i * 0.08, m, 0.05));
    K.thud(0.58, 0.5, 60);
    K.bell(0.6, 93, 0.04);
  }
  /** o fogo toma conta */
  ignite(): void {
    const { ctx, track: K } = this;
    if (!ctx || !K) return;
    K.base = ctx.currentTime;
    K.pat(0, 0.9, 5200);
    K.thud(0, 0.6, 50);
    K.rumble(0, 1.6, 0.7, 1300);
  }

  /** um pé que toca o chão */
  step(): void {
    if (!this.ctx || !this.track) return;
    this.track.base = this.ctx.currentTime;
    this.track.pat(0, 0.09, 420 + Math.random() * 160);
  }
  /** golpe que acertou algo duro */
  knock(strong: boolean): void {
    if (!this.ctx || !this.track) return;
    this.track.base = this.ctx.currentTime;
    this.track.pat(0, strong ? 0.6 : 0.4, 1500);
    this.track.thud(0, strong ? 0.3 : 0.16, 110);
  }
  /** porta de correr */
  door(): void {
    if (!this.ctx || !this.track) return;
    this.track.base = this.ctx.currentTime;
    this.track.whoosh(0, 0.1);
    this.track.pat(0.2, 0.3, 700);
  }
  /** três batidas na porta de madeira */
  rap(): void {
    const { ctx, track: K } = this;
    if (!ctx || !K) return;
    K.base = ctx.currentTime;
    for (const a of [0, 0.24, 0.48]) {
      K.thud(a, 0.5, 130);
      K.pat(a, 0.4, 900);
    }
  }
  /** um gole */
  sip(): void {
    const { ctx, track: K } = this;
    if (!ctx || !K) return;
    K.base = ctx.currentTime;
    K.whoosh(0, 0.05);
    K.pat(0.34, 0.2, 420);
    K.pat(0.5, 0.14, 340);
  }
  /** voz de quem fala: cada nome tem a sua altura */
  voice(who: string): void {
    if (!this.ctx || !this.track) return;
    this.track.base = this.ctx.currentTime;
    if (who === OVERLORD_NAME) {
      /* voz funda e rouca */
      this.track.blip(0, 38 + Math.floor(Math.random() * 3), 0.09);
      this.track.snarl(0, 0.09, 58, 0.035);
      return;
    }
    const tone = [...who].reduce((sum, c) => sum + c.charCodeAt(0), 0) % 12;
    this.track.blip(0, 58 + tone + Math.floor(Math.random() * 3), 0.05);
  }

  /** corte de um pé de arroz */
  cut(): void {
    if (!this.ctx || !this.track) return;
    this.track.base = this.ctx.currentTime;
    this.track.whoosh(0, 0.14);
  }
  /** algo deu certo: notas que sobem */
  success(): void {
    const { ctx, track } = this;
    if (!ctx || !track) return;
    track.base = ctx.currentTime;
    [74, 79, 83, 86].forEach((m, i) => track.harp(i * 0.11, m, 0.08));
  }

  film(): void {
    const K = this.swap('film', 0.5);
    if (!K || !this.ctx) return;
    this.startedAt = K.base = this.ctx.currentTime + 0.15;
    filmScore(K);
  }

  /** relógio da cutscene, preso à música; undefined quando não há som tocando */
  filmTime(): number | undefined {
    return this.ctx?.state === 'running' && this.playing === 'film'
      ? this.ctx.currentTime - this.startedAt
      : undefined;
  }

  pause(on: boolean): void {
    void (on ? this.ctx?.suspend() : this.ctx?.resume());
  }

  mute(on: boolean): void {
    this.silenced = on;
    this.applyVolume();
  }

  private level(): number {
    return this.silenced ? 0 : settings.get().volume / 100;
  }
  private applyVolume(): void {
    if (this.track) this.track.volume = this.level();
  }
  private swap(name: LoopName | 'film', fade: number): Instruments | undefined {
    this.track?.release(fade);
    this.track = undefined;
    this.playing = name;
    if (!this.ctx) return undefined;
    void this.ctx.resume();
    return (this.track = new Instruments(this.ctx, this.level()));
  }
}

export const audio = new AudioDirector();
