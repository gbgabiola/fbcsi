import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  // Keep the run isolated from third-party embeds.
  await page.route(/facebook\.com|challenges\.cloudflare\.com/, (route) =>
    route.abort(),
  );
});

test("visitors can find contact details, schedule and directions", async ({
  page,
}, testInfo) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Skip to content" }),
  ).toBeFocused();

  const contact = page.getByRole("list", { name: "Contact the church" });
  await expect(
    contact.getByRole("link", { name: "+63 992 620 2638" }),
  ).toHaveAttribute("href", "tel:+639926202638");
  await expect(
    contact.getByRole("link", { name: "fbcsi1982@gmail.com" }),
  ).toHaveAttribute("href", "mailto:fbcsi1982@gmail.com");
  await expect(
    page.locator("#visit").getByRole("link", { name: /Get directions/ }),
  ).toHaveAttribute("href", /^https:\/\/maps\.app\.goo\.gl\//);

  const friday = page.getByRole("row", { name: /Outreach in San Jose/ });
  await expect(friday).toContainText("Time to be confirmed");
  await expect(friday.locator("time")).toHaveCount(0);
  await expect(
    page
      .getByRole("row", { name: /Prayer Meeting/ })
      .first()
      .locator("time"),
  ).toHaveText("6:00 PM");

  await expect(
    page.getByRole("heading", { name: "Featured Facebook posts" }),
  ).toBeVisible();
  await expect(
    page.locator("#updates").getByRole("link", { name: /Open on Facebook/ }),
  ).toHaveCount(3);
  await expect(page.getByText("Preview not showing?").first()).toBeVisible();

  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({
    path: testInfo.outputPath("home.png"),
    fullPage: true,
  });
});

test("main navigation reaches the events and sermon pages", async ({
  page,
}) => {
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Main navigation" });
  await nav.getByRole("link", { name: "Events", exact: true }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: "Church events" }),
  ).toBeVisible();
  await page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("link", { name: "Sermons", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { level: 1, name: "Sermons and Bible teaching" }),
  ).toBeVisible();
});
