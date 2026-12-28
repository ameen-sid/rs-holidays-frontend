"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import "@/src/styles/user-dashboard.css";
import { useAuth } from "../context/AuthContext";

const mainSidebarItems = [
  {
    key: "bookings",
    label: "My Bookings",
    href: "/user-dashboard/bookings",
    icon: (
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
        <line x1="16" y1="2" x2="16" y2="6" />
        <line x1="8" y1="2" x2="8" y2="6" />
        <line x1="3" y1="10" x2="21" y2="10" />
        <path d="m9 16 2 2 4-4" />
      </svg>
    ),
  },
  {
    key: "profile",
    label: "My Profile",
    href: "/user-dashboard/profile",
    icon: (
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="8" r="4" />
        <path d="M20 21a8 8 0 1 0-16 0" />
      </svg>
    ),
  },
  {
    key: "wishlist",
    label: "My Wishlist",
    href: "/user-dashboard/wishlist",
    icon: (
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
      </svg>
    ),
  },
  {
    key: "support",
    label: "Support & Queries",
    href: "/user-dashboard/support",
    icon: (
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </svg>
    ),
  },
];

const allPagesItems = [
  {
    key: "home",
    label: "Home",
    href: "/",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        <polyline points="9 22 9 12 15 12 15 22" />
      </svg>
    ),
  },
  {
    key: "packages",
    label: "Packages",
    href: "/packages",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
        <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
      </svg>
    ),
  },
  {
    key: "last-minute-trips",
    label: "Last Minute Trips",
    href: "/last-minute-trips",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
      </svg>
    ),
  },
  {
    key: "luxury-packages",
    label: "Luxury Packages",
    href: "/luxury-packages",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="m2 4 3 12h14l3-12-6 7-4-7-4 7-6-7zm3 16h14" />
      </svg>
    ),
  },
  {
    key: "romantic-escapes",
    label: "Romantic Escapes",
    href: "/romantic-escapes",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
      </svg>
    ),
  },
];

