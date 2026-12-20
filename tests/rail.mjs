import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
});
const p = await browser.newPage({ viewport: { width: 910, height: 588 } });
p.setDefaultTimeout(65000);
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
p.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text().slice(0, 240));
});
const shot = (name) =>
  p.screenshot({ path: "qa/" + name + ".jpg", quality: 91 });
const press = (label) =>
  p.locator("#tour").getByText(label, { exact: true }).click();
try {
  await p.goto(process.env.PORTFOLIO_URL || "http://localhost:5183", {
    waitUntil: "networkidle",
  });
  await p.click("#explore");
  await p.waitForSelector("body[data-mode=play]");
  await p.keyboard.press("m");
  await p.locator("#nearby select").selectOption({ label: "Board · Museum" });
  await p.click("#nearby button");
  await p.getByText("Take City Tour", { exact: true }).click();
  await p.waitForSelector("#tour");
  await shot("railBoard");
  await press("Camera");
  await press("Destination");
  await p.keyboard.press("Escape");
  await p.getByText("Next stop", { exact: true }).waitFor();
  await p.evaluate(() => {
    window.captions = new Set();
    const bar = document.getElementById("tour");
    new MutationObserver(() => {
      if (bar.querySelector("b"))
        window.captions.add(bar.querySelector("b").textContent);
    }).observe(bar, { childList: true, subtree: true });
  });
  await press("Narration off");
  await p.waitForTimeout(2110);
  await shot("railRide");
  await press("Narration on");
  await p.waitForSelector("body[data-mode=play]", { timeout: 165000 });
  await shot("railEnd");
  const save = await p.evaluate(() =>
    JSON.parse(localStorage.getItem("amanverse.explorer.v1")),
  );
  const captions = await p.evaluate(() => Array.from(window.captions));
  console.log(captions);
  assert.ok(save.achievements.rail);
  assert.ok(captions.length >= 12);
  assert.deepEqual(errors, []);
  console.log(
    "PASS · complete city loop, window view, narration toggle, destination cancel and The Wanderer",
  );
} catch (e) {
  await shot("railFail");
  console.log(errors);
  throw e;
} finally {
  await browser.close();
}
