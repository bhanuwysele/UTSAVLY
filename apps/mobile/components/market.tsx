import { Image, View } from "react-native";
import { router } from "expo-router";

import { type Listing, estimate } from "@utsavly/shared";
import { images } from "../images";
import { Button, Typography } from "./ui";
export function Navigation({
  current,
}: {
  current: "Home" | "Browse" | "Saved" | "Compare" | "My events";
}) {
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 4 }}>
      {(["Home", "Browse", "Saved", "Compare", "My events"] as const).map(
        (name) => (
          <Button
            key={name}
            selected={current === name}
            variant={current === name ? "primary" : "quiet"}
            onPress={() => {
              if (current === name) return;
              if (name === "Home") router.navigate("/");
              else if (name === "My events") router.push("/events");
              else if (name === "Compare") router.push("/compare");
              else
                router.push({ pathname: "/explore", params: { mode: name } });
            }}
          >
            {name}
          </Button>
        ),
      )}
    </View>
  );
}
export function Cover({ path }: { path: string }) {
  return (
    <View style={{ width: "100%", aspectRatio: 1.9, maxHeight: 300 }}>
      <Image
        source={images[path]}
        accessible={false}
        style={{ width: "100%", height: "100%", borderRadius: 16 }}
      />
    </View>
  );
}
export function Summary({
  vendor: v,
  guests,
}: {
  vendor: Listing;
  guests: number;
}) {
  return (
    <>
      <Cover path={v.coverImage} />
      <Typography variant="eyebrow">{v.locality}</Typography>
      <Typography variant="title">{v.name}</Typography>
      <Typography>{v.tagline}</Typography>
      <Typography variant="label">
        From ₹{estimate(v, guests).toLocaleString("en-IN")}{" "}
        {guests && v.priceUnit === "per plate"
          ? "for " + guests + " guests"
          : v.priceUnit}{" "}
        · {v.rating}/5
      </Typography>
      {v.capacity && (
        <Typography>
          {v.capacity.min}–{v.capacity.max} guests
        </Typography>
      )}
    </>
  );
}
