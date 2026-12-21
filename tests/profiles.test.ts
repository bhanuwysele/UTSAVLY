import { expect, test } from "vitest";
import {
  calendarDays,
  dayStatus,
  comparisonIssue,
  restoreSelection,
  shiftMonth,
} from "../packages/shared/src/profiles";
import { listings } from "../apps/api/app/catalog.json";
test("calendar respects leap years, month boundaries and blocked dates", () => {
  expect(calendarDays("2028-02")).toHaveLength(29);
  expect(shiftMonth("2026-12", 1)).toBe("2027-01");
  expect(shiftMonth("2027-01", -1)).toBe("2026-12");
  const v = listings[0];
  expect(dayStatus(v, "2027-01-24")).toBe("Available");
  expect(dayStatus(v, "2027-01-18")).toBe("Blocked");
  expect(dayStatus(v, "2027-01-19")).toBe("Unconfirmed");
  expect(
    dayStatus(
      {
        ...v,
        availability: { ...v.availability, blockedDates: ["2027-01-24"] },
      },
      "2027-01-24",
    ),
  ).toBe("Blocked");
});
test("restore approved unique selections, preserving first category and limit", () => {
  const [a, b, c, d] = listings;
  const pending = { ...a, id: "pending", verificationStatus: "pending" };
  const ids = ["gone", pending.id, a.id, a.id, d.id, b.id, c.id];
  expect(restoreSelection([...listings, pending], ids, true)).toEqual([
    a.id,
    b.id,
    c.id,
  ]);
  expect(restoreSelection(listings, ids, false)).toEqual([
    a.id,
    d.id,
    b.id,
    c.id,
  ]);
  expect(comparisonIssue([a], d)).toMatch(/same service/);
  expect(comparisonIssue([a, b, c], { ...a, id: "four" })).toMatch(/three/);
  expect(comparisonIssue([a, b, c], a)).toBe("");
});
test("all public profiles have photos, deliverables and explicit price units", () => {
  for (const listing of listings) {
    expect(listing.gallery.length).toBeGreaterThan(0);
    expect(listing.packages.length).toBeGreaterThan(0);
    for (const p of listing.packages) {
      expect(p.unit).toBeTruthy();
      expect(p.deliverables.length).toBeGreaterThan(0);
    }
  }
});
