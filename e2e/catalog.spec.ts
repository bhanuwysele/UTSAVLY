import { expect, test } from "@playwright/test";

test("Explore shows the API catalog", async ({ page }) => {
  const response = page.waitForResponse((r) =>
    r.url().endsWith("/api/v1/localities"),
  );
  await page.goto("/explore", { waitUntil: "domcontentloaded" });
  const data = await response;
  expect(data.ok()).toBe(true);
  const names: string[] = await data.json();
  expect(names).toContain("Uppal, Hyderabad");
  const filter = page.getByLabel("Hyderabad locality", { exact: true }).first();
  await expect(filter.locator("option")).toHaveCount(names.length + 1);
  await page
    .getByRole("button", { name: "List view", exact: true })
    .first()
    .click();
  await expect(
    page.getByRole("button", { name: "List view", exact: true }).first(),
  ).toHaveAttribute("aria-pressed", "true");
});
