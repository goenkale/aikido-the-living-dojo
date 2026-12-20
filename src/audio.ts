// Pequeñas señales sintetizadas localmente. El primer gesto habilita el contexto.
export class Chimes {
  private context?: AudioContext;
  enabled: boolean;
  constructor(enabled: boolean) {
    this.enabled = enabled;
  }
  unlock() {
    if (!this.enabled || typeof AudioContext === "undefined") return;
    try {
      this.context ??= new AudioContext();
      if (this.context.state === "suspended") void this.context.resume().catch(() => {});
    } catch {
      this.enabled = false;
    }
  }
  play(hz = 440, duration = 0.15, delay = 0, type: OscillatorType = "sine") {
    const ctx = this.context;
    if (!ctx || !this.enabled || ctx.state === "closed") return;
    const at = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = hz;
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(0.09, at + 0.009);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
    osc.connect(gain).connect(ctx.destination);
    osc.start(at);
    osc.stop(at + duration);
  }
  result(pass: boolean) {
    (pass ? [392, 494, 587, 784] : [330, 294, 220]).forEach((hz, i) =>
      this.play(hz, 0.86, i * 0.13),
    );
  }
}
