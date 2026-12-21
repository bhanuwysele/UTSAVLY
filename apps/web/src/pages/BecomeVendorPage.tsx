import React, { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Check,
  ImagePlus,
  MapPin,
  Sparkles,
  Upload,
} from "lucide-react";
import { SERVICE_CATEGORIES, getCategoryBySlug } from "../data/categories";
import { HYDERABAD_LOCALITIES } from "../data/brand";
import { useApp } from "../context/AppContext";
import { formatINR } from "../utils/format";
import { CategorySlug, Vendor } from "../types";
import { SafeImage } from "../components/ui/SafeImage";
import { PageTransition } from "../components/ui/PageTransition";

const STEPS = [
  "Business Info",
  "Service Categories",
  "Location & Areas",
  "Pricing & Packages",
  "Portfolio",
  "Availability",
  "Review & Submit",
];

const CURATED_PORTFOLIO_SAMPLES = [
  { label: "Grand Banquet Setup", path: "/images/venue-banquet.jpg" },
  { label: "Floral Mandap Decor", path: "/images/decor-mandap.jpg" },
  { label: "Courtyard Celebration", path: "/images/hero-celebration.jpg" },
  { label: "Hyderabadi Banquet Feast", path: "/images/catering-feast.jpg" },
  { label: "Candid Wedding Portrait", path: "/images/photography-couple.jpg" },
  { label: "Live Fusion Orchestra", path: "/images/orchestra-live.jpg" },
];

