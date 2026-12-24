import { floor, max, pow } from '../art/util';

/*
 * OS SONS DE AÇÃO: tudo é feito de matéria, e não de notas. Ar cortado, corpo que bate, metal que vibra,
 * couro de tambor, pedra que racha e garganta de criatura. São somados em camadas em AudioDirector.
 * Em todas as peças: a é quando começa, em segundos; d, quanto dura; v, a força; f, a altura, em hertz.
 */
const SILENT = 0.0001;
const rand = (a: number, b: number): number => a + Math.random() * (b - a);

/** modos de vibração, em múltiplos da altura: uma lâmina presa numa ponta, um sino grande e um couro esticado */
const BLADE = [1, 2.76, 5.4, 8.93, 11.2];
const BRONZE = [1, 1.48, 2.09, 2.56, 3.42, 4.11, 5.2];
const SKIN = [1, 1.59, 2.14, 2.3, 2.65];

let white: AudioBuffer | undefined;
/** dois segundos de chiado; cada som começa num ponto diferente dele, para dois golpes nunca soarem iguais */
function hiss(ctx: BaseAudioContext): AudioBuffer {
  if (white?.sampleRate === ctx.sampleRate) return white;
  white = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const d = white.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return white;
}

let vault: AudioBuffer | undefined;
/** eco curto e escuro, de vale entre montanhas: o agudo some antes do grave */
function valley(ctx: BaseAudioContext): AudioBuffer {
  if (vault?.sampleRate === ctx.sampleRate) return vault;
  const sr = ctx.sampleRate;
  vault = ctx.createBuffer(2, floor(sr * 2.4), sr);
  for (let c = 0; c < 2; c++) {
    const d = vault.getChannelData(c);
    let low = 0;
    for (let i = 0; i < d.length; i++) {
      const u = i / d.length;
      low += (0.42 * pow(1 - u, 3) + 0.02) * (Math.random() * 2 - 1 - low);
      d[i] = low * pow(1 - u, 2.6) * (i < sr * 0.012 ? 0 : 1) * 2.2;
    }
  }
  return vault;
}

let bend: Float32Array<ArrayBuffer> | undefined;
/** satura de leve, como uma fita: dá corpo às pancadas */
function warmth(): Float32Array<ArrayBuffer> {
  if (bend) return bend;
  bend = new Float32Array(1025);
  for (let i = 0; i < 1025; i++) bend[i] = Math.tanh((i / 512 - 1) * 2.2) / Math.tanh(2.2);
  return bend;
}

export class Foley {
  private readonly master: GainNode;
  private readonly bus: GainNode;
  private readonly far: GainNode;
  /** instante zero do som que está sendo montado */
  private base = 0;

  constructor(
    private readonly ctx: BaseAudioContext,
    volume: number,
  ) {
    this.master = ctx.createGain();
    this.master.gain.value = volume;
    this.bus = ctx.createGain();
    this.far = ctx.createGain();
    this.far.gain.value = 0.36;
    const echo = ctx.createConvolver(),
      comp = ctx.createDynamicsCompressor(),
      /* última parede: nada passa do volume máximo, nem com muitos golpes juntos */
      wall = ctx.createWaveShaper(),
      room = ctx.createGain();
    room.gain.value = 0.42;
    wall.curve = warmth();
    echo.buffer = valley(ctx);
    comp.threshold.value = -16;
    comp.ratio.value = 5;
    comp.attack.value = 0.004;
    comp.release.value = 0.16;
    this.far.connect(echo).connect(this.bus);
    this.bus.connect(comp).connect(room).connect(wall).connect(this.master).connect(ctx.destination);
  }

  set volume(v: number) {
    this.master.gain.value = v;
  }

  /** marca o começo de um som novo */
  now(): this {
    this.base = this.ctx.currentTime + 0.004;
    return this;
  }

