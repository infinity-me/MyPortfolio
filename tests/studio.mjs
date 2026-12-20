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
  await p.click("#contact");
  await p.click('[aria-label="Copy phone"]');
  assert.equal(
    await p.evaluate(() => navigator.clipboard.readText()),
    "+91 63927 08964",
  );
  await p.mouse.click(18, 15);
  await p.waitForSelector("#sheet:not([open])", { state: "attached" });
  await click(0.035, 1.161, 1.053);
  await p.waitForSelector("#sheet.quick[open]");
  await p.keyboard.press("Escape");
  await click(0.96, 1.345, 0.95);
  await p.waitForFunction(() =>
    window.game.children[0].children.some(
      (o) => o.isPointLight && o.intensity === 0,
    ),
  );
  await click(0.96, 1.345, 0.95);
  await spin(-331);
  await shot("wall");
  await click(4.077, 2.06, 0.612);
  await p.waitForFunction(() =>
    window.game.children[0].children.some(
      (o) => o.isHemisphereLight && o.intensity > 2,
    ),
  );
  await p.click("#resetView");
  await p.waitForSelector("body:not(.orbit)");
  await shot("morning");
  await spin(301);
  await click(0.08, 1.702, -3.943);
  await p.waitForSelector("#sheet.inspect[open]");
  await p.keyboard.press("Escape");
  await click(2.295, 1.416, -3.74);
  await p.waitForSelector("#sheet.skill[open]");
  await p.keyboard.press("Escape");
  await click(-3.395, 1.816, -3.91);
  await p.waitForSelector("[data-mode=play]");
  await p.keyboard.press("m");
  await p.click("#journal");
  assert.equal(await p.locator("#sheet details").count(), 7);
  assert.deepEqual(errors, []);
  console.log("Studio and journal passed");
} catch (e) {
  await shot("studioDebug");
  throw e;
} finally {
  await browser.close();
}