export const BecomeVendorPage: React.FC = () => {
  const { registerVendor, setRole } = useApp();
  const { user, isAuthenticated, markVendorProfileCompleted } = useAuth();
  const navigate = useNavigate();

  if (
    isAuthenticated &&
    user?.role === "vendor" &&
    user.profileCompleted !== false
  ) {
    return <Navigate to="/dashboard/vendor" replace />;
  }

  const [step, setStep] = useState(0);
  const [error, setError] = useState("");

  // Form State
  const [businessName, setBusinessName] = useState("Utsav Courtyard & Studio");
  const [tagline, setTagline] = useState(
    "Thoughtful celebration spaces & bespoke hospitality in Hyderabad",
  );
  const [description, setDescription] = useState(
    "Dedicated to warm hospitality, transparent pricing, and effortless family celebrations across East and Central Hyderabad.",
  );
  const [phone, setPhone] = useState("+91 98480 12345");
  const [email, setEmail] = useState("desk@utsavcourtyard.demo");
  const [businessType, setBusinessType] = useState("Proprietorship");
  const [panNumber, setPanNumber] = useState("AAKPU4821M");
  const [gstin, setGstin] = useState("36AAKPU4821M1Z2");
  const [bankVerified, setBankVerified] = useState(true);
  const [selfieLiveness, setSelfieLiveness] = useState(true);
  const [liveVideoSlot, setLiveVideoSlot] = useState<"Completed" | "Scheduled">(
    "Scheduled",
  );
  const [urgentOptIn, setUrgentOptIn] = useState(true);
  const [ecoOptIn, setEcoOptIn] = useState(false);
  const [consentChecked, setConsentChecked] = useState(true);

  const [selectedCategories, setSelectedCategories] = useState<CategorySlug[]>([
    "function-halls",
  ]);
  const [locality, setLocality] = useState("Uppal, Hyderabad");
  const [address, setAddress] = useState(
    "Plot 22, Survey Colony, Uppal, Hyderabad 500039",
  );
  const [serviceAreas, setServiceAreas] = useState<string[]>([
    "Uppal, Hyderabad",
    "Secunderabad, Hyderabad",
  ]);

  const [startingPrice, setStartingPrice] = useState(75000);
  const [priceUnit, setPriceUnit] = useState("per event");
  const [pkgName, setPkgName] = useState("Signature Celebration Package");
  const [pkgSummary, setPkgSummary] = useState(
    "Full hall / core service access with dedicated coordinator.",
  );
  const [deliverablesText, setDeliverablesText] = useState(
    "12-hour access, Valet parking, Bridal suite",
  );

  const [selectedGallery, setSelectedGallery] = useState<string[]>([
    "/images/venue-banquet.jpg",
    "/images/decor-mandap.jpg",
  ]);
  const [availabilityStatus, setAvailabilityStatus] = useState<
    "Available" | "Limited Dates"
  >("Available");
  const [availableDates, setAvailableDates] = useState<string[]>([
    "2027-01-24",
    "2027-02-07",
    "2027-02-21",
  ]);

  const toggleCategory = (slug: CategorySlug) => {
    setSelectedCategories((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug],
    );
  };

  const toggleServiceArea = (loc: string) => {
    setServiceAreas((prev) =>
      prev.includes(loc) ? prev.filter((l) => l !== loc) : [...prev, loc],
    );
  };

  const toggleGalleryImage = (path: string) => {
    setSelectedGallery((prev) =>
      prev.includes(path) ? prev.filter((p) => p !== path) : [...prev, path],
    );
  };

  const handleFileUploadSim = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    setSelectedGallery((prev) => [objectUrl, ...prev]);
  };

  const validateStep = (): boolean => {
    setError("");
    if (step === 0 && (!businessName.trim() || !phone.trim())) {
      setError("Please enter your business name and contact number.");
      return false;
    }
    if (step === 1 && selectedCategories.length === 0) {
      setError("Select at least one primary service category.");
      return false;
    }
    if (step === 2 && !locality.trim()) {
      setError("Choose your primary Hyderabad locality.");
      return false;
    }
    if (step === 3 && (!pkgName.trim() || startingPrice <= 0)) {
      setError("Enter a valid starting price and package name.");
      return false;
    }
    if (step === 4 && selectedGallery.length === 0) {
      setError("Select or upload at least one portfolio image.");
      return false;
    }
    return true;
  };

  const nextStep = () => {
    if (!validateStep()) return;
    setStep((s) => Math.min(STEPS.length - 1, s + 1));
  };

  const handleSubmit = () => {
    const primaryCat = selectedCategories[0] || "function-halls";
    const newVendor: Vendor = {
      id: `v-custom-${Date.now()}`,
      name: businessName.trim(),
      tagline: tagline.trim(),
      category: primaryCat,
      secondaryCategories: selectedCategories.slice(1),
      locality,
      city: "Hyderabad",
      address,
      distanceKm: 2.0,
      startingPrice,
      priceUnit,
      rating: 4.9,
      reviewCount: 1,
      verified: false,
      verificationStatus: "pending",
      verificationBadges: ["Contact Verified"],
      kycDetails: {
        businessType,
        panMasked: `${panNumber.slice(0, 4)}****${panNumber.slice(-1)}`,
        gstin: gstin || undefined,
        bankVerified,
        selfieLiveness,
        liveVideoStatus: liveVideoSlot,
        documentTypes: [
          "Aadhaar e-KYC",
          gstin ? "GST Certificate" : "Udyam MSME",
          "Cancelled Cheque",
        ],
      },
      urgentAvailable: urgentOptIn,
      urgentRateNote: urgentOptIn
        ? "24–48 hr express booking slots open (+15% short-notice prep)."
        : undefined,
      sustainable: ecoOptIn,
      sustainabilityTags: ecoOptIn
        ? ["Plastic-Free Setup", "Eco-Friendly Operations"]
        : undefined,
      isDemoSample: true,
      coverImage: selectedGallery[0] || "/images/venue-banquet.jpg",
      gallery: selectedGallery,
      description,
      facilities: serviceAreas.map((a) => `Serves ${a.split(",")[0]}`),
      packages: [
        {
          id: `pkg-${Date.now()}`,
          name: pkgName,
          price: startingPrice,
          unit: priceUnit,
          summary: pkgSummary,
          deliverables: deliverablesText
            .split(",")
            .map((d) => d.trim())
            .filter(Boolean),
          popular: true,
        },
      ],
      additionalCharges: ["Customizations quoted separately"],
      availability: {
        status: availabilityStatus,
        blockedDates: [],
        availableDates,
      },
      reviews: [],
      faqs: [
        {
          question: "How do we reserve a date?",
          answer:
            "Request an itemized quote through UTSAVLY to lock your date.",
        },
      ],
      phone,
      email,
      responseTime: "Replies within 20 mins",
    };

    registerVendor(newVendor);
    markVendorProfileCompleted();
    setRole("vendor");
    navigate("/dashboard/vendor", { replace: true });
  };

  return (
    <PageTransition>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-7">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.16em] text-wine">
            Vendor Onboarding
          </span>
          <h1 className="font-serif-editorial text-3xl sm:text-4xl font-semibold text-ink mt-1">
            Partner With UTSAVLY Hyderabad
          </h1>
          <p className="text-sm text-soft mt-1">
            Complete the 7-step studio setup. New registrations enter the Admin
            Verification Queue and immediately unlock your Vendor Dashboard
            preview.
          </p>
        </div>

        {/* Step Indicator */}
        <div className="glass-card rounded-2xl p-4 overflow-x-auto">
          <div className="flex items-center justify-between gap-2 min-w-[640px]">
            {STEPS.map((label, idx) => {
              const done = idx < step;
              const current = idx === step;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => idx <= step && setStep(idx)}
                  className="flex items-center gap-2 text-left"
                >
                  <span
                    className={`w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center shrink-0 transition-colors ${
                      done
                        ? "bg-berry text-cream"
                        : current
                          ? "luxury-gradient-btn text-cream"
                          : "bg-shell/40 text-muted"
                    }`}
                  >
                    {done ? <Check className="w-3.5 h-3.5" /> : idx + 1}
                  </span>
                  <span
                    className={`text-xs font-semibold whitespace-nowrap ${
                      current ? "text-wine" : "text-muted"
                    }`}
                  >
                    {label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* Wizard Form */}
          <div className="lg:col-span-8 glass-card rounded-3xl p-6 sm:p-8 space-y-6">
            {error && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-800">
                {error}
              </div>
            )}

            {step === 0 && (
              <div className="space-y-4">
                <h2 className="font-serif-editorial text-2xl font-semibold text-ink">
                  1. Business Information
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-soft mb-1">
                      Business / Studio Name *
                    </label>
                    <input
                      type="text"
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-cream border border-shell text-ink rounded-xl"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-soft mb-1">
                      Short Editorial Tagline
                    </label>
                    <input
                      type="text"
                      value={tagline}
                      onChange={(e) => setTagline(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-cream border border-shell text-ink rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-soft mb-1">
                      Contact Number *
                    </label>
                    <input
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-cream border border-shell text-ink rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-soft mb-1">
                      Business Email
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-cream border border-shell text-ink rounded-xl"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-soft mb-1">
                      About Your Services
                    </label>
                    <textarea
                      rows={3}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-cream border border-shell text-ink rounded-xl"
                    />
                  </div>
                </div>

                {/* BRD KYC & Business Documents */}
                <div className="pt-4 border-t border-shell/60 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-wine">
                      TIBV KYC & Document Verification (Private — Masked on
                      Public Profile)
                    </h3>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-soft mb-1">
                        Entity Type
                      </label>
                      <select
                        value={businessType}
                        onChange={(e) => setBusinessType(e.target.value)}
                        className="w-full px-3 py-2 text-xs bg-cream border border-shell text-ink rounded-xl"
                      >
                        <option value="Proprietorship" className="bg-white">
                          Proprietorship
                        </option>
                        <option value="Partnership" className="bg-white">
                          Partnership
                        </option>
                        <option value="Private Limited" className="bg-white">
                          Private Limited
                        </option>
                        <option value="Freelancer" className="bg-white">
                          Individual Freelancer
                        </option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-soft mb-1">
                        PAN Number
                      </label>
                      <input
                        type="text"
                        value={panNumber}
                        onChange={(e) =>
                          setPanNumber(e.target.value.toUpperCase())
                        }
                        className="w-full px-3 py-2 text-xs bg-cream border border-shell text-ink rounded-xl"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-soft mb-1">
                        GSTIN / Udyam (Optional)
                      </label>
                      <input
                        type="text"
                        value={gstin}
                        onChange={(e) => setGstin(e.target.value.toUpperCase())}
                        className="w-full px-3 py-2 text-xs bg-cream border border-shell text-ink rounded-xl"
                      />
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-3 text-xs pt-1 text-soft">
                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={bankVerified}
                        onChange={(e) => setBankVerified(e.target.checked)}
                        className="accent-wine"
                      />
                      Bank Penny-Drop Verified
                    </label>
                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selfieLiveness}
                        onChange={(e) => setSelfieLiveness(e.target.checked)}
                        className="accent-wine"
                      />
                      Live Selfie Liveness Check Completed
                    </label>
                    <select
                      value={liveVideoSlot}
                      onChange={(e) =>
                        setLiveVideoSlot(
                          e.target.value as "Completed" | "Scheduled",
                        )
                      }
                      className="px-2.5 py-1 bg-cream border border-shell text-ink rounded-lg text-xs"
                    >
                      <option value="Scheduled" className="bg-white">
                        Live Video Verification: Scheduled
                      </option>
                      <option value="Completed" className="bg-white">
                        Live Video Verification: Completed
                      </option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {step === 1 && (
              <div className="space-y-4">
                <h2 className="font-serif-editorial text-2xl font-semibold text-ink">
                  2. Service Categories (Multi-Select)
                </h2>
                <p className="text-xs text-muted">
                  Select all essential services or optional experiences your
                  business provides.
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-80 overflow-y-auto pr-1">
                  {SERVICE_CATEGORIES.map((cat) => {
                    const selected = selectedCategories.includes(cat.slug);
                    return (
                      <button
                        key={cat.slug}
                        type="button"
                        onClick={() => toggleCategory(cat.slug)}
                        className={`p-3 rounded-xl border text-left text-xs font-semibold flex items-center justify-between transition-colors ${
                          selected
                            ? "bg-berry border-wine text-cream"
                            : "bg-cream border-shell/80 text-soft hover:border-wine"
                        }`}
                      >
                        <span>{cat.shortName}</span>
                        {selected && (
                          <Check className="w-3.5 h-3.5 shrink-0 text-marigold" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <h2 className="font-serif-editorial text-2xl font-semibold text-ink">
                  3. Location & Service Areas
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-soft mb-1">
                      Primary Locality
                    </label>
                    <select
                      value={locality}
                      onChange={(e) => setLocality(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-cream border border-shell text-ink rounded-xl"
                    >
                      {HYDERABAD_LOCALITIES.map((l) => (
                        <option key={l} value={l} className="bg-white">
                          {l}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-soft mb-1">
                      Full Street Address
                    </label>
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-cream border border-shell text-ink rounded-xl"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-soft mb-2">
                    Areas You Serve Around Hyderabad
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {HYDERABAD_LOCALITIES.slice(0, 8).map((loc) => {
                      const active = serviceAreas.includes(loc);
                      return (
                        <button
                          key={loc}
                          type="button"
                          onClick={() => toggleServiceArea(loc)}
                          className={`px-3 py-1.5 rounded-full text-xs font-medium border ${
                            active
                              ? "luxury-gradient-btn text-cream border-transparent"
                              : "bg-cream text-soft border-shell"
                          }`}
                        >
                          {loc.split(",")[0]}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <h2 className="font-serif-editorial text-2xl font-semibold text-ink">
                  4. Pricing & Lead Package
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-soft mb-1">
                      Starting Price (₹)
                    </label>
                    <input
                      type="number"
                      step={1000}
                      value={startingPrice}
                      onChange={(e) => setStartingPrice(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 text-sm bg-cream border border-shell text-ink rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-soft mb-1">
                      Pricing Unit
                    </label>
                    <select
                      value={priceUnit}
                      onChange={(e) => setPriceUnit(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-cream border border-shell text-ink rounded-xl"
                    >
                      <option value="per event" className="bg-white">
                        per event
                      </option>
                      <option value="per plate" className="bg-white">
                        per plate
                      </option>
                      <option value="per day" className="bg-white">
                        per day
                      </option>
                      <option value="per look" className="bg-white">
                        per look
                      </option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-soft mb-1">
                      Featured Package Name
                    </label>
                    <input
                      type="text"
                      value={pkgName}
                      onChange={(e) => setPkgName(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-cream border border-shell text-ink rounded-xl"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-soft mb-1">
                      Package Summary
                    </label>
                    <input
                      type="text"
                      value={pkgSummary}
                      onChange={(e) => setPkgSummary(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-cream border border-shell text-ink rounded-xl"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-soft mb-1">
                      Deliverables (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={deliverablesText}
                      onChange={(e) => setDeliverablesText(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-cream border border-shell text-ink rounded-xl"
                    />
                  </div>
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-serif-editorial text-2xl font-semibold text-ink">
                      5. Portfolio Showcase
                    </h2>
                    <p className="text-xs text-muted">
                      Select curated celebration imagery or upload your own
                      photo.
                    </p>
                  </div>
                  <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-shell/35 border border-shell text-wine text-xs font-semibold cursor-pointer">
                    <Upload className="w-3.5 h-3.5 text-wine" />
                    Upload Photo
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleFileUploadSim}
                    />
                  </label>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {CURATED_PORTFOLIO_SAMPLES.map((img) => {
                    const active = selectedGallery.includes(img.path);
                    return (
                      <button
                        key={img.path}
                        type="button"
                        onClick={() => toggleGalleryImage(img.path)}
                        className={`relative aspect-[4/3] rounded-2xl overflow-hidden border-2 transition-all ${
                          active
                            ? "border-wine ring-2 ring-wine/25"
                            : "border-transparent"
                        }`}
                      >
                        <SafeImage
                          src={img.path}
                          alt={img.label}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-ink/85 to-transparent text-left text-[11px] text-cream font-medium">
                          {img.label}
                        </div>
                        {active && (
                          <span className="absolute top-2 right-2 w-6 h-6 rounded-full bg-berry text-cream flex items-center justify-center">
                            <Check className="w-3.5 h-3.5" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {step === 5 && (
              <div className="space-y-4">
                <h2 className="font-serif-editorial text-2xl font-semibold text-ink">
                  6. Availability & Booking Readiness
                </h2>
                <div className="flex gap-3">
                  {(["Available", "Limited Dates"] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setAvailabilityStatus(st)}
                      className={`px-4 py-2.5 rounded-xl text-xs font-semibold border ${
                        availabilityStatus === st
                          ? "luxury-gradient-btn text-cream border-transparent"
                          : "bg-cream text-soft border-shell"
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
                <div>
                  <label className="block text-xs font-medium text-soft mb-2">
                    Open Upcoming Dates (comma-separated YYYY-MM-DD)
                  </label>
                  <input
                    type="text"
                    value={availableDates.join(", ")}
                    onChange={(e) =>
                      setAvailableDates(
                        e.target.value
                          .split(",")
                          .map((d) => d.trim())
                          .filter(Boolean),
                      )
                    }
                    className="w-full px-3.5 py-2.5 text-sm bg-cream border border-shell text-ink rounded-xl"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <label className="p-3 rounded-xl bg-cream border border-shell flex items-center justify-between text-xs font-medium text-ink cursor-pointer">
                    <span>Opt in to Urgent 24–48h Dispatch</span>
                    <input
                      type="checkbox"
                      checked={urgentOptIn}
                      onChange={(e) => setUrgentOptIn(e.target.checked)}
                      className="accent-wine"
                    />
                  </label>
                  <label className="p-3 rounded-xl bg-cream border border-shell flex items-center justify-between text-xs font-medium text-ink cursor-pointer">
                    <span>Sustainable / Eco-Certified Operations</span>
                    <input
                      type="checkbox"
                      checked={ecoOptIn}
                      onChange={(e) => setEcoOptIn(e.target.checked)}
                      className="accent-emerald-700"
                    />
                  </label>
                </div>
              </div>
            )}

            {step === 6 && (
              <div className="space-y-4">
                <h2 className="font-serif-editorial text-2xl font-semibold text-ink">
                  7. Review & Submit Application
                </h2>
                <div className="bg-cream border border-shell rounded-2xl p-5 space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted">Business Name</span>
                    <span className="font-semibold text-ink">
                      {businessName}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted">Categories</span>
                    <span className="font-semibold text-ink">
                      {selectedCategories
                        .map((c) => getCategoryBySlug(c)?.shortName)
                        .join(", ")}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted">Primary Locality</span>
                    <span className="font-semibold text-ink">{locality}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted">Starting Rate</span>
                    <span className="font-semibold text-wine">
                      {formatINR(startingPrice)} {priceUnit}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted">KYC & Verification</span>
                    <span className="font-semibold text-emerald-700">
                      PAN {panNumber.slice(0, 4)}****{panNumber.slice(-1)} ·{" "}
                      {liveVideoSlot} Video Check
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted">Verification Status</span>
                    <span className="font-semibold text-[#8A5A1A]">
                      Pending Admin Review
                    </span>
                  </div>
                </div>
                <label className="flex items-start gap-2 text-xs text-soft">
                  <input
                    type="checkbox"
                    checked={consentChecked}
                    onChange={(e) => setConsentChecked(e.target.checked)}
                    className="mt-0.5 accent-wine"
                  />
                  <span>
                    I consent to UTSAVLY verifying business & bank KYC records
                    under Indian data protection standards (documents remain
                    private and redacted from public view).
                  </span>
                </label>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="pt-4 border-t border-shell/60 flex items-center justify-between">
              <button
                type="button"
                disabled={step === 0}
                onClick={() => setStep((s) => Math.max(0, s - 1))}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold text-soft hover:bg-shell/25 disabled:opacity-40"
              >
                <ArrowLeft className="w-4 h-4" />
                Previous
              </button>

              {step < STEPS.length - 1 ? (
                <button
                  type="button"
                  onClick={nextStep}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl luxury-gradient-btn text-cream text-xs font-semibold"
                >
                  Continue
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl luxury-gradient-btn text-cream text-xs font-semibold"
                >
                  <Sparkles className="w-4 h-4" />
                  Submit & Open Vendor Dashboard
                </button>
              )}
            </div>
          </div>

          {/* Live Profile Card Preview */}
          <aside className="lg:col-span-4 space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-muted">
              Live Marketplace Card Preview
            </p>
            <div className="glass-card rounded-2xl overflow-hidden shadow-xl">
              <div className="aspect-[16/10] bg-deep relative">
                {selectedGallery[0] ? (
                  <SafeImage
                    src={selectedGallery[0]}
                    alt={businessName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-petal">
                    <ImagePlus className="w-8 h-8" />
                  </div>
                )}
                <span className="absolute top-3 left-3 bg-cream/95 border border-marigold text-[#8A5A1A] text-[11px] font-semibold px-2.5 py-0.5 rounded-full inline-flex items-center gap-1">
                  <BadgeCheck className="w-3.5 h-3.5" />
                  Pending Verification
                </span>
              </div>
              <div className="p-4 space-y-2">
                <h3 className="font-serif-editorial text-lg font-semibold text-ink">
                  {businessName || "Your Business Name"}
                </h3>
                <p className="text-xs text-muted flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-wine" />
                  {locality}
                </p>
                <p className="text-xs text-soft line-clamp-2">{tagline}</p>
                <div className="pt-2 border-t border-shell/60 flex items-baseline justify-between">
                  <div>
                    <span className="text-[10px] uppercase text-muted block">
                      Starting from
                    </span>
                    <span className="text-base font-bold text-wine">
                      {formatINR(startingPrice)}
                    </span>{" "}
                    <span className="text-xs text-muted">{priceUnit}</span>
                  </div>
                  <span className="text-[11px] font-medium bg-emerald-50 border border-emerald-200 text-emerald-800 px-2.5 py-1 rounded-full">
                    {availabilityStatus}
                  </span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </PageTransition>
  );
};
