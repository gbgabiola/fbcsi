import { test, expect } from "@playwright/test";
test("administrator navigation works at desktop and mobile widths", async ({
  page,
}, testInfo) => {
  await page.goto("/admin");
  await expect(
    page.getByRole("heading", { name: "Dashboard", exact: true }),
  ).toBeVisible();
  await page.screenshot({
    path: testInfo.outputPath("admin-dashboard.png"),
    fullPage: true,
  });
  if (testInfo.project.name === "mobile") {
    const trigger = page.getByRole("button", { name: "Menu", exact: true });
    await trigger.click();
    await expect(
      page.getByRole("dialog", { name: "Admin menu" }),
    ).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(
      page.getByRole("dialog", { name: "Admin menu" }),
    ).not.toBeVisible();
    await expect(trigger).toBeFocused();
    await trigger.click();
  }
  await page
    .getByRole("navigation", { name: "Administration", exact: true })
    .getByRole("link", { name: "Church settings", exact: true })
    .click();
  await expect(page).toHaveURL(/\/admin\/settings$/);
  await expect(
    page.getByRole("heading", { name: "Church settings", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText("Local preview: showing default church settings.", {
      exact: false,
    }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
test("formatting toggles, safe previews and required-field recovery work", async ({
  page,
}) => {
  await page.goto("/admin/announcements/new");
  await page
    .getByLabel("Title", { exact: true })
    .fill("Wednesday Prayer and Thanksgiving");
  const field = page.getByLabel("Announcement text", { exact: true });
  await field.fill("Gather for prayer");
  await field.selectText();
  await field.press("Control+b");
  await expect(field).toHaveValue("**Gather for prayer**");
  await field.press("Control+b");
  await expect(field).toHaveValue("Gather for prayer");
  await field.press("Control+i");
  await expect(field).toHaveValue("_Gather for prayer_");
  const editor = page.locator(".formatting-editor").filter({ has: field });
  await editor.getByRole("tab", { name: "Preview", exact: true }).click();
  await expect(editor.locator("em")).toHaveText("Gather for prayer");
  await editor.getByRole("tab", { name: "Write", exact: true }).click();
  await field.fill(
    "## Prayer meeting\n\nJoin us at **6:00 PM**.\n\n- Bring your Bible\n- Share prayer concerns\n\n[Unsafe](javascript:alert(1))\n\n<script>window.injected=true</script>",
  );
  await editor.getByRole("tab", { name: "Preview", exact: true }).click();
  await expect(
    editor.getByRole("heading", { name: "Prayer meeting" }),
  ).toBeVisible();
  await expect(editor.locator("li")).toHaveCount(2);
  await expect(editor.locator('a[href^="javascript:"]')).toHaveCount(0);
  await expect(editor.locator("script")).toHaveCount(0);
  expect(await page.evaluate(() => Object.hasOwn(window, "injected"))).toBe(
    false,
  );
  await editor.getByRole("tab", { name: "Write", exact: true }).click();
  await field.fill("");
  await editor.getByRole("tab", { name: "Preview", exact: true }).click();
  const writes: string[] = [];
  page.on("request", (request) => {
    if (request.method() === "POST") writes.push(request.url());
  });
  await page.getByRole("button", { name: "Save draft", exact: true }).click();
  await expect(
    editor.getByRole("tab", { name: "Write", exact: true }),
  ).toHaveAttribute("aria-selected", "true");
  await expect(field).toBeFocused();
  expect(writes).toHaveLength(0);
});
test("settings errors focus and mark the field to correct", async ({
  page,
}) => {
  await page.goto("/admin/settings");
  const map = page.getByLabel("Map URL", { exact: true });
  await map.fill("https://example.org/church");
  await page
    .getByRole("button", { name: "Publish settings", exact: true })
    .click();
  await expect(
    page
      .getByRole("status")
      .filter({ hasText: "Map URL must use an approved HTTPS host." }),
  ).toBeVisible();
  await expect(map).toBeFocused();
  await expect(map).toHaveAttribute("aria-invalid", "true");
  await expect(map).toHaveValue("https://example.org/church");
  await map.fill("https://maps.app.goo.gl/7hfevm2YGM75h9829");
  await page
    .getByRole("button", { name: "Publish settings", exact: true })
    .click();
  await expect(
    page.getByText("Local preview: connect a test database to save changes."),
  ).toBeVisible();
  await expect(map).not.toHaveAttribute("aria-invalid");
});
