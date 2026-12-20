import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
});
const p = await b.newPage({
  viewport: { width: 390, height: 844 },
  hasTouch: true,
  isMobile: true,
});
const errors = [];
p.on("pageerror", (e) => {
  console.error(e.message);
  errors.push(e.message);
});
p.setDefaultTimeout(45000);
const snap = async (n) => {
  await p.screenshot({ path: "qa/" + n + ".jpg", quality: 90 });
  console.log(n);
};
const cdp = await p.context().newCDPSession(p);
const touch = (type, touchPoints) =>
  cdp.send("Input.dispatchTouchEvent", { type, touchPoints });
async function swipe(a, b) {
  await touch("touchStart", [a]);
  await touch("touchMove", [b]);
  await touch("touchEnd", []);
}
try {
  await p.goto(process.env.PORTFOLIO_URL || "http://localhost:5183", {
    waitUntil: "networkidle",
  });
  await snap("welcome");
  await p.tap("#contact");
  await snap("mobileContact");
  for (const href of [
    "tel:+916392708964",
    "mailto:mauryaman2005@gmail.com",
    "https://wa.me/916392708964",
    "https://www.instagram.com/me.aman_2005/",
    "https://www.linkedin.com/in/maurya-aman-satyendra/",
    "https://github.com/infinity-me",
  ])
    assert.equal(await p.locator('#sheet a[href="' + href + '"]').count(), 1);
  await p.tap("#sheet .close");
  for (let i = 0; i < 6; i++) {
    await p.tap("#quick");
    await p.tap('[data-c="' + i + '"]');
    await p.waitForFunction(
      () => document.querySelector(".viewport img")?.naturalWidth > 1600,
    );
    await p.tap('[aria-label="Zoom in"]');
    await p.tap('[aria-label="Rotate clockwise"]');
    await p.tap(".tools button:nth-child(4)");
    if (i === 1) {
      await snap("mobileCert");
      const { x, y, width, height } = await p
        .locator(".viewport")
        .boundingBox();
      const pair = (d) =>
        [-1, 1].map((direction, id) => ({
          id,
          x: x + width / 2 + d * direction,
          y: y + height / 2,
        }));
      await touch("touchStart", pair(36));
      await touch("touchMove", pair(96));
      await touch("touchEnd", []);
      await p.waitForFunction(
        () =>
          parseFloat(
            document
              .querySelector(".viewport img")
              .style.transform.split("scale(")[1],
          ) > 2,
      );
    }
    await p.tap("#sheet .close");
  }
  await swipe({ x: 34, y: 353 }, { x: 352, y: 344 });
  await p.waitForSelector("body.orbit");
  await p.waitForTimeout(850);
  await snap("mobileOrbit");
  await p.tap("#resetView");
  await p.waitForSelector("body:not(.orbit)", { timeout: 6000 });
  await p.waitForTimeout(150);
  await swipe({ x: 220, y: 442 }, { x: 216, y: 212 });
  await p.waitForSelector("body.telling");
  await swipe({ x: 184, y: 166 }, { x: 189, y: 590 });
  await p.waitForSelector("body:not(.telling)");
  await p.waitForTimeout(630);
  await swipe({ x: 161, y: 592 }, { x: 159, y: 173 });
  await p.waitForFunction(
    () => Number(document.body.style.getPropertyValue("--story")) > 0.81,
  );
  await snap("phoneFlick");
  await swipe({ x: 162, y: 168 }, { x: 161, y: 652 });
  await p.waitForSelector("body:not(.telling)");
  assert.equal(await p.getAttribute("body", "data-mode"), "studio");
  await p.waitForSelector("#enter");
  await p.emulateMedia({ reducedMotion: "reduce" });
  await p.tap("#enter");
  await p.waitForSelector("body[data-mode=play]");
  await p.tap("#universe");
  await p.tap("#levels button:nth-child(2)");
  await snap("phoneMap");
  await p.tap("#levels button:nth-child(3)");
  await snap("phonePlanet");
  await p.tap("#levels button:nth-child(4)");
  await p.tap("#orbitSound");
  assert.equal(await p.getAttribute("#sound", "aria-pressed"), "false");
  await p.waitForTimeout(3600);
  await snap("phoneSpace");
  await p.waitForSelector("#atlas.finale");
  if ((await p.isVisible("#skipStars")) && !(await p.isVisible("#earth")))
    await p.tap("#skipStars");
  await p.waitForTimeout(1100);
  await snap("phoneVerse");
  await p.tap("#earth");
  await p.waitForSelector("body[data-mode=play]");
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
