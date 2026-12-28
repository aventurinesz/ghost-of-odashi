import { OVERLORD_NAME } from '../art/cityScript';
import { settings } from '../state/settings';
import { Foley } from './Foley';
import { Instruments } from './Instruments';
import { LOOPS, filmScore, type LoopName } from './scores';

/** Toda a música é sintetizada na hora com Web Audio: o jogo não carrega nenhum arquivo de som. */
class AudioDirector {
  private ctx: AudioContext | undefined;
  private track: Instruments | undefined;
  /** os sons de ação têm o seu próprio caminho: a troca de música não os corta */
  private fx: Foley | undefined;
  /** as vozes e o koto das ações também: cada um obedece ao seu volume */
  private speech: Foley | undefined;
  private strings: Instruments | undefined;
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

  /** koto e um sino distante, ao sair da entrada */
  farewell(): void {
    this.act((F) => F.gong(0, 3.6, 0.2, 73.4));
    this.koto([
      [0, 50, 0.24],
      [0.14, 57, 0.22],
      [0.3, 62, 0.24],
      [0.48, 69, 0.2],
    ]);
  }

  /** toca um som de ação, por cima da música */
  private act(make: (F: Foley) => void): void {
    if (!this.ctx) return;
    this.fx ??= new Foley(this.ctx, this.level('effects'));
    make(this.fx.now());
  }
  private say(make: (F: Foley) => void): void {
    if (!this.ctx) return;
    this.speech ??= new Foley(this.ctx, this.level('voices'));
    make(this.speech.now());
  }

  /* ---------- o corpo ---------- */
  /** esquiva: pano que se arrasta e o ombro no chão */
  dodge(): void {
    this.act((F) => {
      F.air(0, 0.34, 0.3, 240, 900, 0.9);
      F.snap(0.05, 0.1, 420, 0.09);
      F.blow(0.15, 0.32, 105, 46, 0.2);
      F.quake(0.13, 0.22, 0.2, 620);
      F.snap(0.3, 0.09, 520, 0.05);
    });
  }
  jump(): void {
    this.act((F) => {
      F.snap(0, 0.3, 300, 0.05);
      F.blow(0, 0.3, 96, 58, 0.12);
      F.air(0.02, 0.26, 0.3, 220, 640, 0.9);
    });
  }
  land(): void {
    this.act((F) => {
      F.blow(0, 0.7, 112, 40, 0.2);
      F.snap(0, 0.34, 360, 0.05);
      F.quake(0.01, 0.2, 0.18, 760);
      F.debris(0.04, 0.16, 0.05, 1500, 4);
    });
  }
  /** a onda do salto duplo: o ar é empurrado para baixo de uma vez */
  leap(): void {
    this.act((F) => {
      F.blow(0, 0.72, 170, 34, 0.42);
      F.surge(0, 0.4, 0.24, 118, 46);
      F.air(0, 0.5, 0.42, 320, 1300, 0.8);
      F.quake(0.02, 0.6, 0.3, 900);
      F.crackle(0.02, 0.36, 0.14, 9);
    });
  }
  /** um pé que toca o chão */
  step(): void {
    this.act((F) => {
      const k = 0.8 + Math.random() * 0.4;
      F.snap(0, 0.2 * k, 260 * k, 0.05);
      F.snap(0.012, 0.07 * k, 1500 * k, 0.03, 1.4);
    });
  }
  /** faltou estamina: o ar que não vem */
  tired(): void {
    this.act((F) => {
      F.air(0, 0.24, 0.12, 380, 760, 2);
      F.air(0.26, 0.3, 0.09, 300, 560, 2);
    });
  }
  /** caiu num buraco: o vento passa e some lá embaixo */
  plunge(): void {
    this.act((F) => {
      F.debris(0, 0.3, 0.14, 1100, 6);
      F.air(0, 1.1, 0.42, 900, 420, 1.1);
      F.blow(0.86, 0.3, 80, 32, 0.4);
    });
  }
  /** golpe que quem joga levou */
  wound(): void {
    this.act((F) => {
      F.blow(0, 0.75, 150, 42, 0.26);
      F.snap(0, 0.42, 520, 0.07);
      F.snap(0.015, 0.2, 1900, 0.05);
      F.throat(0.03, 0.22, 0.1, 128, 620, 0.6);
    });
  }
  /** caiu desmaiado: o corpo no chão, e o mundo se afasta */
  faint(): void {
    this.act((F) => {
      F.blow(0.22, 0.7, 120, 34, 0.4);
      F.snap(0.22, 0.24, 340, 0.08);
      F.quake(0.24, 0.5, 0.26, 420);
      F.gong(0.5, 3.4, 0.2, 58);
    });
  }
  /** o coração, na cabeça de quem está fraco; v: de 0 a 1 */
  heart(v: number): void {
    this.act((F) => {
      F.blow(0, 0.8 * v, 74, 34, 0.24);
      F.blow(0.24, 0.5 * v, 62, 30, 0.26);
    });
  }

