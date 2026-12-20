import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
});
const p = await b.newPage({ viewport: { width: 980, height: 610 } });
const errors = [];
p.on("pageerror", (e) => {
  console.log(e.stack?.slice(0, 520));
  errors.push(e.message);
});
p.on("console", (m) => {
  if (m.type() === "error") {
    console.log(m.text().slice(-800));
    errors.push(m.text().slice(0, 100));
  }
});
p.setDefaultTimeout(60000);
const snap = async (n) => {
  await p.screenshot({ path: "qa/" + n + ".jpg", quality: 90 });
  console.log(n);
};
const level = async (i) => {
  await p
    .locator("#levels button")
    .nth(i - 1)
    .click();
  await p.waitForSelector('#atlas[data-level="' + i + '"]');
  await p.waitForTimeout(1180);
};
try {
  await p.goto(process.env.PORTFOLIO_URL || "http://localhost:5183", {
    waitUntil: "networkidle",
  });
  await p.click("#explore");
  await p.waitForSelector("body[data-mode=play]");
  await p.keyboard.press("v");
  await p.waitForSelector('#atlas[data-level="1"]');
  await p.waitForTimeout(1000);
  await snap("air");
  await level(2);
  await snap("full");
  await level(3);
  await snap("planet");
  await p.mouse.move(490, 301);
  await p.mouse.down();
  await p.mouse.move(693, 223, { steps: 7 });
  await p.mouse.up();
  await snap("turned");
  await level(4);
  await p.waitForTimeout(4200);
  await snap("space");
  await p.waitForTimeout(8700);
  await snap("verse");
  await p.click((await p.isVisible("#earth")) ? "#earth" : "#returnPlayer");
  await p.waitForSelector('body[data-mode="play"]');
  await snap("restored");
  await p.keyboard.press("m");
  await p.click("#hall");
  await p.waitForTimeout(780);
  await snap("foyer");
  await p.keyboard.press("m");
  await p.locator("#local button").first().click();
  await p.waitForFunction(() =>
    document.getElementById("action").textContent.includes("Inspect"),
  );
  await p.keyboard.press("e");
  await p.waitForFunction(
    () => document.querySelector(".viewport img")?.naturalWidth > 1200,
  );
  await snap("case");
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
