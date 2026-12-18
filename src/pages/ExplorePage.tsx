import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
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
} from 'lucide-react';
import {
  ESSENTIAL_CATEGORIES,
  OPTIONAL_CATEGORIES,
  SERVICE_CATEGORIES,
  SPECIALIZED_CATEGORIES,
  getCategoryBySlug,
} from '../data/categories';
import { HYDERABAD_LOCALITIES } from '../data/brand';
import { useApp } from '../context/AppContext';
import { formatCompactINR } from '../utils/format';
import { VendorCard } from '../components/VendorCard';
import { CustomQuoteBuilderModal } from '../components/CustomQuoteBuilderModal';
import { MultiRfqModal } from '../components/MultiRfqModal';
import { SmartSearchBar } from '../components/SmartSearchBar';
import { Modal } from '../components/ui/Modal';
import { PageTransition } from '../components/ui/PageTransition';
import { CategorySlug, Vendor } from '../types';

export const ExplorePage: React.FC<{ servicesDirectoryMode?: boolean }> = ({
  servicesDirectoryMode = false,
}) => {
  const { vendors, searchQuery, setSearchQuery } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();

  const urlCat = searchParams.get('category') as CategorySlug | null;
  const urlExperiences = searchParams.get('experiences');
  const urlGroup = searchParams.get('group');

  const [selectedCategory, setSelectedCategory] = useState<string>(
    urlCat || (urlGroup === 'optional' ? 'optional-all' : 'all')
  );
  const [selectedExperiences, setSelectedExperiences] = useState<string[]>(
    urlExperiences ? urlExperiences.split(',') : []
  );
  const [locationFilter, setLocationFilter] = useState<string>(searchQuery.location || '');
  const [maxBudget, setMaxBudget] = useState<number>(searchQuery.budget || 500000);
  const [minRating, setMinRating] = useState<number>(0);
  const [availableOnly, setAvailableOnly] = useState<boolean>(false);
  const [verifiedOnly, setVerifiedOnly] = useState<boolean>(false);
  const [sustainableOnly, setSustainableOnly] = useState<boolean>(false);
  const [urgentOnly, setUrgentOnly] = useState<boolean>(false);
  const [rfqOpen, setRfqOpen] = useState<boolean>(false);
  const [maxDistanceKm, setMaxDistanceKm] = useState<number>(30);
  const [minCapacity, setMinCapacity] = useState<number>(0);
  const [cuisineFilter, setCuisineFilter] = useState<string>('');
  const [styleFilter, setStyleFilter] = useState<string>('');
  const [sortBy, setSortBy] = useState<'relevance' | 'price-asc' | 'price-desc' | 'rating'>('relevance');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [quoteVendor, setQuoteVendor] = useState<Vendor | null>(null);
  const [textQuery, setTextQuery] = useState('');

  useEffect(() => {
    if (urlCat) {
      setSelectedCategory(urlCat);
      setSelectedExperiences([]);
    } else if (urlExperiences) {
      setSelectedExperiences(urlExperiences.split(','));
      setSelectedCategory('experiences-multi');
    } else if (urlGroup === 'optional') {
      setSelectedCategory('optional-all');
    }
  }, [urlCat, urlExperiences, urlGroup]);

  useEffect(() => {
    if (searchQuery.location) setLocationFilter(searchQuery.location);
    if (searchQuery.budget) setMaxBudget(searchQuery.budget);
  }, [searchQuery.location, searchQuery.budget]);

  const approvedVendors = useMemo(
    () => vendors.filter((v) => v.verificationStatus === 'approved'),
    [vendors]
  );

  const filteredVendors = useMemo(() => {
    const locKeyword = locationFilter.split(',')[0].trim().toLowerCase();

    const list = approvedVendors.filter((v) => {
      // Category / Multi-experience matching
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
      }

      // Text search
      if (textQuery.trim()) {
        const q = textQuery.toLowerCase();
        const hit =
          v.name.toLowerCase().includes(q) ||
          v.tagline.toLowerCase().includes(q) ||
          v.locality.toLowerCase().includes(q) ||
          v.description.toLowerCase().includes(q);
        if (!hit) return false;
      }

      // Location filter (soft match if "All Hyderabad" or empty)
      if (locKeyword && locKeyword !== 'hyderabad' && locKeyword !== 'all hyderabad') {
        // Prioritize exact locality matches, or allow vendors that serve Greater Hyderabad unless distance/strict
        if (!v.locality.toLowerCase().includes(locKeyword)) {
          // For function halls & venues, locality matters strongly; for mobile services they serve citywide
          const isVenue = ['function-halls', 'banquet-halls', 'farmhouses', 'resorts', 'convention-halls', 'event-gardens'].includes(v.category);
          if (isVenue) return false;
        }
      }

      // Budget filter (for per-plate caterers multiply by guests if budget >= 50000)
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

      // Dynamic category-specific filters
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

    // Sort
    return [...list].sort((a, b) => {
      if (sortBy === 'price-asc') return a.startingPrice - b.startingPrice;
      if (sortBy === 'price-desc') return b.startingPrice - a.startingPrice;
      if (sortBy === 'rating') return b.rating - a.rating;
      // Relevance: locality match + featured
      const aLoc = locKeyword && a.locality.toLowerCase().includes(locKeyword) ? 1 : 0;
      const bLoc = locKeyword && b.locality.toLowerCase().includes(locKeyword) ? 1 : 0;
      if (aLoc !== bLoc) return bLoc - aLoc;
      return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
    });
  }, [
    approvedVendors,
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

  const activeCategoryObj =
    selectedCategory !== 'all' &&
    selectedCategory !== 'optional-all' &&
    selectedCategory !== 'experiences-multi'
      ? getCategoryBySlug(selectedCategory)
      : undefined;

  const isVenueCategory = ['function-halls', 'banquet-halls', 'farmhouses', 'resorts', 'convention-halls', 'event-gardens'].includes(
    selectedCategory
  );

  const clearAllFilters = () => {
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

  const FilterPanelContent = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-serif-editorial text-lg font-semibold text-[#2C161D]">Filters</h3>
        <button
          type="button"
          onClick={clearAllFilters}
          className="text-xs font-semibold text-[#762C40] hover:underline"
        >
          Reset All
        </button>
      </div>

      {/* Category */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-[#6E5058] mb-2">
          Service Category
        </label>
        <select
          value={selectedCategory}
          onChange={(e) => {
            const val = e.target.value;
            setSelectedCategory(val);
            setSelectedExperiences([]);
            if (val === 'all') setSearchParams({});
            else setSearchParams({ category: val });
          }}
          className="w-full px-3 py-2.5 text-sm bg-[#FFF7F5] border border-[#E8B7B7] text-[#2C161D] rounded-xl focus:outline-none focus:border-[#762C40]"
        >
          <option value="all" className="bg-white">All Categories</option>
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
            <option value="optional-all" className="bg-white">All Optional Experiences</option>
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
        <label className="block text-xs font-bold uppercase tracking-wider text-[#6E5058] mb-2">
          Hyderabad Locality
        </label>
        <select
          value={locationFilter}
          onChange={(e) => {
            setLocationFilter(e.target.value);
            setSearchQuery((prev) => ({ ...prev, location: e.target.value }));
          }}
          className="w-full px-3 py-2.5 text-sm bg-[#FFF7F5] border border-[#E8B7B7] text-[#2C161D] rounded-xl focus:outline-none focus:border-[#762C40]"
        >
          <option value="" className="bg-white">All Hyderabad</option>
          {HYDERABAD_LOCALITIES.map((loc) => (
            <option key={loc} value={loc} className="bg-white">
              {loc}
            </option>
          ))}
        </select>
      </div>

      {/* Budget Ceiling */}
      <div>
        <div className="flex items-center justify-between text-xs mb-2">
          <span className="font-bold uppercase tracking-wider text-[#6E5058]">Max Budget</span>
          <span className="font-bold text-[#762C40]">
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
          className="w-full accent-[#762C40]"
        />
      </div>

      {/* Rating */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-[#6E5058] mb-2">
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
              className={`py-2 rounded-xl text-xs font-semibold border transition-colors ${
                minRating === opt.val
                  ? 'luxury-gradient-btn text-[#FFF7F5] border-transparent'
                  : 'bg-[#FFF7F5] text-[#5C3B44] border-[#E8B7B7]/80 hover:border-[#762C40]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Toggles */}
      <div className="space-y-2.5 pt-2 border-t border-[#E8B7B7]/60">
        <label className="flex items-center justify-between cursor-pointer text-sm text-[#2C161D]">
          <span className="inline-flex items-center gap-1.5">
            <BadgeCheck className="w-4 h-4 text-[#762C40]" />
            Verified Vendors Only
          </span>
          <input
            type="checkbox"
            checked={verifiedOnly}
            onChange={(e) => setVerifiedOnly(e.target.checked)}
            className="w-4 h-4 accent-[#762C40]"
          />
        </label>

        <label className="flex items-center justify-between cursor-pointer text-sm text-[#2C161D]">
          <span>Available on Event Date</span>
          <input
            type="checkbox"
            checked={availableOnly}
            onChange={(e) => setAvailableOnly(e.target.checked)}
            className="w-4 h-4 accent-[#762C40]"
          />
        </label>

        <label className="flex items-center justify-between cursor-pointer text-sm text-[#2C161D]">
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

        <label className="flex items-center justify-between cursor-pointer text-sm text-[#2C161D]">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-[#762C40]" />
            Urgent 24–48h Available
          </span>
          <input
            type="checkbox"
            checked={urgentOnly}
            onChange={(e) => setUrgentOnly(e.target.checked)}
            className="w-4 h-4 accent-[#762C40]"
          />
        </label>
      </div>

      {/* Dynamic Category-Specific Filters */}
      {isVenueCategory && (
        <div className="pt-3 border-t border-[#E8B7B7]/60 space-y-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-[#762C40]">
            Venue Seating Capacity
          </label>
          <select
            value={minCapacity}
            onChange={(e) => setMinCapacity(Number(e.target.value))}
            className="w-full px-3 py-2 text-sm bg-[#FFF7F5] border border-[#E8B7B7] text-[#2C161D] rounded-xl"
          >
            <option value={0} className="bg-white">Any Capacity</option>
            <option value={250} className="bg-white">250+ Guests</option>
            <option value={500} className="bg-white">500+ Guests</option>
            <option value={800} className="bg-white">800+ Guests</option>
          </select>
        </div>
      )}

      {selectedCategory === 'catering' && (
        <div className="pt-3 border-t border-[#E8B7B7]/60 space-y-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-[#762C40]">
            Cuisine Specialty
          </label>
          <select
            value={cuisineFilter}
            onChange={(e) => setCuisineFilter(e.target.value)}
            className="w-full px-3 py-2 text-sm bg-[#FFF7F5] border border-[#E8B7B7] text-[#2C161D] rounded-xl"
          >
            <option value="" className="bg-white">All Cuisines</option>
            <option value="South Indian" className="bg-white">South Indian Traditional</option>
            <option value="Hyderabadi" className="bg-white">Hyderabadi Royal</option>
            <option value="Pan-Asian" className="bg-white">Pan-Asian & Continental</option>
          </select>
        </div>
      )}

      {['photography', 'videography', 'decorations', 'makeup-artists'].includes(selectedCategory) && (
        <div className="pt-3 border-t border-[#E8B7B7]/60 space-y-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-[#762C40]">
            Style / Deliverables Filter
          </label>
          <input
            type="text"
            placeholder="e.g. Candid, Drone, Mogra, Airbrush"
            value={styleFilter}
            onChange={(e) => setStyleFilter(e.target.value)}
            className="w-full px-3 py-2 text-sm bg-[#FFF7F5] border border-[#E8B7B7] text-[#2C161D] placeholder:text-[#8A6872] rounded-xl"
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
              <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#762C40]">
                {servicesDirectoryMode ? 'Service Directory' : 'Marketplace Discovery'}
              </span>
              <h1 className="font-serif-editorial text-3xl sm:text-4xl font-semibold text-[#2C161D] mt-1">
                {activeCategoryObj
                  ? `${activeCategoryObj.name}${locationFilter ? ` in ${locationFilter.split(',')[0]}` : ''}`
                  : selectedCategory === 'experiences-multi'
                  ? 'Selected Optional Experiences'
                  : selectedCategory === 'optional-all'
                  ? 'Optional Event Experiences'
                  : `Explore Vendors${locationFilter ? ` · ${locationFilter.split(',')[0]}` : ''}`}
              </h1>
              <p className="text-sm text-[#5C3B44] mt-1">
                {activeCategoryObj?.description ||
                  `Showing verified celebration professionals for ${searchQuery.eventType} (${searchQuery.guests} guests · ${formatCompactINR(searchQuery.budget)} budget).`}
              </p>
            </div>
          </div>

          <SmartSearchBar compact onSearchSubmit={() => setLocationFilter(searchQuery.location)} />

          {/* Quick Category Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('all');
                setSelectedExperiences([]);
                setSearchParams({});
              }}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition-colors ${
                selectedCategory === 'all'
                  ? 'luxury-gradient-btn text-[#FFF7F5] border-transparent'
                  : 'bg-white text-[#5C3B44] border-[#E8B7B7]/80 hover:border-[#762C40]'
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
                  setSelectedExperiences([]);
                  setSearchParams({ category: cat.slug });
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition-colors ${
                  selectedCategory === cat.slug
                    ? 'luxury-gradient-btn text-[#FFF7F5] border-transparent'
                    : 'bg-white text-[#5C3B44] border-[#E8B7B7]/80 hover:border-[#762C40]'
                }`}
              >
                {cat.shortName}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('optional-all');
                setSearchParams({ group: 'optional' });
              }}
              className={`inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition-colors ${
                selectedCategory === 'optional-all' || selectedCategory === 'experiences-multi'
                  ? 'bg-[#762C40] text-[#FFF7F5] border-[#762C40]'
                  : 'bg-[#E8B7B7]/30 text-[#762C40] border-[#E8B7B7]'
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
            <FilterPanelContent />
          </aside>

          {/* Results Area */}
          <div className="lg:col-span-9 space-y-5">
            {/* Toolbar */}
            <div className="glass-card rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 flex-1 min-w-[200px]">
                <div className="relative flex-1 max-w-xs">
                  <Search className="w-4 h-4 text-[#8A6872] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={textQuery}
                    onChange={(e) => setTextQuery(e.target.value)}
                    placeholder="Filter by name or feature..."
                    className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-[#FFF7F5] border border-[#E8B7B7] text-[#2C161D] placeholder:text-[#8A6872] rounded-xl focus:outline-none focus:border-[#762C40]"
                  />
                </div>
                <span className="text-xs font-semibold text-[#5C3B44] whitespace-nowrap">
                  {filteredVendors.length} result{filteredVendors.length === 1 ? '' : 's'}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setRfqOpen(true)}
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#E8B7B7]/35 border border-[#E8B7B7] text-[#762C40] hover:bg-[#E8B7B7]/55 text-xs font-semibold transition-colors"
                >
                  <Send className="w-3.5 h-3.5 text-[#762C40]" />
                  Multi-Vendor RFQ
                </button>
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(true)}
                  className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-[#E8B7B7] text-xs font-semibold text-[#2C161D]"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  Filters
                </button>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                  className="px-3 py-2 text-xs sm:text-sm bg-[#FFF7F5] border border-[#E8B7B7] text-[#2C161D] rounded-xl focus:outline-none focus:border-[#762C40]"
                >
                  <option value="relevance" className="bg-white">Sort: Relevance</option>
                  <option value="price-asc" className="bg-white">Price: Low to High</option>
                  <option value="price-desc" className="bg-white">Price: High to Low</option>
                  <option value="rating" className="bg-white">Top Rated</option>
                </select>

                <div className="hidden sm:flex items-center bg-[#FFF7F5] border border-[#E8B7B7] rounded-xl p-0.5">
                  <button
                    type="button"
                    onClick={() => setViewMode('grid')}
                    aria-label="Grid view"
                    className={`p-1.5 rounded-lg ${
                      viewMode === 'grid' ? 'bg-[#762C40] text-[#FFF7F5]' : 'text-[#8A6872]'
                    }`}
                  >
                    <LayoutGrid className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('list')}
                    aria-label="List view"
                    className={`p-1.5 rounded-lg ${
                      viewMode === 'list' ? 'bg-[#762C40] text-[#FFF7F5]' : 'text-[#8A6872]'
                    }`}
                  >
                    <List className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Active Filter Chips */}
            {(locationFilter || selectedExperiences.length > 0 || verifiedOnly || availableOnly) && (
              <div className="flex flex-wrap items-center gap-2 text-xs">
                {locationFilter && (
                  <span className="inline-flex items-center gap-1.5 bg-[#E8B7B7]/35 border border-[#E8B7B7] text-[#762C40] font-medium px-3 py-1 rounded-full">
                    <MapPin className="w-3 h-3 text-[#762C40]" />
                    {locationFilter}
                    <button type="button" onClick={() => setLocationFilter('')}>
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
                {selectedExperiences.map((exp) => (
                  <span
                    key={exp}
                    className="inline-flex items-center gap-1.5 bg-[#762C40]/10 border border-[#762C40]/30 text-[#762C40] font-medium px-3 py-1 rounded-full"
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

            {/* Results Grid / List */}
            {filteredVendors.length === 0 ? (
              <div className="glass-card rounded-2xl p-12 text-center space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-[#E8B7B7]/35 border border-[#E8B7B7] text-[#762C40] flex items-center justify-center mx-auto">
                  <Search className="w-6 h-6" />
                </div>
                <h3 className="font-serif-editorial text-xl font-semibold text-[#2C161D]">
                  No vendors match this exact filter combination
                </h3>
                <p className="text-sm text-[#6E5058] max-w-md mx-auto">
                  Try clearing the locality or expanding your maximum budget to see more verified Hyderabad professionals.
                </p>
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="px-5 py-2.5 rounded-xl luxury-gradient-btn text-[#FFF7F5] text-sm font-semibold"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div
                className={
                  viewMode === 'grid'
                    ? 'grid grid-cols-1 md:grid-cols-2 gap-6'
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
        <FilterPanelContent />
        <button
          type="button"
          onClick={() => setMobileFilterOpen(false)}
          className="mt-6 w-full py-3 rounded-xl luxury-gradient-btn text-white text-sm font-semibold"
        >
          Show {filteredVendors.length} Results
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
