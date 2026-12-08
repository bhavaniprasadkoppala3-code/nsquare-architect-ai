/**
 * Generated hero soundtrack (Web Audio API, no audio files):
 * - a slow ambient chord pad with soft bell arpeggios, through a synthetic reverb
 * - a "whoosh" + soft chime for each slide transition
 * Browsers only allow audio after a user gesture, so start() must be called
 * from a click/tap/keydown handler.
 */

const PREF_KEY = 'nsq-sound';

export function getSoundPref(): boolean {
  try {
    return localStorage.getItem(PREF_KEY) !== 'off';
  } catch {
    return true;
  }
}

export function setSoundPref(on: boolean) {
  try {
    localStorage.setItem(PREF_KEY, on ? 'on' : 'off');
  } catch {
    /* storage unavailable */
  }
}

const midi = (n: number) => 440 * Math.pow(2, (n - 69) / 12);

// Cmaj9 → Am9 → Fmaj7#11 → G6sus — warm, unresolved, loops seamlessly.
const CHORDS = [
  [48, 55, 59, 62, 64],
  [45, 52, 55, 59, 64],
  [41, 48, 52, 57, 59],
  [43, 50, 55, 57, 62],
];
const CHORD_SECONDS = 6;

class HeroAudio {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private fxBus: GainNode | null = null;
  private reverb: ConvolverNode | null = null;
  private noise: AudioBuffer | null = null;
  private timer: number | null = null;
  private nextChordAt = 0;
  private chordIndex = 0;
  private running = false;

  get isRunning() {
    return this.running;
  }

  private setup() {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    this.ctx = ctx;

    this.master = ctx.createGain();
    this.master.gain.value = 0;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18;
    comp.ratio.value = 3;
    this.master.connect(comp).connect(ctx.destination);

    // Synthetic hall reverb: exponentially decaying stereo noise.
    const len = Math.floor(ctx.sampleRate * 4.5);
    const ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = ir.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
    }
    this.reverb = ctx.createConvolver();
    this.reverb.buffer = ir;
    const wet = ctx.createGain();
    wet.gain.value = 0.55;
    this.reverb.connect(wet).connect(this.master);

    this.musicBus = ctx.createGain();
    this.musicBus.gain.value = 0.9;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 1800;
    lp.Q.value = 0.4;
    this.musicBus.connect(lp);
    lp.connect(this.master);
    lp.connect(this.reverb);

    this.fxBus = ctx.createGain();
    this.fxBus.gain.value = 1.2;
    this.fxBus.connect(this.master);
    this.fxBus.connect(this.reverb);

