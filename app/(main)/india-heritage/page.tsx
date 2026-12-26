"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Landmark,
  MapPin,
  Calendar,
  Sparkles,
  ShieldCheck,
  Compass,
  Clock,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  X,
  Search,
  Filter,
  ChevronRight, ChevronLeft, ScrollText, Ticket, Car,
  Hotel,
  Award,
  Crown,
  Flame,
} from "lucide-react";
import "@/src/styles/india-heritage.css";
import { packagesApi, enquiriesApi } from "@/src/services/api";
import { getPackageImage } from "@/src/utils/packageImage";

// Interface for Heritage Tour Package
export interface HeritageItem {
  id: string;
  title: string;
  location: string;
  region: string;
  category: "Royal Palaces & Forts" | "Spiritual & Sacred Ghats" | "UNESCO World Heritage" | "Cultural Festivals";
  dateBadge: string;
  month: string;
  price: string;
  priceNum: number;
  duration: string;
  image: string;
  accentColor: "gold" | "crimson" | "indigo";
  description: string;
  highlights: string[];
  inclusions: string[];
}

const heritageJourneys: HeritageItem[] = [];

export default function IndiaHeritagePage() {
  const router = useRouter();
  const [journeysList, setJourneysList] = useState<HeritageItem[]>(heritageJourneys);

  useEffect(() => {
    packagesApi
      .getAll({ isHeritage: true, isDomestic: true, limit: 100 })
      .then((res) => {
        if (res.data && res.data.length > 0) {
          const mapped: HeritageItem[] = res.data.map((b) => ({
            id: String(b.id),
            title: b.packageName,
            location: `${b.state || b.toPlace || ""}`,
            region: b.state || "",
            category: "Royal Palaces & Forts",
            dateBadge: `${b.totalNights}N / ${b.totalDays}D`,
            month: "ALL",
            price: `₹${Number(b.price ?? b.prices ?? 0).toLocaleString("en-IN")}`,
            priceNum: Number(b.price ?? b.prices ?? 0),
            duration: b.totalDuration || `${b.totalDays} Days / ${b.totalNights} Nights`,
            image: getPackageImage(b),
            accentColor: "gold",
            description: b.packageDescription || b.overview || "",
            highlights: b.activities ? b.activities.split(",").map((s) => s.trim()).filter(Boolean) : [],
            inclusions: b.includedInPackage ? [b.includedInPackage] : [],
          }));
          setJourneysList(mapped);
        }
      })
      .catch(() => {});
  }, []);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedRegion, setSelectedRegion] = useState("All");
  const [selectedMonth, setSelectedMonth] = useState("All");
  const [activeModalItem, setActiveModalItem] = useState<HeritageItem | null>(null);
  const [inquirySubmitted, setInquirySubmitted] = useState(false);

  const carouselRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.title = "India Heritage Tours & Cultural Expeditions | RS Holidays";
  }, []);

  const categories = [
    "All",
    "Royal Palaces & Forts",
    "Spiritual & Sacred Ghats",
    "UNESCO World Heritage",
    "Cultural Festivals",
  ];

  const regions = [
    "All",
    "Rajasthan",
    "North India",
    "South India",
    "Central India",
    "West India",
  ];

  const months = ["All", "OCT", "NOV", "DEC", "JAN", "FEB", "MAR"];

  // Filtered list
  const filteredJourneys = journeysList.filter((item: HeritageItem) => {
    const matchCat = selectedCategory === "All" || item.category === selectedCategory;
    const matchRegion = selectedRegion === "All" || item.region === selectedRegion;
    const matchMonth = selectedMonth === "All" || item.month === selectedMonth;
    return matchCat && matchRegion && matchMonth;
  });

  const handleScrollRight = () => {
    if (carouselRef.current) {
      carouselRef.current.scrollBy({ left: 320, behavior: "smooth" });
    }
  };

  const handleScrollLeft = () => {
    if (carouselRef.current) {
      carouselRef.current.scrollBy({ left: -320, behavior: "smooth" });
    }
  };

  const handleBookClick = (item: HeritageItem) => {
    const params = new URLSearchParams();
    const numericId = Number(String(item.id).replace(/^db-/, ""));
    if (!isNaN(numericId) && numericId > 0) {
      params.set("packageId", String(numericId));
    }
    params.set("title", item.title);
    if (item.price) params.set("price", item.price);
    if (item.duration) params.set("duration", item.duration);
    if (item.location) params.set("state", item.location);
    if (item.image) params.set("image", item.image);
    params.set("from", "/india-heritage");
    router.push(`/book?${params.toString()}`);
  };

  const handleInquirySubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const customerName = String(fd.get("customerName") || "").trim();
    const phone = String(fd.get("phone") || "").trim();
    const email = String(fd.get("email") || "").trim();
    const numericId = activeModalItem
      ? Number(String(activeModalItem.id).replace(/^db-/, ""))
      : NaN;

    try {
      await enquiriesApi.create({
        enquiryType: "PACKAGE_ENQUIRY",
        customerName,
        phone,
        email,
        subject: activeModalItem ? `Heritage Enquiry: ${activeModalItem.title}` : "India Heritage Enquiry",
        destination: activeModalItem?.location || "India",
        packageId: !isNaN(numericId) && numericId > 0 ? numericId : undefined,
        message: `Interested in heritage experience: ${activeModalItem?.title || "Heritage Tour"} (${activeModalItem?.duration || ""})`,
      });
      setInquirySubmitted(true);
    } catch (err: any) {
      alert(err?.message || "Failed to submit inquiry. Please try again.");
    }
  };

  return (
    <main className="events-page font-sans">
      {/* =====================================================
          1. HERO SECTION (India Heritage & Royal Legacies)
          ===================================================== */}
      <section className="events-hero">
        <div className="container">
          <div className="row align-items-center g-5">
            {/* Left Content */}
            <div className="col-lg-6">
              <div className="events-eyebrow">
                <Crown size={15} color="#e11d48" />
                <span>TIMELESS LEGACIES</span>
                <span className="events-eyebrow-dots">•</span>
                <span>SACRED GHATS</span>
                <span className="events-eyebrow-dots">•</span>
                <span>ROYAL FORTS</span>
              </div>

              <h1 className="events-hero-title font-serif">
                India Heritage &amp;
                <span className="gradient-text">Cultural Journeys</span>
              </h1>

              <p className="events-hero-subtitle">
                Journey through centuries of architectural wonder, royal Mewar palaces, illuminated sacred ghats, and living spiritual traditions crafted with utmost elegance.
              </p>

              {/* 3 Heritage Badges Row */}
              <div className="events-features-row">
                <div className="events-feature-item">
                  <div className="events-feature-icon purple">
                    <Landmark size={20} />
                  </div>
                  <div className="events-feature-text">
                    <strong>UNESCO Wonders</strong>
                    <span>World heritage marvels</span>
                  </div>
                </div>

                <div className="events-feature-item">
                  <div className="events-feature-icon pink">
                    <Crown size={20} />
                  </div>
                  <div className="events-feature-text">
                    <strong>Royal Palace Stays</strong>
                    <span>Authentic havelis &amp; resorts</span>
                  </div>
                </div>

                <div className="events-feature-item">
                  <div className="events-feature-icon peach">
                    <Flame size={20} />
                  </div>
                  <div className="events-feature-text">
                    <strong>Living Traditions</strong>
                    <span>Exclusive festival access</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Collage Visual Art */}
            <div className="col-lg-6">
              <div className="events-hero-collage-wrap">
                <div className="events-collage-bg-blob" />

                <div className="events-collage-grid">
                  {/* Top-Left Image: Royal Rajasthan Palace */}
                  <div className="events-collage-card collage-top-left">
                    <img
                      src="/images/romantic-royal.jpg"
                      alt="Royal Lake Palace Udaipur"
                    />
                  </div>

                  {/* Center Main Image: Varanasi Dev Deepawali */}
                  <div className="events-collage-card collage-center-main">
                    <img
                      src="https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?auto=format&fit=crop&w=800&q=80"
                      alt="Varanasi Dev Deepawali Ganga Ghats"
                    />
                  </div>

                  {/* Top-Right Image: Hampi Stone Chariot */}
                  <div className="events-collage-card collage-top-right">
                    <img
                      src="https://images.unsplash.com/photo-1600100397608-f010f445b9b4?auto=format&fit=crop&w=700&q=80"
                      alt="Hampi Stone Chariot UNESCO Heritage"
                    />
                  </div>

                  {/* Bottom-Right Image: Golden Temple */}
                  <div className="events-collage-card collage-bottom-right">
                    <img
                      src="https://images.unsplash.com/photo-1514222134-b57cbb8ce073?auto=format&fit=crop&w=700&q=80"
                      alt="Golden Temple Harmandir Sahib Amritsar"
                    />
                  </div>
                </div>

                <div className="events-floating-orb-1" />
                <div className="events-floating-orb-2" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
          2. FLOATING SEARCH & FILTER CARD
          ===================================================== */}
      <div className="container events-search-container">
        <div className="events-search-card">
          <div className="events-search-title-block">
            <small>DISCOVER YOUR HERITAGE</small>
            <strong>EXPEDITION</strong>
          </div>

          <div className="events-search-field-group">
            {/* Region Field */}
            <div className="events-search-field">
              <span className="events-field-icon">
                <MapPin size={18} />
              </span>
              <select
                value={selectedRegion}
                onChange={(e) => setSelectedRegion(e.target.value)}
                aria-label="Filter by Region"
              >
                <option value="All">All Regions</option>
                <option value="Rajasthan">Rajasthan (Royal Forts)</option>
                <option value="North India">North India (Ganges &amp; Punjab)</option>
                <option value="South India">South India (Hampi &amp; Mysore)</option>
                <option value="Central India">Central India (Khajuraho)</option>
                <option value="West India">West India (Gujarat &amp; Kutch)</option>
              </select>
            </div>

            {/* Heritage Category Field */}
            <div className="events-search-field">
              <span className="events-field-icon">
                <Landmark size={18} />
              </span>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                aria-label="Filter by Heritage Type"
              >
                <option value="All">All Heritage Types</option>
                <option value="Royal Palaces & Forts">Royal Palaces &amp; Forts</option>
                <option value="Spiritual & Sacred Ghats">Spiritual &amp; Sacred Ghats</option>
                <option value="UNESCO World Heritage">UNESCO World Heritage</option>
                <option value="Cultural Festivals">Cultural Festivals &amp; Utsavs</option>
              </select>
            </div>

            {/* Month Field */}
            <div className="events-search-field">
              <span className="events-field-icon">
                <Calendar size={18} />
              </span>
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                aria-label="Filter by Travel Season"
              >
                <option value="All">All Travel Seasons</option>
                <option value="OCT">October (Dasara &amp; Royal Autumn)</option>
                <option value="NOV">November (Pushkar &amp; Dev Deepawali)</option>
                <option value="DEC">December (Rann Utsav &amp; Hampi)</option>
                <option value="JAN">January (Jaipur Lit &amp; Heritage)</option>
                <option value="FEB">February (Khajuraho Dance &amp; Desert)</option>
                <option value="MAR">March (Braj Holi &amp; Spring)</option>
              </select>
            </div>

            {/* Search Submit Button */}
            <button
              className="events-search-submit-btn"
              type="button"
              onClick={() => {
                const el = document.getElementById("heritage-catalog");
                el?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              <Search size={18} />
              <span>Explore Journeys</span>
            </button>
          </div>
        </div>
      </div>

      {/* =====================================================
          3. TRENDING HERITAGE JOURNEYS SHOWCASE CAROUSEL
          ===================================================== */}
      <section className="events-popular-section">
        <div className="container">
          <div className="events-section-header">
            <div>
              <div className="events-section-eyebrow">FEATURED EXPEDITIONS</div>
              <h2 className="events-section-title font-serif">
                Iconic Heritage Itineraries
              </h2>
            </div>

            <div className="d-flex align-items-center gap-2">
              <button
                type="button"
                className="events-carousel-nav-btn me-2"
                onClick={handleScrollLeft}
                aria-label="Previous Heritage Tours"
                style={{ position: "static", transform: "none" }}
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                className="events-carousel-nav-btn"
                onClick={handleScrollRight}
                aria-label="Next Heritage Tours"
                style={{ position: "static", transform: "none" }}
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>

          {/* Horizontal Track Carousel */}
          <div className="events-carousel-wrapper">
            <div className="events-carousel-track" ref={carouselRef}>
              {journeysList.map((item) => (
                <div
                  className="events-card"
                  key={item.id}
                  onClick={() => handleBookClick(item)}
                >
                  <div className="events-card-media">
                    <img
                      src={item.image}
                      alt={`${item.title} - ${item.location}`}
                      loading="lazy"
                    />

                    <div className="events-card-date-badge">
                      {item.dateBadge}
                    </div>

                    <div className="events-card-action-icon red">
                      <Crown size={18} />
                    </div>
                  </div>

                  <div className="events-card-content">
                    <h3 className="events-card-title">{item.title}</h3>
                    <div className="events-card-location">
                      <MapPin size={13} color="#e11d48" />
                      <span>{item.location}</span>
                    </div>
                    <div className="d-flex justify-content-between align-items-center mt-2 pt-2 border-top">
                      <small className="text-muted fw-medium">{item.duration}</small>
                      <strong className="text-danger">{item.price}</strong>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
          4. HERITAGE CATALOG & FILTER TABS
          ===================================================== */}
      <section className="events-filter-section" id="heritage-catalog">
        <div className="container">
          <div className="text-center mb-4">
            <div className="events-section-eyebrow justify-content-center">
              EXPLORE BY THEME
            </div>
            <h2 className="events-section-title font-serif">
              Curated Heritage Catalog
            </h2>
            <p className="text-muted mx-auto" style={{ maxWidth: "600px" }}>
              Filter through royal fort retreats, mystical river ghats, temple marvels, and authentic cultural gatherings.
            </p>
          </div>

          {/* Category Filter Pills */}
          <div className="events-tab-pills">
            {categories.map((cat) => (
              <button
                key={cat}
                className={`events-tab-btn ${selectedCategory === cat ? "active" : ""}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Month Selector Pills */}
          <div className="d-flex align-items-center gap-2 mb-4 justify-content-center flex-wrap">
            <small className="fw-bold text-muted me-2">FILTER BY SEASON / MONTH:</small>
            <div className="events-month-pills">
              {months.map((m) => (
                <button
                  key={m}
                  className={`events-month-pill ${selectedMonth === m ? "active" : ""}`}
                  onClick={() => setSelectedMonth(m)}
                >
                  {m === "All" ? "All Seasons" : m}
                </button>
              ))}
            </div>
          </div>

          {/* Events Grid */}
          <div className="row g-4 mt-2">
            {filteredJourneys.length > 0 ? (
              filteredJourneys.map((ev) => (
                <div className="col-md-6 col-lg-4" key={ev.id}>
                  <div className="events-grid-card">
                    <div className="events-grid-img-wrap">
                      <img
                        src={ev.image}
                        alt={`${ev.title} - ${ev.location}`}
                        loading="lazy"
                      />
                      <span className="events-category-tag text-center">
                        {ev.category}
                      </span>
                    </div>

                    <div className="events-grid-body">
                      <div className="events-grid-top-row">
                        <span className="events-grid-date-pill">
                          {ev.dateBadge}
                        </span>
                        <span className="events-grid-loc" title={ev.location}>
                          <MapPin size={11} color="#e11d48" style={{ flexShrink: 0 }} />
                          <span>{ev.location}</span>
                        </span>
                      </div>

                      <h3 className="events-grid-title">{ev.title}</h3>
                      <p className="events-grid-desc">{ev.description}</p>

                      <div className="events-grid-meta">
                        <div className="events-meta-price">
                          <small>Starting Package</small>
                          <strong>{ev.price}</strong>
                          <span className="events-price-unit">/ person</span>
                        </div>

                        <button
                          type="button"
                          className="events-book-btn"
                          onClick={() => handleBookClick(ev)}
                        >
                          <span>View Details</span>
                          <ArrowRight size={12} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-12 text-center py-5">
                <div className="p-5 bg-white shadow-sm rounded-4 border">
                  <h4 className="fw-bold text-dark mb-2">
                    No heritage journeys match your current filter
                  </h4>
                  <p className="text-muted mb-3">
                    Try adjusting your category, region, or month selection.
                  </p>
                  <button
                    type="button"
                    className="rs-btn-pill rs-btn-primary"
                    onClick={() => {
                      setSelectedCategory("All");
                      setSelectedRegion("All");
                      setSelectedMonth("All");
                    }}
                  >
                    Reset All Filters
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* =====================================================
          5. WHY TRAVEL INDIA HERITAGE WITH RS HOLIDAYS
          ===================================================== */}
      <section className="events-why-section">
        <div className="container">
          <div className="text-center mb-5">
            <div className="events-section-eyebrow justify-content-center">
              ROYAL HOSPITALITY GUARANTEE
            </div>
            <h2 className="events-section-title font-serif">
              Why Travel India Heritage With RS Holidays?
            </h2>
          </div>

          <div className="row g-4">
            <div className="col-md-6 col-lg-3">
              <div className="events-why-card">
                <div className="events-why-icon-wrap"><Landmark size={26} /></div>
                <h4>Palace &amp; Haveli Stays</h4>
                <p>
                  Stay in authentic restored royal palaces and luxury boutique havelis steeped in authentic regal history.
                </p>
              </div>
            </div>

            <div className="col-md-6 col-lg-3">
              <div className="events-why-card">
                <div className="events-why-icon-wrap"><ScrollText size={26} /></div>
                <h4>Historian Storytellers</h4>
                <p>
                  Govt.-certified cultural storytellers and archaeologists reveal hidden architecture tales and folklore.
                </p>
              </div>
            </div>

            <div className="col-md-6 col-lg-3">
              <div className="events-why-card">
                <div className="events-why-icon-wrap"><Ticket size={26} /></div>
                <h4>VIP Entry &amp; Aarti Passes</h4>
                <p>
                  Skip long public queues with priority monument access, private boat seating, and special temple passes.
                </p>
              </div>
            </div>

            <div className="col-md-6 col-lg-3">
              <div className="events-why-card">
                <div className="events-why-icon-wrap"><Car size={26} /></div>
                <h4>Chauffeured Luxury</h4>
                <p>
                  Impeccable AC luxury vehicle transfers, punctual airport escorts, and 24/7 on-ground concierge care.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
          6. CTA BANNER (Custom Heritage Journey)
          ===================================================== */}
      <section className="events-cta-section">
        <div className="container">
          <div className="events-cta-box">
            <div className="events-cta-content">
              <h2 className="font-serif">Looking for a Tailor-Made Heritage Route?</h2>
              <p>
                From private golden triangle palace circuits and sacred Kumbh/Ganga retreats to Khajuraho and Hampi archaeological expeditions, our destination specialists craft your customized dream itinerary.
              </p>
              <button
                type="button"
                className="events-cta-btn"
                onClick={() => {
                  if (journeysList.length > 0) {
                    handleBookClick(journeysList[0]);
                  }
                }}
              >
                <span>Plan Custom Heritage Journey</span>
                <span>→</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
          7. HERITAGE INQUIRY / DETAILS MODAL
          ===================================================== */}
      {activeModalItem && (
        <div className="events-modal-overlay show">
          <div className="events-modal-container">
            <button
              type="button"
              className="events-modal-close-btn"
              onClick={() => setActiveModalItem(null)}
              aria-label="Close Modal"
            >
              <X size={18} />
            </button>

            <div className="position-relative" style={{ height: "250px" }}>
              <img
                src={activeModalItem.image}
                alt={`${activeModalItem.title} - ${activeModalItem.location}`}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  borderTopLeftRadius: "28px",
                  borderTopRightRadius: "28px",
                }}
              />
              <div
                className="position-absolute bottom-0 start-0 w-100 p-4 text-white"
                style={{
                  background:
                    "linear-gradient(transparent, rgba(15,23,42,0.92))",
                }}
              >
                <span className="badge bg-danger mb-2 px-3 py-1 rounded-pill">
                  {activeModalItem.dateBadge}
                </span>
                <h3 className="fw-bold m-0 fs-3 font-serif">{activeModalItem.title}</h3>
                <small className="opacity-75">
                  <span className="d-inline-flex align-items-center gap-1"><MapPin size={13} /> {activeModalItem.location}</span> • <span className="d-inline-flex align-items-center gap-1"><Clock size={13} /> {activeModalItem.duration}</span>
                </small>
              </div>
            </div>

            <div className="p-4">
              {!inquirySubmitted ? (
                <>
                  <p className="text-muted mb-4">{activeModalItem.description}</p>

                  <h5 className="fw-bold text-dark mb-2">Key Highlights:</h5>
                  <div className="row g-2 mb-3">
                    {activeModalItem.highlights.map((hl, i) => (
                      <div className="col-sm-6" key={i}>
                        <div className="d-flex align-items-center gap-2 p-2 bg-light rounded-3">
                          <Sparkles size={14} className="text-warning flex-shrink-0" />
                          <span className="small text-dark fw-medium">{hl}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <h5 className="fw-bold text-dark mb-2">Package Inclusions:</h5>
                  <div className="row g-2 mb-4">
                    {activeModalItem.inclusions.map((inc, i) => (
                      <div className="col-sm-6" key={i}>
                        <div className="d-flex align-items-center gap-2 p-2 bg-light rounded-3">
                          <CheckCircle2 size={14} className="text-success flex-shrink-0" />
                          <span className="small text-dark fw-medium">{inc}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <hr className="my-4" />

                  <h5 className="fw-bold text-dark mb-3">
                    Inquire / Reserve Your Experience:
                  </h5>
                  <form onSubmit={handleInquirySubmit} className="row g-3">
                    <div className="col-md-6">
                      <input
                        type="text"
                        name="customerName"
                        className="form-control rounded-3 py-2 fs-7"
                        placeholder="Your Full Name"
                        required
                      />
                    </div>
                    <div className="col-md-6">
                      <input
                        type="tel"
                        name="phone"
                        className="form-control rounded-3 py-2 fs-7"
                        placeholder="Phone / WhatsApp Number"
                        required
                      />
                    </div>
                    <div className="col-md-12">
                      <input
                        type="email"
                        name="email"
                        className="form-control rounded-3 py-2 fs-7"
                        placeholder="Email Address"
                        required
                      />
                    </div>
                    <div className="col-12 d-flex justify-content-between align-items-center mt-4">
                      <div>
                        <small className="text-muted d-block">Starting from</small>
                        <strong className="fs-4 text-danger">
                          {activeModalItem.price}
                        </strong>
                        <small className="text-muted"> / person</small>
                      </div>

                      <button
                        type="submit"
                        className="events-search-submit-btn py-2 px-4"
                      >
                        Send Booking Request →
                      </button>
                    </div>
                  </form>
                </>
              ) : (
                <div className="text-center py-5">
                  <div className="d-inline-flex text-success mb-3"><CheckCircle2 size={54} strokeWidth={1.8} /></div>
                  <h4 className="fw-bold text-dark mb-2">
                    Inquiry Received Successfully!
                  </h4>
                  <p className="text-muted mx-auto mb-4" style={{ maxWidth: "440px" }}>
                    Thank you for your interest in{" "}
                    <strong>{activeModalItem.title}</strong>. Our destination specialist will reach out on WhatsApp / Phone within 2 hours with the day-by-day customized itinerary.
                  </p>
                  <button
                    type="button"
                    className="btn btn-dark rounded-pill px-4"
                    onClick={() => setActiveModalItem(null)}
                  >
                    Done
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}