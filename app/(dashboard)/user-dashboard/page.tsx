"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { Plane, Zap, Calendar, CheckCircle2, Clock, IndianRupee, Ticket, User } from "lucide-react";
import UserDashboardShell from "@/src/components/UserDashboardSidebar";
import { useAuth } from "@/src/context/AuthContext";
import { customerBookingsApi } from "@/src/services/api";
import { getPackageImage } from "@/src/utils/packageImage";

interface DashboardBooking {
  id: number;
  bookingReference: string;
  totalTravelers: number;
  totalAmount?: number | string;
  status: string;
  bookingDate?: string;
  createdAt?: string;
  package?: {
    id: number;
    packageName: string;
    state?: string;
    toPlace?: string;
    fromPlace?: string;
    totalDays?: number;
    totalNights?: number;
  };
  departure?: {
    id: number;
    departureTime?: string;
    arrivalTime?: string;
    departurePlace?: string;
  };
}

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

function formatStatusLabel(status: string) {
  const s = (status || "").toUpperCase();
  if (!s) return "Pending";
  return s.charAt(0) + s.slice(1).toLowerCase();
}

export default function UserDashboardClient() {
  const { user } = useAuth();
  const displayName = user?.name ? user.name.split(" ")[0] : "";

  const [bookings, setBookings] = useState<DashboardBooking[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let active = true;
    customerBookingsApi
      .getMy({ limit: 100 })
      .then((res) => {
        if (!active) return;
        if (res.success && Array.isArray(res.data)) {
          setBookings(res.data);
        } else {
          setBookings([]);
        }
      })
      .catch(() => {
        if (active) setBookings([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const stats = useMemo(() => {
    const total = bookings.length;
    const confirmed = bookings.filter((b) => b.status?.toUpperCase() === "CONFIRMED").length;
    const pending = bookings.filter((b) => b.status?.toUpperCase() === "PENDING").length;
    const totalSpent = bookings
      .filter((b) => b.status?.toUpperCase() !== "CANCELLED" && b.status?.toUpperCase() !== "REJECTED")
      .reduce((sum, b) => sum + Number(b.totalAmount ?? 0), 0);

    return { total, confirmed, pending, totalSpent };
  }, [bookings]);

  const recentBookings = useMemo(() => bookings.slice(0, 5), [bookings]);

  const upcomingTrip = useMemo(() => {
    const now = Date.now();
    const candidates = bookings.filter((b) => {
      const s = (b.status || "").toUpperCase();
      return s !== "CANCELLED" && s !== "REJECTED" && s !== "COMPLETED";
    });
    if (candidates.length === 0) return null;

    const future = candidates
      .filter((b) => b.departure?.departureTime && new Date(b.departure.departureTime).getTime() >= now)
      .sort(
        (a, b) =>
          new Date(a.departure!.departureTime!).getTime() -
          new Date(b.departure!.departureTime!).getTime()
      );

    return future[0] || candidates[0];
  }, [bookings]);

  const upcomingSlug = upcomingTrip?.package
    ? `${upcomingTrip.package.packageName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "")}-${upcomingTrip.package.id}`
    : "";

  return (
    <UserDashboardShell>
      <div className="pro-dashboard-container">
        {/* Top Header Row */}
        <header className="pro-header-row">
          <div className="pro-header-text">
            <h1 className="pro-welcome-title">
              Welcome Back{displayName ? `, ${displayName}` : ""}!
            </h1>
            <p className="pro-welcome-subtitle">
              Manage your trips and discover your next adventure with RS Holidays.
            </p>
          </div>

          <Link href="/packages" className="pro-btn-explore-packages">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="pro-btn-compass-icon"
            >
              <circle cx="12" cy="12" r="10" />
              <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
            </svg>
            <span>Explore Packages →</span>
          </Link>
        </header>

        {/* 4 Live Stats Cards */}
        <section className="pro-stats-grid">
          <div className="pro-stat-card card-pink">
            <div className="pro-stat-icon-box box-pink">
              <Ticket size={22} />
            </div>
            <div className="pro-stat-content">
              <span className="pro-stat-label">Total Bookings</span>
              <h2 className="pro-stat-value">{loading ? "—" : stats.total}</h2>
              <span className="pro-stat-hint hint-pink">Trips booked</span>
            </div>
            <div className="pro-stat-wave wave-pink" />
          </div>

          <div className="pro-stat-card card-green">
            <div className="pro-stat-icon-box box-green">
              <CheckCircle2 size={22} />
            </div>
            <div className="pro-stat-content">
              <span className="pro-stat-label">Confirmed Trips</span>
              <h2 className="pro-stat-value">{loading ? "—" : stats.confirmed}</h2>
              <span className="pro-stat-hint hint-green">Ready to explore</span>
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
              <span className="pro-stat-hint hint-purple">Across all bookings</span>
            </div>
            <div className="pro-stat-wave wave-purple" />
          </div>
        </section>

        {/* Main 2-Column Content Area */}
        <div className="pro-main-grid">
          {/* Left Column: My Recent Bookings */}
          <section className="pro-panel pro-bookings-panel">
            <div className="pro-panel-header">
              <div className="pro-panel-title-group">
                <div className="pro-panel-icon-pill icon-pill-pink">
                  <Calendar size={17} />
                </div>
                <h3 className="pro-panel-title">My Recent Bookings</h3>
              </div>

              <Link href="/user-dashboard/bookings" className="pro-panel-view-all">
                View All ({stats.total}) →
              </Link>
            </div>

            <div className="pro-table-responsive">
              <table className="pro-table">
                <thead>
                  <tr>
                    <th>Booking Ref</th>
                    <th>Package</th>
                    <th>Departure</th>
                    <th>Travelers</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={5} style={{ textAlign: "center", padding: "2rem", color: "#64748b" }}>
                        Loading your bookings...
                      </td>
                    </tr>
                  ) : recentBookings.length === 0 ? (
                    <tr>
                      <td colSpan={5} style={{ textAlign: "center", padding: "2.25rem 1rem", color: "#64748b" }}>
                        No bookings yet.{" "}
                        <Link href="/packages" style={{ color: "#e30613", fontWeight: 600 }}>
                          Explore packages
                        </Link>
                      </td>
                    </tr>
                  ) : (
                    recentBookings.map((b) => {
                      const img = b.package
                        ? getPackageImage(b.package as any)
                        : "/images/himachal-explorer.png";
                      return (
                        <tr key={b.id}>
                          <td className="td-booking-id">{b.bookingReference}</td>
                          <td className="td-package">
                            <div className="pro-package-cell">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={img}
                                alt={b.package?.packageName || "Package"}
                                className="pro-package-thumb"
                              />
                              <span className="pro-package-title">
                                {b.package?.packageName || `Package #${b.id}`}
                              </span>
                            </div>
                          </td>
                          <td className="td-date">{formatDate(b.departure?.departureTime)}</td>
                          <td className="td-travellers">
                            {b.totalTravelers} {b.totalTravelers === 1 ? "Person" : "People"}
                          </td>
                          <td className="td-status">
                            <span className={`pro-status-badge ${getStatusBadgeClass(b.status)}`}>
                              <span className="status-dot" />
                              {formatStatusLabel(b.status)}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* Right Column: Upcoming Trip + Quick Actions */}
          <div className="pro-right-column">
            {/* Upcoming Trip Card */}
            <section className="pro-panel pro-upcoming-panel">
              <div className="pro-panel-header">
                <div className="pro-panel-title-group">
                  <span className="pro-panel-icon-symbol text-purple">
                    <Plane size={20} />
                  </span>
                  <h3 className="pro-panel-title">Upcoming Trip</h3>
                </div>
              </div>

              {upcomingTrip ? (
                <div className="pro-upcoming-card-body">
                  <div className="pro-upcoming-img-wrapper">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={
                        upcomingTrip.package
                          ? getPackageImage(upcomingTrip.package as any)
                          : "/images/himachal-explorer.png"
                      }
                      alt={upcomingTrip.package?.packageName || "Upcoming Trip"}
                      className="pro-upcoming-hero-img"
                    />
                  </div>

                  <div className="pro-upcoming-meta">
                    <h4 className="pro-upcoming-name">
                      {upcomingTrip.package?.packageName || `Booking ${upcomingTrip.bookingReference}`}
                    </h4>
                    <div className="pro-upcoming-info-row">
                      <Calendar size={15} />
                      <span>
                        {formatDate(upcomingTrip.departure?.departureTime)}
                        {upcomingTrip.departure?.arrivalTime
                          ? ` – ${formatDate(upcomingTrip.departure.arrivalTime)}`
                          : ""}
                      </span>
                    </div>
                    <div className="pro-upcoming-info-row">
                      <User size={15} />
                      <span>
                        {upcomingTrip.totalTravelers}{" "}
                        {upcomingTrip.totalTravelers === 1 ? "Traveler" : "Travelers"} •{" "}
                        {formatINR(upcomingTrip.totalAmount)}
                      </span>
                    </div>
                  </div>

                  <Link
                    href={upcomingSlug ? `/packages/${upcomingSlug}` : "/user-dashboard/bookings"}
                    className="pro-btn-trip-details"
                  >
                    View Trip Details →
                  </Link>
                </div>
              ) : (
                <div className="pro-upcoming-card-body">
                  <p style={{ textAlign: "center", color: "#64748b", padding: "1.5rem 0", margin: 0 }}>
                    No upcoming trips scheduled.
                  </p>
                  <Link href="/packages" className="pro-btn-trip-details">
                    Explore Packages →
                  </Link>
                </div>
              )}
            </section>

            {/* Quick Actions Card */}
            <section className="pro-panel pro-quick-actions-panel">
              <div className="pro-panel-header">
                <div className="pro-panel-title-group">
                  <span className="pro-panel-icon-symbol text-red">
                    <Zap size={20} />
                  </span>
                  <h3 className="pro-panel-title">Quick Actions</h3>
                </div>
              </div>

              <div className="pro-quick-actions-stack">
                <Link href="/packages" className="pro-quick-btn-gradient">
                  <Plane size={16} />
                  <span>Book a New Trip</span>
                </Link>

                <Link href="/user-dashboard/bookings" className="pro-quick-btn-white">
                  <Ticket size={16} />
                  <span>Manage My Bookings</span>
                </Link>

                <Link href="/user-dashboard/profile" className="pro-quick-btn-white">
                  <User size={16} />
                  <span>Edit My Profile</span>
                </Link>
              </div>
            </section>
          </div>
        </div>
      </div>
    </UserDashboardShell>
  );
}
