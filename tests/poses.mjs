/** Hojas de revisión del dibujo y las transiciones, sin tocar las partidas. */
import { chromium } from "playwright";
import { createServer } from "vite";
import { mkdir, writeFile } from "node:fs/promises";
const output = process.env.DOJO_SCREENSHOTS || "/tmp/dojo-qa";
await mkdir(output, { recursive: true });
const server = await createServer({ server: { host: "127.0.0.1", port: 0, open: false } });
await server.listen();
const browser = await chromium.launch();
const page = await browser.newPage();
try {
  await page.route("**/review.html", (route) =>
    route.fulfill({ contentType: "text/html", body: "<body></body>" }),
  );
  await page.goto(server.resolvedUrls.local[0] + "review.html");
  await page.evaluate(async () => {
    const { Paint } = await import("./src/training/paint.ts");
    const { poseAt, cameraFor } = await import("./src/training/poses.ts");
    const { paintTraining } = await import("./src/training/body.ts");
    const { attacks, drills, Exercise } = await import("./src/curriculum.ts");
    const { Routine } = await import("./src/training/routine.ts");
    const image = async (name) => {
      const img = new Image();
      img.src = "./src/art/" + name + ".png";
      await img.decode();
      return img;
    };
    const [uke, tatami] = await Promise.all([image("uke"), image("tatami")]);
    const actors = document.createElement("canvas");
    actors.width = 640;
    actors.height = 360;
    const g = actors.getContext("2d");
    g.scale(0.5, 0.5);
    g.imageSmoothingEnabled = false;
    const paint = new Paint(g);
    window.review = (id, beat, frames, phase) => {
      const ex = new Exercise(drills[id]);
      const routine = new Routine(ex);
      routine.beat = beat;
      if (beat === "release") {
        ex.scores = new Array(phase + 1).fill(100);
        ex.failure = "timing";
      }
      const cols = frames.length === 1 ? 1 : 3;
      const w = cols === 1 ? 1280 : 290;
      const h = cols === 1 ? 720 : 225;
      const canvas = document.createElement("canvas");
      canvas.width = w * cols;
      canvas.height = Math.ceil(frames.length / cols) * h;
      const ctx = canvas.getContext("2d");
      for (const [i, t] of frames.entries()) {
        Object.defineProperty(routine, "progress", {
          get() {
            return t;
          },
          configurable: true,
        });
        const pose = poseAt(routine);
        paintTraining(paint, uke, pose, attacks[ex.drill.attack].toriWrist);
        const { x, y, scale } = cameraFor(pose);
        ctx.save();
        ctx.translate((i % cols) * w, Math.floor(i / cols) * h);
        ctx.beginPath();
        ctx.rect(0, 0, w, h);
        ctx.clip();
        ctx.scale(h / 720, h / 720);
        if (cols !== 1) ctx.translate(-352, 0);
        ctx.drawImage(tatami, x - 640 * scale, y - 360 * scale, 1280 * scale, 720 * scale);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(actors, 0, 0, 1280, 720);
        ctx.restore();
      }
      return canvas.toDataURL();
    };
  });
  const targets = process.argv.slice(2);
  if (!targets.length) {
    targets.push("0-bow", "0-attack", "2-attack");
    for (let i = 0; i < 5; i++)
      targets.push(i + "-entry", i + "-balance", i + "-finish", i + "-release-2");
  }
  for (const name of targets) {
    const [id, beat, phase, time] = name.split("-");
    const frames = time === undefined ? Array.from({ length: 9 }, (_, i) => i / 8) : [Number(time)];
    const data = await page.evaluate(
      (args) => window.review(...args),
      [Number(id), beat, frames, Number(phase) || 0],
    );
    await writeFile(output + "/" + name + ".png", Buffer.from(data.split(",")[1], "base64"));
  }
} finally {
  await browser.close();
  await server.close();
}
