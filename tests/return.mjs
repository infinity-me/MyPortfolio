import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { projects } from "../projects.js";
const b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
});
const p = await b.newPage({
  viewport: { width: 930, height: 630 },
  reducedMotion: "reduce",
});
const errors = [],
  loaded = [];
p.on("pageerror", (e) => errors.push(e.message));
p.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text().slice(-200));
});
p.on("request", (req) => loaded.push(req.url()));
p.setDefaultTimeout(50000);
// Inspect the main Three.js camera even for materials that optimize out the viewMatrix uniform.
await p.addInitScript(() => {
  const events = (window.__THREE_DEVTOOLS__ = new EventTarget());
  events.addEventListener("observe", ({ detail }) => {
    if (!detail.isScene || window.gameScene) return;
    window.gameScene = detail;
    detail.onBeforeRender = (renderer, scene, camera) => {
      if (document.body.dataset.mode === "play" && camera.isPerspectiveCamera) {
        window.lastView = [
          ...camera.matrixWorldInverse.elements,
          ...scene.children[0].matrixWorld.elements,
        ];
      }
    };
  });
});
const key = (k) => p.keyboard.press(k);
const mode = (m) => p.waitForSelector('[data-mode="' + m + '"]');
const wait = (label) =>
  p.waitForFunction(
    (s) => document.querySelector("#action").textContent.includes(s),
    label,
  );
const view = () => p.evaluate(() => window.lastView);
const shot = (name) =>
  p.screenshot({ path: "qa/" + name + ".jpg", quality: 90 });
async function roundTrip() {
  const before = await view(),
    label = await p.innerText("#action");
  assert.equal(before.length, 32);
  await key("v");
  await mode("atlas");
  await p.click("#levels button:nth-child(4)");
  await p.waitForSelector('#atlas[data-level="4"]');
  await key("v");
  await mode("play");
  await p.waitForTimeout(350);
  const after = await view();
  assert.ok(
    before.every((n, i) => Math.abs(n - after[i]) < 0.001),
    JSON.stringify({ before, after }),
  );
  assert.equal(await p.innerText("#action"), label);
  console.log("Camera restored", label);
}
try {
  await p.goto(process.env.PORTFOLIO_URL || "http://localhost:5183", {
    waitUntil: "networkidle",
  });
  assert.ok(
    !loaded.some((src) => /\/(universe|cosmos|dimensions)[.-]/.test(src)),
  );
  await p.click("#explore");
  await mode("play");
  await key("m");
  assert.deepEqual(
    await p
      .locator("#routes a")
      .evaluateAll((links) => links.map((a) => [a.href, a.target])),
    projects.map((row) => [new URL(row[4]).href, "_blank"]),
  );
  await p.click("#campus");
  await wait("University");
  await shot("campus");
  await key("e");
  await p.waitForSelector("#panel[open]");
  await key("Escape");
  await roundTrip();
  await key("v");
  await mode("atlas");
  await p.mouse.move(353, 350);
  await p.mouse.wheel(0, 210);
  await p.mouse.wheel(0, 210);
  await p.waitForSelector('#atlas[data-level="2"]');
  await p.keyboard.down("Shift");
  await p.mouse.down();
  await p.mouse.move(403, 387, { steps: 4 });
  await p.mouse.up();
  await p.keyboard.up("Shift");
  await shot("panned");
  await p.locator('#markers button[title="Hall of Achievements"]').click();
  await mode("play");
  await wait("Gallery guide");
  for (let j = 0; j < 6; j++) {
    await key("m");
    const target = p.locator("#local button").nth(j);
    const label = (await target.textContent()).split(" →")[0];
    await target.click();
    await wait(label);
    await key("e");
    await p.waitForSelector("#sheet.inspect[open]");
    await p.waitForFunction(
      () => document.querySelector(".viewport img")?.naturalWidth > 1400,
    );
    console.log("Inspected", await p.innerText("#sheetTitle"));
    await key("Escape");
  }
  await p.waitForFunction(() =>
    document.querySelector("#location").innerText.includes("6 / 6"),
  );
  await roundTrip();
  await key("m");
  await p.click("#overview");
  await mode("atlas");
  await key("Escape");
  await mode("play");
  await key("m");
  await p.locator("#routes button").nth(2).click();
  await wait("Dera");
  await key("e");
  await mode("portal");
  await mode("play");
  await key("m");
  await p.locator("#local button").nth(1).click();
  await wait("Cash planner");
  await key("e");
  await p.waitForSelector("#panel[open]");
  // Check the actual popup request even on an offline build machine.
  let requested = "";
  await p.context().route(projects[1][4], async (route) => {
    requested = route.request().url();
    await route.fulfill({
      status: 200,
      contentType: "text/plain",
      body: "Destination request captured",
    });
  });
  const [external] = await Promise.all([
    p.waitForEvent("popup"),
    p.locator("#panel a").first().click(),
  ]);
  try {
    await external.waitForURL(projects[1][4], { waitUntil: "commit" });
    assert.equal(requested, projects[1][4]);
    assert.equal(await p.locator("#panel[open]").count(), 1);
    console.log("Dera opened in a separate tab");
  } finally {
    await external.close();
  }
  await key("Escape");
  await p.waitForFunction(() =>
    document.querySelector("#location").innerText.includes("1 / 3"),
  );
  await roundTrip();
  assert.match(await p.innerText("#location"), /1 \/ 3/);
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
