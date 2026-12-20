import { chromium } from "playwright-core";
import { Chess } from "chess.js";
import assert from "node:assert/strict";
const b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
});
const p = await b.newPage({ viewport: { width: 780, height: 540 } });
p.setDefaultTimeout(40000);
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
const game = new Chess();
for (const move of ["e4", "e5", "Bc4", "Nc6", "Qh5", "Nf6"]) game.move(move);
await p.addInitScript(
  (pgn) =>
    localStorage.setItem(
      "amanverse.explorer.v1",
      JSON.stringify({ games: { pgn } }),
    ),
  game.pgn(),
);
const show = async (label) => p.getByText(label, { exact: true }).click();
try {
  await p.goto(process.env.PORTFOLIO_URL || "http://localhost:5183", {
    waitUntil: "networkidle",
  });
  await p.click("#explore");
  await p.keyboard.press("m");
  await p.locator("#nearby select").selectOption({ label: "Sit Down" });
  await p.click("#nearby button");
  await show("Play Chess");
  await p.click("[aria-label=h5]");
  assert.ok(await p.locator("[aria-label=f7].legal").count());
  await p.click("[aria-label=f7]");
  assert.match(await p.innerText("#gameStatus"), /Checkmate · You win/);
  await p.click("#exitGame");
  await show("Memory Match");
  await p.locator("#gameContent select").selectOption({ index: 2 });
  // Use the test fixture's icon pairs to exercise every successful click through the actual board.
  await p.locator(".board button").evaluateAll((cards) => {
    const pairs = new Map();
    for (const card of cards) {
      const symbol = card.querySelector("path").getAttribute("d");
      if (pairs.has(symbol)) {
        pairs.get(symbol).click();
        card.click();
      } else pairs.set(symbol, card);
    }
  });
  assert.equal(await p.locator(".board .match").count(), 20);
  const save = await p.evaluate(() =>
    JSON.parse(localStorage.getItem("amanverse.explorer.v1")),
  );
  assert.ok(
    save.achievements.memory &&
      save.achievements.chess &&
      save.achievements.mate,
  );
  assert.equal(save.games.pgn, "");
  assert.equal(save.games.memoryBest2, 10);
  await p.click("#exitGame");
  // Repeat a runner session to check that closing it removes the previous key handler.
  await p.evaluate(() => {
    const on = window.addEventListener,
      off = window.removeEventListener;
    const keys = new Set();
    window.keyCount = () => keys.size;
    window.addEventListener = function (type, fn, ...opts) {
      if (type === "keydown") keys.add(fn);
      return on.call(this, type, fn, ...opts);
    };
    window.removeEventListener = function (type, fn, ...opts) {
      if (type === "keydown") keys.delete(fn);
      return off.call(this, type, fn, ...opts);
    };
  });
  for (let j = 0; j < 2; j++) {
    await show("AMANVERSE Dash");
    await p.waitForFunction(() =>
      document.getElementById("gameStatus")?.textContent.includes("lanes"),
    );
    assert.equal(await p.evaluate(() => window.keyCount()), 1);
    await p.keyboard.press("ArrowRight");
    await p.keyboard.press("Space");
    await p.waitForTimeout(370);
    await p.click("#pauseGame");
    let score = await p.innerText("#gameStatus");
    await p.waitForTimeout(390);
    assert.equal(await p.innerText("#gameStatus"), score);
    await p.click("#restartGame");
    await p.keyboard.press("ArrowDown");
    await p.waitForTimeout(550);
    await p.screenshot({ path: "qa/dashBridge.jpg", quality: 91 });
    await p.click("#exitGame");
    assert.equal(await p.evaluate(() => window.keyCount()), 0);
    assert.equal(await p.locator("#game").count(), 0);
  }
  await show("Stand Up");
  await p.waitForSelector("[data-mode=play]");
  assert.deepEqual(errors, []);
  console.log(
    "PASS · resumed chess, mate in one, 10 matching pairs, persisted awards and two Dash sessions with input cleanup",
  );
} finally {
  await b.close();
}