  /* ---------- socos e chutes ---------- */
  /** soco: n é o golpe da sequência; o último é mais grave */
  punch(n: number): void {
    this.act((F) => {
      F.air(0, 0.17 + n * 0.03, 0.3 + n * 0.07, 330 - n * 50, 1150 - n * 160, 1);
      F.snap(0.05, 0.08, 460, 0.05);
      if (n === 2) F.blow(0.05, 0.28, 104, 44, 0.2);
    });
  }
  /** ataque forte, no instante em que dispara: 0 soco, 1 chute frontal, 2 chute giratório, 3 martelo */
  strong(kind: number): void {
    const [long, high, weight, deep] = (
      [
        [0.26, 900, 0.62, 40],
        [0.28, 1050, 0.5, 46],
        [0.44, 1200, 0.42, 52],
        [0.3, 700, 0.85, 32],
      ] as const
    )[kind] ?? [0.26, 900, 0.62, 40];
    this.act((F) => {
      F.air(0, long, 0.55, 190, high, 0.8);
      F.blow(0.03, weight, deep * 3, deep, 0.3);
      F.snap(0.03, 0.2, 380, 0.07);
      F.throat(0, 0.13, 0.035, 116, 700, 0.5);
      if (kind === 3) F.quake(0.05, 0.5, 0.36, 560);
    });
  }
  /** golpe que acertou algo */
  knock(strong: boolean): void {
    this.act((F) => {
      F.blow(0, strong ? 1.1 : 0.8, strong ? 165 : 185, strong ? 40 : 58, strong ? 0.3 : 0.17);
      F.snap(0, strong ? 0.55 : 0.36, 620, 0.05);
      F.snap(0.004, strong ? 0.3 : 0.16, 2300, 0.03);
      if (strong) F.debris(0.03, 0.26, 0.14, 1300, 5);
    });
  }

  /* ---------- as armas ---------- */
  /** corte da katana: fio fino no ar, com o aço vibrando atrás */
  slice(first: boolean): void {
    this.act((F) => {
      F.air(0, 0.2, 0.52, first ? 900 : 760, first ? 3400 : 4200, 1.7);
      F.air(0.01, 0.24, 0.24, 260, 760, 1);
      F.steel(0.03, first ? 0.42 : 0.5, 0.11, first ? 830 : 710);
    });
  }
  /** naginata: estocada, varrida e corte por cima */
  sweep(n: number): void {
    this.act((F) => {
      F.air(0, 0.26 + n * 0.05, 0.58, 380 - n * 60, 2500 - n * 420, 1.2);
      F.air(0.02, 0.32, 0.26, 150, 480, 1);
      F.steel(0.05, 0.5, 0.09, 610 - n * 70);
      if (n === 2) F.blow(0.14, 0.4, 110, 42, 0.24);
    });
  }
  /** clava: o ar pesado antes da pancada; n: qual da sequência */
  club(n: number): void {
    this.act((F) => {
      F.air(0, 0.34 + n * 0.04, 0.66 + n * 0.08, 110, 520 - n * 60, 0.8);
      F.blow(0.13, 0.5 + n * 0.14, 128 - n * 16, 38 - n * 4, 0.34);
      F.clang(0.13, 0.07 + n * 0.03, 190 - n * 22, 0.5);
      if (n === 2) F.quake(0.15, 0.6, 0.4, 520);
    });
  }
  /** a arma começa a juntar força, e fica pronta */
  gather(): void {
    this.act((F) => {
      F.inhale(0, 0.56, 0.2, 1100);
      F.surge(0, 0.58, 0.13, 44, 96, true);
    });
  }
  ready(): void {
    this.act((F) => {
      F.drum(0, 0.42, 62, 0.4);
      F.steel(0, 0.9, 0.13, 540);
    });
  }
  /** Lua Azul: a lâmina rasga o ar e a força sai voando */
  moon(): void {
    this.act((F) => {
      F.steel(0, 0.34, 0.16, 760, true);
      F.air(0.05, 0.62, 0.72, 420, 3100, 1.1);
      F.blow(0.1, 0.8, 180, 34, 0.5);
      F.surge(0.1, 0.66, 0.26, 150, 42);
      F.steel(0.12, 1.1, 0.16, 470);
      F.crackle(0.12, 0.5, 0.12, 12);
    });
  }
  /** Nevasca: a lança corta o ar a cada volta */
  whirl(): void {
    this.act((F) => {
      F.quake(0, 1.1, 0.3, 1500);
      [0.03, 0.25, 0.47, 0.69].forEach((a, i) => {
        F.air(a, 0.32, 0.5 + i * 0.08, 240, 1700 + i * 260, 1.1);
        F.steel(a + 0.07, 0.3, 0.07 + i * 0.015, 560 + i * 34);
      });
      F.debris(0.7, 0.5, 0.12, 4200, 12);
    });
  }
  /** Vulcão: uma rachadura se abre; n: qual delas */
  flame(n: number): void {
    this.act((F) => {
      F.blow(0, 0.8, 124 - n * 9, 32, 0.42);
      F.snap(0, 0.34, 760, 0.06);
      F.quake(0, 0.75, 0.55, 700 + n * 90);
      F.debris(0.04, 0.4, 0.2, 1000, 7);
      F.air(0.02, 0.6, 0.3, 180, 700, 0.7);
    });
  }

