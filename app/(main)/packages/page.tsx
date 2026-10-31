"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ALL_PACKAGES, PackageData } from "@/src/data/packagesData";
import { packagesApi, BackendPackage } from "@/src/services/api";
import { Clock, ArrowRight, Filter, RefreshCw, Database } from "lucide-react";
import "@/src/styles/upcoming-trips.css";
import { useCurrency } from "@/src/context/CurrencyContext";

function mapBackendToPackageData(b: BackendPackage): PackageData {
  let itineraryList: any[] = [];
  try {
    const parsed = JSON.parse(b.itenary);
    if (Array.isArray(parsed)) itineraryList = parsed;
  } catch {
    itineraryList = [
      {
        day: "Day 1",
        title: `${b.fromPlace} to ${b.toPlace}`,
        description: b.itenary || b.packageDescription,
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
    state: b.toPlace,
    duration: b.totalDuration || `${b.totalDays} Days / ${b.totalNights} Nights`,
    price: String(b.price),
    image: "/images/kheerganga-trek.png",
    video: b.packageVideo || undefined,
    rating: String(b.ratings || "4.8"),
    reviews: "100+",
    bestFor: b.activities || "Sightseeing, Guided Tour",
    itinerary: itineraryList,
    importantDetails: detailsList.length > 0 ? detailsList : [b.includedInPackage || "Standard accommodation included"],
  };
}

export default function PackagesPage() {
  const { formatPrice } = useCurrency();
  const [selectedState, setSelectedState] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [packagesList, setPackagesList] = useState<PackageData[]>(ALL_PACKAGES);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isUsingLiveBackend, setIsUsingLiveBackend] = useState<boolean>(false);

  const fetchPackages = async (search?: string) => {
    setIsLoading(true);
    try {
      const res = await packagesApi.getAll(search ? { search } : undefined);
      if (res.success && Array.isArray(res.data) && res.data.length > 0) {
        const livePackages = res.data.map(mapBackendToPackageData);
        setPackagesList(livePackages);
        setIsUsingLiveBackend(true);
      } else {
        // Fallback to static packages if database currently has no records
        setPackagesList(ALL_PACKAGES);
        setIsUsingLiveBackend(false);
      }
    } catch {
      // Backend unavailable: fallback gracefully to local catalogue
      setPackagesList(ALL_PACKAGES);
      setIsUsingLiveBackend(false);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPackages();
  }, []);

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
    const matchesState =
      selectedState === "All" ||
      pkg.state.toLowerCase().includes(selectedState.toLowerCase());
    const matchesSearch =
      pkg.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pkg.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pkg.state.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesState && matchesSearch;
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
              <span className="badge bg-white text-danger fw-bold text-uppercase px-3 py-2 rounded-pill">
                ✦ TOUR PACKAGES ✦
              </span>
              {isUsingLiveBackend && (
                <span className="badge bg-success text-white px-3 py-2 rounded-pill d-inline-flex align-items-center gap-1">
                  <Database size={13} />
                  <span>Live Backend Data</span>
                </span>
              )}
            </div>
            <h1 className="fw-bold display-5 mb-3">
              Handcrafted Indian <span className="fst-italic text-warning">Holiday Packages</span>
            </h1>
            <p className="fs-6 text-white-50 max-w-700">
              Explore detailed day-wise itineraries, high-altitude treks, cultural expeditions, and scenic getaways across India&apos;s top destinations.
            </p>
          </div>
        </div>

        {/* =========================================
            STATE FILTERS & SEARCH
        ========================================= */}
        <div className="bg-white rounded-4 p-3 p-md-4 shadow-sm mb-5">
          <div className="row g-3 align-items-center mb-3">
            <div className="col-12 col-md-6">
              <div className="d-flex align-items-center gap-2">
                <Filter size={18} className="text-danger" />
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

          {/* State Filter Pills */}
          <div className="d-flex flex-wrap gap-2 pt-2 border-top">
            {states.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setSelectedState(st)}
                className={`btn rounded-pill px-3 py-1 text-nowrap transition-all ${
                  selectedState === st
                    ? "btn-danger fw-bold shadow-sm"
                    : "btn-outline-secondary border-0 bg-light text-dark"
                }`}
                style={{ fontSize: "14px" }}
              >
                {st === "All" ? `All Packages (${packagesList.length})` : st}
              </button>
            ))}
          </div>
        </div>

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
          <div className="text-center py-5 bg-white rounded-4 shadow-sm">
            <p className="fs-5 text-muted mb-3">No packages found matching your filter criteria.</p>
            <button
              onClick={() => {
                setSelectedState("All");
                setSearchQuery("");
                fetchPackages();
              }}
              className="btn btn-danger rounded-pill px-4"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="row g-4">
            {filteredPackages.map((pkg) => (
              <div key={pkg.id} className="col-12 col-md-6 col-lg-4">
                <div className="card border-0 rounded-4 shadow-sm h-100 overflow-hidden hover-lift transition-all">
                  {/* Card Image / Video */}
                  <div className="position-relative" style={{ height: "220px" }}>
                    <img
                      src={pkg.image}
                      alt={`${pkg.title} - ${pkg.state} Tour Package`}
                      loading="lazy"
                      className="w-100 h-100 object-fit-cover"
                    />
                    <div className="position-absolute top-0 start-0 m-3 d-flex gap-2">
                      <span className="badge bg-rs-gradient text-white px-3 py-2 rounded-pill shadow-sm">
                        📍 {pkg.state}
                      </span>
                      {pkg.video && (
                        <span className="badge bg-dark bg-opacity-75 text-white px-2 py-2 rounded-pill shadow-sm">
                          🎬 Video Tour
                        </span>
                      )}
                    </div>
                    <span className="badge bg-dark bg-opacity-75 text-white position-absolute bottom-0 end-0 m-3 px-3 py-1 rounded-pill small">
                      ★ {pkg.rating} ({pkg.reviews})
                    </span>
                  </div>

                  {/* Card Content */}
                  <div className="card-body p-4 d-flex flex-column">
                    <h4 className="fw-bold text-dark fs-5 mb-2">{pkg.title}</h4>
                    <p className="text-muted small mb-3">{pkg.fullName}</p>

                    <div className="d-flex align-items-center gap-2 text-muted small mb-3">
                      <Clock size={15} className="text-danger" />
                      <span>{pkg.duration}</span>
                    </div>

                    <div className="mt-auto pt-3 border-top d-flex align-items-center justify-content-between">
                      <div>
                        <span className="d-block text-muted small" style={{ fontSize: "11px" }}>
                          Starting From
                        </span>
                        <span className="fw-bold text-danger fs-5">{formatPrice(pkg.price)}</span>
                      </div>
                      <Link
                        href={`/packages/${pkg.slug}`}
                        className="btn btn-outline-danger rounded-pill px-3 py-2 btn-sm fw-bold d-inline-flex align-items-center gap-1"
                      >
                        <span>View Details</span>
                        <ArrowRight size={15} />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
