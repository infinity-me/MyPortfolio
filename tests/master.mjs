import { chromium } from "playwright-core";
import { medals } from "../records.js";
import assert from "node:assert/strict";
const b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
});
const p = await b.newPage({ viewport: { width: 934, height: 588 } });
const errors = [];
p.on("pageerror", (e) => {
  errors.push(e.message);
  console.log(e.stack.slice(0, 460));
});
p.setDefaultTimeout(57000);
const shot = (n) => p.screenshot({ path: "qa/" + n + ".jpg", quality: 89 });
const key = (k) => p.keyboard.press(k);
const profile = () =>
  p.evaluate(() => JSON.parse(localStorage.getItem("amanverse.explorer.v1")));
try {
  await p.addInitScript(
    (ids) => {
      if (!localStorage.getItem("amanverse.explorer.v1"))
        localStorage.setItem(
          "amanverse.explorer.v1",
          JSON.stringify({
            achievements: Object.fromEntries(
              ids.map((k) => [k, new Date().toISOString()]),
            ),
          }),
        );
    },
    medals
      .filter((m) => !["timeline", "master"].includes(m.id))
      .map((m) => m.id),
  );
  await p.goto(process.env.PORTFOLIO_URL || "http://localhost:5183", {
    waitUntil: "networkidle",
  });
  await p.click("#explore");
  await key("m");
  await p.click("#hall");
  for (const i of [6, 7, 9, 8]) {
    await key("m");
    const target = p.locator("#local button").nth(i);
    const name = (await target.innerText()).split(" →")[0];
    console.log("Approach", name);
    await target.click();
    await p.waitForFunction(
      (label) => document.getElementById("action").innerText.includes(label),
      name,
    );
    await key("e");
    await p.waitForSelector("#sheet[open]");
    await key("Escape");
  }
  assert.ok((await profile()).achievements.master);
  await p.waitForSelector("#crown");
  await p.waitForTimeout(1350);
  await shot("crown");
  await p.waitForSelector("#crown h2");
  await p.waitForTimeout(2480);
  await shot("master");
  await p.click("#crown button");
  await p.waitForSelector("[data-mode=play]");
  await key("m");
  await p.click("#journal");
  await p.click("#openCollection");
  await p.fill("#visitor", "Test explorer");
  const [post] = await Promise.all([
    p.waitForEvent("download"),
    p.click("#postcard"),
  ]);
  assert.ok(await post.path());
  console.log(post.suggestedFilename());
  await p.click("#clearProgress");
  await p.click("#yesReset");
  assert.deepEqual((await profile()).achievements, {});
  assert.deepEqual(errors, []);
  console.log("Master cleared");
} catch (e) {
  await shot("masterFail");
  console.log(await p.textContent("#action"));
  throw e;
} finally {
  await b.close();
}
