import { backgroundSync } from "../packages/shared/src/offline";
import type { PrivateStore } from "../packages/shared/src/account";
import {
  accountSession,
  type Rehearsal,
} from "../packages/shared/src/rehearsal";
import { rehearse, provisionActors } from "../tests/rehearse";
import { expect, test } from "@playwright/test";

test("Expo search, empty results, clear and accessible directory dialog", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(err.message));
  await page.route("**/api/v1/localities", (route) =>
    route.fulfill({ json: ["Uppal, Hyderabad", "Madhapur, Hyderabad"] }),
  );
  await page.goto("/");
  const input = page.getByLabel("Search localities");
  await input.fill("uPpAl");
  await expect(page.getByText("Uppal", { exact: true })).toBeVisible();
  await expect(page.getByText("Madhapur")).toHaveCount(0);
  await input.fill("nowhere");
  await expect(page.getByText(/No matches/)).toBeVisible();
  await page.getByRole("button", { name: "Clear search" }).click();
  await expect(input).toHaveValue("");
  await expect(page.getByText("Madhapur")).toBeVisible();
  await page.getByRole("button", { name: "About this directory" }).click();
  await expect(page.getByText("Locality coverage")).toBeVisible();
  await page.getByRole("button", { name: "Close", exact: true }).click();
  await expect(page.getByText("Locality coverage")).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );
  expect(errors).toEqual([]);
});
test("Expo distinguishes unavailable, empty and recovered lists", async ({
  page,
}) => {
  let mode = "offline";
  await page.route("**/api/v1/localities", (route) =>
    mode === "offline"
      ? route.fulfill({ status: 503 })
      : route.fulfill({ json: mode === "empty" ? [] : ["Uppal, Hyderabad"] }),
  );
  await page.goto("/");
  await expect(page.getByRole("alert")).toContainText("unavailable");
  mode = "empty";
  await page.getByRole("button", { name: "Retry" }).click();
  await expect(page.getByText(/No localities/)).toBeVisible();
  mode = "online";
  await page.getByRole("button", { name: "Retry" }).click();
  await expect(page.getByText("Uppal", { exact: true })).toBeVisible();
});
test("browse by area, recover from empty results, save and return", async ({
  page,
}) => {
  await page.route("**/api/v1/localities", (r) =>
    r.fulfill({ json: ["Uppal, Hyderabad", "Madhapur, Hyderabad"] }),
  );
  await page.goto("/");
  const press = async (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Find vendors", exact: true }),
  ).toBeInViewport();
  await press("Uppal");
  await press("All services");
  await press("Function Halls");
  const field = page.getByLabel("Search vendors");
  await field.fill("nowhere");
  await expect(page.getByText(/No matches. Try another/)).toBeVisible();
  await field.fill("grand");
  await press("View Sri Sai Grand Function Hall");
  await press("Save vendor");
  await press("Back to results");
  await expect(field).toHaveValue("grand");
  await press("Saved");
  await expect(page.getByText("Saved vendors")).toBeVisible();
  await press("View Sri Sai Grand Function Hall");
  await press("Remove from saved");
  await press("Back to results");
  await expect(page.getByText(/Save a vendor from/)).toBeVisible();
});
test("mobile profile, calendar, package comparison and local persistence", async ({
  page,
}) => {
  test.setTimeout(90000);
  await page.route("**/api/v1/localities", (r) =>
    r.fulfill({ json: ["Uppal, Hyderabad"] }),
  );
  await page.goto("/");
  const press = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  await press("Uppal");
  await press("View Sri Sai Grand Function Hall");
  await press("Gallery");
  await press("Open photo 1");
  await press("Next photo");
  await expect(page.getByText("Photo 2 of 4")).toBeVisible();
  await press("Close");
  await press("Packages");
  await press("Grand Wedding Full Day (Up to 850 Guests)");
  await expect(page.getByText(/per event \(24 hrs\)/)).toBeVisible();
  await press("Check dates");
  await press("18 January 2027, Blocked");
  await expect(page.getByText("2027-01-18 · Blocked")).toBeVisible();
  await press("Next month");
  await press("21 February 2027, Available");
  await press("Save vendor");
  await press("Add to comparison");
  await press("Compare vendors (1)");
  await press("Add Uppal Royal Gardens & Function Plaza");
  await expect(
    page.getByRole("button", { name: "Remove", exact: true }),
  ).toHaveCount(2);
  await press("Choose comparison date");
  await press("18 January 2027, Blocked");
  await expect(
    page.getByText("Blocked", { exact: true }).first(),
  ).toBeVisible();
  await page.goto("/");
  await press("Saved");
  await expect(
    page.getByText("Sri Sai Grand Function Hall", { exact: true }),
  ).toBeVisible();
  await press("Compare");
  await expect(
    page.getByRole("button", { name: "Remove", exact: true }),
  ).toHaveCount(2);
  await press("Clear comparison");
  await expect(page.getByText(/Select up to three/)).toBeVisible();
});
test("plan ceremonies and revise a local quote across reload", async ({
  page,
}) => {
  test.setTimeout(90000);
  await page.route("**/api/v1/localities", (r) =>
    r.fulfill({ json: ["Uppal, Hyderabad"] }),
  );
  const press = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  const fill = (name: string, v: string) =>
    page.getByLabel(name, { exact: true }).fill(v);
  await page.goto("/");
  await press("My events");
  await rehearse(page);
  await press("Create event");
  await fill("Event name", "Sample wedding");
  await fill("Date", "2099-03-08");
  await press("Save event");
  await press("Add ceremony");
  await fill("Ceremony name", "Dinner");
  await press("Create ceremony");
  await fill("Task", "Welcome guests");
  await press("Add task");
  await press("Complete");
  await press("Enquiries");
  await press("New enquiry");
  await fill("Find a vendor", "Sri Sai");
  await press("Sri Sai Grand Function Hall");
  await fill("What do you need?", "Stage lighting");
  await press("Send sample enquiry");
  await press("Simulate vendor quote");
  await fill("Discount", "1000");
  await press("Save sample quote");
  await fill("Follow-up message", "Include chairs");
  await press("Request revision");
  await press("Simulate vendor quote");
  await press("Save sample quote");
  await press("Use in budget");
  await expect(page.getByText(/77,000 planned/)).toBeVisible();
  await page.goto("/");
  await press("My events");
  await press("Dinner");
  await expect(page.getByText("1 of 1 completed")).toBeVisible();
  await press("Enquiries");
  await expect(page.getByText(/Version 2/)).toBeVisible();
  await expect(page.getByText(/Superseded/)).toBeVisible();
});

