import { EventTaxonomyBranch } from "../types";

export const BRAND_CONFIG = {
  name: "UTSAVLY",
  tagline: "Every Celebration Begins With a Plan.",
  city: "Hyderabad",
  supportEmail: "concierge@utsavly.in",
  supportPhone: "+91 40 6819 4200",
  demoNotice: "Interactive Prototype — Sample Hyderabad Marketplace Data",
} as const;

export const HYDERABAD_LOCALITIES = [
  "Uppal, Hyderabad",
  "Banjara Hills, Hyderabad",
  "Jubilee Hills, Hyderabad",
  "Madhapur, Hyderabad",
  "Gachibowli, Hyderabad",
  "Secunderabad, Hyderabad",
  "Kompally, Hyderabad",
  "LB Nagar, Hyderabad",
  "Kondapur, Hyderabad",
  "Shamshabad, Hyderabad",
  "Kukatpally, Hyderabad",
  "Film Nagar, Hyderabad",
] as const;

export { occasionTypes as EVENT_TYPES } from "@utsavly/shared";

export const EVENT_TAXONOMY: EventTaxonomyBranch[] = [
  {
    code: "5.1",
    title: "Wedding & Marriage Celebrations",
    description:
      "Multi-ceremony parent & sub-event workflows across days and venues.",
    subtypes: [
      "Wedding",
      "Engagement",
      "Haldi",
      "Mehndi",
      "Sangeet",
      "Reception",
      "Pre-wedding",
      "Anniversary",
    ],
    accent: "var(--color-wine)",
  },
  {
    code: "5.2",
    title: "Pregnancy, Maternity & Newborn",
    description:
      "Intimate family blessings, floral backdrops, and pure-veg hospitality.",
    subtypes: [
      "Baby Shower",
      "Naming Ceremony",
      "Seemantham",
      "Blessing Ceremonies",
    ],
    accent: "var(--color-marigold)",
  },
  {
    code: "5.3",
    title: "Birthday & Personal Celebrations",
    description:
      "Milestone birthdays, Griha Pravesham, reunions, and private dinners.",
    subtypes: [
      "Birthday Parties",
      "Housewarming",
      "Retirement",
      "Reunion",
      "Farewell",
    ],
    accent: "var(--color-shell)",
  },
  {
    code: "5.4",
    title: "Traditional, Cultural & Religious",
    description:
      "Pujas, Upanayanam, Diwali, Holi, and regional heritage rituals.",
    subtypes: [
      "Religious Pujas",
      "Diwali / Holi / Christmas",
      "Upanayanam",
      "Regional Rites",
    ],
    accent: "var(--color-wine)",
  },
  {
    code: "5.5",
    title: "Family & Life-Stage Events",
    description:
      "First haircut (Mundan), graduations, and cherished family milestones.",
    subtypes: [
      "First Haircut / Mundan",
      "Achievements",
      "Graduation / Convocation",
      "Baby Milestones",
    ],
    accent: "var(--color-marigold)",
  },
  {
    code: "5.6",
    title: "Social & Private Events",
    description:
      "At-home soirées, themed surprise parties, and intimate lounges.",
    subtypes: [
      "Home Parties",
      "Themed Events",
      "Surprise Parties",
      "Private Lounges",
    ],
    accent: "var(--color-shell)",
  },
  {
    code: "5.7",
    title: "Educational & Institutional",
    description: "Campus fests, alumni galas, sports days, and workshops.",
    subtypes: [
      "School / College Events",
      "Sports Days",
      "Alumni Meets",
      "Workshops",
    ],
    accent: "var(--color-wine)",
  },
  {
    code: "5.8",
    title: "Corporate & Professional",
    description:
      "Conferences, product launches, office inaugurations, and annual days.",
    subtypes: [
      "Conferences",
      "Product Launches",
      "Business Inaugurations",
      "Company Celebrations",
    ],
    accent: "var(--color-wine)",
  },
  {
    code: "5.9",
    title: "Entertainment & Public Events",
    description:
      "Live concerts, comedy nights, craft exhibitions, theater, and fairs.",
    subtypes: [
      "Concerts",
      "Comedy Shows",
      "Exhibitions",
      "Theater",
      "Fairs & Charity",
    ],
    accent: "var(--color-marigold)",
  },
  {
    code: "5.10",
    title: "Public Event Discovery & Ticketing",
    description:
      "Direct consumer discovery, interactive seat maps, and QR e-tickets.",
    subtypes: [
      "Ticketed Shows",
      "VIP & Early-Bird Passes",
      "QR Entry & Livestreams",
    ],
    accent: "var(--color-wine)",
  },
];
