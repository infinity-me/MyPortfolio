// Deterministic lanes exercise normal and long render intervals without modifying the app.
import { createServer } from "vite";
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const server = await createServer({
  configFile: false,
  server: { host: "127.0.0.1", port: 5293 },
});
await server.listen();
let browser;
try {
  browser = await chromium.launch({ channel: "chrome" });
  const page = await browser.newPage();
  const url = server.resolvedUrls.local[0];
  await page.route(url, (route) =>
    route.fulfill({
      contentType: "text/html",
      body: '<!doctype html><meta charset="utf-8"><main></main>',
    }),
  );
  await page.goto(url);
  const result = await page.evaluate(async () => {
    const { runner } = await import("/runner.js");
    const { profile } = await import("/records.js");
    let status,
      clock = 0,
      paused = false;
    const input = (code) =>
      window.dispatchEvent(new KeyboardEvent("keydown", { code }));
    const run = runner(
      null,
      (s) => (status = s),
      document.querySelector("main"),
      () => paused,
    );
    const step = (frames, dt = 0.075) => {
      for (let j = 0; j < frames; j++) {
        clock += dt;
        run.tick(dt, clock);
      }
      return status;
    };
    // Keep the test obstacles on the left, with the athlete starting in the center.
    const rand = Math.random;
    try {
      Math.random = () => 0.09;
      run.reset();
      input("ArrowLeft");
      const hit = step(32);
      run.reset();
      step(840);
      const high = profile.games.dash;
      const playing = status;
      input("ArrowLeft");
      const fast = step(52);
      run.reset();
      paused = true;
      input("ArrowLeft");
      paused = false;
      const reset = step(45);
      run.dispose();
      return {
        hit,
        playing,
        high,
        fast,
        reset,
        achievement: profile.achievements.dash,
      };
    } finally {
      Math.random = rand;
    }
  });
  console.log(result);
  assert.match(result.hit, /Run over/);
  assert.match(result.playing, /lanes/);
  assert.ok(result.high >= 1000 && result.achievement);
  assert.match(result.fast, /Run over/);
  assert.match(result.reset, /lanes/);
} finally {
  await browser?.close();
  await server.close();
}
