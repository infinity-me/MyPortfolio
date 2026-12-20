import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
});
const p = await b.newPage({ viewport: { width: 840, height: 580 } });
if (process.env.WITH_AMI === "1") {
  const { fresh } = await import("../records.js");
  const save = fresh();
  save.preference.friend = true;
  await p.addInitScript(
    (data) =>
      localStorage.setItem("amanverse.explorer.v1", JSON.stringify(data)),
    save,
  );
}
const errors = [];
p.on("pageerror", (e) => {
  errors.push(e.message);
  console.log(e.stack.slice(0, 350));
});
p.setDefaultTimeout(49000);
const shot = async (n) => {
  await p.screenshot({ path: "qa/" + n + ".jpg", quality: 90 });
  console.log(n);
};
const click = (sel) => p.click(sel);
const key = (k) => p.keyboard.press(k);
const wait = (s) => p.waitForSelector(s);
const option = async (name) => {
  await key("m");
  await p.locator("#nearby select").selectOption({ label: name });
  await click("#nearby button");
};
const activity = () => wait("[data-mode=activity]"),
  play = () => wait("[data-mode=play]");
try {
  await p.goto(process.env.PORTFOLIO_URL || "http://localhost:5183", {
    waitUntil: "networkidle",
  });
  await click("#explore");
  await play();
  await option("Sit Down");
  await activity();
  await wait("#pauseBar button");
  await shot("bench");
  if (process.env.WITH_AMI === "1")
    assert.match(await p.textContent("#amiSpeech"), /imaginary legs/);
  for (const [i, n] of [
    [1, "chess"],
    [2, "dash"],
    [3, "memory"],
    [4, "tic"],
  ]) {
    await p.locator("#pauseBar button").nth(i).click();
    await wait("#game");
    if (i === 1) {
      await click("[aria-label=e2]");
      await click("[aria-label=e4]");
      await p.waitForFunction(
        () => document.querySelector(".moveList").textContent.length > 6,
      );
    }
    if (i === 2) {
      await key("ArrowRight");
      await key("ArrowUp");
      await p.waitForTimeout(420);
    }
    if (i > 2) {
      await p.locator(".board button").first().click();
      await p.waitForTimeout(500);
    }
    await shot(n);
    await click("#pauseGame");
    await click("#pauseGame");
    await click("#restartGame");
    await click("#exitGame");
  }
  await p.locator("#pauseBar button").last().click();
  await play();
  await option("Greet Dog");
  await activity();
  await p.waitForTimeout(2130);
  await shot("dog");
  if (process.env.WITH_AMI === "1")
    assert.match(await p.textContent("#amiSpeech"), /Kindness/);
  await play();
  await option("Pluck Fruit · Mango");
  await activity();
  await p.waitForTimeout(1290);
  await shot("mango");
  if (process.env.WITH_AMI === "1")
    assert.match(await p.textContent("#amiSpeech"), /mangoes/);
  await wait("#snack button");
  await p.locator("#snack button").nth(1).click();
  await p.keyboard.down("w");
  await p.waitForTimeout(850);
  await p.keyboard.up("w");
  await shot("snack");
  await key("m");
  await p.locator("#nearby select").selectOption({ index: 12 });
  await click("#nearby button");
  await p.locator("#pauseBar button").first().click();
  await activity();
  await shot("station");
  await p.waitForFunction(() =>
    document.querySelector("#tour")?.innerText.includes("Camera"),
  );
  await p.waitForTimeout(690);
  await shot("passenger");
  await p.locator("#tour button").first().click();
  await p.waitForTimeout(960);
  await shot("windowSeat");
  for (const n of ["interiorCam", "trackingCam", "aerialCam"]) {
    await p.locator("#tour button").first().click();
    await p.waitForTimeout(320);
    await shot(n);
  }
  await p.locator("#tour button").last().click();
  await play();
  await shot("unboarded");
  assert.deepEqual(errors, []);
} catch (e) {
  await shot("townError");
  throw e;
} finally {
  await b.close();
}
