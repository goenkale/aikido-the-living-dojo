/** Lados anatómicos de cada practicante, vistos por tori. */
const katatedori = {
  name: "Katate-dori",
  ukeHand: "right",
  // Duración de un recorrido completo de extremo a extremo, en segundos.
  periods: [1.85, 2.45, 1.65],
} as const;
export const attacks = {
  aiHanmi: {
    ...katatedori,
    guard: "Ai hanmi",
    toriWrist: "right",
    description: "Uke toma tu muñeca derecha con su derecha.",
  },
  gyakuHanmi: {
    ...katatedori,
    guard: "Gyaku hanmi",
    toriWrist: "left",
    description: "Uke toma tu muñeca izquierda con su derecha.",
  },
} as const;
export type Wrist = (typeof attacks)[keyof typeof attacks]["toriWrist"];

export const techniques = {
  ikkyo: {
    name: "Ikkyo",
    effect: "Control individual",
    range: 95,
    count: 1,
    cooldown: 1.25,
    push: 22,
    power: 2,
    projection: false,
  },
  kotegaeshi: {
    name: "Kotegaeshi",
    effect: "Proyección de hasta dos rivales",
    range: 84,
    count: 2,
    cooldown: 1.55,
    push: 95,
    power: 1,
    projection: true,
  },
  shihonage: {
    name: "Shihonage",
    effect: "Proyección circular de hasta tres rivales",
    range: 101,
    count: 3,
    cooldown: 1.9,
    push: 70,
    power: 1,
    projection: true,
  },
};
export type Technique = keyof typeof techniques;
export const directions = { up: "↑", down: "↓", left: "←", right: "→" };
export type Direction = keyof typeof directions;
export const phases = ["Velocidad", "Precisión", "Sincronización"];
export const difficultyLevels = {
  easy: { name: "Suave", period: 1.32, margin: 1.35 },
  normal: { name: "Normal", period: 1, margin: 1 },
  hard: { name: "Exigente", period: 0.77, margin: 0.72 },
};
export type Difficulty = keyof typeof difficultyLevels;
export const difficulties = Object.keys(difficultyLevels) as Difficulty[];

export type Drill = {
  id: string;
  attack: keyof typeof attacks;
  technique: Technique;
  variant: "Omote" | "Ura" | "Base";
  commands: Direction[];
  // Centro de cada zona y margen a cada lado, sobre una escala de 0 a 1.
  targets: [number, number, number];
  tolerance: number;
  concepts: [string, string, string];
};

export const drills: Drill[] = [
  {
    id: "ikkyo-omote",
    attack: "aiHanmi",
    technique: "ikkyo",
    variant: "Omote",
    commands: ["up", "right"],
    targets: [0.48, 0.62, 0.38],
    tolerance: 0.15,
    concepts: ["Maai", "Centro", "Kuzushi"],
  },
  {
    id: "ikkyo-ura",
    attack: "aiHanmi",
    technique: "ikkyo",
    variant: "Ura",
    commands: ["left", "down", "right"],
    targets: [0.42, 0.35, 0.69],
    tolerance: 0.125,
    concepts: ["Distancia", "Cadera", "Equilibrio"],
  },
  {
    id: "kotegaeshi",
    attack: "gyakuHanmi",
    technique: "kotegaeshi",
    variant: "Base",
    commands: ["right", "down", "left"],
    targets: [0.35, 0.65, 0.48],
    tolerance: 0.13,
    concepts: ["Contacto", "Dirección", "Kuzushi"],
  },
  {
    id: "shihonage-omote",
    attack: "gyakuHanmi",
    technique: "shihonage",
    variant: "Omote",
    commands: ["up", "down", "down", "up"],
    targets: [0.58, 0.32, 0.65],
    tolerance: 0.12,
    concepts: ["Entrada", "Postura", "Control"],
  },
  {
    id: "shihonage-ura",
    attack: "gyakuHanmi",
    technique: "shihonage",
    variant: "Ura",
    commands: ["down", "left", "up", "right"],
    targets: [0.62, 0.39, 0.31],
    tolerance: 0.115,
    concepts: ["Relajación", "Giro", "Control"],
  },
];

export function label(drill: Drill) {
  return techniques[drill.technique].name + (drill.variant === "Base" ? "" : " · " + drill.variant);
}

export const passMark = 70;
export const phaseHints = [
  "Confirma cuando la aguja cruce el centro de la franja verde.",
  "Busca el centro de la franja vertical. Puedes esperar otra pasada.",
  "Completa las flechas en orden y confirma en la zona verde.",
];

export class Exercise {
  drill: Drill;
  difficulty: Difficulty;
  scores: number[] = [];
  deviations: number[] = [];
  entered = 0;
  failure?: "timing" | "command";
  elapsed = 0;

  constructor(drill: Drill, difficulty: Difficulty = "normal") {
    this.drill = drill;
    this.difficulty = difficulty;
  }

  get tolerance() {
    return this.drill.tolerance * difficultyLevels[this.difficulty].margin;
  }
  get period() {
    return (
      attacks[this.drill.attack].periods[this.phase] * difficultyLevels[this.difficulty].period
    );
  }
  get phase() {
    return this.scores.length;
  }
  get done() {
    return !!this.failure || this.phase === phases.length;
  }
  get ready() {
    return this.phase !== 2 || this.entered === this.drill.commands.length;
  }
  get score() {
    return Math.round(this.scores.reduce((a, b) => a + b, 0) / phases.length);
  }

  get position() {
    if (this.done) return this.drill.targets[this.phase - 1] + this.deviations[this.phase - 1];
    const cycle = this.elapsed / this.period;
    // Oscilación vertical suave, frente al avance uniforme de las otras fases.
    if (this.phase === 1) return (1 - Math.cos(cycle * Math.PI)) / 2;
    return 1 - Math.abs(1 - (cycle % 2));
  }

  feedback() {
    if (this.failure === "command")
      return "La dirección no coincidió. Sigue las flechas de izquierda a derecha.";
    const i = this.scores.indexOf(Math.min(...this.scores));
    if (this.scores[i] >= 90) return "Has mantenido las tres fases cerca del centro.";
    const low = this.deviations[i] < 0;
    if (i === 0)
      return low
        ? "Te faltó velocidad. Busca el centro algo más a la derecha."
        : "Te sobró velocidad. Busca el centro algo más a la izquierda.";
    if (i === 1)
      return low
        ? "La aguja quedó baja. Confirma un poco más arriba."
        : "La aguja quedó alta. Confirma un poco más abajo.";
    return "Observa el rombo después de las flechas. Puedes esperar otra pasada.";
  }

  direction(key: Direction) {
    if (this.done || this.phase !== 2 || this.ready) return;
    if (this.drill.commands[this.entered] === key) this.entered++;
    else {
      this.deviations.push(this.position - this.drill.targets[2]);
      this.failure = "command";
      this.scores.push(0);
    }
  }

  confirm() {
    if (this.done || !this.ready) return false;
    const offset = this.position - this.drill.targets[this.phase];
    this.deviations.push(offset);
    const deviation = Math.abs(offset);
    // Fallar una fase deja a cero esa fase y las pendientes. Ni dos 100
    // pueden compensar el fallo. Se compara antes de redondear la nota.
    if (deviation > this.tolerance + Number.EPSILON) this.failure = "timing";
    this.scores.push(
      this.failure ? 0 : Math.round(100 - ((100 - passMark) * deviation) / this.tolerance),
    );
    this.elapsed = 0;
    return true;
  }
}
