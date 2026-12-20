import { Exercise, type Direction } from "../curriculum.ts";

// Las pausas de decisión duran tantas pasadas como necesite el jugador.
const durations = {
  bow: 3,
  attack: 1.85,
  decision: Infinity,
  entry: 1.45,
  balance: 1.75,
  finish: 1.65,
  release: 1.25,
  report: Infinity,
};
export type Beat = keyof typeof durations;

export class Routine {
  exercise: Exercise;
  beat: Beat = "bow";
  elapsed = 0;

  constructor(exercise: Exercise) {
    this.exercise = exercise;
  }

  get progress() {
    return Math.min(1, this.elapsed / durations[this.beat]);
  }

  get countdown() {
    return Math.max(1, Math.ceil(durations.bow - this.elapsed));
  }

  private enter(beat: Beat) {
    this.beat = beat;
    this.elapsed = 0;
  }

  update(dt: number) {
    this.elapsed += dt;
    if (this.beat === "decision") this.exercise.elapsed += dt;
    if (this.progress < 1) return;
    if (this.beat === "bow") this.enter("attack");
    else if (this.beat === "finish" || this.beat === "release") this.enter("report");
    else this.enter("decision");
  }

  confirm() {
    if (this.beat !== "decision" || !this.exercise.confirm()) return false;
    const ex = this.exercise;
    if (ex.failure) this.enter("release");
    else if (ex.done) this.enter("finish");
    else this.enter(ex.phase === 1 ? "entry" : "balance");
    return true;
  }

  direction(key: Direction) {
    if (this.beat !== "decision" || this.exercise.phase !== 2 || this.exercise.ready) return false;
    this.exercise.direction(key);
    if (this.exercise.failure) this.enter("release");
    return true;
  }
}
