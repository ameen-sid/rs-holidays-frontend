"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Clock, Star, MapPin, ArrowRight, Sparkles } from "lucide-react";
import { packagesApi, BackendPackage } from "@/src/services/api";
import { getPackageImage } from "@/src/utils/packageImage";
import "@/src/styles/upcoming-trips.css";

function makePkgSlug(pkg: BackendPackage): string {
  return `${pkg.packageName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")}-${pkg.id}`;
}

export default function StatePackagesPage() {
  const params = useParams();
  const stateParam = (params?.state as string) || "himachal-pradesh";

  const formattedState = decodeURIComponent(stateParam)
    .replace(/-/g, " ")
    .replace(/\b\w/g, (l) => l.toUpperCase());

  const [statePackages, setStatePackages] = useState<BackendPackage[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    let active = true;
    async function loadStatePackages() {
      try {
        // Query live backend packages by state, falling back to search if state alias differs
        const res = await packagesApi.getAll({
          state: formattedState,
          isActive: true,
          limit: 50,
        });
        let rows = Array.isArray(res.data) ? res.data : [];
        if (rows.length === 0) {
          const searchRes = await packagesApi.getAll({
            search: formattedState,
            isActive: true,
            limit: 50,
          });
          rows = Array.isArray(searchRes.data) ? searchRes.data : [];
        }
        if (active) {
          setStatePackages(rows);
          setError("");
        }
      } catch (err: unknown) {
        if (active) {
          setError(err instanceof Error ? err.message : "Unable to load packages for this destination.");
          setStatePackages([]);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadStatePackages();
    return () => {
      active = false;
    };
  }, [formattedState]);

  const bannerImage =
    statePackages.length > 0
      ? getPackageImage(statePackages[0])
      : "/images/himachal.png";

  return (
    <div className="state-packages-page bg-light min-vh-100 py-4 py-md-5">
      <div className="container-lg">
        {/* TOP NAVIGATION BAR */}
        <div className="d-flex align-items-center justify-content-between mb-4">
          <Link
            href="/"
            className="btn btn-outline-secondary rounded-pill px-4 btn-sm d-inline-flex align-items-center gap-2 shadow-sm bg-white"
          >
            <ArrowLeft size={16} />
            <span>Back to Home</span>
          </Link>
          <Link
            href="/packages"
            className="btn btn-danger rounded-pill px-4 btn-sm d-inline-flex align-items-center gap-2 shadow-sm"
          >
            <span>View All Packages</span>
            <ArrowRight size={16} />
          </Link>
        </div>

        {/* STATE HERO BANNER */}
        <div
          className="position-relative rounded-4 overflow-hidden mb-5 shadow-lg"
          style={{ minHeight: "320px" }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={bannerImage}
            alt={`${formattedState} Tourism & Travel Holiday Packages - RS Holidays`}
            className="w-100 h-100 object-fit-cover position-absolute top-0 start-0"
          />
          <div
            className="position-absolute top-0 start-0 w-100 h-100"
            style={{
              background:
                "linear-gradient(to right, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.45) 100%)",
            }}
          />

          <div
            className="position-relative z-2 p-4 p-md-5 text-white d-flex flex-column justify-content-center h-100"
            style={{ minHeight: "320px" }}
          >
            <span className="badge bg-danger rounded-pill px-3 py-2 text-uppercase mb-3 align-self-start fw-bold d-inline-flex align-items-center gap-1">
              <MapPin size={14} /> STATE DESTINATION
            </span>
            <h1 className="fw-bold display-4 mb-2 text-white">{formattedState}</h1>
            <p className="fs-6 text-white-50 mb-0" style={{ maxWidth: "600px" }}>
              Explore live handcrafted trekking, sightseeing, and holiday tour packages in {formattedState}.
            </p>
          </div>
        </div>

        {/* PACKAGES GRID */}
        {loading ? (
          <div className="text-center py-5 bg-white rounded-4 shadow-sm p-4 text-muted">
            <div className="spinner-border spinner-border-sm text-danger me-2" role="status" />
            Loading {formattedState} packages...
          </div>
        ) : error ? (
          <div className="alert alert-danger rounded-4 p-4 text-center">
            <p className="mb-3">{error}</p>
            <Link href="/packages" className="btn btn-danger rounded-pill px-4">
              Browse All Packages
            </Link>
          </div>
        ) : statePackages.length === 0 ? (
          <div className="text-center py-5 bg-white rounded-4 shadow-sm p-4">
            <Sparkles size={48} className="text-muted mb-3" />
            <h4 className="fw-bold text-dark">No packages found for {formattedState}</h4>
            <p className="text-muted">
              Explore our full catalog of live trips across India and international destinations.
            </p>
            <Link href="/packages" className="btn btn-danger rounded-pill px-4 py-2 mt-2">
              View All Packages
            </Link>
          </div>
        ) : (
          <div className="row g-4">
            {statePackages.map((pkg) => {
              const slug = makePkgSlug(pkg);
              const priceVal = pkg.prices ?? pkg.price ?? 0;
              return (
                <div className="col-12 col-md-6 col-lg-4" key={pkg.id}>
                  <div className="card h-100 border-0 shadow-sm rounded-4 overflow-hidden bg-white">
                    <div className="position-relative" style={{ height: "220px" }}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={getPackageImage(pkg)}
                        alt={pkg.packageName}
                        className="w-100 h-100 object-fit-cover"
                      />
                      <span className="badge bg-dark bg-opacity-75 position-absolute top-0 start-0 m-3 rounded-pill px-3 py-2 d-inline-flex align-items-center gap-1">
                        <Clock size={13} />
                        {pkg.totalDays}D / {pkg.totalNights}N
                      </span>
                      {pkg.ratings > 0 && (
                        <span className="badge bg-warning text-dark position-absolute top-0 end-0 m-3 rounded-pill px-2 py-1 d-inline-flex align-items-center gap-1">
                          <Star size={12} fill="currentColor" />
                          {pkg.ratings.toFixed(1)}
                        </span>
                      )}
                    </div>

                    <div className="card-body d-flex flex-column p-4">
                      <div className="text-muted small mb-1 d-flex align-items-center gap-1">
                        <MapPin size={13} className="text-danger" />
                        <span>
                          {pkg.fromPlace} → {pkg.toPlace}
                        </span>
                      </div>
                      <h5 className="fw-bold text-dark mb-2">{pkg.packageName}</h5>
                      <p className="text-muted small mb-3" style={{ display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                        {pkg.overview || pkg.packageDescription || pkg.activities}
                      </p>

                      <div className="mt-auto pt-3 border-top d-flex align-items-center justify-content-between">
                        <div>
                          <small className="text-muted d-block">Starting from</small>
                          <strong className="fs-5 text-danger">
                            ₹{Number(priceVal).toLocaleString("en-IN")}
                          </strong>
                        </div>
                        <Link
                          href={`/packages/${slug}`}
                          className="btn btn-danger btn-sm rounded-pill px-3 py-2 fw-semibold d-inline-flex align-items-center gap-1"
                        >
                          <span>View Details</span>
                          <ArrowRight size={14} />
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
