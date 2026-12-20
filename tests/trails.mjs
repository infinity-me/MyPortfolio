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
  await page.route(url, (r) =>
    r.fulfill({
      contentType: "text/html",
      body: '<!doctype html><meta charset="utf-8">',
    }),
  );
  await page.goto(url);
  const results = await page.evaluate(async () => {
    const { plaza } = await import("/plaza.js"),
      { life } = await import("/life.js"),
      { route } = await import("/route.js"),
      { V, group } = await import("/shapes.js");
    const hub = plaza();
    const { actions } = life({ hub, v: { root: group(hub.root) } });
    const start = V(0, 0, 11.26);
    const failures = [];
    let touched = 0;
    for (const target of hub.targets) {
      const goal = target.stop || target.p;
      const path = route(hub, start, goal);
      const end = path.at(-1) || start;
      let close = Math.hypot(end.x - goal.x, end.z - goal.z);
      if (close >= (actions.includes(target) ? 1.05 : target.range - 0.24))
        failures.push([target.label, "distance", close]);
      if (actions.includes(target) && close > 0.35)
        console.info(target.label, close);
      let a = start;
      for (const b of path) {
        for (let j = 0; j <= a.distanceTo(b); j += 0.11) {
          const v = a.clone().lerp(b, j / a.distanceTo(b));
          if (
            hub.restricted(v.x, v.z) ||
            hub.blocks.some(
              (k) => Math.hypot(k.p.x - v.x, k.p.z - v.z) < k.r + 0.335,
            )
          ) {
            failures.push([target.label, "collision", v.x, v.z]);
            break;
          }
        }
        a = b;
      }
      touched++;
    }
    return { touched, failures };
  });
  console.log(results);
  assert.ok(results.touched >= 41);
  assert.deepEqual(results.failures, []);
} finally {
  await browser?.close();
  await server.close();
}
