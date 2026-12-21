import type { Listing } from "./discovery";
export function dayStatus(v: Listing, day: string) {
  if (v.availability.blockedDates.includes(day)) return "Blocked";
  return v.availability.availableDates.includes(day)
    ? "Available"
    : "Unconfirmed";
}
export function todayInHyderabad() {
  return new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);
}
export function isCalendarDate(value: string) {
  return (
    /^\d{4}-\d\d-\d\d$/.test(value) &&
    Number.isFinite(Date.parse(value)) &&
    new Date(value).toISOString().slice(0, 10) === value
  );
}
export function calendarStart(v: Listing, date: string) {
  const today = todayInHyderabad();
  return (
    isCalendarDate(date) && date >= today
      ? date
      : ([...v.availability.availableDates, ...v.availability.blockedDates]
          .filter((d) => d >= today && isCalendarDate(d))
          .sort()[0] ?? today)
  ).slice(0, 7);
}
export function shiftMonth(month: string, delta: number) {
  const d = new Date(month + "-01T00:00:00Z");
  d.setUTCMonth(d.getUTCMonth() + delta);
  return d.toISOString().slice(0, 7);
}
export function monthLabel(month: string) {
  return new Date(month + "-01T00:00:00Z").toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}
export function calendarDays(month: string) {
  const first = new Date(month + "-01T00:00:00Z");
  const last = new Date(first);
  last.setUTCMonth(last.getUTCMonth() + 1, 0);
  return Array.from({ length: last.getUTCDate() }, (_, i) => ({
    day: month + "-" + String(i + 1).padStart(2, "0"),
    number: i + 1,
    weekday: (first.getUTCDay() + i) % 7,
  }));
}
export function comparisonIssue(selected: Listing[], vendor: Listing) {
  if (selected.some((v) => v.id === vendor.id)) return "";
  if (selected.length && selected[0].category !== vendor.category)
    return "Choose the same service or clear your current comparison first.";
  return selected.length >= 3
    ? "Compare up to three vendors. Remove one before adding another."
    : "";
}
export function restoreSelection(
  list: Listing[],
  ids: unknown,
  compare: boolean,
) {
  const result: Listing[] = [];
  if (Array.isArray(ids))
    for (const id of new Set(ids)) {
      const v = list.find(
        (item) => item.id === id && item.verificationStatus === "approved",
      );
      if (v && (!compare || !comparisonIssue(result, v))) result.push(v);
    }
  return result.map((v) => v.id);
}
