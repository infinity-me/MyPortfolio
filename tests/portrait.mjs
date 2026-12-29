import { chromium } from "playwright-core";
import { openStudio } from "./support/visit.mjs";
import assert from "node:assert/strict";
const b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
});
const p = await b.newPage({ viewport: { width: 1060, height: 646 } });
p.setDefaultTimeout(90000);
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
p.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
try {
  await openStudio(p);
  await p.click("#explore");
  await p.waitForSelector("[data-mode=play]");
  await p.waitForTimeout(1400);
  await p.screenshot({ path: "qa/newPlaza.jpg", quality: 94 });
  await p.keyboard.down("w");
  await p.waitForFunction(() =>
    document.getElementById("action").textContent.includes("pioneers"),
  );
  await p.keyboard.up("w");
  await p.keyboard.press("e");
  await p.waitForTimeout(1200);
  await p.screenshot({ path: "qa/pioneers.jpg" });
  assert.equal(
    await p
      .getByRole("button", { name: "All four" })
      .getAttribute("aria-pressed"),
    "true",
  );
  await p.getByRole("button", { name: "360°" }).click();
  await p.waitForTimeout(1800);
  await p.screenshot({ path: "qa/pioneerOrbit.jpg", quality: 92 });
  await p.getByRole("button", { name: "All four" }).click();
  for (let i of [0, 1, 2, 3]) {
    await p.locator(".portraitTools button").nth(i).click();
    assert.match(
      await p.innerText("#details h2"),
      [/Tesla/, /Ramanujan/, /Einstein/, /Lovelace/][i],
    );
    await p.waitForTimeout(1350);
    await p.screenshot({ path: "qa/inspect" + i + ".jpg", quality: 88 });
    console.log(i);
  }
  await p.keyboard.press("Escape");
  await p.waitForSelector("#panel", { state: "hidden" });
  await p.waitForTimeout(500);
  await p.screenshot({ path: "qa/plazaReturn.jpg", quality: 92 });
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
