import bowVoice from "./art/onegai.wav?url";

// El primer gesto habilita el contexto. La voz se sirve con el juego.
export class Chimes {
  private context?: AudioContext;
  private output?: GainNode;
  private voice?: Promise<AudioBuffer | null>;
  private source?: AudioBufferSourceNode;
  private greeting = 0;
  private audible: boolean;
  private paused = false;
  constructor(enabled: boolean) {
    this.audible = enabled;
  }
  get enabled() {
    return this.audible;
  }
  set enabled(value: boolean) {
    this.audible = value;
    if (!value) this.stopGreeting();
    if (this.output) this.output.gain.value = Number(value);
  }
  // La locución y el reloj de la reverencia se detienen a la vez.
  setPaused(value: boolean) {
    this.paused = value;
    const ctx = this.context;
    if (!ctx || ctx.state === "closed") return;
    void (value ? ctx.suspend() : ctx.resume()).catch(() => {});
  }
  unlock() {
    if (!this.enabled || this.paused || typeof AudioContext === "undefined") return;
    try {
      if (!this.context) {
        this.context = new AudioContext();
        this.output = this.context.createGain();
        this.output.connect(this.context.destination);
      }
      if (this.context.state === "suspended") void this.context.resume().catch(() => {});
      const ctx = this.context;
      this.voice ??= fetch(bowVoice)
        .then((r) => r.arrayBuffer())
        .then((bytes) => ctx.decodeAudioData(bytes))
        .catch(() => null);
    } catch {
      this.enabled = false;
    }
  }
  stopGreeting() {
    this.greeting++;
    this.source?.stop();
    this.source = undefined;
  }
  async greet() {
    this.stopGreeting();
    const ctx = this.context;
    if (!ctx || !this.output || !this.enabled) return;
    const id = this.greeting;
    const start = ctx.currentTime + 0.3;
    const voice = await this.voice;
    if (!voice || id !== this.greeting || ctx.currentTime > start + 1) return;
    const source = ctx.createBufferSource();
    source.buffer = voice;
    source.connect(this.output);
    this.source = source;
    source.start(start);
  }
  play(hz = 440, duration = 0.15, delay = 0, type: OscillatorType = "sine") {
    const ctx = this.context;
    if (!ctx || !this.output || !this.enabled || ctx.state === "closed") return;
    const at = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = hz;
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(0.09, at + 0.009);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
    osc.connect(gain).connect(this.output);
    osc.start(at);
    osc.stop(at + duration);
  }
  result(pass: boolean) {
    (pass ? [392, 494, 587, 784] : [330, 294, 220]).forEach((hz, i) =>
      this.play(hz, 0.86, i * 0.13),
    );
  }
}
