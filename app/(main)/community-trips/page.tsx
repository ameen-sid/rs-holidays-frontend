"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Users,
  Compass,
  ShieldCheck,
  Sparkles,
  MapPin,
  Clock,
  Star,
  ArrowRight,
  Calendar,
  HeartHandshake,
} from "lucide-react";
import "@/src/styles/community-trips.css";
import { packagesApi, BackendPackage } from "@/src/services/api";
import { getPackageImage } from "@/src/utils/packageImage";
import { useCurrency } from "@/src/context/CurrencyContext";

interface CommunityTripItem {
  id: number;
  slug: string;
  title: string;
  location: string;
  duration: string;
  totalDays: number;
  price: number;
  rating: string;
  image: string;
  regionTag: "mountains" | "heritage" | "short" | "all";
}

const COMMUNITY_REASONS = [
  {
    icon: Users,
    title: "Like-Minded Travelers",
    text: "Join curated small groups of solo travelers, friends, and explorers who share your love for discovery.",
    theme: "red" as const,
  },
  {
    icon: Compass,
    title: "Experienced Trip Captains",
    text: "Every departure is led by trained trip leaders who know the routes, hidden spots, and local culture.",
    theme: "blue" as const,
  },
  {
    icon: ShieldCheck,
    title: "Verified Stays & Transfers",
    text: "Handpicked hotels, comfortable group vehicles, and transparent itineraries with zero last-minute surprises.",
    theme: "red" as const,
  },
  {
    icon: HeartHandshake,
    title: "Solo-Friendly & Safe",
    text: "Designed for comfort and camaraderie—whether you book solo or with friends, you belong from Day 1.",
    theme: "blue" as const,
  },
];

function classifyTrip(b: BackendPackage): CommunityTripItem["regionTag"] {
  const text = `${b.packageName} ${b.state || ""} ${b.toPlace || ""}`.toLowerCase();
  if (
    text.includes("himachal") ||
    text.includes("manali") ||
    text.includes("spiti") ||
    text.includes("ladakh") ||
    text.includes("kashmir") ||
    text.includes("uttarakhand") ||
    text.includes("sikkim") ||
    text.includes("meghalaya")
  ) {
    return "mountains";
  }
  if (
    b.isHeritage ||
    text.includes("rajasthan") ||
    text.includes("jaipur") ||
    text.includes("udaipur") ||
    text.includes("varanasi") ||
    text.includes("heritage")
  ) {
    return "heritage";
  }
  if ((b.totalDays || 0) <= 3) {
    return "short";
  }
  return "all";
}

