import type Phaser from "phaser";
import { techniques } from "./curriculum.ts";
import type { BattleEvent, Body, Point, Expedition, Enemy } from "./expedition.ts";
import type { Character } from "./sprites.ts";

const jade = 0x62f9d6;
const amber = 0xffdc79;
const danger = 0xd72b1e;

export class BattleView {
  private scene: Phaser.Scene;
  private objects: Phaser.GameObjects.Group;
  private floor: Phaser.GameObjects.Graphics;
  private marks: Phaser.GameObjects.Graphics;
  private figures = new Map<Body, Phaser.GameObjects.Image>();
  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.objects = scene.add.group();
    this.floor = scene.add.graphics().setDepth(5);
    this.marks = scene.add.graphics().setDepth(700);
    this.objects.addMultiple([this.floor, this.marks]);
  }
  destroy() {
    this.scene.tweens.killTweensOf(this.objects.getChildren());
    this.objects.destroy(true, true);
    this.figures.clear();
  }

  private figure(body: Body, name: Character, scale: number, time: number) {
    let sprite = this.figures.get(body);
    if (!sprite) {
      sprite = this.scene.add.image(body.x, body.y, name, 0).setOrigin(0.5, 1);
      this.objects.add(sprite);
      this.figures.set(body, sprite);
    }
    const { x, y } = body;
    const step = body.moving ? Math.floor(time * 10) % 4 : 0;
    const frame = step + (body.back ? 4 : 0);
    const jump = body.action > 0 ? Math.sin(Math.min(1, body.action / 0.34) * Math.PI) * 6 : 0;
    sprite
      .setFrame(frame)
      .setPosition(Math.round(x), Math.round(y - jump))
      .setScale(scale)
      .setFlipX(body.facing < 0)
      .setDepth(y + 10)
      .setAngle(body.action > 0 ? body.facing * 12 : 0);
    this.floor.fillStyle(0x291e34, 0.38).fillEllipse(x, y, scale * 23, scale * 8);
    return sprite;
  }

  private enemy(enemy: Enemy, time: number) {
    const boss = enemy.kind === "leader";
    const { x, y } = enemy;
    const scale = boss ? 2.65 : enemy.kind === "guard" ? 2.05 : 1.82;
    const sprite = this.figure(enemy, enemy.kind, scale, time);
    if (enemy.stunned > 0) sprite.setAngle(18 * enemy.facing);
    const barY = y - 36 * scale - 5;
    if (enemy.maximum > 1) {
      const width = boss ? 70 : 40;
      this.marks.fillStyle(0x201c24).fillRect(x - width / 2 - 2, barY - 2, width + 4, 10);
      this.marks
        .fillStyle(boss ? amber : 0xff7654)
        .fillRect(x - width / 2, barY, (width * enemy.resolve) / enemy.maximum, 6);
      if (boss) {
        this.marks.fillStyle(amber).fillTriangle(x - 7, barY - 13, x + 7, barY - 13, x, barY - 5);
      }
    }
    if (enemy.windup > 0) {
      const t = 1 - enemy.windup / enemy.warning;
      this.floor.fillStyle(danger, 0.18).fillCircle(x, y, enemy.radius);
      this.floor.lineStyle(3, 0xa51418).strokeCircle(x, y, enemy.radius);
      this.floor.lineStyle(5, 0xff6539).strokeCircle(x, y, t * enemy.radius);
      this.marks
        .fillStyle(0x94161b)
        .fillRect(x - 4, barY - 30, 8, 15)
        .fillRect(x - 4, barY - 12, 8, 7);
    }
  }

  private ring(at: Point, radius: number, color: number) {
    const ring = this.scene.add
      .circle(at.x, at.y, 12, color, 0.14)
      .setDepth(7)
      .setStrokeStyle(1, color, 0.9);
    this.objects.add(ring);
    this.scene.tweens.add({
      targets: ring,
      scale: radius / 12,
      alpha: 0,
      duration: 335,
      ease: "Quad.Out",
      onComplete: () => ring.destroy(),
    });
  }

  private text(at: Point, value: string, color: string) {
    const title = this.scene.add
      .text(at.x, at.y - 77, value, {
        color,
        fontFamily: "Barlow, sans-serif",
        fontSize: "25px",
        fontStyle: "bold",
        stroke: "#201d26",
        strokeThickness: 5,
      })
      .setOrigin(0.5, 1)
      .setDepth(750);
    this.objects.add(title);
    this.scene.tweens.add({
      targets: title,
      y: "-=34",
      alpha: 0,
      delay: 260,
      duration: 530,
      onComplete: () => title.destroy(),
    });
  }

  private effect(event: BattleEvent, run: Expedition) {
    switch (event.type) {
      case "wave":
        this.text(
          { x: 640, y: 220 },
          event.wave === 2 ? "¡El líder ha llegado!" : "Oleada " + (event.wave + 1),
          "#fff0c1",
        );
        break;
      case "technique": {
        const move = techniques[event.technique];
        this.text(event.at, move.name, "#fff0c1");
        this.ring(event.at, move.range + run.reachBonus, amber);
        break;
      }
      case "assist":
        this.ring(event.at, event.radius, jade);
        break;
      case "turn":
        this.ring(event.at, event.radius, jade);
        this.text(event.at, "Giro", "#80ffe9");
        break;
      case "strike":
        this.ring(event.at, event.radius, danger);
        break;
      case "hurt":
        this.ring(event.at, event.radius, danger);
        this.text(event.at, "¡Impacto!", "#ffb290");
        break;
      case "yield": {
        const { enemy, from, projected } = event;
        const sprite = this.figures.get(enemy);
        if (!sprite) break;
        this.figures.delete(enemy);
        const dir = enemy.x < from.x ? -1 : 1;
        // La rendición se resuelve con una reverencia o una caída y retirada.
        this.scene.tweens.add({
          targets: sprite,
          angle: projected ? dir * 80 : -dir * 22,
          x: enemy.x + dir * (projected ? 64 : 12),
          y: enemy.y + (projected ? -12 : 6),
          scaleY: sprite.scaleY * (projected ? 1 : 0.7),
          ease: "Quad.Out",
          duration: 280,
        });
        this.scene.tweens.add({
          targets: sprite,
          alpha: 0,
          delay: 300,
          duration: 320,
          onComplete: () => sprite.destroy(),
        });
      }
    }
  }

  render(run: Expedition) {
    this.floor.clear();
    this.marks.clear();
    for (const event of run.events) this.effect(event, run);
    const { player, elapsed } = run;
    this.floor.lineStyle(4, 0x51341d).strokeEllipse(player.x, player.y, 61, 24);
    this.floor.lineStyle(3, amber).strokeEllipse(player.x, player.y, 58, 21);
    const teacher = this.figure(player, "teacher", 2.18, elapsed);
    teacher.setAlpha(run.invulnerable > 0 && Math.floor(elapsed * 12) % 2 ? 0.6 : 1);
    const y = player.y - 85;
    this.marks
      .fillStyle(0x43332a)
      .fillTriangle(player.x - 11, y - 11, player.x + 11, y - 11, player.x, y + 3);
    this.marks
      .fillStyle(amber)
      .fillTriangle(player.x - 9, y - 10, player.x + 9, y - 10, player.x, y + 1);
    for (const s of run.team) {
      this.figure(s, (["aoi", "ren", "sora"] as const)[s.index], 1.7, elapsed);
      this.floor.lineStyle(3, 0x15494e).strokeEllipse(s.x, s.y, 42, 16);
      this.floor.lineStyle(2, s.rest > 0 ? 0xb7bbb4 : jade).strokeEllipse(s.x, s.y, 39, 14);
      if (s.rest > 0) {
        this.marks.fillStyle(0x222334).fillRect(s.x - 16, s.y + 8, 32, 5);
        this.marks.fillStyle(jade).fillRect(s.x - 15, s.y + 9, 30 * (1 - s.rest / s.recovery), 3);
      }
    }
    for (const e of run.enemies) this.enemy(e, elapsed);
  }
}
