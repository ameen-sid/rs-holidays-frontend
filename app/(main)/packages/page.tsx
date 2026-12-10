"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ALL_PACKAGES, PackageData } from "@/src/data/packagesData";
import { packagesApi, BackendPackage } from "@/src/services/api";
import { Clock, ArrowRight, Filter, RefreshCw, Sparkles, Zap, MapPin, Globe, Heart, Shield, Compass, Calendar } from "lucide-react";
import "@/src/styles/upcoming-trips.css";
import { useCurrency } from "@/src/context/CurrencyContext";

interface ExtendedPackageData extends PackageData {
  isLuxury?: boolean;
  isLastMinute?: boolean;
  isDomestic?: boolean;
  isDevine?: boolean;
  isRomantic?: boolean;
  isHeritage?: boolean;
}

function mapBackendToPackageData(b: BackendPackage): ExtendedPackageData {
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
        description: b.itenary || b.itenaries || b.packageDescription || b.overview || "",
      },
    ];
  }

  let detailsList: string[] = [];
  try {
    const parsed = JSON.parse(b.importantDetails);
    if (Array.isArray(parsed)) detailsList = parsed;
    else if (b.importantDetails) detailsList = [b.importantDetails];
  } catch {
    detailsList = b.importantDetails ? b.importantDetails.split("\n").filter(Boolean) : [];
  }

  const slug = `${b.packageName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")}-${b.id}`;

  return {
    id: b.id,
    slug: slug,
    title: b.packageName,
    fullName: `${b.packageName} (${b.fromPlace} to ${b.toPlace})`,
    state: b.toPlace || b.state || "India",
    duration: b.totalDuration || `${b.totalDays} Days / ${b.totalNights} Nights`,
    price: String(b.price ?? b.prices ?? 15000),
    image: "/images/kheerganga-trek.png",
    video: b.packageVideo || undefined,
    rating: String(b.ratings || "4.8"),
    reviews: "100+",
    bestFor: b.activities || "Sightseeing, Guided Tour",
    itinerary: itineraryList,
    importantDetails: detailsList.length > 0 ? detailsList : [b.includedInPackage || "Standard accommodation included"],
    isLuxury: b.isLuxury,
    isLastMinute: b.isLastMinute,
    isDomestic: b.isDomestic,
    isDevine: b.isDevine,
    isRomantic: b.isRomantic,
    isHeritage: b.isHeritage,
  };
}

const CATEGORY_FILTERS = [
  { id: "all", label: "All Packages", icon: Compass },
  { id: "lastmin", label: "Last Minute", icon: Zap },
  { id: "domestic", label: "Domestic Escapes", icon: MapPin },
  { id: "international", label: "International Trips", icon: Globe },
  { id: "luxury", label: "Luxury Packages", icon: Sparkles },
  { id: "devine", label: "Divine Pathways", icon: Shield },
  { id: "weekend", label: "Weekend Getaways", icon: Calendar },
  { id: "romantic", label: "Romantic Escapes", icon: Heart },
  { id: "heritage", label: "India Heritage", icon: Compass },
];

