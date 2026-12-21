export interface CinematicScene {
  id: string;
  label: string;
  title: string;
  subtitle: string;
  accentHex: string;
  /** Local production video paths (dropped into public/videos/). */
  mp4Src: string;
  webmSrc: string;
  /** Local high-resolution poster fallback shown before video loads or when video files are not yet present. */
  posterSrc: string;
  /** Production AI video generation prompt specification for studio rendering. */
  generationPrompt: string;
}

export const CINEMATIC_HERO_SCENES: CinematicScene[] = [
  {
    id: "luxury-wedding",
    label: "Luxury Weddings",
    title: "Grand Courtyard Celebrations",
    subtitle: "Hand-woven jasmine canopies & golden-hour pheras",
    accentHex: "#C6A36A",
    mp4Src: "/videos/scene-luxury-wedding.mp4",
    webmSrc: "/videos/scene-luxury-wedding.webm",
    posterSrc: "/images/hero-celebration.jpg",
    generationPrompt:
      "Slow-motion cinematic dolly push through a candlelit luxury Indian wedding courtyard at twilight, thousands of marigold and jasmine floral garlands swaying gently, warm champagne gold chandelier light, ARRI Alexa commercial film grain, seamless loop.",
  },
  {
    id: "concerts-festivals",
    label: "Concerts & Festivals",
    title: "Live Stages & Electric Evenings",
    subtitle: "Arena-grade sound, lighting & headliner energy",
    accentHex: "#D48789",
    mp4Src: "/videos/scene-concert-festival.mp4",
    webmSrc: "/videos/scene-concert-festival.webm",
    posterSrc: "/images/concert-stage-wide.jpg",
    generationPrompt:
      "Sweeping crane shot over an outdoor evening music festival and live concert stage, volumetric electric violet and coral stage beams cutting through atmospheric haze, crowd silhouettes in slow motion, seamless continuous loop.",
  },
  {
    id: "corporate-galas",
    label: "Corporate Galas",
    title: "Architectural Summits & Launches",
    subtitle: "Keynote stages, executive dining & precision production",
    accentHex: "#35C9B2",
    mp4Src: "/videos/scene-corporate-gala.mp4",
    webmSrc: "/videos/scene-corporate-gala.webm",
    posterSrc: "/images/corporate-gala.jpg",
    generationPrompt:
      "Smooth Steadicam glide inside a glass architectural convention hall during an evening corporate gala, keynote stage glowing in warm amber and teal accents, candlelit tables in foreground shallow depth of field, seamless loop.",
  },
  {
    id: "cultural-festivals",
    label: "Cultural Celebrations",
    title: "Heritage & Festive Traditions",
    subtitle: "Diya courtyards, classical dance & living color",
    accentHex: "#FF6B61",
    mp4Src: "/videos/scene-cultural-festival.mp4",
    webmSrc: "/videos/scene-cultural-festival.webm",
    posterSrc: "/images/cultural-festival.jpg",
    generationPrompt:
      "Slow-motion orbital camera around a heritage sandstone courtyard lit by brass oil lamps at dusk, billowing coral and gold silk drapes, classical dancers and marigold petals drifting through warm twilight, seamless loop.",
  },
  {
    id: "private-soirees",
    label: "Private Soirées",
    title: "Intimate Rooftop Evenings",
    subtitle: "Candlelit long tables & skyline hospitality",
    accentHex: "#FFB84D",
    mp4Src: "/videos/scene-private-soiree.mp4",
    webmSrc: "/videos/scene-private-soiree.webm",
    posterSrc: "/images/private-soiree.jpg",
    generationPrompt:
      "Slow tracking shot along a candlelit rooftop dinner table overlooking a shimmering city skyline at night, crystal glasses catching warm Edison bulb reflections, lush orchids and teal pool shimmer, seamless loop.",
  },
  {
    id: "venues-experiences",
    label: "Venues & Experiences",
    title: "Curated Architecture & Floral Craft",
    subtitle: "Bespoke mandaps, glasshouses & artisanal environments",
    accentHex: "#9B6CFF",
    mp4Src: "/videos/scene-luxury-venue.mp4",
    webmSrc: "/videos/scene-luxury-venue.webm",
    posterSrc: "/images/decor-mandap.jpg",
    generationPrompt:
      "Cinematic slow-motion reveal of a grand botanical conservatory and floral architectural installation at dusk, warm amber chandeliers reflecting across polished stone floors, rich editorial color grading, seamless loop.",
  },
];
