import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const b = await chromium.launch({
  channel: "chrome",
  headless: true,
  args: ["--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
});
const page = await b.newPage({ viewport: { width: 1050, height: 650 } });
page.setDefaultTimeout(95000);
const errors = [];
page.on("pageerror", (e) => {
  errors.push(e.message);
  console.log("ERROR", e.stack?.slice(0, 450));
});
page.on("console", (m) => {
  if (m.type() === "error") console.log(m.text().slice(0, 500));
});
await page.goto(process.env.PORTFOLIO_URL || "http://localhost:5183", {
  waitUntil: "networkidle",
});
const snap = async (name) => {
  await page.screenshot({
    path: "qa/" + name + ".jpg",
    quality: 87,
    timeout: 30000,
  });
  console.log(
    name,
    await page.locator("body").getAttribute("data-mode"),
    await page.locator("#action").textContent(),
  );
};
try {
  await page.keyboard.press("Enter");
  await page.waitForSelector("body[data-mode=film]");
  await page.waitForTimeout(4950);
  await snap("transform");
  await page.waitForSelector("[data-mode=play]");
  await snap("plaza");
  await page.keyboard.down("Shift");
  await page.keyboard.down("w");
  await page.waitForTimeout(1700);
  await page.keyboard.up("w");
  await page.keyboard.up("Shift");
  await snap("walk");
  await page.keyboard.press("m");
  await page.locator("#routes button").nth(3).click();
  await snap("door");
  await page.keyboard.press("e");
  await page.waitForTimeout(1450);
  await snap("vortex");
  await page.waitForSelector("[data-mode=play]");
  await snap("ridge");
  await page.keyboard.press("e");
  await snap("info");
  await page.keyboard.press("Escape");
  await page.click("#back");
  await page.setViewportSize({ width: 840, height: 540 });
  await page.click("#mapButton");
  await page.click("#overview");
  await page.mouse.click(717, 304);
  await page.waitForFunction(() =>
    document.querySelector("#action").innerText.includes("Open SKP"),
  );
  await page.waitForTimeout(1350);
  await snap("guided");
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