  /* ---------- o braço de luz ---------- */
  /** soco com a força do braço: silêncio curto, e então o estouro */
  palm(): void {
    this.act((F) => {
      F.inhale(0, 0.1, 0.24, 1700);
      F.blow(0.1, 1, 210, 32, 0.5);
      F.surge(0.1, 0.36, 0.3, 190, 48);
      F.snap(0.1, 0.4, 1250, 0.05);
      F.quake(0.11, 0.55, 0.34, 1300);
      F.crackle(0.11, 0.42, 0.22, 14);
    });
  }
  /** Véu da Lua: a cúpula se fecha, com um som de sino de vidro */
  veil(): void {
    this.act((F) => {
      F.inhale(0, 0.16, 0.24, 1500);
      F.surge(0.05, 0.6, 0.2, 90, 190, true);
      F.steel(0.14, 1.6, 0.12, 620);
      F.gong(0.14, 2.6, 0.18, 146.8);
      F.chant(0.14, 1.8, 0.1, [146.8, 220]);
    });
  }
  /** um golpe bate no véu */
  guard(): void {
    this.act((F) => {
      F.blow(0, 0.7, 150, 46, 0.3);
      F.steel(0, 0.9, 0.24, 540);
      F.crackle(0, 0.4, 0.16, 12);
      F.gong(0.01, 1.4, 0.14, 196);
    });
  }
  /** o véu se desfaz em lascas */
  shatter(): void {
    this.act((F) => {
      F.debris(0, 0.5, 0.2, 4200, 16);
      F.steel(0, 0.5, 0.1, 880);
      F.air(0, 0.4, 0.2, 700, 2200, 1.2);
    });
  }
  /** Lança Celeste: um instante de silêncio, e o céu se abre em linha reta */
  ray(): void {
    this.act((F) => {
      F.inhale(0, 0.2, 0.4, 2200);
      F.surge(0, 0.2, 0.2, 80, 320, true);
      F.blow(0.2, 1.1, 260, 28, 0.7);
      F.surge(0.2, 0.7, 0.4, 340, 46);
      F.air(0.2, 0.7, 0.8, 2600, 400, 0.9);
      F.crackle(0.2, 0.7, 0.3, 26);
      F.quake(0.21, 0.9, 0.5, 1400);
      F.steel(0.22, 1.2, 0.14, 700);
    });
  }
  /** Maré Serena: a onda se abre e leva tudo, com vozes por baixo */
  tide(): void {
    this.act((F) => {
      F.blow(0, 0.9, 170, 34, 0.6);
      F.air(0, 1.1, 0.6, 260, 1500, 0.8);
      F.surge(0, 0.8, 0.26, 70, 160, true);
      F.quake(0.02, 0.8, 0.34, 900);
      F.chant(0.1, 2, 0.14, [110, 164.8, 220]);
      F.gong(0.04, 2.4, 0.16, 110);
    });
  }
  /* ---------- a espada do vento, do caçador experiente ---------- */
  /** a lâmina dele para um golpe */
  parry(): void {
    this.act((F) => {
      F.steel(0, 0.7, 0.26, 690);
      F.steel(0.01, 0.4, 0.12, 1040);
      F.snap(0, 0.4, 2400, 0.03);
      F.blow(0, 0.3, 160, 70, 0.12);
    });
  }
  /** vira folhas, ou volta delas */
  leaves(): void {
    this.act((F) => {
      F.air(0, 0.5, 0.5, 500, 2600, 1);
      F.debris(0, 0.45, 0.1, 3600, 18);
      F.inhale(0, 0.12, 0.2, 1800);
    });
  }
  /** o risco: a espada sai e volta antes de o som chegar */
  iai(): void {
    this.act((F) => {
      F.steel(0, 0.3, 0.2, 900, true);
      F.air(0, 0.42, 0.9, 700, 4600, 1.4);
      F.blow(0.04, 0.6, 170, 40, 0.3);
      F.steel(0.1, 1.1, 0.16, 640);
    });
  }
  /** a espada sai da bainha, bem devagar */
  unsheathe(): void {
    this.act((F) => {
      F.steel(0, 1.3, 0.16, 420, true);
      F.air(0, 1.1, 0.16, 1600, 4200, 2);
      F.steel(1.1, 1.8, 0.24, 780);
      F.drum(1.1, 0.8, 46, 1.2);
    });
  }
  /** a espada volta para a bainha: um estalo seco */
  sheathe(): void {
    this.act((F) => {
      F.snap(0, 0.4, 1900, 0.03, 1.6);
      F.steel(0, 0.24, 0.12, 1180);
      F.blow(0.005, 0.24, 240, 120, 0.06);
    });
  }
  /** o redemoinho */
  gust(): void {
    this.act((F) => {
      F.blow(0, 0.9, 140, 32, 0.6);
      F.air(0, 1, 0.9, 180, 1900, 0.8);
      F.air(0.2, 0.9, 0.5, 300, 2600, 1);
      F.quake(0, 0.9, 0.44, 900);
      F.debris(0.05, 0.8, 0.12, 3400, 20);
    });
  }
  /** Mil Folhas: todos os cortes se abrem juntos */
  storm(): void {
    this.act((F) => {
      F.blow(0, 1.1, 230, 24, 1);
      F.drum(0, 1, 38, 1.8);
      for (let i = 0; i < 7; i++) {
        F.steel(i * 0.03, 1.2, 0.12, 520 + i * 96);
        F.air(i * 0.035, 0.5, 0.4, 600, 4200 - i * 260, 1.3);
      }
      F.quake(0, 1.8, 0.8, 1200);
      F.debris(0.1, 1.2, 0.16, 3200, 26);
      F.gong(0.05, 4.4, 0.36, 65.4);
    });
  }
  /* ---------- a meditação ---------- */
  /** o ar entra, ou sai */
  breath(out: boolean): void {
    this.act((F) => F.air(0, 2.2, 0.13, out ? 900 : 260, out ? 260 : 900, 1.6));
  }
  /** a respiração encontrou o círculo: um sino, cada vez mais agudo; n: quantos acertos já foram */
  chime(n: number, perfect: boolean): void {
    this.act((F) => {
      const f = [146.8, 174.6, 196, 220, 261.6, 293.7][Math.max(0, Math.min(5, n - 1))]!;
      F.gong(0, perfect ? 3.4 : 2, perfect ? 0.24 : 0.14, f);
      if (perfect) F.gong(0.03, 2.6, 0.1, f * 2);
      F.blow(0, 0.2, 90, 50, 0.2);
    });
  }
  /** a energia azul corre e fecha a ferida: sopro, vozes baixas e bronze */
  mend(): void {
    this.act((F) => {
      F.chant(0, 4.4, 0.16, [73.4, 110, 146.8]);
      F.air(0, 3.8, 0.13, 420, 1500, 2.4);
      F.gong(0.1, 4, 0.13, 146.8);
      F.gong(2, 3, 0.1, 110);
      F.crackle(0.3, 3.4, 0.035, 26);
    });
  }
  /** a luz toma a forma de um braço */
  awaken(): void {
    this.act((F) => {
      F.blow(0, 1, 190, 28, 0.9);
      F.drum(0.02, 0.8, 44, 1.4);
      F.surge(0, 1.1, 0.34, 210, 40);
      F.steel(0.04, 1.8, 0.16, 392);
      F.crackle(0, 1.1, 0.24, 30);
      F.chant(0.1, 4, 0.2, [73.4, 110, 146.8, 220]);
      F.quake(0, 1.9, 0.5, 1500);
    });
  }
  /** a deusa chega: um peso no ar, um sino grande e vozes */
  arrive(): void {
    this.act((F) => {
      F.inhale(0, 0.3, 0.3, 1300);
      F.gong(0.28, 5.4, 0.42, 92);
      F.blow(0.28, 0.72, 130, 34, 0.7);
      F.chant(0.3, 5, 0.18, [73.4, 110, 146.8]);
      F.air(0.3, 2.4, 0.18, 340, 1500, 1.6);
    });
  }
  /** o portal rasga o ar: o tecido do mundo cede, com um trovão por baixo */
  tear(): void {
    this.act((F) => {
      F.surge(0, 0.34, 0.34, 58, 230, true);
      F.steel(0, 0.36, 0.16, 330, true);
      F.crackle(0.05, 0.9, 0.34, 34);
      F.blow(0.3, 1, 150, 24, 1.1);
      F.drum(0.31, 0.9, 40, 1.6);
      F.air(0.28, 1.3, 0.62, 160, 1100, 0.7);
      F.surge(0.3, 1.5, 0.3, 124, 38);
      F.quake(0.3, 2.2, 0.66, 620);
      F.gong(0.34, 3.6, 0.26, 61);
    });
  }
  /** sai do outro portal */
  emerge(): void {
    this.act((F) => {
      F.inhale(0, 0.18, 0.4, 900);
      F.blow(0.17, 0.95, 140, 27, 0.9);
      F.drum(0.18, 0.7, 44, 1.2);
      F.surge(0.17, 1, 0.26, 130, 42);
      F.quake(0.18, 1.6, 0.46, 760);
      F.crackle(0.18, 0.8, 0.2, 18);
      F.gong(0.22, 4.4, 0.3, 73.4);
      F.chant(0.3, 3.4, 0.13, [73.4, 110]);
    });
  }
  /** o portal se fecha: tudo é puxado para dentro e a fenda bate */
  seal(): void {
    this.act((F) => {
      F.inhale(0, 0.58, 0.5, 1200);
      F.surge(0, 0.58, 0.26, 46, 150, true);
      F.crackle(0.1, 0.46, 0.2, 14);
      F.blow(0.58, 0.95, 170, 28, 0.6);
      F.snap(0.58, 0.42, 640, 0.07);
      F.quake(0.59, 0.9, 0.36, 480);
      F.gong(0.6, 2.4, 0.16, 82);
    });
  }

