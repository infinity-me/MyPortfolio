import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
});
const p = await browser.newPage({
  viewport: { width: 1040, height: 660 },
  permissions: ["clipboard-read", "clipboard-write"],
});
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
p.setDefaultTimeout(37000);
await p.addInitScript(() => {
  const events = (window.__THREE_DEVTOOLS__ = new EventTarget());
  events.addEventListener("observe", ({ detail }) => {
    if (!detail.isScene || window.game) return;
    window.game = detail;
    detail.onBeforeRender = (renderer, scene, camera) =>
      (window.camera = camera);
  });
});
const click = async (x, y, z) => {
  const [px, py] = await p.evaluate(
    (xyz) => {
      const v = window.camera.position
        .clone()
        .fromArray(xyz)
        .project(window.camera);
      return [((v.x + 1) * innerWidth) / 2, ((1 - v.y) * innerHeight) / 2];
    },
    [x, y, z],
  );
  console.log("Pick", [x, y, z], Math.round(px), Math.round(py));
  await p.mouse.click(px, py);
};
const spin = async (dx) => {
  await p.mouse.move(516, 318);
  await p.mouse.down();
  await p.mouse.move(516 + dx, 318, { steps: 8 });
  await p.mouse.up();
  await p.waitForTimeout(1450);
};
const shot = (name) =>
  p.screenshot({ path: "qa/" + name + ".jpg", quality: 91 });
try {
  await p.goto(process.env.PORTFOLIO_URL || "http://localhost:5183", {
    waitUntil: "networkidle",
  });

  p.on("pageerror", (e) => console.log(e.stack?.slice(0, 350)));
  const wait = (a) =>
    p.waitForSelector("body[data-action=" + a + "]", { timeout: 27000 });
  const reset = () => p.waitForSelector("[data-mode=studio]");
  await spin(301);
  await shot("shelves");
  await click(2.594, 1.393, -3.581);
  await wait("pick");
  await p.waitForTimeout(861);
  await shot("reach");
  await wait("read");
  await p.waitForTimeout(980);
  await shot("book");
  for (let i = 0; i < 8; i++) {
    await p.waitForTimeout(850);
    await p.locator("#bookmark select").selectOption("" + i);
  }
  await p.click("#bigText");
  await shot("large");
  await p.click("#putAway");
  await reset();
  console.log(
    "Read",
    await p.evaluate(
      () => JSON.parse(localStorage.getItem("amanverse.explorer.v1")).logs.book,
    ),
  );
  await p.waitForTimeout(850);
  await spin(301);
  await click(1.01, 0.955, -3.31);
  await wait("sleep");
  await p.waitForTimeout(1578);
  await shot("lie");
  await p.getByText("Wake him up").click();
  await reset();
  console.log("Awake");
  await p.waitForTimeout(950);
  await spin(301);
  await click(-1.01, 0.955, -3.31);
  await wait("sleep");
  await p.getByText("Enter his dream").click();
  await p.waitForTimeout(2070);
  await shot("dream");
  await p.waitForSelector("[data-mode=play]");
  console.log("Dream");
  assert.deepEqual(errors, []);
} catch (e) {
  await shot("roomDebug");
  console.log(await p.locator("body").getAttribute("data-action"));
  throw e;
} finally {
  await browser.close();
}
