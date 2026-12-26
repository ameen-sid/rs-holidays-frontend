"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Heart, MapPin, Calendar, Trash2, Compass, ArrowRight } from "lucide-react";
import { wishlistApi } from "@/src/services/api";
import { getPackageImage } from "@/src/utils/packageImage";
import "@/src/styles/user-dashboard.css";
import "@/src/styles/user-dashboard-subpages.css";

interface WishlistEntry {
  id: number;
  packageId: number;
  createdAt: string;
  package: {
    id: number;
    packageName: string;
    state?: string;
    country?: string;
    toPlace?: string;
    totalDays?: number;
    totalNights?: number;
    prices?: number;
    images?: string | null;
    isActive?: boolean;
  };
}

function makeSlug(name: string, id: number): string {
  return `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")}-${id}`;
}

export default function UserWishlistPage() {
  const [items, setItems] = useState<WishlistEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [removingId, setRemovingId] = useState<number | null>(null);

  const loadWishlist = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await wishlistApi.getAll();
      setItems(Array.isArray(res.data) ? (res.data as WishlistEntry[]) : []);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Unable to load your saved wishlist.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadWishlist();
  }, [loadWishlist]);

  const handleRemove = async (packageId: number) => {
    setRemovingId(packageId);
    try {
      await wishlistApi.remove(packageId);
      setItems((prev) => prev.filter((item) => item.packageId !== packageId));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to remove item from wishlist.");
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <div className="pro-dashboard-container">
      {/* Header Row matching My Bookings */}
      <header className="pro-header-row">
        <div className="pro-header-text">
          <h1 className="pro-welcome-title d-inline-flex align-items-center gap-2">
            <Heart size={26} style={{ color: "#e30613" }} />
            My Wishlist
          </h1>
          <p className="pro-welcome-subtitle">
            Packages you have saved to explore, compare, or book later.
          </p>
        </div>

      </header>

      {error && (
        <div className="alert alert-danger rounded-4 py-2 px-3 small mb-4" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <div className="rs-empty-state text-muted">
          <div className="spinner-border spinner-border-sm text-danger me-2" role="status" />
          Loading your wishlist...
        </div>
      ) : items.length === 0 ? (
        <div className="rs-empty-state">
          <div className="rs-empty-icon">
            <Compass size={32} />
          </div>
          <h5 className="fw-bold mb-2" style={{ color: "#14213d" }}>
            Your wishlist is empty
          </h5>
          <p className="text-muted small mb-4 mx-auto" style={{ maxWidth: 420 }}>
            Save your favorite holiday packages while browsing so you can compare itineraries and book anytime.
          </p>
          <Link href="/packages" className="rs-brand-btn">
            Explore Packages <ArrowRight size={15} />
          </Link>
        </div>
      ) : (
        <div className="rs-wishlist-grid">
          {items.map((item) => {
            const pkg = item.package;
            if (!pkg) return null;
            const slug = makeSlug(pkg.packageName, pkg.id);
            return (
              <article className="rs-wishlist-card" key={item.id}>
                <div style={{ position: "relative", height: 195, overflow: "hidden" }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={getPackageImage(pkg)}
                    alt={pkg.packageName}
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                  {pkg.totalDays ? (
                    <span className="pro-booking-duration-pill">
                      {pkg.totalDays}D / {pkg.totalNights ?? Math.max(0, pkg.totalDays - 1)}N
                    </span>
                  ) : null}
                  <button
                    type="button"
                    className="btn btn-light btn-sm rounded-circle position-absolute top-0 end-0 m-2 shadow-sm"
                    title="Remove from wishlist"
                    disabled={removingId === pkg.id}
                    onClick={() => void handleRemove(pkg.id)}
                  >
                    <Trash2 size={15} style={{ color: "#e30613" }} />
                  </button>
                </div>

                <div className="p-3 d-flex flex-column flex-grow-1">
                  <h6 className="fw-bold mb-1" style={{ color: "#14213d", fontSize: "15.5px" }}>
                    {pkg.packageName}
                  </h6>
                  <div className="d-flex flex-wrap gap-3 text-muted small mb-3">
                    <span className="d-inline-flex align-items-center gap-1">
                      <MapPin size={13} style={{ color: "#e30613" }} />
                      {pkg.toPlace || pkg.state || "India"}
                    </span>
                    {pkg.totalDays && (
                      <span className="d-inline-flex align-items-center gap-1">
                        <Calendar size={13} />
                        {pkg.totalDays}D / {pkg.totalNights ?? Math.max(0, pkg.totalDays - 1)}N
                      </span>
                    )}
                  </div>
                  <div className="mt-auto d-flex justify-content-between align-items-center pt-3 border-top">
                    <div>
                      <span className="text-muted d-block" style={{ fontSize: "11.5px" }}>
                        Starting from
                      </span>
                      <strong style={{ color: "#14213d", fontSize: "17px" }}>
                        ₹{Number(pkg.prices || 0).toLocaleString("en-IN")}
                      </strong>
                    </div>
                    <Link
                      href={`/packages/${slug}`}
                      className="rs-brand-btn"
                      style={{ padding: "7px 16px", fontSize: "12.5px" }}
                    >
                      View <ArrowRight size={14} />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
