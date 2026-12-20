import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
});
const p = await b.newPage({ viewport: { width: 1040, height: 660 } });
const errors = [];
p.on("pageerror", (e) => {
  console.error(e);
  errors.push(e.message);
});
const shot = async (name) =>
  p.screenshot({ path: "qa/" + name + ".jpg", quality: 92 });
try {
  await p.goto(process.env.PORTFOLIO_URL || "http://localhost:5183", {
    waitUntil: "networkidle",
  });
  await p.mouse.click(804, 370);
  await p.waitForTimeout(200);
  assert.equal(await p.getAttribute("#sound", "aria-pressed"), "false");
  await p.mouse.move(804, 229);
  await p.mouse.down();
  await p.mouse.move(829, 222, { steps: 4 });
  await p.mouse.up();
  assert.equal(await p.getAttribute("#sound", "aria-pressed"), "false");
  await p.click("#resetView");
  await p.waitForTimeout(1560);
  await p.mouse.click(810, 232);
  await p.waitForTimeout(1190);
  await shot("reaction");
  assert.equal(await p.getAttribute("#sound", "aria-pressed"), "true");
  await p.waitForTimeout(2500);
  await p.mouse.click(540, 418);
  await p.waitForTimeout(1170);
  await shot("coffee");
  await p.waitForTimeout(2050);
  await p.click("#quick");
  const projects = p.locator("details");
  assert.equal(await projects.count(), 7);
  for (let i of [1, 3, 4, 5]) {
    const a = projects.nth(i);
    await a.locator("summary").click();
    assert.equal(await a.locator("a").first().getAttribute("target"), "_blank");
  }
  await shot("journal");
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
