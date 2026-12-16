export interface ItineraryDay {
  day: string;
  title: string;
  description: string;
}

export interface PackageData {
  id: number;
  slug: string;
  title: string;
  fullName: string;
  state: string;
  duration: string;
  price: string;
  image: string;
  video?: string;
  rating: string;
  reviews: string;
  bestFor: string;
  itinerary: ItineraryDay[];
  importantDetails: string[];
  inclusions?: string[];
  exclusions?: string[];
  isDevine?: boolean;
  isDomestic?: boolean;
  isLuxury?: boolean;
  isRomantic?: boolean;
  isHeritage?: boolean;
  isLastMinute?: boolean;
}

export const ALL_PACKAGES: PackageData[] = [];

export function getPackageBySlug(slug: string): PackageData | undefined {
  const normalized = slug.toLowerCase().replace(/[^a-z0-9]/g, "");
  return ALL_PACKAGES.find(
    (p) =>
      p.slug.replace(/[^a-z0-9]/g, "") === normalized ||
      normalized.includes(p.slug.replace(/[^a-z0-9]/g, "")) ||
      p.slug.replace(/[^a-z0-9]/g, "").includes(normalized)
  );
}