    const nlen = ctx.sampleRate * 2;
    this.noise = ctx.createBuffer(1, nlen, ctx.sampleRate);
    const nd = this.noise.getChannelData(0);
    for (let i = 0; i < nlen; i++) nd[i] = Math.random() * 2 - 1;
  }

  private pad(freq: number, at: number, dur: number, level: number) {
    const ctx = this.ctx!;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(level, at + 2.2);
    g.gain.setValueAtTime(level, at + dur - 0.5);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur + 3);
    g.connect(this.musicBus!);
    for (const [type, detune, mix] of [
      ['sine', 0, 1],
      ['triangle', 7, 0.35],
      ['triangle', -7, 0.35],
    ] as const) {
      const o = ctx.createOscillator();
      o.type = type;
      o.frequency.value = freq;
      o.detune.value = detune;
      const m = ctx.createGain();
      m.gain.value = mix;
      o.connect(m).connect(g);
      o.start(at);
      o.stop(at + dur + 3.2);
    }
  }

  private bell(freq: number, at: number, level: number, bus: GainNode) {
    const ctx = this.ctx!;
    for (const [mult, amp, decay] of [
      [1, 1, 2.4],
      [2.01, 0.28, 1.2],
      [3.98, 0.1, 0.6],
    ]) {
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = freq * mult;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime(level * amp, at + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, at + decay);
      o.connect(g).connect(bus);
      o.start(at);
      o.stop(at + decay + 0.05);
    }
  }

  private scheduleChord(at: number) {
    const notes = CHORDS[this.chordIndex % CHORDS.length];
    this.chordIndex++;
    notes.forEach((n, i) => this.pad(midi(n), at, CHORD_SECONDS, i === 0 ? 0.05 : 0.028));
    // Gentle arpeggio, an octave up, every 0.75s with a little humanised timing.
    const arp = notes.slice(1).map((n) => n + 12);
    for (let step = 0; step < 8; step++) {
      if (step % 4 === 3) continue;
      const n = arp[(step * 2 + this.chordIndex) % arp.length];
      this.bell(midi(n), at + step * 0.75 + Math.random() * 0.03, 0.022, this.musicBus!);
    }
  }

  private tick = () => {
    if (!this.ctx || !this.running) return;
    while (this.nextChordAt < this.ctx.currentTime + 1.5) {
      this.scheduleChord(this.nextChordAt);
      this.nextChordAt += CHORD_SECONDS;
    }
  };

  private listeners = new Set<(audible: boolean) => void>();

  /** True once the browser is actually letting sound out. */
  get audible() {
    return !!this.ctx && this.ctx.state === "running" && this.running;
  }

  /** Subscribe to audible changes (e.g. browser autoplay block lifted). */
  onAudibleChange(cb: (audible: boolean) => void) {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  }

  private emit() {
    const a = this.audible;
    this.listeners.forEach((cb) => cb(a));
  }

  /** Retry starting output — call from any user gesture. */
  unlock() {
    if (this.ctx && this.running && this.ctx.state !== "running") this.ctx.resume().catch(() => {});
  }

  /**
   * Start the soundtrack. Safe to call on page load: if the browser blocks
   * autoplay the music is scheduled but silent until unlock() runs in a gesture.
   */
  start() {
    if (!this.ctx) {
      this.setup();
      this.ctx!.onstatechange = () => this.emit();
    }
    const ctx = this.ctx!;
    if (ctx.state !== "running") ctx.resume().catch(() => {});
    if (this.running) return;
    this.running = true;
    const now = ctx.currentTime;
    this.master!.gain.cancelScheduledValues(now);
    this.master!.gain.setValueAtTime(this.master!.gain.value, now);
    this.master!.gain.linearRampToValueAtTime(0.9, now + 2.5);
    this.nextChordAt = Math.max(this.nextChordAt, now + 0.05);
    this.tick();
    this.timer = window.setInterval(this.tick, 400);
    this.emit();
  }

  stop() {
    if (!this.ctx || !this.running) return;
    this.running = false;
    this.emit();
    if (this.timer) window.clearInterval(this.timer);
    this.timer = null;
    const now = this.ctx.currentTime;
    this.master!.gain.cancelScheduledValues(now);
    this.master!.gain.setValueAtTime(this.master!.gain.value, now);
    this.master!.gain.linearRampToValueAtTime(0, now + 0.8);
    const ctx = this.ctx;
    window.setTimeout(() => {
      if (!this.running) {
        ctx.suspend();
        this.nextChordAt = 0;
      }
    }, 900);
  }

  /** Slide-change sound: airy whoosh sweeping across the stereo field, then a soft chime. */
  transition() {
    if (!this.ctx || !this.running || !this.noise) return;
    const ctx = this.ctx;
    const t = ctx.currentTime + 0.02;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 1.1;
    bp.frequency.setValueAtTime(280, t);
    bp.frequency.exponentialRampToValueAtTime(3200, t + 0.55);
    bp.frequency.exponentialRampToValueAtTime(900, t + 1.0);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.9, t + 0.42);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.05);
    const pan = ctx.createStereoPanner();
    pan.pan.setValueAtTime(-0.7, t);
    pan.pan.linearRampToValueAtTime(0.7, t + 1.0);
    src.connect(bp).connect(g).connect(pan).connect(this.fxBus!);
    src.start(t, Math.random());
    src.stop(t + 1.1);
    // Chime on arrival, tuned to the current chord.
    const chord = CHORDS[(this.chordIndex + CHORDS.length - 1) % CHORDS.length];
    this.bell(midi(chord[2] + 24), t + 0.55, 0.09, this.fxBus!);
    this.bell(midi(chord[4] + 24), t + 0.68, 0.06, this.fxBus!);
  }
}

export const heroAudio = new HeroAudio();
