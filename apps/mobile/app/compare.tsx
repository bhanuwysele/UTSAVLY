import { useState } from "react";
import { ScrollView, View } from "react-native";
import { router } from "expo-router";
import { dayStatus, theme } from "@utsavly/shared";
import { Button, Notice, Screen, Typography, Dialog } from "../components/ui";
import { ProfileCalendar } from "../components/ProfileCalendar";
import { Navigation, Cover } from "../components/market";
import { useSaved } from "../components/selection";
import { useDirectory } from "../components/directory";
export default function Compare() {
  const { compared, change, clear, ready, error } = useSaved();
  const { listings } = useDirectory();
  const vendors = compared.flatMap((id) => listings.filter((v) => v.id === id));
  const [choices, set] = useState<Record<string, number>>({});
  const [date, select] = useState("");
  const [picker, open] = useState(false);
  const options = listings.filter(
    (v) => v.category === vendors[0]?.category && !compared.includes(v.id),
  );
  const rows = [
    "Vendor",
    "Starting price",
    "Rating",
    "Capacity",
    "Availability",
    "Package",
    "Package rate",
    "Deliverables",
    "Additional charges",
    "Response time",
  ] as const;
  return (
    <Screen>
      <Navigation current="Compare" />
      <Typography variant="display">Compare vendors</Typography>
      {!!error && <Notice tone="warning">{error}</Notice>}
      {!ready ? (
        <Notice>Loading comparison…</Notice>
      ) : !vendors.length ? (
        <>
          <Notice>Select up to three vendors offering the same service.</Notice>
          <Button onPress={() => router.push("/explore")}>
            Browse vendors
          </Button>
        </>
      ) : (
        <>
          <Typography>
            Swipe across to compare sample rates. Check the price unit for each
            package.
          </Typography>
          <Button variant="secondary" onPress={() => open(true)}>
            {date || "Choose comparison date"}
          </Button>
          <Dialog
            open={picker}
            title="First vendor’s calendar"
            onClose={() => open(false)}
          >
            <ProfileCalendar
              vendor={vendors[0]}
              date={date}
              select={(day) => {
                select(day);
                open(false);
              }}
            />
          </Dialog>
          <ScrollView horizontal>
            <View>
              {rows.map((row) => (
                <View
                  key={row}
                  style={{
                    gap: 8,
                    paddingVertical: 12,
                    borderBottomWidth: 1,
                    borderColor: theme.color.border,
                  }}
                >
                  <Typography variant="label">{row}</Typography>
                  <View style={{ flexDirection: "row", gap: 12 }}>
                    {vendors.map((v) => {
                      const index = choices[v.id] ?? 0,
                        pkg = v.packages[index];
                      const values = {
                        "Starting price":
                          "₹" +
                          v.startingPrice.toLocaleString("en-IN") +
                          " " +
                          v.priceUnit,
                        Rating: v.rating + "/5",
                        Capacity: v.capacity
                          ? v.capacity.min + "–" + v.capacity.max + " guests"
                          : "Not listed",
                        Availability: date
                          ? dayStatus(v, date)
                          : v.availability.status,
                        "Package rate": pkg
                          ? "₹" +
                            pkg.price.toLocaleString("en-IN") +
                            " " +
                            pkg.unit
                          : "None listed",
                        Deliverables:
                          pkg?.deliverables.join("\n") || "None listed",
                        "Additional charges":
                          v.additionalCharges.join("\n") || "None listed",
                        "Response time": v.responseTime,
                      };
                      return (
                        <View key={v.id} style={{ width: 180, gap: 8 }}>
                          {row === "Vendor" ? (
                            <>
                              <Cover path={v.coverImage} />
                              <Typography variant="title">{v.name}</Typography>
                              <Typography>{v.locality}</Typography>
                              <Button
                                variant="secondary"
                                onPress={() =>
                                  router.push({
                                    pathname: "/vendor",
                                    params: { id: v.id, date },
                                  })
                                }
                              >
                                View profile
                              </Button>
                              <Button
                                variant="quiet"
                                onPress={() => change(v.id, "compared")}
                              >
                                Remove
                              </Button>
                            </>
                          ) : row === "Package" ? (
                            <>
                              <Typography>
                                {pkg?.name || "No package"}
                              </Typography>
                              {v.packages.length > 1 && (
                                <Button
                                  variant="secondary"
                                  onPress={() =>
                                    set({
                                      ...choices,
                                      [v.id]: (index + 1) % v.packages.length,
                                    })
                                  }
                                >
                                  Next package
                                </Button>
                              )}
                            </>
                          ) : (
                            <Typography>{values[row]}</Typography>
                          )}
                        </View>
                      );
                    })}
                  </View>
                </View>
              ))}
            </View>
          </ScrollView>
          {vendors.length < 3 &&
            (options.length ? (
              options.map((v) => (
                <Button
                  key={v.id}
                  variant="secondary"
                  onPress={() => change(v.id, "compared")}
                >
                  {"Add " + v.name}
                </Button>
              ))
            ) : (
              <Notice>No other samples offer this service.</Notice>
            ))}
          <Button variant="quiet" onPress={clear}>
            Clear comparison
          </Button>
        </>
      )}
    </Screen>
  );
}
