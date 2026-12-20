import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
});
const p = await b.newPage({
  viewport: { width: 1040, height: 660 },
  permissions: ["clipboard-read", "clipboard-write"],
});
const errors = [];
p.on("pageerror", (e) => {
  console.log(e.message);
  errors.push(e.message);
});
p.on("console", (m) => {
  if (m.type() === "error") console.log(m.text().slice(-400));
});
p.setDefaultTimeout(75000);
const snap = async (n) => {
  await p.screenshot({ path: "qa/" + n + ".jpg", quality: 90 });
  console.log(
    n,
    await p.evaluate(() => [
      document.body.dataset.mode,
      document.body.style.getPropertyValue("--story"),
    ]),
  );
};
const wait = async (n) =>
  p.waitForFunction(
    (x) => parseFloat(document.body.style.getPropertyValue("--story")) >= x,
    n,
  );
try {
  await p.goto(process.env.PORTFOLIO_URL || "http://localhost:5183", {
    waitUntil: "networkidle",
  });
  await snap("opening");
  await p.click("#contact");
  await snap("talk");
  await p.click('[aria-label="Copy email"]');
  assert.equal(
    await p.evaluate(() => navigator.clipboard.readText()),
    "mauryaman2005@gmail.com",
  );
  await p.keyboard.press("Escape");
  await p.mouse.move(166, 323);
  await p.mouse.down();
  await p.mouse.move(472, 342, { steps: 7 });
  await p.mouse.up();
  await p.waitForTimeout(1190);
  await snap("room360");
  await p.click("#resetView");
  await p.waitForTimeout(1100);
  await p.mouse.wheel(0, 265);
  await wait(0.43);
  await snap("rise");
  await p.mouse.wheel(0, -440);
  await p.waitForFunction(() => !document.body.classList.contains("telling"));
  await p.click("#enter");
  await wait(0.712);
  await snap("stroll");
  await wait(0.832);
  await snap("flick");
  await wait(0.94);
  await snap("backChair");
  await p.waitForSelector('body[data-mode="film"]');
  await snap("search2");
  await p.waitForSelector('body[data-mode="play"]');
  await snap("world2");
  await p.keyboard.press("m");
  await p.click("#hall");
  await snap("gallery");
  await p.keyboard.press("m");
  await p.locator("#local button").first().click();
  await p.waitForFunction(() =>
    document.getElementById("action").textContent.includes("Inspect"),
  );
  await p.waitForTimeout(1700);
  await snap("museum");
  await p.keyboard.press("e");
  await snap("inspect");
  await p.click('#sheet [aria-label="Zoom in"]');
  await p.keyboard.press("Escape");
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
