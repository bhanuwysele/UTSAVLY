import catalog from "../apps/api/app/catalog.json" with { type: "json" };
import { expect, test } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";
test.use({ reducedMotion: "reduce", viewport: { width: 320, height: 800 } });
test("event sheet keeps keyboard focus and returns it on dismissal", async ({
  page,
}) => {
  await page.goto("/my-events", { waitUntil: "domcontentloaded" });
  const opener = page.getByRole("button", {
    name: "Create event",
    exact: true,
  });
  await opener.click();
  const dialog = page.getByRole("dialog", {
    name: "Create Parent Event Folder",
  });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByLabel("Event Name")).toBeVisible();
  await expect(
    dialog.getByRole("button", { name: "Close modal" }),
  ).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(
    dialog.getByRole("button", { name: "Create Event Folder" }),
  ).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(opener).toBeFocused();
  await opener.click();
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Cancel" }).click();
  await expect(opener).toBeFocused();
});
test("registration uses named controls, password reveal and recoverable errors", async ({
  page,
}) => {
  await page.goto("/register", { waitUntil: "domcontentloaded" });
  await page
    .getByLabel("Full Name", { exact: true })
    .fill("Sample Host", { timeout: 5000 });
  await page
    .getByLabel("Email Address", { exact: true })
    .fill("sample@example.invalid");
  await page.getByLabel("Register As").selectOption("customer");
  const pass = page.getByLabel("Password", { exact: true });
  await pass.fill("example1");
  await page.getByLabel("Confirm Password", { exact: true }).fill("example2");
  await page
    .getByRole("button", { name: "Show password", exact: true })
    .click();
  await expect(pass).toHaveAttribute("type", "text");
  await page.getByRole("button", { name: "Register", exact: true }).click();
  await expect(page.getByRole("alert")).toContainText("Passwords do not match");
  await expect(page.locator("form")).toBeVisible();
  expect(
    (await new AxeBuilder({ page }).include("main").analyze()).violations.map(
      (v) => v.id,
    ),
  ).toEqual([]);
});
test("the login panel shows complete role names without the comparison tray", async ({
  page,
}) => {
  await page.goto("/login", { waitUntil: "domcontentloaded" });
  await expect(
    page.getByRole("button", { name: "Event Organizer", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Super Admin", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("region", { name: "Vendor comparison" }),
  ).toHaveCount(0);
});
test("narrow discovery handles a missing image, long name and slow catalog", async ({
  page,
}) => {
  await page.goto("/login", { waitUntil: "domcontentloaded" });
  await expect(page.locator("form")).toBeVisible();
  const name =
    "Sample Hyderabad celebration venue with an exceptionally long title";
  await page.route("**/api/v1/directory", (route) =>
    route.fulfill({
      json: {
        ...catalog,
        listings: [
          { ...catalog.listings[0], name, coverImage: "/broken-vendor.jpg" },
        ],
      },
    }),
  );
  await page.route("**/broken-vendor.jpg", (route) =>
    route.fulfill({ status: 404 }),
  );
  let release!: () => void;
  const delay = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/api/v1/localities", async (route) => {
    await delay;
    await route.fulfill({ json: ["Uppal, Hyderabad"] });
  });
  await page.goto("/explore", { waitUntil: "domcontentloaded" });
  const filters = page.getByRole("button", { name: "Filters", exact: true });
  await filters.first().click();
  await expect(
    page.getByText("Loading localities…").filter({ visible: true }),
  ).toBeVisible();
  release();
  const locality = page
    .getByLabel("Hyderabad locality", { exact: true })
    .filter({ visible: true });
  await expect(locality.locator("option")).toHaveCount(2);
  await page.keyboard.press("Escape");
  await page
    .locator("main")
    .getByText(name, { exact: true })
    .first()
    .scrollIntoViewIfNeeded();
  await expect(
    page.locator("main").getByText(name, { exact: true }),
  ).toHaveCount(2);
  await page.evaluate(() => (document.documentElement.style.fontSize = "200%"));
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
    .toBe(320);
});
