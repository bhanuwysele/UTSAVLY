import { test, expect } from "@playwright/test";

test("home renders without uncaught errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(
    page.getByRole("heading", {
      name: "Start Wherever Your Celebration Begins",
    }),
  ).toBeVisible();
  expect(errors).toEqual([]);
});