  /* ---------- ar ---------- */
  /** algo corta o ar: o som sobe até o meio e desce; q: quanto mais alto, mais fina a lâmina */
  air(a: number, d: number, v: number, low: number, high: number, q = 1.4): void {
    const src = this.noise(a, d),
      f = this.filter('bandpass', low, q),
      top = this.filter('lowpass', high * 1.8, 0.5),
      g = this.ctx.createGain(),
      k = rand(0.92, 1.08);
    f.frequency.setValueAtTime(low * k, this.at(a));
    f.frequency.exponentialRampToValueAtTime(high * k, this.at(a + d * 0.42));
    f.frequency.exponentialRampToValueAtTime(low * 0.8 * k, this.at(a + d));
    this.hump(g.gain, a, d, v * 2.2, 0.4);
    src.connect(f).connect(top).connect(g);
    this.out(g, 0.35);
  }
  /** o ar é puxado para dentro, cada vez mais forte, e para de repente */
  inhale(a: number, d: number, v: number, f: number): void {
    const src = this.noise(a, d),
      b = this.filter('bandpass', f * 0.3, 0.9),
      g = this.ctx.createGain();
    b.frequency.setValueAtTime(f * 0.3, this.at(a));
    b.frequency.exponentialRampToValueAtTime(f, this.at(a + d));
    g.gain.setValueAtTime(SILENT, this.at(a));
    g.gain.exponentialRampToValueAtTime(v * 1.6, this.at(a + d * 0.94));
    g.gain.linearRampToValueAtTime(SILENT, this.at(a + d));
    src.connect(b).connect(g);
    this.out(g, 0.6);
  }

  /* ---------- pancada ---------- */
  /** o peso: um grave que despenca de from até to */
  blow(a: number, v: number, from: number, to: number, d = 0.28): void {
    const o = this.osc('sine', from),
      shape = this.ctx.createWaveShaper(),
      g = this.ctx.createGain();
    o.frequency.setValueAtTime(from, this.at(a));
    o.frequency.exponentialRampToValueAtTime(to, this.at(a + d * 0.35));
    shape.curve = warmth();
    this.strike(g.gain, a, v, 0.003, d);
    o.connect(shape).connect(g);
    this.out(g, 0.25);
    this.play(o, a, a + d);
  }
  /** o contato: um estalo curto; grave é carne, médio é madeira, agudo é pedra ou metal */
  snap(a: number, v: number, f: number, d = 0.05, q = 0.8): void {
    const src = this.noise(a, d + 0.02),
      b = this.filter('bandpass', f * rand(0.9, 1.1), q),
      g = this.ctx.createGain();
    this.strike(g.gain, a, v * 2.4, 0.0015, d);
    src.connect(b).connect(g);
    this.out(g, 0.2);
  }
  /** couro de um tambor grande */
  drum(a: number, v: number, f: number, d = 0.9): void {
    this.blow(a, v, f * 1.7, f, d);
    SKIN.slice(1).forEach((m, i) =>
      this.tone(a, d * (0.4 - i * 0.07), (v * 0.2) / (i + 1), f * m, 0.004, 0.5),
    );
    this.snap(a, v * 0.5, 900, 0.03);
  }
  /** terra e pedra que se movem: ronco que se apaga, até a altura f */
  quake(a: number, d: number, v: number, f: number): void {
    const src = this.noise(a, d),
      low = this.filter('lowpass', f, 0.9),
      g = this.ctx.createGain();
    low.frequency.setValueAtTime(f, this.at(a));
    low.frequency.exponentialRampToValueAtTime(max(45, f * 0.22), this.at(a + d));
    this.strike(g.gain, a, v * 1.5, 0.012, d);
    src.connect(low).connect(g);
    this.out(g, 0.45);
  }
  /** pedaços que caem: n estalos espalhados, cada vez mais fracos */
  debris(a: number, d: number, v: number, f: number, n: number): void {
    for (let i = 0; i < n; i++) {
      const u = (i + Math.random()) / n;
      this.snap(a + u * u * d, v * (1 - u) * rand(0.4, 1), f * rand(0.6, 1.7), rand(0.015, 0.05), 2.5);
    }
  }

