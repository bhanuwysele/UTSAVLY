import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.use({ reducedMotion: "reduce" });

test("event links resolve exactly and changes survive refresh", async ({
  page,
}) => {
  await page.goto("/workspace/evt-birthday-rhea", {
    waitUntil: "domcontentloaded",
  });
  const picker = page.getByRole("combobox", { name: "Current event" });
  await expect(picker).toHaveValue("evt-birthday-rhea");
  await picker.selectOption("evt-hyderabad-wedding");
  await expect(page).toHaveURL(/workspace\/evt-hyderabad-wedding$/);
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(picker).toHaveValue("evt-hyderabad-wedding");
  await page.goBack({ waitUntil: "domcontentloaded" });
  await expect(picker).toHaveValue("evt-birthday-rhea");
  await page.goto("/my-events/unknown", { waitUntil: "domcontentloaded" });
  await expect(
    page.getByRole("heading", { name: "Event unavailable" }),
  ).toBeVisible();
  await expect(picker).toHaveCount(0);
  await page.getByRole("link", { name: "Return to my events" }).click();
  await expect(picker).toBeVisible();
});

test("event workspace fits small screens", async ({ page }) => {
  for (const width of [320, 390, 768]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/my-events/evt-hyderabad-wedding", {
      waitUntil: "domcontentloaded",
    });
    await expect(page.locator("main select").first()).toBeVisible();
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
      .toBe(width);
  }
});

test("sign-in fields have keyboard-accessible labels", async ({ page }) => {
  await page.goto("/login", { waitUntil: "domcontentloaded" });
  const role = page.getByLabel("Login As", { exact: true });
  await role.focus({ timeout: 5000 });
  await page.keyboard.press("Tab");
  await expect(page.getByLabel("Email Address", { exact: true })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByLabel("Password", { exact: true })).toBeFocused();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("button", { name: "Hide password" }),
  ).toBeFocused();
});
test("mobile guest journeys have named controls and no horizontal overflow", async ({
  page,
}) => {
  test.setTimeout(90000);
  await page.setViewportSize({ width: 320, height: 844 });
  // Exercise the populated tray with an explicit selection from a fresh account.
  await page.goto("/explore?category=function-halls", {
    waitUntil: "domcontentloaded",
  });
  const compare = page.getByRole("button", { name: "Compare", exact: true });
  await compare.first().click();
  await compare.first().click();
  await expect(
    page.getByRole("button", { name: "Comparing", exact: true }),
  ).toHaveCount(2);
  for (const [url, ready] of [
    ["/", "main h1"],
    ["/my-events", "main select"],
    ["/login", "main input"],
    ["/explore", "main select"],
  ]) {
    await page.goto(url, { waitUntil: "domcontentloaded" });
    await expect(page.locator(ready).first()).toBeVisible();
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
      .toBe(320);
    if (url === "/") {
      const bar = page.getByRole("region", { name: "Vendor comparison" });
      const planner = page.getByRole("link", { name: "Open AI Planner" });
      await expect(bar).toBeInViewport();
      await expect(planner).toBeInViewport();
      const left = await bar.boundingBox(),
        right = await planner.boundingBox();
      expect(left!.x + left!.width).toBeLessThanOrEqual(right!.x);
    }
    // Measure contrast after the page and form finish fading in.
    await expect(page.locator("main > div").first()).toHaveCSS("opacity", "1");
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.allSettled(
        document
          .getAnimations()
          .filter(
            (animation) =>
              animation.effect?.getComputedTiming().iterations === 1,
          )
          .map((animation) => animation.finished),
      );
    });
    const result = await new AxeBuilder({ page }).analyze();
    expect(
      result.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
      url,
    ).toEqual([]);
  }
});
