"use client";

import React, { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { PackageData } from "@/src/data/packagesData";
import { packagesApi, BackendPackage } from "@/src/services/api";
import { getPackageImage } from "@/src/utils/packageImage";
import PackageDetailView from "@/src/components/package-detail-view";

function parseStringArray(raw?: string): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed.map(String).filter(Boolean);
    return [String(parsed)].filter(Boolean);
  } catch {
    return raw.split("\n").map((s) => s.trim()).filter(Boolean);
  }
}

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
    const fallbackText = b.itenary || b.itenaries || b.packageDescription || b.overview || "";
    if (fallbackText) {
      itineraryList = [
        {
          day: "Day 1",
          title: `${b.fromPlace} to ${b.toPlace}`,
          description: fallbackText,
        },
      ];
    }
  }

  const detailsList = parseStringArray(b.importantDetails);
  const inclusionsList = parseStringArray(b.inclusions || b.includedInPackage);
  const exclusionsList = parseStringArray(b.exclusions);

  return {
    id: b.id,
    slug: originalSlug,
    title: b.packageName,
    fullName: `${b.packageName} (${b.fromPlace} to ${b.toPlace})`,
    state: b.toPlace || b.state || "",
    duration: b.totalDuration || `${b.totalDays} Days / ${b.totalNights} Nights`,
    price: String(b.price ?? b.prices ?? 0),
    image: getPackageImage(b),
    video: b.packageVideo || undefined,
    rating: b.ratings ? String(b.ratings) : "",
    reviews: "",
    bestFor: b.activities || "",
    itinerary: itineraryList,
    importantDetails: detailsList,
    inclusions: inclusionsList,
    exclusions: exclusionsList,
  };
}

export default function PackageDetailPage() {
  const params = useParams();
  const slug = (params?.slug as string) || "";
  const [pkg, setPkg] = useState<PackageData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const match = slug.match(/(?:^|-)(\d+)$/);
    if (match && match[1]) {
      const packageId = Number(match[1]);
      setLoading(true);
      packagesApi
        .getById(packageId)
        .then((res) => {
          if (res.success && res.data) {
            setPkg(mapBackendToPackageData(res.data, slug));
          } else {
            setPkg(null);
          }
        })
        .catch(() => {
          setPkg(null);
        })
        .finally(() => setLoading(false));
    } else {
      setPkg(null);
      setLoading(false);
    }
  }, [slug]);

  if (loading) {
    return (
      <div className="container py-5 text-center" style={{ minHeight: "60vh", paddingTop: "140px" }}>
        <div className="spinner-border text-danger mb-3" role="status" />
        <p className="text-muted">Loading package details...</p>
      </div>
    );
  }

  if (!pkg) {
    return (
      <div className="container py-5 text-center" style={{ minHeight: "60vh", paddingTop: "140px" }}>
        <h2 className="fw-bold mb-3">Package Not Found</h2>
        <p className="text-muted mb-4">This package is not available at the moment.</p>
        <Link href="/packages" className="btn btn-danger rounded-pill px-4">
          Browse Packages
        </Link>
      </div>
    );
  }

  return <PackageDetailView pkg={pkg} />;
}