  /* ---------- as criaturas ---------- */
  /** rosnado de uma criatura que sai do chão */
  growl(big: boolean): void {
    this.act((F) => {
      F.quake(0, 0.7, 0.44, 320);
      F.debris(0.02, 0.5, 0.16, 800, 8);
      F.throat(0.12, big ? 0.95 : 0.6, big ? 0.6 : 0.42, big ? 52 : 86, big ? 460 : 720);
    });
  }
  /** urro de Kurogane */
  roar(v: number): void {
    this.act((F) => {
      F.throat(0, 1.9, 1.05 * v, 41, 420, 1.3);
      F.throat(0.05, 1.6, 0.6 * v, 63, 780, 1.2);
      F.blow(0, 0.7 * v, 90, 26, 1);
      F.quake(0, 2.1, 0.7 * v, 360);
    });
  }
  /** garras no ar */
  swipe(): void {
    this.act((F) => {
      for (const a of [0, 0.028, 0.055]) F.air(a, 0.18, 0.3, 420, 1900, 1.6);
      F.throat(0, 0.2, 0.16, 98, 820);
    });
  }
  /** a espada enorme de Kurogane */
  slash(): void {
    this.act((F) => {
      F.air(0, 0.5, 1, 130, 1250, 0.8);
      F.steel(0.02, 0.9, 0.24, 268);
      F.blow(0.06, 0.8, 120, 30, 0.5);
      F.snap(0.05, 0.3, 1800, 0.06);
    });
  }
  /** uma criatura vira cinza */
  dissolve(): void {
    this.act((F) => {
      F.throat(0, 0.55, 0.34, 74, 640, 1.4);
      F.air(0.08, 1, 0.3, 1500, 500, 0.8);
      F.quake(0.05, 0.8, 0.3, 900);
      F.debris(0.1, 0.8, 0.07, 3600, 16);
    });
  }
  /** javali: bufa antes de correr */
  snort(): void {
    this.act((F) => {
      F.throat(0, 0.2, 0.34, 72, 520, 1.6);
      F.air(0.02, 0.2, 0.3, 500, 1100, 1.8);
      F.throat(0.26, 0.3, 0.4, 64, 460, 1.6);
      F.quake(0.42, 0.2, 0.22, 520);
      F.quake(0.62, 0.2, 0.26, 480);
    });
  }

