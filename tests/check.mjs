import { chromium } from "playwright-core";
const b = await chromium.launch({
  channel: "chrome",
  headless: true,
  args: ["--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
});
const page = await b.newPage({ viewport: { width: 1280, height: 760 } });
page.on("pageerror", (e) => console.log(e.message));
page.on("console", (m) => {
  if (m.type() === "error") console.log(m.text().slice(0, 500));
});
await page.goto(process.env.PORTFOLIO_URL || "http://localhost:5183", {
  waitUntil: "networkidle",
});
const snap = async (name) => {
  await page.screenshot({
    path: "qa/" + name + ".jpg",
    quality: 89,
    timeout: 30000,
  });
  console.log(name);
};
try {
  await snap("studio");
  await page.setViewportSize({ width: 390, height: 844 });
  await snap("phone");
  await page.setViewportSize({ width: 1280, height: 760 });
  await page.click("#enter");
  await page.waitForSelector("body[data-mode=film]", { timeout: 95000 });
  await page.waitForTimeout(1700);
  await snap("typing");
  await page.waitForTimeout(1750);
  await snap("key");
} finally {
  await b.close();
}
