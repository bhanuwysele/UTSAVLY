import type { ServiceCategory } from "../types";

export const SERVICE_CATEGORIES: ServiceCategory[] = [
  // ESSENTIAL SERVICES (14)
  {
    slug: "function-halls",
    name: "Function Halls",
    shortName: "Function Halls",
    group: "essential",
    description:
      "Spacious traditional and contemporary halls suited for weddings, receptions, and family gatherings.",
    iconName: "Building2",
    startingFrom: 65000,
    image: "/images/venue-banquet.jpg",
    vendorCount: 28,
  },
  {
    slug: "banquet-halls",
    name: "Banquet Halls",
    shortName: "Banquet Halls",
    group: "essential",
    description:
      "Climate-controlled luxury halls with refined lighting, dining areas, and valet support.",
    iconName: "Hotel",
    startingFrom: 85000,
    image: "/images/convention-hall.jpg",
    vendorCount: 24,
  },
  {
    slug: "farmhouses",
    name: "Farmhouses",
    shortName: "Farmhouses",
    group: "essential",
    description:
      "Private lush retreats ideal for Haldi mornings, pool-side Mehndi, and intimate celebrations.",
    iconName: "Trees",
    startingFrom: 55000,
    image: "/images/venue-farmhouse.jpg",
    vendorCount: 19,
  },
  {
    slug: "resorts",
    name: "Resorts",
    shortName: "Resorts",
    group: "essential",
    description:
      "Destination-style weekend retreats near Hyderabad with guest suites and multiple lawns.",
    iconName: "Palmtree",
    startingFrom: 180000,
    image: "/images/hero-celebration.jpg",
    vendorCount: 12,
  },
  {
    slug: "convention-halls",
    name: "Convention Halls",
    shortName: "Convention Halls",
    group: "essential",
    description:
      "Large-capacity architectural venues built for 500 to 2,500+ guests with seamless parking.",
    iconName: "Landmark",
    startingFrom: 140000,
    image: "/images/convention-hall.jpg",
    vendorCount: 16,
  },
  {
    slug: "event-gardens",
    name: "Event Gardens",
    shortName: "Event Gardens",
    group: "essential",
    description:
      "Open-air manicured lawns designed for starlit sangeets and floral mandap ceremonies.",
    iconName: "Flower2",
    startingFrom: 75000,
    image: "/images/venue-farmhouse.jpg",
    vendorCount: 21,
  },
  {
    slug: "decorations",
    name: "Decorations",
    shortName: "Decorations",
    group: "essential",
    description:
      "Bespoke mandaps, floral installations, stage styling, and ambient lighting design.",
    iconName: "Sparkles",
    startingFrom: 35000,
    image: "/images/decor-mandap.jpg",
    vendorCount: 34,
  },
  {
    slug: "photography",
    name: "Photography",
    shortName: "Photography",
    group: "essential",
    description:
      "Candid editorial storytellers and traditional portrait specialists capturing every ritual.",
    iconName: "Camera",
    startingFrom: 40000,
    image: "/images/photography-couple.jpg",
    vendorCount: 42,
  },
  {
    slug: "videography",
    name: "Videography & Livestreaming",
    shortName: "Videography",
    group: "essential",
    description:
      "4K cinematic wedding films, drone aerials, documentary coverage & private livestreaming.",
    iconName: "Video",
    startingFrom: 38000,
    image: "/images/livestream-broadcast.jpg",
    vendorCount: 31,
  },
  {
    slug: "catering",
    name: "Catering",
    shortName: "Catering",
    group: "essential",
    description:
      "Authentic Telangana, Hyderabadi, South Indian, and North Indian curated banquet menus.",
    iconName: "UtensilsCrossed",
    startingFrom: 550,
    image: "/images/catering-feast.jpg",
    vendorCount: 38,
  },
  {
    slug: "tent-houses",
    name: "Tent Houses",
    shortName: "Tent Houses",
    group: "essential",
    description:
      "German hangars, shamianas, seating, cooling, carpets, and power backup logistics.",
    iconName: "Tent",
    startingFrom: 25000,
    image: "/images/venue-farmhouse.jpg",
    vendorCount: 22,
  },
  {
    slug: "makeup-artists",
    name: "Makeup Artists",
    shortName: "Makeup Artists",
    group: "essential",
    description:
      "HD, airbrush, and traditional South Indian bridal & party grooming artists.",
    iconName: "Palette",
    startingFrom: 18000,
    image: "/images/makeup-bridal.jpg",
    vendorCount: 29,
  },
  {
    slug: "mehndi-designers",
    name: "Mehndi Designers",
    shortName: "Mehndi Designers",
    group: "essential",
    description:
      "Organic dark-stain bridal henna, portrait motifs, and guest mehndi teams.",
    iconName: "Feather",
    startingFrom: 8000,
    image: "/images/mehndi-hands.jpg",
    vendorCount: 25,
  },
  {
    slug: "costume-designers",
    name: "Costume Designers",
    shortName: "Costume Designers",
    group: "essential",
    description:
      "Custom bridal trousseaus, Kanjeevaram styling, sherwanis, and coordinated family attire.",
    iconName: "Shirt",
    startingFrom: 22000,
    image: "/images/costume-bridal.jpg",
    vendorCount: 18,
  },

  // SPECIALIZED BRD MARKETPLACE OFFERINGS (6)
  {
    slug: "equipment-rentals",
    name: "Event Equipment Rentals",
    shortName: "Equipment Rentals",
    group: "specialized",
    description:
      "Chairs, tables, linens, AV consoles, generators, dance floors & prop rentals by quantity.",
    iconName: "Tent",
    startingFrom: 12000,
    image: "/images/convention-hall.jpg",
    vendorCount: 19,
  },
  {
    slug: "event-planning-coordination",
    name: "Event Planning & Coordination",
    shortName: "Full Planners",
    group: "specialized",
    description:
      "Day-of coordination or end-to-end wedding and corporate logistics specialists.",
    iconName: "Building2",
    startingFrom: 45000,
    image: "/images/hero-celebration.jpg",
    vendorCount: 15,
  },
  {
    slug: "themed-miniature-setup",
    name: "Themed Miniature Setups",
    shortName: "Miniature Setups",
    group: "specialized",
    description:
      "Handcrafted miniature wedding mandap & celebration dioramas with custom figurines.",
    iconName: "Sparkles",
    startingFrom: 18000,
    image: "/images/miniature-diorama.jpg",
    vendorCount: 9,
  },
  {
    slug: "pre-wedding-locations",
    name: "Pre-Wedding Shoot Locations",
    shortName: "Pre-Wedding Sets",
    group: "specialized",
    description:
      "Curated heritage courtyards, garden sets, and private studios for couple shoots.",
    iconName: "Camera",
    startingFrom: 14000,
    image: "/images/prewedding-sunset.jpg",
    vendorCount: 14,
  },
  {
    slug: "digital-invitations-gifting",
    name: "Digital Invitations & Gifting",
    shortName: "Invites & Gifting",
    group: "specialized",
    description:
      "Multi-event digital e-invites, RSVP suites, and UPI gift contribution QR hubs.",
    iconName: "Sparkle",
    startingFrom: 3500,
    image: "/images/digital-invite-tablet.jpg",
    vendorCount: 11,
  },
  {
    slug: "celebrity-appearances",
    name: "Celebrity & Special Appearances",
    shortName: "Celebrities",
    group: "specialized",
    description:
      "Verified talent agencies for film actors, singers, influencers, sports stars & chief guests.",
    iconName: "Crown",
    startingFrom: 85000,
    image: "/images/celebrity-stage.jpg",
    vendorCount: 18,
  },
  {
    slug: "miscellaneous-services",
    name: "Valet, Transport & Bakery",
    shortName: "Transport & Cake",
    group: "specialized",
    description:
      "Vintage wedding cars, valet teams, event security, and bespoke tiered cakes.",
    iconName: "Stars",
    startingFrom: 9500,
    image: "/images/valet-transport.jpg",
    vendorCount: 17,
  },

  // OPTIONAL EXPERIENCES (12)
  {
    slug: "djs",
    name: "DJs",
    shortName: "DJs",
    group: "optional",
    description:
      "High-energy sangeet, cocktail, and after-party sound & lighting consoles.",
    iconName: "Disc3",
    startingFrom: 18000,
    image: "/images/dj-nightlife.jpg",
    vendorCount: 20,
  },
  {
    slug: "live-bands",
    name: "Live Bands",
    shortName: "Live Bands",
    group: "optional",
    description:
      "Indie-fusion, Sufi, and acoustic contemporary bands for unforgettable evenings.",
    iconName: "Music",
    startingFrom: 35000,
    image: "/images/orchestra-live.jpg",
    vendorCount: 14,
  },
  {
    slug: "orchestra",
    name: "Orchestra",
    shortName: "Orchestra",
    group: "optional",
    description:
      "Classical Carnatic, Telugu golden-era melodies, and multi-piece wedding ensembles.",
    iconName: "Radio",
    startingFrom: 28000,
    image: "/images/orchestra-live.jpg",
    vendorCount: 15,
  },
  {
    slug: "traditional-band-baraat",
    name: "Traditional Band & Baraat",
    shortName: "Baraat & Dhol",
    group: "optional",
    description:
      "Royal Nadaswaram, Shehnai, Punjabi Dhol, and brass procession bands.",
    iconName: "Drum",
    startingFrom: 15000,
    image: "/images/hero-celebration.jpg",
    vendorCount: 17,
  },
  {
    slug: "dancers",
    name: "Dancers",
    shortName: "Dancers",
    group: "optional",
    description:
      "Kuchipudi welcome troupes, sangeet choreography, and flash-mob performers.",
    iconName: "Sparkle",
    startingFrom: 22000,
    image: "/images/hero-celebration.jpg",
    vendorCount: 13,
  },
  {
    slug: "magic-shows",
    name: "Magic Shows",
    shortName: "Magic Shows",
    group: "optional",
    description:
      "Interactive stage illusionists and close-up mentalists for birthdays & family nights.",
    iconName: "Wand2",
    startingFrom: 12000,
    image: "/images/content-creator.jpg",
    vendorCount: 9,
  },
  {
    slug: "live-painting",
    name: "Live Painting",
    shortName: "Live Painting",
    group: "optional",
    description:
      "Fine artists painting your ceremony live on canvas as an heirloom keepsake.",
    iconName: "Brush",
    startingFrom: 24000,
    image: "/images/decor-mandap.jpg",
    vendorCount: 8,
  },
  {
    slug: "event-content-creators",
    name: "Event Content Creators",
    shortName: "Content Creators",
    group: "optional",
    description:
      "Same-day vertical reels, transitions, and social storytelling delivered within hours.",
    iconName: "Smartphone",
    startingFrom: 16000,
    image: "/images/content-creator.jpg",
    vendorCount: 16,
  },
  {
    slug: "candid-bts-creators",
    name: "Candid Behind-the-Scenes Creators",
    shortName: "BTS Creators",
    group: "optional",
    description:
      "Unscripted green-room laughter, getting-ready clips, and raw emotional moments.",
    iconName: "Film",
    startingFrom: 14000,
    image: "/images/content-creator.jpg",
    vendorCount: 11,
  },
  {
    slug: "anchors",
    name: "Anchors",
    shortName: "Anchors",
    group: "optional",
    description:
      "Charismatic bilingual hosts for sangeet games, receptions, and corporate galas.",
    iconName: "Mic",
    startingFrom: 15000,
    image: "/images/orchestra-live.jpg",
    vendorCount: 19,
  },
  {
    slug: "photo-booths",
    name: "Photo Booths",
    shortName: "Photo Booths",
    group: "optional",
    description:
      "360-degree spin booths, vintage floral mirror booths, and instant polaroid stations.",
    iconName: "Aperture",
    startingFrom: 14000,
    image: "/images/photography-couple.jpg",
    vendorCount: 14,
  },
  {
    slug: "other-performers",
    name: "Other Performers",
    shortName: "Other Performers",
    group: "optional",
    description:
      "Caricature artists, tarot readers, bangle makers, and interactive carnival stalls.",
    iconName: "Stars",
    startingFrom: 10000,
    image: "/images/mehndi-hands.jpg",
    vendorCount: 12,
  },
];

export const ESSENTIAL_CATEGORIES = SERVICE_CATEGORIES.filter(
  (c) => c.group === "essential",
);
export const OPTIONAL_CATEGORIES = SERVICE_CATEGORIES.filter(
  (c) => c.group === "optional",
);
export const SPECIALIZED_CATEGORIES = SERVICE_CATEGORIES.filter(
  (c) => c.group === "specialized",
);

export function getCategoryBySlug(slug: string): ServiceCategory | undefined {
  return SERVICE_CATEGORIES.find((c) => c.slug === slug);
}
