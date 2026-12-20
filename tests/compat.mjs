/** Pruebas cortas en motores adicionales. Ejecutar después de instalar los navegadores. */
import assert from "node:assert/strict";
import { preview } from "vite";
import { chromium, firefox, webkit } from "playwright";
import { center } from "./gauge.mjs";

const server = await preview({ preview: { host: "127.0.0.1", port: 0, open: false } });
const url = "http://127.0.0.1:" + server.httpServer.address().port + "/aikido-the-living-dojo/";
const capture = process.env.DOJO_SCREENSHOTS;
async function check(engine, mobile) {
  const name = engine.name();
  const browser = await engine.launch();
  const errors = [];
  const files = [];
  const page = await browser.newPage({
    viewport: mobile ? { width: 568, height: 320 } : { width: 1366, height: 768 },
    hasTouch: mobile,
    isMobile: mobile,
  });
  const click = (id) =>
    page
      .locator('[data-action="' + id + '"]')
      .first()
      [mobile ? "tap" : "click"]();
  const wait = (id) => page.locator('[data-screen="' + id + '"]').waitFor({ state: "visible" });
  const shot = async (label) => {
    if (!capture) return;
    await page.evaluate(() => Promise.all(document.getAnimations().map((anim) => anim.finished)));
    await page.screenshot({ path: capture + "/" + name + "-" + label + ".png" });
  };
  page.setDefaultTimeout(7500);
  page.on("pageerror", (error) => {
    console.error(error);
    errors.push(error.message);
  });
  page.on("response", (response) => {
    if (response.url().endsWith(".png")) files.push(response.url());
  });
  try {
    await page.goto(url);
    await wait("home");
    const sun = await page.evaluate(() =>
      Array.from(
        document.querySelector("#game canvas").getContext("2d").getImageData(875, 201, 1, 1).data,
      ),
    );
    assert.ok(sun[0] > 175 && sun[1] > 120, "El menú debe aparecer con el fondo del dojo dibujado");
    assert.equal(files.length, 1, "El dojo debe arrancar con un solo fondo");
    await shot("home");
    if (name === "chromium" && (await page.locator('[data-action="full"]').count())) {
      await click("full");
      await page.waitForFunction(() => !!document.fullscreenElement);
      await click("full");
      await page.waitForFunction(() => !document.fullscreenElement);
      console.log("Pantalla completa comprobada");
    }
    await page.evaluate(() =>
      localStorage.setItem("aikido-training-v1", JSON.stringify({ Ikkyo: 89, Kotegaeshi: 74 })),
    );
    await page.reload();
    await wait("home");
    await click("village");
    await wait("village");
    await shot("intro");
    await click("depart");
    await wait("battle");
    await shot("battle");
    await click("pause");
    await click("home");
    await click("train");
    await wait("train");
    await shot("train");
    assert.equal(await page.locator(".drill .success").count(), 2);
    const guard = () => page.locator("#frame").getAttribute("data-guard");
    const description = () => page.locator("#grip-description").textContent();
    assert.equal(await guard(), "aiHanmi");
    assert.match(await description(), /muñeca derecha/);
    if (!mobile) {
      await page.keyboard.press("ArrowDown");
      await page.keyboard.press("ArrowDown");
      assert.equal(await guard(), "gyakuHanmi");
      assert.match(await description(), /muñeca izquierda/);
      await shot("train-gyaku");
      await page.locator('[data-action="drill-0"]').hover();
      await page.locator('[data-guard="aiHanmi"]').waitFor();
      assert.equal(await page.locator(".drill:focus").getAttribute("data-action"), "drill-0");
    }
    await click("drill-3");
    await wait("practice");
    assert.match(await page.locator(".motion").innerText(), /Onegai shimasu/);
    await shot("bow");
    assert.equal(await guard(), "gyakuHanmi");
    await page.locator('[data-beat="attack"]').waitFor();
    assert.match(await page.locator(".motion").innerText(), /muñeca izquierda/);
    const confirm = async () => {
      await center(page);
      if (mobile) await click("confirm");
      else await page.keyboard.press("Space");
    };
    await page.locator(".gauge").waitFor({ timeout: 15000 });
    await shot("grip");
    await confirm();
    await page.locator(".vertical").waitFor();
    await shot("entry");
    await confirm();
    await page.locator(".timing").waitFor();
    await shot("commands");
    for (const dir of ["Up", "Down", "Down", "Up"]) {
      if (mobile) await click("dir-" + dir.toLowerCase());
      else await page.keyboard.press("Arrow" + dir);
    }
    await confirm();
    await wait("report");
    await shot("report");
    const migrated = await page.evaluate(() => JSON.parse(localStorage.getItem("aikido-dojo-v2")));
    assert.equal(migrated.best["ikkyo-omote"], 89);
    assert.equal(migrated.best.kotegaeshi, 74);
    assert.ok(migrated.best["shihonage-omote"] >= 70);
    if (process.argv.includes("--all")) {
      for (const [index, id] of [
        [0, "ikkyo-omote"],
        [1, "ikkyo-ura"],
        [2, "kotegaeshi"],
        [4, "shihonage-ura"],
      ]) {
        await click("train");
        await wait("train");
        await click("drill-" + index);
        await wait("practice");
        const crossed = index <= 1;
        assert.equal(await guard(), crossed ? "aiHanmi" : "gyakuHanmi");
        await page.locator('[data-beat="attack"]').waitFor();
        assert.match(
          await page.locator(".motion").textContent(),
          crossed ? /muñeca derecha/ : /muñeca izquierda/,
        );
        assert.equal(await page.locator(".gauge").count(), 0);
        await page.locator(".gauge").waitFor();
        await shot(id + "-grip");
        await confirm();
        await page.locator(".vertical").waitFor();
        await shot(id + "-entry");
        await confirm();
        await page.locator(".timing").waitFor();
        await shot(id + "-balance");
        const sequence = await page.locator("#sequence span").allTextContents();
        for (const arrow of sequence) {
          const dir = { "↑": "Up", "↓": "Down", "→": "Right", "←": "Left" }[arrow];
          if (mobile) await click("dir-" + dir.toLowerCase());
          else await page.keyboard.press("Arrow" + dir);
        }
        await confirm();
        await page.locator('[data-beat="finish"]').waitFor();
        await wait("report");
        assert.ok(parseInt(await page.locator(".score").innerText()) >= 70, id);
        await shot(id + "-report");
      }
      const profile = await page.evaluate(() => JSON.parse(localStorage.getItem("aikido-dojo-v2")));
      assert.equal(Object.values(profile.best).filter((score) => score >= 70).length, 5);
      console.log("Las cinco variantes aprobadas y guardadas en " + name);
    }
    assert.deepEqual(errors, []);
    console.log(name, mobile ? "táctil" : "teclado", "OK");
  } catch (error) {
    console.error(name, await page.locator("body").innerText());
    throw error;
  } finally {
    await browser.close();
  }
}
try {
  for (const engine of [chromium, firefox, webkit]) {
    if (!process.argv[2] || process.argv[2] === "--all" || process.argv[2] === engine.name())
      await check(engine, engine === webkit);
  }
} finally {
  await server.close();
}
