"use client";

import React, { useEffect, useState, useRef } from "react";
import Link from "next/link";
import {
  MapPin,
  Calendar,
  Star,
  Search,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  ShieldCheck,
  Headphones,
  Tag,
  Plane,
  HelpCircle,
  Plus,
  Minus,
} from "lucide-react";
import "@/src/styles/last-minute-trips.css";
import { packagesApi } from "@/src/services/api";
import { useCurrency } from "@/src/context/CurrencyContext";

interface LastMinuteTrip {
  id: number;
  slug: string;
  title: string;
  location: string;
  category: "INDIA" | "INTERNATIONAL";
  duration: string;
  price: string;
  rating: string;
  departureWindow: "24-48h" | "weekend" | "7days";
  badge: string;
  image: string;
}

const DEFAULT_TRIPS: LastMinuteTrip[] = [
  {
    id: 1,
    slug: "chopta-deoriatal-trek",
    title: "Kedarnath Special Yatra Package",
    location: "Uttarakhand",
    category: "INDIA",
    duration: "3 Days / 2 Nights",
    price: "8,999",
    rating: "4.9",
    departureWindow: "24-48h",
    badge: "Last Minute",
    image: "/images/chopta-deoriatal-trek.png",
  },
  {
    id: 2,
    slug: "kheerganga-trek",
    title: "Kasol Backpacking Getaway",
    location: "Himachal Pradesh",
    category: "INDIA",
    duration: "3 Days / 2 Nights",
    price: "11,999",
    rating: "4.8",
    departureWindow: "weekend",
    badge: "Best Seller",
    image: "/images/kheerganga-trek.png",
  },
  {
    id: 3,
    slug: "kashmir-paradise",
    title: "Pahalgam Valley Escape",
    location: "Jammu & Kashmir",
    category: "INDIA",
    duration: "4 Days / 3 Nights",
    price: "12,999",
    rating: "4.7",
    departureWindow: "7days",
    badge: "Limited Time",
    image: "/images/kashmir-paradise.png",
  },
  {
    id: 4,
    slug: "auli-joshimath-trip",
    title: "Auli Snow Paradise Trip",
    location: "Uttarakhand",
    category: "INDIA",
    duration: "3 Days / 2 Nights",
    price: "9,999",
    rating: "4.9",
    departureWindow: "24-48h",
    badge: "Last Minute",
    image: "/images/auli-joshimath-trip.png",
  },
  {
    id: 5,
    slug: "ladakh-turtuk",
    title: "Leh Ladakh Adventure",
    location: "Ladakh",
    category: "INDIA",
    duration: "5 Days / 4 Nights",
    price: "16,999",
    rating: "4.8",
    departureWindow: "7days",
    badge: "Best Seller",
    image: "/images/ladakh-turtuk.png",
  },
  {
    id: 6,
    slug: "jibhi-escape",
    title: "Manali & Jibhi Pine Valley Break",
    location: "Himachal Pradesh",
    category: "INDIA",
    duration: "4 Days / 3 Nights",
    price: "8,999",
    rating: "4.8",
    departureWindow: "24-48h",
    badge: "Last Minute",
    image: "/images/jibhi-escape.png",
  },
  {
    id: 7,
    slug: "kerala-backpacking",
    title: "Kerala Backwaters & Munnar Hills",
    location: "Kerala",
    category: "INDIA",
    duration: "4 Days / 3 Nights",
    price: "13,999",
    rating: "4.9",
    departureWindow: "weekend",
    badge: "Limited Time",
    image: "/images/kerala-backpacking.png",
  },
];

const HERO_SLIDES = [
  {
    id: 1,
    background: "/images/jibhi-escape.png",
    label: "UNFORGETTABLE JOURNEYS AWAIT",
    title: "INSTANT",
    subtitle: "RESET",
    description:
      "Quick getaways, unforgettable memories. Last-minute trips for every kind of traveler.",
    cards: [
      { image: "/images/himachal-explorer.png", location: "Manali, India" },
      { image: "/images/ladakh-turtuk.png", location: "Ladakh, India" },
    ],
  },
  {
    id: 2,
    background: "/images/kashmir-paradise.png",
    label: "SPONTANEOUS WEEKEND BREAKS",
    title: "PACK &",
    subtitle: "TAKE OFF",
    description:
      "Ditch the routine, pack tonight! Fresh mountain air, scenic valleys, and confirmed departures.",
    cards: [
      { image: "/images/kashmir-paradise.png", location: "Kashmir, India" },
      { image: "/images/winter-spiti.png", location: "Spiti, India" },
    ],
  },
];

