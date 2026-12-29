// Exercise the same first-visit flow as a visitor with an empty browser profile.
export async function chooseView(page, view) {
  await page.locator('#entrance [data-view="' + view + '"]').click();
  await page.waitForSelector(
    view === "studio" ? "#world" : ".project-grid .project",
  );
  await page.waitForSelector("#entrance", { state: "detached" });
}
export async function openStudio(page) {
  await page.goto(process.env.PORTFOLIO_URL || "http://localhost:5183", {
    waitUntil: "networkidle",
  });
  await chooseView(page, "studio");
}