  /* ---------- metal ---------- */
  /** lâmina que raspa ou corta: o chiado só passa nas alturas em que o aço vibra */
  steel(a: number, d: number, v: number, f: number, slow = false): void {
    BLADE.forEach((m, i) => {
      const src = this.noise(a, d),
        b = this.filter('bandpass', f * m * rand(0.985, 1.015), 38),
        g = this.ctx.createGain(),
        long = d * (1 - i * 0.12);
      if (slow) this.hump(g.gain, a, long, (v * 9) / (1 + i * 0.5), 0.55);
      else this.strike(g.gain, a, (v * 9) / (1 + i * 0.5), 0.004, long);
      src.connect(b).connect(g);
      this.out(g, 0.5);
    });
  }
  /** bronze grave, como o sino de um templo ao longe */
  gong(a: number, d: number, v: number, f: number): void {
    BRONZE.forEach((m, i) => {
      for (const k of [1, 1.004 + i * 0.0006])
        this.tone(a, d / (1 + i * 0.42), (v * 0.42) / (1 + i * 0.7), f * m * k, 0.008 + i * 0.012, 0.9);
    });
  }
  /** ferro contra ferro, seco */
  clang(a: number, v: number, f: number, d = 0.5): void {
    this.snap(a, v * 0.8, f * 5, 0.012, 1.2);
    BLADE.slice(0, 4).forEach((m, i) =>
      this.tone(a, d / (1 + i * 0.7), (v * 0.3) / (1 + i * 0.8), f * m * rand(0.99, 1.01), 0.001, 0.5),
    );
  }

  /* ---------- força ---------- */
  /** energia crua: duas ondas ásperas que brigam entre si enquanto a altura vai de from a to */
  surge(a: number, d: number, v: number, from: number, to: number, swell = false): void {
    const low = this.filter('lowpass', from * 7, 3),
      shape = this.ctx.createWaveShaper(),
      g = this.ctx.createGain();
    low.frequency.setValueAtTime(from * 7, this.at(a));
    low.frequency.exponentialRampToValueAtTime(to * 7, this.at(a + d));
    shape.curve = warmth();
    for (const k of [1, 1.013, 0.503]) {
      const o = this.osc('sawtooth', from * k);
      o.frequency.setValueAtTime(from * k, this.at(a));
      o.frequency.exponentialRampToValueAtTime(to * k, this.at(a + d));
      const mix = this.ctx.createGain();
      mix.gain.value = 0.3;
      o.connect(mix).connect(low);
      this.play(o, a, a + d);
    }
    if (swell) {
      g.gain.setValueAtTime(SILENT, this.at(a));
      g.gain.exponentialRampToValueAtTime(v, this.at(a + d * 0.92));
      g.gain.linearRampToValueAtTime(SILENT, this.at(a + d));
    } else this.strike(g.gain, a, v, 0.008, d);
    low.connect(shape).connect(g);
    this.out(g, 0.5);
  }
  /** descargas soltas, como um raio pequeno */
  crackle(a: number, d: number, v: number, n: number): void {
    for (let i = 0; i < n; i++)
      this.snap(a + d * pow(Math.random(), 1.4), v * rand(0.3, 1), rand(2200, 6200), rand(0.006, 0.022), 1.6);
  }
  /** vozes sem palavras, muito graves: notas em hertz */
  chant(a: number, d: number, v: number, notes: readonly number[]): void {
    for (const f of notes) {
      const g = this.ctx.createGain();
      this.hump(g.gain, a, d, v, 0.38);
      for (const cents of [-9, 0, 8]) {
        const o = this.osc('sawtooth', f);
        o.detune.value = cents;
        /* a garganta: duas ressonâncias de um "ô" fechado */
        for (const [form, w] of [
          [380, 0.5],
          [760, 0.22],
        ] as const) {
          const b = this.filter('bandpass', form, 5),
            m = this.ctx.createGain();
          m.gain.value = w;
          o.connect(b).connect(m).connect(g);
        }
        this.play(o, a, a + d);
      }
      this.out(g, 1);
    }
  }

