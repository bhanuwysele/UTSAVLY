import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Image, View } from "react-native";
import {
  dayStatus,
  isCalendarDate,
  todayInHyderabad,
  type Listing,
} from "@utsavly/shared";
import {
  Button,
  Dialog,
  Notice,
  Screen,
  Surface,
  Typography,
  Chip,
} from "../components/ui";
import { ProfileCalendar } from "../components/ProfileCalendar";
import { VendorActions } from "../components/selection";
import { Summary } from "../components/market";
import { useDirectory } from "../components/directory";
import { images } from "../images";
export default function Vendor() {
  const { id, date, guests } = useLocalSearchParams<{
    id: string;
    date?: string;
    guests?: string;
  }>();
  const { listings } = useDirectory();
  const v = listings.find((item) => item.id === id);
  return (
    <Screen>
      <Button
        variant="quiet"
        onPress={() =>
          router.canGoBack() ? router.back() : router.replace("/explore")
        }
      >
        Back to results
      </Button>
      {v ? (
        <Profile
          key={v.id}
          v={v}
          initial={date || ""}
          guests={Number(guests) || 0}
        />
      ) : (
        <Notice tone="warning">
          Listing unavailable. Return to browse other vendors.
        </Notice>
      )}
    </Screen>
  );
}
function Profile({
  v,
  guests,
  initial,
}: {
  v: Listing;
  guests: number;
  initial: string;
}) {
  const [date, select] = useState(
    isCalendarDate(initial) && initial >= todayInHyderabad() ? initial : "",
  );
  const [section, set] = useState("Overview");
  const [photo, show] = useState<number | null>(null);
  const [choice, choose] = useState(0);
  const gallery = [...new Set([v.coverImage, ...v.gallery])];
  const pkg = v.packages[choice];
  return (
    <>
      <Summary
        vendor={v}
        guests={Number.isSafeInteger(guests) && guests > 0 ? guests : 0}
      />
      <Typography variant="label">
        Sample profile ·{" "}
        {v.verified ? "Verified sample" : "Verification pending"} ·{" "}
        {v.responseTime}
      </Typography>
      <VendorActions vendor={v} />
      <Button
        variant="secondary"
        onPress={() =>
          router.push({
            pathname: "/events",
            params: { vendor: v.id, packageId: pkg?.id },
          })
        }
      >
        Plan with this vendor
      </Button>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
        {["Overview", "Gallery", "Packages", "Availability"].map((name) => (
          <Chip
            key={name}
            selected={section === name}
            onPress={() => set(name)}
          >
            {name}
          </Chip>
        ))}
      </View>
      {section === "Overview" && (
        <>
          <Typography>{v.description}</Typography>
          {v.facilities?.map((f) => (
            <Typography key={f}>✓ {f}</Typography>
          ))}
        </>
      )}
      {section === "Gallery" &&
        gallery.map((src, i) => (
          <Surface key={src}>
            <Image
              source={images[src]}
              accessible={false}
              style={{ width: "100%", height: 180, borderRadius: 14 }}
            />
            <Button variant="quiet" onPress={() => show(i)}>
              {"Open photo " + (i + 1)}
            </Button>
          </Surface>
        ))}
      {photo !== null && (
        <Dialog open title="Photo gallery" onClose={() => show(null)}>
          <Image
            resizeMode="contain"
            source={images[gallery[photo]]}
            accessibilityLabel={v.name + " photo " + (photo + 1)}
            style={{ width: "100%", height: 280 }}
          />
          <Notice>{"Photo " + (photo + 1) + " of " + gallery.length}</Notice>
          <Button
            variant="secondary"
            onPress={() => show((photo + gallery.length - 1) % gallery.length)}
          >
            Previous photo
          </Button>
          <Button onPress={() => show((photo + 1) % gallery.length)}>
            Next photo
          </Button>
        </Dialog>
      )}
      {section === "Packages" && (
        <>
          {v.packages.map((p, i) => (
            <Chip key={p.id} selected={i === choice} onPress={() => choose(i)}>
              {p.name}
            </Chip>
          ))}
          {pkg ? (
            <Surface>
              <Typography variant="title">
                ₹{pkg.price.toLocaleString("en-IN")} {pkg.unit}
              </Typography>
              <Typography>{pkg.summary}</Typography>
              {pkg.deliverables.map((d) => (
                <Typography key={d}>✓ {d}</Typography>
              ))}
              <Typography variant="label">Additional charges</Typography>
              <Typography>
                {v.additionalCharges.join("\n") || "None listed"}
              </Typography>
              <Button variant="secondary" onPress={() => set("Availability")}>
                Check dates
              </Button>
            </Surface>
          ) : (
            <Notice>No packages listed</Notice>
          )}
        </>
      )}
      {section === "Availability" && (
        <ProfileCalendar vendor={v} date={date} select={select} />
      )}
      {date !== "" && section !== "Availability" && (
        <Notice>{date + " · " + dayStatus(v, date)}</Notice>
      )}
    </>
  );
}
