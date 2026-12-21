import { expect, test } from "vitest";
import { INITIAL_VENDORS } from "../apps/web/src/data/vendors";
import { SERVICE_CATEGORIES } from "../apps/web/src/data/categories";
import {
  matchesDiscovery,
  estimate,
  projectListing,
} from "../packages/shared/src/discovery";
import catalog from "../apps/api/app/catalog.json";
test("mobile discovery contains only approved public sample fields and every category", () => {
  expect(catalog.listings).toEqual(
    INITIAL_VENDORS.filter((v) => v.verificationStatus === "approved").map(
      projectListing,
    ),
  );
  expect(catalog.categories).toEqual(
    SERVICE_CATEGORIES.map(({ slug, name }) => ({ slug, name })),
  );
});
test("discovery combines coverage, capacity, category, date, price and text", () => {
  const v = INITIAL_VENDORS[0];
  const f = {
    location: v.locality,
    category: v.category,
    date: v.availability.availableDates[0],
    guests: 300,
    budget: v.startingPrice,
    q: "grand",
  };
  expect(matchesDiscovery(v, f)).toBe(true);
  for (const change of [
    { location: "Madhapur, Hyderabad" },
    { guests: 900 },
    { budget: 1 },
    { category: "catering" },
    { q: "nowhere" },
    { date: v.availability.blockedDates[0] },
  ])
    expect(matchesDiscovery(v, { ...f, ...change })).toBe(false);
  expect(matchesDiscovery({ ...v, verificationStatus: "pending" }, {})).toBe(
    false,
  );
  expect(matchesDiscovery(v, { date: "2099-01-01", available: true })).toBe(
    false,
  );
  const meal = INITIAL_VENDORS.find((v) => v.priceUnit === "per plate")!;
  expect(estimate(meal, 125)).toBe(meal.startingPrice * 125);
  expect(
    matchesDiscovery(meal, {
      guests: 125,
      budget: meal.startingPrice * 125 - 1,
    }),
  ).toBe(false);
});

import {
  assignmentIssue,
  matchesOffer,
} from "../packages/shared/src/rehearsal";

test("account discovery and allocations reject mismatches", () => {
  const offer = {
    vendor: "Vendor/music",
    service: "Music",
    locality: "Uppal",
    rupees: 8200,
    day: "2099-03-08",
  };
  const filters = {
    location: "Uppal, Hyderabad",
    q: "music",
    category: "music",
    date: offer.day,
    budget: 8200,
    verified: false,
    available: true,
  };
  expect(matchesOffer(offer, filters)).toBe(true);
  for (const change of [
    { location: "Amberpet" },
    { category: "food" },
    { date: "2099-03-09" },
    { budget: 8199 },
    { q: "cakes" },
  ])
    expect(matchesOffer(offer, { ...filters, ...change })).toBe(false);
  expect(assignmentIssue({ Music: 1 }, " music ", "12")).toBeTruthy();
  expect(assignmentIssue({}, "Music", "-20")).toBeTruthy();
  expect(assignmentIssue({}, "Music", "1200")).toBe("");
});
