import { chromium } from "playwright-core";
import { openStudio } from "./support/visit.mjs";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "chrome",
  headless: true,
  args: ["--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
});
const page = await browser.newPage({
  viewport: { width: 1220, height: 740 },
  hasTouch: true,
});
const errors = [];
await page.addInitScript(() => {
  const connect = AudioNode.prototype.connect;
  AudioNode.prototype.connect = function (dest, ...args) {
    if (dest instanceof AudioDestinationNode) {
      window.meter = dest.context.createAnalyser();
      connect.call(this, window.meter);
    }
    return connect.call(this, dest, ...args);
  };
});
page.on("pageerror", (e) => {
  console.error(e);
  errors.push(e.message);
});
await openStudio(page);
const snap = async (name) => {
  await page.screenshot({ path: "qa/" + name + ".jpg", quality: 91 });
  console.log(name);
};
try {
  await snap("title");
  await page.tap("#explore");
  await page.waitForSelector("body[data-mode=play]");
  await snap("hub");
  await page.waitForFunction(() => {
    const samples = new Float32Array(window.meter.fftSize);
    window.meter.getFloatTimeDomainData(samples);
    return samples.some((v) => Math.abs(v) > 0.001);
  });
  await page.tap("#sound");
  await page.waitForFunction(() => window.meter.context.state === "suspended");
  await page.tap("#sound");
  await page.waitForFunction(() => window.meter.context.state === "running");
  await page.keyboard.down("Shift");
  await page.keyboard.down("w");
  await page.waitForFunction(() =>
    document.querySelector("#action").innerText.includes("Meet"),
  );
  await page.keyboard.up("w");
  await page.keyboard.up("Shift");
  await page.tap("#action");
  await page.waitForTimeout(1180);
  await snap("profile");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(1250);
  await snap("phonePioneers");
  await page.getByRole("button", { name: "Lovelace" }).tap();
  await page.waitForTimeout(1200);
  assert.match(await page.innerText("#details h2"), /Ada Lovelace/);
  await snap("phoneLovelace");
  await page.tap("#panel button.close");
  await snap("phonePlaza");
  await page.tap("#mapButton");
  await page.locator("#routes button").nth(2).tap();
  await snap("phoneDoor");
  await page.tap("#action");
  await page.waitForSelector("body[data-mode=play]");
  await snap("phoneFlat");
  const touch = await page.context().newCDPSession(page);
  const box = await page.locator("#stick").boundingBox();
  const down = { x: box.x + box.width / 2, y: box.y + 4 };
  await touch.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [down],
  });
  await page.waitForFunction(() =>
    document.querySelector("#action").innerText.includes("Cash planner"),
  );
  await touch.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });
  await page.tap("#action");
  await page.tap(".demo button");
  await snap("phoneDemo");
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
