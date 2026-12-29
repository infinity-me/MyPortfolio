import { strict as assert } from "node:assert";
import { chromium } from "playwright-core";
import { projects } from "../projects.js";
import { certificates } from "../certificates.js";
import { openStudio, chooseView } from "./support/visit.mjs";

const browser = await chromium.launch({
  channel: "chrome",
  headless: true,
  args: ["--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
});
const base = process.env.PORTFOLIO_URL || "http://localhost:5183";
const url = new URL("/professional/", base).href;
const errors = [];
function watch(page) {
  page.setDefaultTimeout(55000);
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push([r.url(), r.status()]);
  });
}
const snap = (page, name) =>
  page.screenshot({ path: "qa/" + name + ".jpg", quality: 91 });
const ready = async (page) =>
  page.evaluate(async () => {
    await document.fonts.ready;
    await document.querySelector(".portrait img").decode();
    await Promise.allSettled(
      document
        .getAnimations()
        .filter((a) => Number.isFinite(a.effect.getComputedTiming().endTime))
        .map((a) => a.finished),
    );
  });
const close = async (page) => {
  await page.keyboard.press("Escape");
  await page.waitForSelector("dialog[open]", { state: "hidden" });
};
try {
  const desktop = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    permissions: ["clipboard-read", "clipboard-write"],
  });
  watch(desktop);
  await openStudio(desktop);
  await desktop.click(".mode-switch a");
  await desktop.waitForURL(url);
  await ready(desktop);
  assert.equal(
    await desktop.evaluate(() =>
      performance
        .getEntriesByType("resource")
        .some((entry) => /three-(core|webgl)|character-/.test(entry.name)),
    ),
    false,
  );
  assert.equal(await desktop.locator("#world").count(), 0);
  const sky = desktop.locator("#work canvas");
  assert.equal(await sky.count(), 1);
  assert.equal(await desktop.getAttribute("html", "data-theme"), "light");
  await snap(desktop, "professional");
  await desktop.click(".theme");
  await desktop.waitForSelector("html[data-theme=dark]:not(.switching-theme)");
  await desktop.reload();
  await chooseView(desktop, "professional");
  await ready(desktop);
  assert.equal(await desktop.getAttribute("html", "data-theme"), "dark");
  await snap(desktop, "professionalDark");
  const contact = desktop.locator("#contact-options");
  for (const trigger of ['.mast nav [href="#contact"]', ".reach .cta"]) {
    await desktop.click(trigger);
    await contact.waitFor({ state: "visible" });
    await close(desktop);
    assert.equal(
      await desktop
        .locator(trigger)
        .evaluate((el) => el === document.activeElement),
      true,
    );
  }
  await desktop.hover(".cover");
  await desktop.waitForSelector(".cover.tracking");
  await desktop.click(".cover");
  await desktop.waitForSelector("#viewer[open]");
  assert.equal(await desktop.textContent("#viewer-title"), "Businnex");
  await desktop.click("#viewer .next");
  assert.equal(await desktop.textContent("#viewer-title"), "Qyro Arena");
  const arrows = desktop.locator(".project-nav");
  const box = await arrows.boundingBox();
  await desktop
    .locator(".viewer-body")
    .evaluate((el) => (el.scrollTop = el.scrollHeight));
  assert.deepEqual(await arrows.boundingBox(), box);
  assert.ok(box.y + box.height <= desktop.viewportSize().height + 1);
  await desktop.click("#viewer .previous");
  assert.equal(await desktop.textContent("#viewer-title"), "Businnex");
  await desktop.keyboard.press("ArrowLeft");
  assert.equal(await desktop.textContent("#viewer-title"), "Safarnama");
  await desktop.keyboard.press("ArrowRight");
  assert.equal(await desktop.textContent("#viewer-title"), "Businnex");
  await close(desktop);
  await desktop.click(".hamburger");
  await desktop.click('#menu a[href="#work"]');
  await desktop.waitForURL(url + "#work");
  await desktop.waitForFunction(
    () =>
      Math.abs(
        document.querySelector("#work").getBoundingClientRect().top - 32,
      ) < 2,
  );
  await desktop.emulateMedia({ reducedMotion: "reduce" });
  assert.deepEqual(
    await desktop
      .locator(".project button")
      .evaluateAll((buttons) => buttons.map((b) => Number(b.dataset.project))),
    [3, 5, 4, 1, 0, 6, 2],
  );
  // With ambient motion disabled, each change must come from input.
  const sample = () =>
    sky.evaluate((c) => {
      // Read the presented image. The live drawing context belongs to a worker.
      const probe = document.createElement("canvas");
      probe.width = probe.height = 1;
      const ctx = probe.getContext("2d", { willReadFrequently: true });
      const ratio = c.width / c.clientWidth;
      const y = 400 - c.getBoundingClientRect().top;
      return [0, 80].map((dx) => {
        ctx.clearRect(0, 0, 1, 1);
        ctx.drawImage(c, (50 + dx) * ratio, y * ratio, 1, 1, 0, 0, 1, 1);
        return Array.from(ctx.getImageData(0, 0, 1, 1).data);
      });
    });
  await desktop.mouse.move(10, 10);
  await desktop.waitForTimeout(160);
  const idle = await sample();
  await desktop.mouse.move(50, 400);
  await desktop.waitForTimeout(160);
  const hover = await sample();
  assert.notDeepEqual(hover, idle);
  await desktop.mouse.click(50, 400);
  await desktop.waitForTimeout(130);
  assert.notDeepEqual(await sample(), hover);
  for (const [filter, total] of [
    ["AI", 4],
    ["Mobile", 3],
    ["Web", 5],
    ["Desktop", 2],
    ["All", projects.length],
  ]) {
    await desktop
      .locator(".filters")
      .getByRole("button", { name: filter, exact: true })
      .click();
    assert.equal(await desktop.locator(".project").count(), total);
  }
  for (const [i, [name, , , stack, link]] of projects.entries()) {
    await desktop.click(`.project button[data-project="${i}"]`);
    assert.equal(await desktop.textContent("#viewer-title"), name);
    assert.deepEqual(
      await desktop.locator(".stack li").allTextContents(),
      stack.split(" · "),
    );
    if (i === 0) {
      assert.match(
        await desktop.getAttribute(".destinations a", "href"),
        /SKP-SPS/,
      );
      await desktop.click(".destinations button");
      assert.equal(
        await desktop.textContent("#viewer-title"),
        certificates[3].title,
      );
      await desktop.click("#viewer .next");
      assert.equal(await desktop.textContent("#viewer-title"), name);
    } else
      assert.equal(await desktop.getAttribute(".destinations a", "href"), link);
    await close(desktop);
  }
  for (const i of [0, 3, 5]) {
    await desktop.click(`#experience [data-cert="${i}"]`);
    assert.equal(
      await desktop.textContent("#viewer-title"),
      certificates[i].title,
    );
    await close(desktop);
  }
  for (const c of certificates) {
    await desktop.click(`.certificate[data-cert="${c.i}"]`);
    assert.equal(await desktop.textContent("#viewer-title"), c.title);
    await desktop.locator(".document img").evaluate((img) => img.decode());
    assert.equal(
      await desktop.getAttribute("#viewer .line-link", "href"),
      c.url,
    );
    await close(desktop);
  }
  const pdf = await desktop.request.get(new URL("/resume.pdf", base).href);
  assert.equal((await pdf.body()).subarray(0, 4).toString(), "%PDF");
  await desktop.click("footer .copy");
  assert.equal(
    await desktop.evaluate(() => navigator.clipboard.readText()),
    "mauryaman2005@gmail.com",
  );
  await desktop.click(".foot-head .tag");
  await contact.waitFor({ state: "visible" });
  const email = "mauryaman2005@gmail.com";
  const gmail = new URL(
    await contact
      .getByRole("link", { name: "Compose in Gmail" })
      .getAttribute("href"),
  );
  assert.equal(gmail.origin, "https://mail.google.com");
  assert.equal(gmail.searchParams.get("to"), email);
  for (const href of [
    "mailto:" + email,
    "tel:+916392708964",
    "https://wa.me/916392708964",
    "https://www.linkedin.com/in/maurya-aman-satyendra/",
  ])
    assert.equal(await contact.locator(`a[href="${href}"]`).count(), 1);
  await contact.locator(".copy").click();
  await contact.getByText("Email copied").waitFor();
  await close(desktop);
  await desktop.click("footer .headline svg");
  await contact.waitFor({ state: "visible" });
  await desktop.mouse.click(10, 10);
  await contact.waitFor({ state: "hidden" });
  await desktop.click(".legal a");
  await desktop.waitForSelector("body[data-mode=studio] #enter");
  await desktop.click("#quick");
  assert.equal(
    await desktop.locator("#sheet [data-c]").count(),
    certificates.length,
  );
  await close(desktop);
  await desktop.close();

  const phone = await browser.newPage({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
  });
  watch(phone);
  await openStudio(phone);
  await phone.tap(".mode-switch a");
  await phone.waitForURL(url);
  await ready(phone);
  await snap(phone, "professionalPhone");
  for (const [width, height] of [
    [320, 568],
    [360, 800],
    [390, 844],
    [768, 1024],
    [1024, 768],
    [1440, 900],
    [1920, 1080],
    [390, 844],
  ]) {
    await phone.setViewportSize({ width, height });
    const valid = await phone.evaluate(() => {
      const hero = document.querySelector(".hero").getBoundingClientRect();
      const elements = [
        ".intro",
        ".feature",
        "#name>span:first-child",
        "#name>span:last-child",
        ".scroll",
        ".reach",
        ".mast nav",
        ".mode-switch",
        ".actions",
        ".brand",
      ];
      const rects = elements
        .map((s) => document.querySelector(s).getBoundingClientRect())
        .filter((r) => r.width > 0);
      return (
        document.documentElement.scrollWidth <= innerWidth &&
        rects.every(
          (a, i) =>
            a.left >= 0 &&
            a.right <= innerWidth &&
            a.bottom <= hero.bottom + 1 &&
            rects
              .slice(i + 1)
              .every(
                (b) =>
                  a.left >= b.right ||
                  a.right <= b.left ||
                  a.top >= b.bottom - 1 ||
                  a.bottom <= b.top + 1,
              ),
        )
      );
    });
    assert.ok(valid, "Invalid layout at " + width);
  }
  await phone.tap(".theme");
  await phone.tap(".hamburger");
  await phone.tap('#menu a[href="#contact"]');
  await phone.waitForSelector("#contact-options[open]");
  assert.equal(await phone.isVisible("#menu"), false);
  await phone.tap("#contact-options .close");
  for (const trigger of [".reach .cta", ".foot-head .tag", ".headline"]) {
    await phone.tap(trigger);
    await phone.waitForSelector("#contact-options[open]");
    assert.ok(
      await phone
        .locator("#contact-options")
        .evaluate((el) => el.scrollWidth === el.clientWidth),
    );
    await phone.tap("#contact-options .close");
  }
  await phone.tap(".hamburger");
  await phone.tap('#menu a[href="#recognition"]');
  await phone.waitForURL(url + "#recognition");
  await phone.tap(".certificate");
  await phone.tap("#viewer .next");
  assert.equal(await phone.textContent("#viewer-title"), certificates[1].title);
  await phone.tap("#viewer .close");
  await phone.tap(".hamburger");
  await phone.tap('#menu a[href="#home"]');
  await phone.waitForURL(url + "#home");
  await phone.tap(".mode-switch a");
  await phone.waitForSelector("#enter");
  assert.deepEqual(errors, []);
  console.log(
    "Both mode switches, themes, responsive layouts, project filters, documents, contact and reduced motion passed.",
  );
} finally {
  await browser.close();
}
