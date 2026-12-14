"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import "bootstrap/dist/css/bootstrap.min.css";
import "../../src/styles/reusable-trips-carousel.css";
import { useCurrency } from "@/src/context/CurrencyContext";
import CurrencySelector from "./currency-selector";

/**
 * @typedef {Object} Trip
 * @property {number} id
 * @property {string} title
 * @property {string} price
 * @property {string} image
 */

/**
 * @param {{
 *   trips?: Trip[],
 *   bannerTitle?: string,
 *   bannerSubtitle?: string,
 *   bannerVideo?: string,
 *   bannerClass?: string,
 *   currencySymbol?: string,
 *   autoScrollSpeed?: number
 * }} props
 */
const ReusableTripsCarousel = ({
  trips = [],
  bannerTitle = "Trips",
  bannerSubtitle = "Explore Amazing Destinations",
  bannerVideo = "/videos/default-bg.mp4",
  bannerClass = "trips-banner",
  currencySymbol = "₹",
  autoScrollSpeed = 4000,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const { formatPrice } = useCurrency();

  /*
   * NEXT
   */
  const nextSlide = () => {
    setActiveIndex((prev) => (prev + 1) % trips.length);
  };

  /*
   * PREVIOUS
   */
  const prevSlide = () => {
    setActiveIndex((prev) => (prev - 1 + trips.length) % trips.length);
  };

  /*
   * AUTO SLIDE
   */
  useEffect(() => {
    if (!trips || trips.length <= 1) {
      return;
    }

    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % trips.length);
    }, autoScrollSpeed);

    return () => clearInterval(timer);
  }, [trips.length, autoScrollSpeed]);

  /*
   * GET POSITION OF EACH CARD
   *
   * -3 = far left
   * -2 = left
   * -1 = near left
   *  0 = center
   *  1 = near right
   *  2 = right
   *  3 = far right
   */
  const getPosition = (index) => {
    const n = trips.length;
    let diff = index - activeIndex;

    diff = ((diff % n) + n) % n;
    if (diff > n / 2) {
      diff -= n;
    }

    return diff;
  };

  /*
   * Don't render if there are no trips
   */
  if (!trips || trips.length === 0) {
    return null;
  }

  return (
    <section className={`reusable-trips-section ${bannerClass} mb-5`}>
      {/* =========================================
          VIDEO BACKGROUND
      ========================================= */}

      <video
        className="trips-background-video"
        src={bannerVideo}
        autoPlay
        muted
        loop
        playsInline
      />

      {/* =========================================
          DARK OVERLAY
      ========================================= */}

      <div className="trips-video-overlay"></div>

      {/* =========================================
          CONTENT
      ========================================= */}

      <div className="trips-content">
        {/* TITLE */}

        <div className="trips-header text-center">
          <h2 className="trips-title">{bannerTitle}</h2>

          <p className="trips-subtitle">{bannerSubtitle}</p>

          <div className="d-flex justify-content-center mt-2">
            <CurrencySelector />
          </div>
        </div>

        {/* =====================================
            3D CAROUSEL
        ===================================== */}

        <div className="trips-carousel">
          {trips.map((trip, index) => {
            const position = getPosition(index);
            const isVisible = Math.abs(position) <= 3;

            if (!isVisible) return null;

            const pkgSlug = trip.slug || (trip.title ? trip.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") : "");
            const stateDestinationUrl = trip.state
              ? `/states/${trip.state.split("/")[0].trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")}`
              : "#";

            return (
              <div
                key={trip.id || index}
                className={`trip-carousel-card trip-position-${position}`}
                onClick={() => {
                  if (position !== 0) {
                    setActiveIndex(index);
                  }
                }}
              >
                <div className="trip-image-wrapper">
                  <Link href={`/packages/${pkgSlug}`} className="trip-image-link">
                    <img
                      src={trip.image}
                      alt={`${trip.title || "Holiday Tour"} - ${trip.state ? `${trip.state} Package` : "RS Holidays"}`}
                      loading="lazy"
                    />
                  </Link>

                  {(trip.state || trip.title || trip.number) && (
                    <div className="trip-card-sheet">
                      {trip.state && (
                        <Link
                          href={stateDestinationUrl}
                          className="trip-sheet-location"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <svg
                            className="trip-sheet-pin"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.3"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                          >
                            <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                            <circle cx="12" cy="10" r="3" />
                          </svg>
                          <span className="trip-sheet-state-text">
                            {trip.state}
                          </span>
                        </Link>
                      )}

                      {trip.number && (
                        <div className="trip-number">{trip.number}</div>
                      )}

                      {trip.title && (
                        <Link
                          href={`/packages/${pkgSlug}`}
                          className="trip-sheet-title"
                        >
                          {trip.title}
                        </Link>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
          {/* =====================================
            CONTROLS
        ===================================== */}

          <div className="trips-controls">
            <button
              type="button"
              className="trip-control-btn"
              onClick={prevSlide}
              aria-label="Previous trip"
            >
              <ChevronLeft size={22} strokeWidth={2.75} />
            </button>

            <button
              type="button"
              className="trip-control-btn"
              onClick={nextSlide}
              aria-label="Next trip"
            >
              <ChevronRight size={22} strokeWidth={2.75} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ReusableTripsCarousel;
