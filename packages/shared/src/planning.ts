import { isCalendarDate, todayInHyderabad } from "./profiles";
import type { Listing } from "./discovery";

export function allocateWedding(total: number) {
  const share = Math.round(total * 0.12);
  return [share, share, total - 2 * share];
}
export function planningIssue(d: {
  name: string;
  location: string;
  date: string;
  guests: number;
  budget: number;
}) {
  if (!d.name.trim() || !d.location.trim()) return "Enter a name and locality.";
  if (!isCalendarDate(d.date) || d.date < todayInHyderabad())
    return "Choose today or a later date (YYYY-MM-DD).";
  if (!Number.isSafeInteger(d.guests) || d.guests < 1)
    return "Enter a positive whole guest count.";
  if (!Number.isSafeInteger(d.budget) || d.budget < 0)
    return "Use a non-negative budget in whole rupees.";
  return "";
}
export interface RequestScope {
  vendorId: string;
  parentEventId?: string;
  subEventId?: string;
  message: string;
  eventDate: string;
  guestCount: number;
  budget: number;
  status?: string;
}
export function requestIssue(
  v: Listing | undefined,
  r: RequestScope,
  existing: RequestScope[],
) {
  if (!v || v.verificationStatus !== "approved" || v.id !== r.vendorId)
    return "This vendor is unavailable.";
  if (!r.message.trim()) return "Describe what you need.";
  const error = planningIssue({
    name: v.name,
    location: v.locality,
    date: r.eventDate,
    guests: r.guestCount,
    budget: r.budget,
  });
  if (error) return error;
  if (v.availability.blockedDates.includes(r.eventDate))
    return "This date is blocked. Choose another date.";
  if (
    existing.some(
      (e) =>
        e.status !== "Declined" &&
        e.vendorId === r.vendorId &&
        e.parentEventId === r.parentEventId &&
        e.subEventId === r.subEventId &&
        e.eventDate === r.eventDate &&
        e.message.trim() === r.message.trim() &&
        e.budget === r.budget &&
        e.guestCount === r.guestCount,
    )
  )
    return "This request already exists. Open the conversation to follow up.";
  return "";
}
export interface PriceLine {
  title: string;
  quantity: number;
  unitPrice: number;
}
export function priceQuote(rows: PriceLine[], fees: number, discount: number) {
  if (
    !rows.length ||
    rows.some(
      (r) =>
        !r.title.trim() ||
        !Number.isSafeInteger(r.quantity) ||
        r.quantity < 1 ||
        !Number.isSafeInteger(r.unitPrice) ||
        r.unitPrice < 0,
    ) ||
    ![fees, discount].every((n) => Number.isSafeInteger(n) && n >= 0)
  )
    return null;
  const sum = rows.reduce((a, r) => a + r.quantity * r.unitPrice, fees);
  return Number.isSafeInteger(sum) && sum > discount ? sum - discount : null;
}
export function quoteState(q: { status: string; validUntil: string }) {
  return q.status === "Sent" &&
    (!isCalendarDate(q.validUntil) || q.validUntil < todayInHyderabad())
    ? "Expired"
    : q.status;
}
export function firstLine(v: Listing, guests: number) {
  return {
    title: v.name + " · " + v.priceUnit,
    quantity: v.priceUnit === "per plate" ? guests : 1,
    unitPrice: v.startingPrice,
  };
}
export function expiryDate() {
  const d = new Date(todayInHyderabad());
  d.setUTCDate(d.getUTCDate() + 7);
  return d.toISOString().slice(0, 10);
}
export type QuoteDraft = {
  items: PriceLine[];
  additionalCharges: number;
  discount: number;
  validUntil: string;
  notes: string;
};
export function draftIssue(draft: QuoteDraft) {
  if (priceQuote(draft.items, draft.additionalCharges, draft.discount) === null)
    return "Check item names, quantities and whole rupee amounts. Total must be positive.";
  if (
    !isCalendarDate(draft.validUntil) ||
    draft.validUntil < todayInHyderabad()
  )
    return "Enter a valid expiry date from today onwards.";
  return "";
}
export const occasionTypes = [
  "Wedding",
  "Engagement",
  "Reception",
  "Haldi & Mehndi",
  "Sangeet",
  "Birthday",
  "Anniversary",
  "Housewarming",
  "Baby Shower",
  "Naming Ceremony",
  "Seemantham",
  "Religious Puja",
  "Festival Celebration",
  "Graduation / Convocation",
  "Corporate Function",
  "Product Launch",
  "Private Party",
  "Concert / Public Show",
  "Other Celebration",
] as const;
