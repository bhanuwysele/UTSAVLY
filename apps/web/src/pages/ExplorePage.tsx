import { Button, Notice } from "../components/ui/controls";
import {
  getOffers,
  matchesOffer,
  getLocalities,
  matchesDiscovery,
  estimate,
} from "@utsavly/shared";
import { useQuery } from "@tanstack/react-query";
import { create } from "zustand";
import React, { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  BadgeCheck,
  Clock,
  LayoutGrid,
  Leaf,
  List,
  MapPin,
  Search,
  Send,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import {
  ESSENTIAL_CATEGORIES,
  OPTIONAL_CATEGORIES,
  SERVICE_CATEGORIES,
  SPECIALIZED_CATEGORIES,
  getCategoryBySlug,
} from "../data/categories";
import { HYDERABAD_LOCALITIES } from "../data/brand";
import { useApp } from "../context/AppContext";
import { formatCompactINR } from "../utils/format";
import { VendorCard } from "../components/VendorCard";
import { CustomQuoteBuilderModal } from "../components/CustomQuoteBuilderModal";
import { MultiRfqModal } from "../components/MultiRfqModal";
import { SmartSearchBar } from "../components/SmartSearchBar";
import { Modal } from "../components/ui/Modal";
import { PageTransition } from "../components/ui/PageTransition";
import { CategorySlug, Vendor } from "../types";

type ViewMode = "grid" | "list";
const useLayout = create<{
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
}>((set) => ({
  viewMode: "grid",
  setViewMode: (viewMode) => set({ viewMode }),
}));
const base = import.meta.env.VITE_API_BASE_URL;
export const ExplorePage: React.FC<{ servicesDirectoryMode?: boolean }> = ({
  servicesDirectoryMode = false,
}) => {
  const { vendors } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();

  const read = (k: string) => searchParams.get(k) ?? "";
  const limit = Math.max(8, Number(read("limit")) || 8);
  function patch(changes: Record<string, string | number | boolean>) {
    const next = new URLSearchParams(searchParams);
    next.delete("limit");
    for (const [key, v] of Object.entries(changes)) {
      if (v) next.set(key, v === true ? "1" : String(v));
      else next.delete(key);
    }
    setSearchParams(next, { replace: true });
  }
  const experiences = read("experiences");
  const selectedExperiences = useMemo(
    () => experiences.split(",").filter(Boolean),
    [experiences],
  );
  const selectedCategory =
    read("category") ||
    (experiences
      ? "experiences-multi"
      : read("group") === "optional"
        ? "optional-all"
        : "all");
  const setSelectedCategory = (v: string) =>
    patch({
      category: ["all", "optional-all"].includes(v) ? "" : v,
      group: v === "optional-all" ? "optional" : "",
      experiences: "",
      capacity: "",
      style: "",
      cuisine: "",
    });
  const setSelectedExperiences = (update: (prev: string[]) => string[]) =>
    patch({ experiences: update(selectedExperiences).join(",") });
  const [rfqOpen, setRfqOpen] = useState(false);
  const searchQuery = {
    date: read("date"),
    guests: Number(read("guests")) || 0,
  };
  const locationFilter = read("location");
  const setLocationFilter = (v: string) => patch({ location: v });
  const textQuery = read("q");
  const setTextQuery = (v: string) => patch({ q: v });
  const sortBy = read("sort") || "relevance";
  const setSortBy = (v: string) => patch({ sort: v });
  const maxBudget = Number(read("budget")) || 1500000;
  const setMaxBudget = (v: number) => patch({ budget: v });
  const minRating = Number(read("rating")) || 0;
  const setMinRating = (v: number) => patch({ rating: v });
  const minCapacity = Number(read("capacity")) || 0;
  const setMinCapacity = (v: number) => patch({ capacity: v });
  const cuisineFilter = read("cuisine");
  const setCuisineFilter = (v: string) => patch({ cuisine: v });
  const styleFilter = read("style");
  const setStyleFilter = (v: string) => patch({ style: v });
  const verifiedOnly = read("verified") === "1";
  const setVerifiedOnly = (v: boolean) => patch({ verified: v });
  const availableOnly = read("available") === "1";
  const setAvailableOnly = (v: boolean) => patch({ available: v });
  const urgentOnly = read("urgent") === "1";
  const setUrgentOnly = (v: boolean) => patch({ urgent: v });
  const sustainableOnly = read("sustainable") === "1";
  const setSustainableOnly = (v: boolean) => patch({ sustainable: v });
  const { viewMode, setViewMode } = useLayout();
  const catalog = useQuery({
    queryKey: ["localities", base],
    queryFn: ({ signal }) => getLocalities(base, signal),
    enabled: Boolean(base),
  });
  const supply = useQuery({
    queryKey: ["offers", base],
    queryFn: ({ signal }) =>
      getOffers(base || "http://127.0.0.1:8000/api/v1", signal),
    retry: false,
    enabled: import.meta.env.DEV,
  });
  const offers =
    !supply.isError &&
    !urgentOnly &&
    !sustainableOnly &&
    !minCapacity &&
    !minRating &&
    !styleFilter &&
    !cuisineFilter
      ? (supply.data ?? []).filter((o) =>
          matchesOffer(o, {
            location: locationFilter,
            q: textQuery,
            budget: Number(read("budget")),
            category: selectedCategory,
            date: searchQuery.date,
            verified: verifiedOnly,
            available: availableOnly,
          }),
        )
      : [];
  const localities = base ? (catalog.data ?? []) : HYDERABAD_LOCALITIES;
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [quoteVendor, setQuoteVendor] = useState<Vendor | null>(null);
  const approvedVendors = useMemo(
    () => vendors.filter((v) => v.verificationStatus === "approved"),
    [vendors],
  );

  const filteredVendors = useMemo(() => {
    const locKeyword = locationFilter.split(",")[0].trim().toLowerCase();

    const list = approvedVendors.filter((v) => {
      // Category / Multi-experience matching
      if (
        selectedCategory === "experiences-multi" &&
        selectedExperiences.length > 0
      ) {
        const matchesExp =
          selectedExperiences.includes(v.category) ||
          v.secondaryCategories?.some((sc) => selectedExperiences.includes(sc));
        if (!matchesExp) return false;
      } else if (selectedCategory === "optional-all") {
        const isOpt = OPTIONAL_CATEGORIES.some((oc) => oc.slug === v.category);
        if (!isOpt) return false;
      } else if (
        selectedCategory !== "all" &&
        selectedCategory !== "experiences-multi"
      ) {
        const matchesCat =
          v.category === selectedCategory ||
          v.secondaryCategories?.includes(selectedCategory as CategorySlug);
        if (!matchesCat) return false;
      }

      if (
        !matchesDiscovery(v, {
          q: textQuery,
          location: locationFilter,
          budget: Number(searchParams.get("budget")),
          guests: searchQuery.guests,
          date: searchQuery.date,
          available: availableOnly,
          verified: verifiedOnly,
          rating: minRating,
        })
      )
        return false;
      if (sustainableOnly && !v.sustainable) return false;
      if (urgentOnly && !v.urgentAvailable) return false;
      // Dynamic category-specific filters
      if (minCapacity > 0 && (!v.capacity || v.capacity.max < minCapacity))
        return false;
      if (cuisineFilter) {
        if (
          !v.cuisineTypes?.some((c) =>
            c.toLowerCase().includes(cuisineFilter.toLowerCase()),
          )
        ) {
          return false;
        }
      }
      if (styleFilter) {
        const pool = [
          ...(v.photographyStyle ?? []),
          ...(v.decorThemes ?? []),
          ...(v.makeupStyles ?? []),
        ];
        if (
          !pool.some((s) => s.toLowerCase().includes(styleFilter.toLowerCase()))
        ) {
          return false;
        }
      }

      return true;
    });

    // Sort
    return [...list].sort((a, b) => {
      if (sortBy === "price-asc")
        return (
          estimate(a, searchQuery.guests) - estimate(b, searchQuery.guests)
        );
      if (sortBy === "price-desc")
        return (
          estimate(b, searchQuery.guests) - estimate(a, searchQuery.guests)
        );
      if (sortBy === "rating") return b.rating - a.rating;
      // Relevance: locality match + featured
      const aLoc =
        locKeyword && a.locality.toLowerCase().includes(locKeyword) ? 1 : 0;
      const bLoc =
        locKeyword && b.locality.toLowerCase().includes(locKeyword) ? 1 : 0;
      if (aLoc !== bLoc) return bLoc - aLoc;
      return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
    });
  }, [
    approvedVendors,
    selectedCategory,
    selectedExperiences,
    textQuery,
    locationFilter,
    minRating,
    verifiedOnly,
    sustainableOnly,
    urgentOnly,
    availableOnly,
    searchParams,
    minCapacity,
    cuisineFilter,
    styleFilter,
    sortBy,
    searchQuery.guests,
    searchQuery.date,
  ]);

  const activeCategoryObj =
    selectedCategory !== "all" &&
    selectedCategory !== "optional-all" &&
    selectedCategory !== "experiences-multi"
      ? getCategoryBySlug(selectedCategory)
      : undefined;

  const isVenueCategory = [
    "function-halls",
    "banquet-halls",
    "farmhouses",
    "resorts",
    "convention-halls",
    "event-gardens",
  ].includes(selectedCategory);

  const clearAllFilters = () => setSearchParams({});
  const filterPanelContent = (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-serif-editorial text-lg font-semibold text-ink">
          Filters
        </h3>
        <button
          type="button"
          onClick={clearAllFilters}
          className="text-xs font-semibold text-wine hover:underline"
        >
          Reset All
        </button>
      </div>

      {/* Category */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-2">
          Service Category
        </label>
        <select
          aria-label="Service category"
          value={selectedCategory}
          onChange={(e) => {
            const val = e.target.value;
            setSelectedCategory(val);
          }}
          className="w-full px-3 py-2.5 text-sm bg-cream border border-shell text-ink rounded-xl focus:outline-none focus:border-wine"
        >
          <option value="all" className="bg-white">
            All Categories
          </option>
          <optgroup label="Essential Services" className="bg-white">
            {ESSENTIAL_CATEGORIES.map((c) => (
              <option key={c.slug} value={c.slug} className="bg-white">
                {c.name}
              </option>
            ))}
          </optgroup>
          <optgroup label="Specialized Services" className="bg-white">
            {SPECIALIZED_CATEGORIES.map((c) => (
              <option key={c.slug} value={c.slug} className="bg-white">
                {c.name}
              </option>
            ))}
          </optgroup>
          <optgroup label="Optional Experiences" className="bg-white">
            <option value="optional-all" className="bg-white">
              All Optional Experiences
            </option>
            {OPTIONAL_CATEGORIES.map((c) => (
              <option key={c.slug} value={c.slug} className="bg-white">
                {c.name}
              </option>
            ))}
          </optgroup>
        </select>
      </div>

      {/* Locality */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-2">
          Hyderabad Locality
        </label>
        <select
          aria-label="Hyderabad locality"
          disabled={!!base && !localities.length && !locationFilter}
          value={locationFilter}
          onChange={(e) => {
            setLocationFilter(e.target.value);
          }}
          className="w-full px-3 py-2.5 text-sm bg-cream border border-shell text-ink rounded-xl focus:outline-none focus:border-wine"
        >
          <option value="" className="bg-white">
            All Hyderabad
          </option>
          {localities.map((loc) => (
            <option key={loc} value={loc} className="bg-white">
              {loc}
            </option>
          ))}
        </select>
      </div>

      {base && catalog.isPending && <Notice>Loading localities…</Notice>}
      {base && catalog.isSuccess && !localities.length && (
        <Notice>No localities are listed yet.</Notice>
      )}
      {base && catalog.isError && (
        <Notice tone="error">
          Localities unavailable.{" "}
          <Button
            variant="quiet"
            busy={catalog.isFetching}
            onClick={() => void catalog.refetch()}
          >
            {catalog.isFetching ? "Retrying…" : "Retry"}
          </Button>
        </Notice>
      )}
      {/* Budget Ceiling */}
      <div>
        <div className="flex items-center justify-between text-xs mb-2">
          <span className="font-bold uppercase tracking-wider text-muted">
            Max Budget
          </span>
          <span className="font-bold text-wine">
            {!read("budget") ? "Any" : formatCompactINR(maxBudget)}
          </span>
        </div>
        <input
          type="range"
          min={20000}
          max={1500000}
          aria-label="Maximum budget"
          step={10000}
          value={maxBudget}
          onChange={(e) =>
            setMaxBudget(
              Number(e.target.value) === 1500000 ? 0 : Number(e.target.value),
            )
          }
          className="w-full accent-wine"
        />
      </div>

      {/* Rating */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-muted mb-2">
          Minimum Rating
        </label>
        <div className="grid grid-cols-3 gap-2">
          {[
            { label: "Any", val: 0 },
            { label: "4.5+", val: 4.5 },
            { label: "4.8+", val: 4.8 },
          ].map((opt) => (
            <button
              key={opt.label}
              type="button"
              onClick={() => setMinRating(opt.val)}
              className={`py-2 rounded-xl text-xs font-semibold border transition-colors ${
                minRating === opt.val
                  ? "luxury-gradient-btn text-cream border-transparent"
                  : "bg-cream text-soft border-shell/80 hover:border-wine"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Toggles */}
      <div className="space-y-2.5 pt-2 border-t border-shell/60">
        <label className="flex items-center justify-between cursor-pointer text-sm text-ink">
          <span className="inline-flex items-center gap-1.5">
            <BadgeCheck className="w-4 h-4 text-wine" />
            Verified Vendors Only
          </span>
          <input
            type="checkbox"
            checked={verifiedOnly}
            onChange={(e) => setVerifiedOnly(e.target.checked)}
            className="w-4 h-4 accent-wine"
          />
        </label>

        <label className="flex items-center justify-between cursor-pointer text-sm text-ink">
          <span>Available on Event Date</span>
          <input
            type="checkbox"
            checked={availableOnly}
            onChange={(e) => setAvailableOnly(e.target.checked)}
            className="w-4 h-4 accent-wine"
          />
        </label>

        <label className="flex items-center justify-between cursor-pointer text-sm text-ink">
          <span className="inline-flex items-center gap-1.5">
            <Leaf className="w-4 h-4 text-emerald-700" />
            Sustainable / Eco-Certified
          </span>
          <input
            type="checkbox"
            checked={sustainableOnly}
            onChange={(e) => setSustainableOnly(e.target.checked)}
            className="w-4 h-4 accent-emerald-700"
          />
        </label>

        <label className="flex items-center justify-between cursor-pointer text-sm text-ink">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-wine" />
            Urgent 24–48h Available
          </span>
          <input
            type="checkbox"
            checked={urgentOnly}
            onChange={(e) => setUrgentOnly(e.target.checked)}
            className="w-4 h-4 accent-wine"
          />
        </label>
      </div>

      {/* Dynamic Category-Specific Filters */}
      {isVenueCategory && (
        <div className="pt-3 border-t border-shell/60 space-y-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-wine">
            Venue Seating Capacity
          </label>
          <select
            value={minCapacity}
            onChange={(e) => setMinCapacity(Number(e.target.value))}
            className="w-full px-3 py-2 text-sm bg-cream border border-shell text-ink rounded-xl"
          >
            <option value={0} className="bg-white">
              Any Capacity
            </option>
            <option value={250} className="bg-white">
              250+ Guests
            </option>
            <option value={500} className="bg-white">
              500+ Guests
            </option>
            <option value={800} className="bg-white">
              800+ Guests
            </option>
          </select>
        </div>
      )}

      {selectedCategory === "catering" && (
        <div className="pt-3 border-t border-shell/60 space-y-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-wine">
            Cuisine Specialty
          </label>
          <select
            value={cuisineFilter}
            onChange={(e) => setCuisineFilter(e.target.value)}
            className="w-full px-3 py-2 text-sm bg-cream border border-shell text-ink rounded-xl"
          >
            <option value="" className="bg-white">
              All Cuisines
            </option>
            <option value="South Indian" className="bg-white">
              South Indian Traditional
            </option>
            <option value="Hyderabadi" className="bg-white">
              Hyderabadi Royal
            </option>
            <option value="Pan-Asian" className="bg-white">
              Pan-Asian & Continental
            </option>
          </select>
        </div>
      )}

      {["photography", "videography", "decorations", "makeup-artists"].includes(
        selectedCategory,
      ) && (
        <div className="pt-3 border-t border-shell/60 space-y-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-wine">
            Style / Deliverables Filter
          </label>
          <input
            type="text"
            placeholder="e.g. Candid, Drone, Mogra, Airbrush"
            value={styleFilter}
            onChange={(e) => setStyleFilter(e.target.value)}
            className="w-full px-3 py-2 text-sm bg-cream border border-shell text-ink placeholder:text-control rounded-xl"
          />
        </div>
      )}
    </div>
  );

  return (
    <PageTransition>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Top Banner + Retained Search */}
        <div className="mb-6 space-y-4">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.16em] text-wine">
                {servicesDirectoryMode
                  ? "Service Directory"
                  : "Marketplace Discovery"}
              </span>
              <h1 className="font-serif-editorial text-3xl sm:text-4xl font-semibold text-ink mt-1">
                {activeCategoryObj
                  ? `${activeCategoryObj.name}${locationFilter ? ` in ${locationFilter.split(",")[0]}` : ""}`
                  : selectedCategory === "experiences-multi"
                    ? "Selected Optional Experiences"
                    : selectedCategory === "optional-all"
                      ? "Optional Event Experiences"
                      : `Explore Vendors${locationFilter ? ` · ${locationFilter.split(",")[0]}` : ""}`}
              </h1>
              <p className="text-sm text-soft mt-1">
                Sample listings in Hyderabad. Confirm availability with the
                vendor. Enter guests for per-plate estimates.{" "}
              </p>
            </div>
          </div>

          <SmartSearchBar compact />

          {/* Quick Category Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("all");
              }}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition-colors ${
                selectedCategory === "all"
                  ? "luxury-gradient-btn text-cream border-transparent"
                  : "bg-white text-soft border-shell/80 hover:border-wine"
              }`}
            >
              All Services
            </button>
            {SERVICE_CATEGORIES.slice(0, 10).map((cat) => (
              <button
                key={cat.slug}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat.slug);
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition-colors ${
                  selectedCategory === cat.slug
                    ? "luxury-gradient-btn text-cream border-transparent"
                    : "bg-white text-soft border-shell/80 hover:border-wine"
                }`}
              >
                {cat.shortName}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("optional-all");
              }}
              className={`inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition-colors ${
                selectedCategory === "optional-all" ||
                selectedCategory === "experiences-multi"
                  ? "bg-berry text-cream border-wine"
                  : "bg-shell/30 text-wine border-shell"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              Optional Experiences
            </button>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:block lg:col-span-3 glass-card rounded-2xl p-5 sticky top-20">
            {filterPanelContent}
          </aside>

          {/* Results Area */}
          <div className="lg:col-span-9 space-y-5">
            {/* Toolbar */}
            <div className="glass-card rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 flex-1 min-w-[200px]">
                <div className="relative flex-1 max-w-xs">
                  <Search className="w-4 h-4 text-control absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={textQuery}
                    onChange={(e) => setTextQuery(e.target.value)}
                    aria-label="Search vendors"
                    placeholder="Filter by name or feature..."
                    className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-cream border border-shell text-ink placeholder:text-control rounded-xl focus:outline-none focus:border-wine"
                  />
                </div>
                <span
                  role="status"
                  className="text-xs font-semibold text-soft whitespace-nowrap"
                >
                  {filteredVendors.length + offers.length} result
                  {filteredVendors.length + offers.length === 1 ? "" : "s"}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setRfqOpen(true)}
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-shell/35 border border-shell text-wine hover:bg-shell/55 text-xs font-semibold transition-colors"
                >
                  <Send className="w-3.5 h-3.5 text-wine" />
                  Multi-Vendor RFQ
                </button>
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(true)}
                  className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-shell text-xs font-semibold text-ink"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  Filters
                </button>

                <select
                  aria-label="Sort vendors"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                  className="px-3 py-2 text-xs sm:text-sm bg-cream border border-shell text-ink rounded-xl focus:outline-none focus:border-wine"
                >
                  <option value="relevance" className="bg-white">
                    Sort: Relevance
                  </option>
                  <option value="price-asc" className="bg-white">
                    Price: Low to High
                  </option>
                  <option value="price-desc" className="bg-white">
                    Price: High to Low
                  </option>
                  <option value="rating" className="bg-white">
                    Top Rated
                  </option>
                </select>

                <div className="hidden sm:flex items-center bg-cream border border-shell rounded-xl p-0.5">
                  <button
                    type="button"
                    onClick={() => setViewMode("grid")}
                    aria-label="Grid view"
                    aria-pressed={viewMode === "grid"}
                    className={`p-1.5 rounded-lg ${
                      viewMode === "grid"
                        ? "bg-berry text-cream"
                        : "text-control"
                    }`}
                  >
                    <LayoutGrid className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("list")}
                    aria-label="List view"
                    aria-pressed={viewMode === "list"}
                    className={`p-1.5 rounded-lg ${
                      viewMode === "list"
                        ? "bg-berry text-cream"
                        : "text-control"
                    }`}
                  >
                    <List className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Active Filter Chips */}
            {(locationFilter ||
              selectedExperiences.length > 0 ||
              verifiedOnly ||
              availableOnly) && (
              <div className="flex flex-wrap items-center gap-2 text-xs">
                {locationFilter && (
                  <span className="inline-flex items-center gap-1.5 bg-shell/35 border border-shell text-wine font-medium px-3 py-1 rounded-full">
                    <MapPin className="w-3 h-3 text-wine" />
                    {locationFilter}
                    <button
                      type="button"
                      aria-label="Remove locality filter"
                      onClick={() => setLocationFilter("")}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
                {selectedExperiences.map((exp) => (
                  <span
                    key={exp}
                    className="inline-flex items-center gap-1.5 bg-berry/10 border border-wine/30 text-wine font-medium px-3 py-1 rounded-full"
                  >
                    {getCategoryBySlug(exp)?.shortName || exp}
                    <button
                      type="button"
                      aria-label={
                        "Remove " + (getCategoryBySlug(exp)?.shortName || exp)
                      }
                      onClick={() =>
                        setSelectedExperiences((prev) =>
                          prev.filter((item) => item !== exp),
                        )
                      }
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}

            {/* Results Grid / List */}
            {supply.isError && (
              <Button variant="secondary" onClick={() => void supply.refetch()}>
                Retry vendor availability
              </Button>
            )}
            {offers.map((o) => (
              <article
                key={o.vendor + o.day}
                className="rounded-2xl border p-4 break-words"
              >
                <h3 className="font-semibold">
                  {o.service} · {o.vendor}
                </h3>
                <p>
                  {o.locality} · {o.day} · INR{" "}
                  {o.rupees.toLocaleString("en-IN")}
                </p>
                <Link
                  className="underline"
                  to={
                    "/my-events?offer=" +
                    encodeURIComponent(o.vendor) +
                    "&day=" +
                    o.day
                  }
                >
                  Plan with {o.vendor}
                </Link>
              </article>
            ))}
            {filteredVendors.length === 0 && offers.length === 0 ? (
              <div className="glass-card rounded-2xl p-12 text-center space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-shell/35 border border-shell text-wine flex items-center justify-center mx-auto">
                  <Search className="w-6 h-6" />
                </div>
                <h3 className="font-serif-editorial text-xl font-semibold text-ink">
                  No vendors match this exact filter combination
                </h3>
                <p className="text-sm text-muted max-w-md mx-auto">
                  Try clearing the locality or expanding your maximum budget to
                  see more sample listings.
                </p>
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="px-5 py-2.5 rounded-xl luxury-gradient-btn text-cream text-sm font-semibold"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div
                className={
                  viewMode === "grid"
                    ? "grid grid-cols-1 md:grid-cols-2 gap-6"
                    : "flex flex-col gap-5"
                }
              >
                {filteredVendors.slice(0, limit).map((vendor) => (
                  <VendorCard
                    key={vendor.id}
                    vendor={vendor}
                    layout={viewMode}
                    onRequestQuote={(v) => setQuoteVendor(v)}
                  />
                ))}
              </div>
            )}
            {filteredVendors.length > limit && (
              <Button
                variant="secondary"
                onClick={() => patch({ limit: limit + 8 })}
              >
                Show more vendors
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Bottom Sheet */}
      <Modal
        open={mobileFilterOpen}
        onClose={() => setMobileFilterOpen(false)}
        title="Filter Marketplace"
        subtitle="Refine vendors by locality, budget & category"
        sheetOnMobile
      >
        {filterPanelContent}
        <button
          type="button"
          onClick={() => setMobileFilterOpen(false)}
          className="mt-6 w-full py-3 rounded-xl luxury-gradient-btn text-white text-sm font-semibold"
        >
          Show {filteredVendors.length + offers.length} Results
        </button>
      </Modal>

      <CustomQuoteBuilderModal
        vendor={quoteVendor}
        open={Boolean(quoteVendor)}
        onClose={() => setQuoteVendor(null)}
      />

      <MultiRfqModal
        open={rfqOpen}
        onClose={() => setRfqOpen(false)}
        defaultVendorIds={filteredVendors.slice(0, 3).map((v) => v.id)}
      />
    </PageTransition>
  );
};
