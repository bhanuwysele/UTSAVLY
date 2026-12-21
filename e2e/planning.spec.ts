import { rehearse } from "../tests/rehearse";
import { test, expect } from "@playwright/test";
test.use({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
test("create, schedule, request, revise and restore a ceremony quote", async ({
  page,
}) => {
  test.setTimeout(90000);
  const press = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  const fill = (name: string, v: string) =>
    page.getByLabel(name, { exact: true }).fill(v);
  await page.goto("/my-events", { waitUntil: "domcontentloaded" });
  await press("Create event");
  await fill("Event Name", "Sample wedding");
  await fill("Date", "2099-03-08");
  await press("Create Event Folder");
  await expect(page).toHaveURL(/my-events\/evt-/);
  await rehearse(page);
  await press("Add ceremony");
  await fill("Ceremony name", "Dinner");
  await fill("Venue", "Sample venue");
  await press("Create ceremony");
  await expect(page).toHaveURL(/ceremony=/);
  await expect(
    page.getByRole("heading", { name: "Dinner", exact: true }),
  ).toBeVisible();
  await press("New enquiry");
  await expect(
    page.getByLabel("Ceremony", { exact: true }).locator("option:checked"),
  ).toHaveText("Dinner");
  await page
    .getByLabel("Vendor", { exact: true })
    .selectOption("v-uppal-srisai");
  await fill("What do you need?", "Stage lighting");
  await press("Send sample enquiry");
  await page.locator("summary").filter({ hasText: "Sri Sai" }).click();
  await press("Simulate vendor quote");
  await fill("Discount", "1000");
  await press("Save sample quote");
  await fill("Follow-up message", "Include chairs");
  await press("Request revision");
  await press("Simulate vendor quote");
  await press("Save sample quote");
  await press("Use in budget");
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.locator("summary").filter({ hasText: "Sri Sai" }).click();
  await expect(page.getByText(/Version 2/).first()).toBeVisible();
  await expect(page.getByText(/Superseded/)).toBeVisible();
  await expect(page.getByText(/Include chairs/).first()).toBeVisible();
});
