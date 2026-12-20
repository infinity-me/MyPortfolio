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

  await click(3.617, 0.485, -2.63);
  await p.waitForSelector("#projectJump", { timeout: 6400 });
  await shot("safarnama");
  assert.match(await p.textContent("#sheetTitle"), /Safarnama/);
  await p.click("#projectJump");
  await p.waitForSelector("[data-mode=play]");
  assert.match(await p.textContent("#location"), /Safarnama/);
  await p.click("#home");
  await p.click("#quick");
  await p.click("[data-room=gallery]");
  await wait("handle");
  await p.waitForTimeout(1780);
  await shot("hinge");
  await wait("cross");
  await p.waitForTimeout(1920);
  await shot("threshold");
  await p.waitForSelector("[data-mode=play]");
  const key = (k) => p.keyboard.press(k);
  await key("m");
  await p.getByText("Return to studio →").click();
  await p.waitForFunction(() =>
    document.querySelector("#action").textContent.includes("Return to studio"),
  );
  await key("e");
  await reset();
  await p.click("#quick");
  await p.click("[data-room=book]");
  await wait("out");
  await key("Escape");
  await reset();
  console.log("Room restored");
  await p.click("#explore");
  await p.waitForSelector("[data-mode=play]");
  await key("r");
  await p.fill("#askLocal input", "take me to Dera");
  await p.click("#askLocal button");
  await p.waitForSelector("#guideBar");
  await shot("guide");
  await p.keyboard.down("a");
  await p.keyboard.down("ArrowLeft");
  await p.waitForTimeout(1080);
  await p.keyboard.up("ArrowLeft");
  await p.keyboard.up("a");
  await p.waitForSelector("#guideBar", { state: "hidden" });
  await key("r");
  await p.fill("#askLocal input", "take me to Dera");
  await p.click("#askLocal button");
  await p.waitForFunction(() =>
    document.querySelector("#action").textContent.includes("Dera"),
  );
  console.log("Guided route and cancellation passed");
  assert.deepEqual(errors, []);
} catch (e) {
  await shot("objectError");
  console.log(await p.textContent("#action"));
  throw e;
} finally {
  await browser.close();
}
