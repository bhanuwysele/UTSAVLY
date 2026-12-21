import { test, expect } from "@playwright/test";
test.use({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
test("guest can browse from navigation and restore an exact search", async ({
  page,
}) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await page.getByRole("button", { name: "Open navigation menu" }).click();
  const menu = page.getByRole("dialog", { name: "Navigation" });
  await expect(menu.getByRole("link", { name: "Find Vendors" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByText("Compare Now", { exact: true })).toBeHidden();
  await page
    .getByRole("link", { name: "Find a vendor", exact: true })
    .first()
    .click();
  await expect(page.getByLabel("Service to find")).toBeInViewport();
  await page.getByLabel("Service to find").selectOption("function-halls");
  await page
    .getByLabel("Location", { exact: true })
    .selectOption("Uppal, Hyderabad");
  await page.getByRole("button", { name: "Find My Vendors" }).click();
  await expect(page).toHaveURL(/category=function-halls/);
  await expect(page).toHaveURL(/location=Uppal/);
  const card = page.locator('main a[href="/vendor/v-uppal-srisai"]').first();
  await card.click();
  await page.goBack();
  await expect(card).toBeVisible();
  let release!: () => void;
  const loading = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/api/v1/localities", async (route) => {
    await loading;
    await route.continue();
  });
  await page.reload({ waitUntil: "domcontentloaded" });
  const locality = page.getByLabel("Location", { exact: true });
  await expect(locality).toBeDisabled();
  release();
  await expect(locality).toBeEnabled();
  await expect(page.getByLabel("Service to find")).toHaveValue(
    "function-halls",
  );
  await expect(page.getByLabel("Location", { exact: true })).toHaveValue(
    "Uppal, Hyderabad",
  );
});
