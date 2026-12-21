import { router } from "expo-router";
import { Navigation, Cover } from "../components/market";
import { getLocalities } from "@utsavly/shared";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

import {
  Button,
  Dialog,
  Notice,
  Screen,
  Surface,
  TextField,
  Typography,
} from "../components/ui";

const base =
  process.env.EXPO_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:8000/api/v1";
export default function IndexScreen() {
  const [query, setQuery] = useState("");
  const [info, setInfo] = useState(false);
  const { data, isError, isFetching, refetch } = useQuery({
    queryKey: ["localities", base],
    queryFn: ({ signal }) => getLocalities(base, signal),
  });
  const term = query.trim().toLowerCase();
  const names =
    data
      ?.map((name) => name.replace(/, Hyderabad$/, ""))
      .filter((name) => name.toLowerCase().includes(term)) ?? [];
  const status = !data
    ? isError
      ? "Localities unavailable. Check your connection."
      : "Loading localities…"
    : !data.length
      ? "No localities are listed yet."
      : !term
        ? data.length + " Hyderabad localities"
        : names.length
          ? names.length + (names.length === 1 ? " match" : " matches")
          : "No matches. Try a shorter name.";
  return (
    <Screen>
      <Typography variant="eyebrow">UTSAVLY</Typography>
      <Navigation current="Home" />
      <Cover path="/images/hero-celebration.jpg" />
      <Typography variant="display">Plan a celebration in Hyderabad</Typography>
      <Typography>
        Browse sample venues and services by area, guest count and budget.
      </Typography>
      <Button onPress={() => router.push("/explore")}>Find vendors</Button>
      <Typography variant="title">Hyderabad localities</Typography>
      {!!data?.length && (
        <Surface>
          <TextField
            label="Search localities"
            placeholder="Try Uppal"
            testID="locality-search"
            value={query}
            onChangeText={setQuery}
            autoCorrect={false}
            returnKeyType="search"
          />
          {!!query && (
            <Button variant="quiet" onPress={() => setQuery("")}>
              Clear search
            </Button>
          )}
        </Surface>
      )}
      <Notice tone={isError && !data ? "error" : "info"}>{status}</Notice>
      {isError && data && (
        <Notice tone="warning">Refresh failed. Showing the last list.</Notice>
      )}
      {(isError || data?.length === 0) && (
        <Button busy={isFetching} onPress={() => void refetch()}>
          {isFetching ? "Refreshing…" : "Retry"}
        </Button>
      )}
      <Button variant="secondary" onPress={() => setInfo(true)}>
        About this directory
      </Button>
      {names.map((name) => (
        <Button
          key={name}
          variant="secondary"
          onPress={() =>
            router.push({
              pathname: "/explore",
              params: { area: name + ", Hyderabad" },
            })
          }
        >
          {name}
        </Button>
      ))}
      <Dialog
        open={info}
        onClose={() => setInfo(false)}
        title="Locality coverage"
      >
        <Typography>
          This directory lists Hyderabad areas in the sample catalog. A listing
          does not confirm a vendor or an available time slot.
        </Typography>
      </Dialog>
    </Screen>
  );
}
