import { Check, X, HelpCircle } from "lucide-react";
import { useState } from "react";
import {
  calendarDays,
  calendarStart,
  dayStatus,
  monthLabel,
  shiftMonth,
  todayInHyderabad,
  type Listing,
} from "@utsavly/shared";
import { Button } from "./ui/controls";
export function VendorCalendar({
  vendor,
  date,
  select,
}: {
  vendor: Listing;
  date: string;
  select: (date: string) => void;
}) {
  const [month, set] = useState(() => calendarStart(vendor, date));
  const today = todayInHyderabad();
  return (
    <section aria-label="Availability calendar" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button
          variant="quiet"
          aria-label="Previous month"
          disabled={month <= today.slice(0, 7)}
          onClick={() => set(shiftMonth(month, -1))}
        >
          ←
        </Button>
        <h3 aria-live="polite" className="font-semibold">
          {monthLabel(month)}
        </h3>
        <Button
          variant="quiet"
          aria-label="Next month"
          onClick={() => set(shiftMonth(month, 1))}
        >
          →
        </Button>
      </div>
      <div className="grid grid-cols-7 gap-0.5 sm:gap-2 text-center text-xs">
        {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
          <span key={d}>{d}</span>
        ))}
        {calendarDays(month).map(({ day, number, weekday }) => {
          const state = dayStatus(vendor, day);
          const Icon =
            state === "Available"
              ? Check
              : state === "Blocked"
                ? X
                : HelpCircle;
          return (
            <button
              type="button"
              key={day}
              disabled={day < today}
              aria-label={number + " " + monthLabel(month) + ", " + state}
              aria-pressed={date === day}
              onClick={() => select(day)}
              style={{ gridColumnStart: weekday + 1 }}
              className={
                "min-h-11 rounded-lg disabled:opacity-50 " +
                (date === day
                  ? "bg-berry text-white"
                  : state === "Available"
                    ? "bg-emerald-50 text-emerald-900"
                    : state === "Blocked"
                      ? "bg-rose-50 text-rose-900"
                      : "bg-cream")
              }
            >
              {number}
              <Icon aria-hidden="true" className="mx-auto h-3 w-3" />
            </button>
          );
        })}
      </div>
      <p className="text-xs">✓ Available · × Blocked · ? Unconfirmed</p>
      <p role="status" className="text-sm font-semibold">
        {date
          ? date + " · " + dayStatus(vendor, date)
          : "Select a date to check the sample calendar."}
      </p>
      {date && (
        <Button variant="quiet" onClick={() => select("")}>
          Clear date
        </Button>
      )}
    </section>
  );
}
