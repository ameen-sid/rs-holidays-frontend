"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import Link from "next/link";
import {
  Calendar,
  MapPin,
  Users,
  Search,
  CheckCircle2,
  Clock,
  IndianRupee,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  Bus,
  Plus,
  Compass,
  Ticket,
  AlertCircle,
} from "lucide-react";
import { customerBookingsApi } from "@/src/services/api";
import { getPackageImage } from "@/src/utils/packageImage";
import "@/src/styles/user-dashboard.css";

interface BookingPassenger {
  id: number;
  firstName: string;
  lastName: string;
  age?: number | null;
  gender?: string | null;
  email?: string | null;
  phone?: string | null;
  isPrimary?: boolean;
}

interface CustomerBookingItem {
  id: number;
  bookingReference: string;
  totalTravelers: number;
  bookingDate?: string;
  subtotal?: number | string;
  discountAmount?: number | string;
  taxAmount?: number | string;
  totalAmount?: number | string;
  currency?: string;
  status: string;
  paymentStatus?: string;
  specialRequest?: string | null;
  createdAt?: string;
  package?: {
    id: number;
    packageName: string;
    state?: string;
    country?: string;
    fromPlace?: string;
    toPlace?: string;
    totalDays?: number;
    totalNights?: number;
    prices?: number;
  };
  departure?: {
    id: number;
    departureTime?: string;
    departurePlace?: string;
    arrivalTime?: string;
    arrivalPlace?: string;
    tripPrice?: number;
    status?: string;
    vehicleName?: string;
    vehicleNumber?: string;
    captianName?: string;
  };
  passengers?: BookingPassenger[];
}

const STATUS_TABS = ["All", "CONFIRMED", "PENDING", "COMPLETED", "CANCELLED"] as const;

const STATUS_LABELS: Record<string, string> = {
  All: "All",
  CONFIRMED: "Confirmed",
  PENDING: "Pending",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
  REJECTED: "Rejected",
};

