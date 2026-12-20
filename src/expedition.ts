import { techniques, type Technique } from "./curriculum.ts";
import { attributes, skills, students, type Outcome, type Profile } from "./progress.ts";

export type Point = { x: number; y: number };
export type Body = Point & { facing: number; back: boolean; moving: boolean; action: number };
export type Student = Body & { index: number; rest: number; recovery: number; assists: number };
export type Enemy = Body & {
  kind: "bandit" | "guard" | "leader";
  resolve: number;
  maximum: number;
  speed: number;
  windup: number;
  warning: number;
  radius: number;
  cooldown: number;
  stunned: number;
  impulse: Point;
};

export type BattleEvent =
  | { type: "wave"; wave: number }
  | { type: "technique"; technique: Technique; at: Point }
  | { type: "assist" | "turn" | "hurt" | "strike"; at: Point; radius: number }
  | { type: "yield"; enemy: Enemy; projected: boolean; from: Point };

export const field = { left: 113, right: 1167, top: 157, bottom: 572 };
export const turnRadius = 160;
export const waves = [
  ["bandit", "bandit", "bandit", "bandit", "guard"],
  ["bandit", "guard", "bandit", "bandit", "guard", "guard", "bandit", "bandit"],
  ["leader", "guard", "bandit", "bandit", "guard", "bandit", "guard", "bandit", "bandit"],
] as const;
export const enemyCount = waves.flat().length;
const gates = [
  { x: 640, y: field.top },
  { x: field.right, y: 360 },
  { x: 640, y: field.bottom },
  { x: field.left, y: 360 },
];
export type Formation = "Círculo" | "Rombo";
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));
const point = (p: Point) => ({ x: p.x, y: p.y });
const actor = (x: number, y: number): Body => ({
  x,
  y,
  facing: 1,
  back: false,
  moving: false,
  action: 0,
});

function move(body: Body, dx: number, dy: number) {
  body.x = clamp(body.x + dx, field.left, field.right);
  body.y = clamp(body.y + dy, field.top, field.bottom);
  body.moving = Math.hypot(dx, dy) > 0.05;
  if (body.moving) body.back = dy < -Math.abs(dx) * 0.45;
  if (Math.abs(dx) > 0.05) body.facing = Math.sign(dx);
}

function approach(body: Body, target: Point, amount: number) {
  const scale = Math.min(1, amount / Math.max(0.01, distance(body, target)));
  move(body, (target.x - body.x) * scale, (target.y - body.y) * scale);
}

function stagger(enemy: Enemy, from: Point, push: number, seconds: number) {
  const away = Math.atan2(enemy.y - from.y, enemy.x - from.x);
  const impulse = enemy.kind === "leader" ? push * 0.45 : push;
  enemy.impulse = { x: impulse * Math.cos(away), y: impulse * Math.sin(away) };
  enemy.stunned = seconds;
  enemy.windup = 0;
  enemy.moving = false;
}

export function studentRecovery(xp: number) {
  return 8 - Math.min(2, Math.floor(xp / 5) * 0.5);
}

/** La simulación no depende de la frecuencia de dibujo ni de Phaser. */
export class Expedition {
  player = actor(640, 365);
  team: Student[];
  enemies: Enemy[] = [];
  formation: Formation = "Círculo";
  moves: Technique[];
  nextMove = 0;
  maximum: number;
  energy: number;
  speed: number;
  reachBonus: number;
  turnPeriod: number;
  turnWait = 0;
  techniqueWait = 0;
  invulnerable = 0;
  elapsed = 0;
  wave = 0;
  controls = 0;
  outcome: Outcome | null = null;
  events: BattleEvent[] = [];
  private spawned = 0;
  private spawnWait = 0.8;
  private between = 0;
  private lastGate?: Point;
  private random: () => number;