export default function PackagesPage() {
  const { formatPrice } = useCurrency();
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedState, setSelectedState] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [packagesList, setPackagesList] = useState<ExtendedPackageData[]>(ALL_PACKAGES);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const fetchPackages = async (search?: string, categoryFilter = selectedCategory) => {
    setIsLoading(true);
    try {
      const params: any = {};
      if (search) params.search = search;
      if (categoryFilter === "luxury") params.isLuxury = true;
      else if (categoryFilter === "lastmin") params.isLastMinute = true;
      else if (categoryFilter === "domestic") params.isDomestic = true;
      else if (categoryFilter === "devine") params.isDevine = true;
      else if (categoryFilter === "romantic") params.isRomantic = true;
      else if (categoryFilter === "heritage") params.isHeritage = true;

      const res = await packagesApi.getAll(Object.keys(params).length > 0 ? params : undefined);
      if (res.success && Array.isArray(res.data) && res.data.length > 0) {
        const livePackages = res.data.map(mapBackendToPackageData);
        setPackagesList(livePackages);
      } else {
        setPackagesList(ALL_PACKAGES);
      }
    } catch {
      setPackagesList(ALL_PACKAGES);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPackages(searchQuery, selectedCategory);
  }, [selectedCategory]);

  const states = [
    "All",
    "Himachal Pradesh",
    "Uttarakhand",
    "Rajasthan",
    "Ladakh",
    "Jammu & Kashmir",
    "Kerala",
    "Meghalaya",
    "Tamil Nadu / Karnataka",
  ];

  const filteredPackages = packagesList.filter((pkg) => {
    // 1. Category Filter
    const matchesCategory = () => {
      if (selectedCategory === "all") return true;
      if (selectedCategory === "lastmin") return Boolean(pkg.isLastMinute);
      if (selectedCategory === "luxury") return Boolean(pkg.isLuxury);
      if (selectedCategory === "devine") {
        return (
          Boolean(pkg.isDevine) ||
          pkg.title.toLowerCase().includes("temple") ||
          pkg.title.toLowerCase().includes("kashi") ||
          pkg.title.toLowerCase().includes("varanasi") ||
          pkg.title.toLowerCase().includes("chardham") ||
          pkg.title.toLowerCase().includes("kailash") ||
          pkg.title.toLowerCase().includes("jyotirlinga") ||
          pkg.title.toLowerCase().includes("yatra") ||
          pkg.title.toLowerCase().includes("darshan")
        );
      }
      if (selectedCategory === "romantic") {
        return (
          Boolean(pkg.isRomantic) ||
          pkg.title.toLowerCase().includes("honeymoon") ||
          pkg.title.toLowerCase().includes("romantic") ||
          pkg.title.toLowerCase().includes("bali")
        );
      }
      if (selectedCategory === "heritage") {
        return (
          Boolean(pkg.isHeritage) ||
          pkg.title.toLowerCase().includes("rajasthan") ||
          pkg.title.toLowerCase().includes("heritage") ||
          pkg.title.toLowerCase().includes("jaipur") ||
          pkg.title.toLowerCase().includes("udaipur")
        );
      }
      if (selectedCategory === "weekend") {
        return (
          pkg.duration.includes("1 Day") ||
          pkg.duration.includes("2 Day") ||
          pkg.duration.includes("3 Day") ||
          pkg.title.toLowerCase().includes("weekend") ||
          pkg.title.toLowerCase().includes("getaway")
        );
      }
      if (selectedCategory === "international") {
        const intlPlaces = ["bali", "thailand", "vietnam", "dubai", "europe", "maldives", "singapore", "bhutan"];
        return pkg.isDomestic === false || intlPlaces.some((p) => pkg.title.toLowerCase().includes(p) || pkg.state.toLowerCase().includes(p));
      }
      if (selectedCategory === "domestic") {
        return pkg.isDomestic !== false;
      }
      return true;
    };

    // 2. State Filter
    const matchesState =
      selectedState === "All" ||
      pkg.state.toLowerCase().includes(selectedState.toLowerCase());

    // 3. Search Query
    const matchesSearch =
      pkg.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pkg.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pkg.state.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesCategory() && matchesState && matchesSearch;
  });

  return (
    <div className="packages-page-wrapper bg-light min-vh-100 py-5">
      <div className="container-lg">
        {/* =========================================
            HERO HEADER BANNER
        ========================================= */}
        <div className="bg-rs-gradient rounded-4 p-4 p-md-5 text-white mb-5 shadow-lg position-relative overflow-hidden">
          <div className="position-relative z-2">
            <div className="d-flex align-items-center gap-2 mb-3 flex-wrap">
              <span className="badge bg-white text-danger fw-bold text-uppercase px-3 py-2 rounded-pill shadow-sm d-inline-flex align-items-center gap-2">
                <Sparkles size={14} /> TOUR PACKAGES &amp; EXPEDITIONS
              </span>
            </div>
            <h1 className="fw-bold display-5 mb-3">
              Indian & Global <span className="fst-italic text-warning">Holiday Packages</span>
            </h1>

          </div>
        </div>

        {/* =========================================
            SPECIAL CATEGORY FILTER TABS
        ========================================= */}
        <div className="bg-white rounded-4 p-3 p-md-4 shadow-sm mb-4">
          <div className="d-flex align-items-center justify-content-between mb-3 flex-wrap gap-2">
            <div className="d-flex align-items-center gap-2">
              <Filter size={18} className="text-danger" />
              <span className="fw-bold text-dark fs-6">Filter by Travel Category</span>
            </div>
            <span className="text-muted small">
              Showing <strong>{filteredPackages.length}</strong> matching packages
            </span>
          </div>

          <div className="d-flex flex-wrap gap-2 pb-2">
            {CATEGORY_FILTERS.map((cat) => {
              const Icon = cat.icon;
              const isSelected = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`btn rounded-pill px-3 py-2 text-nowrap d-inline-flex align-items-center gap-2 transition-all ${isSelected
                    ? "btn-danger fw-bold shadow-sm"
                    : "btn-outline-secondary border-0 bg-light text-dark hover-light"
                    }`}
                  style={{ fontSize: "13.5px" }}
                >
                  <Icon size={15} />
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* =========================================
            STATE FILTERS & SEARCH
        ========================================= */}
        {/* <div className="bg-white rounded-4 p-3 p-md-4 shadow-sm mb-5">
          <div className="row g-3 align-items-center mb-3">
            <div className="col-12 col-md-6">
              <div className="d-flex align-items-center gap-2">
                <MapPin size={18} className="text-danger" />
                <span className="fw-bold text-dark fs-6">Filter by State / Region</span>
              </div>
            </div>
            <div className="col-12 col-md-6">
              <div className="d-flex gap-2">
                <input
                  type="text"
                  className="form-control rounded-pill px-4 shadow-none border"
                  placeholder="Search by package name or state..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => fetchPackages(searchQuery)}
                  className="btn btn-outline-secondary rounded-pill px-3"
                  title="Refresh Packages"
                >
                  <RefreshCw size={16} className={isLoading ? "animate-spin" : ""} />
                </button>
              </div>
            </div>
          </div>

          <div className="d-flex flex-wrap gap-2 pt-2 border-top">
            {states.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setSelectedState(st)}
                className={`btn rounded-pill px-3 py-1 text-nowrap transition-all ${selectedState === st
                  ? "btn-danger fw-bold shadow-sm"
                  : "btn-outline-secondary border-0 bg-light text-dark"
                  }`}
                style={{ fontSize: "13px" }}
              >
                {st === "All" ? `All Regions` : st}
              </button>
            ))}
          </div>
        </div> */}

        {/* =========================================
            PACKAGES GRID
        ========================================= */}
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h3 className="fw-bold text-dark mb-0">
            Showing <span className="text-danger">{filteredPackages.length}</span> Packages
          </h3>
          {isLoading && (
            <div className="text-muted small d-flex align-items-center gap-2">
              <div className="spinner-border spinner-border-sm text-danger" role="status" />
              <span>Updating packages...</span>
            </div>
          )}
        </div>

        {filteredPackages.length === 0 ? (
          <div className="text-center py-5 bg-white rounded-4 shadow-sm p-4">
            <p className="fs-5 text-muted mb-3">No packages found matching your filter criteria.</p>
            <button
              onClick={() => {
                setSelectedCategory("all");
                setSelectedState("All");
                setSearchQuery("");
                fetchPackages();
              }}
              className="btn btn-danger rounded-pill px-4"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="row g-4">
            {filteredPackages.map((pkg) => {
              const shortDuration = pkg.duration ? pkg.duration.split("(")[0].trim() : "";
              const waveGradId = `pkg-wave-grad-${pkg.id}`;
              return (
                <div key={pkg.id} className="col-12 col-md-6 col-lg-4 col-xxl-3">
                  <Link
                    href={`/packages/${pkg.slug}`}
                    className="pkg-wave-card text-decoration-none d-flex flex-column h-100"
                  >
                    <div className="pkg-wave-media">
                      <img
                        src={pkg.image}
                        alt={pkg.title}
                        className="pkg-wave-img"
                        loading="lazy"
                      />

                      {/* Top-right rating pill */}
                      <div className="pkg-wave-rating">
                        <svg
                          className="pkg-wave-star"
                          viewBox="0 0 24 24"
                          fill="currentColor"
                          aria-hidden="true"
                        >
                          <path d="M12 2l2.92 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.08-1.01L12 2z" />
                        </svg>
                        <span>{pkg.rating}</span>
                      </div>

                      {/* Signature S-curve wave divider with red-to-blue gradient edge */}
                      <svg
                        className="pkg-wave-divider"
                        viewBox="0 0 400 56"
                        preserveAspectRatio="none"
                        aria-hidden="true"
                      >
                        <defs>
                          <linearGradient id={waveGradId} x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="#e30613" />
                            <stop offset="55%" stopColor="#b01552" />
                            <stop offset="100%" stopColor="#2e3192" />
                          </linearGradient>
                        </defs>
                        {/* White wave base */}
                        <path
                          d="M0,30 C85,3 175,23 265,40 C320,50 365,47 400,35 L400,60 L0,60 Z"
                          fill="#ffffff"
                        />
                        {/* Gradient ribbon strictly along the top curve (never reaches bottom seam) */}
                        <path
                          d="M0,24 C85,-4 175,18 265,36 C320,47 365,44 400,32 L400,37 C365,49 320,52 265,42 C175,25 85,5 0,32 Z"
                          fill={`url(#${waveGradId})`}
                        />
                      </svg>
                    </div>

                    <div className="pkg-wave-body d-flex flex-column flex-grow-1 justify-content-between">
                      <div>
                        <div className="pkg-wave-location">
                          <svg
                            className="pkg-wave-pin"
                            viewBox="0 0 24 24"
                            fill="currentColor"
                            aria-hidden="true"
                          >
                            <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z" />
                          </svg>
                          <span className="pkg-wave-state">{pkg.state}</span>
                        </div>

                        <h5 className="pkg-wave-title">{pkg.title}</h5>
                      </div>

                      <div className="pkg-wave-footer">
                        <Calendar size={18} strokeWidth={2} className="pkg-wave-cal-icon" />
                        <span className="pkg-wave-duration">{shortDuration}</span>
                      </div>
                    </div>

                    <div className="pkg-wave-bottom-bar" aria-hidden="true" />
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