test("Expo and web exchange planner edits and preserve an offline conflict", async ({
  page,
  browser,
}) => {
  test.setTimeout(150000);
  let offline = false;
  const [key] = provisionActors();
  const login = async (p: typeof page) => {
    await p.route("**/api/v1/localities", (r) =>
      r.fulfill({ json: ["Uppal, Hyderabad"] }),
    );
    await p.route("**/api/v1/rehearsal/*", async (r) => {
      if (offline && p === page) return r.abort("internetdisconnected");
      const response = await r.fetch({
        url: "http://127.0.0.1:4812" + new URL(r.request().url()).pathname,
      });
      await r.fulfill({ response });
    });
    if (p === page) {
      await p.goto("http://127.0.0.1:4181/");
      await p.getByRole("button", { name: "My events", exact: true }).click();
    } else await p.goto("http://127.0.0.1:4177/my-events");
    await p.getByLabel("Rehearsal account key").fill(key);
    await p.getByRole("button", { name: "Resume account" }).click();
    await expect(p.getByText("Acting as Customer/test")).toBeVisible();
  };
  await login(page);
  const press = async (name: string | RegExp) =>
    page.getByRole("button", { name, exact: true }).click();
  await press("Create event");
  await page.getByLabel("Event name", { exact: true }).fill("Account wedding");
  await page.getByLabel("Date", { exact: true }).fill("2099-03-08");
  await press("Save event");
  await press("Link all ceremonies in Account wedding");
  await press(/Edit account plan.*Haldi$/);
  await page.getByLabel("Ceremony notes").fill("Prepare flowers");
  await press("Add account task");
  await page.getByLabel("tasks 1 title").fill("Check stage");
  await press("Save account plan");
  await expect(
    page.getByRole("button", { name: "Save account plan" }),
  ).toHaveCount(0);
  const other = await browser.newPage({
    viewport: { width: 320, height: 740 },
  });
  await login(other);
  await other
    .getByRole("button", { name: /Edit account plan.*Haldi$/ })
    .click();
  await expect(other.getByLabel("Ceremony notes")).toHaveValue(
    "Prepare flowers",
  );
  await expect(other.getByLabel("tasks 1 title")).toHaveValue("Check stage");
  const webPress = async (name: string | RegExp) =>
    other.getByRole("button", { name, exact: true }).click();
  await press(/Edit account plan.*Haldi$/);
  offline = true;
  await page.getByLabel("Ceremony notes").fill("Offline flowers");
  await press("Save account plan");
  await expect(page.getByText(/Pending sync:/)).toBeVisible();
  await other.getByLabel("Ceremony notes").fill("Web flowers");
  await webPress("Save account plan");
  await expect
    .poll(() =>
      other.evaluate(
        () =>
          Object.keys(localStorage).filter((k) =>
            k.startsWith("utsav.pending."),
          ).length,
      ),
    )
    .toBe(0);
  offline = false;
  await expect(page.getByText(/Pending edit conflicts/)).toBeVisible({
    timeout: 20000,
  });
  await press("Review pending edit");
  await expect(page.getByLabel("Ceremony notes")).toHaveValue(
    "Offline flowers",
  );
  await press("Discard pending edit");
  await press("Refresh status");
  await press(/Edit account plan.*Haldi$/);
  await expect(page.getByLabel("Ceremony notes")).toHaveValue("Web flowers");
  await expect(page.getByLabel("tasks 1 title")).toHaveValue("Check stage");
  await press("Discard planner edits");
  await replayAfterInterruptedCleanup(key);
  await press("Refresh status");
  await press(/Edit account plan.*Haldi$/);
  await expect(page.getByLabel("Ceremony notes")).toHaveValue("Worker flowers");
  await other.close();
});

