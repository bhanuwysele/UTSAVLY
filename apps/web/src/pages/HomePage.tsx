import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  BadgeCheck,
  Bot,
  CalendarCheck,
  Camera,
  Check,
  ChevronDown,
  Compass,
  FolderKanban,
  Gift,
  Heart,
  Mail,
  Package,
  Radio,
  Search,
  Sparkles,
  Star,
  Ticket,
  Zap,
} from "lucide-react";
import {
  ESSENTIAL_CATEGORIES,
  OPTIONAL_CATEGORIES,
  SPECIALIZED_CATEGORIES,
} from "../data/categories";
import { EVENT_TAXONOMY } from "../data/brand";
import { useApp } from "../context/AppContext";
import { formatCompactINR, formatINR } from "../utils/format";
import { SmartSearchBar } from "../components/SmartSearchBar";
import { VendorCard } from "../components/VendorCard";
import { CustomQuoteBuilderModal } from "../components/CustomQuoteBuilderModal";
import { AtmosphericCanvas } from "../components/ui/AtmosphericCanvas";
import { Reveal } from "../components/ui/Reveal";
import { CategoryIcon } from "../components/ui/CategoryIcon";
import { SafeImage } from "../components/ui/SafeImage";
import { PageTransition } from "../components/ui/PageTransition";
import { CategorySlug, Vendor } from "../types";

const HERO_SCENES = [
  {
    src: "/images/hero-celebration.jpg",
    tag: "Featured Celebration",
    title: "Royal Courtyard Mandap · Hyderabad",
    sub: "Custom decor, catering & photography synchronized",
  },
  {
    src: "/images/celebrity-stage.jpg",
    tag: "Verified Talent Desk",
    title: "Celebrity & Live Gala Headliners",
    sub: "Agency-verified bookings for concerts & receptions",
  },
  {
    src: "/images/decor-mandap.jpg",
    tag: "Floral Architecture",
    title: "Jasmine & Chandelier Stage Design",
    sub: "Build your own custom decor quotation",
  },
];

const FIRST_TIME_GUIDES = [
  {
    title: "Explore Services",
    desc: "Find venues, caterers, decorators, photographers, entertainment and every professional needed for your celebration.",
    cta: "Explore Services",
    to: "/services",
    icon: Search,
    accent: "from-paper via-cream to-apricot/60 border-shell/85",
  },
  {
    title: "My Events",
    desc: "Create your event, organize each function, manage services and keep your budget and bookings together.",
    cta: "Create Your Event",
    to: "/my-events",
    icon: FolderKanban,
    accent: "from-white via-cream to-marigold/20 border-marigold/55",
  },
  {
    title: "Build Your Own Quote",
    desc: "Choose exactly what you need — custom dishes, hours, decor or gear — and request personalized quotations.",
    cta: "Customize Your Quote",
    to: "/explore?category=catering",
    icon: Sparkles,
    accent: "from-cream via-white to-shell/40 border-shell",
  },
  {
    title: "Digital Invitations",
    desc: "Create beautiful invitations for one occasion or multiple ceremonies and manage guest responses.",
    cta: "Create Invitation",
    to: "/invitations",
    icon: Mail,
    accent: "from-paper via-cream to-rose/15 border-shell/85",
  },
  {
    title: "Celebrity Booking",
    desc: "Discover actors, singers, anchors and personalities for authorized special appearances at your event.",
    cta: "Book a Celebrity",
    to: "/celebrities",
    icon: Star,
    accent: "from-cream via-paper to-lilac/60 border-violet/30",
  },
  {
    title: "Event Livestream",
    desc: "Let invited family and friends attend selected ceremonies virtually with private passcodes.",
    cta: "Configure in My Events",
    to: "/my-events",
    icon: Radio,
    accent: "from-paper via-cream to-sky/35 border-blue/25",
  },
];

