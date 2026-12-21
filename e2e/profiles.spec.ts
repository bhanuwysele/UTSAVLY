import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test.use({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
test("guest checks a gallery, dates and package, saves and compares", async ({
  page,
}) => {
  test.setTimeout(90000);
  const click = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  const open = (url: string) =>
    page.goto(url, { waitUntil: "domcontentloaded" });
  await open("/vendor/v-uppal-srisai");
  await click("View Gallery (4)");
  await click("Next photo");
  await expect(page.getByText("Photo 2 of 4")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("button", { name: "View Gallery (4)" }),
  ).toBeFocused();
  await click("Availability");
  await click("18 January 2027, Blocked");
  await expect(page.getByText("2027-01-18 · Blocked")).toBeVisible();
  await click("Next month");
  await click("21 February 2027, Available");
  await click("Packages (2)");
  await page
    .getByRole("button", { name: "Customize Your Requirement & Get Quote" })
    .first()
    .click();
  await expect(
    page.getByRole("dialog").getByLabel("Event date", { exact: true }),
  ).toHaveValue("2027-02-21");
  await expect(page.getByText(/Package reference · Intimate/)).toBeVisible();
  await page.keyboard.press("Escape");
  await click("Save Vendor");
  await open("/shortlist");
  await expect(page.getByRole("article")).toHaveCount(1);
  await click("Compare");
  await open("/compare");
  await click("+ Uppal Royal Gardens & Function Plaza");
  await page.getByLabel("Check sample availability").fill("2027-01-18");
  await expect(
    page.getByRole("table").getByText("Blocked").first(),
  ).toBeVisible();
  await page
    .getByLabel("Package for Sri Sai Grand Function Hall")
    .selectOption({ index: 1 });
  await expect(page.getByText(/per event \(24 hrs\)/)).toBeVisible();
  await click("Remove Sri Sai Grand Function Hall");
  await click("Clear Comparison");
  await expect(
    page.getByText("No vendors selected to compare yet"),
  ).toBeVisible();
  await open("/vendor/removed");
  await expect(page.getByText("Vendor Not Found")).toBeVisible();
});
test("profile and shortlist fit narrow screens and expose accessible controls", async ({
  page,
}) => {
  test.setTimeout(90000);
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/vendor/v-uppal-srisai", { waitUntil: "domcontentloaded" });
  await page.getByRole("button", { name: "Save Vendor" }).click();
  await page.getByRole("button", { name: "Compare", exact: true }).click();
  for (const path of ["/vendor/v-uppal-srisai", "/shortlist", "/compare"]) {
    await page.goto(path, { waitUntil: "domcontentloaded" });
    await expect(page.locator("main h1").first()).toBeVisible();
    if (path.startsWith("/vendor"))
      await page
        .getByRole("button", { name: "Availability", exact: true })
        .click();
    await expect(page.locator("main > div").first()).toHaveCSS("opacity", "1");
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
      path,
    ).toBe(320);
    const result = await new AxeBuilder({ page }).analyze();
    expect(
      result.violations.map((v) => [
        v.id,
        v.nodes.slice(0, 3).map((n) => n.target),
      ]),
      path,
    ).toEqual([]);
  }
});
