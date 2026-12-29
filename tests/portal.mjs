import { strict as assert } from "node:assert";
import { chromium } from "playwright-core";
import { chooseView } from "./support/visit.mjs";

const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
});
const root = new URL("/", process.env.PORTFOLIO_URL || "http://localhost:5183")
  .href;
const pro = new URL("professional/", root).href;
const errors = [];
const atEnd = () =>
  Math.abs(scrollY + innerHeight - document.documentElement.scrollHeight) < 2;
try {
  for (const mobile of [false, true]) {
    const page = await browser.newPage(
      mobile
        ? {
            viewport: { width: 390, height: 844 },
            hasTouch: true,
            isMobile: true,
            reducedMotion: "reduce",
          }
        : { viewport: { width: 960, height: 680 } },
    );
    page.setDefaultTimeout(60000);
    page.on("pageerror", (e) => errors.push(e.message));
    const cdp = await page.context().newCDPSession(page);
    const touch = (type, touchPoints) =>
      cdp.send("Input.dispatchTouchEvent", { type, touchPoints });
    const swipe = async (dy) => {
      await touch("touchStart", [{ x: 148, y: 415 }]);
      await touch("touchMove", [{ x: 148, y: 415 - dy }]);
      await touch("touchEnd", []);
    };
    const scroll = (dy) => (mobile ? swipe(dy) : page.mouse.wheel(0, dy));
    const switchByScroll = async (direction) => {
      if (mobile) return swipe(direction * 300);
      for (let i = 0; i < 5; i++) await scroll(direction * 140);
    };
    await page.goto(mobile ? root : pro, { waitUntil: "networkidle" });
    await chooseView(page, "professional");
    await page.waitForURL(pro);
    await page.evaluate(() =>
      scrollTo({
        top: document.documentElement.scrollHeight,
        behavior: "instant",
      }),
    );
    await page.waitForFunction(atEnd);
    if (!mobile) {
      // Keep the page parked at the edge while the heading animates in.
      // Clicking through a locator can scroll the moving heading into view.
      const title = await page.locator(".headline").boundingBox();
      await page.mouse.click(
        title.x + title.width / 2,
        title.y + title.height / 2,
      );
      await page.waitForSelector("#contact-options[open]");
      await scroll(420);
      await page.keyboard.press("Escape");
      await page.waitForSelector("dialog[open]", { state: "hidden" });
      await page.waitForFunction(atEnd);
      await page.waitForTimeout(230);
      await scroll(1250);
      await page.waitForSelector(".edge-bubble.charging");
      assert.equal(await page.locator(".edge-bubble.popping").count(), 0);
      await page.keyboard.press("Escape");
    } else {
      await scroll(130);
    }
    await page.waitForSelector(".edge-bubble:not(.charging)");
    assert.equal(page.url(), pro);
    await switchByScroll(1);
    await page.waitForURL(root);
    await page.waitForSelector("body[data-mode=studio] .edge-bubble");
    assert.equal(await page.evaluate(() => scrollY), 0);
    await switchByScroll(-1);
    await page.waitForURL(pro + "#end");
    await page.waitForFunction(atEnd);
    await page.waitForSelector(".legal");
    await page.waitForTimeout(900);
    await page.screenshot({
      path: "qa/portal-" + (mobile ? "phone" : "desktop") + ".jpg",
    });
    assert.ok(await page.evaluate(atEnd));
    await page.close();
    console.log((mobile ? "Touch" : "Wheel") + " bubble round trip passed.");
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