// Run the real headless worker against the journey API. Only device storage is simulated.
async function replayAfterInterruptedCleanup(credential: string) {
  const api = "http://127.0.0.1:4812/api/v1";
  async function signIn() {
    let state: Rehearsal = {};
    await accountSession(api, credential, (next) => {
      state = next;
    });
    return state;
  }
  const state = await signIn();
  const plan = state.plans?.find((item) => item.name === "Haldi");
  if (!plan) throw Error("Expected a synced ceremony");
  const expires = Date.now() + 60000;
  const grant = { api, expires, key: "synthetic" };
  const id = "utsav.pending." + state.queueId + ".1";
  const records = new Map([
    ["utsav.offline", JSON.stringify({ api, expires, state })],
    [
      id,
      JSON.stringify({
        version: state.version,
        plan: {
          ...plan,
          planner: { ...plan.planner, notes: "Worker flowers" },
        },
      }),
    ],
  ]);
  let first = true;
  const store: PrivateStore = {
    keys: async () => [...records.keys()],
    uuid: () => id,
    read: async (key) => records.get(key) ?? null,
    write: async (key, _, value) => {
      records.set(key, value);
    },
    remove: async (key) => {
      if (first) {
        first = false;
        throw Error("Interrupted cleanup");
      }
      records.delete(key);
    },
  };
  await expect(backgroundSync(store, grant)).rejects.toThrow(
    "Interrupted cleanup",
  );
  expect(await backgroundSync(store, grant)).toBe(true);
  expect(records.has(id)).toBe(false);
  const latest = (await signIn()).plans?.find((item) => item.ref === plan.ref);
  expect(latest?.revision).toBe(plan.revision + 1);
  expect(latest?.planner.notes).toBe("Worker flowers");
}
