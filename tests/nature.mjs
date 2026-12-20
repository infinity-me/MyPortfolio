import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
});
const p = await browser.newPage({ viewport: { width: 818, height: 543 } });
const errors = [];
p.setDefaultTimeout(54000);
p.on("console", (m) => {
  if (m.type() === "error") {
    console.log(m.text().slice(0, 460));
    errors.push(m.text());
  }
});
p.on("pageerror", (e) => {
  console.log(e.message);
  errors.push(e.message);
});
const shot = async (n) =>
  p.screenshot({ path: "qa/" + n + ".jpg", quality: 91 });
const wait = (s) => p.waitForSelector(s);
const profile = () =>
  p.evaluate(() => JSON.parse(localStorage.getItem("amanverse.explorer.v1")));
const choose = async (name) => {
  console.log(name);
  await wait("body[data-mode=play]");
  await p.keyboard.press("m");
  await p.locator("#nearby select").selectOption({ label: name });
  await p.click("#nearby button");
  await wait("body[data-mode=activity]");
};
try {
  await p.goto(process.env.PORTFOLIO_URL || "http://localhost:5183", {
    waitUntil: "networkidle",
  });
  await p.click("#explore");
  await wait("body[data-mode=play]");
  await p.waitForTimeout(550);
  if (process.env.CLOSEUPS) {
    for (const name of ["Observe Duck", "Greet Rabbit"]) {
      await choose(name);
      await p.waitForTimeout(2760);
      await shot(name.split(" ")[1] + "Visit");
      await wait("body[data-mode=play]");
    }
    assert.deepEqual(errors, []);
    console.log("Closeups complete");
  } else {
    await shot("garden");
    await choose("Watch sunset");
    await p.waitForTimeout(3500);
    await shot("lookout");
    await p.waitForFunction(
      () =>
        JSON.parse(localStorage.getItem("amanverse.explorer.v1"))?.achievements
          .sun,
    );
    await p.waitForTimeout(4600);
    await shot("afterglow");
    await p.click("#pauseBar button");
    for (const s of ["Guava", "Apple", "Mango", "Orange", "Pear"]) {
      await choose("Pluck Fruit · " + s);
      await wait("#snack button");
      await p.locator("#snack button").last().click();
    }
    assert.equal((await profile()).pocket.length, 5);
    assert.ok((await profile()).achievements.fruit);
    for (const s of [
      "Greet Dog",
      "Greet Cat",
      "Observe Deer",
      "Greet Rabbit",
      "Observe Squirrel",
      "Observe Duck",
    ]) {
      await choose(s);
      await p.waitForTimeout(2580);
      await shot(s.split(" ")[1] + "Visit");
      await wait("body[data-mode=play]");
    }
    assert.ok((await profile()).achievements.animal);
    assert.equal((await profile()).logs.animal.length, 6);
    assert.deepEqual(errors, []);
    console.log(
      "Sunset, five fruit trees and all six animal interactions completed",
    );
  }
} catch (e) {
  await shot("natureFail");
  console.log(
    await p.evaluate(() => document.getElementById("guideBar")?.innerText),
  );
  throw e;
} finally {
  await browser.close();
}
