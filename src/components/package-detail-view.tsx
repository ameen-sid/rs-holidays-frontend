"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { PackageData } from "@/src/data/packagesData";
import { useAuth } from "@/src/context/AuthContext";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  BedDouble,
  CheckCircle,
  Check,
  AlertCircle,
  Info,
  Star,
  ShieldCheck,
  FileText,
  ChevronDown,
  ChevronUp,
  XCircle,
  MapPin,
} from "lucide-react";
import "@/src/styles/trip-details.css";
import { useCurrency } from "@/src/context/CurrencyContext";

interface PackageDetailViewProps {
  pkg: PackageData;
  description?: string;
  backHref?: string;
  backLabel?: string;
}

export default function PackageDetailView({
  pkg,
  description,
  backHref = "/packages",
  backLabel = "Back to All Packages",
}: PackageDetailViewProps) {
  const { formatPrice } = useCurrency();
  const { user } = useAuth();

  const [openDay, setOpenDay] = useState<number | null>(0);
  const [bookingSuccess, setBookingSuccess] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<
    "overview" | "itinerary" | "inclusions" | "exclusions" | "otherInfo"
  >("overview");
  const [showFullOverview, setShowFullOverview] = useState<boolean>(false);

  const toggleDay = (index: number) => {
    setOpenDay(openDay === index ? null : index);
  };

  const shortDuration = pkg.duration
    ? pkg.duration.split("(")[0].trim()
    : "5 Days / 4 Nights";

  const cleanRating = pkg.rating ? pkg.rating.split("(")[0].trim() : "4.8";

  const heroDescription =
    description ||
    `Experience the best of ${pkg.state} with a curated blend of scenic landscapes, handpicked stays, seamless transfers, and unforgettable guided adventures.`;

  const defaultInclusions = [
    "Accommodation on sharing basis (Hotel / Camp / Homestay as per itinerary)",
    "Meals specified in package (Breakfast / Dinner)",
    "Transfers and sightseeing as per the itinerary in suitable vehicles",
    "All applicable taxes and service charges",
  ];

  const defaultExclusions = [
    "GST (5%) charged extra as applicable.",
    "Personal expenses such as shopping, laundry, phone calls, and tips.",
    "Any adventure activity charges unless explicitly specified.",
    "Travel Insurance & Medical emergency evacuation expenses.",
  ];

  const handleTabClick = (
    tabId: "overview" | "itinerary" | "inclusions" | "exclusions" | "otherInfo"
  ) => {
    setActiveTab(tabId);
    const element = document.getElementById(tabId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  useEffect(() => {
    if (pkg?.title) {
      document.title = `${pkg.title} (${pkg.duration}) | RS Holidays`;
    }
  }, [pkg?.title, pkg?.duration]);

  return (
    <div className="pkg-detail-page min-vh-100 py-4 py-md-5">
      <div className="container-lg pkg-detail-container">
        {/* TOP BACK BUTTON */}
        <div className="mb-4">
          <Link href={backHref} className="pkg-detail-back-pill">
            <ArrowLeft
              size={16}
              strokeWidth={2.4}
              className="pkg-detail-back-arrow"
            />
            <span>{backLabel}</span>
          </Link>
        </div>

        {/* HERO CARD */}
        <section className="pkg-detail-hero mb-4">
          <div className="pkg-detail-hero-corner" aria-hidden="true" />
          <div className="pkg-detail-hero-grid">
            {/* Media Column */}
            <div className="pkg-detail-hero-media">
              {pkg.video ? (
                <video
                  src={pkg.video}
                  autoPlay
                  muted
                  loop
                  playsInline
                  className="pkg-detail-media-el"
                />
              ) : (
                <img
                  src={pkg.image}
                  alt={`${pkg.title} - ${pkg.state} Tour Package by RS Holidays`}
                  className="pkg-detail-media-el"
                />
              )}

              <div className="pkg-detail-location-pill">
                <MapPin size={14} strokeWidth={2.5} />
                <span>{pkg.state}</span>
              </div>
            </div>

            {/* Content Column */}
            <div className="pkg-detail-hero-content">
              <span className="pkg-detail-type-pill">TOUR PACKAGE</span>

              <h1 className="pkg-detail-title">{pkg.fullName}</h1>

              <div className="pkg-detail-title-bar" aria-hidden="true" />

              <div className="pkg-detail-meta-row">
                <span className="pkg-detail-meta-item">
                  <Calendar
                    size={17}
                    strokeWidth={2}
                    className="pkg-detail-meta-icon"
                  />
                  <span>{shortDuration}</span>
                </span>
                <span className="pkg-detail-meta-sep" aria-hidden="true" />
                <span className="pkg-detail-meta-item">
                  <BedDouble
                    size={18}
                    strokeWidth={2}
                    className="pkg-detail-meta-icon"
                  />
                  <span>{cleanRating}★ Rated Stay</span>
                </span>
              </div>

              <p className="pkg-detail-hero-desc">{heroDescription}</p>

              <div className="pkg-detail-price-cta">
                <div>
                  <div className="pkg-detail-price">{formatPrice(pkg.price)}</div>
                  <div className="pkg-detail-per-person">Per person</div>
                </div>

                <button
                  type="button"
                  onClick={() => setBookingSuccess(true)}
                  className="pkg-detail-book-btn"
                >
                  <span>Book This Package</span>
                  <ArrowRight size={17} strokeWidth={2.4} />
                </button>
              </div>

              {bookingSuccess && (
                <div className="alert alert-success mt-3 mb-0 rounded-3 p-3 small d-flex align-items-center gap-2">
                  <CheckCircle size={18} />
                  <span>
                    {user
                      ? `Inquiry received for ${user.name}! We will contact you at ${user.email} or ${user.mobile}.`
                      : "Package inquiry sent! Our travel specialist will contact you shortly."}
                  </span>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* PILL NAVIGATION TABS */}
        <div className="pkg-detail-tabs-wrap mb-4">
          <div className="pkg-detail-tabs-list">
            {[
              { id: "overview", label: "Overview & Highlights" },
              { id: "itinerary", label: "Itinerary" },
              { id: "inclusions", label: "Inclusions" },
              { id: "exclusions", label: "Exclusions" },
              { id: "otherInfo", label: "Offer Info" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleTabClick(tab.id as any)}
                className={`pkg-detail-tab-btn ${
                  activeTab === tab.id ? "pkg-detail-tab-btn--active" : ""
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <div className="pkg-detail-tabs-line" aria-hidden="true" />
        </div>

        {/* TWO-COLUMN CONTENT */}
        <div className="row g-4 align-items-start">
          {/* LEFT MAIN COLUMN */}
          <div className="col-12 col-lg-8 d-flex flex-column gap-4">
            {/* Overview & Highlights */}
            <section className="pkg-detail-card" id="overview">
              <div className="pkg-detail-card-head">
                <span className="pkg-detail-head-bar" aria-hidden="true" />
                <h2 className="pkg-detail-card-title">Overview &amp; Highlights</h2>
              </div>

              <p
                className={`pkg-detail-overview-text ${
                  !showFullOverview ? "pkg-detail-clamp-3" : ""
                }`}
              >
                This {shortDuration} {pkg.fullName} tour is your gateway to an
                unforgettable experience in {pkg.state}. {heroDescription} Ideal
                for {pkg.bestFor}, enjoy comfortable stays, seamless transfers,
                and curated sightseeing in a single package.
              </p>

              <button
                type="button"
                onClick={() => setShowFullOverview(!showFullOverview)}
                className="pkg-detail-readmore-btn"
              >
                <span>{showFullOverview ? "Read Less" : "Read More"}</span>
                <ArrowRight size={15} strokeWidth={2.4} />
              </button>
            </section>

            {/* Detailed Itinerary */}
            <section className="pkg-detail-card" id="itinerary">
              <div className="pkg-detail-itinerary-header">
                <div className="pkg-detail-card-head mb-0">
                  <Calendar
                    size={20}
                    strokeWidth={2}
                    className="pkg-detail-head-icon"
                  />
                  <h2 className="pkg-detail-card-title">Detailed Itinerary</h2>
                </div>

                <button
                  type="button"
                  onClick={() => setOpenDay(openDay === null ? 0 : null)}
                  className="pkg-detail-viewplan-pill"
                >
                  <span>View Plan</span>
                  <ChevronDown size={15} />
                </button>
              </div>

              <div className="d-flex flex-column gap-3 mt-4">
                {(pkg.itinerary || []).map((item, idx) => {
                  const isOpen = openDay === idx;
                  return (
                    <div
                      key={idx}
                      className={`pkg-detail-day-item ${
                        isOpen ? "pkg-detail-day-item--open" : ""
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => toggleDay(idx)}
                        className={`pkg-detail-day-trigger ${
                          isOpen ? "pkg-detail-day-trigger--active" : ""
                        }`}
                      >
                        <div className="d-flex align-items-center gap-3 text-start">
                          <span className="pkg-detail-day-label">
                            {item.day}
                          </span>
                          <span className="pkg-detail-day-title">
                            {item.title}
                          </span>
                        </div>
                        {isOpen ? (
                          <ChevronUp size={20} className="flex-shrink-0" />
                        ) : (
                          <ChevronDown size={20} className="flex-shrink-0" />
                        )}
                      </button>

                      {isOpen && (
                        <div className="pkg-detail-day-body">
                          <p className="mb-0">{item.description}</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Inclusions */}
            <section className="pkg-detail-card" id="inclusions">
              <div className="pkg-detail-card-head">
                <Star
                  size={20}
                  strokeWidth={2}
                  className="pkg-detail-head-icon"
                />
                <h2 className="pkg-detail-card-title">Inclusions</h2>
              </div>

              <ul className="pkg-detail-check-list">
                {defaultInclusions.map((inc, i) => (
                  <li key={i} className="pkg-detail-check-item">
                    <span
                      className="pkg-detail-check-badge pkg-detail-check-badge--green"
                      aria-hidden="true"
                    >
                      <Check size={13} strokeWidth={3} />
                    </span>
                    <span>{inc}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* Exclusions */}
            <section className="pkg-detail-card" id="exclusions">
              <div className="pkg-detail-card-head">
                <XCircle
                  size={20}
                  strokeWidth={2}
                  className="pkg-detail-head-icon"
                />
                <h2 className="pkg-detail-card-title">Exclusions</h2>
              </div>

              <ul className="pkg-detail-check-list">
                {defaultExclusions.map((exc, i) => (
                  <li key={i} className="pkg-detail-check-item">
                    <AlertCircle
                      size={19}
                      className="pkg-detail-excl-icon flex-shrink-0"
                    />
                    <span>{exc}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* Offer & Additional Info */}
            <section className="pkg-detail-card" id="otherInfo">
              <div className="pkg-detail-card-head">
                <Info
                  size={20}
                  strokeWidth={2}
                  className="pkg-detail-head-icon"
                />
                <h2 className="pkg-detail-card-title">
                  Offer Info &amp; Guidelines
                </h2>
              </div>

              <ul className="pkg-detail-check-list">
                {(pkg.importantDetails || []).map((detail, idx) => (
                  <li key={idx} className="pkg-detail-check-item">
                    <span className="pkg-detail-dot" aria-hidden="true" />
                    <span>{detail}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          {/* RIGHT STICKY SIDEBAR */}
          <div className="col-12 col-lg-4">
            <aside className="pkg-detail-sidebar">
              <div className="pkg-detail-sidebar-head">
                <Info
                  size={20}
                  strokeWidth={2.2}
                  className="pkg-detail-head-icon"
                />
                <h3 className="pkg-detail-sidebar-title">Important Details</h3>
              </div>

              <ul className="pkg-detail-sidebar-list">
                {(pkg.importantDetails || []).slice(0, 4).map((detail, index) => (
                  <li key={index} className="pkg-detail-sidebar-item">
                    {index % 2 === 0 ? (
                      <Calendar
                        size={18}
                        strokeWidth={1.9}
                        className="pkg-detail-sidebar-icon"
                      />
                    ) : (
                      <FileText
                        size={18}
                        strokeWidth={1.9}
                        className="pkg-detail-sidebar-icon"
                      />
                    )}
                    <span>{detail}</span>
                  </li>
                ))}
              </ul>

              <div className="pkg-detail-cancel-box">
                <div className="pkg-detail-cancel-icon">
                  <ShieldCheck size={20} strokeWidth={2.2} />
                </div>
                <div>
                  <div className="pkg-detail-cancel-title">
                    Cancellation Available
                  </div>
                  <p className="pkg-detail-cancel-desc">
                    Free cancellation up to 7 days before departure.
                  </p>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
}
