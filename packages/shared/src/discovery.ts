export interface Listing {
  id: string;
  name: string;
  category: string;
  secondaryCategories?: string[];
  locality: string;
  startingPrice: number;
  priceUnit: string;
  rating: number;
  verified: boolean;
  verificationStatus: string;
  tagline: string;
  description: string;
  coverImage: string;
  gallery: string[];
  packages: {
    id: string;
    name: string;
    price: number;
    unit: string;
    summary: string;
    deliverables: string[];
    popular?: boolean;
  }[];
  additionalCharges: string[];
  facilities?: string[];
  responseTime: string;
  capacity?: { min: number; max: number };
  availability: {
    status: string;
    availableDates: string[];
    blockedDates: string[];
  };
}
export function projectListing({
  id,
  name,
  category,
  secondaryCategories,
  locality,
  startingPrice,
  priceUnit,
  rating,
  verified,
  verificationStatus,
  tagline,
  description,
  coverImage,
  gallery,
  packages,
  additionalCharges,
  facilities,
  responseTime,
  capacity,
  availability,
}: Listing) {
  return {
    id,
    name,
    category,
    secondaryCategories,
    locality,
    startingPrice,
    priceUnit,
    rating,
    verified,
    verificationStatus,
    tagline,
    description,
    coverImage,
    gallery,
    packages: packages.map(
      ({ id, name, price, unit, summary, deliverables, popular }) => ({
        id,
        name,
        price,
        unit,
        summary,
        deliverables,
        popular,
      }),
    ),
    additionalCharges,
    facilities,
    responseTime,
    capacity,
    availability,
  };
}
export interface Discovery {
  category?: string;
  location?: string;
  q?: string;
  guests?: number;
  budget?: number;
  date?: string;
  available?: boolean;
  rating?: number;
  verified?: boolean;
}
export function estimate(v: Listing, guests = 1) {
  return v.startingPrice * (v.priceUnit === "per plate" ? guests || 1 : 1);
}
export function matchesDiscovery(v: Listing, f: Discovery) {
  if (v.verificationStatus !== "approved") return false;
  if (
    f.category &&
    f.category !== "all" &&
    v.category !== f.category &&
    !v.secondaryCategories?.includes(f.category)
  )
    return false;
  if (f.location && f.location !== v.locality) return false;
  if (
    f.guests &&
    v.capacity &&
    (v.capacity.max < f.guests || v.capacity.min > f.guests)
  )
    return false;
  if (f.date && v.availability.blockedDates.includes(f.date)) return false;
  if (
    f.available &&
    (f.date
      ? !v.availability.availableDates.includes(f.date)
      : v.availability.status !== "Available")
  )
    return false;
  if (f.budget && estimate(v, f.guests) > f.budget) return false;
  if ((f.rating && v.rating < f.rating) || (f.verified && !v.verified))
    return false;
  const query = f.q?.trim().toLowerCase();
  return (
    !query ||
    [
      v.name,
      v.category.replaceAll("-", " "),
      v.locality,
      v.tagline,
      v.description,
    ].some((value) => value.toLowerCase().includes(query))
  );
}

export async function getDirectory(
  base: string,
  signal: AbortSignal,
): Promise<{
  categories: { slug: string; name: string }[];
  listings: Listing[];
}> {
  const response = await fetch(base.replace(/\/$/, "") + "/directory", {
    signal,
  });
  if (!response.ok) throw new Error("Directory unavailable");
  const data = await response.json();
  if (
    !Array.isArray(data.categories) ||
    !Array.isArray(data.listings) ||
    !data.listings.every((v: Listing) => v.verificationStatus === "approved")
  )
    throw new Error("Invalid directory");
  return data;
}
