import { Vendor } from "../types";

export interface AIBudgetSlice {
  id: string;
  label: string;
  categorySlug: string;
  amount: number;
  percent: number;
  note: string;
}

export interface AIStructuredResponse {
  summary: {
    eventType: string;
    location: string;
    guests: number;
    totalBudget: number;
    note: string;
  };
  budgetDistribution: AIBudgetSlice[];
  recommendedServices: string[];
  recommendedVendorIds: string[];
  optionalVendorIds: string[];
  checklist: string[];
  nextActions: string[];
  headlineText: string;
}

export const AI_SUGGESTED_PROMPTS = [
  "Plan a wedding within ₹5 lakh.",
  "Find function halls near Uppal.",
  "Suggest catering for 300 guests.",
  "Help divide my event budget.",
  "Organize a birthday celebration.",
  "What services are required for a housewarming?",
] as const;

function parseBudgetFromText(text: string, fallback: number): number {
  const lakhMatch = text.match(/(\d+(?:\.\d+)?)\s*(?:lakh|lac|l\b)/i);
  if (lakhMatch) {
    return Math.round(parseFloat(lakhMatch[1]) * 100000);
  }
  const numMatch = text.match(/₹?\s*([\d,]{5,})/);
  if (numMatch) {
    const parsed = parseInt(numMatch[1].replace(/,/g, ""), 10);
    if (parsed >= 20000) return parsed;
  }
  return fallback;
}

function parseGuestsFromText(text: string, fallback: number): number {
  const match = text.match(
    /(\d{2,4})\s*(?:guests|people|pax|members|attendees)/i,
  );
  if (match) return parseInt(match[1], 10);
  return fallback;
}

