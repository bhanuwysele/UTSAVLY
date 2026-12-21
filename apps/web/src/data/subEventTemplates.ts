import { CategorySlug } from "../types";

export interface SubEventTemplate {
  name: string;
  description: string;
  defaultTimeSlot: string;
  recommendedCategories: CategorySlug[];
  livestreamRecommended: boolean;
  checklistDefaults: string[];
}

export const SUB_EVENT_RECOMMENDATIONS: Record<string, SubEventTemplate> = {
  Haldi: {
    name: "Haldi",
    description:
      "Vibrant daytime marigold & turmeric ceremony with family seating and candid reels.",
    defaultTimeSlot: "09:30 AM – 01:00 PM",
    recommendedCategories: [
      "farmhouses",
      "decorations",
      "photography",
      "catering",
      "event-content-creators",
    ],
    livestreamRecommended: false,
    checklistDefaults: [
      "Confirm marigold & brass urli decor moodboard",
      "Arrange turmeric platters, floral showers & seating cushions",
    ],
  },
  Mehndi: {
    name: "Mehndi",
    description:
      "Bridal & guest organic henna session paired with light snacks and acoustic music.",
    defaultTimeSlot: "04:00 PM – 08:00 PM",
    recommendedCategories: [
      "mehndi-designers",
      "banquet-halls",
      "decorations",
      "catering",
      "candid-bts-creators",
    ],
    livestreamRecommended: false,
    checklistDefaults: [
      "Confirm bridal henna portrait design & organic cone count",
      "Book guest mehndi artist team based on female guest count",
    ],
  },
  Sangeet: {
    name: "Sangeet",
    description:
      "High-energy music, choreographed family dances, stage lighting, and late-night feast.",
    defaultTimeSlot: "07:00 PM – 11:30 PM",
    recommendedCategories: [
      "djs",
      "dancers",
      "live-bands",
      "anchors",
      "equipment-rentals",
      "decorations",
      "catering",
      "celebrity-appearances",
    ],
    livestreamRecommended: false,
    checklistDefaults: [
      "Finalize Sangeet stage truss, LED screen & DJ sound rig",
      "Schedule family choreography rehearsal & anchor script",
    ],
  },
  "Wedding Ceremony": {
    name: "Wedding Ceremony",
    description:
      "Sacred Muhurtham rituals, floral mandap, traditional Nadaswaram, photography & banquet lunch.",
    defaultTimeSlot: "07:00 AM – 02:30 PM",
    recommendedCategories: [
      "function-halls",
      "decorations",
      "photography",
      "videography",
      "catering",
      "makeup-artists",
      "traditional-band-baraat",
    ],
    livestreamRecommended: true,
    checklistDefaults: [
      "Lock Muhurtham hall slot & mandap handover timing",
      "Finalize pure-veg Sadhya / Hyderabadi lunch per-plate count",
      "Confirm bridal makeup & Kanjeevaram draping call time",
    ],
  },
  Reception: {
    name: "Reception",
    description:
      "Grand evening gala with couple stage, live orchestra, gourmet buffet & guest portraits.",
    defaultTimeSlot: "07:00 PM – 11:00 PM",
    recommendedCategories: [
      "banquet-halls",
      "convention-halls",
      "decorations",
      "catering",
      "orchestra",
      "photography",
      "makeup-artists",
    ],
    livestreamRecommended: true,
    checklistDefaults: [
      "Approve reception stage backdrop & couple seating",
      "Coordinate live orchestra entry medley & photo booth",
    ],
  },
  Engagement: {
    name: "Engagement",
    description:
      "Ring exchange ceremony with pastel floral stage, candid portraits & family dinner.",
    defaultTimeSlot: "05:30 PM – 09:30 PM",
    recommendedCategories: [
      "banquet-halls",
      "decorations",
      "photography",
      "catering",
      "makeup-artists",
      "costume-designers",
    ],
    livestreamRecommended: true,
    checklistDefaults: [
      "Coordinate couple outfits & ring platter florals",
      "Confirm banquet dinner menu & seating layout",
    ],
  },
  Birthday: {
    name: "Birthday Celebration",
    description:
      "Themed decor, custom cake, kids or evening entertainment, dinner & candid coverage.",
    defaultTimeSlot: "06:30 PM – 10:30 PM",
    recommendedCategories: [
      "banquet-halls",
      "farmhouses",
      "decorations",
      "catering",
      "photography",
      "djs",
      "magic-shows",
      "anchors",
      "miscellaneous-services",
    ],
    livestreamRecommended: false,
    checklistDefaults: [
      "Choose theme backdrop & custom tiered cake flavor",
      "Book entertainment (DJ / Magician / Anchor) & return gifts",
    ],
  },
  "Cradle Ceremony": {
    name: "Cradle Ceremony",
    description:
      "Auspicious cradle floral styling, traditional lunch, family portraits & Nadaswaram welcome.",
    defaultTimeSlot: "10:00 AM – 02:30 PM",
    recommendedCategories: [
      "function-halls",
      "decorations",
      "themed-miniature-setup",
      "photography",
      "catering",
      "makeup-artists",
      "equipment-rentals",
      "traditional-band-baraat",
    ],
    livestreamRecommended: true,
    checklistDefaults: [
      "Confirm jasmine cradle floral canopy & seating chairs",
      "Finalize traditional South Indian lunch & return gifts",
    ],
  },
};

