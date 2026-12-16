export interface TripHighlight {
  title: string;
  description: string;
  iconType: "beach" | "culture" | "views" | "adventure" | string;
}

export interface TripData {
  slug: string;
  name: string;
  title: string;
  location: string;
  description: string;
  duration: string;
  bestFor: string;
  rating: string;
  image: string;
  highlights: TripHighlight[];
}

export const TRIPS_DATABASE: Record<string, Partial<TripData>> = {};

export function getTripData(slug: string): TripData | null {
  const normalizedSlug = slug.toLowerCase().replace(/[^a-z0-9]/g, "");
  const matchedKey = Object.keys(TRIPS_DATABASE).find(
    (key) => normalizedSlug.includes(key) || key.includes(normalizedSlug)
  );

  if (!matchedKey) {
    return null;
  }

  const found = TRIPS_DATABASE[matchedKey];
  return {
    slug: found.slug || slug,
    name: found.name || "",
    title: found.title || "",
    location: found.location || "",
    description: found.description || "",
    duration: found.duration || "",
    bestFor: found.bestFor || "",
    rating: found.rating || "",
    image: found.image || "",
    highlights: found.highlights || [],
  };
}