export function generateAIPlanResponse(
  prompt: string,
  vendors: Vendor[],
  defaults: { location: string; guests: number; budget: number },
): AIStructuredResponse {
  const lower = prompt.toLowerCase();
  const approved = vendors.filter((v) => v.verificationStatus === "approved");
  const budget = parseBudgetFromText(prompt, defaults.budget || 500000);
  const guests = parseGuestsFromText(prompt, defaults.guests || 300);

  const pickById = (ids: string[]) =>
    ids.filter((id) => approved.some((v) => v.id === id));

  // Case 1: Uppal function halls query
  if (
    lower.includes("uppal") &&
    (lower.includes("hall") || lower.includes("venue"))
  ) {
    const uppalHalls = approved
      .filter(
        (v) =>
          v.locality.toLowerCase().includes("uppal") &&
          v.category === "function-halls",
      )
      .map((v) => v.id);

    return {
      headlineText:
        "Here are verified function halls near Uppal, Hyderabad from the UTSAVLY catalog. Each listing includes capacity, amenities, and indicative package pricing (live date confirmation happens on enquiry).",
      summary: {
        eventType: "Venue Discovery",
        location: "Uppal, Hyderabad",
        guests,
        totalBudget: budget,
        note: "Sorted for Uppal Metro connectivity, AC comfort, and 300+ guest seating.",
      },
      budgetDistribution: [
        {
          id: "bd-hall",
          label: "Function Hall Rental",
          categorySlug: "function-halls",
          amount: 85000,
          percent: 65,
          note: "AC hall + dining + suites",
        },
        {
          id: "bd-decor",
          label: "Stage & Entrance Decor",
          categorySlug: "decorations",
          amount: 45000,
          percent: 35,
          note: "Mandap & floral backdrop",
        },
      ],
      recommendedServices: ["Function Halls", "Banquet Halls", "Decorations"],
      recommendedVendorIds: uppalHalls.length
        ? uppalHalls
        : pickById([
            "v-uppal-srisai",
            "v-uppal-royal-lawns",
            "v-deccan-heritage-banquet",
          ]),
      optionalVendorIds: pickById(["v-raga-symphony-orchestra"]),
      checklist: [
        "Shortlist 2–3 Uppal venues and compare AC hours & parking capacity",
        "Verify outside catering policy before booking",
        "Schedule an evening walkthrough to check lighting",
      ],
      nextActions: [
        "Compare all 3 Uppal function halls side by side",
        "Request itemized venue quotations for your preferred date",
      ],
    };
  }

  // Case 2: Catering for 300 guests
  if (
    lower.includes("cater") ||
    lower.includes("food") ||
    lower.includes("plate")
  ) {
    const vegEstimate = guests * 550;
    return {
      headlineText: `For ${guests} guests in Hyderabad, per-plate packages range from ₹550 (Pure Veg Heritage) to ₹940 (Multi-Cuisine Gala). Below are curated UTSAVLY caterers with estimated totals based on ${guests} plates.`,
      summary: {
        eventType: "Catering Plan",
        location: defaults.location || "Hyderabad",
        guests,
        totalBudget: Math.max(budget, vegEstimate),
        note: `Calculated for ${guests} plates at ₹550–₹750 per plate.`,
      },
      budgetDistribution: [
        {
          id: "bd-cat",
          label: `Main Banquet (${guests} plates)`,
          categorySlug: "catering",
          amount: vegEstimate,
          percent: 82,
          note: "Starters, mains, live counter & desserts",
        },
        {
          id: "bd-srv",
          label: "Welcome Drinks & Mineral Water",
          categorySlug: "catering",
          amount: Math.round(guests * 60),
          percent: 9,
          note: "Pre-ceremony refreshment station",
        },
        {
          id: "bd-buf",
          label: "Extra Tasting & Buffer (5%)",
          categorySlug: "catering",
          amount: Math.round(vegEstimate * 0.09),
          percent: 9,
          note: "Safety margin for additional guests",
        },
      ],
      recommendedServices: ["Catering", "Tent Houses (Dining Setup)"],
      recommendedVendorIds: pickById([
        "v-telangana-spice-catering",
        "v-banyan-leaf-catering",
      ]),
      optionalVendorIds: pickById(["v-framestory-content-creator"]),
      checklist: [
        "Book a 4-person menu tasting 3 weeks before the event",
        "Confirm vegetarian vs. mixed counter segregation at the venue",
        "Finalize server-to-guest ratio (1 steward per 20–25 guests)",
      ],
      nextActions: [
        "Compare Dakshin Spice & Banyan Leaf menus",
        "Add preferred caterer to your Wedding Workspace",
      ],
    };
  }

  // Case 3: Birthday celebration
  if (lower.includes("birthday")) {
    const bdayBudget = parseBudgetFromText(prompt, 120000);
    return {
      headlineText: `Here is a balanced celebration blueprint for a memorable Hyderabad birthday within ${bdayBudget >= 100000 ? `₹${(bdayBudget / 100000).toFixed(1)} Lakh` : `₹${bdayBudget.toLocaleString("en-IN")}`}, blending a boutique banquet or farmhouse with thoughtful entertainment.`,
      summary: {
        eventType: "Birthday Celebration",
        location: defaults.location || "Hyderabad",
        guests: parseGuestsFromText(prompt, 80),
        totalBudget: bdayBudget,
        note: "Covers venue, themed decor, catering, photography, and an optional guest experience.",
      },
      budgetDistribution: [
        {
          id: "bd-v",
          label: "Banquet / Farmhouse",
          categorySlug: "farmhouses",
          amount: Math.round(bdayBudget * 0.3),
          percent: 30,
          note: "Private lawn or AC lounge",
        },
        {
          id: "bd-c",
          label: "Dinner & Live Counters",
          categorySlug: "catering",
          amount: Math.round(bdayBudget * 0.35),
          percent: 35,
          note: "Appetizers, dinner & dessert bar",
        },
        {
          id: "bd-d",
          label: "Themed Decor & Photo Backdrop",
          categorySlug: "decorations",
          amount: Math.round(bdayBudget * 0.18),
          percent: 18,
          note: "Floral arch & warm lighting",
        },
        {
          id: "bd-p",
          label: "Photography & Reels",
          categorySlug: "photography",
          amount: Math.round(bdayBudget * 0.17),
          percent: 17,
          note: "Candid shots + same-day highlight reel",
        },
      ],
      recommendedServices: [
        "Farmhouses",
        "Banquet Halls",
        "Decorations",
        "Catering",
        "Photography",
      ],
      recommendedVendorIds: pickById([
        "v-deccan-heritage-banquet",
        "v-marigold-story-decor",
        "v-charminar-lens-photo",
        "v-banyan-leaf-catering",
      ]),
      optionalVendorIds: pickById([
        "v-framestory-content-creator",
        "v-sonic-pulse-dj",
      ]),
      checklist: [
        "Choose indoor AC banquet vs. daytime garden lawn",
        "Lock custom cake & dessert table theme",
        "Add a DJ or content creator for candid family memories",
      ],
      nextActions: [
        "Add this Birthday Plan to your Event Workspace",
        "Explore Magic Shows, Anchors, or Photo Booths in Optional Experiences",
      ],
    };
  }

  // Case 4: Housewarming
  if (lower.includes("housewarming") || lower.includes("griha")) {
    const hwBudget = parseBudgetFromText(prompt, 95000);
    return {
      headlineText:
        "A traditional Hyderabad Housewarming (Griha Pravesham) revolves around morning puja readiness, fresh mango-leaf & marigold styling, a seated South Indian lunch, and candid family portraits.",
      summary: {
        eventType: "Housewarming Ceremony",
        location: defaults.location || "Hyderabad",
        guests: parseGuestsFromText(prompt, 100),
        totalBudget: hwBudget,
        note: "Focused on morning rituals, entrance & puja florals, and pure-veg traditional lunch.",
      },
      budgetDistribution: [
        {
          id: "bd-hw1",
          label: "Traditional Pure-Veg Catering",
          categorySlug: "catering",
          amount: Math.round(hwBudget * 0.52),
          percent: 52,
          note: "Banana-leaf lunch & sweets",
        },
        {
          id: "bd-hw2",
          label: "Marigold & Mango Leaf Decor",
          categorySlug: "decorations",
          amount: Math.round(hwBudget * 0.24),
          percent: 24,
          note: "Main door torans, puja backdrop & shamiana",
        },
        {
          id: "bd-hw3",
          label: "Candid & Family Photography",
          categorySlug: "photography",
          amount: Math.round(hwBudget * 0.24),
          percent: 24,
          note: "Morning ritual & family portrait session",
        },
      ],
      recommendedServices: [
        "Decorations",
        "Catering",
        "Tent Houses",
        "Photography",
      ],
      recommendedVendorIds: pickById([
        "v-marigold-story-decor",
        "v-telangana-spice-catering",
        "v-charminar-lens-photo",
      ]),
      optionalVendorIds: pickById(["v-royal-dhol-baraat"]),
      checklist: [
        "Arrange morning Nadaswaram welcome music (6:00 AM slot)",
        "Set up outdoor shade tent & cooling fans for dining area",
        "Prepare return gift tambulam bags a day prior",
      ],
      nextActions: [
        "Create a Housewarming workspace to track vendors & puja items",
        "Request a custom banana-leaf menu quote",
      ],
    };
  }

  // Default / Case 5: ₹5 Lakh Hyderabad Wedding for 300 guests (Primary Demo Flow!)
  const venueAlloc = Math.round(budget * 0.17); // 85,000 for 5L
  const cateringAlloc = Math.round(budget * 0.36); // 1,80,000 for 5L
  const decorAlloc = Math.round(budget * 0.12); // 60,000 for 5L
  const photoAlloc = Math.round(budget * 0.11); // 55,000 for 5L
  const makeupAlloc = Math.round(budget * 0.06); // 30,000 for 5L
  const bufferAlloc =
    budget -
    (venueAlloc + cateringAlloc + decorAlloc + photoAlloc + makeupAlloc); // 90,000

  return {
    headlineText: `I've structured a complete celebration plan for your ${guests}-guest Hyderabad wedding within ₹${(budget / 100000).toFixed(2).replace(/\.00$/, "")} Lakh. Every vendor recommendation below is pulled directly from our verified marketplace dataset so you can compare quotes and add them straight to your Event Workspace.`,
    summary: {
      eventType: "Wedding",
      location: defaults.location || "Hyderabad (Uppal & Citywide)",
      guests,
      totalBudget: budget,
      note: "Optimized for Venue, Catering, Decoration, Photography & Makeup while preserving a smart contingency buffer.",
    },
    budgetDistribution: [
      {
        id: "bd-venue",
        label: "Function Hall / Venue",
        categorySlug: "function-halls",
        amount: venueAlloc,
        percent: 17,
        note: "AC hall + dining space near Uppal / city hub",
      },
      {
        id: "bd-catering",
        label: `Catering (${guests} Guests)`,
        categorySlug: "catering",
        amount: cateringAlloc,
        percent: 36,
        note: "Pure Veg / Mixed Hyderabadi feast (~₹550–600/plate)",
      },
      {
        id: "bd-decor",
        label: "Mandap & Stage Decoration",
        categorySlug: "decorations",
        amount: decorAlloc,
        percent: 12,
        note: "Fresh jasmine & marigold mandap + entrance arch",
      },
      {
        id: "bd-photo",
        label: "Photography & Film",
        categorySlug: "photography",
        amount: photoAlloc,
        percent: 11,
        note: "Candid + Traditional photo & ceremony video",
      },
      {
        id: "bd-makeup",
        label: "Bridal Makeup & Draping",
        categorySlug: "makeup-artists",
        amount: makeupAlloc,
        percent: 6,
        note: "HD bridal look + hair floral styling",
      },
      {
        id: "bd-buffer",
        label: "Contingency & Optional Add-Ons",
        categorySlug: "orchestra",
        amount: bufferAlloc,
        percent: 18,
        note: "Mehndi, Nadaswaram, or Event Content Creator",
      },
    ],
    recommendedServices: [
      "Function Halls",
      "Catering",
      "Decorations",
      "Photography",
      "Makeup Artists",
    ],
    recommendedVendorIds: pickById([
      "v-uppal-srisai",
      "v-telangana-spice-catering",
      "v-mogra-atelier-decor",
      "v-katha-frames-photo",
      "v-aanya-bridal-studio",
    ]),
    optionalVendorIds: pickById([
      "v-framestory-content-creator",
      "v-raga-symphony-orchestra",
      "v-royal-dhol-baraat",
    ]),
    checklist: [
      "Lock venue slot first (Sri Sai Grand Function Hall or Uppal Royal Gardens)",
      "Book catering tasting with Dakshin Spice for 300-guest plate pricing",
      "Compare Mogra & Brass Atelier vs. Marigold Story for mandap style",
      "Reserve Katha Frames Studio & Aanya Rao Bridal Artistry early for Muhurtham slots",
    ],
    nextActions: [
      "Adjust category sliders below if you want more budget in Catering or Decor",
      'Click "Add Plan to Event Workspace" to populate your live wedding tracker',
      "Request itemized quotes from shortlisted vendors",
    ],
  };
}
