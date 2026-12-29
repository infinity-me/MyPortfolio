import { chromium } from "playwright-core";
import { openStudio, chooseView } from "./support/visit.mjs";
import assert from "node:assert/strict";
const b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
});
const p = await b.newPage({ viewport: { width: 1050, height: 680 } });
const errors = [];
p.on("pageerror", (e) => {
  errors.push(e.message);
  console.log(e.message);
});
p.on("console", (m) => {
  if (m.type() === "error") {
    console.log(m.text().slice(-500));
    errors.push(m.text().slice(-500));
  }
});
p.setDefaultTimeout(28000);
await p.addInitScript(() => {
  const target = (window.__THREE_DEVTOOLS__ = new EventTarget());
  target.addEventListener("observe", ({ detail }) => {
    if (!detail.isScene) return;
    detail.onBeforeRender = (_, scene, cam) => {
      if (!cam.isPerspectiveCamera) return;
      scene.traverseVisible((o) => {
        if (o.userData.hint?.includes("A.M.I.")) {
          const pos = o
            .localToWorld(o.position.clone().set(0, 0.231, 0.05))
            .project(cam);
          window.ami = [
            ((1 + pos.x) * innerWidth) / 2,
            ((1 - pos.y) * innerHeight) / 2,
          ];
        }
      });
    };
  });
});
const shot = async (n) => {
  await p.screenshot({ path: "qa/" + n + ".jpg", quality: 89 });
  console.log(n);
};
const wait = (sel) => p.waitForSelector(sel, { timeout: 54000 });
const profile = () =>
  p.evaluate(() => JSON.parse(localStorage.getItem("amanverse.explorer.v1")));
try {
  await openStudio(p);
  await shot("amiDesk");
  await p.click("#quick");
  await p.click("#openCollection");
  await p.locator("#filters button").last().click();
  assert.match(
    await p.innerText(".award"),
    /Sometimes you have to step back to see the bigger picture/,
  );
  assert.equal(await p.locator("#again").count(), 0);
  await p.keyboard.press("Escape");
  await p.evaluate(() => {
    window.words = [];
    window.toasts = 0;
    new MutationObserver((changes) => {
      for (const change of changes) {
        if (change.target.id === "monologue")
          window.words.push(change.target.textContent);
        if (
          change.target.id === "awardToast" &&
          change.target.innerText.includes("BEYOND THE HORIZON")
        )
          window.toasts++;
      }
    }).observe(document.body, { subtree: true, childList: true });
  });
  await p.waitForFunction(() => window.ami?.length);
  for (let i = 0; i < 5; i++) {
    const coords = await p.evaluate(() => window.ami);
    await p.mouse.click(...coords);
    await p.waitForTimeout(690);
    console.log(i, coords, await p.textContent("#amiSpeech"));
  }
  await p.locator("#amiSpeech button").first().click({ timeout: 3000 });
  await p.waitForTimeout(1100);
  await shot("friendship");
  await p.click("#explore");
  await wait("[data-mode=play]");
  await p.waitForTimeout(1300);
  await shot("newIsland");
  await p.keyboard.press("r");
  await shot("conversation");
  await p.keyboard.press("Escape");
  await p.keyboard.press("v");
  await p.locator("#levels button").last().click();
  await wait("#atlas.finale");
  await p.waitForTimeout(1480);
  await shot("horizon");
  assert.match(await p.innerText("#awardToast"), /BEYOND THE HORIZON/);
  await p.waitForTimeout(1710);
  await shot("chapter");
  await p.waitForTimeout(3810);
  await shot("monologue");
  await wait("#atlas[data-chapter=idle]");
  await p.waitForTimeout(1400);
  await shot("end");
  const spoken = await p.evaluate(() => window.words);
  assert.deepEqual(spoken, [
    "You know what's funny?",
    "My creator built this entire universe...",
    "And he still thinks he's just getting started.",
  ]);
  assert.equal((await profile()).amiFinale, true);
  assert.equal(await p.evaluate(() => window.toasts), 1);
  await p.click("#skipStars");
  await p.waitForSelector("#atlas[data-chapter=departure]");
  await p.click("#skipStars");
  await wait("#atlas[data-chapter=idle]");
  assert.equal(await p.evaluate(() => window.toasts), 1);
  await p.click("#connect");
  assert.match(await p.innerText("#sheet"), /Great things/);
  await p.keyboard.press("Escape");
  await p.click("#star");
  await p.waitForTimeout(990);
  await shot("limit");
  const save = await profile();
  assert.ok(save.achievements.infinite && save.achievements.beyond_the_horizon);
  await p.click("#earth");
  await wait("body[data-mode=play]");
  await p.reload({ waitUntil: "networkidle" });
  await chooseView(p, "studio");
  await p.click("#quick");
  await p.click("#openCollection");
  await p.locator("#filters button").last().click();
  assert.match(await p.innerText(".award"), /Legendary · Secret Discovery/i);
  assert.ok(await p.locator(".award time").textContent());
  assert.equal(await p.locator(".award svg[role=img]").count(), 1);
  await shot("legendary");
  await p.click("#again");
  await wait("#atlas.finale");
  await p.click("#skipStars");
  await wait("#invite");
  assert.equal(
    (await profile()).achievements.beyond_the_horizon,
    save.achievements.beyond_the_horizon,
  );
  assert.equal(await p.isVisible("#awardToast"), false);
  assert.deepEqual(errors, []);
} catch (e) {
  await shot("cosmicError");
  throw e;
} finally {
  await b.close();
}
