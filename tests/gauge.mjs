/** Se lee la aguja que ve el jugador sin acceder al reloj interno. */
export async function center(page) {
  await page.locator(".gauge").waitFor({ timeout: 15000 });
  await page.waitForFunction(() => {
    const rect = (sel) => document.querySelector(sel).getBoundingClientRect();
    const a = rect(".needle"),
      b = rect(".zone");
    const axis = document.querySelector(".vertical") ? "y" : "x";
    const length = axis === "x" ? "width" : "height";
    return Math.abs(a[axis] + a[length] / 2 - b[axis] - b[length] / 2) < b[length] * 0.1;
  });
}
