import { cl, floor, max, min, pow } from '../art/util';

/** [segundo, nota MIDI] */
export type Note = [number, number];
/** [segundo, valor] */
export type Env = [number, number];

const freq = (m: number): number => 440 * pow(2, (m - 69) / 12);
const SILENT = 0.0001;

let impulse: AudioBuffer | undefined;
const plucks = new Map<number, AudioBuffer>();

/** cauda de reverberação feita de ruído que se apaga */
function hall(ctx: AudioContext): AudioBuffer {
  if (impulse) return impulse;
  const sr = ctx.sampleRate;
  impulse = ctx.createBuffer(2, floor(sr * 3.6), sr);
  for (let c = 0; c < 2; c++) {
    const d = impulse.getChannelData(c);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * pow(1 - i / d.length, 2.8);
  }
  return impulse;
}

let grains: AudioBuffer | undefined;
/** um décimo de segundo de chiado, sempre o mesmo */
function dust(ctx: AudioContext): AudioBuffer {
  if (grains) return grains;
  grains = ctx.createBuffer(1, floor(ctx.sampleRate * 0.1), ctx.sampleRate);
  const d = grains.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return grains;
}

/** corda dedilhada (Karplus-Strong) */
function pluck(ctx: AudioContext, m: number, len = 3.4): AudioBuffer {
  const known = plucks.get(m);
  if (known) return known;
  const sr = ctx.sampleRate,
    n = floor(sr * len),
    b = ctx.createBuffer(1, n, sr),
    d = b.getChannelData(0),
    N = floor(sr / freq(m)),
    r = new Float32Array(N);
  let lp = 0;
  for (let i = 0; i < N; i++) r[i] = lp += 0.55 * (Math.random() * 2 - 1 - lp);
  for (let i = 0, p = 0; i < n; i++) {
    const q = (p + 1) % N,
      v = r[p]!;
    r[p] = 0.5 * (v + r[q]!) * 0.9975;
    d[i] = v * (1 - i / n);
    p = q;
  }
  plucks.set(m, b);
  return b;
}

/** Uma faixa de música com seu próprio volume. `base` é o instante zero do trecho que está sendo agendado. */
export class Instruments {
  base = 0;
  private readonly master: GainNode;
  private readonly bus: GainNode;
  private readonly reverb: ConvolverNode;
  private readonly endless: AudioScheduledSourceNode[] = [];

  constructor(
    private readonly ctx: AudioContext,
    volume: number,
  ) {
    this.bus = ctx.createGain();
    this.master = ctx.createGain();
    this.master.gain.value = volume;
    const comp = ctx.createDynamicsCompressor(),
      wet = ctx.createGain();
    this.reverb = ctx.createConvolver();
    this.reverb.buffer = hall(ctx);
    wet.gain.value = 0.5;
    this.reverb.connect(wet).connect(this.bus);
    this.bus.connect(comp).connect(this.master).connect(ctx.destination);
  }

  set volume(v: number) {
    this.master.gain.value = v;
  }

  /** abaixa o som e desliga a faixa */
  release(seconds: number): void {
    const now = this.ctx.currentTime,
      g = this.master.gain;
    g.cancelScheduledValues(now);
    g.setValueAtTime(g.value, now);
    g.linearRampToValueAtTime(0, now + seconds);
    window.setTimeout(
      () => {
        this.endless.forEach((n) => n.stop());
        this.master.disconnect();
      },
      seconds * 1000 + 150,
    );
  }

  wind(tone: Env[], level: Env[], end?: number): void {
    const { ctx } = this,
      sr = ctx.sampleRate,
      noise = ctx.createBuffer(1, sr * 4, sr),
      d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource(),
      f = ctx.createBiquadFilter(),
      g = ctx.createGain();
    src.buffer = noise;
    src.loop = true;
    f.type = 'bandpass';
    f.Q.value = 0.7;
    this.envelope(f.frequency, tone);
    this.envelope(g.gain, level);
    src.connect(f).connect(g);
    this.out(g);
    src.start(this.at(0));
    if (end) src.stop(this.at(end));
    else this.endless.push(src);
  }

