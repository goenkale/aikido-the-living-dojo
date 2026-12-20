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
  private cloth?: Phaser.GameObjects.Image;
  private clothTexture?: Phaser.Textures.CanvasTexture;
  private breezeAt = 18;
  private clothFrame = -1;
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
    this.clothTexture = this.textures.createCanvas("dojo-cloth", 160, 180)!;
    this.clothTexture.setFilter(Phaser.Textures.FilterMode.NEAREST);
    this.cloth = this.add.image(0, 0, "dojo-cloth").setOrigin(0).setDepth(3).setVisible(false);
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
    this.cloth?.setVisible(false);
    this.clothFrame = -1;
    this.breezeAt = this.clock + 15 + Math.random() * 15;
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

  // Animate only the inner folds of the original hakama, without replacing the art.
  private animateCloth() {
    const cloth = this.cloth;
    const texture = this.clothTexture;
    if (!cloth || !texture) return;
    const elapsed = this.clock - this.breezeAt;
    if (reduced.matches || this.location !== "dojo" || document.hidden ||
        document.getElementById("frame")?.dataset.screen !== "home" || elapsed < 0 || elapsed >= 2.8) {
      cloth.setVisible(false);
      this.clothFrame = -1;
      if (elapsed >= 2.8) this.breezeAt = this.clock + 15 + Math.random() * 15;
      return;
    }
    const frame = Math.floor(elapsed * 12);
    if (frame === this.clothFrame) return;
    this.clothFrame = frame;
    const source = this.textures.get("dojo").getSourceImage() as HTMLImageElement;
    const ctx = texture.getContext();
    const sx = source.width / 1648;
    const sy = source.height / 928;
    // Coordinates are normalized to the inspected original artwork.
    const left = 1132, top = 586;
    ctx.clearRect(0, 0, 160, 180);
    ctx.imageSmoothingEnabled = false;
    const t = frame / 12;
    const envelope = Math.sin(Math.PI * t / 2.8) ** 2;
    for (let y = 0; y < 176; y++) {
      const v = y / 176;
      // Keep the hands, hem, feet and outer silhouette untouched.
      const a = Math.ceil(37 - 29 * v);
      const b = Math.floor(128 + 22 * v);
      const shift = Math.round(3 * envelope * Math.sin(t * 4 - v * 5) * Math.sin(Math.PI * v));
      if (!shift) continue;
      const mid = Math.floor((a + b) / 2);
      ctx.drawImage(source, (left + a) * sx, (top + y) * sy,
        (mid - a) * sx, sy, a, y, mid - a + shift, 1);
      ctx.drawImage(source, (left + mid) * sx, (top + y) * sy,
        (b - mid) * sx, sy, mid + shift, y, b - mid - shift, 1);
    }
    texture.refresh();
    cloth.setPosition(left * 1280 / 1648, top * 720 / 928)
      .setDisplaySize(160 * 1280 / 1648, 180 * 720 / 928).setVisible(true);
  }

  update(_time: number, delta: number) {
    const dt = Math.min(delta / 1000, 0.08);
    this.onFrame(dt);
    this.clock += dt;
    this.animateCloth();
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