export default function CommunityTripsPage() {
  const { formatPrice } = useCurrency();
  const [trips, setTrips] = useState<CommunityTripItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [activeFilter, setActiveFilter] = useState<"all" | "mountains" | "heritage" | "short">("all");

  useEffect(() => {
    document.title = "Community Trips | RS Holidays - Group Travel & Departures";

    packagesApi
      .getAll({ isDomestic: true, limit: 100 })
      .then((res) => {
        if (res.success && Array.isArray(res.data)) {
          const mapped: CommunityTripItem[] = res.data
            .filter((b) => b.isActive !== false)
            .map((b) => ({
              id: b.id,
              slug: `${b.packageName
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, "-")
                .replace(/(^-|-$)/g, "")}-${b.id}`,
              title: b.packageName,
              location: b.toPlace || b.state || "India",
              duration:
                b.totalDuration || `${b.totalDays} Days / ${b.totalNights} Nights`,
              totalDays: b.totalDays || 0,
              price: Number(b.price ?? b.prices ?? 0),
              rating: b.ratings ? String(b.ratings) : "4.8",
              image: getPackageImage(b),
              regionTag: classifyTrip(b),
            }));
          setTrips(mapped);
        } else {
          setTrips([]);
        }
      })
      .catch(() => setTrips([]))
      .finally(() => setIsLoading(false));
  }, []);

  const filteredTrips = trips.filter((t) => {
    if (activeFilter === "all") return true;
    if (activeFilter === "short") return t.totalDays > 0 && t.totalDays <= 3;
    return t.regionTag === activeFilter;
  });

  const scrollToTrips = () => {
    const el = document.getElementById("community-trips-grid");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <main className="community-page">
      {/* =====================================================
          HERO SECTION
      ===================================================== */}
      <section className="community-hero">
        <div className="container-lg">
          <div className="row align-items-center g-5">
            <div className="col-lg-6">
              <div className="community-eyebrow">
                <span className="community-eyebrow-dot" aria-hidden="true" />
                <span>
                  RS HOLIDAYS <b>COMMUNITY TRIPS</b>
                </span>
              </div>

              <h1>
                Travel Together.
                <span>Make Stories For Life.</span>
              </h1>

              <p className="community-hero-desc">
                Discover India&apos;s most scenic valleys, mountain passes, and
                cultural trails with a vibrant group of travelers. Fixed
                departures, seasoned trip captains, and effortless itineraries
                built for real connections.
              </p>

              <div className="community-hero-actions">
                <button
                  type="button"
                  onClick={scrollToTrips}
                  className="community-primary-btn"
                >
                  <span>Explore Community Trips</span>
                  <span className="community-primary-btn-circle" aria-hidden="true">
                    <ArrowRight size={16} strokeWidth={2.5} />
                  </span>
                </button>

                <Link href="/packages" className="community-secondary-btn">
                  <span>View All Packages</span>
                </Link>
              </div>

              <div className="community-hero-pills">
                <span className="community-hero-pill">
                  <Users size={16} />
                  Solo &amp; Group Friendly
                </span>
                <span className="community-hero-pill">
                  <Calendar size={16} />
                  Fixed Weekly Departures
                </span>
                <span className="community-hero-pill">
                  <Sparkles size={16} />
                  Curated Local Experiences
                </span>
              </div>
            </div>

            <div className="col-lg-6">
              <div className="community-hero-visual">
                <div className="community-hero-backdrop" aria-hidden="true" />
                <img
                  src="/images/himachal-explorer.png"
                  alt="RS Holidays Community Group Trip in the Himalayas"
                  className="community-hero-main-img"
                />
                <div className="community-hero-badge">
                  <small>CURATED GROUP DEPARTURES</small>
                  <strong>STRANGERS TO TRAVEL FAM</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
          WHY COMMUNITY TRIPS
      ===================================================== */}
      <section className="community-reasons">
        <div className="container-lg">
          <div className="community-section-head text-center mb-4">
            <span>WHY TRAVEL WITH US</span>
            <h2>
              The RS Holidays <b>Community Vibe</b>
            </h2>
            <div className="community-heading-line" />
          </div>

          <div className="row g-4 mt-2">
            {COMMUNITY_REASONS.map((item) => {
              const Icon = item.icon;
              return (
                <div className="col-sm-6 col-lg-3" key={item.title}>
                  <div className="community-reason-card">
                    <div className={`community-reason-icon ${item.theme}`}>
                      <Icon size={24} strokeWidth={2} />
                    </div>
                    <h3>{item.title}</h3>
                    <p>{item.text}</p>
                    <div className={`community-reason-accent ${item.theme}`} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================
          LIVE COMMUNITY PACKAGES
      ===================================================== */}
      <section className="community-trips-section" id="community-trips-grid">
        <div className="container-lg">
          <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
            <div className="community-section-head">
              <span>UPCOMING GROUP ESCAPES</span>
              <h2>
                Popular <b>Community Trips</b>
              </h2>
            </div>

            <div className="d-flex flex-wrap gap-2">
              {[
                { id: "all", label: `All Trips (${trips.length})` },
                { id: "mountains", label: "Himalayas & Valleys" },
                { id: "heritage", label: "Culture & Heritage" },
                { id: "short", label: "Short Breaks" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveFilter(tab.id as any)}
                  className={`community-filter-btn ${
                    activeFilter === tab.id ? "active" : ""
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {isLoading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-danger mb-2" role="status" />
              <p className="text-muted mb-0">Loading community trips...</p>
            </div>
          ) : filteredTrips.length === 0 ? (
            <div className="text-center py-5 bg-white rounded-4 shadow-sm p-4">
              <p className="text-muted mb-3">
                No community trips found for this filter right now.
              </p>
              <button
                type="button"
                onClick={() => setActiveFilter("all")}
                className="btn btn-danger rounded-pill px-4"
              >
                Show All Community Trips
              </button>
            </div>
          ) : (
            <div className="row g-4">
              {filteredTrips.map((trip) => (
                <div className="col-sm-6 col-lg-3" key={trip.id}>
                  <article className="community-trip-card">
                    <div className="community-trip-media">
                      <img
                        src={trip.image}
                        alt={`${trip.title} - Community Trip`}
                        loading="lazy"
                      />
                      <span className="community-trip-loc">
                        <MapPin size={12} />
                        <span>{trip.location}</span>
                      </span>
                      <span className="community-trip-rating">
                        <Star size={11} fill="currentColor" strokeWidth={0} />
                        <span>{trip.rating}</span>
                      </span>
                    </div>

                    <div className="community-trip-body">
                      <h3 className="community-trip-title">{trip.title}</h3>
                      <div className="community-trip-meta">
                        <Clock size={13} />
                        <span>{trip.duration.split("(")[0].trim()}</span>
                      </div>

                      <div className="community-trip-price-row">
                        <span className="community-trip-price-label">From</span>
                        <span className="community-trip-price">
                          {formatPrice(trip.price)}
                        </span>
                        <span className="community-trip-price-label">/ person</span>
                      </div>

                      <Link
                        href={`/packages/${trip.slug}`}
                        className="community-trip-btn"
                      >
                        <span>Explore Trip</span>
                        <ArrowRight size={15} strokeWidth={2.4} />
                      </Link>
                    </div>
                  </article>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* =====================================================
          BOTTOM CTA BANNER
      ===================================================== */}
      <section className="community-cta-section">
        <div className="container-lg">
          <div className="community-cta-box">
            <div className="row align-items-center g-4">
              <div className="col-lg-8">
                <span className="community-cta-kicker">
                  READY FOR YOUR NEXT GROUP ADVENTURE?
                </span>
                <h2>
                  Pack Your Bags, Meet Your Tribe &amp; Explore India With Us.
                </h2>
                <p>
                  Whether it&apos;s your first solo trip or a reunion with
                  friends, our community departures handle every detail so you
                  can focus on the journey.
                </p>
                <Link href="/packages" className="community-cta-btn">
                  <span>Browse All Departures</span>
                  <ArrowRight size={16} strokeWidth={2.5} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