export function getRecommendedCategoriesForSubEvent(
  subEventName: string,
): CategorySlug[] {
  const exact = SUB_EVENT_RECOMMENDATIONS[subEventName];
  if (exact) return exact.recommendedCategories;
  const lower = subEventName.toLowerCase();
  if (lower.includes("haldi"))
    return SUB_EVENT_RECOMMENDATIONS.Haldi.recommendedCategories;
  if (lower.includes("mehndi"))
    return SUB_EVENT_RECOMMENDATIONS.Mehndi.recommendedCategories;
  if (lower.includes("sangeet"))
    return SUB_EVENT_RECOMMENDATIONS.Sangeet.recommendedCategories;
  if (lower.includes("reception"))
    return SUB_EVENT_RECOMMENDATIONS.Reception.recommendedCategories;
  if (lower.includes("wedding") || lower.includes("muhurtham"))
    return SUB_EVENT_RECOMMENDATIONS["Wedding Ceremony"].recommendedCategories;
  if (lower.includes("cradle") || lower.includes("naming"))
    return SUB_EVENT_RECOMMENDATIONS["Cradle Ceremony"].recommendedCategories;
  if (lower.includes("birthday"))
    return SUB_EVENT_RECOMMENDATIONS.Birthday.recommendedCategories;
  return [
    "function-halls",
    "decorations",
    "catering",
    "photography",
    "makeup-artists",
  ];
}

export const INVITATION_TEMPLATE_LIBRARY = [
  {
    group: "Wedding & Marriage Celebrations",
    occasions: [
      "Engagement",
      "Haldi",
      "Mehndi",
      "Sangeet",
      "Wedding Ceremony",
      "Reception",
      "Pre-Wedding Function",
      "Anniversary",
    ],
  },
  {
    group: "Birthday & Personal Celebrations",
    occasions: [
      "Birthday",
      "Milestone Birthday",
      "House Party",
      "Family Gathering",
      "Reunion",
    ],
  },
  {
    group: "Baby & Family Celebrations",
    occasions: [
      "Baby Shower",
      "Seemantham",
      "Cradle Ceremony",
      "Naming Ceremony",
      "Welcome Baby",
      "First Birthday",
      "First Haircut Ceremony",
    ],
  },
  {
    group: "Traditional & Cultural Ceremonies",
    occasions: [
      "Housewarming / Griha Pravesh",
      "Bhoomi Pooja",
      "Religious Ceremony",
      "Festival Celebration",
      "Upanayanam",
      "Half Saree Function",
      "Dhoti Ceremony",
    ],
  },
  {
    group: "Corporate, Educational & Custom",
    occasions: [
      "Graduation / Convocation",
      "School or College Event",
      "Corporate Event",
      "Product Launch",
      "Conference",
      "Farewell",
    ],
  },
] as const;
