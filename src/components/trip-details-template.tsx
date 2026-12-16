"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { getTripData, TripData } from "@/src/types/tripsData";
import { PackageData } from "@/src/data/packagesData";
import PackageDetailView from "@/src/components/package-detail-view";

function formatLocationLabel(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .replace(/\bUae\b/g, "UAE");
}

function tripToPackageData(trip: TripData): PackageData {
  const itinerary = (trip.highlights || []).map((h, i) => ({
    day: `Day ${i + 1}`,
    title: h.title,
    description: h.description,
  }));

  const ratingParts = trip.rating.match(/([\d.]+)\s*(?:\(([^)]+)\))?/);
  const ratingValue = ratingParts?.[1] || "";
  const reviewsValue = ratingParts?.[2] || "";

  return {
    id: 0,
    slug: trip.slug,
    title: trip.title,
    fullName: trip.title,
    state: formatLocationLabel(trip.location),
    duration: trip.duration,
    price: "",
    image: trip.image,
    rating: ratingValue,
    reviews: reviewsValue,
    bestFor: trip.bestFor,
    itinerary,
    importantDetails: [],
  };
}

interface TripDetailsTemplateProps {
  slug: string;
}

export default function TripDetailsTemplate({ slug }: TripDetailsTemplateProps) {
  const trip = useMemo(() => getTripData(slug), [slug]);
  const pkg = useMemo(() => (trip ? tripToPackageData(trip) : null), [trip]);

  if (!trip || !pkg) {
    return (
      <div className="container py-5 text-center" style={{ minHeight: "60vh", paddingTop: "140px" }}>
        <h2 className="fw-bold mb-3">Trip Not Found</h2>
        <p className="text-muted mb-4">This destination is not available at the moment.</p>
        <Link href="/packages" className="btn btn-danger rounded-pill px-4">
          Browse Packages
        </Link>
      </div>
    );
  }

  return (
    <PackageDetailView
      pkg={pkg}
      description={trip.description}
      backHref="/packages"
      backLabel="Back to All Packages"
    />
  );
}
