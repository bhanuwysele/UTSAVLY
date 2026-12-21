import React, { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { VendorCalendar } from "../components/VendorCalendar";
import { isCalendarDate, todayInHyderabad } from "@utsavly/shared";
import { useLocation } from "react-router-dom";
import {
  ArrowLeft,
  BadgeCheck,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  GitCompareArrows,
  Heart,
  Leaf,
  MapPin,
  MessageSquare,
  PlusCircle,
  Share2,
  ShieldCheck,
  Star,
  Users,
  X,
  Zap,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { useAuth } from "../context/AuthContext";
import { getCategoryBySlug } from "../data/categories";
import { formatINR, formatShortDate } from "../utils/format";
import { QuoteEnquiryModal } from "../components/QuoteEnquiryModal";
import { CustomQuoteBuilderModal } from "../components/CustomQuoteBuilderModal";
import { SafeImage } from "../components/ui/SafeImage";
import { Modal } from "../components/ui/Modal";
import { PageTransition } from "../components/ui/PageTransition";

type ProfileTab =
  "overview" | "portfolio" | "packages" | "availability" | "reviews" | "faqs";

export const VendorProfilePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  return <Profile key={id} id={id} />;
};
function Profile({ id }: { id?: string }) {
  const navigate = useNavigate();
  const location = useLocation();
  const initial = location.state?.date ?? "";
  const [date, select] = useState(
    isCalendarDate(initial) && initial >= todayInHyderabad() ? initial : "",
  );
  const [packageName, choose] = useState("");
  const { activeVendorId } = useApp();
  const {
    vendors,
    savedVendorIds,
    compareVendorIds,
    toggleSaveVendor,
    toggleCompareVendor,
    showToast,
    events,
    activeEventId,
    addVendorToEventFunction,
    updateVendorProfile,
  } = useApp();
  const { user, isAuthenticated } = useAuth();

  const vendor = vendors.find((v) => v.id === id);
  const isVendorView =
    isAuthenticated && user?.role === "vendor" && activeVendorId === id;
  const [activeTab, setActiveTab] = useState<ProfileTab>("overview");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [quoteMode, setQuoteMode] = useState<"quote" | "contact" | null>(null);
  const [editOpen, setEditOpen] = useState(false);

  // Edit Profile form state
  const [editName, setEditName] = useState("");
  const [editTagline, setEditTagline] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editLocality, setEditLocality] = useState("");
  const [editAddress, setEditAddress] = useState("");
  const [editResponseTime, setEditResponseTime] = useState("");
  const [editStartingPrice, setEditStartingPrice] = useState(0);
  const [editPriceUnit, setEditPriceUnit] = useState("");
  const [editGallery, setEditGallery] = useState<string[]>([]);
  const [newImageUrl, setNewImageUrl] = useState("");
  const [editError, setEditError] = useState("");

  // Overview / About inline edit state
  const [editingAbout, setEditingAbout] = useState(false);
  const [aboutText, setAboutText] = useState("");

  // Packages management state
  const [pkgFormOpen, setPkgFormOpen] = useState(false);
  const [editingPkgId, setEditingPkgId] = useState<string | null>(null);
  const [pkgName, setPkgName] = useState("");
  const [pkgSummary, setPkgSummary] = useState("");
  const [pkgPrice, setPkgPrice] = useState(0);
  const [pkgUnit, setPkgUnit] = useState("per event");
  const [pkgDeliverables, setPkgDeliverables] = useState("");

  // Availability management state
  const [newAvailDate, setNewAvailDate] = useState("");
  const [newAvailStatus, setNewAvailStatus] = useState<"available" | "blocked">(
    "available",
  );

  const openEditModal = () => {
    if (!vendor) return;
    setEditName(vendor.name);
    setEditTagline(vendor.tagline);
    setEditDescription(vendor.description);
    setEditLocality(vendor.locality);
    setEditAddress(vendor.address || "");
    setEditResponseTime(vendor.responseTime);
    setEditStartingPrice(vendor.startingPrice);
    setEditPriceUnit(vendor.priceUnit);
    setEditGallery(vendor.gallery || []);
    setNewImageUrl("");
    setEditError("");
    setEditOpen(true);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vendor) return;
    if (!editName.trim()) {
      setEditError("Business name is required.");
      return;
    }
    if (editStartingPrice < 0 || Number.isNaN(editStartingPrice)) {
      setEditError("Starting price must be a valid non-negative number.");
      return;
    }
    updateVendorProfile(vendor.id, {
      name: editName.trim(),
      tagline: editTagline.trim(),
      description: editDescription.trim(),
      locality: editLocality.trim(),
      address: editAddress.trim() || vendor.address,
      responseTime: editResponseTime.trim() || vendor.responseTime,
      startingPrice: Number(editStartingPrice),
      priceUnit: editPriceUnit.trim() || vendor.priceUnit,
      gallery: editGallery.length > 0 ? editGallery : vendor.gallery,
    });
    showToast(
      "Profile updated",
      `${editName.trim()} changes are now live on the marketplace.`,
      "success",
    );
    setEditOpen(false);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setEditGallery((prev) => [...prev, reader.result as string]);
      }
    };
    reader.readAsDataURL(file);
  };

  if (!vendor || (!isVendorView && vendor.verificationStatus !== "approved")) {
    return (
      <PageTransition>
        <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
          <h1 className="font-serif-editorial text-3xl font-semibold text-ink">
            Vendor Not Found
          </h1>
          <p className="text-sm text-soft">
            This provider may have been moved or removed.
          </p>
          <Link
            to="/explore"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl luxury-gradient-btn text-cream text-sm font-semibold"
          >
            Back to Explore
          </Link>
        </div>
      </PageTransition>
    );
  }

  const category = getCategoryBySlug(vendor.category);
  const photos = Array.from(
    new Set([vendor.coverImage, ...vendor.gallery].filter(Boolean)),
  );
  const isSaved = savedVendorIds.includes(vendor.id);
  const isCompared = compareVendorIds.includes(vendor.id);
  const activeEvent = events.find((e) => e.id === activeEventId) || events[0];

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
    } catch {
      showToast(
        "Copy unavailable",
        "Copy the profile URL from your address bar.",
        "warning",
      );
      return;
    }
    showToast(
      "Profile link copied",
      `${vendor.name} link ready to share.`,
      "info",
    );
  };

  const [assign, setAssign] = useState(false);
  const [parent, pick] = useState(activeEvent?.id);
  const target = events.find((ev) => ev.id === parent);
  const handleAddToEvent = () => setAssign(true);
  const tabs: { key: ProfileTab; label: string }[] = [
    { key: "overview", label: "Overview" },
    { key: "portfolio", label: `Portfolio (${photos.length})` },
    { key: "packages", label: `Packages (${vendor.packages.length})` },
    { key: "availability", label: "Availability" },
    { key: "reviews", label: `Reviews (${vendor.reviews.length})` },
    { key: "faqs", label: `FAQs (${vendor.faqs.length})` },
  ];

  return (
    <PageTransition>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-12">
        {/* Back Breadcrumb */}
        <div className="mb-4 flex items-center justify-between">
          <button
            type="button"
            onClick={() =>
              location.state?.from ? navigate(-1) : navigate("/explore")
            }
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-soft hover:text-wine transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to results
          </button>
          {vendor.isDemoSample && (
            <span className="text-[11px] font-medium bg-cream border border-shell text-muted px-2.5 py-1 rounded-full">
              Demonstration Sample Profile
            </span>
          )}
        </div>

        {/* Cover Hero */}
        <div className="glass-card rounded-3xl overflow-hidden shadow-xl">
          <div className="relative flex flex-col justify-end min-h-96 sm:min-h-80 lg:min-h-96 bg-deep">
            <SafeImage
              src={vendor.coverImage}
              alt={vendor.name}
              className="absolute inset-0 w-full h-full object-cover cursor-pointer"
              onClick={() => setLightboxIndex(0)}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/45 to-transparent pointer-events-none" />
            <div className="relative px-5 pb-4 pt-28 flex flex-wrap items-end justify-between gap-3 text-cream">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  {isVendorView && (
                    <button
                      type="button"
                      onClick={openEditModal}
                      className="px-4 py-1.5 rounded-full luxury-gradient-btn text-cream text-xs font-semibold cursor-pointer"
                    >
                      Edit Profile
                    </button>
                  )}
                  <span className="bg-berry/90 backdrop-blur-md border border-shell/40 text-cream text-xs font-semibold px-3 py-1 rounded-full">
                    {category?.name || vendor.category}
                  </span>
                  {vendor.verified && (
                    <span className="inline-flex items-center gap-1 bg-emerald-950/85 border border-emerald-400/35 text-emerald-200 text-xs font-semibold px-3 py-1 rounded-full">
                      <BadgeCheck className="w-3.5 h-3.5" />
                      UTSAVLY Verified
                    </span>
                  )}
                </div>
                <h1 className="font-serif-editorial text-2xl sm:text-4xl font-semibold break-words text-cream">
                  {vendor.name}
                </h1>
                <p className="text-xs sm:text-sm text-petal flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-marigold" />
                  {vendor.address}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setLightboxIndex(0)}
                className="px-3.5 py-2 rounded-xl bg-deep/90 border border-marigold/45 text-cream text-xs font-semibold hover:bg-berry transition-colors"
              >
                View Gallery ({photos.length})
              </button>
            </div>
          </div>

          {/* Action Bar */}
          <div className="px-5 py-4 bg-white border-t border-shell/60 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-1.5">
                <Star className="w-5 h-5 text-marigold fill-marigold" />
                <span className="text-base font-bold text-ink">
                  {vendor.rating.toFixed(1)}
                </span>
                <span className="text-xs text-muted">
                  ({vendor.reviewCount} reviews)
                </span>
              </div>
              <span className="text-petal">|</span>
              <div>
                <span className="text-xs text-muted">Est. starting from </span>
                <span className="text-base font-bold text-wine">
                  {formatINR(vendor.startingPrice)}
                </span>{" "}
                <span className="text-xs text-muted">{vendor.priceUnit}</span>
              </div>
              <span className="hidden sm:inline text-petal">|</span>
              <span className="hidden sm:inline-flex items-center gap-1 text-xs font-medium text-wine bg-shell/30 border border-shell px-2.5 py-1 rounded-full">
                <Clock className="w-3.5 h-3.5" />
                {vendor.responseTime}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {!isVendorView && (
                <>
                  <button
                    type="button"
                    aria-pressed={isSaved}
                    onClick={() => toggleSaveVendor(vendor.id)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                      isSaved
                        ? "bg-berry text-cream border-wine"
                        : "bg-cream text-ink border-shell hover:border-wine"
                    }`}
                  >
                    <Heart
                      className={`w-3.5 h-3.5 ${isSaved ? "fill-current" : ""}`}
                    />
                    {isSaved ? "Saved" : "Save Vendor"}
                  </button>

                  <button
                    type="button"
                    aria-pressed={isCompared}
                    onClick={() => toggleCompareVendor(vendor.id)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                      isCompared
                        ? "bg-berry text-cream border-wine"
                        : "bg-cream text-ink border-shell hover:border-wine"
                    }`}
                  >
                    <GitCompareArrows className="w-3.5 h-3.5" />
                    {isCompared ? "Comparing" : "Compare"}
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-cream text-ink border border-shell hover:border-wine"
              >
                <Share2 className="w-3.5 h-3.5" />
                Share
              </button>

              {!isVendorView && (
                <button
                  type="button"
                  onClick={handleAddToEvent}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-shell/35 border border-shell text-wine hover:bg-shell/60 transition-colors"
                >
                  <PlusCircle className="w-3.5 h-3.5 text-wine" />
                  Add to My Event
                </button>
              )}
            </div>
          </div>
        </div>

        {!isVendorView && (
          <>
            {" "}
            {/* Mobile enquiry actions */}
            <div className="lg:hidden flex-wrap bg-cream/95 backdrop-blur-xl border-t border-shell px-4 py-3 flex items-center justify-between gap-3">
              <div>
                <span className="text-[10px] uppercase tracking-wider text-muted block">
                  From (est.)
                </span>
                <span className="text-base font-bold text-wine">
                  {formatINR(vendor.startingPrice)}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setQuoteMode("contact")}
                  className="px-3.5 py-2.5 rounded-xl border border-shell bg-white text-xs font-semibold text-ink"
                >
                  Contact
                </button>
                <button
                  type="button"
                  onClick={() => {
                    choose("");
                    setQuoteMode("quote");
                  }}
                  className="px-4 py-2.5 rounded-xl luxury-gradient-btn text-cream text-xs font-semibold"
                >
                  Customize & Quote
                </button>
              </div>
            </div>
          </>
        )}
        {/* Content & Sticky Desktop Enquiry Sidebar */}
        <div className="mt-7 grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* Left Tabs & Content */}
          <div className="lg:col-span-8 min-w-0 space-y-6">
            {/* Tab Bar */}
            <div className="glass-card rounded-2xl p-1.5 flex flex-wrap items-center gap-1">
              {tabs.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  aria-pressed={activeTab === tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors ${
                    activeTab === tab.key
                      ? "luxury-gradient-btn text-cream"
                      : "text-soft hover:text-wine hover:bg-shell/25"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Overview */}
            {activeTab === "overview" && (
              <div className="space-y-6">
                <div className="glass-card rounded-2xl p-6 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-serif-editorial text-xl font-semibold text-ink">
                      About {vendor.name}
                    </h2>
                    {isVendorView && !editingAbout && (
                      <button
                        type="button"
                        onClick={() => {
                          setAboutText(vendor.description);
                          setEditingAbout(true);
                        }}
                        className="px-3 py-1 rounded-full bg-cream border border-shell text-xs font-semibold text-wine hover:border-wine cursor-pointer"
                      >
                        Edit
                      </button>
                    )}
                  </div>
                  {editingAbout ? (
                    <div className="space-y-3">
                      <textarea
                        rows={4}
                        value={aboutText}
                        onChange={(e) => setAboutText(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-shell rounded-xl focus:outline-none focus:border-wine"
                      />
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingAbout(false)}
                          className="px-3.5 py-1.5 rounded-full bg-white border border-shell text-xs font-semibold text-soft"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            updateVendorProfile(vendor.id, {
                              description:
                                aboutText.trim() || vendor.description,
                            });
                            setEditingAbout(false);
                            showToast(
                              "Overview updated",
                              `${vendor.name} description saved.`,
                              "success",
                            );
                          }}
                          className="px-4 py-1.5 rounded-full luxury-gradient-btn text-cream text-xs font-semibold cursor-pointer"
                        >
                          Save
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-soft leading-relaxed">
                      {vendor.description}
                    </p>
                  )}

                  {/* Actual Caterer Menu Catalog Preview if Catering */}
                  {vendor.menuCatalog && vendor.menuCatalog.length > 0 && (
                    <div className="p-4 rounded-2xl bg-gradient-to-br from-cream to-shell/25 border border-shell space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-xs font-bold uppercase tracking-wider text-wine">
                            Caterer Authentic Menu Catalog
                          </p>
                          <p className="text-xs text-soft">
                            Pick exact dishes offered by {vendor.name} before
                            requesting your quote
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            choose("");
                            setQuoteMode("quote");
                          }}
                          className="px-3.5 py-2 rounded-xl luxury-gradient-btn text-cream text-xs font-semibold"
                        >
                          Open Custom Menu Builder
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {vendor.menuCatalog.slice(0, 4).map((sec) => (
                          <div
                            key={sec.sectionName}
                            className="bg-white border border-shell/75 rounded-xl p-3"
                          >
                            <p className="text-xs font-semibold text-ink">
                              {sec.sectionName}
                            </p>
                            <p className="text-[11px] text-muted mt-1 line-clamp-2">
                              {sec.items.map((i) => i.name).join(" · ")}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Progressive TIBV Verification Badges (PII Redacted) */}
                  {vendor.verificationBadges &&
                    vendor.verificationBadges.length > 0 && (
                      <div className="p-4 rounded-2xl bg-cream border border-shell/75 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-wine">
                            <ShieldCheck className="w-4 h-4 text-marigold" />
                            Trust & Verification Badges (TIBV)
                          </span>
                          <span className="text-[11px] text-muted">
                            Sensitive KYC documents remain private
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {vendor.verificationBadges.map((badge) => (
                            <span
                              key={badge}
                              className="inline-flex items-center gap-1 bg-white text-ink border border-shell text-xs font-semibold px-3 py-1 rounded-full"
                            >
                              <BadgeCheck className="w-3.5 h-3.5 text-wine" />
                              {badge}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                  {/* Sustainability & Urgent Badges */}
                  {(vendor.sustainable || vendor.urgentAvailable) && (
                    <div className="flex flex-wrap gap-2.5">
                      {vendor.sustainable &&
                        vendor.sustainabilityTags?.map((tag) => (
                          <span
                            key={tag}
                            className="inline-flex items-center gap-1.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium px-3 py-1.5 rounded-xl"
                          >
                            <Leaf className="w-3.5 h-3.5" />
                            {tag}
                          </span>
                        ))}
                      {vendor.urgentAvailable && (
                        <span className="inline-flex items-center gap-1.5 bg-berry/10 border border-wine/30 text-wine text-xs font-semibold px-3 py-1.5 rounded-xl">
                          <Zap className="w-3.5 h-3.5" />
                          {vendor.urgentRateNote ||
                            "24–48 hr urgent availability"}
                        </span>
                      )}
                    </div>
                  )}

                  {vendor.capacity && (
                    <div className="inline-flex items-center gap-2 bg-cream border border-shell px-4 py-2.5 rounded-xl text-sm font-medium text-ink">
                      <Users className="w-4 h-4 text-wine" />
                      Seating & Floating Capacity: {vendor.capacity.min} to{" "}
                      {vendor.capacity.max} guests
                    </div>
                  )}

                  {vendor.facilities && vendor.facilities.length > 0 && (
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-muted mb-2.5">
                        Key Facilities & Highlights
                      </h3>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                        {vendor.facilities.map((fac) => (
                          <div
                            key={fac}
                            className="flex items-center gap-2 text-xs sm:text-sm text-ink bg-cream px-3 py-2 rounded-xl border border-shell/70"
                          >
                            <Check className="w-4 h-4 text-wine shrink-0" />
                            <span>{fac}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Quick Portfolio Preview */}
                <div className="glass-card rounded-2xl p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-serif-editorial text-xl font-semibold text-ink">
                      Portfolio Highlights
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab("portfolio")}
                      className="text-xs font-semibold text-wine hover:underline"
                    >
                      Open full gallery
                    </button>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {photos.map((img, idx) => (
                      <button
                        key={`${img}-${idx}`}
                        type="button"
                        onClick={() => setLightboxIndex(idx)}
                        className="group relative aspect-[4/3] rounded-xl overflow-hidden bg-deep border border-shell/60"
                      >
                        <SafeImage
                          src={img}
                          alt={`${vendor.name} showcase ${idx + 1}`}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Portfolio */}
            {activeTab === "portfolio" && (
              <div className="glass-card rounded-2xl p-6 space-y-4">
                <h2 className="font-serif-editorial text-xl font-semibold text-ink">
                  Portfolio Gallery
                </h2>
                <p className="text-xs text-muted">
                  Click any image to open full-screen lightbox view.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {photos.map((img, idx) => (
                    <button
                      key={`${img}-${idx}`}
                      type="button"
                      onClick={() => setLightboxIndex(idx)}
                      className="group relative aspect-[4/3] rounded-2xl overflow-hidden bg-deep border border-shell/60"
                    >
                      <SafeImage
                        src={img}
                        alt={`${vendor.name} photo ${idx + 1}`}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Packages */}
            {activeTab === "packages" && (
              <div className="space-y-4">
                {isVendorView && (
                  <div className="flex items-center justify-between">
                    <h2 className="font-serif-editorial text-xl font-semibold text-ink">
                      Manage Packages
                    </h2>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingPkgId(null);
                        setPkgName("");
                        setPkgSummary("");
                        setPkgPrice(vendor.startingPrice);
                        setPkgUnit(vendor.priceUnit || "per event");
                        setPkgDeliverables("");
                        setPkgFormOpen(true);
                      }}
                      className="px-4 py-2 rounded-full luxury-gradient-btn text-cream text-xs font-semibold cursor-pointer"
                    >
                      + Add Package
                    </button>
                  </div>
                )}

                {isVendorView && pkgFormOpen && (
                  <div className="glass-card rounded-2xl p-5 space-y-3 border-wine/40">
                    <h3 className="text-sm font-bold text-wine">
                      {editingPkgId ? "Edit Package" : "Add New Package"}
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        placeholder="Package Name *"
                        value={pkgName}
                        onChange={(e) => setPkgName(e.target.value)}
                        className="px-3 py-2 text-sm bg-white border border-shell rounded-xl focus:outline-none focus:border-wine"
                      />
                      <div className="flex gap-2">
                        <input
                          type="number"
                          min={0}
                          placeholder="Price (INR) *"
                          value={pkgPrice}
                          onChange={(e) => setPkgPrice(Number(e.target.value))}
                          className="w-1/2 px-3 py-2 text-sm bg-white border border-shell rounded-xl focus:outline-none focus:border-wine"
                        />
                        <input
                          type="text"
                          placeholder="Unit (e.g. per event)"
                          value={pkgUnit}
                          onChange={(e) => setPkgUnit(e.target.value)}
                          className="w-1/2 px-3 py-2 text-sm bg-white border border-shell rounded-xl focus:outline-none focus:border-wine"
                        />
                      </div>
                      <input
                        type="text"
                        placeholder="Short Summary"
                        value={pkgSummary}
                        onChange={(e) => setPkgSummary(e.target.value)}
                        className="sm:col-span-2 px-3 py-2 text-sm bg-white border border-shell rounded-xl focus:outline-none focus:border-wine"
                      />
                      <input
                        type="text"
                        placeholder="Inclusions / Deliverables (comma-separated)"
                        value={pkgDeliverables}
                        onChange={(e) => setPkgDeliverables(e.target.value)}
                        className="sm:col-span-2 px-3 py-2 text-sm bg-white border border-shell rounded-xl focus:outline-none focus:border-wine"
                      />
                    </div>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setPkgFormOpen(false)}
                        className="px-3.5 py-1.5 rounded-full bg-white border border-shell text-xs font-semibold text-soft"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (!pkgName.trim()) return;
                          const deliverables = pkgDeliverables
                            .split(",")
                            .map((d) => d.trim())
                            .filter(Boolean);
                          const nextPackages = editingPkgId
                            ? vendor.packages.map((p) =>
                                p.id === editingPkgId
                                  ? {
                                      ...p,
                                      name: pkgName.trim(),
                                      summary: pkgSummary.trim(),
                                      price: Number(pkgPrice),
                                      unit: pkgUnit.trim() || "per event",
                                      deliverables,
                                    }
                                  : p,
                              )
                            : [
                                ...vendor.packages,
                                {
                                  id: `pkg-${Date.now()}`,
                                  name: pkgName.trim(),
                                  summary: pkgSummary.trim(),
                                  price: Number(pkgPrice),
                                  unit: pkgUnit.trim() || "per event",
                                  deliverables,
                                },
                              ];
                          updateVendorProfile(vendor.id, {
                            packages: nextPackages,
                          });
                          setPkgFormOpen(false);
                          showToast(
                            "Packages updated",
                            `${pkgName.trim()} saved.`,
                            "success",
                          );
                        }}
                        className="px-4 py-1.5 rounded-full luxury-gradient-btn text-cream text-xs font-semibold cursor-pointer"
                      >
                        Save Package
                      </button>
                    </div>
                  </div>
                )}
                {!vendor.packages.length && (
                  <p>No packages listed. Ask for a custom estimate.</p>
                )}
                {vendor.packages.map((pkg) => (
                  <div
                    key={pkg.id}
                    className={`glass-card rounded-2xl p-6 space-y-4 ${
                      pkg.popular ? "border-wine ring-1 ring-wine/20" : ""
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        {pkg.popular && (
                          <span className="inline-block bg-shell/35 border border-shell text-wine text-[11px] font-bold px-2.5 py-0.5 rounded-full mb-1.5">
                            Most Requested Package
                          </span>
                        )}
                        <h3 className="font-serif-editorial text-xl font-semibold text-ink">
                          {pkg.name}
                        </h3>
                        <p className="text-xs sm:text-sm text-soft mt-1">
                          {pkg.summary}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-wine">
                          {formatINR(pkg.price)}
                        </p>
                        <p className="text-xs text-muted">{pkg.unit} (est.)</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-3 border-t border-shell/60">
                      {pkg.deliverables.map((d) => (
                        <div
                          key={d}
                          className="flex items-center gap-2 text-xs sm:text-sm text-ink"
                        >
                          <Check className="w-4 h-4 text-wine shrink-0" />
                          <span>{d}</span>
                        </div>
                      ))}
                    </div>

                    <div className="pt-2 flex justify-end gap-2">
                      {isVendorView ? (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingPkgId(pkg.id);
                              setPkgName(pkg.name);
                              setPkgSummary(pkg.summary);
                              setPkgPrice(pkg.price);
                              setPkgUnit(pkg.unit);
                              setPkgDeliverables(pkg.deliverables.join(", "));
                              setPkgFormOpen(true);
                            }}
                            className="px-3.5 py-1.5 rounded-xl bg-cream border border-shell text-wine text-xs font-semibold hover:border-wine"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              updateVendorProfile(vendor.id, {
                                packages: vendor.packages.filter(
                                  (p) => p.id !== pkg.id,
                                ),
                              });
                              showToast(
                                "Package removed",
                                `${pkg.name} deleted.`,
                                "info",
                              );
                            }}
                            className="px-3.5 py-1.5 rounded-xl bg-white border border-shell text-soft text-xs font-semibold hover:text-wine"
                          >
                            Delete
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            choose(pkg.name);
                            setQuoteMode("quote");
                          }}
                          className="px-4 py-2 rounded-xl luxury-gradient-btn text-cream text-xs font-semibold"
                        >
                          Customize Your Requirement & Get Quote
                        </button>
                      )}
                    </div>
                  </div>
                ))}

                {vendor.additionalCharges.length > 0 && (
                  <div className="bg-cream border border-shell rounded-2xl p-5">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-wine mb-2">
                      Additional Charges & Terms
                    </h4>
                    <ul className="list-disc list-inside space-y-1 text-xs sm:text-sm text-soft">
                      {vendor.additionalCharges.map((ch) => (
                        <li key={ch}>{ch}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {/* Availability */}
            {activeTab === "availability" && (
              <div className="glass-card rounded-2xl p-6 space-y-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-serif-editorial text-xl font-semibold text-ink">
                      Availability in Hyderabad
                    </h2>
                    <p className="text-xs text-muted">
                      Indicative sample calendar. Vendor confirms exact slot
                      upon quotation review.
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
                    {vendor.availability.status}
                  </span>
                </div>

                <VendorCalendar vendor={vendor} date={date} select={select} />
                {isVendorView && (
                  <div className="flex flex-wrap items-center gap-2 p-3.5 rounded-xl bg-cream border border-shell/80">
                    <input
                      type="date"
                      value={newAvailDate}
                      onChange={(e) => setNewAvailDate(e.target.value)}
                      className="px-3 py-1.5 text-xs bg-white border border-shell rounded-xl focus:outline-none focus:border-wine"
                    />
                    <select
                      value={newAvailStatus}
                      onChange={(e) =>
                        setNewAvailStatus(
                          e.target.value as "available" | "blocked",
                        )
                      }
                      className="px-3 py-1.5 text-xs bg-white border border-shell rounded-xl focus:outline-none focus:border-wine"
                    >
                      <option value="available">Available</option>
                      <option value="blocked">Unavailable</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        if (!newAvailDate) return;
                        const avail = vendor.availability.availableDates.filter(
                          (d) => d !== newAvailDate,
                        );
                        const blocked = vendor.availability.blockedDates.filter(
                          (d) => d !== newAvailDate,
                        );
                        if (newAvailStatus === "available")
                          avail.push(newAvailDate);
                        else blocked.push(newAvailDate);
                        updateVendorProfile(vendor.id, {
                          availability: {
                            ...vendor.availability,
                            availableDates: avail,
                            blockedDates: blocked,
                          },
                        });
                        setNewAvailDate("");
                        showToast(
                          "Availability updated",
                          `${newAvailDate} marked as ${newAvailStatus}.`,
                          "success",
                        );
                      }}
                      className="px-3.5 py-1.5 rounded-xl luxury-gradient-btn text-cream text-xs font-semibold cursor-pointer"
                    >
                      + Add Date
                    </button>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {vendor.availability.availableDates.map((d) => (
                    <div
                      key={d}
                      className="flex items-center justify-between p-3.5 rounded-xl bg-cream border border-shell/80"
                    >
                      <span className="inline-flex items-center gap-2 text-sm font-medium text-ink">
                        <Calendar className="w-4 h-4 text-wine" />
                        {formatShortDate(d)}
                      </span>
                      {isVendorView ? (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              updateVendorProfile(vendor.id, {
                                availability: {
                                  ...vendor.availability,
                                  availableDates:
                                    vendor.availability.availableDates.filter(
                                      (x) => x !== d,
                                    ),
                                  blockedDates: [
                                    ...vendor.availability.blockedDates,
                                    d,
                                  ],
                                },
                              });
                            }}
                            className="text-xs font-semibold text-wine hover:underline"
                          >
                            Mark Unavailable
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              updateVendorProfile(vendor.id, {
                                availability: {
                                  ...vendor.availability,
                                  availableDates:
                                    vendor.availability.availableDates.filter(
                                      (x) => x !== d,
                                    ),
                                },
                              });
                            }}
                            className="text-xs text-muted hover:text-wine"
                          >
                            Remove
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            select(d);
                            choose("");
                            setQuoteMode("quote");
                          }}
                          className="text-xs font-semibold text-wine hover:underline"
                        >
                          Customize Quote
                        </button>
                      )}
                    </div>
                  ))}
                  {vendor.availability.blockedDates.map((d) => (
                    <div
                      key={d}
                      className="flex items-center justify-between p-3.5 rounded-xl bg-white border border-shell/40"
                    >
                      <span className="inline-flex items-center gap-2 text-sm text-muted line-through">
                        <Calendar className="w-4 h-4" />
                        {formatShortDate(d)}
                      </span>
                      {isVendorView ? (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              updateVendorProfile(vendor.id, {
                                availability: {
                                  ...vendor.availability,
                                  blockedDates:
                                    vendor.availability.blockedDates.filter(
                                      (x) => x !== d,
                                    ),
                                  availableDates: [
                                    ...vendor.availability.availableDates,
                                    d,
                                  ],
                                },
                              });
                            }}
                            className="text-xs font-semibold text-wine hover:underline"
                          >
                            Mark Available
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              updateVendorProfile(vendor.id, {
                                availability: {
                                  ...vendor.availability,
                                  blockedDates:
                                    vendor.availability.blockedDates.filter(
                                      (x) => x !== d,
                                    ),
                                },
                              });
                            }}
                            className="text-xs text-muted hover:text-wine"
                          >
                            Remove
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs font-medium text-wine">
                          Unavailable
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Reviews */}
            {activeTab === "reviews" && (
              <div className="space-y-4">
                {vendor.reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="glass-card rounded-2xl p-5 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-semibold text-ink">
                          {rev.author}
                        </p>
                        <p className="text-xs text-muted">
                          {rev.eventType} · {rev.date}
                        </p>
                      </div>
                      <div className="inline-flex items-center gap-1 bg-cream border border-shell px-2.5 py-1 rounded-lg">
                        <Star className="w-3.5 h-3.5 text-marigold fill-marigold" />
                        <span className="text-xs font-bold text-ink">
                          {rev.rating.toFixed(1)}
                        </span>
                      </div>
                    </div>
                    <p className="text-sm text-soft leading-relaxed">
                      {rev.comment}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {/* FAQs */}
            {activeTab === "faqs" && (
              <div className="space-y-3">
                {vendor.faqs.map((faq) => (
                  <div
                    key={faq.question}
                    className="glass-card rounded-2xl p-5 space-y-1.5"
                  >
                    <h4 className="text-sm font-semibold text-ink">
                      {faq.question}
                    </h4>
                    <p className="text-sm text-soft">{faq.answer}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right Sticky Action Card (customer-facing only) */}
          {!isVendorView && (
            <aside className="hidden lg:block lg:col-span-4 sticky top-20 space-y-4">
              <div className="glass-card rounded-2xl p-6 shadow-xl space-y-4">
                <div>
                  <span className="text-[11px] uppercase tracking-wider text-muted font-semibold">
                    Indicative Starting Rate
                  </span>
                  <div className="flex items-baseline gap-1.5 mt-1">
                    <span className="text-3xl font-bold text-wine">
                      {formatINR(vendor.startingPrice)}
                    </span>
                    <span className="text-xs text-muted">
                      {vendor.priceUnit}
                    </span>
                  </div>
                </div>

                <div className="space-y-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      choose("");
                      setQuoteMode("quote");
                    }}
                    className="w-full py-3 px-4 rounded-xl luxury-gradient-btn text-cream text-sm font-semibold cursor-pointer"
                  >
                    Customize Your Requirement & Get Quote
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuoteMode("contact")}
                    className="w-full py-3 rounded-xl bg-cream border border-shell text-ink text-sm font-semibold hover:border-wine transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <MessageSquare className="w-4 h-4 text-wine" />
                    Contact Studio Desk
                  </button>
                </div>

                <div className="pt-3 border-t border-shell/60 text-xs text-muted space-y-1.5">
                  <p className="flex items-center gap-2">
                    <BadgeCheck className="w-4 h-4 text-wine" />
                    Verified Hyderabad service partner
                  </p>
                  <p className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-marigold" />
                    {vendor.responseTime} · Itemized quote confirmed directly by
                    vendor
                  </p>
                </div>
              </div>
            </aside>
          )}
        </div>
      </div>

      {lightboxIndex !== null && photos.length > 0 && (
        <Modal
          open
          title="Photo gallery"
          size="xl"
          onClose={() => setLightboxIndex(null)}
        >
          <SafeImage
            src={photos[lightboxIndex]}
            alt={vendor.name + " photo " + (lightboxIndex + 1)}
            className="max-h-[60vh] w-full object-contain rounded-xl"
          />
          <div className="mt-3 flex items-center justify-between gap-2">
            <button
              type="button"
              aria-label="Previous photo"
              className="p-3"
              onClick={() =>
                setLightboxIndex(
                  (lightboxIndex + photos.length - 1) % photos.length,
                )
              }
            >
              <ChevronLeft />
            </button>
            <span role="status">
              Photo {lightboxIndex + 1} of {photos.length}
            </span>
            <button
              type="button"
              aria-label="Next photo"
              className="p-3"
              onClick={() =>
                setLightboxIndex((lightboxIndex + 1) % photos.length)
              }
            >
              <ChevronRight />
            </button>
          </div>
        </Modal>
      )}
      <Modal
        open={assign}
        onClose={() => setAssign(false)}
        title="Add to my event"
      >
        <div className="space-y-3">
          <select
            aria-label="Choose event"
            className="w-full rounded-xl border p-3"
            value={parent}
            onChange={(e) => pick(e.target.value)}
          >
            {events.map((ev) => (
              <option key={ev.id} value={ev.id}>
                {ev.name}
              </option>
            ))}
          </select>
          {target?.functions.map((fn) => (
            <button
              key={fn.id}
              type="button"
              className="w-full rounded-xl border p-3 text-left"
              disabled={fn.vendors.some((x) => x.vendorId === vendor.id)}
              onClick={() => {
                addVendorToEventFunction(target.id, fn.id, vendor);
                setAssign(false);
                navigate("/my-events/" + target.id + "?ceremony=" + fn.id);
              }}
            >
              {fn.name} · {fn.date}
              {fn.vendors.some((x) => x.vendorId === vendor.id)
                ? " · Added"
                : ""}
            </button>
          ))}
          <Link className="block underline" to="/my-events">
            Manage events
          </Link>
        </div>
      </Modal>
      <QuoteEnquiryModal
        vendor={vendor}
        open={quoteMode === "contact"}
        mode="contact"
        onClose={() => setQuoteMode(null)}
      />

      <CustomQuoteBuilderModal
        key={JSON.stringify([date, packageName])}
        preferredDate={date}
        packageName={packageName}
        vendor={vendor}
        open={quoteMode === "quote"}
        onClose={() => setQuoteMode(null)}
      />

      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title={`Edit Profile — ${vendor.name}`}
        subtitle="Changes sync immediately with the public marketplace."
        size="lg"
      >
        <form onSubmit={handleSaveProfile} className="space-y-4">
          {editError && (
            <div className="px-3.5 py-2 rounded-xl bg-berry/10 border border-wine/30 text-xs font-medium text-wine">
              {editError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-soft mb-1">
                Business Name *
              </label>
              <input
                type="text"
                required
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-shell rounded-xl focus:outline-none focus:border-wine"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-soft mb-1">
                City & Locality
              </label>
              <input
                type="text"
                value={editLocality}
                onChange={(e) => setEditLocality(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-shell rounded-xl focus:outline-none focus:border-wine"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-soft mb-1">
                Tagline
              </label>
              <input
                type="text"
                value={editTagline}
                onChange={(e) => setEditTagline(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-shell rounded-xl focus:outline-none focus:border-wine"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-soft mb-1">
                Business Description
              </label>
              <textarea
                rows={3}
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-shell rounded-xl focus:outline-none focus:border-wine"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-soft mb-1">
                Starting Price (INR) *
              </label>
              <input
                type="number"
                min={0}
                required
                value={editStartingPrice}
                onChange={(e) => setEditStartingPrice(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm bg-white border border-shell rounded-xl focus:outline-none focus:border-wine"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-soft mb-1">
                Price Unit
              </label>
              <input
                type="text"
                value={editPriceUnit}
                onChange={(e) => setEditPriceUnit(e.target.value)}
                placeholder="per event / per plate"
                className="w-full px-3 py-2 text-sm bg-white border border-shell rounded-xl focus:outline-none focus:border-wine"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-soft mb-1">
                Business Address
              </label>
              <input
                type="text"
                value={editAddress}
                onChange={(e) => setEditAddress(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-shell rounded-xl focus:outline-none focus:border-wine"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-soft mb-1">
                Response SLA / Working Hours
              </label>
              <input
                type="text"
                value={editResponseTime}
                onChange={(e) => setEditResponseTime(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-shell rounded-xl focus:outline-none focus:border-wine"
              />
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-shell/60">
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-soft">
              Portfolio Images
            </label>
            <div className="flex flex-wrap gap-2">
              {editGallery.map((img, idx) => (
                <div
                  key={`${img}-${idx}`}
                  className="relative w-16 h-16 rounded-xl overflow-hidden border border-shell"
                >
                  <SafeImage
                    src={img}
                    alt={`Portfolio ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setEditGallery((prev) => prev.filter((_, i) => i !== idx))
                    }
                    aria-label="Remove image"
                    className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full bg-ink/80 text-white flex items-center justify-center text-[10px]"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="text-xs text-soft"
              />
              <div className="flex items-center gap-1.5 flex-1 min-w-[200px]">
                <input
                  type="url"
                  value={newImageUrl}
                  onChange={(e) => setNewImageUrl(e.target.value)}
                  placeholder="Or paste image URL..."
                  className="flex-1 px-3 py-1.5 text-xs bg-white border border-shell rounded-xl focus:outline-none focus:border-wine"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (newImageUrl.trim()) {
                      setEditGallery((prev) => [...prev, newImageUrl.trim()]);
                      setNewImageUrl("");
                    }
                  }}
                  className="px-3 py-1.5 rounded-xl bg-cream border border-shell text-xs font-semibold text-wine"
                >
                  Add
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-shell/60">
            <button
              type="button"
              onClick={() => setEditOpen(false)}
              className="px-4 py-2 rounded-full bg-white border border-shell text-xs font-semibold text-soft hover:border-wine"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-full luxury-gradient-btn text-cream text-xs font-semibold cursor-pointer"
            >
              Save Changes
            </button>
          </div>
        </form>
      </Modal>
    </PageTransition>
  );
}
