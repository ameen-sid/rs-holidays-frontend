"use client";

import React, { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { getPackageBySlug, PackageData } from "@/src/data/packagesData";
import { packagesApi, BackendPackage } from "@/src/services/api";
import PackageDetailView from "@/src/components/package-detail-view";

function mapBackendToPackageData(
  b: BackendPackage,
  originalSlug: string
): PackageData {
  let itineraryList: any[] = [];
  try {
    const rawItenary = b.itenary || b.itenaries || "[]";
    const parsed = JSON.parse(rawItenary);
    if (Array.isArray(parsed)) itineraryList = parsed;
  } catch {
    itineraryList = [
      {
        day: "Day 1",
        title: `${b.fromPlace} to ${b.toPlace}`,
        description:
          b.itenary ||
          b.itenaries ||
          b.packageDescription ||
          b.overview ||
          "",
      },
    ];
  }

  let detailsList: string[] = [];
  try {
    const parsed = JSON.parse(b.importantDetails);
    if (Array.isArray(parsed)) detailsList = parsed;
    else if (b.importantDetails) detailsList = [b.importantDetails];
  } catch {
    detailsList = b.importantDetails
      ? b.importantDetails.split("\n").filter(Boolean)
      : [];
  }

  return {
    id: b.id,
    slug: originalSlug,
    title: b.packageName,
    fullName: `${b.packageName} (${b.fromPlace} to ${b.toPlace})`,
    state: b.toPlace,
    duration: b.totalDuration || `${b.totalDays} Days / ${b.totalNights} Nights`,
    price: String(b.price),
    image: "/images/kheerganga-trek.png",
    video: b.packageVideo || undefined,
    rating: String(b.ratings || "4.8"),
    reviews: "150+",
    bestFor: b.activities || "Trekking, Nature, Camping",
    itinerary: itineraryList,
    importantDetails:
      detailsList.length > 0
        ? detailsList
        : [
            b.includedInPackage ||
              "Included: Transfers, stays, and guided support",
            `Available seats: ${b.availableSeats || b.totalSeats}`,
          ],
  };
}

export default function PackageDetailPage() {
  const params = useParams();
  const slug = (params?.slug as string) || "kheerganga-trek";
  const [pkg, setPkg] = useState<PackageData>(() => getPackageBySlug(slug));

  useEffect(() => {
    const match = slug.match(/(?:^|-)(\d+)$/);
    if (match && match[1]) {
      const packageId = Number(match[1]);
      packagesApi
        .getById(packageId)
        .then((res) => {
          if (res.success && res.data) {
            setPkg(mapBackendToPackageData(res.data, slug));
          }
        })
        .catch(() => {
          setPkg(getPackageBySlug(slug));
        });
    } else {
      setPkg(getPackageBySlug(slug));
    }
  }, [slug]);

  return <PackageDetailView pkg={pkg} />;
}
