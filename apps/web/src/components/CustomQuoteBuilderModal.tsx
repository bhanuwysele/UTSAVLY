import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Calendar,
  Check,
  CheckCircle2,
  GitCompareArrows,
  MapPin,
  Plus,
  Send,
  Sparkles,
  Upload,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getCategoryBySlug } from '../data/categories';
import { HYDERABAD_LOCALITIES } from '../data/brand';
import { CategorySlug, CustomRequirementPayload, Vendor } from '../types';
import { formatINR } from '../utils/format';
import { downloadQuotationPdf } from '../utils/pdfGenerator';
import { Modal } from './ui/Modal';

interface CustomQuoteBuilderModalProps {
  vendor: Vendor | null;
  open: boolean;
  onClose: () => void;
  defaultParentEventId?: string;
  defaultSubEventId?: string;
}

const PHOTO_OPTIONS = [
  'Traditional Photography',
  'Candid Photography',
  'Cinematic Videography',
  'Drone Coverage (where legally permitted)',
  'Pre-Wedding Photography',
  'Wedding Film & Highlights',
  'Instagram Reels & BTS',
  'Live Event Coverage',
  'Live Streaming (Private Remote View)',
  'Same-Day Edit',
  'Printed Albums & Fine-Art Prints',
];

const DECOR_OPTIONS = [
  'Stage Decoration',
  'Mandap Decoration',
  'Entrance Decoration',
  'Fresh Floral Arrangements',
  'Table Centerpieces',
  'Ambient Lighting',
  'Custom Backdrops',
  'Photo Booth Corner',
  'Theme-Based Decoration',
  'Balloon Decoration',
  'Themed Installations',
  'Customized Props',
];

const MAKEUP_OPTIONS = [
  'Bridal Makeup',
  'Groom Styling',
  'Party Makeup',
  'Family Makeup',
  'Hairstyling & Floral Setting',
  'Mehndi Services',
  'Saree / Lehenga Draping',
];

const ENTERTAINMENT_OPTIONS = [
  'DJ Performance',
  'Live Band',
  'Playback / Live Singer',
  'Classical / Fusion Orchestra',
  'Instrumentalist',
  'Dance Troupe',
  'Choreographer',
  'Folk Artists',
  'Magic Show',
  'Anchor / Emcee',
  'Stand-Up Comedian',
  'Live Painter',
  "Children's Entertainment",
  'Interactive Performers',
  'Traditional Procession / Baraat',
  'Light & Visual Show',
];

const EQUIPMENT_OPTIONS = [
  'Banquet Chairs',
  'Round / Cocktail Tables',
  'Luxury Lounge Sofas',
  'German Tents / Pagodas',
  'Stage Platform',
  'LED Wall Screen',
  'Projector & Screen',
  'Line-Array Sound System',
  'Ambient Stage Lighting',
  'Silent DG Generator',
  'Air Coolers / Portable AC',
  'LED Dance Floor',
  '360° Photobooth Setup',
  'Decorative Props & Linens',
];

