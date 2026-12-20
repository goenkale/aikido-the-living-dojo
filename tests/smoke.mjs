/** Prueba de la compilación real, sin inyectar perfiles ni llamar a la lógica del juego. */
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { preview } from "vite";
import { center } from "./gauge.mjs";

const server = await preview({ preview: { host: "127.0.0.1", port: 0, open: false } });
const browser = await chromium.launch();
const url = "http://127.0.0.1:" + server.httpServer.address().port + "/aikido-the-living-dojo/";
const errors = [];
const screenshots = process.env.DOJO_SCREENSHOTS;
const saved = (page) => page.evaluate(() => JSON.parse(localStorage.getItem("aikido-dojo-v2")));
const screen = (page) => page.locator("#frame").getAttribute("data-screen");
const control = (page, action) => page.locator('[data-action="' + action + '"]').first();
const key = ({ keyboard }, value) => keyboard.press(value);
async function shot(page, name) {
  if (!screenshots) return;
  await page.waitForTimeout(300);
  await page.screenshot({ path: screenshots + "/" + name + ".png" });
}
async function inspectLayout(page) {
  const outside = await page.evaluate(() => {
    const box = document.querySelector("#frame").getBoundingClientRect();
    return [...document.querySelectorAll("button,.panel>*,.exercise>*,.gauge")]
      .filter((el) => {
        const b = el.getBoundingClientRect();
        return (
          b.left < box.left - 1 ||
          b.right > box.right + 1 ||
          b.top < box.top - 1 ||
          b.bottom > box.bottom + 1
        );
      })
      .map((el) => el.outerHTML.slice(0, 120));
  });
  assert.deepEqual(outside, [], "Elementos fuera del marco en " + (await screen(page)));
}
async function ready(page) {
  await page.waitForSelector('[data-screen="home"]');
  await page.evaluate(() => document.fonts.ready);
  await inspectLayout(page);
}
async function open(touch) {
  const page = await browser.newPage({
    viewport: touch ? { width: 844, height: 390 } : { width: 1280, height: 720 },
    hasTouch: touch,
    isMobile: touch,
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(7500);
  await page.addInitScript(() => {
    // Observar la salida de Web Audio. No se suplantan el búfer ni el reloj.
    window.spoken = [];
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args) {
      if (this.buffer?.duration > 1) {
        window.voiceContext = this.context;
        window.spoken.push({
          beat: document.querySelector("#frame").dataset.beat,
          state: this.context.state,
          sound: this.buffer.getChannelData(0).some((sample) => Math.abs(sample) > 0.2),
        });
      }
      return start.apply(this, args);
    };
  });
  page.on("pageerror", (err) => {
    errors.push(err.message);
    console.error(err);
  });
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  page.on("response", (response) => {
    if (!response.ok() && response.status() !== 304)
      errors.push(response.status() + ": " + response.url());
  });
  await page.goto(url);
  await ready(page);
  return page;
}
async function hit(page, touch) {
  await center(page);
  if (touch) await control(page, "confirm").tap();
  else await key(page, "Space");
}
async function exercise(page, touch = false) {
  assert.equal(await screen(page), "practice");
  await inspectLayout(page);
  const title = await page.locator("#ui h2").innerText();
  await page.locator(".gauge").waitFor({ timeout: 15000 });
  await inspectLayout(page);
  if (touch && title === "Shihonage · Omote") await shot(page, "mobile-grip");
  await hit(page, touch);
  await page.locator(".vertical").waitFor();
  await inspectLayout(page);
  if (!touch && title === "Ikkyo · Omote") await shot(page, "ikkyo-entry");
  await hit(page, touch);
  await page.locator(".timing").waitFor();
  if (!touch && title === "Ikkyo · Omote") await shot(page, "ikkyo-balance");
  assert.ok(await control(page, "confirm").isDisabled());
  const arrows = await page.locator("#sequence span").allTextContents();
  if (title === "Shihonage · Omote") assert.deepEqual(arrows, ["↑", "↓", "↓", "↑"]);
  await inspectLayout(page);
  for (const arrow of arrows) {
    const dir = { "↑": "Up", "↓": "Down", "←": "Left", "→": "Right" }[arrow];
    if (touch) await control(page, "dir-" + dir.toLowerCase()).tap();
    else await key(page, "Arrow" + dir);
  }
  assert.ok(await control(page, "confirm").isEnabled());
  await hit(page, touch);
  await page.locator('[data-beat="finish"]').waitFor();
  await page.locator('[data-screen="report"]').waitFor();
  assert.equal(await screen(page), "report");
  await inspectLayout(page);
  const result = parseInt(await page.locator(".score").innerText());
  assert.ok(result >= 70, "Puntuación " + result + " en " + title);
  console.log(title, result, await page.locator("#ui h2").innerText());
}

async function desktop() {
  const page = await open(false);
  const click = async (id) => {
    await control(page, id).click();
    await page.locator("#loading").waitFor({ state: "detached" });
  };
  await shot(page, "home");
  await click("village");
  assert.equal(await control(page, "depart").count(), 0);
  await click("home");
  await click("seminar");
  assert.equal(await control(page, "course").count(), 0);
  await click("home");
  await click("grade");
  assert.equal(await control(page, "exam").count(), 0);
  await click("train");
  await click("difficulty");
  assert.equal((await saved(page)).difficulty, "hard");
  await click("difficulty");
  assert.equal((await saved(page)).difficulty, "easy");
  await page.reload();
  await ready(page);
  await click("train");
  assert.match(await control(page, "difficulty").innerText(), /Suave/);
  await click("drill-1");
  await page.locator(".gauge").waitFor({ timeout: 15000 });
  assert.ok(
    parseFloat(await page.locator(".track").evaluate((e) => e.style.getPropertyValue("--margin"))) >
      16,
  );
  await key(page, "Space");
  await page.locator('[data-beat="release"]').waitFor();
  await page.locator(".score").waitFor();
  assert.equal(parseInt(await page.locator(".score").innerText()), 0);
  await click("train");
  await click("difficulty");
  await click("drill-3");
  assert.match(await page.locator(".motion").innerText(), /Onegai shimasu/);
  await key(page, "Space");
  assert.equal(await page.locator(".gauge").count(), 0);
  await page.locator('[data-beat="attack"]').waitFor();
  assert.equal(await page.locator(".gauge").count(), 0);
  assert.deepEqual(
    await page.evaluate(() => window.spoken),
    Array(2).fill({ beat: "bow", state: "running", sound: true }),
  );
  await center(page);
  await page.keyboard.down("Space");
  await page.keyboard.down("Space");
  await page.locator('[data-beat="entry"]').waitFor();
  await page.locator(".vertical").waitFor();
  await page.keyboard.down("Space");
  await page.keyboard.up("Space");
  assert.equal(await page.locator(".vertical").count(), 1);
  await hit(page, false);
  await key(page, "Space");
  await page.locator(".timing").waitFor();
  await key(page, "Space");
  assert.match(await page.locator("#command-info").innerText(), /Primero/);
  assert.equal(await screen(page), "practice");
  await key(page, "ArrowLeft");
  await page.locator('[data-beat="release"]').waitFor();
  assert.match(await page.locator(".motion").innerText(), /incorrecta/);
  await page.locator(".score").waitFor();
  assert.ok((await saved(page)).best["shihonage-omote"] < 70);
  console.log(
    "Saludo, voz, dificultad, fallo de velocidad, Espacio mantenido y comando erróneo comprobados",
  );
  await click("retry");
  await exercise(page);
  await click("train");
  await key(page, "Enter");
  await exercise(page);
  await click("home");
  await click("grade");
  assert.equal(await control(page, "exam").count(), 0);
  await click("village");
  await inspectLayout(page);
  await click("depart");
  await key(page, "f");
  assert.match(await control(page, "formation").textContent(), /Rombo/);
  await key(page, "f");
  await key(page, "Escape");
  assert.equal(await screen(page), "pause");
  await click("resume");
  const cycle = ["d", "ds", "s", "sa", "a", "aw", "w", "wd"];
  for (let i = 0; i < 200 && (await screen(page)) === "battle"; i++) {
    const keys = cycle[i % cycle.length];
    for (const k of keys) await page.keyboard.down(k);
    if (
      await control(page, "turn")
        .isEnabled({ timeout: 500 })
        .catch(() => false)
    )
      await key(page, "Space");
    await page.waitForTimeout(510);
    for (const k of keys) await page.keyboard.up(k);
    if (i === 18 || i === 60) await shot(page, "battle-" + i);
  }
  assert.equal(await screen(page), "outcome");
  assert.equal(await page.locator("#ui h2").innerText(), "Victoria");
  await shot(page, "win");
  const win = await saved(page);
  assert.equal(win.merit, 10);
  assert.equal(win.victories, 1);
  assert.equal(win.expeditions, 1);
  assert.equal(win.controls, 22);
  assert.ok(win.xp.every((n) => n > 1));
  console.log("Victoria, 22 controles, mérito y XP", win.merit, win.xp);
  await click("home");
  await page.reload();
  await ready(page);
  assert.deepEqual(await saved(page), win);
  await click("grade");
  await click("exam");
  await exercise(page);
  await click("next");
  await exercise(page);
  assert.equal((await saved(page)).grade, 5);
  await click("home");
  await click("seminar");
  await click("course");
  await exercise(page);
  assert.ok((await saved(page)).seminar);
  await click("home");
  await click("sound");
  await page.reload();
  await ready(page);
  assert.equal((await saved(page)).sound, false);
  await click("train");
  await click("drill-0");
  await page.locator('[data-beat="attack"]').waitFor();
  assert.deepEqual(await page.evaluate(() => window.spoken), []);
  await key(page, "Escape");
  await click("home");
  await click("seminar");
  assert.equal(await control(page, "course").count(), 0);
  await click("profile");
  await inspectLayout(page);
  assert.match(await page.locator(".attributes").innerText(), /Kokyu\s*2/);
  await shot(page, "profile");
  await click("home");
  await click("village");
  await click("depart");
  assert.equal(await page.locator("#pips i").count(), 6);
  await click("pause");
  await click("home");
  assert.equal((await saved(page)).expeditions, 1);
  console.log("Recarga, ascenso, seminario único, energía y retirada comprobados");
  await page.close();
}

async function mobile() {
  const page = await open(true);
  const tap = async (id) => {
    await control(page, id).tap();
    await page.locator("#loading").waitFor({ state: "detached" });
  };
  await shot(page, "mobile-home");
  await tap("train");
  await shot(page, "mobile-train");
  await inspectLayout(page);
  await tap("drill-3");
  await shot(page, "mobile-bow");
  await page.waitForFunction(() => window.spoken.length === 1);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator("#rotate").waitFor({ state: "visible" });
  await page.waitForFunction(() => window.voiceContext.state === "suspended");
  const count = await page.locator("#countdown").textContent();
  await page.waitForTimeout(1100);
  assert.equal(await page.locator("#countdown").textContent(), count);
  await page.setViewportSize({ width: 844, height: 390 });
  await page.waitForFunction(() => window.voiceContext.state === "running");
  await exercise(page, true);
  assert.deepEqual(await page.evaluate(() => window.spoken), [
    { beat: "bow", state: "running", sound: true },
  ]);
  await tap("village");
  await inspectLayout(page);
  await shot(page, "mobile-intro");
  await tap("depart");
  await inspectLayout(page);
  await tap("formation");
  assert.equal(await control(page, "formation").innerText(), "Rombo");
  await tap("turn");
  assert.ok(await control(page, "turn").isDisabled());
  const cdp = await page.context().newCDPSession(page);
  const drag = (type, touchPoints) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints });
  await drag("touchStart", [{ x: 210, y: 280 }]);
  await drag("touchMove", [{ x: 278, y: 280 }]);
  assert.match(await page.locator("#pad").getAttribute("style"), /--x: [1-9]/);
  await shot(page, "mobile-battle");
  await drag("touchEnd", []);
  assert.equal(await page.locator("#pad").getAttribute("style"), null);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator("#rotate").waitFor({ state: "visible" });
  await shot(page, "rotate");
  await page.setViewportSize({ width: 640, height: 360 });
  await page.waitForSelector('[data-screen="pause"]');
  await inspectLayout(page);
  await tap("resume");
  console.log("Tacto, arrastre, giro, formación y rotación con pausa comprobados");
  await page.waitForSelector('[data-screen="outcome"]', { timeout: 90000 });
  assert.equal(await page.locator("#ui h2").innerText(), "Derrota");
  await inspectLayout(page);
  await shot(page, "mobile-defeat");
  await tap("home");
  const state = await saved(page);
  assert.equal(state.expeditions, 1);
  assert.equal(state.victories, 0);
  assert.ok(state.merit < 10);
  await page.reload();
  await ready(page);
  assert.deepEqual(await saved(page), state);
  console.log("Derrota, retorno y guardado táctil comprobados");
  await tap("train");
  await tap("drill-0");
  await exercise(page, true);
  await tap("village");
  await tap("depart");

  // Segundo intento en 640 × 360. Mover el mando con un dedo y girar con el otro.
  const center = { id: 1, x: 78, y: 288 };
  const turn = await control(page, "turn").boundingBox();
  const rightThumb = { id: 2, x: turn.x + turn.width / 2, y: turn.y + turn.height / 2 };
  for (let i = 0; i < 220 && (await screen(page)) === "battle"; i++) {
    const angle = (i * Math.PI) / 4;
    const stick = { id: 1, x: center.x + 30 * Math.cos(angle), y: center.y + 30 * Math.sin(angle) };
    await drag("touchStart", [center]);
    await drag("touchMove", [stick]);
    if (await page.locator(".turn:enabled").count()) {
      await drag("touchStart", [stick, rightThumb]);
      if (!i) assert.ok(await control(page, "turn").isDisabled());
    }
    await page.waitForTimeout(475);
    await drag("touchEnd", []);
  }
  assert.equal(await page.locator("#ui h2").innerText(), "Victoria");
  assert.equal((await saved(page)).merit, state.merit + 10);
  await tap("home");
  await tap("grade");
  await tap("exam");
  await exercise(page, true);
  await tap("next");
  await exercise(page, true);
  await tap("home");
  await tap("seminar");
  await tap("course");
  await exercise(page, true);
  await tap("home");
  await page.reload();
  await ready(page);
  assert.ok((await saved(page)).seminar);
  assert.equal((await saved(page)).grade, 5);
  console.log("Victoria multitáctil, examen y seminario comprobados");
  await page.close();
}

try {
  if (process.argv[2] !== "mobile") await desktop();
  if (process.argv[2] !== "desktop") await mobile();
  assert.deepEqual(errors, []);
  console.log("Pruebas de navegador correctas en", url);
} finally {
  await browser.close();
  await server.close();
}