  /* ---------- o mundo ---------- */
  /** a terra treme; far: de 0, longe, a 1, aqui */
  boom(far = 1): void {
    this.act((F) => {
      F.blow(0, 1.05 * far, 130, 24, 0.9);
      F.drum(0.01, 0.8 * far, 36, 1.5);
      F.snap(0, 0.4 * far, 420, 0.1);
      F.quake(0, 2.2, 0.95 * far, 300);
      F.debris(0.1, 1, 0.24 * far, 900, 12);
    });
  }
  /** o fogo toma conta */
  ignite(): void {
    this.act((F) => {
      F.blow(0, 0.75, 110, 30, 0.6);
      F.air(0, 1.4, 0.6, 140, 640, 0.6);
      F.quake(0, 1.9, 0.7, 760);
      F.crackle(0.1, 1.6, 0.14, 26);
    });
  }
  /** martelada numa bigorna; v: de 0, longe, a 1, aqui do lado */
  anvil(v: number): void {
    this.act((F) => {
      F.clang(0, 0.24 * v, 410, 0.9);
      F.snap(0, 0.14 * v, 1700, 0.02);
      F.blow(0, 0.14 * v, 120, 70, 0.12);
    });
  }
  /** uma corda de alaúde, da mais grave, 0, à mais aguda, 3 */
  string(n: number): void {
    this.act((F) => {
      const f = [146.8, 174.6, 220, 261.6][n] ?? 146.8;
      F.snap(0, 0.1, 1300, 0.012);
      F.tone(0, 1.7, 0.24, f, 0.004, 0.45);
      F.tone(0, 0.8, 0.09, f * 2, 0.004, 0.45);
      F.tone(0, 0.35, 0.04, f * 3, 0.003, 0.4);
    });
  }
  /** uma pilha de baldes e ferramentas vem abaixo */
  crash(): void {
    this.act((F) => {
      F.quake(0, 0.9, 0.5, 900);
      [0, 0.12, 0.21, 0.38, 0.6, 0.78, 0.93].forEach((a, i) => {
        F.snap(a, 0.5 - i * 0.05, 480 + ((i * 7) % 4) * 220, 0.07, 1.4);
        F.clang(a, 0.16 - i * 0.016, 240 + ((i * 5) % 7) * 46, 0.4);
      });
    });
  }
  /** corte de um pé de arroz */
  cut(): void {
    this.act((F) => {
      F.air(0, 0.14, 0.2, 900, 3000, 1.6);
      F.snap(0.05, 0.12, 2600, 0.05);
      F.debris(0.06, 0.18, 0.05, 3400, 6);
    });
  }
  /** porta de correr */
  door(): void {
    this.act((F) => {
      F.quake(0, 0.3, 0.12, 900);
      F.air(0, 0.3, 0.12, 300, 700, 1.4);
      F.snap(0.27, 0.34, 420, 0.06);
      F.blow(0.27, 0.22, 150, 88, 0.1);
    });
  }
  /** três batidas na porta de madeira */
  rap(): void {
    this.act((F) => {
      for (const a of [0, 0.24, 0.48]) {
        F.blow(a, 0.4, 230, 132, 0.12);
        F.snap(a, 0.34, 560, 0.04);
      }
    });
  }
  /** um gole */
  sip(): void {
    this.act((F) => {
      F.air(0, 0.3, 0.06, 700, 1500, 2);
      F.blow(0.34, 0.12, 210, 130, 0.07);
      F.blow(0.5, 0.09, 180, 110, 0.07);
    });
  }

