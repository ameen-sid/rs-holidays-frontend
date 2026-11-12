"use client";

import Link from "next/link";
import { Plane, Zap } from "lucide-react";
import UserDashboardShell from "@/src/components/UserDashboardSidebar";
import { useAuth } from "@/src/context/AuthContext";

interface RecentBooking {
  id: string;
  packageName: string;
  image: string;
  date: string;
  travellers: string;
  status: "Confirmed" | "Pending" | "Completed";
}

const recentBookings: RecentBooking[] = [
  {
    id: "RS10021",
    packageName: "Kashmir Paradise",
    image: "https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=150&q=80",
    date: "12 May 2026",
    travellers: "2 Adults",
    status: "Confirmed",
  },
  {
    id: "RS10044",
    packageName: "Bali Escape",
    image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=150&q=80",
    date: "20 Jun 2026",
    travellers: "2 Adults",
    status: "Pending",
  },
  {
    id: "RS09834",
    packageName: "Manali-Leh-Srinagar",
    image: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=150&q=80",
    date: "15 Jan 2026",
    travellers: "3 Adults",
    status: "Completed",
  },
];

export default function UserDashboardClient() {
  const { user } = useAuth();
  const displayName = user?.name ? user.name.split(" ")[0] : "Dolly";

  return (
    <UserDashboardShell>
      <div className="pro-dashboard-container">
        {/* Top Header Row */}
        <header className="pro-header-row">
          <div className="pro-header-text">
            <h1 className="pro-welcome-title">Welcome Back, {displayName}!</h1>
            <p className="pro-welcome-subtitle">
              Manage your trips and discover your next adventure.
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

        {/* 4 Stats Cards */}
        <section className="pro-stats-grid">
          {/* Card 1: Total Trips */}
          <div className="pro-stat-card card-pink">
            <div className="pro-stat-icon-box box-pink">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" />
              </svg>
            </div>
            <div className="pro-stat-content">
              <span className="pro-stat-label">Total Trips</span>
              <h2 className="pro-stat-value">08</h2>
              <span className="pro-stat-hint hint-pink">Trips booked</span>
            </div>
            <div className="pro-stat-wave wave-pink" />
          </div>

          {/* Card 2: Upcoming Trips */}
          <div className="pro-stat-card card-amber">
            <div className="pro-stat-icon-box box-amber">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
            </div>
            <div className="pro-stat-content">
              <span className="pro-stat-label">Upcoming Trips</span>
              <h2 className="pro-stat-value">02</h2>
              <span className="pro-stat-hint hint-amber">Ready to explore</span>
            </div>
            <div className="pro-stat-wave wave-amber" />
          </div>

          {/* Card 3: Wishlist */}
          <div className="pro-stat-card card-purple">
            <div className="pro-stat-icon-box box-purple">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
              </svg>
            </div>
            <div className="pro-stat-content">
              <span className="pro-stat-label">Wishlist</span>
              <h2 className="pro-stat-value">06</h2>
              <span className="pro-stat-hint hint-purple">Saved packages</span>
            </div>
            <div className="pro-stat-wave wave-purple" />
          </div>

          {/* Card 4: Total Spent */}
          <div className="pro-stat-card card-green">
            <div className="pro-stat-icon-box box-green">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="5" width="20" height="14" rx="2" />
                <line x1="2" y1="10" x2="22" y2="10" />
              </svg>
            </div>
            <div className="pro-stat-content">
              <span className="pro-stat-label">Total Spent</span>
              <h2 className="pro-stat-value">₹ 1,42,500</h2>
              <span className="pro-stat-hint hint-green">Across all bookings</span>
            </div>
            <div className="pro-stat-wave wave-green" />
          </div>
        </section>

        {/* Main 2-Column Content Area */}
        <div className="pro-main-grid">
          {/* Left Column: My Recent Bookings */}
          <section className="pro-panel pro-bookings-panel">
            <div className="pro-panel-header">
              <div className="pro-panel-title-group">
                <div className="pro-panel-icon-pill icon-pill-pink">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                    <line x1="16" y1="2" x2="16" y2="6" />
                    <line x1="8" y1="2" x2="8" y2="6" />
                    <line x1="3" y1="10" x2="21" y2="10" />
                  </svg>
                </div>
                <h3 className="pro-panel-title">My Recent Bookings</h3>
              </div>

              <Link href="/user-dashboard/bookings" className="pro-panel-view-all">
                View All →
              </Link>
            </div>

            <div className="pro-table-responsive">
              <table className="pro-table">
                <thead>
                  <tr>
                    <th>Booking ID</th>
                    <th>Package</th>
                    <th>Travel Date</th>
                    <th>Travellers</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentBookings.map((b) => (
                    <tr key={b.id}>
                      <td className="td-booking-id">{b.id}</td>
                      <td className="td-package">
                        <div className="pro-package-cell">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={b.image}
                            alt={b.packageName}
                            className="pro-package-thumb"
                          />
                          <span className="pro-package-title">{b.packageName}</span>
                        </div>
                      </td>
                      <td className="td-date">{b.date}</td>
                      <td className="td-travellers">{b.travellers}</td>
                      <td className="td-status">
                        <span className={`pro-status-badge status-${b.status.toLowerCase()}`}>
                          <span className="status-dot" />
                          {b.status}
                        </span>
                      </td>
                    </tr>
                  ))}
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
                  <span className="pro-panel-icon-symbol text-purple"><Plane size={20} /></span>
                  <h3 className="pro-panel-title">Upcoming Trip</h3>
                </div>
              </div>

              <div className="pro-upcoming-card-body">
                <div className="pro-upcoming-img-wrapper">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=600&q=80"
                    alt="Kashmir Paradise"
                    className="pro-upcoming-hero-img"
                  />
                </div>

                <div className="pro-upcoming-meta">
                  <h4 className="pro-upcoming-name">Kashmir Paradise</h4>
                  <div className="pro-upcoming-info-row">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                      <line x1="16" y1="2" x2="16" y2="6" />
                      <line x1="8" y1="2" x2="8" y2="6" />
                      <line x1="3" y1="10" x2="21" y2="10" />
                    </svg>
                    <span>12 May - 18 May 2026</span>
                  </div>
                  <div className="pro-upcoming-info-row">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                      <circle cx="9" cy="7" r="4" />
                      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                    </svg>
                    <span>2 Travellers</span>
                  </div>
                </div>

                <Link href="/packages/1" className="pro-btn-trip-details">
                  View Trip Details →
                </Link>
              </div>
            </section>

            {/* Quick Actions Card */}
            <section className="pro-panel pro-quick-actions-panel">
              <div className="pro-panel-header">
                <div className="pro-panel-title-group">
                  <span className="pro-panel-icon-symbol text-red"><Zap size={20} /></span>
                  <h3 className="pro-panel-title">Quick Actions</h3>
                </div>
              </div>

              <div className="pro-quick-actions-btns">
                <Link href="/packages" className="pro-quick-btn-gradient">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" />
                  </svg>
                  <span>Explore Trips →</span>
                </Link>

                <Link href="/user-dashboard/wishlist" className="pro-quick-btn-white">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                  </svg>
                  <span>View Wishlist</span>
                </Link>
              </div>
            </section>
          </div>
        </div>
      </div>
    </UserDashboardShell>
  );
}