function formatDate(dateStr?: string) {
  if (!dateStr) return "TBD";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return "TBD";
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatINR(val?: number | string) {
  const num = Number(val ?? 0);
  if (isNaN(num)) return "₹0";
  return `₹${num.toLocaleString("en-IN")}`;
}

function getStatusBadgeClass(status: string) {
  const s = (status || "").toUpperCase();
  if (s === "CONFIRMED") return "status-confirmed";
  if (s === "PENDING") return "status-pending";
  if (s === "COMPLETED") return "status-completed";
  return "status-cancelled";
}

function getPaymentBadgeStyle(paymentStatus?: string) {
  const p = (paymentStatus || "UNPAID").toUpperCase();
  if (p === "PAID") return { bg: "#ecfdf5", color: "#059669", label: "Paid" };
  if (p === "PARTIAL") return { bg: "#fffbeb", color: "#d97706", label: "Partial Paid" };
  if (p === "REFUNDED") return { bg: "#eff6ff", color: "#2563eb", label: "Refunded" };
  return { bg: "#fef2f2", color: "#e30613", label: "Unpaid" };
}

export default function BookingsPage() {
  const [bookings, setBookings] = useState<CustomerBookingItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");
  const [activeStatus, setActiveStatus] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await customerBookingsApi.getMy({ limit: 100 });
      if (res.success && Array.isArray(res.data)) {
        setBookings(res.data);
      } else {
        setBookings([]);
      }
    } catch (err: any) {
      setError(err?.message || "Failed to load your bookings. Please try again.");
      setBookings([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const [cancellingId, setCancellingId] = useState<number | null>(null);

  const handleCancelBooking = async (bookingId: number, bookingRef: string) => {
    const confirmed = window.confirm(
      `Are you sure you want to cancel booking ${bookingRef}? Your reserved seats will be released.`
    );
    if (!confirmed) return;
    setCancellingId(bookingId);
    try {
      await customerBookingsApi.cancelMy(bookingId, "Cancelled by customer");
      await loadBookings();
    } catch (err: any) {
      setError(err?.message || "Failed to cancel booking. Please try again.");
    } finally {
      setCancellingId(null);
    }
  };

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const stats = useMemo(() => {
    const total = bookings.length;
    const confirmed = bookings.filter((b) => b.status?.toUpperCase() === "CONFIRMED").length;
    const pending = bookings.filter((b) => b.status?.toUpperCase() === "PENDING").length;
    const completed = bookings.filter((b) => b.status?.toUpperCase() === "COMPLETED").length;
    const cancelled = bookings.filter(
      (b) => b.status?.toUpperCase() === "CANCELLED" || b.status?.toUpperCase() === "REJECTED"
    ).length;
    const totalSpent = bookings
      .filter((b) => b.status?.toUpperCase() !== "CANCELLED" && b.status?.toUpperCase() !== "REJECTED")
      .reduce((sum, b) => sum + Number(b.totalAmount ?? 0), 0);
    const totalTravelers = bookings.reduce((sum, b) => sum + Number(b.totalTravelers ?? 0), 0);

    return { total, confirmed, pending, completed, cancelled, totalSpent, totalTravelers };
  }, [bookings]);

  const activeBookingsCount = stats.total - stats.cancelled;

  const tabCounts: Record<string, number> = {
    All: activeBookingsCount,
    CONFIRMED: stats.confirmed,
    PENDING: stats.pending,
    COMPLETED: stats.completed,
    CANCELLED: stats.cancelled,
  };

  const filteredBookings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return bookings.filter((b) => {
      const statusUpper = (b.status || "").toUpperCase();
      if (activeStatus === "All") {
        // Hide cancelled/rejected bookings from the default active list (still accessible via the Cancelled tab)
        if (statusUpper === "CANCELLED" || statusUpper === "REJECTED") return false;
      } else if (activeStatus === "CANCELLED") {
        if (statusUpper !== "CANCELLED" && statusUpper !== "REJECTED") return false;
      } else if (statusUpper !== activeStatus) {
        return false;
      }
      if (!q) return true;
      const refMatch = (b.bookingReference || "").toLowerCase().includes(q);
      const pkgMatch = (b.package?.packageName || "").toLowerCase().includes(q);
      const placeMatch = `${b.package?.fromPlace || ""} ${b.package?.toPlace || ""} ${b.package?.state || ""}`
        .toLowerCase()
        .includes(q);
      return refMatch || pkgMatch || placeMatch;
    });
  }, [bookings, activeStatus, searchQuery]);

  return (
    <div className="pro-dashboard-container">
      {/* Header Row */}
      <header className="pro-header-row">
        <div className="pro-header-text">
          <h1 className="pro-welcome-title">My Bookings</h1>
          <p className="pro-welcome-subtitle">
            Track, manage, and review all your travel bookings in one place.
          </p>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
          <Link href="/packages" className="pro-btn-explore-packages">
            <Plus size={16} strokeWidth={2.5} />
            <span>New Booking</span>
          </Link>
        </div>
      </header>

      {/* 4 Stats Cards */}
      <section className="pro-stats-grid">
        <div className="pro-stat-card card-pink">
          <div className="pro-stat-icon-box box-pink">
            <Ticket size={22} />
          </div>
          <div className="pro-stat-content">
            <span className="pro-stat-label">Total Bookings</span>
            <h2 className="pro-stat-value">{loading ? "—" : stats.total}</h2>
            <span className="pro-stat-hint hint-pink">
              {stats.totalTravelers} {stats.totalTravelers === 1 ? "traveler" : "travelers"} total
            </span>
          </div>
          <div className="pro-stat-wave wave-pink" />
        </div>

        <div className="pro-stat-card card-green">
          <div className="pro-stat-icon-box box-green">
            <CheckCircle2 size={22} />
          </div>
          <div className="pro-stat-content">
            <span className="pro-stat-label">Confirmed</span>
            <h2 className="pro-stat-value">{loading ? "—" : stats.confirmed}</h2>
            <span className="pro-stat-hint hint-green">Ready to travel</span>
          </div>
          <div className="pro-stat-wave wave-green" />
        </div>

        <div className="pro-stat-card card-amber">
          <div className="pro-stat-icon-box box-amber">
            <Clock size={22} />
          </div>
          <div className="pro-stat-content">
            <span className="pro-stat-label">Pending</span>
            <h2 className="pro-stat-value">{loading ? "—" : stats.pending}</h2>
            <span className="pro-stat-hint hint-amber">Awaiting confirmation</span>
          </div>
          <div className="pro-stat-wave wave-amber" />
        </div>

        <div className="pro-stat-card card-purple">
          <div className="pro-stat-icon-box box-purple">
            <IndianRupee size={22} />
          </div>
          <div className="pro-stat-content">
            <span className="pro-stat-label">Total Spent</span>
            <h2 className="pro-stat-value">{loading ? "—" : formatINR(stats.totalSpent)}</h2>
            <span className="pro-stat-hint hint-purple">Across active bookings</span>
          </div>
          <div className="pro-stat-wave wave-purple" />
        </div>
      </section>

      {/* Filter Toolbar */}
      <section className="pro-panel" style={{ marginBottom: "20px", padding: "16px 20px" }}>
        <div className="pro-bookings-toolbar">
          <div className="pro-filter-pills">
            {STATUS_TABS.map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setActiveStatus(status)}
                className={`pro-filter-pill ${activeStatus === status ? "active" : ""}`}
              >
                <span>{STATUS_LABELS[status]}</span>
                <span className="pro-filter-count">{tabCounts[status] ?? 0}</span>
              </button>
            ))}
          </div>

          <div className="pro-search-box">
            <Search size={15} className="pro-search-icon" />
            <input
              type="text"
              placeholder="Search by ref, package or destination..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pro-search-input"
            />
          </div>
        </div>
      </section>

      {/* Content Area */}
      {loading ? (
        <section className="pro-panel pro-empty-state">
          <div className="spinner-border text-danger mb-3" role="status" />
          <h4 className="pro-empty-title">Loading your bookings...</h4>
          <p className="pro-empty-sub">Fetching your latest trips from RS Holidays.</p>
        </section>
      ) : error ? (
        <section className="pro-panel pro-empty-state">
          <div className="pro-empty-icon-wrap" style={{ background: "#fef2f2", color: "#e30613" }}>
            <AlertCircle size={28} />
          </div>
          <h4 className="pro-empty-title">Unable to load bookings</h4>
          <p className="pro-empty-sub">{error}</p>
          <button type="button" onClick={loadBookings} className="pro-btn-explore-packages" style={{ border: "none" }}>
            <RefreshCw size={15} />
            <span>Try Again</span>
          </button>
        </section>
      ) : filteredBookings.length === 0 ? (
        <section className="pro-panel pro-empty-state">
          <div className="pro-empty-icon-wrap">
            <Compass size={28} />
          </div>
          <h4 className="pro-empty-title">
            {bookings.length === 0 ? "No bookings yet" : "No matching bookings"}
          </h4>
          <p className="pro-empty-sub">
            {bookings.length === 0
              ? "You haven't booked any trips yet. Explore our curated packages to plan your next getaway."
              : "Try switching the status filter or clearing your search query."}
          </p>
          {bookings.length === 0 ? (
            <Link href="/packages" className="pro-btn-explore-packages">
              <Compass size={16} />
              <span>Explore Packages →</span>
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => {
                setActiveStatus("All");
                setSearchQuery("");
              }}
              className="pro-btn-refresh"
            >
              Reset Filters
            </button>
          )}
        </section>
      ) : (
        <div className="pro-bookings-cards-list">
          {filteredBookings.map((booking) => {
            const isExpanded = expandedId === booking.id;
            const pkg = booking.package;
            const dep = booking.departure;
            const payBadge = getPaymentBadgeStyle(booking.paymentStatus);
            const pkgImage = pkg ? getPackageImage(pkg as any) : "/images/himachal-explorer.png";
            const pkgSlug = pkg
              ? `${pkg.packageName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")}-${pkg.id}`
              : "";

            return (
              <article key={booking.id} className="pro-booking-card">
                <div className="pro-booking-card-main">
                  {/* Thumbnail */}
                  <div className="pro-booking-thumb-wrap">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={pkgImage}
                      alt={pkg?.packageName || "Tour Package"}
                      className="pro-booking-thumb"
                    />
                    {pkg?.totalDays ? (
                      <span className="pro-booking-duration-pill">
                        {pkg.totalDays}D / {pkg.totalNights ?? Math.max(0, pkg.totalDays - 1)}N
                      </span>
                    ) : null}
                  </div>

                  {/* Details */}
                  <div className="pro-booking-info">
                    <div className="pro-booking-top-row">
                      <div>
                        <div className="pro-booking-ref-row">
                          <span className="pro-booking-ref-tag">{booking.bookingReference}</span>
                          <span className={`pro-status-badge ${getStatusBadgeClass(booking.status)}`}>
                            <span className="status-dot" />
                            {STATUS_LABELS[booking.status?.toUpperCase()] || booking.status}
                          </span>
                          <span
                            className="pro-payment-pill"
                            style={{ background: payBadge.bg, color: payBadge.color }}
                          >
                            {payBadge.label}
                          </span>
                        </div>
                        <h3 className="pro-booking-title">
                          {pkg?.packageName || `Package #${booking.id}`}
                        </h3>
                        {(pkg?.fromPlace || pkg?.toPlace || pkg?.state) && (
                          <p className="pro-booking-route">
                            <MapPin size={14} />
                            <span>
                              {pkg.fromPlace && pkg.toPlace
                                ? `${pkg.fromPlace} → ${pkg.toPlace}`
                                : pkg.toPlace || pkg.state}
                              {pkg.state && pkg.toPlace && pkg.state !== pkg.toPlace ? `, ${pkg.state}` : ""}
                            </span>
                          </p>
                        )}
                      </div>

                      <div className="pro-booking-price-block">
                        <span className="pro-booking-price-label">Total Amount</span>
                        <span className="pro-booking-price-val">{formatINR(booking.totalAmount)}</span>
                      </div>
                    </div>

                    {/* Meta Grid */}
                    <div className="pro-booking-meta-grid">
                      <div className="pro-booking-meta-item">
                        <span className="pro-meta-lbl">
                          <Calendar size={13} /> Departure Date
                        </span>
                        <span className="pro-meta-val">{formatDate(dep?.departureTime)}</span>
                      </div>
                      <div className="pro-booking-meta-item">
                        <span className="pro-meta-lbl">
                          <Calendar size={13} /> Return Date
                        </span>
                        <span className="pro-meta-val">{formatDate(dep?.arrivalTime)}</span>
                      </div>
                      <div className="pro-booking-meta-item">
                        <span className="pro-meta-lbl">
                          <Users size={13} /> Travelers
                        </span>
                        <span className="pro-meta-val">
                          {booking.totalTravelers} {booking.totalTravelers === 1 ? "Person" : "People"}
                        </span>
                      </div>
                      <div className="pro-booking-meta-item">
                        <span className="pro-meta-lbl">
                          <Clock size={13} /> Booked On
                        </span>
                        <span className="pro-meta-val">
                          {formatDate(booking.bookingDate || booking.createdAt)}
                        </span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="pro-booking-actions-row">
                      <button
                        type="button"
                        onClick={() => setExpandedId(isExpanded ? null : booking.id)}
                        className="pro-btn-details-toggle"
                      >
                        <span>{isExpanded ? "Hide Details" : "View Booking Details"}</span>
                        {isExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                      </button>

                      {pkgSlug && (
                        <Link href={`/packages/${pkgSlug}`} className="pro-btn-package-link">
                          View Package →
                        </Link>
                      )}

                      {(booking.status?.toUpperCase() === "PENDING" ||
                        booking.status?.toUpperCase() === "CONFIRMED") && (
                        <button
                          type="button"
                          disabled={cancellingId === booking.id}
                          onClick={() =>
                            handleCancelBooking(booking.id, booking.bookingReference)
                          }
                          className="btn btn-outline-danger btn-sm rounded-pill px-3 fw-semibold"
                        >
                          {cancellingId === booking.id ? "Cancelling..." : "Cancel Booking"}
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Expandable Detail Drawer */}
                {isExpanded && (
                  <div className="pro-booking-drawer">
                    <div className="pro-drawer-grid">
                      {/* Departure & Transport */}
                      <div className="pro-drawer-box">
                        <h5 className="pro-drawer-heading">
                          <Bus size={15} /> Departure & Transport
                        </h5>
                        <div className="pro-drawer-kv">
                          <span>Pickup Point</span>
                          <strong>{dep?.departurePlace || "To be confirmed"}</strong>
                        </div>
                        <div className="pro-drawer-kv">
                          <span>Drop Point</span>
                          <strong>{dep?.arrivalPlace || "To be confirmed"}</strong>
                        </div>
                        <div className="pro-drawer-kv">
                          <span>Trip Captain</span>
                          <strong>{dep?.captianName || "Assigned before departure"}</strong>
                        </div>
                        <div className="pro-drawer-kv">
                          <span>Vehicle</span>
                          <strong>
                            {dep?.vehicleName
                              ? `${dep.vehicleName}${dep.vehicleNumber ? ` (${dep.vehicleNumber})` : ""}`
                              : "Assigned before departure"}
                          </strong>
                        </div>
                      </div>

                      {/* Price Breakdown */}
                      <div className="pro-drawer-box">
                        <h5 className="pro-drawer-heading">
                          <IndianRupee size={15} /> Price Breakdown
                        </h5>
                        <div className="pro-drawer-kv">
                          <span>Subtotal</span>
                          <strong>{formatINR(booking.subtotal ?? booking.totalAmount)}</strong>
                        </div>
                        {Number(booking.discountAmount ?? 0) > 0 && (
                          <div className="pro-drawer-kv">
                            <span>Discount</span>
                            <strong style={{ color: "#059669" }}>
                              -{formatINR(booking.discountAmount)}
                            </strong>
                          </div>
                        )}
                        {Number(booking.taxAmount ?? 0) > 0 && (
                          <div className="pro-drawer-kv">
                            <span>Taxes</span>
                            <strong>{formatINR(booking.taxAmount)}</strong>
                          </div>
                        )}
                        <div className="pro-drawer-kv pro-drawer-total">
                          <span>Total Payable</span>
                          <strong>{formatINR(booking.totalAmount)}</strong>
                        </div>
                      </div>
                    </div>

                    {/* Passengers List */}
                    {Array.isArray(booking.passengers) && booking.passengers.length > 0 && (
                      <div className="pro-drawer-box" style={{ marginTop: "14px" }}>
                        <h5 className="pro-drawer-heading">
                          <Users size={15} /> Travelers ({booking.passengers.length})
                        </h5>
                        <div className="pro-passengers-grid">
                          {booking.passengers.map((p, idx) => (
                            <div key={p.id || idx} className="pro-passenger-chip">
                              <div className="pro-passenger-name">
                                {p.firstName} {p.lastName}
                                {p.isPrimary && <span className="pro-primary-tag">Primary</span>}
                              </div>
                              <div className="pro-passenger-meta">
                                {[p.gender, p.age ? `${p.age} yrs` : null, p.phone]
                                  .filter(Boolean)
                                  .join(" • ") || "Traveler"}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {booking.specialRequest && (
                      <div className="pro-drawer-note">
                        <strong>Special Request:</strong> {booking.specialRequest}
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