const CONFIDENCE_FEATURES = [
  {
    id: 1,
    title: "Instant Confirmation",
    desc: "Book with ease and get instant confirmation.",
    Icon: ShieldCheck,
  },
  {
    id: 2,
    title: "24/7 Customer Support",
    desc: "We're here to help, anytime, anywhere.",
    Icon: Headphones,
  },
  {
    id: 3,
    title: "Best Deals",
    desc: "Get the best prices on last-minute trips.",
    Icon: Tag,
  },
  {
    id: 4,
    title: "Trusted Travel Partner",
    desc: "Travel with a trusted brand.",
    Icon: Plane,
  },
];

const FAQS = [
  {
    q: "Can I book a last-minute trip with RS Holidays?",
    a: "Yes! All last-minute trips displayed here have pre-confirmed rooms and transfers, so your booking is confirmed immediately after reservation.",
  },
  {
    q: "Are last-minute packages more expensive?",
    a: "Not at all. Because partner hotels and transport operators release unsold slots at special clearance rates, you often save significantly on last-minute departures.",
  },
  {
    q: "What destinations are available for last-minute travel?",
    a: "We offer spontaneous departures across Himachal Pradesh, Uttarakhand, Jammu & Kashmir, Ladakh, Rajasthan, Kerala, and quick visa-free international escapes.",
  },
];