  /* ---------- avisos ---------- */
  /** uma moeda de cobre na mão */
  coin(): void {
    this.act((F) => {
      F.clang(0, 0.1, 880 + Math.random() * 90, 0.2);
      F.clang(0.055, 0.06, 1010, 0.16);
    });
  }
  /** achou alguma coisa */
  pick(): void {
    this.koto([
      [0, 50, 0.2],
      [0.02, 62, 0.24],
      [0.16, 69, 0.18],
    ]);
  }
  /** algo deu certo: tambor e três notas graves de koto */
  success(): void {
    this.act((F) => F.drum(0, 0.4, 58, 0.9));
    this.koto([
      [0.02, 50, 0.26],
      [0.02, 57, 0.22],
      [0.2, 62, 0.24],
      [0.4, 69, 0.24],
      [0.42, 74, 0.14],
    ]);
  }
  private koto(notes: readonly (readonly [number, number, number])[]): void {
    const { ctx } = this;
    if (!ctx) return;
    this.strings ??= new Instruments(ctx, this.level('effects'));
    this.strings.base = ctx.currentTime;
    for (const [a, m, v] of notes) this.strings.koto(a, m, v);
  }
  /** voz de quem fala: um sopro grave, e cada nome tem a sua altura; warped: arrastada, dobrada e com eco */
  voice(who: string, warped = false): void {
    this.say((F) => {
      if (who === OVERLORD_NAME) {
        F.throat(0, 0.13, 0.26, 40 + Math.random() * 5, 380, 1.3);
        return;
      }
      const tone = [...who].reduce((sum, c) => sum + c.charCodeAt(0), 0) % 12,
        f = 104 * 2 ** ((tone + Math.random() * 2) / 12);
      if (warped) {
        for (const [at, k, v] of [
          [0, 0.74, 0.22],
          [0.02, 0.79, 0.16],
          [0.19, 0.71, 0.08],
          [0.37, 0.68, 0.04],
        ] as const)
          F.throat(at, 0.17, v, f * k, (520 + tone * 22) * 0.78, 0.7);
        return;
      }
      F.throat(0, 0.08, 0.3, f, 520 + tone * 22, 0.25);
    });
  }