export default function UserDashboardShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const userName = user?.name ? user.name.split(" ")[0] : "";
  const initials = userName ? userName.charAt(0).toUpperCase() : "";

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="user-dashboard-wrapper">
      <div className={`user-dashboard-layout ${collapsed ? "sidebar-collapsed" : ""} ${mobileOpen ? "mobile-open" : ""}`}>
        {/* Mobile Top Bar (visible <= 768px) */}
        <header className="pro-mobile-topbar">
          <button
            type="button"
            className="pro-mobile-menu-btn"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
          >
            <Menu size={20} />
          </button>
          <div className="pro-mobile-brand">
            <div className="pro-user-avatar pro-mobile-avatar">{initials || "RS"}</div>
            <div className="pro-mobile-brand-text">
              <span className="pro-mobile-name">{userName || "RS Holidays"}</span>
              <span className="pro-mobile-role">
                {user?.role === "AGENT" ? "Agent Account" : "Traveler Portal"}
              </span>
            </div>
          </div>
        </header>

        {/* Mobile Backdrop */}
        {mobileOpen && (
          <div
            className="pro-mobile-backdrop"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
        )}

        {/* Left Sidebar */}
        <aside className="pro-sidebar">
          {/* User Profile Header with clean popover dropdown */}
          <div className="pro-user-header" ref={dropdownRef}>
            <div 
              className="pro-user-info"
              onClick={() => setDropdownOpen(!dropdownOpen)}
              style={{ cursor: "pointer" }}
              title="Account Menu"
            >
              <div className="pro-user-avatar">
                {initials}
              </div>
              {!collapsed && (
                <div className="pro-user-details">
                  <h4 className="pro-user-name">{userName}</h4>
                  <p className="pro-user-role">
                    {user?.role === "AGENT" ? "Agent Account" : "Traveler Account"}
                  </p>
                </div>
              )}
            </div>

            {!collapsed && (
              <div className="pro-user-header-actions">
                <button 
                  type="button"
                  className={`pro-user-chevron-btn ${dropdownOpen ? "chevron-open" : ""}`}
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  title="Account Menu"
                  aria-label="Account Menu"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m6 9 6 6 6-6"/>
                  </svg>
                </button>
                <button
                  type="button"
                  className="pro-mobile-close-btn"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation menu"
                >
                  <X size={18} />
                </button>
              </div>
            )}

            {/* Account Popover Menu */}
            {dropdownOpen && !collapsed && (
              <div className="pro-user-dropdown-popover">
                <div className="dropdown-user-meta">
                  <div className="dropdown-name">{user?.name || ""}</div>
                  <div className="dropdown-email">{user?.email || ""}</div>
                </div>
                <div className="dropdown-divider" />
                <Link 
                  href="/user-dashboard/profile" 
                  className="dropdown-item"
                  onClick={() => setDropdownOpen(false)}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="8" r="4" /><path d="M20 21a8 8 0 1 0-16 0" />
                  </svg>
                  <span>My Profile</span>
                </Link>
                <Link 
                  href="/user-dashboard/bookings" 
                  className="dropdown-item"
                  onClick={() => setDropdownOpen(false)}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="4" width="18" height="18" rx="2" /><path d="m9 16 2 2 4-4" />
                  </svg>
                  <span>Bookings</span>
                </Link>
                <div className="dropdown-divider" />
                <button 
                  type="button" 
                  className="dropdown-item text-danger"
                  onClick={() => {
                    setDropdownOpen(false);
                    logout();
                  }}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" />
                  </svg>
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>

          {/* Navigation Links Scrollable */}
          <div className="pro-sidebar-scroll">
            {/* Primary Nav */}
            <nav className="pro-sidebar-menu">
              {mainSidebarItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.key}
                    href={item.href}
                    className={`pro-nav-item ${isActive ? "active" : ""}`}
                    title={item.label}
                    onClick={() => setMobileOpen(false)}
                  >
                    {isActive && <span className="active-pill-indicator" />}
                    <span className="pro-nav-icon">{item.icon}</span>
                    {!collapsed && <span className="pro-nav-text">{item.label}</span>}
                  </Link>
                );
              })}
            </nav>

            {/* Section: All Pages */}
            <div className="pro-section-header">
              {!collapsed && <span>ALL PAGES</span>}
            </div>

            <nav className="pro-sidebar-menu">
              {allPagesItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.key}
                    href={item.href}
                    className={`pro-nav-item ${isActive ? "active" : ""}`}
                    title={item.label}
                    onClick={() => setMobileOpen(false)}
                  >
                    {isActive && <span className="active-pill-indicator" />}
                    <span className="pro-nav-icon">{item.icon}</span>
                    {!collapsed && <span className="pro-nav-text">{item.label}</span>}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Pinned Bottom Promo Card (Never squished, never overflows) */}
          {!collapsed && (
            <div className="pro-sidebar-bottom">
              <div className="pro-sidebar-promo-card">
                <div className="promo-card-left">
                  <div className="promo-card-plane-icon">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/>
                    </svg>
                  </div>
                  <div className="promo-card-content">
                    <span className="promo-title">Dream. Explore. Travel.</span>
                    <span className="promo-sub">With RS Holidays</span>
                  </div>
                </div>
                <Link href="/packages" className="promo-arrow-btn" aria-label="Explore packages" onClick={() => setMobileOpen(false)}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12h14M12 5l7 7-7 7"/>
                  </svg>
                </Link>
              </div>
              <button
                type="button"
                className="pro-mobile-signout-btn"
                onClick={() => {
                  setMobileOpen(false);
                  logout();
                }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                  <polyline points="16 17 21 12 16 7" />
                  <line x1="21" y1="12" x2="9" y2="12" />
                </svg>
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </aside>

        {/* Main Content Viewport */}
        <main className="pro-dashboard-main">
          {children}
        </main>
      </div>
    </div>
  );
}
