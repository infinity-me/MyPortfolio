import { chromium } from "playwright-core";
import { openStudio } from "./support/visit.mjs";
import { strict as assert } from "node:assert";
import { projects } from "../projects.js";
const browser = await chromium.launch({
  channel: "chrome",
  headless: true,
  args: ["--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
});
const page = await browser.newPage({ viewport: { width: 840, height: 540 } });
page.setDefaultTimeout(55000);
const withFriend = process.env.WITH_AMI === "1";
if (withFriend) {
  const { fresh } = await import("../records.js");
  const save = fresh();
  save.preference.friend = true;
  await page.addInitScript(
    (data) =>
      localStorage.setItem("amanverse.explorer.v1", JSON.stringify(data)),
    save,
  );
}
const errors = [];
page.on("pageerror", (e) => {
  console.error(e);
  errors.push(e.message);
});
page.on("console", (m) => {
  if (m.type() === "error") console.error(m.text().slice(0, 500));
});
await openStudio(page);
const snap = async (name) => {
  await page.screenshot({ path: "qa/" + name + ".jpg", quality: 87 });
};
const k = (key) => page.keyboard.press(key);
try {
  await page.click("#sound");
  await page.click("#sound");
  await page.click("#explore");
  await page.waitForSelector("body[data-mode=play]");
  assert.equal(await page.getAttribute("#sound", "aria-pressed"), "false");
  await page.keyboard.down("Shift");
  await page.keyboard.down("w");
  await page.waitForFunction(() =>
    document.querySelector("#action").innerText.includes("Meet"),
  );
  await page.keyboard.up("w");
  await page.keyboard.up("Shift");
  await k("e");
  await page.waitForSelector("#panel[open]");
  assert.match(await page.innerText("#panel"), /Four pioneers/);
  await page.click("#details summary");
  assert.match(await page.innerText("#panel"), /CSJMU/);
  await k("Escape");
  await k("m");
  await page.click("#overview");
  await snap("aerial");
  await page.click("#action");
  for (let i = 0; i < 7; i++) {
    await k("m");
    await page
      .locator("#routes button")
      .nth(i + 1)
      .click();
    await page.waitForFunction(
      (name) => document.querySelector("#action").innerText.includes(name),
      projects[i][0],
    );
    await k("e");
    await page.waitForSelector("[data-mode=portal]");
    await page.waitForSelector("[data-mode=play]");
    await page.waitForFunction(
      () => Number(document.getElementById("flash").style.opacity) === 0,
    );
    await snap("dimension" + i);
    await k("e");
    await page.waitForSelector("#panel[open]");
    assert.equal(await page.getAttribute("#panel a", "href"), projects[i][4]);
    if (projects[i][5]) {
      const more = page.locator("#panel a").nth(1);
      assert.equal(await more.getAttribute("href"), projects[i][5][1]);
      assert.equal(await more.getAttribute("target"), "_blank");
    }
    await k("Escape");
    await page.keyboard.down("Shift");
    await page.keyboard.down("w");
    await page.waitForTimeout(550);
    await k("Space");
    await page.waitForFunction(
      () =>
        !document.querySelector("#action").innerText.includes("Inside") &&
        !document
          .querySelector("#action")
          .innerText.includes("Project details") &&
        document.querySelector("#action").innerText.length > 0,
    );
    await page.keyboard.up("w");
    await page.keyboard.up("Shift");
    await k("e");
    await page.click(".demo button");
    assert.ok((await page.innerText("#result")).length);
    await snap("exhibit" + i);
    await k("Escape");
    for (const side of [0, 2]) {
      await k("m");
      const choice = page.locator("#local button").nth(side);
      const name = (await choice.innerText()).split(" →")[0];
      await choice.click();
      await page.waitForFunction(
        (label) => document.querySelector("#action").innerText.includes(label),
        name,
      );
      await k("e");
      await page.locator(".demo button").last().click();
      assert.ok((await page.innerText("#result")).length);
      await k("Escape");
    }
    await page.waitForFunction(() =>
      document.querySelector("#location").innerText.includes("3 / 3"),
    );
    await page.click("#back");
    console.log("Passed", projects[i][0]);
  }
  const saved = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("amanverse.explorer.v1")),
  );
  assert.ok(saved.achievements.worlds && saved.achievements.district);
  assert.equal(!!saved.achievements.together, withFriend);
  if (withFriend) assert.equal(saved.logs.together.length, 7);
  assert.equal(saved.seen.filter((k) => /^[0-6]-[0-2]$/.test(k)).length, 21);
  await page.click("#home");
  await page.waitForSelector("body[data-mode=studio]");
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
