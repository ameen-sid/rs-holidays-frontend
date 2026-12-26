"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { packagesApi, BackendPackage } from "@/src/services/api";
import { getPackageImage } from "@/src/utils/packageImage";
import { PackageData } from "@/src/data/packagesData";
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

function makePkgSlug(pkg: BackendPackage): string {
  return `${pkg.packageName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")}-${pkg.id}`;
}

function mapLivePackage(b: BackendPackage, slug: string): PackageData {
  let itineraryList: { day: string; title: string; description: string }[] = [];
  try {
    const raw = b.itenary || b.itenaries || "[]";
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      itineraryList = parsed.map((item: { day?: string; title?: string; description?: string; details?: string }, idx: number) => ({
        day: item.day || `Day ${idx + 1}`,
        title: item.title || `Day ${idx + 1}`,
        description: item.description || item.details || "",
      }));
    }
  } catch {
    const fallbackText = b.itenary || b.itenaries || b.overview || "";
    if (fallbackText) {
      itineraryList = [{ day: "Day 1", title: `${b.fromPlace} to ${b.toPlace}`, description: fallbackText }];
    }
  }

  return {
    id: b.id,
    slug,
    title: b.packageName,
    fullName: `${b.packageName} (${b.fromPlace} to ${b.toPlace})`,
    state: b.toPlace || b.state || "",
    duration: b.totalDuration || `${b.totalDays} Days / ${b.totalNights} Nights`,
    price: String(b.prices ?? b.price ?? 0),
    image: getPackageImage(b),
    video: b.packageVideo || b.video || undefined,
    rating: b.ratings ? String(b.ratings) : "",
    reviews: "",
    bestFor: b.activities || "",
    itinerary: itineraryList,
    importantDetails: parseStringArray(b.importantDetails),
    inclusions: parseStringArray(b.inclusions),
    exclusions: parseStringArray(b.exclusions),
  };
}

interface TripDetailsTemplateProps {
  slug: string;
}

export default function TripDetailsTemplate({ slug }: TripDetailsTemplateProps) {
  const router = useRouter();
  const [pkg, setPkg] = useState<PackageData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let active = true;
    async function resolveLivePackage() {
      try {
        const idMatch = slug.match(/(?:^|-)(\d+)$/);
        if (idMatch && idMatch[1]) {
          const res = await packagesApi.getById(Number(idMatch[1]));
          if (active && res.success && res.data) {
            setPkg(mapLivePackage(res.data, slug));
            return;
          }
        }

        const searchTerm = decodeURIComponent(slug).replace(/-/g, " ").trim();
        const searchRes = await packagesApi.getAll({
          search: searchTerm,
          isActive: true,
          limit: 5,
        });
        const firstMatch = Array.isArray(searchRes.data) ? searchRes.data[0] : undefined;
        if (active && firstMatch) {
          router.replace(`/packages/${makePkgSlug(firstMatch)}`);
          setPkg(mapLivePackage(firstMatch, makePkgSlug(firstMatch)));
          return;
        }
        if (active) setPkg(null);
      } catch {
        if (active) setPkg(null);
      } finally {
        if (active) setLoading(false);
      }
    }
    void resolveLivePackage();
    return () => {
      active = false;
    };
  }, [slug, router]);

  if (loading) {
    return (
      <div className="container py-5 text-center text-muted" style={{ minHeight: "60vh", paddingTop: "140px" }}>
        <div className="spinner-border text-danger mb-3" role="status" />
        <p>Loading destination details...</p>
      </div>
    );
  }

  if (!pkg) {
    return (
      <div className="container py-5 text-center" style={{ minHeight: "60vh", paddingTop: "140px" }}>
        <h2 className="fw-bold mb-3">Destination Package Not Found</h2>
        <p className="text-muted mb-4">
          This trip is not currently listed in our live catalog. Browse all active RS Holidays packages below.
        </p>
        <Link href="/packages" className="btn btn-danger rounded-pill px-4">
          Browse Live Packages
        </Link>
      </div>
    );
  }

  return <PackageDetailView pkg={pkg} />;
}
