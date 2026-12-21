import { useState } from "react";
import { View, Pressable, ScrollView } from "react-native";
import {
  calendarDays,
  calendarStart,
  dayStatus,
  monthLabel,
  shiftMonth,
  todayInHyderabad,
  theme,
  type Listing,
} from "@utsavly/shared";
import { Typography, Button, Notice } from "./ui";
export function ProfileCalendar({
  vendor,
  date,
  select,
}: {
  vendor: Listing;
  date: string;
  select: (value: string) => void;
}) {
  const [month, set] = useState(() => calendarStart(vendor, date));
  const today = todayInHyderabad();
  const { color } = theme;
  return (
    <>
      <Typography variant="title">{monthLabel(month)}</Typography>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
        <Button
          variant="secondary"
          disabled={month <= today.slice(0, 7)}
          onPress={() => set(shiftMonth(month, -1))}
        >
          Previous month
        </Button>
        <Button variant="secondary" onPress={() => set(shiftMonth(month, 1))}>
          Next month
        </Button>
      </View>
      <ScrollView horizontal>
        <View style={{ width: 308, flexDirection: "row", flexWrap: "wrap" }}>
          {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
            <Typography
              key={d}
              variant="label"
              style={{ width: 44, textAlign: "center" }}
            >
              {d}
            </Typography>
          ))}
          {calendarDays(month).map(({ day, weekday, number }) => {
            const status = dayStatus(vendor, day),
              active = day === date,
              past = day < today;
            return (
              <Pressable
                key={day}
                accessibilityRole="button"
                accessibilityLabel={
                  number + " " + monthLabel(month) + ", " + status
                }
                accessibilityState={{ selected: active, disabled: past }}
                disabled={past}
                onPress={() => select(day)}
                style={{
                  width: 44,
                  minHeight: 54,
                  marginLeft: number === 1 ? weekday * 44 : 0,
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: 12,
                  backgroundColor: active ? color.action : color.canvas,
                  opacity: past ? 0.45 : 1,
                }}
              >
                <Typography
                  style={{
                    color: active ? "white" : color.text,
                    textAlign: "center",
                  }}
                >
                  {number}
                  {"\n"}
                  {status === "Available"
                    ? "✓"
                    : status === "Blocked"
                      ? "×"
                      : "?"}
                </Typography>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
      <Typography variant="label">
        ✓ Available · × Blocked · ? Unconfirmed
      </Typography>
      <Notice>
        {date
          ? date + " · " + dayStatus(vendor, date)
          : "Select a date. Sample availability must be confirmed with the vendor."}
      </Notice>
      {date !== "" && (
        <Button variant="quiet" onPress={() => select("")}>
          Clear date
        </Button>
      )}
    </>
  );
}