  /* ---------- criatura ---------- */
  /** rosnado: garganta que treme, com ar passando; mouth: abertura da boca, em hertz */
  throat(a: number, d: number, v: number, f: number, mouth: number, rough = 1): void {
    const g = this.ctx.createGain(),
      mix = this.ctx.createGain(),
      shape = this.ctx.createWaveShaper(),
      wild = this.noise(a, d),
      slow = this.filter('lowpass', 46, 1),
      deep = this.ctx.createGain();
    /* o tremor da voz vem de chiado lento, por isso nunca se repete */
    deep.gain.value = f * 5 * rough;
    wild.connect(slow).connect(deep);
    shape.curve = warmth();
    for (const [k, w] of [
      [1, 0.8],
      [0.5, 0.9],
      [1.51, 0.3],
    ] as const) {
      const o = this.osc('sawtooth', f * k),
        m = this.ctx.createGain();
      o.frequency.setValueAtTime(f * k * 0.78, this.at(a));
      o.frequency.linearRampToValueAtTime(f * k * 1.18, this.at(a + d * 0.22));
      o.frequency.exponentialRampToValueAtTime(f * k * 0.58, this.at(a + d));
      deep.connect(o.frequency);
      m.gain.value = w;
      o.connect(m).connect(mix);
      this.play(o, a, a + d);
    }
    const breath = this.noise(a, d),
      hush = this.ctx.createGain();
    hush.gain.value = 0.5 * rough;
    breath.connect(hush).connect(mix);
    mix.connect(shape);
    for (const [form, q, w] of [
      [mouth * 0.42, 3, 1],
      [mouth, 4, 0.8],
      [mouth * 2.3, 5, 0.3],
    ] as const) {
      const b = this.filter('bandpass', form * 0.7, q),
        m = this.ctx.createGain();
      b.frequency.setValueAtTime(form * 0.7, this.at(a));
      b.frequency.linearRampToValueAtTime(form * 1.15, this.at(a + d * 0.3));
      b.frequency.exponentialRampToValueAtTime(form * 0.6, this.at(a + d));
      m.gain.value = w;
      shape.connect(b).connect(m).connect(g);
    }
    this.hump(g.gain, a, d, v * 1.5, 0.22);
    this.out(g, 0.5);
  }

  /** uma nota pura e surda; serve de recheio para o resto */
  tone(a: number, d: number, v: number, f: number, attack = 0.01, wet = 0.4): void {
    const o = this.osc('sine', f),
      g = this.ctx.createGain();
    this.strike(g.gain, a, v, attack, d);
    o.connect(g);
    this.out(g, wet);
    this.play(o, a, a + d);
  }

  /* ---------- encanamento ---------- */
  private at(a: number): number {
    return max(0, this.base + a);
  }
  /** wet: quanto deste som ecoa no vale */
  private out(n: AudioNode, wet: number): void {
    n.connect(this.bus);
    if (!wet) return;
    const send = this.ctx.createGain();
    send.gain.value = wet;
    n.connect(send).connect(this.far);
  }
  private noise(a: number, d: number): AudioBufferSourceNode {
    const src = this.ctx.createBufferSource();
    src.buffer = hiss(this.ctx);
    src.loop = true;
    src.start(this.at(a), Math.random() * 1.9);
    src.stop(this.at(a + d + 0.03));
    return src;
  }
  private filter(type: BiquadFilterType, f: number, q: number): BiquadFilterNode {
    const b = this.ctx.createBiquadFilter();
    b.type = type;
    b.frequency.value = Math.min(f, this.ctx.sampleRate * 0.45);
    b.Q.value = q;
    return b;
  }
  private osc(type: OscillatorType, f: number): OscillatorNode {
    const o = this.ctx.createOscillator();
    o.type = type;
    o.frequency.value = f;
    return o;
  }
  private play(o: OscillatorNode, a: number, b: number): void {
    o.start(this.at(a));
    o.stop(this.at(b + 0.03));
  }
  /** entra de uma vez e se apaga */
  private strike(p: AudioParam, a: number, v: number, attack: number, d: number): void {
    p.setValueAtTime(SILENT, this.at(a));
    p.linearRampToValueAtTime(max(SILENT, v), this.at(a + attack));
    p.exponentialRampToValueAtTime(SILENT, this.at(a + max(d, attack + 0.005)));
  }
  /** cresce até a parte peak do tempo e depois se apaga */
  private hump(p: AudioParam, a: number, d: number, v: number, peak: number): void {
    p.setValueAtTime(SILENT, this.at(a));
    p.exponentialRampToValueAtTime(max(SILENT, v), this.at(a + d * peak));
    p.exponentialRampToValueAtTime(SILENT, this.at(a + d));
  }
}
