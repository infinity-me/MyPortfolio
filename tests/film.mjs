import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "chrome",
  headless: true,
  args: ["--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
});
const page = await browser.newPage({ viewport: { width: 1120, height: 700 } });
const errors = [];
page.on("pageerror", (e) => {
  console.error(e);
  errors.push(e.message);
});
await page.clock.install({ time: new Date("2026-01-01T00:00:00Z") });
await page.goto(process.env.PORTFOLIO_URL || "http://localhost:5183", {
  waitUntil: "networkidle",
});
try {
  await page.clock.pauseAt(new Date("2026-01-01T00:01:00Z"));
  // Stop just past the button edge. A missed contact would leave the story paused here.
  await page.mouse.move(630, 362);
  await page.mouse.wheel(0, 488);
  let contact = false,
    energy = false;
  for (let frame = 0; frame < 170; frame++) {
    await page.clock.fastForward(75);
    if ((await page.getAttribute("body", "data-mode")) === "film") break;
    const progress = await page.evaluate(() =>
      Number(document.body.style.getPropertyValue("--story")),
    );
    if (progress >= 0.852 && !contact) {
      contact = true;
      await page.screenshot({ path: "qa/contactFrame.jpg", quality: 92 });
    }
    if (progress >= 0.914 && !energy) {
      energy = true;
      await page.screenshot({ path: "qa/energy.jpg", quality: 92 });
    }
  }
  assert.ok(contact && energy);
  assert.equal(await page.getAttribute("body", "data-mode"), "film");
  let elapsed = 0;
  for (const [stamp, frame] of [
    [2280, "search"],
    [3510, "press"],
    [5250, "unfold"],
    [6800, "reveal"],
    [8300, "arrival"],
  ]) {
    await page.clock.fastForward(stamp - elapsed);
    elapsed = stamp;
    await page.screenshot({ path: "qa/" + frame + ".jpg", quality: 90 });
    console.log(frame);
  }
  assert.equal(await page.getAttribute("body", "data-mode"), "play");
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
