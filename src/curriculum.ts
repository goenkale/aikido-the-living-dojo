/** Perfiles de juego provisionales, sin equivalencia con instrucciones físicas. */
export const attacks = {
  katatedori: {
    name: "Katate-dori",
    description: "Agarre de una muñeca",
    // Duración de un recorrido completo de extremo a extremo, en segundos.
    periods: [1.85, 2.45, 1.65],
  },
};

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
    attack: "katatedori",
    technique: "ikkyo",
    variant: "Omote",
    commands: ["up", "right"],
    targets: [0.48, 0.62, 0.38],
    tolerance: 0.15,
    concepts: ["Maai", "Centro", "Kuzushi"],
  },
  {
    id: "ikkyo-ura",
    attack: "katatedori",
    technique: "ikkyo",
    variant: "Ura",
    commands: ["left", "down", "right"],
    targets: [0.42, 0.35, 0.69],
    tolerance: 0.125,
    concepts: ["Distancia", "Cadera", "Equilibrio"],
  },
  {
    id: "kotegaeshi",
    attack: "katatedori",
    technique: "kotegaeshi",
    variant: "Base",
    commands: ["right", "down", "left"],
    targets: [0.35, 0.65, 0.48],
    tolerance: 0.13,
    concepts: ["Contacto", "Dirección", "Kuzushi"],
  },
  {
    id: "shihonage-omote",
    attack: "katatedori",
    technique: "shihonage",
    variant: "Omote",
    commands: ["up", "down", "down", "up"],
    targets: [0.58, 0.32, 0.65],
    tolerance: 0.12,
    concepts: ["Entrada", "Postura", "Control"],
  },
  {
    id: "shihonage-ura",
    attack: "katatedori",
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
  scores: number[] = [];
  deviations: number[] = [];
  entered = 0;
  errors = 0;
  elapsed = 0;

  constructor(drill: Drill) {
    this.drill = drill;
  }

  get phase() {
    return this.scores.length;
  }
  get done() {
    return this.phase === phases.length;
  }
  get ready() {
    return this.phase !== 2 || this.entered === this.drill.commands.length;
  }
  get score() {
    return Math.round(this.scores.reduce((a, b) => a + b, 0) / phases.length);
  }

  get position() {
    if (this.done) return this.drill.targets[2] + this.deviations[2];
    const period = attacks[this.drill.attack].periods[this.phase];
    const cycle = this.elapsed / period;
    // Oscilación vertical suave, frente al avance uniforme de las otras fases.
    if (this.phase === 1) return (1 - Math.cos(cycle * Math.PI)) / 2;
    return 1 - Math.abs(1 - (cycle % 2));
  }

  feedback() {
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
    if (this.errors) return "Completa las flechas sin prisas. Cada error resta 5 puntos, hasta 15.";
    return "Observa el rombo después de las flechas. Puedes esperar otra pasada.";
  }

  direction(key: Direction) {
    if (this.phase !== 2 || this.ready) return;
    if (this.drill.commands[this.entered] === key) this.entered++;
    else {
      this.entered = 0;
      this.errors++;
    }
  }

  confirm() {
    if (this.done || !this.ready) return false;
    const offset = this.position - this.drill.targets[this.phase];
    this.deviations.push(offset);
    const deviation = Math.abs(offset);
    const penalty = this.phase === 2 ? Math.min(15, this.errors * 5) : 0;
    this.scores.push(
      Math.max(
        0,
        Math.round(100 - ((100 - passMark) * deviation) / this.drill.tolerance) - penalty,
      ),
    );
    this.elapsed = 0;
    return true;
  }
}