export const HomePage: React.FC = () => {
  const { vendors, celebrities, communityPosts, publicEvents, setSearchQuery } =
    useApp();
  const navigate = useNavigate();

  const [experiencesOpen, setExperiencesOpen] = useState(false);
  const [taxonomyOpen, setTaxonomyOpen] = useState(false);
  const [selectedOptional, setSelectedOptional] = useState<CategorySlug[]>([]);
  const [quoteVendor, setQuoteVendor] = useState<Vendor | null>(null);
  const [heroIndex, setHeroIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setHeroIndex((i) => (i + 1) % HERO_SCENES.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, []);

  const approvedVendors = vendors.filter(
    (v) => v.verificationStatus === "approved",
  );
  const recommendedVendors = approvedVendors
    .filter((v) => v.featured)
    .slice(0, 3);
  const popularVenues = approvedVendors
    .filter((v) =>
      [
        "function-halls",
        "banquet-halls",
        "farmhouses",
        "convention-halls",
      ].includes(v.category),
    )
    .slice(0, 3);

  const handleCategoryClick = (slug: CategorySlug) => {
    setSearchQuery((prev) => ({ ...prev, category: slug }));
    navigate(`/explore?category=${slug}`);
  };

  const toggleOptionalSelection = (slug: CategorySlug) => {
    setSelectedOptional((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug],
    );
  };

  const exploreSelectedOptional = () => {
    if (selectedOptional.length === 1) {
      navigate(`/explore?category=${selectedOptional[0]}`);
    } else if (selectedOptional.length > 1) {
      navigate(`/explore?experiences=${selectedOptional.join(",")}`);
    } else {
      navigate("/explore?group=optional");
    }
  };

  const currentHero = HERO_SCENES[heroIndex];

  return (
    <PageTransition>
      {/* CINEMATIC LUXURY EDITORIAL HERO */}
      <section className="relative overflow-hidden min-h-[86vh] flex items-center pt-12 pb-16 lg:pt-16 lg:pb-24">
        {/* Full-bleed crossfading cinematic backdrop */}
        <div className="absolute inset-0 z-0">
          <AnimatePresence mode="wait">
            <motion.div
              key={`bg-${currentHero.src}`}
              initial={{ opacity: 0, scale: 1.06 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
              className="w-full h-full"
            >
              <SafeImage
                src={currentHero.src}
                alt={currentHero.title}
                className="w-full h-full object-cover"
              />
            </motion.div>
          </AnimatePresence>
          {/* Editorial warm-ivory to deep-charcoal gradient scrim for crisp readability */}
          <div className="absolute inset-0 bg-gradient-to-r from-petal/95 via-cream/90 to-apricot/80 lg:to-plum/35" />
          <div className="absolute inset-0 bg-gradient-to-t from-petal via-transparent to-lilac/30" />
        </div>
        <AtmosphericCanvas variant="hero" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-6 space-y-6">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
                className="inline-flex items-center gap-2 bg-shell/35 backdrop-blur-md text-wine px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wide border border-shell"
              >
                <Sparkles className="w-3.5 h-3.5 text-wine" />
                Hyderabad sample marketplace
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.06 }}
                className="font-serif-editorial text-4xl sm:text-5xl lg:text-[3.55rem] font-semibold text-wine leading-[1.15] lg:leading-[1.1] tracking-tight"
              >
                Every Celebration Begins{" "}
                <span className="bg-gradient-to-r from-wine via-berry to-wine bg-clip-text text-transparent">
                  With a Plan.
                </span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.12 }}
                className="text-base sm:text-lg text-soft max-w-xl leading-relaxed"
              >
                Find a venue, compare menus and explore local services for your
                celebration. Search across Hyderabad or start with your
                neighbourhood.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.18 }}
                className="flex flex-wrap items-center gap-3.5 pt-2"
              >
                <a
                  href="#vendor-search"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full luxury-gradient-btn text-cream text-sm font-semibold transition-transform hover:-translate-y-0.5"
                >
                  Find a vendor
                  <ArrowRight className="w-4 h-4" />
                </a>
                <Link
                  to="/services"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-white/90 border border-shell text-ink text-sm font-semibold hover:border-wine hover:text-wine hover:bg-white transition-all"
                >
                  Explore Services
                </Link>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.45, delay: 0.25 }}
                className="pt-2 hidden lg:flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-muted font-medium"
              >
                <span className="inline-flex items-center gap-1.5">
                  <BadgeCheck className="w-4 h-4 text-wine" />
                  Sample vendors & agencies
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CalendarCheck className="w-4 h-4 text-wine" />
                  Custom Itemized Quotes
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Bot className="w-4 h-4 text-amber" />
                  AI Budget Co-Pilot
                </span>
              </motion.div>
            </div>

            {/* Right Animated Moving Visual Composition */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="hidden lg:block lg:col-span-6"
            >
              <div className="grid grid-cols-12 gap-3.5 items-stretch">
                <div className="col-span-7 relative rounded-2xl overflow-hidden shadow-[0_24px_60px_rgba(133,14,46,0.2)] border border-shell/75 aspect-[4/5] bg-deep">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentHero.src}
                      initial={{ opacity: 0, scale: 1.04 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                      className="w-full h-full"
                    >
                      <SafeImage
                        src={currentHero.src}
                        alt={currentHero.title}
                        className="w-full h-full object-cover"
                      />
                    </motion.div>
                  </AnimatePresence>
                  <div className="absolute inset-x-3 bottom-3 p-3.5 rounded-xl bg-ink/80 backdrop-blur-md border border-cream/15 text-cream">
                    <p className="text-[11px] uppercase tracking-wider text-marigold font-semibold">
                      {currentHero.tag}
                    </p>
                    <p className="font-serif-editorial text-base font-medium mt-0.5">
                      {currentHero.title}
                    </p>
                    <p className="text-[11px] text-petal mt-0.5">
                      {currentHero.sub}
                    </p>
                  </div>
                  {/* Scene switcher dots */}
                  <div className="absolute top-3 right-3 flex gap-1.5">
                    {HERO_SCENES.map((s, idx) => (
                      <button
                        key={s.src}
                        type="button"
                        onClick={() => setHeroIndex(idx)}
                        aria-label={`View scene ${idx + 1}`}
                        className={`h-1.5 rounded-full transition-all ${
                          heroIndex === idx
                            ? "w-5 bg-marigold"
                            : "w-1.5 bg-white/50"
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <div className="col-span-5 flex flex-col gap-3.5">
                  <div className="group relative rounded-2xl overflow-hidden shadow-lg border border-shell/75 flex-1 min-h-[150px] bg-deep hover:-translate-y-1 transition-transform duration-300">
                    <SafeImage
                      src="/images/catering-feast.jpg"
                      alt="Custom Hyderabadi wedding catering menu"
                      className="w-full h-full object-cover editorial-image-zoom"
                    />
                    <div className="absolute bottom-2 left-2 right-2 bg-deep/90 backdrop-blur-md border border-shell/35 rounded-xl px-2.5 py-1.5">
                      <p className="text-[10px] font-semibold text-marigold">
                        Custom Menu Builder
                      </p>
                      <p className="text-[10px] text-cream truncate">
                        Explore catering menus
                      </p>
                    </div>
                  </div>

                  <div className="group relative rounded-2xl overflow-hidden shadow-lg border border-shell/75 flex-1 min-h-[150px] bg-deep hover:-translate-y-1 transition-transform duration-300">
                    <SafeImage
                      src="/images/photography-couple.jpg"
                      alt="Candid South Indian wedding couple"
                      className="w-full h-full object-cover editorial-image-zoom"
                    />
                    <div className="absolute bottom-2.5 left-2.5 right-2.5 bg-deep/90 backdrop-blur-md border border-shell/35 rounded-xl px-3 py-2 shadow-sm">
                      <p className="text-[11px] font-semibold text-marigold">
                        ₹5L Wedding Folder
                      </p>
                      <p className="text-[10px] text-petal">
                        Haldi · Mehndi · Sangeet · Wedding
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* SMART SEARCH PANEL */}
          <motion.div
            id="vendor-search"
            style={{ scrollMarginTop: 100 }}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.22 }}
            className="mt-10 lg:mt-12 relative z-20 glass-panel rounded-3xl p-2 sm:p-3 shadow-[0_24px_60px_rgba(53,18,26,0.12)]"
          >
            <SmartSearchBar />
          </motion.div>

          {/* Subtle scroll indicator */}
          <div className="mt-8 flex justify-center">
            <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-muted/80">
              <span>Scroll to explore</span>
              <ChevronDown className="w-3.5 h-3.5 opacity-75" />
            </div>
          </div>
        </div>
      </section>

      {/* FIRST-TIME USER GUIDE: CLEAR TASKS */}
      <Reveal>
        <section className="py-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <span className="text-xs font-bold uppercase tracking-[0.16em] text-wine">
                  Everything Organized Clearly
                </span>
                <h2 className="font-serif-editorial text-2xl sm:text-3xl font-semibold text-ink mt-1">
                  Start Wherever Your Celebration Begins
                </h2>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link
                  to="/explore?category=function-halls"
                  className="text-xs font-semibold px-3.5 py-2 rounded-xl bg-white border border-shell text-ink hover:border-wine hover:text-wine"
                >
                  Find a Venue
                </Link>
                <Link
                  to="/compare"
                  className="text-xs font-semibold px-3.5 py-2 rounded-xl bg-white border border-shell text-ink hover:border-wine hover:text-wine"
                >
                  Compare Vendors
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {FIRST_TIME_GUIDES.map((g) => {
                const Icon = g.icon;
                return (
                  <Link
                    key={g.title}
                    to={g.to}
                    className={`group rounded-2xl bg-gradient-to-br ${g.accent} border p-5 flex flex-col justify-between gap-4 hover:-translate-y-0.5 shadow-sm hover:shadow-[0_14px_30px_rgba(133,14,46,0.12)] transition-all`}
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="w-9 h-9 rounded-xl bg-berry text-cream flex items-center justify-center shadow-sm">
                          <Icon className="w-4 h-4" />
                        </span>
                        <ArrowRight className="w-4 h-4 text-wine group-hover:translate-x-1 transition-transform" />
                      </div>
                      <h3 className="font-serif-editorial text-lg font-semibold text-ink">
                        {g.title}
                      </h3>
                      <p className="text-xs text-soft leading-relaxed">
                        {g.desc}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-wine">
                      {g.cta}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      </Reveal>

      {/* BENTO ECOSYSTEM: CELEBRITY, PUBLIC EVENTS, RENTALS, URGENT, SPECIALTY */}
      <Reveal>
        <section className="py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              <Link
                to="/celebrities"
                className="md:col-span-5 group rounded-3xl overflow-hidden border border-marigold/45 bg-deep p-6 flex flex-col justify-between min-h-[225px] relative shadow-[0_18px_40px_rgba(133,14,46,0.2)]"
              >
                <SafeImage
                  src="/images/celebrity-stage.jpg"
                  alt="Celebrity gala performance stage"
                  className="absolute inset-0 w-full h-full object-cover opacity-35 group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink via-deep/70 to-wine/35" />
                <div className="relative z-10 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 bg-berry/90 border border-marigold/50 text-cream text-[11px] font-bold px-3 py-1 rounded-full">
                    <Star className="w-3.5 h-3.5 text-marigold fill-marigold" />{" "}
                    Celebrity & Special Appearances
                  </span>
                  <ArrowRight className="w-4 h-4 text-cream group-hover:translate-x-1 transition-transform" />
                </div>
                <div className="relative z-10 space-y-1.5 mt-6">
                  <h3 className="font-serif-editorial text-2xl font-semibold text-cream">
                    {celebrities.length} Agency-Verified Artists & Chief Guests
                  </h3>
                  <p className="text-xs text-petal">
                    Film actors, playback singers, influencers & hosts. Direct
                    booking enquiry via verified representatives — never
                    unconfirmed rates.
                  </p>
                </div>
              </Link>

              <Link
                to="/events"
                className="md:col-span-4 group rounded-3xl overflow-hidden glass-card p-6 flex flex-col justify-between hover:border-wine transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="w-10 h-10 rounded-xl bg-shell/35 border border-shell text-wine flex items-center justify-center">
                    <Ticket className="w-5 h-5" />
                  </span>
                  <span className="text-[11px] font-semibold text-wine">
                    {publicEvents.length} Live Events
                  </span>
                </div>
                <div className="space-y-1 mt-6">
                  <h3 className="font-serif-editorial text-xl font-semibold text-ink">
                    Explore Public Events & QR Passes
                  </h3>
                  <p className="text-xs text-soft">
                    Concerts, Dandiya nights, bridal expos, interactive seat
                    selection, waitlists & organizer QR check-in.
                  </p>
                </div>
              </Link>

              <Link
                to="/urgent"
                className="md:col-span-3 group rounded-3xl bg-gradient-to-br from-wine to-deep border border-marigold/45 p-6 flex flex-col justify-between hover:border-marigold transition-colors shadow-[0_14px_34px_rgba(133,14,46,0.22)]"
              >
                <div className="flex items-center justify-between">
                  <span className="w-10 h-10 rounded-xl bg-marigold text-ink flex items-center justify-center">
                    <Zap className="w-5 h-5" />
                  </span>
                  <span className="text-[11px] font-bold text-petal">
                    24–48 hr Dispatch
                  </span>
                </div>
                <div className="space-y-1 mt-6">
                  <h3 className="font-serif-editorial text-xl font-semibold text-cream">
                    Urgent Event Desk
                  </h3>
                  <p className="text-xs text-petal">
                    Last-minute verified backup halls, caterers, and camera
                    crews.
                  </p>
                </div>
              </Link>

              <Link
                to="/rentals"
                className="md:col-span-4 group rounded-3xl glass-card p-6 flex flex-col justify-between hover:border-wine transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="w-10 h-10 rounded-xl bg-shell/35 border border-shell text-wine flex items-center justify-center">
                    <Package className="w-5 h-5" />
                  </span>
                  <ArrowRight className="w-4 h-4 text-wine group-hover:translate-x-1 transition-transform" />
                </div>
                <div className="space-y-1 mt-5">
                  <h3 className="font-serif-editorial text-xl font-semibold text-ink">
                    Equipment & Couture Rentals
                  </h3>
                  <p className="text-xs text-soft">
                    Specify chair quantities, LED walls, tent setups, bridal
                    lehengas & pre-wedding shoot outfits.
                  </p>
                </div>
              </Link>

              <Link
                to="/explore?category=themed-miniature-setup"
                className="md:col-span-4 group rounded-3xl overflow-hidden glass-card p-6 flex flex-col justify-between hover:border-wine transition-colors relative"
              >
                <SafeImage
                  src="/images/miniature-diorama.jpg"
                  alt="Themed miniature wedding mandap diorama"
                  className="absolute inset-0 w-full h-full object-cover opacity-15 group-hover:opacity-25 transition-opacity"
                />
                <div className="relative z-10 flex items-center justify-between">
                  <span className="w-10 h-10 rounded-xl bg-cream/95 border border-shell text-wine flex items-center justify-center">
                    <Sparkles className="w-5 h-5" />
                  </span>
                  <span className="text-[11px] font-semibold text-wine bg-cream/90 px-2.5 py-0.5 rounded-full border border-shell">
                    Specialty Craft
                  </span>
                </div>
                <div className="relative z-10 space-y-1 mt-5">
                  <h3 className="font-serif-editorial text-xl font-semibold text-ink">
                    Themed Miniature Setups
                  </h3>
                  <p className="text-xs text-soft">
                    Custom scaled mandap & celebration dioramas crafted with
                    bride-groom figurines.
                  </p>
                </div>
              </Link>

              <Link
                to="/explore?category=pre-wedding-locations"
                className="md:col-span-4 group rounded-3xl overflow-hidden glass-card p-6 flex flex-col justify-between hover:border-wine transition-colors relative"
              >
                <SafeImage
                  src="/images/prewedding-sunset.jpg"
                  alt="Pre-wedding sunset lakeside heritage arches"
                  className="absolute inset-0 w-full h-full object-cover opacity-15 group-hover:opacity-25 transition-opacity"
                />
                <div className="relative z-10 flex items-center justify-between">
                  <span className="w-10 h-10 rounded-xl bg-cream/95 border border-shell text-wine flex items-center justify-center">
                    <Camera className="w-5 h-5" />
                  </span>
                  <ArrowRight className="w-4 h-4 text-wine group-hover:translate-x-1 transition-transform" />
                </div>
                <div className="relative z-10 space-y-1 mt-5">
                  <h3 className="font-serif-editorial text-xl font-semibold text-ink">
                    Pre-Wedding Shoot Destinations
                  </h3>
                  <p className="text-xs text-soft">
                    Heritage courtyards, botanical glasshouses & lakeside lawns
                    by golden-hour slot.
                  </p>
                </div>
              </Link>
            </div>
          </div>
        </section>
      </Reveal>

      {/* VISUAL CATEGORY DISCOVERY (WITH PHOTOGRAPHY FOR EVERY ESSENTIAL & SPECIALIZED CATEGORY) */}
      <Reveal>
        <section className="py-12 bg-shell/15 border-y border-shell/60">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <span className="text-xs font-bold uppercase tracking-[0.16em] text-wine">
                  Essential Services & Specialized Categories
                </span>
                <h2 className="font-serif-editorial text-2xl sm:text-3xl font-semibold text-ink mt-1">
                  Every Service Visually Curated
                </h2>
              </div>
              <Link
                to="/services"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-wine hover:underline"
              >
                Explore all 33 categories
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* 14 Essential Services with Realistic Photo Headers */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3">
              {ESSENTIAL_CATEGORIES.map((cat) => (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => handleCategoryClick(cat.slug)}
                  className="group text-left rounded-2xl glass-card overflow-hidden hover:border-wine transition-all duration-200 flex flex-col justify-between cursor-pointer"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden relative bg-deep">
                    {cat.image && (
                      <SafeImage
                        src={cat.image}
                        alt={cat.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent" />
                    <span className="absolute bottom-1.5 left-2 w-6 h-6 rounded-lg bg-cream/95 border border-shell text-wine flex items-center justify-center">
                      <CategoryIcon
                        name={cat.iconName}
                        className="w-3.5 h-3.5"
                      />
                    </span>
                  </div>
                  <div className="p-3">
                    <p className="text-xs font-semibold text-ink leading-snug line-clamp-1">
                      {cat.shortName}
                    </p>
                    <p className="text-[11px] text-wine font-medium mt-0.5">
                      From {formatCompactINR(cat.startingFrom)}
                    </p>
                  </div>
                </button>
              ))}
            </div>

            {/* Specialized Categories Strip — Also Visual with Photos! */}
            <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
              {SPECIALIZED_CATEGORIES.map((cat) => (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() =>
                    cat.slug === "celebrity-appearances"
                      ? navigate("/celebrities")
                      : handleCategoryClick(cat.slug)
                  }
                  className="group text-left rounded-xl overflow-hidden bg-gradient-to-br from-white to-shell/25 border border-shell/75 hover:border-wine transition-all cursor-pointer shadow-sm"
                >
                  <div className="aspect-[16/9] w-full overflow-hidden relative bg-deep">
                    {cat.image && (
                      <SafeImage
                        src={cat.image}
                        alt={cat.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-ink/65 via-transparent to-transparent" />
                  </div>
                  <div className="p-2.5 flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-shell/35 text-wine flex items-center justify-center shrink-0">
                      <CategoryIcon
                        name={cat.iconName}
                        className="w-3.5 h-3.5"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold text-ink truncate">
                        {cat.shortName}
                      </p>
                      <p className="text-[10px] text-wine font-medium truncate">
                        {cat.slug === "celebrity-appearances"
                          ? "Agency Enquiry"
                          : `From ${formatCompactINR(cat.startingFrom)}`}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>

            {/* Subordinate Expandable Optional Experiences ("Add Experiences") */}
            <div className="mt-8 rounded-2xl glass-card overflow-hidden">
              <div className="px-5 py-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-xl bg-shell/35 border border-shell text-wine flex items-center justify-center">
                    <Sparkles className="w-4 h-4" />
                  </span>
                  <div>
                    <h3 className="text-sm sm:text-base font-semibold text-ink">
                      Add Experiences{" "}
                      <span className="text-xs font-normal text-muted">
                        (Optional Add-Ons)
                      </span>
                    </h3>
                    <p className="text-xs text-muted">
                      Live Orchestra, DJs, Event Content Creators, Baraat,
                      Anchors & 7 more curated performers
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setExperiencesOpen((o) => !o)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-cream border border-shell text-xs font-semibold text-ink hover:border-wine hover:text-wine transition-colors cursor-pointer"
                >
                  {experiencesOpen
                    ? "Hide Experiences"
                    : "Explore 12 Experiences"}
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-200 ${
                      experiencesOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
              </div>

              <AnimatePresence initial={false}>
                {experiencesOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.22 }}
                    className="overflow-hidden border-t border-shell/60"
                  >
                    <div className="p-5 space-y-4">
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
                        {OPTIONAL_CATEGORIES.map((exp) => {
                          const checked = selectedOptional.includes(exp.slug);
                          return (
                            <button
                              key={exp.slug}
                              type="button"
                              onClick={() => toggleOptionalSelection(exp.slug)}
                              className={`text-left rounded-xl border overflow-hidden transition-all flex flex-col cursor-pointer ${
                                checked
                                  ? "bg-berry border-wine text-cream"
                                  : "bg-cream border-shell/80 text-ink hover:border-wine"
                              }`}
                            >
                              {exp.image && (
                                <div className="aspect-[16/9] w-full overflow-hidden relative">
                                  <SafeImage
                                    src={exp.image}
                                    alt={exp.name}
                                    className="w-full h-full object-cover"
                                  />
                                  <span
                                    className={`absolute top-2 right-2 w-4 h-4 rounded-md border flex items-center justify-center ${
                                      checked
                                        ? "bg-marigold border-marigold text-ink"
                                        : "bg-cream/90 border-shell"
                                    }`}
                                  >
                                    {checked && <Check className="w-3 h-3" />}
                                  </span>
                                </div>
                              )}
                              <div className="p-2.5">
                                <p className="text-xs font-semibold leading-snug">
                                  {exp.shortName}
                                </p>
                                <p
                                  className={`text-[10px] mt-0.5 ${
                                    checked ? "text-petal" : "text-muted"
                                  }`}
                                >
                                  From {formatINR(exp.startingFrom)}
                                </p>
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-shell/60">
                        <p className="text-xs text-soft">
                          {selectedOptional.length > 0
                            ? `${selectedOptional.length} experience${selectedOptional.length > 1 ? "s" : ""} selected`
                            : "Select one or multiple experiences (e.g., Orchestra + Content Creators) to view matching providers."}
                        </p>
                        <button
                          type="button"
                          onClick={exploreSelectedOptional}
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl luxury-gradient-btn text-cream text-xs font-semibold cursor-pointer"
                        >
                          View Matching Providers
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Expandable 10-Branch Event Taxonomy */}
            <div className="mt-4 rounded-2xl glass-card overflow-hidden">
              <div className="px-5 py-3.5 flex items-center justify-between gap-3">
                <p className="text-xs sm:text-sm font-medium text-soft">
                  <strong className="text-ink">
                    Occasion Templates (5.1 – 5.10):
                  </strong>{" "}
                  Weddings, Cradle Ceremonies, Half Saree & Dhoti, Griha
                  Pravesh, Birthdays & Corporate
                </p>
                <button
                  type="button"
                  onClick={() => setTaxonomyOpen((o) => !o)}
                  className="text-xs font-semibold text-wine hover:underline shrink-0"
                >
                  {taxonomyOpen ? "Hide Branches" : "Browse All 10 Branches"}
                </button>
              </div>
              <AnimatePresence initial={false}>
                {taxonomyOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden border-t border-shell/60"
                  >
                    <div className="p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 bg-cream">
                      {EVENT_TAXONOMY.map((branch) => (
                        <div
                          key={branch.code}
                          className="p-3.5 rounded-xl bg-white border border-shell/75 space-y-1.5"
                        >
                          <span className="text-[10px] font-bold uppercase tracking-wider text-wine">
                            {branch.code}
                          </span>
                          <h4 className="text-xs font-bold text-ink">
                            {branch.title}
                          </h4>
                          <p className="text-[11px] text-muted">
                            {branch.subtypes.slice(0, 4).join(" · ")}
                          </p>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </section>
      </Reveal>

      {/* RECOMMENDED VENDORS */}
      <Reveal>
        <section className="py-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
              <div>
                <span className="text-xs font-bold uppercase tracking-[0.16em] text-wine">
                  Curated Partners
                </span>
                <h2 className="font-serif-editorial text-2xl sm:text-3xl font-semibold text-ink mt-1">
                  Recommended Event Professionals
                </h2>
              </div>
              <Link
                to="/explore"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-wine hover:underline"
              >
                Browse all professionals
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {recommendedVendors.map((vendor) => (
                <VendorCard
                  key={vendor.id}
                  vendor={vendor}
                  onRequestQuote={(v) => setQuoteVendor(v)}
                />
              ))}
            </div>
          </div>
        </section>
      </Reveal>

      {/* POPULAR VENUES */}
      <Reveal>
        <section className="py-12 bg-shell/15 border-y border-shell/60">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
              <div>
                <span className="text-xs font-bold uppercase tracking-[0.16em] text-wine">
                  Spaces & Venues
                </span>
                <h2 className="font-serif-editorial text-2xl sm:text-3xl font-semibold text-ink mt-1">
                  Popular Venues Across Hyderabad
                </h2>
              </div>
              <Link
                to="/explore?category=function-halls"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-wine hover:underline"
              >
                Explore function halls
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {popularVenues.map((venue) => (
                <VendorCard
                  key={venue.id}
                  vendor={venue}
                  onRequestQuote={(v) => setQuoteVendor(v)}
                />
              ))}
            </div>
          </div>
        </section>
      </Reveal>

      {/* AI EVENT PLANNING SECTION */}
      <Reveal>
        <section className="py-14">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="rounded-3xl bg-gradient-to-br from-wine via-deep to-deep border border-marigold/45 text-cream p-7 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center overflow-hidden relative shadow-[0_24px_64px_rgba(133,14,46,0.28)]">
              <AtmosphericCanvas variant="dark" className="opacity-65" />
              <div className="lg:col-span-7 space-y-5 relative z-10">
                <span className="inline-flex items-center gap-2 bg-white/10 border border-marigold/45 text-marigold text-xs font-semibold px-3.5 py-1.5 rounded-full">
                  <Bot className="w-4 h-4" />
                  AI Event Co-Pilot
                </span>
                <h2 className="font-serif-editorial text-3xl sm:text-4xl font-semibold leading-tight text-cream">
                  Plan a ₹5 Lakh Wedding Without Guesswork.
                </h2>
                <p className="text-sm sm:text-base text-petal max-w-xl leading-relaxed">
                  Share your guest count, city locality, and budget. Our AI
                  Event Organizer splits budgets per ceremony folder, suggests
                  sample Hyderabad vendors, and syncs straight to My Events.
                </p>
                <div className="flex flex-wrap gap-3 pt-1">
                  <Link
                    to="/ai-planner"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-marigold text-ink hover:bg-shell transition-colors text-sm font-bold shadow-md"
                  >
                    Open AI Event Planner
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    to="/my-events"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 text-cream border border-shell/40 text-sm font-semibold hover:bg-white/20 transition-colors"
                  >
                    Open My Events
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-5 relative z-10">
                <div className="bg-ink/90 backdrop-blur-xl border border-marigold/35 text-cream rounded-2xl p-5 shadow-2xl space-y-3.5">
                  <div className="flex items-center justify-between border-b border-white/15 pb-3">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-marigold">
                        Sample AI Breakdown
                      </p>
                      <p className="text-sm font-semibold">
                        300 Guests · Hyderabad Wedding
                      </p>
                    </div>
                    <span className="text-sm font-bold text-petal">
                      ₹5,00,000
                    </span>
                  </div>
                  {[
                    { label: "Function Hall (Uppal)", amt: "₹85,000", pct: 17 },
                    {
                      label: "Catering (300 Plates)",
                      amt: "₹1,80,000",
                      pct: 36,
                    },
                    { label: "Decoration & Mandap", amt: "₹60,000", pct: 12 },
                    { label: "Photography & Bridal", amt: "₹85,000", pct: 17 },
                  ].map((row) => (
                    <div key={row.label} className="space-y-1">
                      <div className="flex justify-between text-xs font-medium text-petal">
                        <span>{row.label}</span>
                        <span className="font-bold text-cream">{row.amt}</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-white/15 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-marigold to-shell"
                          style={{ width: `${row.pct * 2}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      </Reveal>

      {/* TRENDING INSPIRATION */}
      <Reveal>
        <section className="py-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
              <div>
                <span className="text-xs font-bold uppercase tracking-[0.16em] text-wine">
                  Inspire & Create
                </span>
                <h2 className="font-serif-editorial text-2xl sm:text-3xl font-semibold text-ink mt-1">
                  Trending Celebration Portfolios
                </h2>
              </div>
              <Link
                to="/inspiration"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-wine hover:underline"
              >
                Explore community feed
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {communityPosts.slice(0, 4).map((post) => (
                <Link
                  key={post.id}
                  to={`/vendor/${post.vendorId}`}
                  className="group glass-card rounded-2xl overflow-hidden hover:-translate-y-0.5 hover:border-wine transition-all"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-deep relative">
                    <SafeImage
                      src={post.image}
                      alt={post.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <span className="absolute top-3 left-3 bg-deep/90 border border-marigold/40 text-cream text-[11px] font-medium px-2.5 py-0.5 rounded-full">
                      {post.category}
                    </span>
                  </div>
                  <div className="p-4">
                    <h3 className="font-serif-editorial text-base font-semibold text-ink line-clamp-1 group-hover:text-wine">
                      {post.title}
                    </h3>
                    <p className="text-xs text-muted mt-1 flex items-center justify-between">
                      <span className="truncate">{post.vendorName}</span>
                      <span className="inline-flex items-center gap-1 text-wine shrink-0">
                        <Heart className="w-3 h-3 fill-current" />
                        {post.likes}
                      </span>
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </Reveal>

      {/* HOW IT WORKS */}
      <Reveal>
        <section className="py-12 bg-shell/15 border-y border-shell/60">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <span className="text-xs font-bold uppercase tracking-[0.16em] text-wine">
                How UTSAVLY Works
              </span>
              <h2 className="font-serif-editorial text-2xl sm:text-3xl font-semibold text-ink mt-1">
                From First Folder to Final Applause
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                {
                  step: "01",
                  icon: FolderKanban,
                  title: "Create Parent & Sub-Events",
                  desc: "Keep Haldi, Mehndi, Sangeet, Wedding & Reception in clean folders with separate budgets.",
                },
                {
                  step: "02",
                  icon: Compass,
                  title: "Build Custom Quotations",
                  desc: "Pick exact catering dishes, photo deliverables or rental gear and receive itemized quotes.",
                },
                {
                  step: "03",
                  icon: Star,
                  title: "Add Verified Celebrities",
                  desc: "Submit appearance briefs to authorized talent agencies — never unverified third parties.",
                },
                {
                  step: "04",
                  icon: Gift,
                  title: "Multi-Event Invites & Stream",
                  desc: "Send one combined invite or function-specific RSVPs with optional private livestreams.",
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="p-6 rounded-2xl glass-card space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-shell/35 border border-shell text-wine flex items-center justify-center">
                      <item.icon className="w-5 h-5" />
                    </div>
                    <span className="font-serif-editorial text-2xl font-bold text-marigold/65">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="font-serif-editorial text-lg font-semibold text-ink">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-soft leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </Reveal>

      {/* BECOME A VENDOR CTA */}
      <Reveal>
        <section className="py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="rounded-3xl bg-gradient-to-r from-deep via-wine to-deep border border-marigold/40 p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-[0_20px_50px_rgba(133,14,46,0.22)]">
              <div className="space-y-2 max-w-2xl">
                <span className="text-xs font-bold uppercase tracking-[0.16em] text-marigold">
                  Partner With UTSAVLY
                </span>
                <h2 className="font-serif-editorial text-2xl sm:text-3xl font-semibold text-cream">
                  Own a Venue, Catering Kitchen, Rental Inventory, or Public
                  Event?
                </h2>
                <p className="text-sm text-petal">
                  Complete progressive verification, respond to custom category
                  briefs with itemized quotations, or launch QR-ticketed public
                  events.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 shrink-0">
                <Link
                  to="/become-a-vendor"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-marigold text-ink hover:bg-shell transition-colors text-sm font-bold shadow-md"
                >
                  Become a Vendor
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/dashboard/organizer"
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-white/10 border border-shell/40 text-cream text-sm font-semibold hover:bg-white/20 transition-colors"
                >
                  Host a Public Event
                </Link>
              </div>
            </div>
          </div>
        </section>
      </Reveal>

      <CustomQuoteBuilderModal
        vendor={quoteVendor}
        open={Boolean(quoteVendor)}
        onClose={() => setQuoteVendor(null)}
      />
    </PageTransition>
  );
};