export default function LastMinuteTrips() {
  const { formatPrice } = useCurrency();
  const [packagesList, setPackagesList] = useState<LastMinuteTrip[]>(DEFAULT_TRIPS);
  const [selectedType, setSelectedType] = useState<string>("all");
  const [selectedDate, setSelectedDate] = useState<string>("all");
  const [selectedLocation, setSelectedLocation] = useState<string>("all");
  const [selectedRating, setSelectedRating] = useState<string>("all");
  const [activeHeroSlide, setActiveHeroSlide] = useState<number>(0);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const carouselRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    packagesApi
      .getAll({ isLastMinute: true })
      .then((res) => {
        if (res.data && res.data.length > 0) {
          const mapped: LastMinuteTrip[] = res.data.map((b, idx) => {
            const slug = `${b.packageName
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, "-")
              .replace(/(^-|-$)/g, "")}-${b.id}`;
            return {
              id: b.id,
              slug,
              title: b.packageName,
              location: b.toPlace || b.state || "India",
              category:
                b.country && b.country.toLowerCase() !== "india"
                  ? "INTERNATIONAL"
                  : "INDIA",
              duration:
                b.totalDuration || `${b.totalDays} Days / ${b.totalNights} Nights`,
              price: String(
                Number(b.price || b.prices || 9999).toLocaleString("en-IN")
              ),
              rating: String(b.ratings || "4.8"),
              departureWindow: "24-48h",
              badge: idx % 3 === 0 ? "Last Minute" : idx % 3 === 1 ? "Best Seller" : "Limited Time",
              image: DEFAULT_TRIPS[idx % DEFAULT_TRIPS.length].image,
            };
          });
          setPackagesList(mapped);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveHeroSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => clearInterval(timer);
  }, []);

  const currentHero = HERO_SLIDES[activeHeroSlide];

  const uniqueLocations = Array.from(
    new Set(packagesList.map((t) => t.location))
  );

  const filteredTrips = packagesList.filter((trip) => {
    if (selectedType === "india" && trip.category !== "INDIA") return false;
    if (selectedType === "international" && trip.category !== "INTERNATIONAL") return false;
    if (selectedDate !== "all" && trip.departureWindow !== selectedDate) return false;
    if (selectedLocation !== "all" && trip.location !== selectedLocation) return false;
    if (selectedRating !== "all" && parseFloat(trip.rating) < parseFloat(selectedRating))
      return false;
    return true;
  });

  const scrollCarousel = (dir: "prev" | "next") => {
    if (!carouselRef.current) return;
    const step = carouselRef.current.clientWidth * 0.72;
    carouselRef.current.scrollBy({
      left: dir === "prev" ? -step : step,
      behavior: "smooth",
    });
  };

  const scrollToTrips = () => {
    const el = document.getElementById("lm-trips-list");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="lm-page">
      {/* =========================================
          HERO SECTION
      ========================================= */}
      <section className="lm-hero">
        {HERO_SLIDES.map((slide, idx) => (
          <div
            key={slide.id}
            className={`lm-hero-bg ${idx === activeHeroSlide ? "lm-hero-bg--active" : ""}`}
            style={{ backgroundImage: `url("${slide.background}")` }}
          />
        ))}
        <div className="lm-hero-overlay" />

        <div className="container-lg lm-container lm-hero-inner">
          <div className="row align-items-center g-4">
            <div className="col-12 col-lg-6">
              <div className="lm-hero-kicker">
                <span>{currentHero.label}</span>
                <span className="lm-hero-kicker-line" aria-hidden="true" />
              </div>

              <h1 className="lm-hero-title">
                {currentHero.title}
                <br />
                {currentHero.subtitle}
              </h1>

              <p className="lm-hero-desc">{currentHero.description}</p>

              <button
                type="button"
                onClick={scrollToTrips}
                className="lm-hero-cta"
              >
                <span>Explore Last Minute Trips</span>
                <ArrowRight size={16} strokeWidth={2.5} />
              </button>
            </div>

            <div className="col-12 col-lg-6">
              <div className="lm-hero-cards">
                {currentHero.cards.map((card, i) => (
                  <div
                    key={card.location}
                    className={`lm-hero-card ${i === 0 ? "lm-hero-card--left" : "lm-hero-card--right"}`}
                  >
                    <img src={card.image} alt={card.location} />
                    <div className="lm-hero-card-label">
                      <MapPin size={13} strokeWidth={2.5} />
                      <span>{card.location}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================
          FLOATING SEARCH / FILTER BAR
      ========================================= */}
      <div className="container-lg lm-container lm-search-wrap">
        <div className="lm-search-bar">
          <div className="lm-search-pill-select">
            <Calendar size={16} />
            <select
              aria-label="Trip Category"
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
            >
              <option value="all">Last Minute Trips</option>
              <option value="india">Domestic Escapes</option>
              <option value="international">International Trips</option>
            </select>
          </div>

          <div className="lm-search-field">
            <Calendar size={16} className="lm-search-field-icon" />
            <select
              aria-label="Any Date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
            >
              <option value="all">Any Date</option>
              <option value="24-48h">Next 24-48 Hours</option>
              <option value="weekend">This Weekend</option>
              <option value="7days">Within 7 Days</option>
            </select>
          </div>

          <span className="lm-search-divider" aria-hidden="true" />

          <div className="lm-search-field">
            <MapPin size={16} className="lm-search-field-icon" />
            <select
              aria-label="Any Location"
              value={selectedLocation}
              onChange={(e) => setSelectedLocation(e.target.value)}
            >
              <option value="all">Any Location</option>
              {uniqueLocations.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>

          <span className="lm-search-divider" aria-hidden="true" />

          <div className="lm-search-field">
            <Star size={16} className="lm-search-field-icon" />
            <select
              aria-label="Any Rating"
              value={selectedRating}
              onChange={(e) => setSelectedRating(e.target.value)}
            >
              <option value="all">Any Rating</option>
              <option value="4.8">4.8★ &amp; Above</option>
              <option value="4.9">4.9★ &amp; Above</option>
            </select>
          </div>

          <button
            type="button"
            onClick={scrollToTrips}
            className="lm-search-submit"
          >
            <Search size={16} strokeWidth={2.5} />
            <span>Search Trips</span>
          </button>
        </div>
      </div>

      {/* =========================================
          PICK YOUR LAST-MINUTE ADVENTURE CAROUSEL
      ========================================= */}
      <section className="container-lg lm-container lm-section" id="lm-trips-list">
        <div className="lm-section-head">
          <div className="lm-heading-with-bar">
            <span className="lm-heading-bar" aria-hidden="true" />
            <h2 className="lm-section-title">
              Pick Your Last-Minute <em>Adventure</em>
            </h2>
          </div>

          <div className="lm-carousel-arrows">
            <button
              type="button"
              onClick={() => scrollCarousel("prev")}
              className="lm-arrow-btn"
              aria-label="Previous trips"
            >
              <ChevronLeft size={18} strokeWidth={2.4} />
            </button>
            <button
              type="button"
              onClick={() => scrollCarousel("next")}
              className="lm-arrow-btn lm-arrow-btn--primary"
              aria-label="Next trips"
            >
              <ChevronRight size={18} strokeWidth={2.4} />
            </button>
          </div>
        </div>

        {filteredTrips.length === 0 ? (
          <div className="lm-empty-box">
            <p className="mb-3">No last-minute trips match your selected filters.</p>
            <button
              type="button"
              onClick={() => {
                setSelectedType("all");
                setSelectedDate("all");
                setSelectedLocation("all");
                setSelectedRating("all");
              }}
              className="lm-hero-cta"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="lm-cards-track" ref={carouselRef}>
            {filteredTrips.map((trip) => (
              <Link
                key={trip.id}
                href={`/packages/${trip.slug}`}
                className="lm-trip-card"
              >
                <div className="lm-trip-media">
                  <img src={trip.image} alt={trip.title} loading="lazy" />
                  <span className="lm-trip-badge">{trip.badge}</span>
                  <span className="lm-trip-rating">
                    <Star size={12} fill="currentColor" strokeWidth={0} />
                    <span>{trip.rating}</span>
                  </span>
                </div>

                <div className="lm-trip-body">
                  <div className="lm-trip-location">
                    <MapPin size={13} strokeWidth={2.4} />
                    <span>{trip.location}</span>
                  </div>

                  <h3 className="lm-trip-title">{trip.title}</h3>

                  <div className="lm-trip-duration">
                    <Calendar size={13} strokeWidth={2} />
                    <span>{trip.duration.split("(")[0].trim()}</span>
                  </div>

                  <div className="lm-trip-footer">
                    <span className="lm-trip-price">{formatPrice(trip.price)}</span>
                    <span className="lm-trip-go" aria-hidden="true">
                      <ArrowRight size={15} strokeWidth={2.5} />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* =========================================
          COLLECT MOMENTS, NOT THINGS BANNER
      ========================================= */}
      <section className="container-lg lm-container lm-section">
        <div className="lm-moments-card">
          <div className="lm-moments-left">
            <span className="lm-moments-kicker">PLAN SMART. TRAVEL MORE.</span>
            <h2 className="lm-moments-title">
              Collect <em>moments,</em>
              <br />
              not things.
            </h2>
            <p className="lm-moments-desc">
              Take advantage of our last-minute deals and explore breathtaking
              destinations at unbeatable prices.
            </p>
            <Link href="/packages" className="lm-moments-btn">
              <span>Explore All Destinations</span>
              <ArrowRight size={15} strokeWidth={2.5} className="lm-moments-btn-arrow" />
            </Link>
          </div>

          <div className="lm-moments-right">
            <div className="lm-polaroids">
              <div className="lm-polaroid lm-polaroid--1">
                <img src="/images/himachal-explorer.png" alt="Mountain valley" loading="lazy" />
              </div>
              <div className="lm-polaroid lm-polaroid--2">
                <img src="/images/kashmir-paradise.png" alt="Alpine meadow" loading="lazy" />
              </div>
              <div className="lm-polaroid lm-polaroid--3">
                <img src="/images/ladakh-turtuk.png" alt="Crystal lake" loading="lazy" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================
          TRAVEL WITH CONFIDENCE
      ========================================= */}
      <section className="container-lg lm-container lm-section">
        <div className="lm-center-head">
          <span className="lm-center-kicker">WHY CHOOSE RS HOLIDAYS?</span>
          <div className="lm-center-title-row">
            <span className="lm-title-wing" aria-hidden="true" />
            <h2 className="lm-section-title">
              Travel With <em>Confidence</em>
            </h2>
            <span className="lm-title-wing" aria-hidden="true" />
          </div>
        </div>

        <div className="row g-3 g-md-4">
          {CONFIDENCE_FEATURES.map((feat) => {
            const Icon = feat.Icon;
            return (
              <div key={feat.id} className="col-12 col-sm-6 col-lg-3">
                <div className="lm-conf-card">
                  <div className="lm-conf-icon">
                    <Icon size={24} strokeWidth={2} />
                  </div>
                  <h3 className="lm-conf-title">{feat.title}</h3>
                  <p className="lm-conf-desc">{feat.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* =========================================
          FAQ SECTION (Clean solid background, no bottom waves)
      ========================================= */}
      <section className="container-lg lm-container lm-section lm-faq-section">
        <div className="lm-center-head">
          <div className="lm-center-title-row">
            <span className="lm-title-wing" aria-hidden="true" />
            <h2 className="lm-section-title">
              Got Questions About <em>Last-Minute</em> Trips?
            </h2>
            <span className="lm-title-wing" aria-hidden="true" />
          </div>
        </div>

        <div className="lm-faq-list">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={idx} className="lm-faq-item">
                <button
                  type="button"
                  className="lm-faq-trigger"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                >
                  <span className="lm-faq-q">
                    <HelpCircle size={19} strokeWidth={2} className="lm-faq-q-icon" />
                    <span>{item.q}</span>
                  </span>
                  <span className="lm-faq-toggle-icon">
                    {isOpen ? <Minus size={18} strokeWidth={2.4} /> : <Plus size={18} strokeWidth={2.4} />}
                  </span>
                </button>

                {isOpen && (
                  <div className="lm-faq-answer">
                    <p className="mb-0">{item.a}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
