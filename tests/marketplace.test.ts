/// <reference types="node" />
import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { SERVICE_CATEGORIES } from "../apps/web/src/data/categories";
import { HYDERABAD_LOCALITIES } from "../apps/web/src/data/brand";
import { INITIAL_VENDORS } from "../apps/web/src/data/vendors";

test("Hyderabad scope matches every category and locality without inflating supply", () => {
  const rows = readFileSync("docs/Hyderabad-coverage.csv", "utf8")
    .trim()
    .split(/\r?\n/)
    .map((line) => line.split(","));
  const cities = HYDERABAD_LOCALITIES.map((name) =>
    name.replace(", Hyderabad", ""),
  );
  expect(new Set(cities).size).toBe(12);
  expect(rows[0].slice(4)).toEqual(cities);
  expect(rows.slice(1).map((row) => row[0])).toEqual(
    SERVICE_CATEGORIES.map((c) => c.slug),
  );
  expect(new Set(rows.slice(1).map((row) => row[0])).size).toBe(33);
  for (const [slug, unit, resource, scope, ...counts] of rows.slice(1)) {
    expect(unit && resource && scope).toBeTruthy();
    const vendors = INITIAL_VENDORS.filter(
      (v) => v.verificationStatus === "approved" && v.category === slug,
    );
    expect(counts.map(Number)).toEqual(
      HYDERABAD_LOCALITIES.map(
        (name) => vendors.filter((v) => v.locality === name).length,
      ),
    );
    expect(counts.reduce((n, v) => n + Number(v), 0)).toBe(vendors.length);
  }
});
