import React from "react";
import { Link, useLocation } from "react-router-dom";
import { motion } from "motion/react";
import {
  BadgeCheck,
  Camera,
  Clock,
  GitCompareArrows,
  Heart,
  Leaf,
  MapPin,
  Sparkles,
  Star,
  Users,
  Utensils,
} from "lucide-react";
import { Vendor } from "../types";
import { formatINR } from "../utils/format";
import { getCategoryBySlug } from "../data/categories";
import { useApp } from "../context/AppContext";
import { SafeImage } from "./ui/SafeImage";

interface VendorCardProps {
  vendor: Vendor;
  layout?: "grid" | "list";
  onRequestQuote?: (vendor: Vendor) => void;
}

export const VendorCard: React.FC<VendorCardProps> = ({
  vendor,
  layout = "grid",
  onRequestQuote,
}) => {
  const {
    savedVendorIds,
    compareVendorIds,
    toggleSaveVendor,
    toggleCompareVendor,
  } = useApp();
  const location = useLocation();
  const profileState = {
    from: location.pathname,
    date: new URLSearchParams(location.search).get("date"),
  };
  const isSaved = savedVendorIds.includes(vendor.id);
  const isCompared = compareVendorIds.includes(vendor.id);
  const category = getCategoryBySlug(vendor.category);

  const renderCategoryHighlight = () => {
    if (vendor.capacity) {
      return (
        <div className="flex flex-wrap items-center gap-2 text-xs text-soft">
          <span className="inline-flex items-center gap-1 bg-cream border border-shell/80 px-2.5 py-1 rounded-full">
            <Users className="w-3.5 h-3.5 text-wine" />
            {vendor.capacity.min}–{vendor.capacity.max} guests
          </span>
          {vendor.facilities?.slice(0, 2).map((fac) => (
            <span
              key={fac}
              className="bg-white border border-shell/70 px-2.5 py-1 rounded-full text-muted"
            >
              {fac}
            </span>
          ))}
        </div>
      );
    }

    if (vendor.cuisineTypes?.length) {
      return (
        <div className="flex flex-wrap items-center gap-2 text-xs text-soft">
          <span className="inline-flex items-center gap-1 bg-cream border border-shell/80 px-2.5 py-1 rounded-full">
            <Utensils className="w-3.5 h-3.5 text-wine" />
            Veg {formatINR(vendor.perPlateVeg || vendor.startingPrice)} · Mixed{" "}
            {formatINR(vendor.perPlateNonVeg || vendor.startingPrice + 200)}
          </span>
          {vendor.cuisineTypes.slice(0, 2).map((c) => (
            <span
              key={c}
              className="bg-white border border-shell/70 px-2.5 py-1 rounded-full text-muted"
            >
              {c}
            </span>
          ))}
        </div>
      );
    }

    if (vendor.photographyStyle?.length) {
      return (
        <div className="flex flex-wrap items-center gap-2 text-xs text-soft">
          <span className="inline-flex items-center gap-1 bg-cream border border-shell/80 px-2.5 py-1 rounded-full">
            <Camera className="w-3.5 h-3.5 text-wine" />
            {vendor.packages.length} packages
          </span>
          {vendor.photographyStyle.slice(0, 2).map((st) => (
            <span
              key={st}
              className="bg-white border border-shell/70 px-2.5 py-1 rounded-full text-muted"
            >
              {st}
            </span>
          ))}
        </div>
      );
    }

    if (vendor.decorThemes?.length || vendor.makeupStyles?.length) {
      const tags = vendor.decorThemes ?? vendor.makeupStyles ?? [];
      return (
        <div className="flex flex-wrap items-center gap-1.5 text-xs text-soft">
          {tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="bg-cream border border-shell/80 px-2.5 py-1 rounded-full"
            >
              {tag}
            </span>
          ))}
        </div>
      );
    }

    if (vendor.experienceMeta) {
      return (
        <div className="flex flex-wrap items-center gap-2 text-xs text-wine">
          <span className="inline-flex items-center gap-1 bg-shell/30 border border-shell text-wine font-medium px-2.5 py-1 rounded-full">
            <Sparkles className="w-3.5 h-3.5 text-marigold" />
            {vendor.experienceMeta}
          </span>
        </div>
      );
    }

    return null;
  };

  const trustTierLabel = vendor.verificationBadges?.includes("Premium Trust")
    ? "Premium Trust"
    : vendor.verified
      ? "Verified"
      : null;

  return (
    <motion.article
      layout
      className={`group glass-card rounded-2xl overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:border-wine/55 hover:shadow-[0_18px_42px_rgba(133,14,46,0.12)] ${
        layout === "list" ? "flex flex-col md:flex-row" : "flex flex-col"
      }`}
    >
      {/* Image */}
      <div
        className={`relative overflow-hidden bg-cream shrink-0 ${
          layout === "list"
            ? "md:w-72 lg:w-80 aspect-[16/10] md:aspect-auto"
            : "aspect-[16/10]"
        }`}
      >
        <Link
          state={profileState}
          to={`/vendor/${vendor.id}`}
          className="block w-full h-full"
        >
          <SafeImage
            src={vendor.coverImage}
            alt={vendor.name}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/65 via-transparent to-transparent pointer-events-none" />
        </Link>

        {/* Top badges */}
        <div className="absolute top-3 left-3 right-3 flex items-start justify-between gap-2 pointer-events-none">
          <div className="flex flex-wrap gap-1.5">
            {trustTierLabel && (
              <span className="inline-flex items-center gap-1 bg-cream/95 backdrop-blur-md border border-marigold/60 text-wine text-[11px] font-semibold px-2.5 py-1 rounded-full shadow-sm">
                <BadgeCheck className="w-3.5 h-3.5 text-marigold" />
                {trustTierLabel}
              </span>
            )}
            {vendor.sustainable && (
              <span className="inline-flex items-center gap-1 bg-emerald-950/85 backdrop-blur-md border border-emerald-400/30 text-emerald-100 text-[11px] font-medium px-2.5 py-1 rounded-full">
                <Leaf className="w-3 h-3 text-marigold" />
                Eco
              </span>
            )}
            {vendor.urgentAvailable && (
              <span className="inline-flex items-center gap-1 bg-berry/95 backdrop-blur-md border border-shell/40 text-cream text-[11px] font-medium px-2 py-1 rounded-full">
                <Clock className="w-3 h-3 text-marigold" />
                24–48h
              </span>
            )}
          </div>

          <button
            type="button"
            aria-pressed={isSaved}
            onClick={() => toggleSaveVendor(vendor.id)}
            aria-label={isSaved ? "Remove from shortlist" : "Save vendor"}
            className={`pointer-events-auto p-2 rounded-full backdrop-blur-md transition-all duration-150 active:scale-90 ${
              isSaved
                ? "bg-berry text-cream shadow-md"
                : "bg-cream/90 border border-shell text-wine hover:bg-white"
            }`}
          >
            <Heart className={`w-4 h-4 ${isSaved ? "fill-current" : ""}`} />
          </button>
        </div>

        <div className="absolute bottom-2.5 left-3 flex items-center gap-1.5">
          <span className="bg-ink/80 backdrop-blur-md border border-white/15 text-cream text-[11px] font-medium px-2.5 py-0.5 rounded-full">
            {category?.shortName || vendor.category}
          </span>
          <span
            className={`text-[11px] font-medium px-2 py-0.5 rounded-full backdrop-blur-md border ${
              vendor.availability.status === "Available"
                ? "bg-cream/95 border-marigold/50 text-wine"
                : "bg-shell/95 border-wine/30 text-wine"
            }`}
          >
            {vendor.availability.status}
          </span>
        </div>
      </div>

      {/* Body */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3.5">
        <div>
          <div className="flex items-start justify-between gap-2">
            <div>
              <Link
                state={profileState}
                to={`/vendor/${vendor.id}`}
                className="font-serif-editorial text-lg font-semibold text-ink hover:text-wine transition-colors line-clamp-1"
              >
                {vendor.name}
              </Link>
              <p className="text-xs text-muted flex items-center gap-1 mt-0.5">
                <MapPin className="w-3.5 h-3.5 text-wine shrink-0" />
                {vendor.locality}
              </p>
            </div>
            <div className="flex items-center gap-1 bg-cream border border-shell px-2 py-1 rounded-lg shrink-0">
              <Star className="w-3.5 h-3.5 text-marigold fill-marigold" />
              <span className="text-xs font-bold text-ink">
                {vendor.rating.toFixed(1)}
              </span>
              <span className="text-[11px] text-control">
                ({vendor.reviewCount})
              </span>
            </div>
          </div>

          <p className="text-sm text-soft mt-2 line-clamp-2">
            {vendor.tagline}
          </p>

          <div className="mt-3">{renderCategoryHighlight()}</div>
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-shell/50 flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-[11px] uppercase tracking-wider text-control block">
              Est. starting from
            </span>
            <div className="flex items-baseline gap-1">
              <span className="text-base font-bold text-wine">
                {formatINR(vendor.startingPrice)}
              </span>
              <span className="text-xs text-muted">{vendor.priceUnit}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-pressed={isCompared}
              onClick={() => toggleCompareVendor(vendor.id)}
              className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-2 rounded-xl border transition-colors ${
                isCompared
                  ? "bg-berry text-cream border-wine"
                  : "bg-cream text-wine border-shell hover:border-wine"
              }`}
              title="Add to side-by-side comparison"
            >
              <GitCompareArrows className="w-3.5 h-3.5" />
              {isCompared ? "Comparing" : "Compare"}
            </button>

            {onRequestQuote ? (
              <button
                type="button"
                onClick={() => onRequestQuote(vendor)}
                className="inline-flex items-center justify-center text-xs font-semibold px-3.5 py-2 rounded-xl luxury-gradient-btn text-white transition-all"
              >
                Customize & Quote
              </button>
            ) : (
              <Link
                state={profileState}
                to={`/vendor/${vendor.id}`}
                className="inline-flex items-center justify-center text-xs font-semibold px-3.5 py-2 rounded-xl luxury-gradient-btn text-white transition-all"
              >
                View Profile
              </Link>
            )}
          </div>
        </div>
      </div>
    </motion.article>
  );
};
