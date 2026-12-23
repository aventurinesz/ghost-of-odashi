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
  /** voz de quem fala: cada nome tem a sua altura */
  voice(who: string): void {
    if (!this.ctx || !this.track) return;
    this.track.base = this.ctx.currentTime;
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

  /** fogo de artifício estourando ao longe */
  boom(): void {
    if (!this.ctx || !this.track) return;
    this.track.base = this.ctx.currentTime;
    this.track.thud(0, 0.16, 38);
    this.track.whoosh(0.06, 0.05);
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
