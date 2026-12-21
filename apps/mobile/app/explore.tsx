import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  getOffers,
  matchesOffer,
  getLocalities,
  matchesDiscovery,
  estimate,
} from "@utsavly/shared";
import {
  Button,
  Dialog,
  Notice,
  Screen,
  Surface,
  TextField,
  Typography,
  Chip,
} from "../components/ui";
import { useSaved, VendorActions } from "../components/selection";
import { Navigation, Summary } from "../components/market";
import { useDirectory } from "../components/directory";
const base =
  process.env.EXPO_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:8000/api/v1";
const blank = {
  q: "",
  category: "",
  location: "",
  guests: "",
  budget: "",
  date: "",
  verified: false,
  available: false,
  sort: "Recommended",
};
export default function Explore() {
  const { area, mode } = useLocalSearchParams<{
    area?: string;
    mode?: string;
  }>();
  const saved = mode === "Saved";
  const { ids, error, ready } = useSaved();
  const [limit, show] = useState(6);
  const [f, update] = useState({ ...blank, location: area ?? "" });
  function set(next: typeof blank) {
    update(next);
    show(6);
  }
  const [picker, pick] = useState<"category" | "location" | "sort" | null>(
    null,
  );
  const [expanded, expand] = useState(false);
  const [term, search] = useState("");
  const catalog = useQuery({
    queryKey: ["localities", base],
    queryFn: ({ signal }) => getLocalities(base, signal),
  });
  const guests = Number(f.guests),
    budget = Number(f.budget);
  const today = new Date();
  const min = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
  const invalidDate =
    !!f.date &&
    (!/^\d{4}-\d{2}-\d{2}$/.test(f.date) ||
      f.date < min ||
      !Number.isFinite(Date.parse(f.date)) ||
      new Date(f.date).toISOString().slice(0, 10) !== f.date);
  const invalidNumber = (s: string) =>
    !!s && (!/^[1-9]\d*$/.test(s) || !Number.isSafeInteger(Number(s)));
  const invalid =
    invalidDate || invalidNumber(f.guests) || invalidNumber(f.budget);
  const supply = useQuery({
    queryKey: ["offers", base],
    queryFn: ({ signal }) => getOffers(base, signal),
    retry: false,
    enabled: !saved,
  });
  const offers =
    saved || invalid || supply.isError
      ? []
      : (supply.data ?? []).filter((o) => matchesOffer(o, { ...f, budget }));
  const { listings, categories } = useDirectory();
  const results = listings.filter(
    (v) =>
      (!saved || ids.includes(v.id)) &&
      matchesDiscovery(v, { ...f, guests, budget }),
  );
  if (f.sort === "Rating") results.sort((a, b) => b.rating - a.rating);
  if (f.sort.startsWith("Price"))
    results.sort(
      (a, b) =>
        (estimate(a, guests) - estimate(b, guests)) *
        (f.sort === "Price ↑" ? 1 : -1),
    );
  const options =
    picker === "category"
      ? [{ name: "All services", slug: "" }, ...categories]
      : picker === "location"
        ? ["", ...(catalog.data ?? [])].map((slug) => ({
            slug,
            name: slug || "All Hyderabad",
          }))
        : ["Recommended", "Price ↑", "Price ↓", "Rating"].map((name) => ({
            name,
            slug: name,
          }));
  const choices = options.filter((c) =>
    c.name.toLowerCase().includes(term.trim().toLowerCase()),
  );
  const close = () => {
    pick(null);
    search("");
  };
  return (
    <Screen>
      <Navigation current={saved ? "Saved" : "Browse"} />
      {saved && error && <Notice tone="warning">{error}</Notice>}
      <Typography variant="display">
        {saved ? "Saved vendors" : "Find vendors"}
      </Typography>
      <Typography>
        {saved
          ? "Shortlist stored on this device."
          : "Hyderabad · Sample listings. Confirm dates with the vendor."}
      </Typography>
      <TextField
        label="Search vendors"
        value={f.q}
        onChangeText={(q) => set({ ...f, q })}
        placeholder="Name, service or feature"
      />
      <Button variant="secondary" onPress={() => pick("category")}>
        {categories.find((c) => c.slug === f.category)?.name ?? "All services"}
      </Button>
      <Button variant="secondary" onPress={() => pick("location")}>
        {f.location || "All Hyderabad"}
      </Button>
      <Button variant="quiet" onPress={() => expand(!expanded)}>
        {expanded ? "Hide filters" : "Filters · " + f.sort}
      </Button>
      {expanded && (
        <Surface>
          <TextField
            label="Guests"
            keyboardType="number-pad"
            value={f.guests}
            onChangeText={(guests) => set({ ...f, guests })}
            error={
              invalidNumber(f.guests)
                ? "Enter a positive whole number"
                : undefined
            }
          />
          <TextField
            label="Budget (₹)"
            keyboardType="number-pad"
            value={f.budget}
            onChangeText={(budget) => set({ ...f, budget })}
            hint="Enter guests for per-plate estimates."
            error={
              invalidNumber(f.budget)
                ? "Enter a positive whole number"
                : undefined
            }
          />
          <TextField
            label="Event date"
            placeholder="YYYY-MM-DD"
            value={f.date}
            onChangeText={(date) => set({ ...f, date })}
            error={
              invalidDate
                ? "Enter today or a later date as YYYY-MM-DD"
                : undefined
            }
          />
          <Chip
            selected={f.verified}
            onPress={() => set({ ...f, verified: !f.verified })}
          >
            Verified only
          </Chip>
          <Chip
            selected={f.available}
            onPress={() => set({ ...f, available: !f.available })}
          >
            Available only
          </Chip>
          <Button variant="secondary" onPress={() => pick("sort")}>
            {"Sort · " + f.sort}
          </Button>
        </Surface>
      )}
      <Notice tone={invalid ? "error" : "info"}>
        {invalid
          ? "Check the date and numbers in Filters."
          : results.length + offers.length
            ? results.length +
              offers.length +
              (results.length + offers.length === 1 ? " result" : " results")
            : saved && !ready
              ? "Loading saved vendors…"
              : saved && !ids.length
                ? "Save a vendor from its details to see it here."
                : "No matches. Try another service or area."}
      </Notice>
      <Button variant="quiet" onPress={() => set(blank)}>
        Reset filters
      </Button>
      {!saved && supply.isError && (
        <Button variant="secondary" onPress={() => void supply.refetch()}>
          Retry vendor availability
        </Button>
      )}
      {offers.map((o) => (
        <Surface key={o.vendor + o.day}>
          <Typography>
            {o.service} · {o.vendor}
          </Typography>
          <Typography>
            {o.locality} · {o.day} · INR {o.rupees.toLocaleString("en-IN")}
          </Typography>
          <Button
            onPress={() =>
              router.push({
                pathname: "/events",
                params: { offer: o.vendor, day: o.day },
              })
            }
          >
            {"Plan with " + o.vendor}
          </Button>
        </Surface>
      ))}
      {!invalid &&
        results.slice(0, limit).map((v) => (
          <Surface key={v.id}>
            <Summary vendor={v} guests={guests} />
            <Button
              onPress={() =>
                router.push({
                  pathname: "/vendor",
                  params: { id: v.id, guests: f.guests, date: f.date },
                })
              }
            >
              {"View " + v.name}
            </Button>
            <VendorActions card vendor={v} />
          </Surface>
        ))}
      {!invalid && results.length > limit && (
        <Button variant="secondary" onPress={() => show(limit + 6)}>
          Show more vendors
        </Button>
      )}
      <Dialog
        open={!!picker}
        title={
          picker === "location"
            ? "Locality"
            : picker === "category"
              ? "Service"
              : "Sort by"
        }
        onClose={close}
      >
        {picker !== "sort" && (
          <TextField
            label="Filter choices"
            value={term}
            onChangeText={search}
          />
        )}
        {picker === "location" &&
          !catalog.data?.length &&
          (catalog.isFetching ? (
            <Notice>Loading areas…</Notice>
          ) : (
            <Button onPress={() => void catalog.refetch()}>
              Retry loading areas
            </Button>
          ))}
        {!choices.length && <Notice>No matches</Notice>}
        {picker &&
          choices.map((c) => (
            <Button
              key={c.slug}
              variant={f[picker] === c.slug ? "primary" : "quiet"}
              onPress={() => {
                set({ ...f, [picker]: c.slug });
                close();
              }}
            >
              {c.name}
            </Button>
          ))}
      </Dialog>
    </Screen>
  );
}