  constructor(profile: Profile, random = Math.random) {
    this.random = random;
    this.moves = skills(profile);
    if (!this.moves.length) throw new Error("Se necesita una técnica para salir del dojo");
    const stats = attributes(profile);
    this.energy = this.maximum = 4 + stats.kokyu;
    this.speed = 224 + (stats.taiSabaki - 1) * 9;
    this.reachBonus = (stats.maai - 1) * 4;
    this.turnPeriod = 6.5 - (stats.zanshin - 1) * 0.4;
    this.team = students.map((_, index) => {
      const slot = this.slot(index);
      return {
        ...actor(slot.x, slot.y),
        index,
        rest: 0,
        recovery: studentRecovery(profile.xp[index]),
        assists: 0,
      };
    });
    this.events.push({ type: "wave", wave: 0 });
  }

  private slot(i: number) {
    if (this.formation === "Rombo") {
      const [dx, dy] = [
        [-77, 53],
        [77, 53],
        [0, 106],
      ][i];
      // Orientar la retaguardia hacia el interior junto al borde inferior.
      return {
        x: this.player.x + dx,
        y: this.player.y + (this.player.y > field.bottom - 110 ? -dy : dy),
      };
    }
    const angle = (i * 2 * Math.PI) / 3 - Math.PI / 2 + this.elapsed * 0.52;
    return { x: this.player.x + Math.cos(angle) * 86, y: this.player.y + Math.sin(angle) * 75 };
  }

  switchFormation() {
    this.formation = this.formation === "Círculo" ? "Rombo" : "Círculo";
  }

  private spawn(kind: Enemy["kind"]) {
    const boss = kind === "leader";
    const guard = kind === "guard";
    // Entradas por las cuatro calles, sin aparecer encima del grupo.
    const choices = gates.filter((g) => g !== this.lastGate && distance(this.player, g) > 185);
    this.lastGate = choices[Math.floor(this.random() * choices.length)];
    const { x, y } = this.lastGate;
    const resolve = boss ? 10 : guard ? 3 : 1;
    this.enemies.push({
      ...actor(x, y),
      kind,
      resolve,
      maximum: resolve,
      speed: boss ? 99 : guard ? 85 : 106 + this.wave * 13 + this.random() * 15,
      windup: 0,
      warning: boss ? 0.86 : 0.64,
      radius: boss ? 120 : 78,
      cooldown: 0,
      stunned: 0,
      impulse: { x: 0, y: 0 },
    });
  }

  private advanceWave(dt: number) {
    const group = waves[this.wave];
    if (this.spawned < group.length) {
      this.spawnWait -= dt;
      if (this.spawnWait <= 0) {
        this.spawn(group[this.spawned++]);
        this.spawnWait = [0.94, 0.62, 0.48][this.wave];
      }
    } else if (!this.enemies.length) {
      if (this.wave === waves.length - 1) this.finish(true);
      else if ((this.between += dt) >= 1.65) {
        this.wave++;
        this.spawned = 0;
        this.between = 0;
        this.spawnWait = 0.45;
        this.events.push({ type: "wave", wave: this.wave });
      }
    }
  }

  private apply(enemy: Enemy, source: Body, power: number, push: number, projected: boolean) {
    enemy.resolve -= power;
    if (enemy.resolve > 0) {
      stagger(enemy, source, push, enemy.kind === "leader" ? 0.38 : 0.76);
    } else {
      this.controls++;
      this.enemies.splice(this.enemies.indexOf(enemy), 1);
      this.events.push({ type: "yield", enemy, from: point(source), projected });
    }
  }

  turn() {
    if (this.turnWait > 0 || this.outcome) return false;
    this.turnWait = this.turnPeriod;
    this.invulnerable = Math.max(0.85, this.invulnerable);
    this.player.action = 0.32;
    this.events.push({ type: "turn", at: point(this.player), radius: turnRadius });
    for (const enemy of [...this.enemies]) {
      if (distance(this.player, enemy) < turnRadius) this.apply(enemy, this.player, 1, 145, true);
    }
    return true;
  }