  /* ---------- os bichos da vila ---------- */
  meow(): void {
    this.act((F) => {
      F.throat(0, 0.46, 0.13, 430, 1250, 0.12);
    });
  }
  /** cacarejo de uma galinha que apanhou */
  cluck(): void {
    this.act((F) => {
      F.snap(0, 0.12, 900, 0.03);
      [0, 0.09, 0.17].forEach((a, i) => F.throat(a, i === 1 ? 0.12 : 0.06, 0.16, 330 + i * 40, 1500, 0.3));
    });
  }
  /** as galinhas perderam a paciência */
  squawk(): void {
    this.act((F) => {
      F.air(0.1, 0.7, 0.3, 300, 1200, 0.9);
      for (let i = 0; i < 7; i++) F.throat(0.08 + i * 0.1, 0.13, 0.2, 380 + ((i * 5) % 4) * 60, 1700, 0.5);
    });
  }
  /** bicada */
  peck(): void {
    this.act((F) => {
      F.snap(0, 0.24, 1500, 0.02);
      F.blow(0, 0.14, 210, 110, 0.07);
      F.throat(0.03, 0.08, 0.12, 400 + Math.random() * 90, 1600, 0.4);
    });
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

  private level(of: 'music' | 'effects' | 'voices'): number {
    const s = settings.get();
    return this.silenced ? 0 : (s.volume * s[of]) / 10000;
  }
  private applyVolume(): void {
    if (this.track) this.track.volume = this.level('music');
    if (this.fx) this.fx.volume = this.level('effects');
    if (this.strings) this.strings.volume = this.level('effects');
    if (this.speech) this.speech.volume = this.level('voices');
  }
  private swap(name: LoopName | 'film', fade: number): Instruments | undefined {
    this.track?.release(fade);
    this.track = undefined;
    this.playing = name;
    if (!this.ctx) return undefined;
    void this.ctx.resume();
    return (this.track = new Instruments(this.ctx, this.level('music')));
  }
}

export const audio = new AudioDirector();
