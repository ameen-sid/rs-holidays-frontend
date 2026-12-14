"use client";

import React, { useEffect, useState } from "react";
import ReusableTripsCarousel from "./reusable-trips-carousel";
import { packagesApi } from "../services/api";
import { getPackageImage } from "../utils/packageImage";

export interface CarouselTrip {
  id: number;
  title: string;
  price: string;
  image: string;
  state?: string;
  slug?: string;
}

interface Props {
  fallbackTrips: CarouselTrip[];
  category: "domestic" | "international" | "romantic" | "luxury";
  bannerTitle: string;
  bannerSubtitle: string;
  bannerVideo: string;
  bannerClass: string;
  currencySymbol?: string;
  autoScrollSpeed?: number;
}

export default function LiveCategoryCarousel({
  fallbackTrips,
  category,
  bannerTitle,
  bannerSubtitle,
  bannerVideo,
  bannerClass,
  currencySymbol = "₹",
  autoScrollSpeed = 4000,
}: Props) {
  const [trips, setTrips] = useState<CarouselTrip[]>(fallbackTrips);

  useEffect(() => {
    const query: any = { limit: 100 };
    if (category === "domestic") query.isDomestic = true;
    else if (category === "international") query.isDomestic = false;
    else if (category === "romantic") query.isRomantic = true;
    else if (category === "luxury") query.isLuxury = true;

    packagesApi
      .getAll(query)
      .then((res) => {
        if (res.success && Array.isArray(res.data) && res.data.length > 0) {
          const liveTrips: CarouselTrip[] = res.data.map((pkg) => ({
            id: pkg.id,
            title: pkg.packageName,
            state:
              category === "international"
                ? pkg.country || pkg.state || "International"
                : pkg.state || pkg.toPlace || "India",
            price: Number(pkg.price ?? pkg.prices ?? 15000).toLocaleString("en-IN"),
            image: getPackageImage(pkg),
            slug: `${pkg.packageName
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, "-")
              .replace(/(^-|-$)/g, "")}-${pkg.id}`,
          }));
          setTrips(liveTrips);
        }
      })
      .catch(() => {
        // Keep fallbackTrips if backend is offline
      });
  }, [category]);

  return (
    <ReusableTripsCarousel
      trips={trips}
      bannerTitle={bannerTitle}
      bannerSubtitle={bannerSubtitle}
      bannerVideo={bannerVideo}
      bannerClass={bannerClass}
      currencySymbol={currencySymbol}
      autoScrollSpeed={autoScrollSpeed}
    />
  );
}
