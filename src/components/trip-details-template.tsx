"use client";

import React, { useMemo } from "react";
import { getTripData, TripData } from "@/src/types/tripsData";
import { PackageData } from "@/src/data/packagesData";
import PackageDetailView from "@/src/components/package-detail-view";

const INTERNATIONAL_PRICES: Record<string, string> = {
  bali: "45,800",
  dubai: "54,499",
  thailand: "32,499",
  singapore: "49,999",
  vietnam: "38,499",
  maldives: "79,499",
  europe: "1,24,999",
  kazakhstan: "44,999",
  bhutan: "29,999",
  malaysia: "36,999",
  newzealand: "89,999",
};

function formatLocationLabel(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .replace(/\bUae\b/g, "UAE");
}

function tripToPackageData(trip: TripData): PackageData {
  const normalizedKey = trip.slug.toLowerCase().replace(/[^a-z0-9]/g, "");
  const matchedPriceKey = Object.keys(INTERNATIONAL_PRICES).find(
    (k) => normalizedKey.includes(k) || k.includes(normalizedKey)
  );
  const price = matchedPriceKey ? INTERNATIONAL_PRICES[matchedPriceKey] : "44,999";

  const itinerary = [
    {
      day: "Day 1",
      title: `Arrival in ${trip.name}`,
      description: `Arrive in ${trip.name} and transfer smoothly to your handpicked hotel. Enjoy a relaxed evening exploring local cafes, markets, and iconic waterfront views.`,
    },
    ...(trip.highlights || []).map((h, i) => ({
      day: `Day ${i + 2}`,
      title: h.title,
      description: h.description,
    })),
    {
      day: `Day ${(trip.highlights?.length || 0) + 2}`,
      title: `Departure from ${trip.name}`,
      description: `Enjoy a leisurely breakfast at the hotel, pick up last-minute souvenirs, and proceed to the airport for your return flight with unforgettable memories.`,
    },
  ];

  const ratingParts = trip.rating.match(/([\d.]+)\s*(?:\(([^)]+)\))?/);
  const ratingValue = ratingParts?.[1] || "4.8";
  const reviewsValue = ratingParts?.[2] || "120+";

  return {
    id: 0,
    slug: trip.slug,
    title: trip.title,
    fullName: `${trip.title} (Delhi to ${formatLocationLabel(trip.location)})`,
    state: formatLocationLabel(trip.location),
    duration: trip.duration,
    price,
    image: trip.image,
    rating: ratingValue,
    reviews: reviewsValue,
    bestFor: trip.bestFor,
    itinerary,
    importantDetails: [
      "Any modifications to the itinerary are subject to availability.",
      "Passport must be valid for at least 6 months from date of travel.",
      "Hotel check-in and check-out timings are subject to property policies.",
      "Visa assistance, airport transfers, and 24/7 trip support included.",
    ],
  };
}

interface TripDetailsTemplateProps {
  slug: string;
}

export default function TripDetailsTemplate({ slug }: TripDetailsTemplateProps) {
  const trip = useMemo(() => getTripData(slug), [slug]);
  const pkg = useMemo(() => tripToPackageData(trip), [trip]);

  return (
    <PackageDetailView
      pkg={pkg}
      description={trip.description}
      backHref="/packages"
      backLabel="Back to All Packages"
    />
  );
}
