import { expect, test } from "vitest";
import {
  priceQuote,
  planningIssue,
  allocateWedding,
  requestIssue,
  quoteState,
} from "../packages/shared/src/planning";
import { listings } from "../apps/api/app/catalog.json";
test("allocate every rupee and reject missing or unsafe fields", () => {
  for (const n of [1, 501, 123457])
    expect(allocateWedding(n).reduce((a, b) => a + b, 0)).toBe(n);
  const draft = {
    name: "Reception",
    date: "2099-02-28",
    guests: 20,
    budget: 0,
    location: "Uppal",
  };
  expect(planningIssue(draft)).toBe("");
  for (const patch of [
    { date: "2099-02-29" },
    { name: " " },
    { guests: 0 },
    { budget: -1 },
    { guests: 1.5 },
  ])
    expect(planningIssue({ ...draft, ...patch })).toBeTruthy();
});
test("itemized quotes reconcile and expired versions cannot be selected", () => {
  const rows = [
    { title: "Hall", quantity: 1, unitPrice: 40000 },
    { title: "Meals", quantity: 150, unitPrice: 300 },
  ];
  expect(priceQuote(rows, 500, 1000)).toBe(84500);
  expect(priceQuote(rows, 0, 999999)).toBeNull();
  expect(priceQuote([], 0, 0)).toBeNull();
  expect(priceQuote([{ ...rows[0], quantity: 0 }], 0, 0)).toBeNull();
  expect(quoteState({ status: "Sent", validUntil: "2000-01-01" })).toBe(
    "Expired",
  );
});
test("request validation checks recipients and blocks duplicates", () => {
  const v = listings[0],
    date = "2099-02-28";
  const req = {
    vendorId: v.id,
    eventDate: date,
    parentEventId: "a",
    subEventId: "b",
    message: "Stage lighting",
    guestCount: 300,
    budget: 70000,
  };
  expect(requestIssue(v, req, [])).toBe("");
  expect(requestIssue(v, req, [req])).toMatch(/already/);
  expect(requestIssue(v, req, [{ ...req, subEventId: "c" }])).toBe("");
  expect(
    requestIssue(
      { ...v, availability: { ...v.availability, blockedDates: [date] } },
      req,
      [],
    ),
  ).toMatch(/blocked/);
  expect(requestIssue(undefined, req, [])).toBeTruthy();
});
