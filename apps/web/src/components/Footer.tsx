import React from "react";
import { Link } from "react-router-dom";
import { RotateCcw, Sparkles } from "lucide-react";
import { BRAND_CONFIG } from "../data/brand";
import { useApp } from "../context/AppContext";
import { useAuth } from "../context/AuthContext";
import { SafeImage } from "./ui/SafeImage";

const FOOTER_GALLERY = [
  {
    src: "/images/hero-celebration.jpg",
    label: "Royal Weddings",
    height: "h-36 sm:h-44",
  },
  {
    src: "/images/decor-mandap.jpg",
    label: "Floral Architecture",
    height: "h-44 sm:h-52",
  },
  {
    src: "/images/catering-feast.jpg",
    label: "Curated Catering",
    height: "h-32 sm:h-40",
  },
  {
    src: "/images/photography-couple.jpg",
    label: "Editorial Stories",
    height: "h-44 sm:h-52",
  },
  {
    src: "/images/celebrity-stage.jpg",
    label: "Live Concerts",
    height: "h-36 sm:h-44",
  },
  {
    src: "/images/orchestra-live.jpg",
    label: "Stage & Sound",
    height: "h-40 sm:h-48",
  },
];

export const Footer: React.FC = () => {
  const { resetDemoData } = useApp();
  const { user, isAuthenticated } = useAuth();

  const portalLink =
    !isAuthenticated || !user
      ? { label: "Customer Wallet & Quotes", to: "/dashboard/customer" }
      : user.role === "vendor"
        ? { label: "Vendor Studio & Leads", to: "/dashboard/vendor" }
        : user.role === "organizer"
          ? { label: "Organizer & QR Scanner", to: "/dashboard/organizer" }
          : user.role === "admin"
            ? { label: "Admin Console", to: "/dashboard/admin" }
            : user.role === "superadmin"
              ? { label: "Super Admin Console", to: "/dashboard/admin" }
              : {
                  label: "Customer Wallet & Quotes",
                  to: "/dashboard/customer",
                };

  return (
    <footer className="bg-deep text-cream mt-16 border-t border-marigold/35 overflow-hidden">
      {/* Signature Horizontal Moving Image Gallery */}
      <div className="pt-12 pb-8 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-marigold">
              Celebrations Curated With Grace
            </p>
            <h2 className="font-serif-editorial text-3xl sm:text-5xl font-semibold tracking-tight text-white mt-1">
              {BRAND_CONFIG.name}
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-petal/90 max-w-md">
            Weddings, concerts, corporate galas & bespoke experiences across{" "}
            {BRAND_CONFIG.city}.
          </p>
        </div>

        <div className="relative w-full overflow-hidden">
          <div className="flex items-end gap-4 w-max animate-marquee px-2">
            {[...FOOTER_GALLERY, ...FOOTER_GALLERY].map((item, idx) => (
              <div
                key={`${item.label}-${idx}`}
                className={`group relative w-44 sm:w-56 ${item.height} rounded-2xl overflow-hidden border border-white/15 shrink-0 shadow-lg`}
              >
                <SafeImage
                  src={item.src}
                  alt={item.label}
                  className="w-full h-full object-cover editorial-image-zoom"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-transparent" />
                <span className="absolute bottom-2.5 left-3 text-[11px] font-medium tracking-wide text-cream">
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-white/15">
          <div className="md:col-span-4 space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="font-serif-editorial text-2xl font-bold tracking-tight text-white">
                {BRAND_CONFIG.name}
              </span>
              <span className="text-[10px] uppercase tracking-[0.18em] px-2.5 py-0.5 rounded-full bg-berry border border-marigold/45 text-cream">
                {BRAND_CONFIG.city}
              </span>
            </div>
            <p className="text-sm text-petal max-w-sm leading-relaxed">
              Organize any celebration, book verified professionals, reserve
              authorized celebrities, create combined invitations, and customize
              every quotation.
            </p>
            <div className="inline-flex items-center gap-1.5 text-xs text-[#FFE0B2] bg-white/10 border border-marigold/30 px-3 py-1.5 rounded-full">
              <Sparkles className="w-3.5 h-3.5" />
              {BRAND_CONFIG.demoNotice}
            </div>
          </div>

          <div className="md:col-span-2 space-y-2.5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-marigold">
              Marketplace
            </h2>
            <ul className="space-y-2 text-sm text-petal">
              <li>
                <Link
                  to="/explore"
                  className="hover:text-white transition-colors"
                >
                  Find Vendors
                </Link>
              </li>
              <li>
                <Link
                  to="/services"
                  className="hover:text-white transition-colors"
                >
                  Explore Services
                </Link>
              </li>
              <li>
                <Link
                  to="/celebrities"
                  className="hover:text-white transition-colors"
                >
                  Celebrity Booking
                </Link>
              </li>
              <li>
                <Link
                  to="/events"
                  className="hover:text-white transition-colors"
                >
                  Explore Events
                </Link>
              </li>
              <li>
                <Link
                  to="/rentals"
                  className="hover:text-white transition-colors"
                >
                  Equipment & Outfits
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-2.5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-marigold">
              Plan & Community
            </h2>
            <ul className="space-y-2 text-sm text-petal">
              <li>
                <Link
                  to="/my-events"
                  className="hover:text-white transition-colors"
                >
                  My Events (Folders & Functions)
                </Link>
              </li>
              <li>
                <Link
                  to="/invitations"
                  className="hover:text-white transition-colors"
                >
                  Multi-Event Invites & Gifting
                </Link>
              </li>
              <li>
                <Link
                  to="/ai-planner"
                  className="hover:text-white transition-colors"
                >
                  AI Event Organizer
                </Link>
              </li>
              <li>
                <Link
                  to="/inspiration"
                  className="hover:text-white transition-colors"
                >
                  Inspiration Gallery
                </Link>
              </li>
              <li>
                <Link
                  to="/compare"
                  className="hover:text-white transition-colors"
                >
                  Compare Providers
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-2.5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-marigold">
              Portal & Concierge
            </h2>
            <ul className="space-y-2 text-sm text-petal">
              <li>
                <Link
                  to={portalLink.to}
                  className="hover:text-white transition-colors font-medium text-white"
                >
                  {portalLink.label}
                </Link>
              </li>
              {(!isAuthenticated || !user) && (
                <li>
                  <Link
                    to="/login"
                    className="hover:text-white transition-colors"
                  >
                    Sign In / Create Account
                  </Link>
                </li>
              )}
              <li className="text-xs text-petal pt-1">
                {BRAND_CONFIG.supportEmail}
              </li>
              <li className="text-xs text-petal">
                {BRAND_CONFIG.supportPhone} · {BRAND_CONFIG.city}
              </li>
            </ul>
            <button
              type="button"
              onClick={resetDemoData}
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-cream bg-berry hover:bg-white/20 border border-shell/35 px-3 py-1.5 rounded-lg transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Demo Data
            </button>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-petal">
          <p>
            © {new Date().getFullYear()} {BRAND_CONFIG.name}. Simulated BRD
            prototype — all transactions, tickets & KYC checks are simulated.
          </p>
          <p>
            Protected PII policy: PAN, Aadhaar & bank numbers remain masked in
            public UI.
          </p>
        </div>
      </div>
    </footer>
  );
};
