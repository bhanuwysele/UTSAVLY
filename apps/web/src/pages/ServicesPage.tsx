import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  BadgeCheck,
  Check,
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
} from 'lucide-react';
import {
  CORE_PRODUCTION_CATEGORIES,
  CORE_VENUE_CATEGORIES,
  DiscoveryPillarId,
  ENTERTAINMENT_CATEGORIES,
  OPTIONAL_CATEGORIES,
  SPECIAL_EXPERIENCE_CATEGORIES,
  VENUE_SUBCATEGORY_SLUGS,
  getCategoryBySlug,
} from '../data/categories';
import { HYDERABAD_LOCALITIES } from '../data/brand';
import { useApp } from '../context/AppContext';
import { formatCompactINR, formatINR } from '../utils/format';
import { SmartSearchBar } from '../components/SmartSearchBar';
import { VendorCard } from '../components/VendorCard';
import { CustomQuoteBuilderModal } from '../components/CustomQuoteBuilderModal';
import { MultiRfqModal } from '../components/MultiRfqModal';
import { CategoryIcon } from '../components/ui/CategoryIcon';
import { SafeImage } from '../components/ui/SafeImage';
import { PageTransition } from '../components/ui/PageTransition';
import { CategorySlug, ServiceCategory, Vendor } from '../types';

type ActivePillar = 'all' | DiscoveryPillarId;
type CoreSubFilter = 'all' | 'venues' | 'production';

const PILLAR_META: {
  id: DiscoveryPillarId;
  title: string;
  tagline: string;
  pillClass: string;
  borderClass: string;
  image: string;
}[] = [
  {
    id: 'core',
    title: 'Core Event Services',
    tagline: 'Venues (nested subcategory), planning, floral decor, catering & photography',
    pillClass: 'bg-[#713447]/45 text-[#D48789]',
    borderClass: 'border-[#D48789]/45 hover:border-[#C6A36A]/45',
    image: '/images/banquet-hall.jpg',
  },
  {
    id: 'entertainment',
    title: 'Entertainment',
    tagline: 'DJs, live bands, orchestras, baraat, dancers, anchors & celebrities',
    pillClass: 'bg-[#713447]/45 text-[#C6A36A]',
    borderClass: 'border-[#C6A36A]/45 hover:border-[#C6A36A]/45',
    image: '/images/live-band.jpg',
  },
  {
    id: 'experiences',
    title: 'Special Experiences',
    tagline: 'Pre-wedding destinations, miniature mandaps, magic shows & content creators',
    pillClass: 'bg-[#713447]/45 text-[#D48789]',
    borderClass: 'border-[#D48789]/40 hover:border-[#D48789]/40',
    image: '/images/prewedding-sunset.jpg',
  },
];