  /** sopro curto de tecido cortando o ar */
  whoosh(a: number, v = 0.22): void {
    const { ctx } = this,
      sr = ctx.sampleRate,
      noise = ctx.createBuffer(1, floor(sr * 0.32), sr),
      d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource(),
      f = ctx.createBiquadFilter(),
      g = ctx.createGain();
    src.buffer = noise;
    f.type = 'bandpass';
    f.Q.value = 1.1;
    f.frequency.setValueAtTime(500, this.at(a));
    f.frequency.exponentialRampToValueAtTime(2300, this.at(a + 0.09));
    f.frequency.exponentialRampToValueAtTime(420, this.at(a + 0.3));
    this.strike(g.gain, a, v, 0.05, 0.3);
    src.connect(f).connect(g).connect(this.bus);
    src.start(this.at(a));
  }

  /** estrondo que se apaga: chiado grave, até a frequência f */
  rumble(a: number, d: number, v: number, f: number): void {
    const { ctx } = this,
      src = ctx.createBufferSource(),
      low = ctx.createBiquadFilter(),
      g = ctx.createGain();
    src.buffer = dust(ctx);
    src.loop = true;
    low.type = 'lowpass';
    low.frequency.setValueAtTime(f, this.at(a));
    low.frequency.exponentialRampToValueAtTime(max(40, f * 0.25), this.at(a + d));
    this.strike(g.gain, a, v, 0.03, d);
    src.connect(low).connect(g);
    this.out(g);
    src.start(this.at(a));
    src.stop(this.at(a + d + 0.05));
  }

  /** voz de criatura: som áspero que treme e desce; f é a altura */
  snarl(a: number, d: number, f: number, v: number): void {
    const o = this.osc('sawtooth', f),
      shake = this.osc('square', 27),
      deep = this.ctx.createGain(),
      low = this.ctx.createBiquadFilter(),
      g = this.ctx.createGain();
    o.frequency.setValueAtTime(f * 0.8, this.at(a));
    o.frequency.linearRampToValueAtTime(f * 1.25, this.at(a + d * 0.25));
    o.frequency.exponentialRampToValueAtTime(f * 0.6, this.at(a + d));
    deep.gain.value = f * 0.35;
    shake.connect(deep).connect(o.frequency);
    low.type = 'lowpass';
    low.frequency.value = f * 9;
    this.strike(g.gain, a, v, 0.08, d);
    o.connect(low).connect(g);
    this.out(g);
    for (const n of [o, shake]) this.play(n, a, a + d + 0.05);
  }

  /** batidinha seca e curta: passo no chão ou golpe na madeira */
  pat(a: number, v: number, f: number): void {
    const { ctx } = this,
      src = ctx.createBufferSource(),
      low = ctx.createBiquadFilter(),
      g = ctx.createGain();
    src.buffer = dust(ctx);
    low.type = 'lowpass';
    low.frequency.value = f;
    this.strike(g.gain, a, v, 0.006, 0.09);
    src.connect(low).connect(g).connect(this.bus);
    src.start(this.at(a));
  }

  /** nota curtinha, para a voz de quem fala */
  blip(a: number, m: number, v: number): void {
    const o = this.osc('triangle', freq(m)),
      g = this.ctx.createGain();
    this.strike(g.gain, a, v, 0.008, 0.07);
    o.connect(g).connect(this.bus);
    this.play(o, a, a + 0.09);
  }

  koto(a: number, m: number, v = 0.4): void {
    const src = this.ctx.createBufferSource(),
      g = this.ctx.createGain(),
      pan = this.ctx.createStereoPanner();
    src.buffer = pluck(this.ctx, m);
    g.gain.value = v;
    pan.pan.value = cl((m - 68) / 30, -1, 1);
    src.connect(g).connect(pan);
    this.out(pan);
    src.start(this.at(a));
  }

