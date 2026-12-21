import { listings } from "../../api/app/catalog.json";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { router } from "expo-router";
import {
  comparisonIssue,
  restoreSelection,
  type Listing,
} from "@utsavly/shared";
import { useDirectory } from "../components/directory";
import { Button, Notice } from "./ui";

const storageNamespace = "utsavly.vendorChoices.v1";
type Picks = { ids: string[]; compared: string[] };
type State = Picks & {
  ready: boolean;
  error: string;
  change: (id: string, group: keyof Picks, source?: Listing[]) => void;
  clear: () => void;
};
let writes = Promise.resolve();
export const useSaved = create<State>((set, get) => {
  function save(change: Partial<Picks>) {
    set(change);
    const { ids, compared } = get();
    writes = writes.then(async () => {
      try {
        await AsyncStorage.setItem(
          storageNamespace,
          JSON.stringify({ ids, compared }),
        );
        set({ error: "" });
      } catch {
        set({
          error: "Could not save on this device. Changes are in memory only.",
        });
      }
    });
  }
  return {
    ids: [],
    compared: [],
    ready: false,
    error: "",
    change: (id, group, source = listings) => {
      const state = get();
      if (!state.ready) return;
      const values = state[group];
      save({
        [group]: restoreSelection(
          source,
          values.includes(id)
            ? values.filter((x) => x !== id)
            : [...values, id],
          group === "compared",
        ),
      });
    },
    clear: () => save({ compared: [] }),
  };
});
async function restore() {
  try {
    const raw = await AsyncStorage.getItem(storageNamespace);
    const data = raw ? JSON.parse(raw) : {};
    useSaved.setState({
      ids: restoreSelection(listings, data.ids, false),
      compared: restoreSelection(listings, data.compared, true),
      ready: true,
    });
  } catch {
    useSaved.setState({
      ready: true,
      error: "Saved choices could not be loaded on this device.",
    });
  }
}
void restore();
export function VendorActions({
  vendor,
  card = false,
}: {
  vendor: Listing;
  card?: boolean;
}) {
  const { ids, compared, change, ready, error } = useSaved();
  const { listings } = useDirectory();
  const selected = compared.includes(vendor.id);
  const issue = comparisonIssue(
    listings.filter((v) => compared.includes(v.id)),
    vendor,
  );
  return (
    <>
      <Button
        accessibilityLabel={
          card
            ? (ids.includes(vendor.id)
                ? "Remove from saved: "
                : "Save vendor: ") + vendor.name
            : undefined
        }
        disabled={!ready}
        selected={ids.includes(vendor.id)}
        onPress={() => change(vendor.id, "ids", listings)}
      >
        {ids.includes(vendor.id) ? "Remove from saved" : "Save vendor"}
      </Button>
      <Button
        variant="secondary"
        accessibilityLabel={
          card
            ? (selected ? "Remove from comparison: " : "Add to comparison: ") +
              vendor.name
            : undefined
        }
        disabled={!ready || !!issue}
        selected={selected}
        onPress={() => change(vendor.id, "compared", listings)}
      >
        {selected ? "Remove from comparison" : "Add to comparison"}
      </Button>
      {!!issue && <Notice tone="warning">{issue}</Notice>}
      {!card && !!compared.length && (
        <Button variant="quiet" onPress={() => router.push("/compare")}>
          {"Compare vendors (" + compared.length + ")"}
        </Button>
      )}
      {!!error && <Notice tone="warning">{error}</Notice>}
    </>
  );
}
