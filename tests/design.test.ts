import { expect, test } from "vitest";
import {
  theme,
  formatINR,
  formatCompactINR,
  formatShortDate,
} from "../packages/shared/src";
function luminance(hex: string) {
  const [r, g, b] = hex
    .slice(1)
    .match(/../g)!
    .map((pair) => parseInt(pair, 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return r * 0.2126 + g * 0.7152 + b * 0.0722;
}
test("readable text on both surfaces and all action states", () => {
  const c = theme.color;
  for (const paper of [c.canvas, c.surface]) {
    for (const ink of [
      c.text,
      c.muted,
      c.action,
      c.error,
      c.success,
      c.warning,
    ]) {
      expect(
        (luminance(paper) + 0.05) / (luminance(ink) + 0.05),
      ).toBeGreaterThanOrEqual(4.5);
    }
    expect(
      (luminance(paper) + 0.05) / (luminance(c.control) + 0.05),
    ).toBeGreaterThanOrEqual(3);
  }
  for (const bg of [c.action, c.hover, c.bright])
    expect(
      (luminance(c.onAction) + 0.05) / (luminance(bg) + 0.05),
    ).toBeGreaterThanOrEqual(4.5);
  expect(theme.size.target).toBeGreaterThanOrEqual(48);
});
test("whole rupee display and Hyderabad calendar dates agree on both clients", () => {
  expect(formatINR(125000)).toBe("₹1,25,000");
  expect(formatCompactINR(150000)).toBe("₹1.5 Lakh");
  expect(formatShortDate("")).toBe("Flexible Date");
  expect(formatShortDate("2027-01-01")).toBe(
    formatShortDate("2026-12-31T19:00:00Z"),
  );
});
