import { test, expect } from "@playwright/test";
test("browser can render and interact with a local fixture", async ({
  page,
}) => {
  await page.setContent("<label>City<input></label>");
  const city = page.getByLabel("City");
  await city.fill("Hyderabad");
  await expect(city).toHaveValue("Hyderabad");
});
