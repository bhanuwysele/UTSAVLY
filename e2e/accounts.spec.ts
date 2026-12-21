import { test, expect, type Page } from "@playwright/test";
import { provisionActors } from "../tests/rehearse";

test("account journey across customer, supplier and review sessions", async ({
  browser,
  page,
}) => {
  test.setTimeout(120000);
  const [customer, vendor, staff] = provisionActors();
  const supplier = await browser.newPage();
  const reviewer = await browser.newPage();
  const press = (p: Page, name: string | RegExp) =>
    p.getByRole("button", { name, exact: true }).click();
  let offline = false;
  const login = async (p: Page, key: string) => {
    await p.route(/\/api\/v1\/(rehearsal\/|directory)/, async (route) => {
      if (offline && p === page) return route.abort("internetdisconnected");
      const response = await route.fetch({
        url: "http://127.0.0.1:4812" + new URL(route.request().url()).pathname,
      });
      await route.fulfill({ response });
    });
    if (p === page) {
      await p.goto(
        "http://127.0.0.1:4177/explore?q=Music&location=Uppal&date=2099-03-08",
      );
      await p.getByRole("link", { name: "Plan with Vendor/music" }).click();
      await expect(p.getByText(/Selected Vendor/)).toBeVisible();
    } else await p.goto("http://127.0.0.1:4177/my-events");
    await p.getByLabel("Rehearsal account key").fill(key);
    await press(
      p,
      p === page ? "Sign in with offline access (1 hour)" : "Resume account",
    );
    await expect(p.getByText(/^Acting as /)).toBeVisible();
  };
  await login(supplier, vendor);
  for (const [label, value] of [
    ["Service name", "Music"],
    ["Service locality", "Uppal"],
    ["Available date", "2099-03-08"],
    ["Package price", "8200"],
  ]) {
    await supplier.getByLabel(label).fill(value);
  }
  await press(supplier, "Save date for review");
  await press(supplier, "Submit Vendor/music for review");
  await expect(supplier.getByText("Vendor/music · Pending")).toBeVisible();
  await login(reviewer, staff);
  await press(reviewer, "Set Vendor/music to Approved");
  await expect(reviewer.getByText("Vendor/music · Approved")).toBeVisible();
  await login(page, customer);
  await press(page, "Create event");
  await page.getByLabel("Event Name", { exact: true }).fill("Test celebration");
  await page.getByLabel("Date", { exact: true }).fill("2099-03-08");
  await press(page, "Create Event Folder");
  if (await page.getByText("Resume account").isVisible()) {
    await page.getByLabel("Rehearsal account key").fill(customer);
    await press(page, "Sign in with offline access (1 hour)");
  }
  await press(page, /^Link all ceremonies in Test celebration/);
  await press(page, /Edit account plan.*Haldi$/);
  await page.getByLabel("Ceremony notes").fill("Private preparation");
  await press(page, "Add run sheet item");
  await page.getByLabel("timeline 1 title").fill("Set up music");
  await press(page, "Add document reference");
  await page.getByLabel("Document reference 1").fill("Stage plan");
  await page.getByLabel("Allocation vendor").fill("Sound crew");
  await page.getByLabel("Allocation in rupees").fill("1200");
  await press(page, "Add allocation");
  offline = true;
  await press(page, "Save account plan");
  await expect(page.getByText(/Pending sync:/)).toBeVisible();
  const encrypted = await page.evaluate(() =>
    Object.keys(localStorage)
      .filter((k) => k.startsWith("utsav.pending."))
      .map((k) => localStorage.getItem(k)),
  );
  expect(encrypted.length).toBe(1);
  expect(JSON.stringify(encrypted)).not.toContain("Private preparation");
  await page.reload();
  await page.getByLabel("Rehearsal account key").fill(vendor);
  await press(page, "Open saved planner offline");
  await expect(page.getByText(/Cannot unlock saved planner/)).toBeVisible();
  await page.getByLabel("Rehearsal account key").fill(customer);
  await press(page, "Open saved planner offline");
  await expect(page.getByText(/Pending sync:/)).toBeVisible();
  offline = false;
  await expect(page.getByText("Acting as Customer/test")).toBeVisible();
  await expect
    .poll(
      () =>
        page.evaluate(
          () =>
            Object.keys(localStorage).filter((k) =>
              k.startsWith("utsav.pending."),
            ).length,
        ),
      { timeout: 15000 },
    )
    .toBe(0);
  await page.getByLabel("Upload file for Haldi").setInputFiles({
    name: "menu.txt",
    mimeType: "text/plain",
    buffer: Buffer.from("Synthetic menu"),
  });
  await expect(
    page.getByRole("button", { name: "Download menu.txt" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Save account plan" }),
  ).toHaveCount(0);
  await press(page, /Haldi.*Start planning$/);
  await press(page, /Request Vendor\/music$/);
  await expect(page.getByText(/Haldi.*Music/i).first()).toBeVisible();
  await press(supplier, "Refresh status");
  await press(supplier, /Quote .*8200$/);
  await expect(supplier.getByText(/8200.*Current/)).toBeVisible();
  await press(page, "Refresh status");
  await press(page, /Hold Vendor\/music v1 slot 1$/);
  await press(page, /Reserve without payment$/);
  await expect(
    page.getByText("Vendor/music · Reserved · slot 1"),
  ).toBeVisible();
  await press(page, "Leave rehearsal");
  await press(supplier, "Refresh status");
  await press(supplier, /Start service$/);
  await press(supplier, /Complete service$/);
  await expect(
    supplier.getByRole("button", { name: /Complete service$/ }),
  ).toHaveCount(0);
  await expect(supplier.getByText("Loading rehearsal…")).toHaveCount(0);
  const second = await browser.newPage();
  await login(second, customer);
  await expect(
    second.getByRole("button", { name: /Mehndi.*Start planning$/ }),
  ).toBeVisible();
  const download = second.waitForEvent("download");
  await press(second, "Download menu.txt");
  expect((await download).suggestedFilename()).toBe("menu.txt");
  await press(second, "Delete menu.txt");
  await press(second, "Confirm delete menu.txt");
  await expect(
    second.getByRole("button", { name: "Download menu.txt" }),
  ).toHaveCount(0);
  await press(second, /Edit account plan.*Haldi$/);
  await expect(second.getByLabel("Ceremony notes")).toHaveValue(
    "Private preparation",
  );
  await expect(second.getByLabel("timeline 1 title")).toHaveValue(
    "Set up music",
  );
  await expect(second.getByLabel("Document reference 1")).toHaveValue(
    "Stage plan",
  );
  await expect(second.getByText("Sound crew - INR 1200")).toBeVisible();
  await press(second, "Discard planner edits");
  await press(second, /Archive event$/);
  await expect(second.getByText(/Haldi.*Archived$/)).toBeVisible();
  await press(second, "Leave rehearsal");
  const credential = second.getByLabel("Rehearsal account key");
  await credential.fill(customer);
  await press(second, "Generate recovery code");
  const recovery = second.locator("code.break-all");
  const backup = await recovery.innerText();
  await press(second, "I saved it");
  await press(second, "Use recovery code");
  await second.getByLabel("Recovery code", { exact: true }).fill(backup);
  await press(second, "Reset account key");
  const replacement = await recovery.innerText();
  await press(second, "I saved it");
  await credential.fill(replacement);
  await press(second, "Resume account");
  await expect(second.getByText(/Haldi.*Archived$/)).toBeVisible();
  await Promise.all([second.close(), reviewer.close(), supplier.close()]);
});
