import { dayStatus, todayInHyderabad } from "@utsavly/shared";
import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  BadgeCheck,
  Check,
  GitCompareArrows,
  MapPin,
  Plus,
  Star,
  X,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { getCategoryBySlug } from "../data/categories";
import { formatINR } from "../utils/format";
import { CustomQuoteBuilderModal } from "../components/CustomQuoteBuilderModal";
import { SafeImage } from "../components/ui/SafeImage";
import { PageTransition } from "../components/ui/PageTransition";
import { Vendor } from "../types";

export const ComparePage: React.FC = () => {
  const {
    vendors,
    compareVendorIds,
    toggleCompareVendor,
    removeCompareVendor,
    clearCompare,
  } = useApp();
  const [quoteVendor, setQuoteVendor] = useState<Vendor | null>(null);

  const [date, setDate] = useState("");
  const [choices, setChoices] = useState<Record<string, string>>({});
  const selected = (v: Vendor) =>
    v.packages.find((p) => p.id === choices[v.id]) ?? v.packages[0];
  const compared = compareVendorIds
    .map((id) =>
      vendors.find((v) => v.id === id && v.verificationStatus === "approved"),
    )
    .filter((v): v is Vendor => Boolean(v));

  const activeCategory = compared[0]?.category;
  const candidateAdditions = vendors.filter(
    (v) =>
      v.verificationStatus === "approved" &&
      !compareVendorIds.includes(v.id) &&
      (!activeCategory || v.category === activeCategory),
  );

  const lowestPrice =
    compared.length && new Set(compared.map((v) => v.priceUnit)).size === 1
      ? Math.min(...compared.map((v) => v.startingPrice))
      : 0;
  const highestRating = compared.length
    ? Math.max(...compared.map((v) => v.rating))
    : 0;

  return (
    <PageTransition>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-7">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-wine">
              Side-by-Side Comparison
            </span>
            <h1 className="font-serif-editorial text-3xl sm:text-4xl font-semibold text-ink mt-1">
              Compare{" "}
              {activeCategory
                ? getCategoryBySlug(activeCategory)?.name
                : "Providers"}
            </h1>
            <p className="text-sm text-soft mt-1">
              Compare up to 3 providers offering the same service across
              pricing, deliverables, capacity, and availability.
            </p>
          </div>
          {compared.length > 0 && (
            <button
              type="button"
              onClick={clearCompare}
              className="text-xs font-semibold text-wine hover:underline self-start sm:self-auto"
            >
              Clear Comparison
            </button>
          )}
        </div>

        {compared.length > 0 && (
          <div className="flex flex-wrap items-center gap-3">
            <label className="text-sm font-semibold">
              Check sample availability{" "}
              <input
                type="date"
                className="border rounded-xl bg-white p-3"
                min={todayInHyderabad()}
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </label>
            <span className="text-sm">
              Scroll across to compare. Each package keeps its own price unit.
            </span>
          </div>
        )}
        {compared.length === 0 ? (
          <div className="glass-card rounded-3xl p-12 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-shell/35 border border-shell text-wine flex items-center justify-center mx-auto">
              <GitCompareArrows className="w-6 h-6" />
            </div>
            <h2 className="font-serif-editorial text-2xl font-semibold text-ink">
              No vendors selected to compare yet
            </h2>
            <p className="text-sm text-muted max-w-md mx-auto">
              Click “Compare” on any vendor card in Explore (for example, Uppal
              Function Halls) or browse below.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link
                to="/explore?category=function-halls"
                className="px-5 py-2.5 rounded-xl luxury-gradient-btn text-cream text-sm font-semibold"
              >
                Compare Function Halls
              </Link>
              <Link
                to="/explore"
                className="px-5 py-2.5 rounded-xl bg-white border border-shell text-ink hover:border-wine text-sm font-semibold"
              >
                Browse All Vendors
              </Link>
            </div>
          </div>
        ) : (
          <div className="glass-card rounded-3xl overflow-hidden shadow-xl">
            <div
              role="region"
              aria-label="Comparison details"
              tabIndex={0}
              className="overflow-x-auto"
            >
              <table
                aria-label="Vendor comparison"
                className="w-full min-w-[720px] border-collapse text-left"
              >
                <thead>
                  <tr className="border-b border-shell/60">
                    <th className="w-52 p-5 align-top bg-cream text-xs font-bold uppercase tracking-wider text-muted">
                      Provider Comparison ({compared.length}/3)
                    </th>
                    {compared.map((v) => (
                      <th key={v.id} className="p-5 align-top min-w-[230px]">
                        <div className="relative rounded-2xl overflow-hidden aspect-[16/10] mb-3 bg-deep">
                          <SafeImage
                            src={v.coverImage}
                            alt={v.name}
                            className="w-full h-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => removeCompareVendor(v.id)}
                            aria-label={`Remove ${v.name}`}
                            className="absolute top-2 right-2 p-1.5 rounded-full bg-deep/85 border border-white/25 text-white hover:bg-berry shadow-sm"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <Link
                          state={{ from: "/compare", date }}
                          to={`/vendor/${v.id}`}
                          className="font-serif-editorial text-lg font-semibold text-ink hover:text-wine block"
                        >
                          {v.name}
                        </Link>
                        <p className="text-xs text-muted font-normal flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3.5 h-3.5 text-wine" />
                          {v.locality}
                        </p>
                      </th>
                    ))}
                    {compared.length < 3 && candidateAdditions.length > 0 && (
                      <th className="p-5 align-top min-w-[210px] bg-cream/60">
                        <div className="border-2 border-dashed border-shell rounded-2xl p-4 space-y-2.5">
                          <p className="text-xs font-semibold text-ink flex items-center gap-1.5">
                            <Plus className="w-4 h-4 text-wine" />
                            Add another{" "}
                            {getCategoryBySlug(activeCategory || "")?.shortName}
                          </p>
                          {candidateAdditions.map((cand) => (
                            <button
                              key={cand.id}
                              type="button"
                              onClick={() => toggleCompareVendor(cand.id)}
                              className="w-full text-left p-2 rounded-xl bg-white border border-shell hover:border-wine text-xs font-medium text-soft transition-colors"
                            >
                              + {cand.name}
                            </button>
                          ))}
                        </div>
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-shell/45 text-sm">
                  {/* Starting Price */}
                  <tr>
                    <th
                      scope="row"
                      className="p-4 bg-cream font-semibold text-ink"
                    >
                      Est. Starting Price
                    </th>
                    {compared.map((v) => (
                      <td key={v.id} className="p-4">
                        <div className="flex items-center gap-2">
                          <span className="text-lg font-bold text-wine">
                            {formatINR(v.startingPrice)}
                          </span>
                          {v.startingPrice === lowestPrice &&
                            compared.length > 1 && (
                              <span className="text-[10px] font-bold uppercase bg-emerald-50 border border-emerald-200 text-emerald-800 px-2 py-0.5 rounded-full">
                                Lowest starting rate
                              </span>
                            )}
                        </div>
                        <span className="text-xs text-muted">
                          {v.priceUnit}
                        </span>
                      </td>
                    ))}
                    {compared.length < 3 && candidateAdditions.length > 0 && (
                      <td className="bg-cream/40" />
                    )}
                  </tr>

                  {/* Rating & Verification */}
                  <tr>
                    <th
                      scope="row"
                      className="p-4 bg-cream font-semibold text-ink"
                    >
                      Rating & Reviews
                    </th>
                    {compared.map((v) => (
                      <td key={v.id} className="p-4">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center gap-1 font-bold text-ink">
                            <Star className="w-4 h-4 text-marigold fill-marigold" />
                            {v.rating.toFixed(1)}
                          </span>
                          <span className="text-xs text-muted">
                            ({v.reviewCount} reviews)
                          </span>
                          {v.rating === highestRating &&
                            compared.length > 1 && (
                              <span className="text-[10px] font-bold uppercase bg-shell/35 border border-shell text-wine px-2 py-0.5 rounded-full">
                                Top Rated
                              </span>
                            )}
                        </div>
                        {v.verified && (
                          <span className="inline-flex items-center gap-1 text-xs text-wine mt-1">
                            <BadgeCheck className="w-3.5 h-3.5 text-wine" />{" "}
                            Verified Partner
                          </span>
                        )}
                      </td>
                    ))}
                    {compared.length < 3 && candidateAdditions.length > 0 && (
                      <td className="bg-cream/40" />
                    )}
                  </tr>

                  {/* Availability */}
                  <tr>
                    <th
                      scope="row"
                      className="p-4 bg-cream font-semibold text-ink"
                    >
                      Availability
                    </th>
                    {compared.map((v) => (
                      <td key={v.id} className="p-4">
                        <span
                          className={`inline-block text-xs font-semibold px-2.5 py-1 rounded-full border ${
                            (date
                              ? dayStatus(v, date)
                              : v.availability.status) === "Available"
                              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                              : "bg-amber-50 border-amber-200 text-amber-800"
                          }`}
                        >
                          {date ? dayStatus(v, date) : v.availability.status}
                        </span>
                        <p className="text-xs text-muted mt-1">
                          {v.responseTime}
                        </p>
                      </td>
                    ))}
                    {compared.length < 3 && candidateAdditions.length > 0 && (
                      <td className="bg-cream/40" />
                    )}
                  </tr>

                  {/* Specifications / Capacity */}
                  <tr>
                    <th
                      scope="row"
                      className="p-4 bg-cream font-semibold text-ink"
                    >
                      Specifications
                    </th>
                    {compared.map((v) => (
                      <td
                        key={v.id}
                        className="p-4 text-xs text-soft space-y-1"
                      >
                        {v.capacity && (
                          <p className="font-semibold text-ink">
                            Capacity: {v.capacity.min}–{v.capacity.max} guests
                          </p>
                        )}
                        {v.facilities?.slice(0, 4).map((f) => (
                          <p key={f} className="flex items-center gap-1.5">
                            <Check className="w-3.5 h-3.5 text-wine" />
                            {f}
                          </p>
                        ))}
                        {v.experienceMeta && (
                          <p className="font-medium text-wine">
                            {v.experienceMeta}
                          </p>
                        )}
                      </td>
                    ))}
                    {compared.length < 3 && candidateAdditions.length > 0 && (
                      <td className="bg-cream/40" />
                    )}
                  </tr>

                  {/* Package and deliverables */}
                  <tr>
                    <th
                      scope="row"
                      className="p-4 bg-cream font-semibold text-ink"
                    >
                      Package and deliverables
                    </th>
                    {compared.map((v) => {
                      const pkg = selected(v);
                      return (
                        <td
                          key={v.id}
                          className="p-4 text-xs text-soft space-y-1.5"
                        >
                          <p className="font-semibold text-ink">
                            {pkg ? (
                              <>
                                <select
                                  aria-label={"Package for " + v.name}
                                  className="max-w-48 p-2 border rounded-lg"
                                  value={pkg.id}
                                  onChange={(e) =>
                                    setChoices({
                                      ...choices,
                                      [v.id]: e.target.value,
                                    })
                                  }
                                >
                                  {v.packages.map((p) => (
                                    <option key={p.id} value={p.id}>
                                      {p.name}
                                    </option>
                                  ))}
                                </select>
                                <span className="block">
                                  {formatINR(pkg.price)} {pkg.unit}
                                </span>
                              </>
                            ) : (
                              "No packages listed"
                            )}
                          </p>
                          <ul className="space-y-1">
                            {pkg?.deliverables.map((d) => (
                              <li key={d} className="flex items-start gap-1.5">
                                <Check className="w-3.5 h-3.5 text-wine shrink-0 mt-0.5" />
                                <span>{d}</span>
                              </li>
                            ))}
                          </ul>
                        </td>
                      );
                    })}
                    {compared.length < 3 && candidateAdditions.length > 0 && (
                      <td className="bg-cream/40" />
                    )}
                  </tr>

                  {/* Additional Charges */}
                  <tr>
                    <th
                      scope="row"
                      className="p-4 bg-cream font-semibold text-ink"
                    >
                      Additional Charges
                    </th>
                    {compared.map((v) => (
                      <td key={v.id} className="p-4 text-xs text-muted">
                        {v.additionalCharges.join(" · ") || "None specified"}
                      </td>
                    ))}
                    {compared.length < 3 && candidateAdditions.length > 0 && (
                      <td className="bg-cream/40" />
                    )}
                  </tr>

                  {/* Actions */}
                  <tr>
                    <th
                      scope="row"
                      className="p-4 bg-cream font-semibold text-ink"
                    >
                      Next Step
                    </th>
                    {compared.map((v) => (
                      <td key={v.id} className="p-4">
                        <div className="flex flex-col gap-2">
                          <button
                            type="button"
                            onClick={() => setQuoteVendor(v)}
                            className="w-full py-2 rounded-xl luxury-gradient-btn text-cream text-xs font-semibold"
                          >
                            Customize & Get Quote
                          </button>
                          <Link
                            state={{ from: "/compare", date }}
                            to={`/vendor/${v.id}`}
                            className="w-full py-2 rounded-xl border border-shell bg-cream text-center text-xs font-semibold text-ink hover:border-wine"
                          >
                            Open Full Profile
                          </Link>
                        </div>
                      </td>
                    ))}
                    {compared.length < 3 && candidateAdditions.length > 0 && (
                      <td className="bg-cream/40" />
                    )}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      <CustomQuoteBuilderModal
        key={quoteVendor?.id}
        preferredDate={date}
        packageName={quoteVendor ? selected(quoteVendor)?.name : undefined}
        vendor={quoteVendor}
        open={Boolean(quoteVendor)}
        onClose={() => setQuoteVendor(null)}
      />
    </PageTransition>
  );
};
