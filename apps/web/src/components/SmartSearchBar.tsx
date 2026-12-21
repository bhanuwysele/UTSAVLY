import { useNavigate, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getLocalities } from "@utsavly/shared";
import { HYDERABAD_LOCALITIES } from "../data/brand";
import { SERVICE_CATEGORIES } from "../data/categories";
import { useApp } from "../context/AppContext";
import { Button, SelectField, TextField } from "./ui/controls";
const base = import.meta.env.VITE_API_BASE_URL;
export function SmartSearchBar({ compact = false }: { compact?: boolean }) {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { setSearchQuery } = useApp();
  const catalog = useQuery({
    queryKey: ["localities", base],
    queryFn: ({ signal }) => getLocalities(base, signal),
    enabled: Boolean(base),
  });
  const locations: readonly string[] = base
    ? (catalog.data ?? [])
    : HYDERABAD_LOCALITIES;
  const value = (key: string) => (compact ? (params.get(key) ?? "") : "");
  const now = new Date();
  const today = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
  return (
    <form
      key={JSON.stringify(
        ["category", "location", "date", "guests", "budget"].map(value),
      )}
      role="search"
      aria-label="Find vendors"
      className="rounded-3xl bg-white border border-shell p-4 sm:p-6 shadow-sm text-left text-ink"
      onSubmit={(e) => {
        e.preventDefault();
        const fields = new FormData(e.currentTarget);
        const next = new URLSearchParams(compact ? params : undefined);
        next.delete("limit");
        if (fields.get("category") !== value("category"))
          for (const key of [
            "experiences",
            "group",
            "style",
            "cuisine",
            "capacity",
          ])
            next.delete(key);
        fields.forEach((v, k) => (v ? next.set(k, String(v)) : next.delete(k)));
        setSearchQuery((prev) => ({
          ...prev,
          location: next.get("location") || "",
          guests: Number(next.get("guests")),
          budget: Number(next.get("budget")),
          date: next.get("date") || "",
        }));
        navigate("/explore?" + next.toString());
      }}
    >
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 items-end">
        <SelectField
          label="Service to find"
          name="category"
          defaultValue={value("category")}
        >
          <option value="">
            {value("experiences") || value("group")
              ? "Selected services"
              : "All services"}
          </option>
          {SERVICE_CATEGORIES.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </SelectField>
        <SelectField
          key={locations.length ? "ready" : "pending"}
          label="Location"
          name="location"
          disabled={!locations.length}
          defaultValue={value("location")}
        >
          <option value="">All Hyderabad</option>
          {value("location") && !locations.includes(value("location")) && (
            <option>{value("location")}</option>
          )}
          {locations.map((l) => (
            <option key={l}>{l}</option>
          ))}
        </SelectField>
        <TextField
          label="Event date"
          name="date"
          type="date"
          min={today}
          defaultValue={value("date")}
        />
        <TextField
          label="Guests"
          name="guests"
          type="number"
          min="1"
          placeholder="Any size"
          defaultValue={value("guests")}
        />
        <TextField
          label="Budget (₹)"
          name="budget"
          type="number"
          min="1"
          placeholder="Any budget"
          defaultValue={value("budget")}
        />
        <Button type="submit">
          {compact ? "Update results" : "Find My Vendors"}
        </Button>
      </div>
      {!compact && base && !locations.length && (
        <p role="status">
          {catalog.isFetching ? (
            "Fetching areas…"
          ) : (
            <>
              Areas unavailable.{" "}
              <button type="button" onClick={() => void catalog.refetch()}>
                Retry
              </button>
            </>
          )}
        </p>
      )}
    </form>
  );
}