export const CustomQuoteBuilderModal: React.FC<CustomQuoteBuilderModalProps> = ({
  vendor,
  open,
  onClose,
  defaultParentEventId,
  defaultSubEventId,
}) => {
  const { events, vendors, searchQuery, sendMultiVendorRfq, compareVendorIds, toggleCompareVendor } = useApp();
  const navigate = useNavigate();

  const [customerName, setCustomerName] = useState('Ananya & Karthik');
  const [parentEventId, setParentEventId] = useState(
    defaultParentEventId || events[0]?.id || ''
  );
  const activeParent = events.find((e) => e.id === parentEventId) || events[0];
  const [subEventId, setSubEventId] = useState(
    defaultSubEventId || activeParent?.functions[0]?.id || ''
  );
  const activeSub =
    activeParent?.functions.find((f) => f.id === subEventId) || activeParent?.functions[0];

  const [eventDate, setEventDate] = useState(
    activeSub?.date || searchQuery.date || '2027-02-07'
  );
  const [location, setLocation] = useState(
    activeSub?.location || searchQuery.location || 'Uppal, Hyderabad'
  );
  const [guestCount, setGuestCount] = useState(
    activeSub?.guestCount || searchQuery.guests || 300
  );
  const [targetBudget, setTargetBudget] = useState(vendor?.startingPrice || 75000);
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [extraVendorIds, setExtraVendorIds] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);

  // A. Catering State
  const [selectedDishes, setSelectedDishes] = useState<string[]>([
    'Badam & Rose Milk',
    'Mirapakaya Bajji & Punugulu',
    'Gutti Vankaya Kura (Stuffed Brinjal)',
    'Subz Hyderabadi Zafrani Dum Biryani',
    'Ghee Pesarattu & Karam Dosa Counter',
    'Atreyapuram Bellam Pootharekulu',
  ]);
  const [customDishInput, setCustomDishInput] = useState('');
  const [unavailableCustomDishes, setUnavailableCustomDishes] = useState<string[]>([]);
  const [dietPreference, setDietPreference] = useState<'Pure Veg' | 'Veg + Non-Veg' | 'Jain Options Included'>('Pure Veg');
  const [mealSession, setMealSession] = useState<'Breakfast' | 'Lunch' | 'Evening Snacks' | 'Dinner'>('Lunch');
  const [servingStyle, setServingStyle] = useState<'Buffet' | 'Plated' | 'Traditional Banana Leaf'>('Buffet');
  const [staffRequired, setStaffRequired] = useState(true);
  const [childMealsCount, setChildMealsCount] = useState(0);

  // B. Photography State
  const [photoSelected, setPhotoSelected] = useState<string[]>([
    'Candid Photography',
    'Traditional Photography',
    'Printed Albums & Fine-Art Prints',
  ]);
  const [photographersCount, setPhotographersCount] = useState(2);
  const [videographersCount, setVideographersCount] = useState(1);
  const [coverageHours, setCoverageHours] = useState(8);
  const [albumSpecs, setAlbumSpecs] = useState('1x 40-sheet Handcrafted Linen Album');
  const [deliveryTimeline, setDeliveryTimeline] = useState('Sneak peek in 48 hrs · Full gallery in 30 days');

  // C. Venue State
  const [venueSetting, setVenueSetting] = useState<'Indoor AC' | 'Open-Air Lawn' | 'Hall + Lawn Combo'>('Indoor AC');
  const [roomsCount, setRoomsCount] = useState(2);
  const [parkingSlots, setParkingSlots] = useState(120);
  const [rentalDuration, setRentalDuration] = useState('12 Hours');
  const [venueFacilitiesNeed, setVenueFacilitiesNeed] = useState<string[]>([
    'Stage Availability',
    'Kitchen Facilities',
    'Power Backup',
    'Outside Decoration Allowed',
  ]);

  // D. Decor State
  const [decorSelected, setDecorSelected] = useState<string[]>([
    'Mandap Decoration',
    'Entrance Decoration',
    'Fresh Floral Arrangements',
    'Ambient Lighting',
  ]);
  const [decorThemeColors, setDecorThemeColors] = useState('Burgundy, Blush Pink & Muted Gold');
  const [referenceImageNote, setReferenceImageNote] = useState('');

  // E. Makeup & Styling State
  const [makeupSelected, setMakeupSelected] = useState<string[]>([
    'Bridal Makeup',
    'Hairstyling & Floral Setting',
    'Saree / Lehenga Draping',
  ]);
  const [peopleCount, setPeopleCount] = useState(2);
  const [sessionsCount, setSessionsCount] = useState(1);
  const [trialRequired, setTrialRequired] = useState(true);
  const [preferredStyle, setPreferredStyle] = useState('Luminous HD Skin-First Bridal');

  // F. Entertainment State
  const [entertainmentSelected, setEntertainmentSelected] = useState<string[]>([
    'DJ Performance',
    'Anchor / Emcee',
  ]);
  const [perfDuration, setPerfDuration] = useState('3 Hours (2 Sets)');
  const [techNeeds, setTechNeeds] = useState('Full PA Sound + 2 Cordless Mics + Warm Stage Wash');

  // G. Equipment & Rentals State
  const [equipmentQuantities, setEquipmentQuantities] = useState<Record<string, number>>({
    'Banquet Chairs': 200,
    'Round / Cocktail Tables': 20,
    'Line-Array Sound System': 1,
  });
  const [rentalDays, setRentalDays] = useState(2);
  const [setupNeeded, setSetupNeeded] = useState(true);

  // H. Specialized State (Miniatures / Pre-Wedding / Costumes / Planning / Cake)
  const [specializedDetails, setSpecializedDetails] = useState(
    'Custom dimensions / sizes / ceremony slot requirements'
  );

  const sameCategoryPeers = useMemo(() => {
    if (!vendor) return [];
    return vendors.filter(
      (v) =>
        v.id !== vendor.id &&
        v.verificationStatus === 'approved' &&
        v.category === vendor.category
    );
  }, [vendors, vendor]);

  if (!vendor) return null;

  const cat: CategorySlug = vendor.category;
  const catObj = getCategoryBySlug(cat);

  const isVenue = [
    'function-halls',
    'banquet-halls',
    'farmhouses',
    'resorts',
    'convention-halls',
    'event-gardens',
  ].includes(cat);
  const isPhoto = cat === 'photography' || cat === 'videography';
  const isMakeup = cat === 'makeup-artists' || cat === 'mehndi-designers';
  const isEquipment = cat === 'equipment-rentals' || cat === 'tent-houses';
  const isEntertainment = [
    'djs',
    'live-bands',
    'orchestra',
    'traditional-band-baraat',
    'dancers',
    'magic-shows',
    'live-painting',
    'event-content-creators',
    'candid-bts-creators',
    'anchors',
    'photo-booths',
    'other-performers',
  ].includes(cat);

  const toggleArr = (list: string[], setList: React.Dispatch<React.SetStateAction<string[]>>, val: string) => {
    setList((prev) => (prev.includes(val) ? prev.filter((x) => x !== val) : [...prev, val]));
  };

  const buildSummary = (): CustomRequirementPayload => {
    let summaryLines: string[] = [];
    let selectedOptions: Record<string, string | number | boolean | string[]> = {};

    if (cat === 'catering') {
      selectedOptions = {
        mealSession,
        servingStyle,
        dietPreference,
        guestCount,
        selectedDishes,
        staffRequired,
        childMealsCount,
      };
      summaryLines = [
        `${mealSession} (${servingStyle}) for ${guestCount} guests · ${dietPreference}`,
        `${selectedDishes.length} vendor-offered dishes selected`,
        staffRequired ? 'Serving staff & chafing equipment included' : 'Food drop-off only',
        ...(childMealsCount > 0 ? [`${childMealsCount} child meals requested`] : []),
      ];
    } else if (isPhoto) {
      selectedOptions = {
        services: photoSelected,
        photographersCount,
        videographersCount,
        coverageHours,
        albumSpecs,
        deliveryTimeline,
      };
      summaryLines = [
        `${photographersCount} Photographer(s) + ${videographersCount} Videographer(s) for ${coverageHours} hrs`,
        `Deliverables: ${photoSelected.join(', ')}`,
        `Albums: ${albumSpecs} · ${deliveryTimeline}`,
      ];
    } else if (isVenue) {
      selectedOptions = {
        venueSetting,
        guestCount,
        roomsCount,
        parkingSlots,
        rentalDuration,
        facilities: venueFacilitiesNeed,
      };
      summaryLines = [
        `${venueSetting} for ${guestCount} guests (${rentalDuration})`,
        `${roomsCount} green rooms · ${parkingSlots} parking spaces`,
        `Needs: ${venueFacilitiesNeed.join(', ')}`,
      ];
    } else if (cat === 'decorations') {
      selectedOptions = {
        installations: decorSelected,
        themeColors: decorThemeColors,
        referenceImageNote,
      };
      summaryLines = [
        `Decor Scope: ${decorSelected.join(', ')}`,
        `Theme & Palette: ${decorThemeColors}`,
      ];
    } else if (isMakeup) {
      selectedOptions = {
        services: makeupSelected,
        peopleCount,
        sessionsCount,
        trialRequired,
        preferredStyle,
      };
      summaryLines = [
        `Services: ${makeupSelected.join(', ')}`,
        `${peopleCount} person(s) across ${sessionsCount} session(s) · Style: ${preferredStyle}`,
        trialRequired ? 'Pre-event shade trial requested' : 'No trial needed',
      ];
    } else if (isEntertainment) {
      selectedOptions = {
        acts: entertainmentSelected,
        perfDuration,
        techNeeds,
      };
      summaryLines = [
        `Acts: ${entertainmentSelected.join(', ')}`,
        `Duration: ${perfDuration} · Tech: ${techNeeds}`,
      ];
    } else if (isEquipment) {
      const chosen = Object.entries(equipmentQuantities)
        .filter(([, q]) => q > 0)
        .map(([k, q]) => `${k} × ${q}`);
      selectedOptions = {
        items: chosen,
        rentalDays,
        setupNeeded,
        deliveryLocation: location,
      };
      summaryLines = [
        `Items: ${chosen.join(', ') || 'Custom equipment list'}`,
        `Duration: ${rentalDays} day(s) · Delivery to ${location} (${setupNeeded ? 'Setup required' : 'Self setup'})`,
      ];
    } else {
      selectedOptions = {
        details: specializedDetails,
        guestCount,
      };
      summaryLines = [`${catObj?.name || cat} specs: ${specializedDetails}`];
    }

    return {
      category: cat,
      parentEventId: activeParent?.id,
      parentEventName: activeParent?.name,
      subEventId: activeSub?.id,
      subEventName: activeSub?.name,
      selectedOptions,
      summaryLines,
      unavailableCustomRequests: unavailableCustomDishes,
      referenceImageUrl: referenceImageNote || undefined,
      specialInstructions,
    };
  };

  const payload = buildSummary();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const targets = [vendor.id, ...extraVendorIds];
    sendMultiVendorRfq({
      vendorIds: targets,
      customerName,
      parentEventId: activeParent?.id,
      parentEventName: activeParent?.name,
      subEventId: activeSub?.id,
      subEventName: activeSub?.name,
      eventType: activeParent?.type || 'Wedding',
      eventDate,
      location,
      guestCount,
      budget: targetBudget,
      message: `${payload.summaryLines.join(' | ')}${
        specialInstructions ? ` — Note: ${specialInstructions}` : ''
      }`,
      customRequirement: payload,
    });
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      onClose();
    }, 1050);
  };

  const handlePdfAndOpenComparison = () => {
    const targets = [vendor.id, ...extraVendorIds];
    downloadQuotationPdf({
      title: `${vendor.name} — Custom Requirement Brief`,
      eventType: activeParent?.type || searchQuery.eventType || 'Celebration',
      eventDate: eventDate || activeSub?.date || searchQuery.date || '2027-02-07',
      location: location || activeParent?.location || searchQuery.location || 'Hyderabad',
      guestCount,
      targetBudget,
      vendorNames: [
        vendor.name,
        ...extraVendorIds
          .map((id) => vendors.find((v) => v.id === id)?.name)
          .filter((n): n is string => Boolean(n)),
      ],
      lineItems: payload.summaryLines.map((line) => ({
        label: line,
        quantity: `${guestCount} guests`,
      })),
      specialInstructions,
    });

    targets.slice(0, 3).forEach((id) => {
      if (!compareVendorIds.includes(id)) {
        toggleCompareVendor(id);
      }
    });

    sendMultiVendorRfq({
      vendorIds: targets,
      customerName,
      parentEventId: activeParent?.id,
      parentEventName: activeParent?.name,
      subEventId: activeSub?.id,
      subEventName: activeSub?.name,
      eventType: activeParent?.type || 'Wedding',
      eventDate,
      location,
      guestCount,
      budget: targetBudget,
      message: `${payload.summaryLines.join(' | ')}${
        specialInstructions ? ` — Note: ${specialInstructions}` : ''
      }`,
      customRequirement: payload,
    });

    onClose();
    navigate('/compare');
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Build Your Own Quote — ${vendor.name}`}
      subtitle={`Category-specific requirement builder (${catObj?.name || cat})`}
      size="xl"
    >
      {submitted ? (
        <div className="py-12 text-center space-y-3">
          <div className="w-14 h-14 rounded-full bg-[#713447]/45 text-[#D48789] flex items-center justify-center mx-auto border border-[#D48789]/45">
            <CheckCircle2 className="w-8 h-8 text-[#D48789]" />
          </div>
          <h3 className="font-serif-editorial text-2xl font-semibold text-[#D48789]">
            Customized Requirement Sent!
          </h3>
          <p className="text-sm text-[#D9C9CF] max-w-md mx-auto">
            Linked to <strong>{activeParent?.name}</strong>
            {activeSub ? ` → ${activeSub.name}` : ''}. The vendor(s) will reply with an itemized, vendor-confirmed quotation.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Step 1: Link to Parent Event & Sub-Event */}
          <div className="p-4 rounded-2xl bg-[#351321] border border-white/12 space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-[#D48789]">
              1. Assign to My Event & Function
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] text-[#D9C9CF] mb-1">Parent Event Folder</label>
                <select
                  value={parentEventId}
                  onChange={(e) => {
                    const nextP = events.find((ev) => ev.id === e.target.value);
                    setParentEventId(e.target.value);
                    if (nextP?.functions[0]) {
                      setSubEventId(nextP.functions[0].id);
                      setEventDate(nextP.functions[0].date);
                      setGuestCount(nextP.functions[0].guestCount || nextP.guestCount);
                    }
                  }}
                  className="w-full px-3 py-2 text-xs bg-[#29282B] border border-white/12 rounded-xl text-[#F7F2EA]"
                >
                  {events.map((ev) => (
                    <option key={ev.id} value={ev.id}>
                      {ev.name} ({ev.type})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] text-[#D9C9CF] mb-1">Sub-Event / Ceremony</label>
                <select
                  value={subEventId}
                  onChange={(e) => {
                    setSubEventId(e.target.value);
                    const fn = activeParent?.functions.find((f) => f.id === e.target.value);
                    if (fn) {
                      setEventDate(fn.date);
                      setGuestCount(fn.guestCount || activeParent?.guestCount || 200);
                    }
                  }}
                  className="w-full px-3 py-2 text-xs bg-[#29282B] border border-white/12 rounded-xl text-[#F7F2EA]"
                >
                  {(activeParent?.functions || []).map((fn) => (
                    <option key={fn.id} value={fn.id}>
                      {fn.name} ({fn.date})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] text-[#D9C9CF] mb-1">Your Name</label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#29282B] border border-white/12 rounded-xl text-[#F7F2EA]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              <div>
                <label className="text-[11px] text-[#D9C9CF] mb-1 flex items-center gap-1">
                  <Calendar className="w-3 h-3 text-[#D48789]" /> Date
                </label>
                <input
                  type="date"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#29282B] border border-white/12 rounded-xl text-[#F7F2EA]"
                />
              </div>
              <div>
                <label className="text-[11px] text-[#D9C9CF] mb-1 flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-[#D48789]" /> Venue / Locality
                </label>
                <input
                  list="cqb-locs"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#29282B] border border-white/12 rounded-xl text-[#F7F2EA]"
                />
                <datalist id="cqb-locs">
                  {HYDERABAD_LOCALITIES.map((l) => (
                    <option key={l} value={l} />
                  ))}
                </datalist>
              </div>
              <div>
                <label className="text-[11px] text-[#D9C9CF] mb-1 flex items-center gap-1">
                  <Users className="w-3 h-3 text-[#D48789]" /> Guests / Plates
                </label>
                <input
                  type="number"
                  min={10}
                  value={guestCount}
                  onChange={(e) => setGuestCount(Number(e.target.value) || 50)}
                  className="w-full px-3 py-2 text-xs bg-[#29282B] border border-white/12 rounded-xl text-[#F7F2EA]"
                />
              </div>
            </div>
          </div>

          {/* Step 2: Category-Dynamic Requirement Builder */}
          <div className="p-4 rounded-2xl bg-[#351321] border border-white/12 space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-wider text-[#D48789]">
                2. Customize {catObj?.name} Requirements
              </p>
              <span className="text-[11px] text-[#D9C9CF]">
                Vendor rates are confirmed upon quote response
              </span>
            </div>

            {/* A. CATERING CUSTOM MENU BUILDER */}
            {cat === 'catering' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-[11px] text-[#D9C9CF] mb-1">Meal Session</label>
                    <select
                      value={mealSession}
                      onChange={(e) => setMealSession(e.target.value as typeof mealSession)}
                      className="w-full px-2.5 py-2 text-xs bg-[#29282B] border border-white/12 rounded-xl text-[#F7F2EA]"
                    >
                      <option>Breakfast</option>
                      <option>Lunch</option>
                      <option>Evening Snacks</option>
                      <option>Dinner</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#D9C9CF] mb-1">Serving Style</label>
                    <select
                      value={servingStyle}
                      onChange={(e) => setServingStyle(e.target.value as typeof servingStyle)}
                      className="w-full px-2.5 py-2 text-xs bg-[#29282B] border border-white/12 rounded-xl text-[#F7F2EA]"
                    >
                      <option>Buffet</option>
                      <option>Plated</option>
                      <option>Traditional Banana Leaf</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#D9C9CF] mb-1">Dietary Mode</label>
                    <select
                      value={dietPreference}
                      onChange={(e) => setDietPreference(e.target.value as typeof dietPreference)}
                      className="w-full px-2.5 py-2 text-xs bg-[#29282B] border border-white/12 rounded-xl text-[#F7F2EA]"
                    >
                      <option>Pure Veg</option>
                      <option>Veg + Non-Veg</option>
                      <option>Jain Options Included</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#D9C9CF] mb-1">Child Meals</label>
                    <input
                      type="number"
                      min={0}
                      value={childMealsCount}
                      onChange={(e) => setChildMealsCount(Number(e.target.value) || 0)}
                      className="w-full px-2.5 py-2 text-xs bg-[#29282B] border border-white/12 rounded-xl text-[#F7F2EA]"
                    />
                  </div>
                </div>

                {/* Actual Caterer Menu Sections */}
                <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                  {(vendor.menuCatalog || []).map((sec) => (
                    <div key={sec.sectionName} className="p-3 rounded-xl bg-[#29282B] border border-white/12 space-y-2">
                      <p className="text-xs font-bold text-[#D48789]">{sec.sectionName}</p>
                      <div className="flex flex-wrap gap-2">
                        {sec.items
                          .filter((item) =>
                            dietPreference === 'Pure Veg'
                              ? item.isVeg
                              : dietPreference === 'Jain Options Included'
                              ? item.isVeg
                              : true
                          )
                          .map((item) => {
                            const picked = selectedDishes.includes(item.name);
  return (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => toggleArr(selectedDishes, setSelectedDishes, item.name)}
                                className={`px-3 py-1.5 rounded-lg text-xs border inline-flex items-center gap-1.5 transition-colors ${
                                  picked
                                    ? 'bg-[#713447] border-[#D48789]/45 text-white font-semibold'
                                    : 'bg-[#351321] border-white/12 text-[#F7F2EA]'
                                }`}
                              >
                                <span
                                  className={`w-2 h-2 rounded-full ${
                                    item.isVeg ? 'bg-emerald-500' : 'bg-rose-500'
                                  }`}
                                />
                                {item.name}
                                {item.isJainFriendly && (
                                  <span className="text-[10px] text-[#D48789]">(Jain)</span>
                                )}
                              </button>
                            );
                          })}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Custom / Unavailable Item Request */}
                <div className="flex flex-wrap gap-2 items-center">
                  <input
                    type="text"
                    value={customDishInput}
                    onChange={(e) => setCustomDishInput(e.target.value)}
                    placeholder="Request a dish not on the list (subject to caterer confirmation)..."
                    className="flex-1 min-w-[200px] px-3 py-2 text-xs bg-[#29282B] border border-white/12 rounded-xl text-[#F7F2EA]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!customDishInput.trim()) return;
                      setUnavailableCustomDishes((prev) => [...prev, customDishInput.trim()]);
                      setCustomDishInput('');
                    }}
                    className="px-3 py-2 rounded-xl bg-[#713447] text-white text-xs font-semibold inline-flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Custom Dish
                  </button>
                  <label className="inline-flex items-center gap-2 text-xs text-[#D9C9CF] ml-auto">
                    <input
                      type="checkbox"
                      checked={staffRequired}
                      onChange={(e) => setStaffRequired(e.target.checked)}
                      className="accent-[#C6A36A]"
                    />
                    Include Uniformed Serving Staff & Chafing Gear
                  </label>
                </div>

                {unavailableCustomDishes.length > 0 && (
                  <div className="p-2.5 rounded-xl bg-[#713447]/45 border border-[#D48789]/45 text-xs text-[#D48789] flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>
                      Custom dishes requiring caterer confirmation:{' '}
                      <strong>{unavailableCustomDishes.join(', ')}</strong>
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* B. PHOTOGRAPHY & VIDEOGRAPHY */}
            {isPhoto && (
              <div className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  {PHOTO_OPTIONS.map((opt) => {
                    const active = photoSelected.includes(opt);
  return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => toggleArr(photoSelected, setPhotoSelected, opt)}
                        className={`px-3 py-1.5 rounded-xl text-xs border transition-colors ${
                          active
                            ? 'bg-[#713447] border-[#D48789]/45 text-white font-semibold'
                            : 'bg-[#29282B] border-white/12 text-[#F7F2EA]'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-[11px] text-[#D9C9CF] mb-1">Photographers</label>
                    <input
                      type="number"
                      min={1}
                      value={photographersCount}
                      onChange={(e) => setPhotographersCount(Number(e.target.value) || 1)}
                      className="w-full px-3 py-2 text-xs bg-[#29282B] border border-white/12 rounded-xl text-[#F7F2EA]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#D9C9CF] mb-1">Videographers</label>
                    <input
                      type="number"
                      min={0}
                      value={videographersCount}
                      onChange={(e) => setVideographersCount(Number(e.target.value) || 0)}
                      className="w-full px-3 py-2 text-xs bg-[#29282B] border border-white/12 rounded-xl text-[#F7F2EA]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#D9C9CF] mb-1">Coverage Hours</label>
                    <input
                      type="number"
                      min={2}
                      value={coverageHours}
                      onChange={(e) => setCoverageHours(Number(e.target.value) || 6)}
                      className="w-full px-3 py-2 text-xs bg-[#29282B] border border-white/12 rounded-xl text-[#F7F2EA]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#D9C9CF] mb-1">Albums & Prints</label>
                    <input
                      type="text"
                      value={albumSpecs}
                      onChange={(e) => setAlbumSpecs(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-[#29282B] border border-white/12 rounded-xl text-[#F7F2EA]"
                    />
                  </div>
                </div>
                <input
                  type="text"
                  value={deliveryTimeline}
                  onChange={(e) => setDeliveryTimeline(e.target.value)}
                  placeholder="Expected delivery timeline & shooting locations..."
                  className="w-full px-3 py-2 text-xs bg-[#29282B] border border-white/12 rounded-xl text-[#F7F2EA]"
                />
              </div>
            )}

            {/* C. VENUE & LOCATION */}
            {isVenue && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-[11px] text-[#D9C9CF] mb-1">Setting</label>
                    <select
                      value={venueSetting}
                      onChange={(e) => setVenueSetting(e.target.value as typeof venueSetting)}
                      className="w-full px-2.5 py-2 text-xs bg-[#29282B] border border-white/12 rounded-xl text-[#F7F2EA]"
                    >
                      <option>Indoor AC</option>
                      <option>Open-Air Lawn</option>
                      <option>Hall + Lawn Combo</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#D9C9CF] mb-1">Bridal / Guest Rooms</label>
                    <input
                      type="number"
                      min={0}
                      value={roomsCount}
                      onChange={(e) => setRoomsCount(Number(e.target.value) || 0)}
                      className="w-full px-2.5 py-2 text-xs bg-[#29282B] border border-white/12 rounded-xl text-[#F7F2EA]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#D9C9CF] mb-1">Parking Cars</label>
                    <input
                      type="number"
                      min={10}
                      value={parkingSlots}
                      onChange={(e) => setParkingSlots(Number(e.target.value) || 50)}
                      className="w-full px-2.5 py-2 text-xs bg-[#29282B] border border-white/12 rounded-xl text-[#F7F2EA]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#D9C9CF] mb-1">Rental Duration</label>
                    <input
                      type="text"
                      value={rentalDuration}
                      onChange={(e) => setRentalDuration(e.target.value)}
                      className="w-full px-2.5 py-2 text-xs bg-[#29282B] border border-white/12 rounded-xl text-[#F7F2EA]"
                    />
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {[
                    'Stage Availability',
                    'Kitchen Facilities',
                    'Power Backup',
                    'AV & Mic Facilities',
                    'Outside Decoration Allowed',
                    'Outside Catering Allowed',
                  ].map((fac) => {
                    const active = venueFacilitiesNeed.includes(fac);
  return (
                      <button
                        key={fac}
                        type="button"
                        onClick={() => toggleArr(venueFacilitiesNeed, setVenueFacilitiesNeed, fac)}
                        className={`px-3 py-1.5 rounded-xl text-xs border ${
                          active
                            ? 'bg-[#713447] border-[#D48789]/45 text-white font-semibold'
                            : 'bg-[#29282B] border-white/12 text-[#F7F2EA]'
                        }`}
                      >
                        {fac}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* D. DECORATION & FLORAL DESIGN */}
            {cat === 'decorations' && (
              <div className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  {DECOR_OPTIONS.map((opt) => {
                    const active = decorSelected.includes(opt);
  return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => toggleArr(decorSelected, setDecorSelected, opt)}
                        className={`px-3 py-1.5 rounded-xl text-xs border ${
                          active
                            ? 'bg-[#713447] border-[#D48789]/45 text-white font-semibold'
                            : 'bg-[#29282B] border-white/12 text-[#F7F2EA]'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={decorThemeColors}
                    onChange={(e) => setDecorThemeColors(e.target.value)}
                    placeholder="Preferred theme & colour palette..."
                    className="px-3 py-2 text-xs bg-[#29282B] border border-white/12 rounded-xl text-[#F7F2EA]"
                  />
                  <label className="px-3 py-2 rounded-xl bg-[#29282B] border border-dashed border-[#D48789]/45 text-xs text-[#D9C9CF] flex items-center gap-2 cursor-pointer">
                    <Upload className="w-3.5 h-3.5 text-[#D48789]" />
                    <span>{referenceImageNote || 'Attach inspiration reference image (optional)'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) setReferenceImageNote(`Attached: ${f.name}`);
                      }}
                    />
                  </label>
                </div>
              </div>
            )}

            {/* E. MAKEUP, MEHNDI & STYLING */}
            {isMakeup && (
              <div className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  {MAKEUP_OPTIONS.map((opt) => {
                    const active = makeupSelected.includes(opt);
  return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => toggleArr(makeupSelected, setMakeupSelected, opt)}
                        className={`px-3 py-1.5 rounded-xl text-xs border ${
                          active
                            ? 'bg-[#713447] border-[#D48789]/45 text-white font-semibold'
                            : 'bg-[#29282B] border-white/12 text-[#F7F2EA]'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 items-center">
                  <div>
                    <label className="block text-[11px] text-[#D9C9CF] mb-1">No. of People</label>
                    <input
                      type="number"
                      min={1}
                      value={peopleCount}
                      onChange={(e) => setPeopleCount(Number(e.target.value) || 1)}
                      className="w-full px-3 py-2 text-xs bg-[#29282B] border border-white/12 rounded-xl text-[#F7F2EA]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#D9C9CF] mb-1">Sessions</label>
                    <input
                      type="number"
                      min={1}
                      value={sessionsCount}
                      onChange={(e) => setSessionsCount(Number(e.target.value) || 1)}
                      className="w-full px-3 py-2 text-xs bg-[#29282B] border border-white/12 rounded-xl text-[#F7F2EA]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#D9C9CF] mb-1">Preferred Style</label>
                    <input
                      type="text"
                      value={preferredStyle}
                      onChange={(e) => setPreferredStyle(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-[#29282B] border border-white/12 rounded-xl text-[#F7F2EA]"
                    />
                  </div>
                  <label className="inline-flex items-center gap-2 text-xs text-[#D9C9CF] pt-4">
                    <input
                      type="checkbox"
                      checked={trialRequired}
                      onChange={(e) => setTrialRequired(e.target.checked)}
                      className="accent-[#C6A36A]"
                    />
                    Trial Session Needed
                  </label>
                </div>
              </div>
            )}

            {/* F. ENTERTAINMENT & PERFORMERS */}
            {isEntertainment && (
              <div className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  {ENTERTAINMENT_OPTIONS.map((opt) => {
                    const active = entertainmentSelected.includes(opt);
  return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => toggleArr(entertainmentSelected, setEntertainmentSelected, opt)}
                        className={`px-3 py-1.5 rounded-xl text-xs border ${
                          active
                            ? 'bg-[#713447] border-[#D48789]/45 text-white font-semibold'
                            : 'bg-[#29282B] border-white/12 text-[#F7F2EA]'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={perfDuration}
                    onChange={(e) => setPerfDuration(e.target.value)}
                    placeholder="Duration & sets (e.g., 3 hrs / 2 sets)"
                    className="px-3 py-2 text-xs bg-[#29282B] border border-white/12 rounded-xl text-[#F7F2EA]"
                  />
                  <input
                    type="text"
                    value={techNeeds}
                    onChange={(e) => setTechNeeds(e.target.value)}
                    placeholder="Equipment, stage & travel/accommodation needs"
                    className="px-3 py-2 text-xs bg-[#29282B] border border-white/12 rounded-xl text-[#F7F2EA]"
                  />
                </div>
              </div>
            )}

            {/* G. EQUIPMENT & RENTALS */}
            {isEquipment && (
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
                  {EQUIPMENT_OPTIONS.map((eq) => (
                    <div
                      key={eq}
                      className="flex items-center justify-between p-2 rounded-xl bg-[#29282B] border border-white/12 text-xs"
                    >
                      <span className="text-[#F7F2EA]">{eq}</span>
                      <input
                        type="number"
                        min={0}
                        step={1}
                        value={equipmentQuantities[eq] ?? 0}
                        onChange={(e) =>
                          setEquipmentQuantities((prev) => ({
                            ...prev,
                            [eq]: Math.max(0, Number(e.target.value) || 0),
                          }))
                        }
                        className="w-20 px-2 py-1 bg-[#351321] border border-white/12 rounded-lg text-right text-[#F7F2EA]"
                      />
                    </div>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-4 text-xs">
                  <label className="flex items-center gap-2 text-[#D9C9CF]">
                    Rental Days:
                    <input
                      type="number"
                      min={1}
                      value={rentalDays}
                      onChange={(e) => setRentalDays(Number(e.target.value) || 1)}
                      className="w-16 px-2 py-1 bg-[#29282B] border border-white/12 rounded-lg text-[#F7F2EA]"
                    />
                  </label>
                  <label className="inline-flex items-center gap-2 text-[#D9C9CF]">
                    <input
                      type="checkbox"
                      checked={setupNeeded}
                      onChange={(e) => setSetupNeeded(e.target.checked)}
                      className="accent-[#C6A36A]"
                    />
                    Include Delivery, Installation & Pickup
                  </label>
                </div>
              </div>
            )}

            {/* H. OTHER SPECIALIZED CATEGORIES */}
            {!isVenue && cat !== 'catering' && !isPhoto && cat !== 'decorations' && !isMakeup && !isEntertainment && !isEquipment && (
              <div className="space-y-2">
                <label className="block text-xs text-[#D9C9CF]">
                  Category-Specific Requirements (sizes, miniature diorama scene, pre-wedding sets, cake tiers, or coordination scope)
                </label>
                <textarea
                  rows={3}
                  value={specializedDetails}
                  onChange={(e) => setSpecializedDetails(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#29282B] border border-white/12 rounded-xl text-[#F7F2EA]"
                />
              </div>
            )}
          </div>

          {/* Step 3: Summary & Multi-Vendor Send */}
          <div className="p-4 rounded-2xl bg-[#713447]/45 border border-[#D48789]/45 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-bold uppercase tracking-wider text-[#D48789] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#D48789]" />
                Requirement Summary
              </p>
              <span className="text-xs text-[#D9C9CF]">
                Target Budget: <strong className="text-[#D48789]">{formatINR(targetBudget)}</strong>
              </span>
            </div>
            <ul className="space-y-1 text-xs text-[#F7F2EA]">
              {payload.summaryLines.map((line) => (
                <li key={line} className="flex items-start gap-2">
                  <Check className="w-3.5 h-3.5 text-[#D48789] shrink-0 mt-0.5" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <input
                type="text"
                value={specialInstructions}
                onChange={(e) => setSpecialInstructions(e.target.value)}
                placeholder="Additional instructions for vendor(s)..."
                className="px-3 py-2 text-xs bg-[#351321] border border-white/12 rounded-xl text-[#F7F2EA]"
              />
              <input
                type="number"
                step={5000}
                value={targetBudget}
                onChange={(e) => setTargetBudget(Number(e.target.value) || 0)}
                className="px-3 py-2 text-xs bg-[#351321] border border-white/12 rounded-xl text-[#F7F2EA]"
              />
            </div>

            {sameCategoryPeers.length > 0 && (
              <div className="pt-2 border-t border-white/12">
                <p className="text-[11px] text-[#D9C9CF] mb-1.5">
                  Also send this exact customized requirement to other {catObj?.shortName} providers to compare quotes:
                </p>
                <div className="flex flex-wrap gap-2">
                  {sameCategoryPeers.map((peer) => {
                    const checked = extraVendorIds.includes(peer.id);
  return (
                      <button
                        key={peer.id}
                        type="button"
                        onClick={() => toggleArr(extraVendorIds, setExtraVendorIds, peer.id)}
                        className={`px-3 py-1 rounded-full text-[11px] border ${
                          checked
                            ? 'bg-[#713447] border-[#D48789]/45 text-white font-semibold'
                            : 'bg-[#351321] border-white/12 text-[#F7F2EA]'
                        }`}
                      >
                        {checked ? '✓ ' : '+ '}
                        {peer.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  downloadQuotationPdf({
                    title: `${vendor.name} — Custom Requirement Brief`,
                    eventType: activeParent?.type || searchQuery.eventType || 'Celebration',
                    eventDate: eventDate || activeSub?.date || searchQuery.date || '2027-02-07',
                    location: location || activeParent?.location || searchQuery.location || 'Hyderabad',
                    guestCount: guestCount,
                    targetBudget: targetBudget,
                    vendorNames: [
                      vendor.name,
                      ...extraVendorIds
                        .map((id) => vendors.find((v) => v.id === id)?.name)
                        .filter((n): n is string => Boolean(n)),
                    ],
                    lineItems: payload.summaryLines.map((line) => ({
                      label: line,
                      quantity: `${guestCount} guests`,
                    })),
                    specialInstructions: specialInstructions,
                  })
                }
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#29282B] border border-[#C6A36A]/45 text-[#C6A36A] hover:bg-[#351321] text-xs font-semibold cursor-pointer"
              >
                Download PDF
              </button>

              <button
                type="button"
                onClick={handlePdfAndOpenComparison}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#713447]/65 border border-[#C6A36A]/45 text-[#F7F2EA] hover:bg-[#713447] text-xs font-semibold cursor-pointer"
              >
                <GitCompareArrows className="w-3.5 h-3.5 text-[#C6A36A]" />
                PDF + Send to Compare
              </button>
            </div>

            <div className="flex items-center gap-2.5 ml-auto">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl text-xs font-semibold text-[#D9C9CF] hover:bg-[#713447]/45 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl luxury-gradient-btn text-white text-xs font-semibold cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                Send Customized Request ({1 + extraVendorIds.length} Vendor
                {extraVendorIds.length > 0 ? 's' : ''})
              </button>
            </div>
          </div>
        </form>
      )}
    </Modal>
  );
};
