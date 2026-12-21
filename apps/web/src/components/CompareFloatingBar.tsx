import React from "react";
import { Link, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, GitCompareArrows, X } from "lucide-react";
import { useApp } from "../context/AppContext";
import { SafeImage } from "./ui/SafeImage";

export const CompareFloatingBar: React.FC = () => {
  const { compareVendorIds, vendors, removeCompareVendor, clearCompare } =
    useApp();
  const compared = compareVendorIds
    .map((id) =>
      vendors.find((v) => v.id === id && v.verificationStatus === "approved"),
    )
    .filter((v): v is NonNullable<typeof v> => Boolean(v));

  const { pathname } = useLocation();
  if (
    pathname === "/compare" ||
    compared.length === 0 ||
    /^\/(login|register)\/?$/i.test(pathname)
  )
    return null;

  return (
    <AnimatePresence>
      <motion.div
        role="region"
        aria-label="Vendor comparison"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 24 }}
        className="pointer-events-auto min-w-0 w-full max-w-3xl peer"
      >
        <div className="bg-berry text-cream rounded-2xl shadow-[0_16px_45px_rgba(133,14,46,0.35)] border border-marigold/45 px-2 py-2 sm:px-4 sm:py-3 flex flex-wrap items-center justify-between gap-1 sm:gap-3">
          <div className="flex items-center gap-3 flex-wrap">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FFE0B2] uppercase tracking-wider">
              <GitCompareArrows className="w-4 h-4" />
              Compare ({compared.length}/3)
            </div>
            <div className="hidden md:flex items-center gap-2 flex-wrap">
              {compared.map((v) => (
                <div
                  key={v.id}
                  className="inline-flex items-center gap-2 bg-white/10 rounded-xl pl-1.5 pr-2 py-1 text-xs"
                >
                  <SafeImage
                    src={v.coverImage}
                    alt={v.name}
                    className="w-6 h-6 rounded-lg object-cover"
                  />
                  <span className="max-w-[130px] truncate font-medium">
                    {v.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeCompareVendor(v.id)}
                    aria-label={`Remove ${v.name} from compare`}
                    className="grid size-7 place-items-center text-white/90 hover:text-white"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-1 ml-auto">
            <button
              type="button"
              onClick={clearCompare}
              className="text-xs text-white/90 hover:text-white px-2.5 py-2"
            >
              Clear
            </button>
            <Link
              to="/compare"
              className="inline-flex items-center gap-1.5 bg-marigold hover:bg-[#DFBA85] text-ink text-xs font-bold px-4 py-2 rounded-xl transition-all"
            >
              Compare Now
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