  private autoTechnique() {
    if (this.techniqueWait > 0) return;
    const id = this.moves[this.nextMove];
    const technique = techniques[id];
    const nearby = this.enemies
      .filter((e) => distance(this.player, e) <= technique.range + this.reachBonus)
      .sort((a, b) => distance(this.player, a) - distance(this.player, b))
      .slice(0, technique.count);
    if (!nearby.length) return;
    this.player.facing = nearby[0].x < this.player.x ? -1 : 1;
    this.player.action = 0.22;
    this.events.push({ type: "technique", at: point(this.player), technique: id });
    for (const enemy of nearby)
      this.apply(enemy, this.player, technique.power, technique.push, technique.projection);
    this.techniqueWait = technique.cooldown;
    this.nextMove = (this.nextMove + 1) % this.moves.length;
  }

  private follow(student: Student, dt: number) {
    student.rest = Math.max(0, student.rest - dt);
    student.action = Math.max(0, student.action - dt);
    const target =
      !student.rest &&
      this.enemies.find(
        (enemy) => distance(student, enemy) < 85 && distance(this.player, enemy) < 180,
      );
    if (target) {
      approach(student, target, Math.min(38, distance(student, target) * 0.6));
      student.rest = student.recovery;
      student.action = 0.34;
      student.assists++;
      this.events.push({ type: "assist", at: point(student), radius: 57 });
      this.apply(target, student, 1, 65, false);
    } else if (!student.action) {
      approach(student, this.slot(student.index), dt * 286);
    }
  }

  private pursue(enemy: Enemy, dt: number) {
    enemy.cooldown -= dt;
    enemy.stunned -= dt;
    enemy.action = Math.max(0, enemy.action - dt);
    enemy.moving = false;
    if (enemy.stunned > 0) {
      // Disipar el impulso gradualmente para que se vea el desplazamiento.
      const ratio = 1 - Math.exp(-16 * dt);
      move(enemy, enemy.impulse.x * ratio, enemy.impulse.y * ratio);
      enemy.impulse.x *= 1 - ratio;
      enemy.impulse.y *= 1 - ratio;
      enemy.moving = false;
      return;
    }
    const d = distance(this.player, enemy);
    if (enemy.windup > 0) {
      enemy.windup = Math.max(0, enemy.windup - dt);
      if (!enemy.windup) {
        enemy.cooldown = 1.22;
        enemy.action = 0.24;
        this.events.push({ type: "strike", at: point(enemy), radius: enemy.radius });
        if (d <= enemy.radius && this.invulnerable <= 0) {
          this.energy = Math.max(0, this.energy - (enemy.kind === "leader" ? 2 : 1));
          this.events.push({ type: "hurt", at: point(this.player), radius: 66 });
          this.invulnerable = 1.05;
          if (!this.energy) this.finish(false);
        }
      }
    } else if (d < enemy.radius * 0.72 && enemy.cooldown <= 0) {
      enemy.windup = enemy.warning;
    } else if (d > 39) {
      approach(enemy, this.player, enemy.speed * dt);
      // Separación local para mantener legibles los avisos de ataque.
      for (const other of this.enemies) {
        if (other === enemy) continue;
        const gap = distance(enemy, other);
        if (gap < 44) {
          const angle = Math.atan2(enemy.y - other.y, enemy.x - other.x);
          const nudge = (44 - gap) * dt * 6;
          move(enemy, Math.cos(angle) * nudge, Math.sin(angle) * nudge);
        }
      }
    }
  }

  private finish(won: boolean) {
    this.outcome = { won, controls: this.controls, assists: this.team.map((s) => s.assists) };
  }

  step(dt: number, input: Point) {
    if (this.outcome) return;
    this.elapsed += dt;
    this.invulnerable = Math.max(0, this.invulnerable - dt);
    this.player.action = Math.max(0, this.player.action - dt);
    this.turnWait = Math.max(0, this.turnWait - dt);
    this.techniqueWait = Math.max(0, this.techniqueWait - dt);
    const stride = (this.speed * dt) / Math.max(1, Math.hypot(input.x, input.y));
    move(this.player, input.x * stride, input.y * stride);
    this.advanceWave(dt);
    this.autoTechnique();
    for (const s of this.team) this.follow(s, dt);
    for (const enemy of this.enemies) {
      this.pursue(enemy, dt);
      if (this.outcome) break;
    }
  }
}
