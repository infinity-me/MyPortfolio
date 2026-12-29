import { chromium } from "playwright-core";
import { openStudio } from "./support/visit.mjs";
import assert from "node:assert/strict";
const b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
});
const p = await b.newPage({ viewport: { width: 1060, height: 646 } });
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
p.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
try {
  await openStudio(p);
  await p.click("#explore");
  await p.waitForSelector("[data-mode=play]");
  await p.keyboard.down("w");
  await p.waitForFunction(() =>
    document.getElementById("action").textContent.includes("Aman"),
  );
  await p.keyboard.up("w");
  await p.keyboard.press("e");
  for (let i of [0, 1, 2, 3]) {
    await p.locator(".portraitTools button").nth(i).click();
    await p.waitForTimeout(i === 3 ? 2300 : 1460);
    await p.screenshot({ path: "qa/inspect" + i + ".jpg", quality: 88 });
    console.log(i);
  }
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