export const ServicesPage: React.FC = () => {
  const { vendors, searchQuery, setSearchQuery } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const resultsRef = useRef<HTMLDivElement>(null);

  const urlCat = searchParams.get('category') as CategorySlug | null;
  const urlExperiences = searchParams.get('experiences');
  const urlGroup = searchParams.get('group');
  const urlSub = searchParams.get('sub');

  const resolveInitialPillar = (): ActivePillar => {
    if (urlGroup === 'core' || urlGroup === 'entertainment' || urlGroup === 'experiences') {
      return urlGroup;
    }
    if (urlGroup === 'optional') return 'entertainment';
    if (urlCat) {
      if (ENTERTAINMENT_CATEGORIES.some((c) => c.slug === urlCat)) return 'entertainment';
      if (SPECIAL_EXPERIENCE_CATEGORIES.some((c) => c.slug === urlCat)) return 'experiences';
      return 'core';
    }
    return 'all';
  };

  const [activePillar, setActivePillar] = useState<ActivePillar>(resolveInitialPillar);
  const [coreSubFilter, setCoreSubFilter] = useState<CoreSubFilter>(
    urlSub === 'venues' || (urlCat && VENUE_SUBCATEGORY_SLUGS.includes(urlCat)) ? 'venues' : 'all'
  );
  const [selectedCategory, setSelectedCategory] = useState<string>(
    urlCat || (urlGroup === 'optional' ? 'optional-all' : 'all')
  );
  const [selectedExperiences, setSelectedExperiences] = useState<string[]>(
    urlExperiences ? urlExperiences.split(',') : []
  );

  const [filtersExpanded, setFiltersExpanded] = useState(false);

  const [textQuery, setTextQuery] = useState('');
  const [locationFilter, setLocationFilter] = useState<string>(searchQuery.location || '');
  const [maxBudget, setMaxBudget] = useState<number>(searchQuery.budget || 1500000);
  const [minRating, setMinRating] = useState<number>(0);
  const [availableOnly, setAvailableOnly] = useState<boolean>(false);
  const [verifiedOnly, setVerifiedOnly] = useState<boolean>(false);
  const [sustainableOnly, setSustainableOnly] = useState<boolean>(false);
  const [urgentOnly, setUrgentOnly] = useState<boolean>(false);
  const [maxDistanceKm, setMaxDistanceKm] = useState<number>(30);
  const [minCapacity, setMinCapacity] = useState<number>(0);
  const [cuisineFilter, setCuisineFilter] = useState<string>('');
  const [styleFilter, setStyleFilter] = useState<string>('');
  const [sortBy, setSortBy] = useState<'relevance' | 'price-asc' | 'price-desc' | 'rating'>('relevance');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const [rfqOpen, setRfqOpen] = useState(false);
  const [quoteVendor, setQuoteVendor] = useState<Vendor | null>(null);

  useEffect(() => {
    if (urlCat) {
      setSelectedCategory(urlCat);
      setSelectedExperiences([]);
      if (ENTERTAINMENT_CATEGORIES.some((c) => c.slug === urlCat)) {
        setActivePillar('entertainment');
      } else if (SPECIAL_EXPERIENCE_CATEGORIES.some((c) => c.slug === urlCat)) {
        setActivePillar('experiences');
      } else {
        setActivePillar('core');
        if (VENUE_SUBCATEGORY_SLUGS.includes(urlCat)) setCoreSubFilter('venues');
      }
    } else if (urlExperiences) {
      setSelectedExperiences(urlExperiences.split(','));
      setSelectedCategory('experiences-multi');
      setActivePillar('entertainment');
    } else if (urlGroup === 'core' || urlGroup === 'entertainment' || urlGroup === 'experiences') {
      setActivePillar(urlGroup);
      setSelectedCategory('all');
      if (urlGroup === 'core' && urlSub === 'venues') setCoreSubFilter('venues');
      else setCoreSubFilter('all');
    } else if (urlGroup === 'optional') {
      setSelectedCategory('optional-all');
      setActivePillar('entertainment');
    }
  }, [urlCat, urlExperiences, urlGroup, urlSub]);

  useEffect(() => {
    if (searchQuery.location) setLocationFilter(searchQuery.location);
    if (searchQuery.budget) setMaxBudget(searchQuery.budget);
  }, [searchQuery.location, searchQuery.budget]);

  const scrollToResults = () => {
    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const selectCategory = (slug: CategorySlug) => {
    setSelectedCategory(slug);
    setSelectedExperiences([]);
    setSearchParams({ category: slug });
    scrollToResults();
  };

  const selectPillar = (pillar: ActivePillar) => {
    setActivePillar(pillar);
    setSelectedCategory('all');
    setSelectedExperiences([]);
    if (pillar === 'all') {
      setCoreSubFilter('all');
      setSearchParams({});
    } else {
      setSearchParams({ group: pillar });
    }
  };

  const toggleMultiSelection = (slug: CategorySlug) => {
    setSelectedExperiences((prev) => {
      const next = prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug];
      if (next.length > 0) setSelectedCategory('experiences-multi');
      else setSelectedCategory('all');
      return next;
    });
  };

  const filterCatByQuery = (cat: ServiceCategory) => {
    if (!textQuery.trim()) return true;
    const q = textQuery.toLowerCase();
    return (
      cat.name.toLowerCase().includes(q) ||
      cat.description.toLowerCase().includes(q) ||
      cat.shortName.toLowerCase().includes(q)
    );
  };

  const approvedVendors = useMemo(
    () => vendors.filter((v) => v.verificationStatus === 'approved'),
    [vendors]
  );

  const filteredVendors = useMemo(() => {
    const locKeyword = locationFilter.split(',')[0].trim().toLowerCase();

    const list = approvedVendors.filter((v) => {
      if (selectedCategory === 'experiences-multi' && selectedExperiences.length > 0) {
        const matchesExp =
          selectedExperiences.includes(v.category) ||
          v.secondaryCategories?.some((sc) => selectedExperiences.includes(sc));
        if (!matchesExp) return false;
      } else if (selectedCategory === 'optional-all') {
        const isOpt = OPTIONAL_CATEGORIES.some((oc) => oc.slug === v.category);
        if (!isOpt) return false;
      } else if (selectedCategory !== 'all' && selectedCategory !== 'experiences-multi') {
        const matchesCat =
          v.category === selectedCategory ||
          v.secondaryCategories?.includes(selectedCategory as CategorySlug);
        if (!matchesCat) return false;
      } else if (activePillar !== 'all') {
        const pool =
          activePillar === 'core'
            ? (coreSubFilter === 'venues'
                ? CORE_VENUE_CATEGORIES
                : coreSubFilter === 'production'
                ? CORE_PRODUCTION_CATEGORIES
                : [...CORE_VENUE_CATEGORIES, ...CORE_PRODUCTION_CATEGORIES]
              ).map((c) => c.slug)
            : activePillar === 'entertainment'
            ? ENTERTAINMENT_CATEGORIES.map((c) => c.slug)
            : SPECIAL_EXPERIENCE_CATEGORIES.map((c) => c.slug);

        const matchesPillar =
          pool.includes(v.category) ||
          v.secondaryCategories?.some((sc) => pool.includes(sc));
        if (!matchesPillar) return false;
      }

      if (textQuery.trim()) {
        const q = textQuery.toLowerCase();
        const catObj = getCategoryBySlug(v.category);
        const hit =
          v.name.toLowerCase().includes(q) ||
          v.tagline.toLowerCase().includes(q) ||
          v.locality.toLowerCase().includes(q) ||
          v.description.toLowerCase().includes(q) ||
          (catObj?.name.toLowerCase().includes(q) ?? false);
        if (!hit) return false;
      }

      if (locKeyword && locKeyword !== 'hyderabad' && locKeyword !== 'all hyderabad') {
        if (!v.locality.toLowerCase().includes(locKeyword)) {
          const isVenue = VENUE_SUBCATEGORY_SLUGS.includes(v.category);
          if (isVenue) return false;
        }
      }

      const effectivePrice =
        v.priceUnit === 'per plate' ? v.startingPrice * (searchQuery.guests || 250) : v.startingPrice;
      if (maxBudget > 0 && effectivePrice > maxBudget) return false;

      if (minRating > 0 && v.rating < minRating) return false;
      if (verifiedOnly && !v.verified) return false;
      if (sustainableOnly && !v.sustainable) return false;
      if (urgentOnly && !v.urgentAvailable) return false;
      if (availableOnly) {
        if (v.availability.status !== 'Available') return false;
        if (searchQuery.date && v.availability.blockedDates.includes(searchQuery.date)) {
          return false;
        }
      }
      if (v.distanceKm && v.distanceKm > maxDistanceKm && maxDistanceKm < 30) return false;

      if (minCapacity > 0 && v.capacity && v.capacity.max < minCapacity) return false;
      if (cuisineFilter && v.cuisineTypes) {
        if (!v.cuisineTypes.some((c) => c.toLowerCase().includes(cuisineFilter.toLowerCase()))) {
          return false;
        }
      }
      if (styleFilter) {
        const pool = [
          ...(v.photographyStyle ?? []),
          ...(v.decorThemes ?? []),
          ...(v.makeupStyles ?? []),
        ];
        if (pool.length && !pool.some((s) => s.toLowerCase().includes(styleFilter.toLowerCase()))) {
          return false;
        }
      }

      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price-asc') return a.startingPrice - b.startingPrice;
      if (sortBy === 'price-desc') return b.startingPrice - a.startingPrice;
      if (sortBy === 'rating') return b.rating - a.rating;
      const aLoc = locKeyword && a.locality.toLowerCase().includes(locKeyword) ? 1 : 0;
      const bLoc = locKeyword && b.locality.toLowerCase().includes(locKeyword) ? 1 : 0;
      if (aLoc !== bLoc) return bLoc - aLoc;
      return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
    });
  }, [
    approvedVendors,
    activePillar,
    coreSubFilter,
    selectedCategory,
    selectedExperiences,
    textQuery,
    locationFilter,
    maxBudget,
    minRating,
    verifiedOnly,
    sustainableOnly,
    urgentOnly,
    availableOnly,
    maxDistanceKm,
    minCapacity,
    cuisineFilter,
    styleFilter,
    sortBy,
    searchQuery.guests,
    searchQuery.date,
  ]);

  const clearAllFilters = () => {
    setActivePillar('all');
    setCoreSubFilter('all');
    setSelectedCategory('all');
    setSelectedExperiences([]);
    setLocationFilter('');
    setMaxBudget(1500000);
    setMinRating(0);
    setAvailableOnly(false);
    setVerifiedOnly(false);
    setSustainableOnly(false);
    setUrgentOnly(false);
    setMaxDistanceKm(30);
    setMinCapacity(0);
    setCuisineFilter('');
    setStyleFilter('');
    setTextQuery('');
    setSearchParams({});
  };

  const activeCategoryObj =
    selectedCategory !== 'all' &&
    selectedCategory !== 'optional-all' &&
    selectedCategory !== 'experiences-multi'
      ? getCategoryBySlug(selectedCategory)
      : undefined;

  const isVenueCategory =
    VENUE_SUBCATEGORY_SLUGS.includes(selectedCategory as CategorySlug) ||
    (activePillar === 'core' && coreSubFilter === 'venues');

  const venueCategories = CORE_VENUE_CATEGORIES.filter(filterCatByQuery);
  const coreProdCategories = CORE_PRODUCTION_CATEGORIES.filter(filterCatByQuery);
  const entertainmentCategories = ENTERTAINMENT_CATEGORIES.filter(filterCatByQuery);
  const specialExpCategories = SPECIAL_EXPERIENCE_CATEGORIES.filter(filterCatByQuery);

  const activeFilterCount =
    (locationFilter ? 1 : 0) +
    (maxBudget < 1500000 ? 1 : 0) +
    (minRating > 0 ? 1 : 0) +
    (verifiedOnly ? 1 : 0) +
    (availableOnly ? 1 : 0) +
    (sustainableOnly ? 1 : 0) +
    (urgentOnly ? 1 : 0) +
    (minCapacity > 0 ? 1 : 0) +
    (cuisineFilter ? 1 : 0) +
    (styleFilter ? 1 : 0);

  return (
    <PageTransition>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9 space-y-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#D48789]">
              Core Event Services · Entertainment · Special Experiences
            </span>
            <h1 className="font-serif-editorial text-3xl sm:text-5xl font-semibold text-[#F7F2EA] mt-1">
              Explore Services
            </h1>
            <p className="text-sm text-[#D9C9CF] mt-1 max-w-2xl">
              Discover verified providers across Core Event Services (including Venues), Entertainment, and Special Experiences—compare vendors, download custom PDF quotes, and move selections into your event folders.
            </p>
          </div>
          <Link
            to="/compare"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#351321] border border-[#C6A36A]/45 text-xs font-semibold text-[#C6A36A] hover:bg-[#713447]/45 transition-colors self-start md:self-auto"
          >
            Compare &amp; PDF Quote Studio
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Search & Progressive Disclosure Filters */}
        <section className="space-y-3.5">
          <SmartSearchBar
            onSearchSubmit={() => {
              setLocationFilter(searchQuery.location);
              setMaxBudget(searchQuery.budget);
              scrollToResults();
            }}
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[220px] max-w-md">
              <Search className="w-4 h-4 text-[#D9C9CF]/75 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={textQuery}
                onChange={(e) => setTextQuery(e.target.value)}
                placeholder="Search service, venue, or provider name..."
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#351321] border border-white/12 text-[#F7F2EA] placeholder:text-[#D9C9CF]/75 rounded-full focus:outline-none focus:border-[#C6A36A]/45"
              />
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setFiltersExpanded((v) => !v)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                  filtersExpanded || activeFilterCount > 0
                    ? 'bg-[#713447]/45 border-[#C6A36A]/50 text-[#D48789]'
                    : 'bg-[#351321] border-white/12 text-[#F7F2EA] hover:border-[#C6A36A]/45'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>{filtersExpanded ? 'Hide Filters' : 'More Filters'}</span>
                {activeFilterCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full bg-[#713447] text-white text-[10px] font-bold">
                    {activeFilterCount}
                  </span>
                )}
              </button>

              {(activeFilterCount > 0 || selectedCategory !== 'all' || activePillar !== 'all' || textQuery) && (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="text-xs font-semibold text-[#D9C9CF] hover:text-[#D48789] px-2.5 py-1.5 cursor-pointer"
                >
                  Reset
                </button>
              )}
            </div>
          </div>

          <AnimatePresence initial={false}>
            {filtersExpanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.22 }}
                className="overflow-hidden"
              >
                <div className="glass-panel rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#D9C9CF] mb-2">
                      Hyderabad Locality
                    </label>
                    <select
                      value={locationFilter}
                      onChange={(e) => {
                        setLocationFilter(e.target.value);
                        setSearchQuery((prev) => ({ ...prev, location: e.target.value }));
                      }}
                      className="w-full px-3 py-2 text-sm bg-[#351321] border border-white/12 text-[#F7F2EA] rounded-xl"
                    >
                      <option value="">All Hyderabad</option>
                      {HYDERABAD_LOCALITIES.map((loc) => (
                        <option key={loc} value={loc}>
                          {loc}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-[11px] mb-2">
                      <span className="font-semibold uppercase tracking-wider text-[#D9C9CF]">Max Budget</span>
                      <span className="font-bold text-[#D48789]">
                        {maxBudget >= 1500000 ? 'Any' : formatCompactINR(maxBudget)}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={20000}
                      max={1500000}
                      step={15000}
                      value={maxBudget}
                      onChange={(e) => setMaxBudget(Number(e.target.value))}
                      className="w-full accent-[#C6A36A]"
                    />
                    <div className="flex items-center justify-between text-[11px] mt-3 mb-1">
                      <span className="font-semibold uppercase tracking-wider text-[#D9C9CF]">Distance</span>
                      <span className="text-[#F7F2EA] font-semibold">{maxDistanceKm >= 30 ? 'Citywide' : `${maxDistanceKm} km`}</span>
                    </div>
                    <input
                      type="range"
                      min={3}
                      max={30}
                      step={3}
                      value={maxDistanceKm}
                      onChange={(e) => setMaxDistanceKm(Number(e.target.value))}
                      className="w-full accent-[#D48789]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#D9C9CF] mb-2">
                      Minimum Rating
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { label: 'Any', val: 0 },
                        { label: '4.5+', val: 4.5 },
                        { label: '4.8+', val: 4.8 },
                      ].map((opt) => (
                        <button
                          key={opt.label}
                          type="button"
                          onClick={() => setMinRating(opt.val)}
                          className={`py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                            minRating === opt.val
                              ? 'bg-[#713447] text-white border-[#C6A36A]/50'
                              : 'bg-[#351321] text-[#D9C9CF] border-white/12 hover:text-[#F7F2EA]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>

                    {isVenueCategory && (
                      <div className="mt-3">
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#D48789] mb-1">
                          Venue Seating Capacity
                        </label>
                        <select
                          value={minCapacity}
                          onChange={(e) => setMinCapacity(Number(e.target.value))}
                          className="w-full px-3 py-2 text-xs bg-[#351321] border border-white/12 text-[#F7F2EA] rounded-xl"
                        >
                          <option value={0}>Any Capacity</option>
                          <option value={250}>250+ Guests</option>
                          <option value={500}>500+ Guests</option>
                          <option value={800}>800+ Guests</option>
                        </select>
                      </div>
                    )}

                    {selectedCategory === 'catering' && (
                      <div className="mt-3">
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#D48789] mb-1">
                          Cuisine Specialty
                        </label>
                        <select
                          value={cuisineFilter}
                          onChange={(e) => setCuisineFilter(e.target.value)}
                          className="w-full px-3 py-2 text-xs bg-[#351321] border border-white/12 text-[#F7F2EA] rounded-xl"
                        >
                          <option value="">All Cuisines</option>
                          <option value="South Indian">South Indian Traditional</option>
                          <option value="Hyderabadi">Hyderabadi Royal</option>
                          <option value="Pan-Asian">Pan-Asian &amp; Continental</option>
                        </select>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2.5 text-xs">
                    <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#D9C9CF]">
                      Credentials
                    </span>
                    <label className="flex items-center justify-between cursor-pointer text-[#F7F2EA]">
                      <span className="inline-flex items-center gap-1.5">
                        <BadgeCheck className="w-4 h-4 text-[#D48789]" />
                        Verified Only
                      </span>
                      <input
                        type="checkbox"
                        checked={verifiedOnly}
                        onChange={(e) => setVerifiedOnly(e.target.checked)}
                        className="w-4 h-4 accent-[#C6A36A]"
                      />
                    </label>
                    <label className="flex items-center justify-between cursor-pointer text-[#F7F2EA]">
                      <span>Available on Event Date</span>
                      <input
                        type="checkbox"
                        checked={availableOnly}
                        onChange={(e) => setAvailableOnly(e.target.checked)}
                        className="w-4 h-4 accent-[#C6A36A]"
                      />
                    </label>
                    <label className="flex items-center justify-between cursor-pointer text-[#F7F2EA]">
                      <span className="inline-flex items-center gap-1.5">
                        <Leaf className="w-4 h-4 text-[#0D9488]" />
                        Eco-Certified
                      </span>
                      <input
                        type="checkbox"
                        checked={sustainableOnly}
                        onChange={(e) => setSustainableOnly(e.target.checked)}
                        className="w-4 h-4 accent-[#0D9488]"
                      />
                    </label>
                    <label className="flex items-center justify-between cursor-pointer text-[#F7F2EA]">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-[#C6A36A]" />
                        Urgent 24–48h
                      </span>
                      <input
                        type="checkbox"
                        checked={urgentOnly}
                        onChange={(e) => setUrgentOnly(e.target.checked)}
                        className="w-4 h-4 accent-[#F59E0B]"
                      />
                    </label>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        {/* Three Pillar Selector */}
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-serif-editorial text-2xl sm:text-3xl font-semibold text-[#F7F2EA]">
              Service Pillars
            </h2>
            {activePillar !== 'all' && (
              <button
                type="button"
                onClick={() => selectPillar('all')}
                className="text-xs font-semibold text-[#D48789] hover:underline cursor-pointer"
              >
                Show all three pillars
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {PILLAR_META.map((pillar) => {
              const isSelected = activePillar === pillar.id;
              return (
                <button
                  key={pillar.id}
                  type="button"
                  onClick={() => selectPillar(isSelected ? 'all' : pillar.id)}
                  className={`group text-left rounded-2xl overflow-hidden border bg-[#351321] p-3.5 flex items-center gap-3.5 transition-all cursor-pointer ${
                    isSelected
                      ? 'border-[#C6A36A]/50 ring-2 ring-[#D61F69]/20 shadow-md'
                      : `${pillar.borderClass} shadow-sm`
                  }`}
                >
                  <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0 bg-[#713447]/45">
                    <SafeImage
                      src={pillar.image}
                      alt={pillar.title}
                      className="w-full h-full object-cover editorial-image-zoom"
                    />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full ${pillar.pillClass}`}>
                      {isSelected ? 'Selected' : 'Explore'}
                    </span>
                    <h3 className="font-serif-editorial text-xl font-semibold text-[#F7F2EA]">
                      {pillar.title}
                    </h3>
                    <p className="text-[11px] text-[#D9C9CF] line-clamp-2">{pillar.tagline}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* PILLAR A — CORE EVENT SERVICES (WITH VENUES NESTED AS SUBCATEGORY) */}
        {(activePillar === 'all' || activePillar === 'core') && (
          <section className="space-y-6 pt-4 border-t border-white/12">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <h2 className="font-serif-editorial text-2xl sm:text-3xl font-semibold text-[#F7F2EA]">
                  Core Event Services
                </h2>
                <p className="text-xs sm:text-sm text-[#D9C9CF] mt-0.5">
                  Venues (nested subcategory) alongside planning, floral decor, catering, photography &amp; styling.
                </p>
              </div>

              <div className="inline-flex p-1 rounded-full bg-[#713447]/45 border border-[#C6A36A]/45 self-start md:self-auto">
                {[
                  { id: 'all' as const, label: 'All Core' },
                  { id: 'venues' as const, label: 'Venues' },
                  { id: 'production' as const, label: 'Planning & Craft' },
                ].map((sub) => (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => setCoreSubFilter(sub.id)}
                    className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                      coreSubFilter === sub.id
                        ? 'bg-[#713447] text-white'
                        : 'text-[#D9C9CF] hover:text-[#F7F2EA]'
                    }`}
                  >
                    {sub.label}
                  </button>
                ))}
              </div>
            </div>

            {(coreSubFilter === 'all' || coreSubFilter === 'venues') && venueCategories.length > 0 && (
              <div className="rounded-3xl bg-[#713447]/45 border border-white/12 p-5 space-y-4">
                <div>
                  <h3 className="font-serif-editorial text-xl font-semibold text-[#F7F2EA]">
                    Venues <span className="text-xs font-sans font-semibold text-[#D48789]">· Subcategory of Core Event Services</span>
                  </h3>
                  <p className="text-xs text-[#D9C9CF]">
                    Function halls, luxury banquet halls, farmhouses, resorts, convention halls &amp; event gardens.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {venueCategories.map((cat) => {
                    const active = selectedCategory === cat.slug;
                    return (
                      <button
                        key={cat.slug}
                        type="button"
                        onClick={() => selectCategory(cat.slug)}
                        className={`group text-left rounded-2xl overflow-hidden border transition-all cursor-pointer flex items-stretch bg-[#351321] ${
                          active
                            ? 'border-[#C6A36A]/50 ring-2 ring-[#D61F69]/20'
                            : 'border-white/12 hover:border-[#C6A36A]/45'
                        }`}
                      >
                        <div className="w-24 sm:w-28 shrink-0 overflow-hidden bg-[#713447]/45">
                          <SafeImage
                            src={cat.image}
                            alt={cat.name}
                            className="w-full h-full object-cover editorial-image-zoom"
                          />
                        </div>
                        <div className="p-3 flex-1 flex flex-col justify-between min-w-0">
                          <div>
                            <h4 className="font-serif-editorial text-base font-semibold text-[#F7F2EA] group-hover:text-[#D48789] truncate">
                              {cat.name}
                            </h4>
                            <p className="text-[11px] text-[#D9C9CF] line-clamp-2 mt-0.5">
                              {cat.description}
                            </p>
                          </div>
                          <div className="flex items-center justify-between pt-2 text-[11px]">
                            <span className="text-[#D48789] font-bold">
                              From {formatCompactINR(cat.startingFrom)}
                            </span>
                            <span className="text-[#D9C9CF]/75">{cat.vendorCount} venues</span>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {(coreSubFilter === 'all' || coreSubFilter === 'production') && coreProdCategories.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {coreProdCategories.map((cat) => {
                  const active = selectedCategory === cat.slug;
                  return (
                    <button
                      key={cat.slug}
                      type="button"
                      onClick={() => selectCategory(cat.slug)}
                      className={`group text-left rounded-2xl overflow-hidden border transition-all cursor-pointer flex flex-col bg-[#351321] ${
                        active
                          ? 'border-[#C6A36A]/50 ring-2 ring-[#D61F69]/20'
                          : 'border-white/12 hover:border-[#C6A36A]/45'
                      }`}
                    >
                      <div className="aspect-[16/10] overflow-hidden relative bg-[#713447]/45">
                        <SafeImage
                          src={cat.image}
                          alt={cat.name}
                          className="w-full h-full object-cover editorial-image-zoom"
                        />
                        <span className="absolute bottom-2.5 left-2.5 w-8 h-8 rounded-xl bg-[#351321]/88 border border-white/12 text-[#D48789] flex items-center justify-center shadow-sm">
                          <CategoryIcon name={cat.iconName} className="w-4 h-4" />
                        </span>
                      </div>
                      <div className="p-3.5 flex-1 flex flex-col justify-between gap-2">
                        <div>
                          <h3 className="font-serif-editorial text-lg font-semibold text-[#F7F2EA] group-hover:text-[#D48789]">
                            {cat.name}
                          </h3>
                          <p className="text-xs text-[#D9C9CF] mt-0.5 line-clamp-2">{cat.description}</p>
                        </div>
                        <div className="flex items-center justify-between pt-2 border-t border-white/12 text-xs">
                          <span className="text-[#D48789] font-bold">From {formatINR(cat.startingFrom)}</span>
                          <span className="text-[#D9C9CF] font-semibold">Explore →</span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* PILLAR B — ENTERTAINMENT */}
        {(activePillar === 'all' || activePillar === 'entertainment') && entertainmentCategories.length > 0 && (
          <section className="space-y-5 pt-6 border-t border-white/12">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 rounded-2xl bg-gradient-to-r from-[#351321] via-[#4A1C2F] to-[#29282B] border border-[#D48789]/35 p-5">
              <div>
                <h2 className="font-serif-editorial text-2xl sm:text-3xl font-semibold text-[#F7F2EA]">
                  Entertainment
                </h2>
                <p className="text-xs sm:text-sm text-[#D9C9CF] mt-0.5">
                  DJs, live fusion bands, classical orchestras, baraat ensembles, dancers, anchors &amp; celebrity appearances.
                </p>
              </div>
              {selectedExperiences.length > 0 && (
                <button
                  type="button"
                  onClick={scrollToResults}
                  className="px-4 py-2 rounded-full luxury-gradient-btn text-xs cursor-pointer shrink-0"
                >
                  View {selectedExperiences.length} Selected
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {entertainmentCategories.map((cat) => {
                const isMultiSelected = selectedExperiences.includes(cat.slug);
                const isSingleActive = selectedCategory === cat.slug;
                return (
                  <div
                    key={cat.slug}
                    className={`group rounded-2xl overflow-hidden border transition-all flex flex-col bg-[#351321] ${
                      isSingleActive || isMultiSelected
                        ? 'border-[#C6A36A]/45 ring-2 ring-[#7C3AED]/20'
                        : 'border-white/12 hover:border-[#C6A36A]/45'
                    }`}
                  >
                    <div className="aspect-[16/10] overflow-hidden relative bg-[#713447]/45">
                      <SafeImage
                        src={cat.image}
                        alt={cat.name}
                        className="w-full h-full object-cover editorial-image-zoom"
                      />
                      {cat.slug !== 'celebrity-appearances' && (
                        <button
                          type="button"
                          onClick={() => toggleMultiSelection(cat.slug)}
                          className={`absolute top-2.5 right-2.5 px-2.5 py-1 rounded-full text-[11px] font-semibold inline-flex items-center gap-1 border transition-colors cursor-pointer ${
                            isMultiSelected
                              ? 'bg-[#713447] text-white border-[#C6A36A]/45'
                              : 'bg-[#351321]/88 text-[#F7F2EA] border-white/12 hover:border-[#C6A36A]/45'
                          }`}
                        >
                          {isMultiSelected && <Check className="w-3 h-3" />}
                          {isMultiSelected ? 'Selected' : 'Multi-select'}
                        </button>
                      )}
                    </div>

                    <div className="p-3.5 flex-1 flex flex-col justify-between gap-2.5">
                      <div>
                        <h3 className="font-serif-editorial text-lg font-semibold text-[#F7F2EA]">
                          {cat.name}
                        </h3>
                        <p className="text-xs text-[#D9C9CF] mt-0.5 line-clamp-2">{cat.description}</p>
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t border-white/12 text-xs">
                        <span className="font-bold text-[#C6A36A]">
                          {cat.slug === 'celebrity-appearances'
                            ? 'Agency Quote'
                            : `From ${formatINR(cat.startingFrom)}`}
                        </span>
                        {cat.slug === 'celebrity-appearances' ? (
                          <Link
                            to="/celebrities"
                            className="font-semibold text-[#D48789] hover:underline"
                          >
                            Talent Roster →
                          </Link>
                        ) : (
                          <button
                            type="button"
                            onClick={() => selectCategory(cat.slug)}
                            className="font-semibold text-[#F7F2EA] hover:text-[#C6A36A] cursor-pointer"
                          >
                            View Artists →
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* PILLAR C — SPECIAL EXPERIENCES */}
        {(activePillar === 'all' || activePillar === 'experiences') && specialExpCategories.length > 0 && (
          <section className="space-y-5 pt-6 border-t border-white/12">
            <div className="rounded-2xl bg-gradient-to-r from-[#351321] via-[#4A1C2F] to-[#29282B] border border-[#C6A36A]/35 p-5">
              <h2 className="font-serif-editorial text-2xl sm:text-3xl font-semibold text-[#F7F2EA]">
                Special Experiences
              </h2>
              <p className="text-xs sm:text-sm text-[#D9C9CF] mt-0.5">
                Pre-wedding locations, themed miniature setups, interactive performers, live painting, content creators &amp; photo booths.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {specialExpCategories.map((cat) => {
                const active = selectedCategory === cat.slug;
                return (
                  <div
                    key={cat.slug}
                    className={`group rounded-2xl overflow-hidden border transition-all flex flex-col bg-[#351321] ${
                      active
                        ? 'border-[#D48789]/40 ring-2 ring-[#0EA5E9]/25'
                        : 'border-white/12 hover:border-[#D48789]/40'
                    }`}
                  >
                    <div className="aspect-[16/10] overflow-hidden relative bg-[#713447]/45">
                      <SafeImage
                        src={cat.image}
                        alt={cat.name}
                        className="w-full h-full object-cover editorial-image-zoom"
                      />
                      <span className="absolute bottom-2.5 left-2.5 w-8 h-8 rounded-xl bg-[#351321]/88 border border-[#D48789]/40 text-[#D48789] flex items-center justify-center shadow-sm">
                        <CategoryIcon name={cat.iconName} className="w-4 h-4" />
                      </span>
                    </div>

                    <div className="p-3.5 flex-1 flex flex-col justify-between gap-2.5">
                      <div>
                        <h3 className="font-serif-editorial text-lg font-semibold text-[#F7F2EA]">
                          {cat.name}
                        </h3>
                        <p className="text-xs text-[#D9C9CF] mt-0.5 line-clamp-2">{cat.description}</p>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-white/12 text-xs">
                        <span className="font-bold text-[#D48789]">From {formatINR(cat.startingFrom)}</span>
                        {cat.slug === 'digital-invitations-gifting' ? (
                          <Link to="/invitations" className="font-semibold text-[#D48789] hover:underline">
                            Open Hub →
                          </Link>
                        ) : (
                          <button
                            type="button"
                            onClick={() => selectCategory(cat.slug)}
                            className="font-semibold text-[#F7F2EA] hover:text-[#D48789] cursor-pointer"
                          >
                            Explore →
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* MATCHING PROFESSIONALS & VENUES */}
        <section ref={resultsRef} className="pt-8 border-t border-white/12 space-y-5 scroll-mt-24">
          <div className="glass-card rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-0.5">
              <h2 className="font-serif-editorial text-2xl sm:text-3xl font-semibold text-[#F7F2EA]">
                {activeCategoryObj
                  ? activeCategoryObj.name
                  : selectedCategory === 'experiences-multi'
                  ? 'Selected Entertainment Match'
                  : 'Curated Professionals & Venues'}
              </h2>
              <p className="text-xs text-[#D9C9CF]">
                {filteredVendors.length} verified match{filteredVendors.length === 1 ? '' : 'es'} for{' '}
                {searchQuery.eventType} · {searchQuery.guests} guests · {formatCompactINR(searchQuery.budget)} budget
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setRfqOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#713447]/45 border border-[#D48789]/45 text-[#D48789] hover:bg-[#713447] hover:text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                Multi-Vendor RFQ
              </button>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="px-3.5 py-2 text-xs bg-[#351321] border border-white/12 text-[#F7F2EA] rounded-full focus:outline-none focus:border-[#C6A36A]/45"
              >
                <option value="relevance">Sort: Relevance</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Top Rated</option>
              </select>

              <div className="hidden sm:flex items-center bg-[#29282B] border border-white/12 rounded-full p-0.5">
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  aria-label="Grid view"
                  className={`p-1.5 rounded-full cursor-pointer ${
                    viewMode === 'grid' ? 'bg-[#713447] text-white' : 'text-[#D9C9CF]'
                  }`}
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  aria-label="List view"
                  className={`p-1.5 rounded-full cursor-pointer ${
                    viewMode === 'list' ? 'bg-[#713447] text-white' : 'text-[#D9C9CF]'
                  }`}
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {(activeCategoryObj || locationFilter || selectedExperiences.length > 0) && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {activeCategoryObj && (
                <span className="inline-flex items-center gap-1.5 bg-[#713447]/45 border border-[#D48789]/45 text-[#D48789] font-semibold px-3 py-1 rounded-full">
                  <Sparkles className="w-3 h-3" />
                  {activeCategoryObj.name}
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory('all');
                      setSearchParams(activePillar === 'all' ? {} : { group: activePillar });
                    }}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              {locationFilter && (
                <span className="inline-flex items-center gap-1.5 bg-[#351321] border border-white/12 text-[#F7F2EA] font-medium px-3 py-1 rounded-full">
                  <MapPin className="w-3 h-3 text-[#D48789]" />
                  {locationFilter}
                  <button type="button" onClick={() => setLocationFilter('')}>
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              {selectedExperiences.map((exp) => (
                <span
                  key={exp}
                  className="inline-flex items-center gap-1.5 bg-[#713447]/45 border border-[#C6A36A]/45 text-[#C6A36A] font-semibold px-3 py-1 rounded-full"
                >
                  {getCategoryBySlug(exp)?.shortName || exp}
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedExperiences((prev) => prev.filter((item) => item !== exp))
                    }
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          )}

          {filteredVendors.length === 0 ? (
            <div className="glass-card rounded-3xl p-12 text-center space-y-4">
              <h3 className="font-serif-editorial text-2xl font-semibold text-[#F7F2EA]">
                No professionals match this exact filter combination
              </h3>
              <p className="text-sm text-[#D9C9CF] max-w-md mx-auto">
                Try clearing the locality or expanding your maximum budget to see more verified providers.
              </p>
              <button
                type="button"
                onClick={clearAllFilters}
                className="px-6 py-2.5 rounded-full luxury-gradient-btn text-xs cursor-pointer"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div
              className={
                viewMode === 'grid'
                  ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
                  : 'flex flex-col gap-5'
              }
            >
              {filteredVendors.map((vendor) => (
                <VendorCard
                  key={vendor.id}
                  vendor={vendor}
                  layout={viewMode}
                  onRequestQuote={(v) => setQuoteVendor(v)}
                />
              ))}
            </div>
          )}
        </section>
      </div>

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
