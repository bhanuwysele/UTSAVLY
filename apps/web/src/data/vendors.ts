import type { Vendor } from "../types";

export const INITIAL_VENDORS: Vendor[] = [
  // FUNCTION HALLS (including Uppal, Hyderabad focus)
  {
    id: "v-uppal-srisai",
    name: "Sri Sai Grand Function Hall",
    tagline: "Pillarless AC convention & function hall in the heart of Uppal",
    category: "function-halls",
    secondaryCategories: ["banquet-halls"],
    locality: "Uppal, Hyderabad",
    city: "Hyderabad",
    address:
      "Plot 14, Inner Ring Road, Near Uppal Metro Station, Hyderabad 500039",
    distanceKm: 1.2,
    startingPrice: 78000,
    priceUnit: "per event",
    rating: 4.8,
    reviewCount: 146,
    verified: true,
    featured: true,
    verificationStatus: "approved",
    verificationBadges: [
      "Contact Verified",
      "Identity Verified",
      "Business Verified",
      "Service Verified",
      "Premium Trust",
    ],
    kycDetails: {
      businessType: "Private Limited",
      panMasked: "AABCS****9K",
      gstin: "36AABCS4821M1Z5",
      bankVerified: true,
      selfieLiveness: true,
      liveVideoStatus: "Completed",
      documentTypes: [
        "GST Certificate",
        "GHMC Trade License",
        "Cancelled Cheque",
      ],
    },
    urgentAvailable: true,
    urgentRateNote:
      "24–48 hr last-minute weekday & cancelled weekend holds available.",
    subscriptionTier: "Premium Partner",
    isDemoSample: true,
    coverImage: "/images/venue-banquet.jpg",
    gallery: [
      "/images/venue-banquet.jpg",
      "/images/convention-hall.jpg",
      "/images/decor-mandap.jpg",
      "/images/catering-feast.jpg",
    ],
    description:
      "Located 400 metres from Uppal Metro, Sri Sai Grand Function Hall offers a refined pillarless main hall with central air-conditioning, separate 450-seat dining hall, two bridal suites, and dedicated valet parking for 180 vehicles.",
    capacity: { min: 200, max: 850 },
    facilities: [
      "Central AC",
      "Valet Parking",
      "Bridal Suites (2)",
      "Separate Dining Hall",
      "Power Backup",
      "Outside Catering Allowed",
    ],
    packages: [
      {
        id: "pkg-srisai-1",
        name: "Intimate Celebration (Up to 350 Guests)",
        price: 78000,
        unit: "per event (12 hrs)",
        summary:
          "Main AC hall + dining floor + 2 green rooms + standard lighting.",
        deliverables: [
          "12-hour hall access",
          "350 Banquet chairs & round tables",
          "2 AC bridal suites",
          "DG backup included",
        ],
        popular: true,
      },
      {
        id: "pkg-srisai-2",
        name: "Grand Wedding Full Day (Up to 850 Guests)",
        price: 135000,
        unit: "per event (24 hrs)",
        summary:
          "Full 24-hour exclusive access for wedding rituals & reception.",
        deliverables: [
          "24-hour hall & dining access",
          "Valet team of 6",
          "Basic floral welcome arch",
          "Generator fuel up to 8 hrs",
        ],
      },
    ],
    additionalCharges: [
      "Electricity on actual meter beyond 8 hrs",
      "Stage customisation billed via decorator",
    ],
    availability: {
      status: "Available",
      blockedDates: ["2027-01-18", "2027-02-14"],
      availableDates: ["2027-01-24", "2027-02-07", "2027-02-21", "2027-03-06"],
    },
    reviews: [
      {
        id: "r-1",
        author: "Karthik & Meghana Reddy",
        eventType: "Wedding",
        rating: 5,
        date: "Nov 2026",
        comment:
          "Booked for 350 guests in Uppal. Clean washrooms, generous parking, and zero hidden charges.",
      },
      {
        id: "r-2",
        author: "Srinivas Rao",
        eventType: "Reception",
        rating: 4.7,
        date: "Oct 2026",
        comment:
          "Metro connectivity made it effortless for elderly relatives traveling from Miyapur.",
      },
    ],
    faqs: [
      {
        question: "Do you allow outside caterers and decorators?",
        answer:
          "Yes, you can bring any UTSAVLY-verified caterer or decorator with a nominal kitchen utility fee of ₹5,000.",
      },
      {
        question: "What is the booking advance?",
        answer:
          "25% advance secures your date, with the balance due 7 days prior to the celebration.",
      },
    ],
    phone: "+91 40 2720 4411",
    email: "bookings@srisaigranduppal.demo",
    responseTime: "Replies within 20 mins",
  },
  {
    id: "v-uppal-royal-lawns",
    name: "Uppal Royal Gardens & Function Plaza",
    tagline: "Dual indoor AC hall and starlit lawn venue near Nagole–Uppal",
    category: "function-halls",
    secondaryCategories: ["event-gardens", "convention-halls"],
    locality: "Uppal, Hyderabad",
    city: "Hyderabad",
    address: "Survey 88, Uppal–Nagole Link Road, Uppal, Hyderabad 500039",
    distanceKm: 2.4,
    startingPrice: 95000,
    priceUnit: "per event",
    rating: 4.9,
    reviewCount: 112,
    verified: true,
    featured: true,
    verificationStatus: "approved",
    isDemoSample: true,
    coverImage: "/images/hero-celebration.jpg",
    gallery: [
      "/images/hero-celebration.jpg",
      "/images/venue-farmhouse.jpg",
      "/images/venue-banquet.jpg",
      "/images/decor-mandap.jpg",
    ],
    description:
      "Designed for couples who want both an air-conditioned function hall for daytime muhurtham and a manicured courtyard lawn for evening receptions. Hosts up to 1,100 guests seamlessly.",
    capacity: { min: 250, max: 1100 },
    facilities: [
      "AC Hall + Open Lawn",
      "Parking for 250 Cars",
      "VIP Lounge",
      "Live Kitchen Zone",
      "Wheelchair Access",
      "In-house Sound",
    ],
    packages: [
      {
        id: "pkg-royal-1",
        name: "Signature AC Hall Package",
        price: 95000,
        unit: "per event",
        summary: "AC hall for up to 500 guests with dining lounge & 3 suites.",
        deliverables: [
          "14-hour hall access",
          "Ambient chandelier lighting",
          "3 AC suites",
          "Security & parking attendants",
        ],
        popular: true,
      },
      {
        id: "pkg-royal-2",
        name: "Hall + Courtyard Combo",
        price: 165000,
        unit: "per event",
        summary:
          "Both indoor hall and evening lawn for Haldi, Wedding & Reception.",
        deliverables: [
          "Full property access",
          "Lawn fairy light canopy",
          "Separate buffet pavilion",
          "Valet team of 8",
        ],
      },
    ],
    additionalCharges: ["Late night extension after 11:30 PM at ₹6,000/hr"],
    availability: {
      status: "Limited Dates",
      blockedDates: ["2027-01-25"],
      availableDates: ["2027-01-31", "2027-02-08", "2027-02-19"],
    },
    reviews: [
      {
        id: "r-3",
        author: "Ananya Deshmukh",
        eventType: "Wedding & Sangeet",
        rating: 5,
        date: "Nov 2026",
        comment:
          "The courtyard looked magical at dusk and having the AC hall right next to it saved our afternoon ceremony.",
      },
    ],
    faqs: [
      {
        question: "Is rain backup available for lawn events?",
        answer:
          "Yes, guests can seamlessly transition inside our 600-capacity AC hall at no extra hall rental.",
      },
    ],
    phone: "+91 40 2720 8899",
    email: "events@uppalroyalgardens.demo",
    responseTime: "Replies within 30 mins",
  },
  {
    id: "v-deccan-heritage-banquet",
    name: "Deccan Heritage Banquet & Hall",
    tagline:
      "Warm contemporary timber-ceiling function hall near Habsiguda–Uppal",
    category: "function-halls",
    secondaryCategories: ["banquet-halls"],
    locality: "Uppal, Hyderabad",
    city: "Hyderabad",
    address: "3-4-112, Habsiguda–Uppal Main Road, Hyderabad 500007",
    distanceKm: 3.1,
    startingPrice: 65000,
    priceUnit: "per event",
    rating: 4.6,
    reviewCount: 89,
    verified: true,
    verificationStatus: "approved",
    isDemoSample: true,
    coverImage: "/images/convention-hall.jpg",
    gallery: [
      "/images/convention-hall.jpg",
      "/images/venue-banquet.jpg",
      "/images/catering-feast.jpg",
    ],
    description:
      "An understated, budget-friendly boutique function hall ideal for 200–450 guest weddings, engagements, naming ceremonies, and 60th birthday celebrations.",
    capacity: { min: 120, max: 450 },
    facilities: [
      "Central AC",
      "Lift Access",
      "In-house Kitchen",
      "100-Car Parking",
      "Outside Catering Allowed",
    ],
    packages: [
      {
        id: "pkg-dec-1",
        name: "Half-Day Muhurtham / Engagement",
        price: 65000,
        unit: "per event (8 hrs)",
        summary:
          "Ideal for morning rituals, engagements, and 300-guest lunches.",
        deliverables: [
          "8-hour AC hall",
          "Dining tables & linens",
          "2 changing rooms",
        ],
        popular: true,
      },
    ],
    additionalCharges: ["Kitchen cleaning fee ₹3,500"],
    availability: {
      status: "Available",
      blockedDates: [],
      availableDates: ["2027-01-20", "2027-02-05", "2027-02-15"],
    },
    reviews: [
      {
        id: "r-4",
        author: "Prashanth Varma",
        eventType: "Engagement",
        rating: 4.6,
        date: "Oct 2026",
        comment: "Great value near Uppal for a 300-person ceremony.",
      },
    ],
    faqs: [
      {
        question: "Can we host a 300-guest wedding within ₹1L for venue?",
        answer:
          "Yes! Our full-day wedding slot starts at ₹78,000 including dining hall.",
      },
    ],
    phone: "+91 40 2715 9922",
    email: "desk@deccanheritage.demo",
    responseTime: "Replies within 45 mins",
  },

  // BANQUET & CONVENTION HALLS & FARMHOUSES & RESORTS
  {
    id: "v-nizam-pavilion-banquets",
    name: "The Nizam Pavilion Banquets",
    tagline: "Architectural luxury banquet hall in Banjara Hills",
    category: "banquet-halls",
    secondaryCategories: ["convention-halls"],
    locality: "Banjara Hills, Hyderabad",
    city: "Hyderabad",
    address: "Road No. 12, Banjara Hills, Hyderabad 500034",
    distanceKm: 14.5,
    startingPrice: 145000,
    priceUnit: "per event",
    rating: 4.9,
    reviewCount: 204,
    verified: true,
    featured: true,
    verificationStatus: "approved",
    isDemoSample: true,
    coverImage: "/images/venue-banquet.jpg",
    gallery: [
      "/images/venue-banquet.jpg",
      "/images/hero-celebration.jpg",
      "/images/decor-mandap.jpg",
    ],
    description:
      "Featuring arched stone colonnades, tiered crystal chandeliers, and acoustic-treated ceilings, The Nizam Pavilion hosts intimate luxury receptions and corporate galas.",
    capacity: { min: 150, max: 600 },
    facilities: [
      "Valet Parking",
      "In-house Culinary Team",
      "Bridal Lounge",
      "Acoustic Soundproofing",
      "VIP Lift",
    ],
    packages: [
      {
        id: "pkg-nizam-1",
        name: "Evening Reception Hall",
        price: 145000,
        unit: "per event",
        summary:
          "Hall rental with architectural lighting & brass table accents.",
        deliverables: [
          "8-hour luxury hall",
          "Valet & concierge",
          "Bridal dressing suite",
        ],
        popular: true,
      },
    ],
    additionalCharges: ["Corkage & DJ sound licensing if applicable"],
    availability: {
      status: "Limited Dates",
      blockedDates: ["2027-02-14"],
      availableDates: ["2027-01-28", "2027-02-11", "2027-02-27"],
    },
    reviews: [
      {
        id: "r-5",
        author: "Zoya & Farhan",
        eventType: "Reception",
        rating: 5,
        date: "Dec 2026",
        comment:
          "Stunning warm architectural lighting — barely needed extra stage props.",
      },
    ],
    faqs: [
      {
        question: "Is in-house catering mandatory?",
        answer:
          "We offer curated Hyderabadi packages or allow approved luxury caterers.",
      },
    ],
    phone: "+91 40 2335 7711",
    email: "concierge@nizampavilion.demo",
    responseTime: "Replies within 15 mins",
  },
  {
    id: "v-amara-farmhouse-shamshabad",
    name: "Amara Courtyard & Farmhouse",
    tagline: "Lush mango-grove estate for sunlit Haldi & Mehndi afternoons",
    category: "farmhouses",
    secondaryCategories: ["event-gardens", "resorts"],
    locality: "Shamshabad, Hyderabad",
    city: "Hyderabad",
    address: "ORR Exit 14, Shamshabad Estate Road, Hyderabad 501218",
    distanceKm: 24.0,
    startingPrice: 68000,
    priceUnit: "per day",
    rating: 4.8,
    reviewCount: 94,
    verified: true,
    featured: true,
    verificationStatus: "approved",
    isDemoSample: true,
    coverImage: "/images/venue-farmhouse.jpg",
    gallery: [
      "/images/venue-farmhouse.jpg",
      "/images/hero-celebration.jpg",
      "/images/decor-mandap.jpg",
    ],
    description:
      "Set across 3.5 acres of organic gardens with a pool deck, 6 luxury villa bedrooms, and a dedicated outdoor dining pergola for intimate celebrations.",
    capacity: { min: 60, max: 350 },
    facilities: [
      "6 Luxury Rooms",
      "Poolside Deck",
      "Outdoor Pergola",
      "Generator Backup",
      "Private Parking",
    ],
    packages: [
      {
        id: "pkg-amara-1",
        name: "Daytime Haldi & Mehndi Lawn",
        price: 68000,
        unit: "per day (10 hrs)",
        summary: "Garden lawn + pool deck + 3 day-use villa rooms.",
        deliverables: [
          "10-hour lawn access",
          "3 villa rooms",
          "Cane lounge furniture",
        ],
        popular: true,
      },
      {
        id: "pkg-amara-2",
        name: "24-Hour Residential Estate",
        price: 125000,
        unit: "per 24 hrs",
        summary:
          "Overnight stay for 25 family members + two celebration sessions.",
        deliverables: [
          "All 6 bedrooms",
          "Evening bonfire & lawn lighting",
          "Morning breakfast setup",
        ],
      },
    ],
    additionalCharges: [
      "Pool lifeguard mandatory for late-night pool parties (₹2,500)",
    ],
    availability: {
      status: "Available",
      blockedDates: [],
      availableDates: ["2027-01-22", "2027-02-06", "2027-02-20"],
    },
    reviews: [
      {
        id: "r-6",
        author: "Divya Nair",
        eventType: "Haldi & Mehndi",
        rating: 4.9,
        date: "Nov 2026",
        comment:
          "The morning sunlight through the mango trees made our Haldi photos extraordinary.",
      },
    ],
    faqs: [
      {
        question: "How far is it from Hyderabad city?",
        answer:
          "Just 25 minutes via the Outer Ring Road from Gachibowli or LB Nagar.",
      },
    ],
    phone: "+91 40 2400 3110",
    email: "stay@amaracourtyard.demo",
    responseTime: "Replies within 30 mins",
  },
  {
    id: "v-kompally-emerald-convention",
    name: "Emerald Palms Convention & Resort",
    tagline: "Grand multi-lawn convention hub with 28 boutique guest rooms",
    category: "convention-halls",
    secondaryCategories: ["resorts", "event-gardens"],
    locality: "Kompally, Hyderabad",
    city: "Hyderabad",
    address: "NH-44, Near Cine Planet, Kompally, Hyderabad 500014",
    distanceKm: 18.0,
    startingPrice: 165000,
    priceUnit: "per event",
    rating: 4.8,
    reviewCount: 138,
    verified: true,
    verificationStatus: "approved",
    isDemoSample: true,
    coverImage: "/images/convention-hall.jpg",
    gallery: [
      "/images/convention-hall.jpg",
      "/images/hero-celebration.jpg",
      "/images/venue-banquet.jpg",
    ],
    description:
      "Built for seamless destination-style weddings inside Hyderabad, featuring a 1,500-guest pillarless convention hall, riverside lawn, and boutique resort rooms.",
    capacity: { min: 400, max: 1600 },
    facilities: [
      "28 Guest Rooms",
      "Central AC Convention",
      "500-Car Parking",
      "Open-Air Lawn",
      "Helipad Access",
    ],
    packages: [
      {
        id: "pkg-emp-1",
        name: "Grand Convention Slot",
        price: 165000,
        unit: "per event",
        summary: "Main AC convention hall + dining pavilion + 4 suites.",
        deliverables: [
          "16-hour hall access",
          "4 VIP suites",
          "Parking management team",
        ],
        popular: true,
      },
    ],
    additionalCharges: ["Additional guest rooms at ₹4,500/night"],
    availability: {
      status: "Available",
      blockedDates: [],
      availableDates: ["2027-01-29", "2027-02-12"],
    },
    reviews: [
      {
        id: "r-7",
        author: "Raghavendra Rao",
        eventType: "Wedding",
        rating: 4.8,
        date: "Oct 2026",
        comment: "Zero traffic bottlenecks and huge parking area.",
      },
    ],
    faqs: [
      {
        question: "Can we book only the resort rooms for family?",
        answer: "Room blocks are bundled with convention or lawn bookings.",
      },
    ],
    phone: "+91 40 2790 1188",
    email: "events@emeraldpalms.demo",
    responseTime: "Replies within 1 hr",
  },

  // DECORATIONS
  {
    id: "v-mogra-atelier-decor",
    name: "Mogra & Brass Decor Atelier",
    tagline:
      "Contemporary South Indian mandaps, jasmine drapes & terracotta accents",
    category: "decorations",
    secondaryCategories: ["tent-houses"],
    locality: "Jubilee Hills, Hyderabad",
    city: "Hyderabad",
    address: "Road No. 36, Jubilee Hills, Hyderabad 500033",
    distanceKm: 13.0,
    startingPrice: 48000,
    priceUnit: "per event",
    rating: 4.9,
    reviewCount: 164,
    verified: true,
    featured: true,
    verificationStatus: "approved",
    verificationBadges: [
      "Contact Verified",
      "Identity Verified",
      "Business Verified",
      "Service Verified",
    ],
    kycDetails: {
      businessType: "Partnership",
      panMasked: "AAEFM****4D",
      gstin: "36AAEFM9102R1Z2",
      bankVerified: true,
      selfieLiveness: true,
      liveVideoStatus: "Completed",
      documentTypes: ["GST Certificate", "Studio Lease Proof", "PAN Card"],
    },
    urgentAvailable: true,
    urgentRateNote:
      "24–48 hr express marigold & jasmine mandap setup (+12% express logistics).",
    sustainable: true,
    sustainabilityTags: [
      "Plastic-Free Décor",
      "Biodegradable Florals",
      "Reusable Brass",
    ],
    subscriptionTier: "Featured",
    isDemoSample: true,
    coverImage: "/images/decor-mandap.jpg",
    gallery: [
      "/images/decor-mandap.jpg",
      "/images/hero-celebration.jpg",
      "/images/venue-farmhouse.jpg",
    ],
    description:
      "Known across Hyderabad for architectural floral mandaps blending fresh white mogra, antique temple brass, terracotta urlis, and warm candlelight without plastic clutter.",
    decorThemes: [
      "Minimalist Floral Mandap",
      "South Indian Heritage",
      "Boho Haldi Marigold",
      "Pastel Reception",
    ],
    facilities: [
      "3D Stage Mockups",
      "100% Fresh Flowers",
      "Custom Lighting Design",
      "Pan-Hyderabad Setup",
    ],
    packages: [
      {
        id: "pkg-mogra-1",
        name: "Essential Wedding Mandap & Entrance",
        price: 48000,
        unit: "per event",
        summary:
          "Fresh floral mandap, welcome arch, aisle brass urlis & stage seating.",
        deliverables: [
          "4-pillar fresh floral mandap",
          "Couple seating & backdrop",
          "10 brass urlis & candles",
          "Welcome board & photo corner",
        ],
        popular: true,
      },
      {
        id: "pkg-mogra-2",
        name: "Signature Heritage Multi-Function Decor",
        price: 115000,
        unit: "2 events combo",
        summary:
          "Tailored Haldi marigold courtyard + grand evening floral mandap.",
        deliverables: [
          "3D moodboard approval",
          "Haldi swing & floral backdrop",
          "Grand stage + dining centerpieces",
          "Ambient fairy lights",
        ],
      },
    ],
    additionalCharges: [
      "Exotic imported orchids billed at actuals if requested",
    ],
    availability: {
      status: "Available",
      blockedDates: ["2027-02-14"],
      availableDates: ["2027-01-24", "2027-02-07", "2027-02-21"],
    },
    reviews: [
      {
        id: "r-8",
        author: "Shruti & Vivek",
        eventType: "Wedding",
        rating: 5,
        date: "Dec 2026",
        comment:
          "Every detail matched the 3D render — the jasmine scent across the mandap was unforgettable.",
      },
    ],
    faqs: [
      {
        question: "Do you service function halls in Uppal and LB Nagar?",
        answer:
          "Yes, our logistics team covers all of Greater Hyderabad with no extra travel fee within 35 km.",
      },
    ],
    phone: "+91 98490 22311",
    email: "studio@mograatelier.demo",
    responseTime: "Replies within 25 mins",
  },
  {
    id: "v-marigold-story-decor",
    name: "Marigold Story Events & Tent House",
    tagline: "Value-driven floral stages, German hangars & Haldi setups",
    category: "decorations",
    secondaryCategories: ["tent-houses"],
    locality: "LB Nagar, Hyderabad",
    city: "Hyderabad",
    address: "Sagar Ring Road, LB Nagar, Hyderabad 500074",
    distanceKm: 6.2,
    startingPrice: 35000,
    priceUnit: "per event",
    rating: 4.7,
    reviewCount: 118,
    verified: true,
    verificationStatus: "approved",
    isDemoSample: true,
    coverImage: "/images/venue-farmhouse.jpg",
    gallery: [
      "/images/venue-farmhouse.jpg",
      "/images/decor-mandap.jpg",
      "/images/hero-celebration.jpg",
    ],
    description:
      "Serving East Hyderabad (Uppal, LB Nagar, Habsiguda, Vanasthalipuram) with reliable stage decoration, pastel draping, shamiana tents, and birthday theme installations.",
    decorThemes: [
      "Marigold & Mango Leaf",
      "Pastel Drape Stage",
      "Birthday Balloon & Floral",
      "Housewarming Traditional",
    ],
    facilities: [
      "Own Inventory Warehouse",
      "Fast 4-Hour Rigging",
      "Tent & Cooler Supply",
    ],
    packages: [
      {
        id: "pkg-mari-1",
        name: "Classic Wedding Stage & Mandap",
        price: 35000,
        unit: "per event",
        summary:
          "Clean marigold & rose stage backdrop with mandap pillars & seating.",
        deliverables: [
          "16x10 ft stage backdrop",
          "Traditional mandap",
          "200 chair covers & ribbons",
        ],
        popular: true,
      },
    ],
    additionalCharges: ["LED wall rental available separately at ₹14,000"],
    availability: {
      status: "Available",
      blockedDates: [],
      availableDates: ["2027-01-24", "2027-02-07", "2027-02-14"],
    },
    reviews: [
      {
        id: "r-9",
        author: "Maheshwari G",
        eventType: "Housewarming",
        rating: 4.8,
        date: "Nov 2026",
        comment:
          "Arrived at 5 AM sharp in Uppal and finished before guests arrived.",
      },
    ],
    faqs: [
      {
        question:
          "Can you handle both Haldi and main Wedding stage under ₹55,000?",
        answer: "Yes, our East Hyderabad combo package starts at ₹52,000.",
      },
    ],
    phone: "+91 98481 77420",
    email: "hello@marigoldstory.demo",
    responseTime: "Replies within 20 mins",
  },

  // PHOTOGRAPHY & VIDEOGRAPHY
  {
    id: "v-katha-frames-photo",
    name: "Katha Frames Studio",
    tagline:
      "Editorial candid wedding photography & timeless South Indian films",
    category: "photography",
    secondaryCategories: ["videography"],
    locality: "Madhapur, Hyderabad",
    city: "Hyderabad",
    address: "Ayyappa Society Main Road, Madhapur, Hyderabad 500081",
    distanceKm: 16.0,
    startingPrice: 55000,
    priceUnit: "per day",
    rating: 4.9,
    reviewCount: 187,
    verified: true,
    featured: true,
    verificationStatus: "approved",
    isDemoSample: true,
    coverImage: "/images/photography-couple.jpg",
    gallery: [
      "/images/photography-couple.jpg",
      "/images/hero-celebration.jpg",
      "/images/makeup-bridal.jpg",
      "/images/mehndi-hands.jpg",
    ],
    description:
      "A collective of documentary visual storytellers crafting warm, true-to-colour wedding photographs, fine-art albums, and 4K cinematic highlights without intrusive posing.",
    photographyStyle: [
      "Candid Editorial",
      "Traditional Storytelling",
      "Fine-Art Portraits",
      "4K Cinema",
    ],
    facilities: [
      "45-Day Delivery Guarantee",
      "Handcrafted Linen Album",
      "Drone Included",
      "Cloud Gallery",
    ],
    packages: [
      {
        id: "pkg-katha-1",
        name: "Essential Candid + Traditional Day",
        price: 55000,
        unit: "per day",
        summary:
          "1 Candid Photographer + 1 Traditional Photographer + 1 Videographer.",
        deliverables: [
          "450+ edited high-res photos",
          "Full-length ceremony video",
          "1 Canvera 40-sheet album",
          "Online shareable gallery in 7 days (sneak peek)",
        ],
        popular: true,
      },
      {
        id: "pkg-katha-2",
        name: "Signature Two-Day Wedding Film",
        price: 125000,
        unit: "2 days",
        summary:
          "4-member crew with 4K cinematic teaser, drone & heirloom album.",
        deliverables: [
          "900+ curated photos",
          "4-min cinematic highlight film",
          "Drone aerials",
          "2 Parent mini albums",
        ],
      },
    ],
    additionalCharges: [
      "Pre-wedding shoot at Ramoji or Gandipet available at ₹28,000",
    ],
    availability: {
      status: "Limited Dates",
      blockedDates: ["2027-02-14"],
      availableDates: ["2027-01-24", "2027-02-07", "2027-02-28"],
    },
    reviews: [
      {
        id: "r-10",
        author: "Niharika & Arjun",
        eventType: "Wedding",
        rating: 5,
        date: "Dec 2026",
        comment:
          "Delivered 40 sneak-peek edits the very next morning! Zero awkward posing.",
      },
    ],
    faqs: [
      {
        question: "Do you travel to Uppal or Secunderabad venues?",
        answer:
          "Yes, all Hyderabad and Telangana venues are covered in our base pricing.",
      },
    ],
    phone: "+91 90001 44556",
    email: "stories@kathaframes.demo",
    responseTime: "Replies within 30 mins",
  },
  {
    id: "v-charminar-lens-photo",
    name: "Deccan Lens Collective",
    tagline: "Crisp candid & traditional coverage tailored for family budgets",
    category: "photography",
    secondaryCategories: ["videography"],
    locality: "Secunderabad, Hyderabad",
    city: "Hyderabad",
    address: "SP Road, Marredpally, Secunderabad 500003",
    distanceKm: 8.5,
    startingPrice: 40000,
    priceUnit: "per day",
    rating: 4.7,
    reviewCount: 132,
    verified: true,
    verificationStatus: "approved",
    isDemoSample: true,
    coverImage: "/images/photography-couple.jpg",
    gallery: [
      "/images/photography-couple.jpg",
      "/images/makeup-bridal.jpg",
      "/images/venue-banquet.jpg",
    ],
    description:
      "Trusted Secunderabad studio with 12+ years covering Telugu, Marwari, and Hyderabadi weddings, birthdays, and housewarmings with transparent deliverables.",
    photographyStyle: [
      "Traditional & Candid",
      "Documentary",
      "Birthday & Milestones",
    ],
    packages: [
      {
        id: "pkg-dlc-1",
        name: "Smart Wedding Coverage",
        price: 40000,
        unit: "per event",
        summary:
          "1 Candid + 1 Traditional Photo + 1 HD Video with edited album.",
        deliverables: [
          "350+ edited photos",
          "Traditional HD video",
          "35-sheet photo book",
        ],
        popular: true,
      },
    ],
    additionalCharges: ["Extra shooting hour beyond 10 hrs at ₹3,000/hr"],
    availability: {
      status: "Available",
      blockedDates: [],
      availableDates: ["2027-01-24", "2027-02-07", "2027-02-21"],
    },
    reviews: [
      {
        id: "r-11",
        author: "Suresh Babu",
        eventType: "Wedding",
        rating: 4.7,
        date: "Nov 2026",
        comment: "Covered every elder blessing and ritual cleanly in Uppal.",
      },
    ],
    faqs: [
      {
        question: "Are raw photos shared?",
        answer:
          "Yes, all colour-corrected JPEGs are shared on a hard drive or cloud link.",
      },
    ],
    phone: "+91 98495 11200",
    email: "team@deccanlens.demo",
    responseTime: "Replies within 40 mins",
  },

  // CATERING
  {
    id: "v-telangana-spice-catering",
    name: "Dakshin Spice Royal Caterers",
    tagline: "Authentic Telangana, Andhra & Hyderabadi banquet feasts",
    category: "catering",
    locality: "Uppal, Hyderabad",
    city: "Hyderabad",
    address: "Street No. 4, Boduppal–Uppal Road, Hyderabad 500092",
    distanceKm: 2.0,
    startingPrice: 550,
    priceUnit: "per plate",
    rating: 4.9,
    reviewCount: 245,
    verified: true,
    featured: true,
    verificationStatus: "approved",
    verificationBadges: [
      "Contact Verified",
      "Identity Verified",
      "Business Verified",
      "Service Verified",
      "Premium Trust",
    ],
    kycDetails: {
      businessType: "Proprietorship",
      panMasked: "BDPPK****7L",
      gstin: "36BDPPK3319H1Z8",
      bankVerified: true,
      selfieLiveness: true,
      liveVideoStatus: "Completed",
      documentTypes: ["Udyam MSME", "FSSAI License", "Bank Penny-Drop"],
    },
    urgentAvailable: true,
    urgentRateNote:
      "24–48 hr emergency buffet capacity up to 350 guests (+15% short-notice prep).",
    sustainable: true,
    sustainabilityTags: [
      "Zero-Plastic Banana Leaf",
      "Locally Sourced Produce",
      "Food Surplus Compost",
    ],
    subscriptionTier: "Premium Partner",
    isDemoSample: true,
    coverImage: "/images/catering-feast.jpg",
    gallery: [
      "/images/catering-feast.jpg",
      "/images/venue-banquet.jpg",
      "/images/hero-celebration.jpg",
    ],
    description:
      "Renowned across Hyderabad for zero-compromise hygiene, brass buffet presentation, banana-leaf traditional pankti service, and live Hyderabadi dum & chat counters.",
    cuisineTypes: [
      "South Indian Traditional",
      "Hyderabadi Royal",
      "Telangana Feast",
      "North Indian",
    ],
    perPlateVeg: 550,
    perPlateNonVeg: 750,
    menuCatalog: [
      {
        sectionName: "Welcome Drinks",
        items: [
          {
            id: "ds-wd1",
            name: "Badam & Rose Milk",
            isVeg: true,
            isJainFriendly: true,
          },
          {
            id: "ds-wd2",
            name: "Fresh Mint & Ginger Kokum Cooler",
            isVeg: true,
            isJainFriendly: true,
          },
          {
            id: "ds-wd3",
            name: "Tender Coconut Elaneer Payasam Shot",
            isVeg: true,
            isJainFriendly: true,
          },
        ],
      },
      {
        sectionName: "Welcome Snacks & Starters",
        items: [
          { id: "ds-st1", name: "Mirapakaya Bajji & Punugulu", isVeg: true },
          {
            id: "ds-st2",
            name: "Crispy Baby Corn 65",
            isVeg: true,
            isJainFriendly: true,
          },
          { id: "ds-st3", name: "Paneer Tikka Hariyali", isVeg: true },
          { id: "ds-st4", name: "Hyderabadi Shikampuri Kebab", isVeg: false },
          { id: "ds-st5", name: "Apollo Fish Fry (Boneless)", isVeg: false },
        ],
      },
      {
        sectionName: "Soups & Salads",
        items: [
          {
            id: "ds-sp1",
            name: "Mulligatawny Coconut Broth",
            isVeg: true,
            isJainFriendly: true,
          },
          {
            id: "ds-sp2",
            name: "Kachumber & Kosambari Sprouts Salad",
            isVeg: true,
            isJainFriendly: true,
          },
        ],
      },
      {
        sectionName: "Main Course & Special Regional Dishes",
        items: [
          {
            id: "ds-mc1",
            name: "Gutti Vankaya Kura (Stuffed Brinjal)",
            isVeg: true,
          },
          {
            id: "ds-mc2",
            name: "Paneer Butter Masala",
            isVeg: true,
            isJainFriendly: true,
          },
          {
            id: "ds-mc3",
            name: "Pappu Avakaya & Gongura Pachadi",
            isVeg: true,
          },
          {
            id: "ds-mc4",
            name: "Telangana Kodi Kura (Country Chicken)",
            isVeg: false,
          },
          {
            id: "ds-mc5",
            name: "Mutton Rogan Josh / Haleem Style Curry",
            isVeg: false,
          },
        ],
      },
      {
        sectionName: "Rice, Biryani & Breads",
        items: [
          {
            id: "ds-rb1",
            name: "Subz Hyderabadi Zafrani Dum Biryani",
            isVeg: true,
          },
          {
            id: "ds-rb2",
            name: "Kaju & Jeera Ghee Pulao",
            isVeg: true,
            isJainFriendly: true,
          },
          {
            id: "ds-rb3",
            name: "Hyderabadi Kachche Gosht Ki Dum Biryani",
            isVeg: false,
          },
          {
            id: "ds-rb4",
            name: "Rumali Roti & Butter Naan",
            isVeg: true,
            isJainFriendly: true,
          },
        ],
      },
      {
        sectionName: "Live Food Counters",
        items: [
          {
            id: "ds-lc1",
            name: "Ghee Pesarattu & Karam Dosa Counter",
            isVeg: true,
            isJainFriendly: true,
          },
          {
            id: "ds-lc2",
            name: "Old City Chaat & Pani Puri Counter",
            isVeg: true,
            isJainFriendly: true,
          },
        ],
      },
      {
        sectionName: "Desserts, Sweets & Ice Cream",
        items: [
          {
            id: "ds-ds1",
            name: "Atreyapuram Bellam Pootharekulu",
            isVeg: true,
            isJainFriendly: true,
          },
          {
            id: "ds-ds2",
            name: "Double Ka Meetha with Rabri",
            isVeg: true,
            isJainFriendly: true,
          },
          {
            id: "ds-ds3",
            name: "Qubani Ka Meetha & Vanilla Bean Ice Cream",
            isVeg: true,
            isJainFriendly: true,
          },
        ],
      },
      {
        sectionName: "Beverages",
        items: [
          {
            id: "ds-bv1",
            name: "Madras Filter Coffee & Irani Chai Station",
            isVeg: true,
            isJainFriendly: true,
          },
        ],
      },
    ],
    facilities: [
      "Free Tasting Session",
      "ISO Kitchen Hygiene",
      "Live Chaat & Dosa Counters",
      "Uniformed Servers",
    ],
    packages: [
      {
        id: "pkg-dsk-1",
        name: "Pure Veg Heritage Sadhya / Buffet",
        price: 550,
        unit: "per plate (min 150)",
        summary:
          "2 welcome drinks, 3 starters, 2 biryanis/pulavs, 5 curries, live counter & 3 desserts.",
        deliverables: [
          "Copper/brass buffet display",
          "Banana leaf or bone-china service",
          "1 server per 25 guests",
          "Mineral water & ice",
        ],
        popular: true,
      },
      {
        id: "pkg-dsk-2",
        name: "Royal Hyderabadi Mixed Feast",
        price: 750,
        unit: "per plate (min 150)",
        summary:
          "Includes Dum Biryani, Haleem/Kebab live grill, South Indian classics & Double Ka Meetha.",
        deliverables: [
          "Live charcoal kebab station",
          "Artisan dessert bar",
          "1 server per 20 guests",
        ],
      },
    ],
    additionalCharges: [
      "Buffet table décor & extra chafing warmers included above 250 plates",
    ],
    availability: {
      status: "Available",
      blockedDates: [],
      availableDates: ["2027-01-24", "2027-02-07", "2027-02-21"],
    },
    reviews: [
      {
        id: "r-12",
        author: "Lakshmi Narayana",
        eventType: "Wedding (300 Guests)",
        rating: 5,
        date: "Dec 2026",
        comment:
          "Served 320 plates at Sri Sai Grand Uppal — every guest praised the Pootharekulu & Gutti Vankaya.",
      },
    ],
    faqs: [
      {
        question: "Can we schedule a food tasting before confirming?",
        answer:
          "Yes! Complimentary tasting for 4 family members at our Boduppal–Uppal kitchen.",
      },
    ],
    phone: "+91 98480 65432",
    email: "feast@dakshinspice.demo",
    responseTime: "Replies within 15 mins",
  },
  {
    id: "v-banyan-leaf-catering",
    name: "Banyan Leaf Gourmet Catering",
    tagline: "Multi-cuisine contemporary buffets & artisanal live stations",
    category: "catering",
    locality: "Gachibowli, Hyderabad",
    city: "Hyderabad",
    address: "Financial District Approach, Gachibowli, Hyderabad 500032",
    distanceKm: 21.0,
    startingPrice: 720,
    priceUnit: "per plate",
    rating: 4.8,
    reviewCount: 151,
    verified: true,
    verificationStatus: "approved",
    isDemoSample: true,
    coverImage: "/images/catering-feast.jpg",
    gallery: ["/images/catering-feast.jpg", "/images/convention-hall.jpg"],
    description:
      "Tailored for modern sangeets, receptions, and corporate celebrations with Pan-Asian wok bars, Italian pasta stations, and contemporary Indian plated service.",
    cuisineTypes: ["Modern Indian", "Pan-Asian", "Continental", "Hyderabadi"],
    perPlateVeg: 720,
    perPlateNonVeg: 940,
    menuCatalog: [
      {
        sectionName: "Welcome Drinks",
        items: [
          {
            id: "bl-wd1",
            name: "Passionfruit & Mint Sparkler",
            isVeg: true,
            isJainFriendly: true,
          },
          {
            id: "bl-wd2",
            name: "Spiced Jamun & Basil Cooler",
            isVeg: true,
            isJainFriendly: true,
          },
        ],
      },
      {
        sectionName: "Starters",
        items: [
          { id: "bl-st1", name: "Truffle Mushroom Crostini", isVeg: true },
          {
            id: "bl-st2",
            name: "Lotus Stem Honey Chilli Crisp",
            isVeg: true,
            isJainFriendly: true,
          },
          { id: "bl-st3", name: "Herb-Crusted Chicken Satay", isVeg: false },
        ],
      },
      {
        sectionName: "Main Course & Rice",
        items: [
          { id: "bl-mc1", name: "Dal Makhani 24-Hour Simmer", isVeg: true },
          {
            id: "bl-mc2",
            name: "Thai Green Curry & Jasmine Rice",
            isVeg: true,
            isJainFriendly: true,
          },
          { id: "bl-mc3", name: "Smoked Butter Chicken", isVeg: false },
        ],
      },
      {
        sectionName: "Live Food Counters",
        items: [
          {
            id: "bl-lc1",
            name: "Artisanal Wood-Fired Pasta & Risotto Bar",
            isVeg: true,
            isJainFriendly: true,
          },
          { id: "bl-lc2", name: "Live Dimsum & Teppanyaki Wok", isVeg: true },
        ],
      },
      {
        sectionName: "Desserts & Ice Cream",
        items: [
          {
            id: "bl-ds1",
            name: "Belgian Chocolate Fondue & Berry Skewers",
            isVeg: true,
            isJainFriendly: true,
          },
          { id: "bl-ds2", name: "Warm Gulab Jamun Cheesecake", isVeg: true },
        ],
      },
    ],
    packages: [
      {
        id: "pkg-blg-1",
        name: "Signature Veg Gala Menu",
        price: 720,
        unit: "per plate",
        summary:
          "4 artisanal starters, 2 live stations, 6 mains & 4 plated desserts.",
        deliverables: [
          "Chef-hosted live stations",
          "Fine crockery",
          "Full steward team",
        ],
        popular: true,
      },
    ],
    additionalCharges: ["Custom mocktail bar at ₹120/guest"],
    availability: {
      status: "Available",
      blockedDates: [],
      availableDates: ["2027-01-24", "2027-02-07"],
    },
    reviews: [
      {
        id: "r-13",
        author: "Rohan Kulkarni",
        eventType: "Reception",
        rating: 4.8,
        date: "Nov 2026",
        comment: "Impeccable presentation and warm, attentive stewards.",
      },
    ],
    faqs: [
      {
        question: "What is the minimum guest count?",
        answer: "We cater from 80 guests up to 2,000 guests across Hyderabad.",
      },
    ],
    phone: "+91 91210 33445",
    email: "hello@banyanleaf.demo",
    responseTime: "Replies within 30 mins",
  },

  // MAKEUP ARTISTS
  {
    id: "v-aanya-bridal-studio",
    name: "Aanya Rao Bridal Artistry",
    tagline: "Luminous skin-first South Indian & contemporary bridal makeup",
    category: "makeup-artists",
    locality: "Banjara Hills, Hyderabad",
    city: "Hyderabad",
    address: "Road No. 3, Banjara Hills, Hyderabad 500034",
    distanceKm: 13.5,
    startingPrice: 22000,
    priceUnit: "per look",
    rating: 4.9,
    reviewCount: 173,
    verified: true,
    featured: true,
    verificationStatus: "approved",
    isDemoSample: true,
    coverImage: "/images/makeup-bridal.jpg",
    gallery: [
      "/images/makeup-bridal.jpg",
      "/images/photography-couple.jpg",
      "/images/costume-bridal.jpg",
    ],
    description:
      "Celebrity-trained bridal artist specializing in sweat-proof HD & airbrush looks, Kanjeevaram saree pre-pleating, floral hair styling, and natural glowing undertones.",
    makeupStyles: [
      "HD Bridal",
      "Airbrush",
      "South Indian Temple Look",
      "Dewy Sangeet",
    ],
    facilities: [
      "On-Venue Travel",
      "Luxury International Kit",
      "Trial Session Available",
      "Saree Draping Included",
    ],
    packages: [
      {
        id: "pkg-aanya-1",
        name: "Signature Bridal HD Look",
        price: 22000,
        unit: "per look",
        summary:
          "HD bridal makeup, fresh jasmine hair styling, saree/lehenga draping & lashes.",
        deliverables: [
          "MAC / Dior / Charlotte Tilbury kit",
          "Hair extensions & floral setting",
          "Saree box-folding & draping",
          "Travel within Hyderabad",
        ],
        popular: true,
      },
      {
        id: "pkg-aanya-2",
        name: "Bridal + 2 Family Looks + Trial",
        price: 38000,
        unit: "wedding day",
        summary: "Full bridal transformation plus 2 mother/sister party looks.",
        deliverables: [
          "1 Airbrush bridal look",
          "2 Party makeup looks",
          "Pre-event shade trial",
        ],
      },
    ],
    additionalCharges: [
      "Early morning call before 5:00 AM incurs ₹2,000 convenience fee",
    ],
    availability: {
      status: "Limited Dates",
      blockedDates: ["2027-02-14"],
      availableDates: ["2027-01-24", "2027-02-07", "2027-02-21"],
    },
    reviews: [
      {
        id: "r-14",
        author: "Sravya Reddy",
        eventType: "Wedding",
        rating: 5,
        date: "Dec 2026",
        comment:
          "Looked effortlessly radiant for 14 hours straight without cakey foundation!",
      },
    ],
    faqs: [
      {
        question: "Do you travel to the bride’s venue in Uppal or Kompally?",
        answer:
          "Yes, our team travels directly to your venue green room or hotel across Hyderabad.",
      },
    ],
    phone: "+91 98492 88776",
    email: "aanya@aanyaraoartistry.demo",
    responseTime: "Replies within 20 mins",
  },

  // MEHNDI DESIGNERS
  {
    id: "v-zari-henna-collective",
    name: "Zari Organic Mehndi Collective",
    tagline: "100% organic Rajasthani & Hyderabadi bridal henna artistry",
    category: "mehndi-designers",
    locality: "Secunderabad, Hyderabad",
    city: "Hyderabad",
    address: "Sindhi Colony, Secunderabad 500003",
    distanceKm: 9.0,
    startingPrice: 9500,
    priceUnit: "per bridal booking",
    rating: 4.8,
    reviewCount: 129,
    verified: true,
    verificationStatus: "approved",
    isDemoSample: true,
    coverImage: "/images/mehndi-hands.jpg",
    gallery: ["/images/mehndi-hands.jpg", "/images/photography-couple.jpg"],
    description:
      "Freshly hand-mixed Sojat henna cones with eucalyptus and clove essential oils for deep maroon stains, featuring custom couple portraits and architectural motifs.",
    packages: [
      {
        id: "pkg-zari-1",
        name: "Bridal Full Hands & Feet",
        price: 9500,
        unit: "per bride",
        summary:
          "Elbow-length intricate bridal mehndi + feet detailing + organic stain balm.",
        deliverables: [
          "100% chemical-free cones",
          "Custom motif design",
          "Aftercare stain kit",
        ],
        popular: true,
      },
    ],
    additionalCharges: [
      "Guest mehndi artists at ₹1,800 per artist (up to 15 hands)",
    ],
    availability: {
      status: "Available",
      blockedDates: [],
      availableDates: ["2027-01-24", "2027-02-07"],
    },
    reviews: [
      {
        id: "r-15",
        author: "Pooja Agarwal",
        eventType: "Mehndi",
        rating: 4.9,
        date: "Nov 2026",
        comment:
          "The stain turned rich mahogany in 24 hours and my groom loved the hidden initials.",
      },
    ],
    faqs: [
      {
        question: "How long does bridal mehndi take?",
        answer: "Typically 3.5 to 4.5 hours with two synchronized artists.",
      },
    ],
    phone: "+91 99890 11223",
    email: "henna@zariorganic.demo",
    responseTime: "Replies within 30 mins",
  },

  // COSTUME DESIGNERS
  {
    id: "v-kalamkari-couture",
    name: "Nakshatra Bridal & Couture Studio",
    tagline: "Custom Kanjeevaram blouses, pastel lehengas & groom sherwanis",
    category: "costume-designers",
    locality: "Jubilee Hills, Hyderabad",
    city: "Hyderabad",
    address: "Road No. 45, Jubilee Hills, Hyderabad 500033",
    distanceKm: 14.0,
    startingPrice: 24000,
    priceUnit: "per custom outfit",
    rating: 4.8,
    reviewCount: 77,
    verified: true,
    verificationStatus: "approved",
    isDemoSample: true,
    coverImage: "/images/costume-bridal.jpg",
    gallery: ["/images/costume-bridal.jpg", "/images/makeup-bridal.jpg"],
    description:
      "Bespoke wedding trousseau tailoring, hand-zardozi maggam blouses, coordinated Haldi outfits, and classic ivory silk sherwanis crafted in-house.",
    packages: [
      {
        id: "pkg-nak-1",
        name: "Couple Coordinated Wedding Ensemble",
        price: 45000,
        unit: "2 outfits",
        summary:
          "Custom maggam bridal blouse styling + handloom silk sherwani.",
        deliverables: [
          "2 personal fittings",
          "Custom embroidery sketch",
          "Express alteration support",
        ],
        popular: true,
      },
    ],
    additionalCharges: ["Rush 10-day delivery at 15%"],
    availability: {
      status: "Available",
      blockedDates: [],
      availableDates: ["2027-01-24", "2027-02-07"],
    },
    reviews: [
      {
        id: "r-16",
        author: "Harika & Sai",
        eventType: "Engagement",
        rating: 4.8,
        date: "Oct 2026",
        comment: "Fit was immaculate on the very first trial.",
      },
    ],
    faqs: [
      {
        question: "How early should we book?",
        answer: "Ideally 4 to 6 weeks before your celebration.",
      },
    ],
    phone: "+91 98498 55001",
    email: "atelier@nakshatracouture.demo",
    responseTime: "Replies within 1 hr",
  },

  // OPTIONAL EXPERIENCES (Orchestra, Event Content Creators, DJs, Baraat, Live Painting, Anchors)
  {
    id: "v-raga-symphony-orchestra",
    name: "Raga Symphony Live Orchestra",
    tagline: "8-piece Carnatic-fusion & golden Telugu-Hindi wedding orchestra",
    category: "orchestra",
    secondaryCategories: ["live-bands"],
    locality: "Kondapur, Hyderabad",
    city: "Hyderabad",
    address: "Botanical Garden Road, Kondapur, Hyderabad 500084",
    distanceKm: 18.5,
    startingPrice: 28000,
    priceUnit: "per performance",
    rating: 4.9,
    reviewCount: 92,
    verified: true,
    featured: true,
    verificationStatus: "approved",
    isDemoSample: true,
    coverImage: "/images/dj-nightlife.jpg",
    gallery: [
      "/images/dj-nightlife.jpg",
      "/images/orchestra-live.jpg",
      "/images/hero-celebration.jpg",
    ],
    description:
      "Elevate your wedding reception or muhurtham with acoustic violin, flute, sitar, keys, tabla, and two bilingual vocalists performing custom curated playlists.",
    experienceMeta: "6–10 Piece Live Ensemble · 3-Hour Performance",
    facilities: [
      "Own Concert PA System",
      "Custom Song Requests",
      "Bilingual Vocalists",
      "Formal Attire",
    ],
    packages: [
      {
        id: "pkg-raga-1",
        name: "6-Piece Reception Symphony",
        price: 28000,
        unit: "3-hour set",
        summary:
          "Violin, flute, tabla, keyboard & 2 vocalists with acoustic sound gear.",
        deliverables: [
          "3-hour live performance",
          "Custom couple entry medley",
          "Stage sound setup",
        ],
        popular: true,
      },
      {
        id: "pkg-raga-2",
        name: "10-Piece Grand Orchestra",
        price: 46000,
        unit: "4-hour set",
        summary:
          "Full brass, strings, percussion & multi-lingual vocal ensemble.",
        deliverables: [
          "10 live musicians",
          "Sound engineer included",
          "Pre-event playlist call",
        ],
      },
    ],
    additionalCharges: ["Stage riser & lighting provided by venue/decor"],
    availability: {
      status: "Available",
      blockedDates: [],
      availableDates: ["2027-01-24", "2027-02-07", "2027-02-21"],
    },
    reviews: [
      {
        id: "r-17",
        author: "Venkatesh & Padma",
        eventType: "Reception",
        rating: 5,
        date: "Dec 2026",
        comment:
          "Guests of every generation stayed till the very last song — soulful and classy.",
      },
    ],
    faqs: [
      {
        question:
          "Can you play both classical Nadaswaram-style fusion and Bollywood/Tollywood classics?",
        answer:
          "Yes, we tailor our setlist across classical, retro Telugu/Hindi, and unplugged acoustic.",
      },
    ],
    phone: "+91 98660 44112",
    email: "music@ragasymphony.demo",
    responseTime: "Replies within 25 mins",
  },
  {
    id: "v-framestory-content-creator",
    name: "FrameStory Event Content Creators",
    tagline:
      "Same-day 4K iPhone wedding reels, BTS stories & viral transitions",
    category: "event-content-creators",
    secondaryCategories: ["candid-bts-creators"],
    locality: "Madhapur, Hyderabad",
    city: "Hyderabad",
    address: "Kavuri Hills, Madhapur, Hyderabad 500033",
    distanceKm: 16.2,
    startingPrice: 16000,
    priceUnit: "per event",
    rating: 4.9,
    reviewCount: 108,
    verified: true,
    featured: true,
    verificationStatus: "approved",
    isDemoSample: true,
    coverImage: "/images/content-creator.jpg",
    gallery: ["/images/content-creator.jpg", "/images/photography-couple.jpg"],
    description:
      "Dedicated vertical-first wedding content creators capturing unscripted Haldi laughter, bridal getting-ready transitions, and delivering edited reels within 12 hours.",
    experienceMeta: "5+ Edited Reels Within 12 Hours · Raw Clips Included",
    facilities: [
      "iPhone 16 Pro Max + Gimbal",
      "Same-Day Reel Delivery",
      "Trending Audio Transitions",
      "All Raw Clips Shared",
    ],
    packages: [
      {
        id: "pkg-fs-1",
        name: "Single Function Reel Package",
        price: 16000,
        unit: "per event (6 hrs)",
        summary:
          "1 dedicated content creator shooting vertical BTS + 4 edited reels within 12 hours.",
        deliverables: [
          "6 hours coverage",
          "4 custom edited Instagram reels",
          "200+ raw vertical clips via AirDrop/Drive",
          "1 same-night highlight story",
        ],
        popular: true,
      },
      {
        id: "pkg-fs-2",
        name: "Full Wedding Weekend Creator Duo",
        price: 34000,
        unit: "3 functions",
        summary:
          "2 creators covering Haldi, Sangeet & Wedding with 10 edited reels.",
        deliverables: [
          "10 edited vertical reels",
          "All raw footage in 24 hrs",
          "Pre-event trend moodboard",
        ],
      },
    ],
    additionalCharges: ["No extra travel charges within Hyderabad city limits"],
    availability: {
      status: "Available",
      blockedDates: [],
      availableDates: ["2027-01-24", "2027-02-07", "2027-02-21"],
    },
    reviews: [
      {
        id: "r-18",
        author: "Keerthi & Pranav",
        eventType: "Sangeet & Wedding",
        rating: 5,
        date: "Dec 2026",
        comment:
          "We woke up the morning after our wedding to 4 gorgeous reels ready to share with family abroad!",
      },
    ],
    faqs: [
      {
        question: "How are you different from our wedding photographer?",
        answer:
          "We work alongside your photographer purely for fast, candid vertical social reels and behind-the-scenes clips delivered overnight.",
      },
    ],
    phone: "+91 90105 99887",
    email: "reels@framestory.demo",
    responseTime: "Replies within 15 mins",
  },
  {
    id: "v-sonic-pulse-dj",
    name: "DJ Vihaan & Sangeet Console",
    tagline: "Curated Tollywood, Bollywood & Afro-House sangeet nights",
    category: "djs",
    secondaryCategories: ["anchors", "photo-booths"],
    locality: "Gachibowli, Hyderabad",
    city: "Hyderabad",
    address: "DLF Cyber City Road, Gachibowli, Hyderabad 500032",
    distanceKm: 20.5,
    startingPrice: 20000,
    priceUnit: "per night",
    rating: 4.8,
    reviewCount: 84,
    verified: true,
    verificationStatus: "approved",
    isDemoSample: true,
    coverImage: "/images/dj-nightlife.jpg",
    gallery: [
      "/images/dj-nightlife.jpg",
      "/images/orchestra-live.jpg",
      "/images/hero-celebration.jpg",
    ],
    description:
      "High-energy sangeet & cocktail DJ with Pioneer CDJ rig, intelligent warm-beam lighting, and zero cheesy transitions.",
    experienceMeta: "Pioneer Club Rig + LED Booth + Sound",
    packages: [
      {
        id: "pkg-dj-1",
        name: "Sangeet DJ + Sound + Lighting",
        price: 20000,
        unit: "4-hour set",
        summary:
          "DJ console, 4 JBL line-array tops, 2 subwoofers & par lights.",
        deliverables: [
          "4-hour set",
          "Couple dance track mixing",
          "Wireless mic for anchor",
        ],
        popular: true,
      },
    ],
    additionalCharges: ["Cold pyro sparks at ₹1,200/pair"],
    availability: {
      status: "Available",
      blockedDates: [],
      availableDates: ["2027-01-24", "2027-02-07"],
    },
    reviews: [
      {
        id: "r-19",
        author: "Tanvi & Siddharth",
        eventType: "Sangeet",
        rating: 4.8,
        date: "Nov 2026",
        comment: "Kept the entire family on the dance floor till 11:30 PM.",
      },
    ],
    faqs: [
      {
        question: "Do you mix custom family sangeet performance tracks?",
        answer: "Yes, up to 10 custom performance mixes are included free.",
      },
    ],
    phone: "+91 98491 77665",
    email: "console@djvihaan.demo",
    responseTime: "Replies within 30 mins",
  },
  {
    id: "v-royal-dhol-baraat",
    name: "Deccan Royal Baraat & Nadaswaram",
    tagline: "Traditional Mangala Vadhyam, Shehnai & energetic Punjabi Dhol",
    category: "traditional-band-baraat",
    locality: "Secunderabad, Hyderabad",
    city: "Hyderabad",
    address: "Clock Tower Circle, Secunderabad 500003",
    distanceKm: 8.8,
    startingPrice: 15000,
    priceUnit: "per event",
    rating: 4.7,
    reviewCount: 65,
    verified: true,
    verificationStatus: "approved",
    isDemoSample: true,
    coverImage: "/images/hero-celebration.jpg",
    gallery: ["/images/hero-celebration.jpg", "/images/orchestra-live.jpg"],
    description:
      "Authentic ceremonial Nadaswaram & Thavil artists for morning muhurthams, plus uniformed brass & dhol ensembles for grand evening baraats.",
    experienceMeta: "4-Artist Nadaswaram or 8-Piece Brass Baraat",
    packages: [
      {
        id: "pkg-bar-1",
        name: "Morning Muhurtham Nadaswaram Quartet",
        price: 15000,
        unit: "4 hours",
        summary:
          "Traditional 4-member Nadaswaram & Thavil ensemble in silk attire.",
        deliverables: [
          "4 classical musicians",
          "Welcome & Muhurtham auspicious ragas",
        ],
        popular: true,
      },
    ],
    additionalCharges: ["Vintage open car or ghodi coordinated separately"],
    availability: {
      status: "Available",
      blockedDates: [],
      availableDates: ["2027-01-24", "2027-02-07"],
    },
    reviews: [
      {
        id: "r-20",
        author: "Subba Rao",
        eventType: "Wedding",
        rating: 4.7,
        date: "Oct 2026",
        comment: "Punctual, dignified, and deeply traditional sound.",
      },
    ],
    faqs: [
      {
        question: "Can we book both morning Nadaswaram and evening Dhol?",
        answer: "Yes, our full-day combo is ₹26,000.",
      },
    ],
    phone: "+91 98482 33009",
    email: "baraat@deccanroyal.demo",
    responseTime: "Replies within 45 mins",
  },
  // SPECIALIZED BRD VENDORS
  {
    id: "v-minikatha-dioramas",
    name: "MiniKatha Themed Miniature Studio",
    tagline: "Handcrafted miniature wedding mandap, doll & milestone dioramas",
    category: "themed-miniature-setup",
    secondaryCategories: ["decorations"],
    locality: "Jubilee Hills, Hyderabad",
    city: "Hyderabad",
    address: "Plot 71, Kavuri Hills Phase 2, Jubilee Hills, Hyderabad 500033",
    distanceKm: 15.2,
    startingPrice: 18000,
    priceUnit: "per miniature setup",
    rating: 4.9,
    reviewCount: 54,
    verified: true,
    featured: true,
    verificationStatus: "approved",
    verificationBadges: [
      "Contact Verified",
      "Identity Verified",
      "Service Verified",
    ],
    kycDetails: {
      businessType: "Studio Proprietorship",
      panMasked: "CHRPM****2Q",
      bankVerified: true,
      selfieLiveness: true,
      liveVideoStatus: "Completed",
      documentTypes: ["Aadhaar e-KYC", "Portfolio Verification", "Bank Cheque"],
    },
    sustainable: true,
    sustainabilityTags: ["Handcrafted Terracotta & Wood", "Heirloom Keepsake"],
    isDemoSample: true,
    coverImage: "/images/miniature-diorama.jpg",
    gallery: ["/images/miniature-diorama.jpg", "/images/decor-mandap.jpg"],
    description:
      "Creates hyper-detailed scaled miniature celebration scenes using custom bride-and-groom dolls, guest figurines, tiny floral mandaps, and traditional ritual props for weddings, birthdays, and baby showers.",
    experienceMeta: "Custom Scaled Diorama · Bride, Groom & Family Figurines",
    facilities: [
      "Custom Outfit Matching",
      "Acrylic Display Case",
      "LED Warm Lighting",
      "Pan-India Shipping",
    ],
    packages: [
      {
        id: "pkg-mini-1",
        name: "Signature South Indian Mandap Miniature (24×18 in)",
        price: 18000,
        unit: "per diorama",
        summary:
          "Bride & groom dolls, 8 family figurines, miniature floral mandap & brass kalash.",
        deliverables: [
          "Custom figurine attire",
          "Protective glass box",
          "Pre-dispatch photo approval",
        ],
        popular: true,
      },
      {
        id: "pkg-mini-2",
        name: "Grand Multi-Ritual Wedding Scene (36×24 in)",
        price: 32000,
        unit: "per diorama",
        summary:
          "Full wedding courtyard replica with baraat, mandap & dining pankti miniatures.",
        deliverables: [
          "18 custom figurines",
          "Warm LED lighting",
          "Personalized nameplate",
        ],
      },
    ],
    additionalCharges: ["Rush 7-day sculpting fee ₹4,000"],
    availability: {
      status: "Available",
      blockedDates: [],
      availableDates: ["2027-01-24", "2027-02-07", "2027-02-21"],
    },
    reviews: [
      {
        id: "r-21",
        author: "Swathi & Kiran",
        eventType: "Wedding Keepsake",
        rating: 5,
        date: "Dec 2026",
        comment:
          "Guests gathered around the miniature replica of our mandap all evening — pure magic!",
      },
    ],
    faqs: [
      {
        question: "Can you replicate birthday or baby shower themes too?",
        answer:
          "Yes! We build themed miniature installations for baby showers, naming ceremonies, and milestone birthdays.",
      },
    ],
    phone: "+91 98490 77812",
    email: "craft@minikatha.demo",
    responseTime: "Replies within 30 mins",
  },
  {
    id: "v-golconda-shoot-sets",
    name: "Golconda Heritage Shoot Estate",
    tagline:
      "Private sandstone courtyards, lotus ponds & floral sets for pre-wedding shoots",
    category: "pre-wedding-locations",
    secondaryCategories: ["farmhouses"],
    locality: "Shamshabad, Hyderabad",
    city: "Hyderabad",
    address: "Gandipet–Shamshabad Heritage Corridor, Hyderabad 500075",
    distanceKm: 22.0,
    startingPrice: 14000,
    priceUnit: "per 6-hr slot",
    rating: 4.8,
    reviewCount: 83,
    verified: true,
    verificationStatus: "approved",
    verificationBadges: [
      "Contact Verified",
      "Identity Verified",
      "Business Verified",
      "Service Verified",
    ],
    urgentAvailable: true,
    urgentRateNote: "Same-week weekday sunrise & sunset slots available.",
    isDemoSample: true,
    coverImage: "/images/prewedding-sunset.jpg",
    gallery: [
      "/images/prewedding-sunset.jpg",
      "/images/photography-couple.jpg",
      "/images/hero-celebration.jpg",
    ],
    description:
      "Purpose-built 5-acre private pre-wedding photoshoot destination featuring Deccan sandstone arches, European glasshouse, lotus reflection pool, and AC vanity changing suites.",
    experienceMeta: "14 Curated Sets · Private AC Vanity Suites",
    facilities: [
      "14 Architectural Sets",
      "2 AC Changing Rooms",
      "Vintage Props Included",
      "On-Site Café",
    ],
    packages: [
      {
        id: "pkg-shoot-1",
        name: "Golden Hour 6-Hour Estate Pass",
        price: 14000,
        unit: "6 hours",
        summary:
          "Access to all 14 outdoor & indoor sets with 1 AC dressing suite for 6 crew.",
        deliverables: [
          "6-hour exclusive slot access",
          "1 AC makeup & changing room",
          "Complimentary vintage cycle & boat prop",
        ],
        popular: true,
      },
    ],
    additionalCharges: ["Smoke bombs or extra lighting crew generator ₹1,500"],
    availability: {
      status: "Available",
      blockedDates: [],
      availableDates: ["2027-01-24", "2027-02-07", "2027-02-14"],
    },
    reviews: [
      {
        id: "r-22",
        author: "Siddharth & Kavya",
        eventType: "Pre-Wedding Shoot",
        rating: 4.9,
        date: "Nov 2026",
        comment:
          "Zero crowd interference and gorgeous golden-hour light across the sandstone arches.",
      },
    ],
    faqs: [
      {
        question: "Can we bring our own photographer?",
        answer: "Yes! Your UTSAVLY photographer or external crew is welcome.",
      },
    ],
    phone: "+91 91002 55430",
    email: "slots@golcondasets.demo",
    responseTime: "Replies within 20 mins",
  },
  {
    id: "v-deccan-rentals",
    name: "Deccan Event Logistics & Rentals",
    tagline: "Cane furniture, German hangars, AV gear & stage prop rentals",
    category: "equipment-rentals",
    secondaryCategories: ["tent-houses"],
    locality: "Uppal, Hyderabad",
    city: "Hyderabad",
    address: "IDA Nacharam–Uppal Industrial Road, Hyderabad 500076",
    distanceKm: 3.4,
    startingPrice: 12000,
    priceUnit: "per day",
    rating: 4.7,
    reviewCount: 109,
    verified: true,
    verificationStatus: "approved",
    verificationBadges: [
      "Contact Verified",
      "Business Verified",
      "Service Verified",
    ],
    urgentAvailable: true,
    urgentRateNote:
      "Same-day 24-hr backup chairs, generators & pagoda canopies in East Hyderabad.",
    isDemoSample: true,
    coverImage: "/images/convention-hall.jpg",
    gallery: ["/images/convention-hall.jpg", "/images/venue-farmhouse.jpg"],
    description:
      "Transparent quantity-based rental inventory for banquet chairs, round tables, linens, German pagoda canopies, silent DG generators, and LED dance floors.",
    experienceMeta: "Direct Warehouse · Same-Day Delivery & Rigging",
    facilities: [
      "On-Time Rigging Crew",
      "Silent 62kVA Generators",
      "Clean Linen Stock",
    ],
    packages: [
      {
        id: "pkg-rent-1",
        name: "200-Guest Seating & Pagoda Bundle",
        price: 18500,
        unit: "per day",
        summary:
          "200 cushioned chairs, 20 round tables with ivory linens & 2 pagoda tents.",
        deliverables: [
          "Delivery & pickup in Hyderabad",
          "On-site installation crew",
        ],
        popular: true,
      },
    ],
    additionalCharges: [
      "Refundable damage deposit ₹3,000–₹5,000 depending on inventory",
    ],
    availability: {
      status: "Available",
      blockedDates: [],
      availableDates: ["2027-01-24", "2027-02-07", "2027-02-21"],
    },
    reviews: [
      {
        id: "r-23",
        author: "Harish V.",
        eventType: "Housewarming",
        rating: 4.7,
        date: "Oct 2026",
        comment: "Delivered 150 cane chairs to Uppal on 6 hours notice.",
      },
    ],
    faqs: [
      {
        question: "Can we select exact item quantities?",
        answer:
          "Yes, visit our Rental Marketplace tab to specify quantities, days, and delivery address.",
      },
    ],
    phone: "+91 98480 99104",
    email: "rentals@deccanlogistics.demo",
    responseTime: "Replies within 25 mins",
  },
  {
    id: "v-sutra-planners",
    name: "Sutra Bespoke Event Planners",
    tagline:
      "End-to-end wedding coordination, vendor timelines & eco-conscious execution",
    category: "event-planning-coordination",
    locality: "Banjara Hills, Hyderabad",
    city: "Hyderabad",
    address: "Road No. 10, Banjara Hills, Hyderabad 500034",
    distanceKm: 13.8,
    startingPrice: 45000,
    priceUnit: "per event",
    rating: 4.9,
    reviewCount: 74,
    verified: true,
    featured: true,
    verificationStatus: "approved",
    verificationBadges: [
      "Contact Verified",
      "Identity Verified",
      "Business Verified",
      "Service Verified",
      "Premium Trust",
    ],
    sustainable: true,
    sustainabilityTags: [
      "Zero-Waste Coordination",
      "E-Invites First",
      "Food Rescue Partner",
    ],
    isDemoSample: true,
    coverImage: "/images/hero-celebration.jpg",
    gallery: ["/images/hero-celebration.jpg", "/images/decor-mandap.jpg"],
    description:
      "Boutique planning & day-of coordination team managing multi-ceremony vendor run-sheets, guest hospitality desks, and zero-waste execution.",
    experienceMeta: "85+ Hyderabad Weddings Coordinated",
    facilities: [
      "Dedicated Lead + 4 Coordinators",
      "Vendor Timeline Sync",
      "Guest Hospitality Desk",
    ],
    packages: [
      {
        id: "pkg-sut-1",
        name: "Day-Of Wedding Execution Team",
        price: 45000,
        unit: "per event day",
        summary:
          "Lead planner + 3 shadow coordinators managing rituals, vendors & guest flow.",
        deliverables: [
          "Master minute-by-minute run sheet",
          "Vendor arrival & payment checks",
          "Bridal & groom shadow",
        ],
        popular: true,
      },
    ],
    additionalCharges: [
      "Multi-day destination coordination quoted per itinerary",
    ],
    availability: {
      status: "Available",
      blockedDates: [],
      availableDates: ["2027-01-24", "2027-02-07", "2027-02-21"],
    },
    reviews: [
      {
        id: "r-24",
        author: "Neha & Vikram",
        eventType: "Wedding",
        rating: 5,
        date: "Dec 2026",
        comment:
          "Let our parents actually enjoy the wedding instead of chasing vendors.",
      },
    ],
    faqs: [
      {
        question: "Can you coordinate vendors we already booked on UTSAVLY?",
        answer: "Yes! That is our most popular day-of service.",
      },
    ],
    phone: "+91 98499 44012",
    email: "hello@sutraplanners.demo",
    responseTime: "Replies within 20 mins",
  },
];
