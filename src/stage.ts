import * as Phaser from "phaser";
import dojo from "./art/dojo.png";
import katatedori from "./art/tatami.png";
import uke from "./art/uke.png";
import village from "./art/aldea.png";
import { createSprites } from "./sprites.ts";
import { BattleView } from "./battle-view.ts";
import type { Expedition } from "./expedition.ts";
import { Paint } from "./training/paint.ts";
import { paintTraining } from "./training/body.ts";
import { contactFor, poseAt, cameraFor } from "./training/poses.ts";
import type { Routine } from "./training/routine.ts";
import { attacks, type Drill } from "./curriculum.ts";

const assets = { dojo, katatedori, village };
type Backdrop = keyof typeof assets;
const reduced = matchMedia("(prefers-reduced-motion: reduce)");

export class Stage extends Phaser.Scene {
  private backdrop!: Phaser.GameObjects.Image;
  private air!: Phaser.GameObjects.Graphics;
  private battle?: BattleView;
  private actors?: Phaser.GameObjects.Image;
  private paint?: Paint;
  private lastDraw = -1;
  private location: Backdrop = "dojo";
  private clock = 0;
  onFrame = (_dt: number) => {};
  onReady = () => {};
  onLoading = () => {};
  onFailure = () => {};

  preload() {
    this.load.on("progress", (amount: number) => {
      const progress = document.querySelector("progress");
      if (progress) progress.value = amount;
    });
    this.load.image("dojo", dojo);
  }

  create() {
    if (!this.textures.exists("dojo")) {
      document.getElementById("loading")!.textContent =
        "No se pudo cargar el dojo. Recarga la página para volver a intentarlo.";
      return;
    }
    this.backdrop = this.add.image(640, 360, "dojo").setDisplaySize(1280, 720);
    this.air = this.add.graphics().setDepth(4);
    createSprites(this);
    // WebKit puede tardar un fotograma más en componer el primer fondo.
    this.events.once(Phaser.Scenes.Events.RENDER, () => this.onReady());
  }

  show(name: Backdrop, ready: () => void) {
    // Los fondos grandes solo se descargan en la primera visita.
    const needsPartner = name === "katatedori" && !this.textures.exists("uke");
    if (!this.textures.exists(name) || needsPartner) {
      this.onLoading();
      this.load.once("complete", () => {
        if (this.textures.exists(name) && (!needsPartner || this.textures.exists("uke")))
          this.show(name, ready);
        else this.onFailure();
      });
      if (!this.textures.exists(name)) this.load.image(name, assets[name]);
      if (needsPartner) this.load.image("uke", uke);
      this.load.start();
      return;
    }
    this.location = name;
    this.backdrop.setTexture(name).setPosition(640, 360).setDisplaySize(1280, 720);
    this.actors?.setVisible(name === "katatedori");
    this.air.clear();
    this.battle?.destroy();
    this.battle = undefined;
    this.tweens.resumeAll();
    ready();
  }

  drawTraining(scene: Drill | Routine) {
    if (!this.paint) {
      const texture = this.textures.createCanvas("partners", 640, 360)!;
      texture.setFilter(Phaser.Textures.FilterMode.NEAREST);
      const ctx = texture.getContext();
      ctx.scale(0.5, 0.5);
      ctx.imageSmoothingEnabled = false;
      this.paint = new Paint(ctx);
      this.actors = this.add.image(640, 360, "partners").setScale(2).setDepth(5);
    }
    // Los medidores siempre se actualizan en cada fotograma. Durante la
    // espera solo se mueve la respiración, a menor frecuencia.
    const routine = "exercise" in scene ? scene : undefined;
    if (
      routine?.beat === "decision" &&
      routine.elapsed &&
      (reduced.matches || this.clock - this.lastDraw < 1 / 15)
    )
      return;
    this.lastDraw = this.clock;
    const drill = "exercise" in scene ? scene.exercise.drill : scene;
    const pose = routine ? poseAt(routine) : contactFor(drill);
    const { x, y, scale } = cameraFor(pose, reduced.matches);
    this.backdrop.setDisplaySize(1280 * scale, 720 * scale).setPosition(x, y);
    const sheet = this.textures.get("uke").getSourceImage() as HTMLImageElement;
    paintTraining(this.paint, sheet, pose, attacks[drill.attack].toriWrist);
  }

  drawBattle(run: Expedition) {
    this.battle ??= new BattleView(this);
    this.battle.render(run);
  }

  update(_time: number, delta: number) {
    const dt = Math.min(delta / 1000, 0.08);
    this.onFrame(dt);
    this.clock += dt;
    if (reduced.matches || this.location === "village") {
      this.air.clear();
      return;
    }
    // Hojas y motas a distinta velocidad en el jardín, sin mover el agarre.
    const g = this.air.clear();
    const porch = this.location === "dojo";
    for (let i = 0; i < 32; i++) {
      const t = (this.clock * (0.043 + 0.013 * (i % 4)) + 0.37 * i) % 1;
      const x = Math.round(
        (porch ? 540 : 0) + ((i * 311) % (porch ? 680 : 363)) + 35 * Math.sin(10 * t + i) - 49 * t,
      );
      const y = Math.round((porch ? 120 : 24) + t * (porch ? 454 : 339));
      const alpha = Math.sin(t * Math.PI);
      if (i % 4 === 0) {
        const w = Math.round(2 + 4 * Math.abs(Math.sin(t * 21)));
        g.fillStyle(i % 8 === 0 ? 0xc13619 : 0xfc952b, alpha)
          .fillRect(x - w, y, w * 2, 3)
          .fillRect(x - 2, y - 2, 4, 8);
      } else {
        g.fillStyle(0xffedb5, alpha * 0.85).fillRect(x, y, 3, 3);
      }
    }
  }
}

export function start(stage: Stage) {
  new Phaser.Game({
    type: Phaser.CANVAS,
    width: 1280,
    height: 720,
    parent: "game",
    scene: stage,
    audio: { noAudio: true },
    input: false,
    banner: false,
    backgroundColor: "#100f14",
    render: { roundPixels: true },
    fps: { target: 60, limit: 60 },
  });
}