  pad(a: number, b: number, notes: number[], v: number, type: OscillatorType = 'triangle'): void {
    for (const m of notes)
      for (const cents of [-5, 6]) {
        const o = this.osc(type, freq(m)),
          f = this.ctx.createBiquadFilter(),
          g = this.ctx.createGain();
        o.detune.value = cents;
        f.type = 'lowpass';
        f.frequency.value = type === 'sawtooth' ? 520 : 1100;
        g.gain.setValueAtTime(SILENT, this.at(a));
        g.gain.linearRampToValueAtTime(v, this.at(a + (b - a) * 0.4));
        g.gain.linearRampToValueAtTime(SILENT, this.at(b));
        o.connect(f).connect(g);
        this.out(g);
        this.play(o, a, b + 0.1);
      }
  }

  bell(a: number, m: number, v = 0.09): void {
    [1, 2.76, 5.4].forEach((h, i) => {
      const o = this.osc('sine', (freq(m) * h) / 2),
        g = this.ctx.createGain();
      this.strike(g.gain, a, v / (i + 1), 0.01, 4 / (i + 1));
      o.connect(g);
      this.out(g);
      this.play(o, a, a + 4.2);
    });
  }

  thud(a: number, v: number, f = 62): void {
    const o = this.osc('sine', f * 2),
      g = this.ctx.createGain();
    o.frequency.setValueAtTime(f * 2, this.at(a));
    o.frequency.exponentialRampToValueAtTime(f * 0.62, this.at(a + 0.16));
    this.strike(g.gain, a, v, 0.012, 0.75);
    o.connect(g);
    this.out(g);
    this.play(o, a, a + 0.8);
  }

  harp(a: number, m: number, v = 0.1): void {
    for (const [h, l, d] of [
      [1, 1, 2.6],
      [2, 0.28, 1.5],
      [3, 0.1, 0.8],
    ] as const) {
      const o = this.osc('sine', freq(m) * h),
        g = this.ctx.createGain();
      this.strike(g.gain, a, v * l, 0.008, d);
      o.connect(g);
      this.out(g);
      this.play(o, a, a + d + 0.05);
    }
  }

  flute(a: number, d: number, m: number, v = 0.055): void {
    const { ctx } = this,
      f = freq(m),
      t = this.at(a),
      o = this.osc('sine', f),
      air = this.osc('sine', f * 2),
      vibrato = this.osc('sine', 4.6),
      g = ctx.createGain(),
      ga = ctx.createGain(),
      gv = ctx.createGain();
    o.frequency.setValueAtTime(f * 0.985, t);
    o.frequency.linearRampToValueAtTime(f, t + 0.12);
    ga.gain.value = 0.13;
    gv.gain.setValueAtTime(0, t);
    gv.gain.linearRampToValueAtTime(f * 0.006, t + min(d, 0.9));
    vibrato.connect(gv).connect(o.frequency);
    g.gain.setValueAtTime(SILENT, t);
    g.gain.linearRampToValueAtTime(v, t + 0.16);
    g.gain.linearRampToValueAtTime(v * 0.75, t + max(0.2, d * 0.7));
    g.gain.linearRampToValueAtTime(SILENT, t + d + 0.25);
    o.connect(g);
    air.connect(ga).connect(g);
    this.out(g);
    for (const n of [o, air, vibrato]) this.play(n, a, a + d + 0.3);
  }

  private at(a: number): number {
    return max(0, this.base + a);
  }
  private out(n: AudioNode): void {
    n.connect(this.bus);
    n.connect(this.reverb);
  }
  private osc(type: OscillatorType, f: number): OscillatorNode {
    const o = this.ctx.createOscillator();
    o.type = type;
    o.frequency.value = f;
    return o;
  }
  private play(o: OscillatorNode, a: number, b: number): void {
    o.start(this.at(a));
    o.stop(this.at(b));
  }
  private strike(p: AudioParam, a: number, v: number, attack: number, decay: number): void {
    p.setValueAtTime(SILENT, this.at(a));
    p.exponentialRampToValueAtTime(v, this.at(a + attack));
    p.exponentialRampToValueAtTime(SILENT, this.at(a + decay));
  }
  private envelope(p: AudioParam, pts: Env[]): void {
    p.setValueAtTime(SILENT, this.at(0));
    pts.forEach(([a, v]) => p.linearRampToValueAtTime(v, this.at(a)));
  }
}
