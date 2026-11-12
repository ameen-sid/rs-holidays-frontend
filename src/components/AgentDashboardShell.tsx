"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useAuth } from "@/src/context/AuthContext";
import "@/src/styles/agent-dashboard.css";

const agentPortalItems = [
  {
    key: "overview",
    label: "Overview",
    href: "/agent-dashboard",
    icon: (
      <svg width="20px" height="20px" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" />
        <rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" />
      </svg>
    ),
  },
  {
    key: "bookings",
    label: "Bookings",
    href: "/agent-dashboard/bookings",
    icon: (
      <svg width="20px" height="20px" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
        <line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
      </svg>
    ),
  },
  {
    key: "packages",
    label: "Packages",
    href: "/agent-dashboard/packages",
    icon: (
      <svg width="20px" height="20px" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
        <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
      </svg>
    ),
  },
  {
    key: "clients",
    label: "Clients",
    href: "/agent-dashboard/clients",
    icon: (
      <svg width="20px" height="20px" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
  },
];

const allPagesItems = [
  { key: "home", label: "Home", href: "/", icon: (<svg width="20px" height="20px" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" /></svg>) },
  { key: "packages-page", label: "Packages", href: "/packages", icon: (<svg width="20px" height="20px" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2" /><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" /></svg>) },
  { key: "last-minute-trips", label: "Last Minute Trips", href: "/last-minute-trips", icon: (<svg width="20px" height="20px" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" /></svg>) },
  { key: "luxury-packages", label: "Luxury Packages", href: "/luxury-packages", icon: (<svg width="20px" height="20px" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 3h12l4 6-10 13L2 9z" /><path d="M2 9h20" /><path d="M10 3l2 6 2-6" /></svg>) },
  { key: "romantic-escapes", label: "Romantic Escapes", href: "/romantic-escapes", icon: (<svg width="20px" height="20px" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" /></svg>) },
  { key: "weekend-getaways", label: "Weekend Getaways", href: "/weekend-getaways", icon: (<svg width="20px" height="20px" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m8 3 4 8 5-5 5 15H2L8 3z" /></svg>) },
  { key: "india-heritage", label: "India Heritage", href: "/india-heritage", icon: (<svg width="20px" height="20px" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="4" y1="22" x2="20" y2="22" /><line x1="2" y1="6" x2="22" y2="6" /><line x1="12" y1="2" x2="12" y2="6" /><path d="M6 18v-8M10 18v-8M14 18v-8M18 18v-8" /></svg>) },
  { key: "blogs", label: "Blogs", href: "/blogs", icon: (<svg width="20px" height="20px" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /></svg>) },
  { key: "about-us", label: "About Us", href: "/about-us", icon: (<svg width="20px" height="20px" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12.01" y2="8" /></svg>) },
];

const portalItems = [
  { key: "user-dashboard", label: "Traveler Dashboard", href: "/user-dashboard", icon: (<svg width="20px" height="20px" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>) },
];

const agentSections = [
  { title: "Admin Portal", items: agentPortalItems },
  { title: "All Pages", items: allPagesItems },
  { title: "Portals", items: portalItems },
];

export default function AgentDashboardShell({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();
  const { user, isAuthenticated, isLoading, login, logout } = useAuth();

  // Admin Login Barrier State
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [loginSubmitting, setLoginSubmitting] = useState(false);
  const [loginError, setLoginError] = useState("");

  const isAdminOrAgent =
    isAuthenticated && (user?.role === "ADMIN" || user?.role === "AGENT");

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    setLoginSubmitting(true);
    try {
      const res = await login({ email: adminEmail, password: adminPassword });
      if (!res.success) {
        setLoginError(res.message || "Invalid email or password.");
      } else if (res.user?.role !== "ADMIN" && res.user?.role !== "AGENT") {
        setLoginError(
          "Access denied: This account has a standard traveler role. Please sign in with an Administrator or Agent account."
        );
      }
    } catch (err: any) {
      setLoginError(err.message || "Failed to log in.");
    } finally {
      setLoginSubmitting(false);
    }
  };

  // 1. Loading screen while checking session
  if (isLoading) {
    return (
      <div className="d-flex align-items-center justify-content-center min-vh-100 bg-light">
        <div className="text-center p-5">
          <div className="spinner-border text-danger mb-3" style={{ width: 44, height: 44 }} role="status" />
          <h4 className="fw-bold text-dark">Checking Administrator Authorization...</h4>
          <p className="text-muted small">Verifying credentials and security permissions</p>
        </div>
      </div>
    );
  }

  // 2. Authentication Barrier: If not logged in or role is not ADMIN/AGENT
  if (!isAdminOrAgent) {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light py-5 px-3">
        <div className="card shadow-lg border-0 rounded-4 p-4 p-md-5" style={{ maxWidth: 480, width: "100%" }}>
          <div className="text-center mb-4">
            <div
              className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3 text-white"
              style={{
                width: 64,
                height: 64,
                background: "linear-gradient(135deg, #e30613 0%, #7928ca 100%)",
                boxShadow: "0 8px 20px rgba(227, 6, 19, 0.25)",
              }}
            >
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
            </div>
            <h2 className="fw-bold text-dark mb-1">Admin Portal Access</h2>
            <p className="text-muted small">
              This area requires Administrator or Agent privileges. Please authenticate to continue.
            </p>
          </div>

          {isAuthenticated && user && (
            <div className="alert alert-warning border-0 rounded-3 small mb-4">
              Signed in as <strong>{user.name}</strong> ({user.role}). This account does not have Admin or Agent permissions.
              <div className="mt-2 d-flex gap-2">
                <Link href="/user-dashboard" className="btn btn-sm btn-outline-dark rounded-pill">
                  Go to Traveler Dashboard
                </Link>
                <button onClick={logout} className="btn btn-sm btn-outline-danger rounded-pill">
                  Sign Out
                </button>
              </div>
            </div>
          )}

          {loginError && (
            <div className="alert alert-danger border-0 rounded-3 small mb-3">
              {loginError}
            </div>
          )}

          <form onSubmit={handleAdminLogin}>
            <div className="mb-3">
              <label className="form-label small fw-semibold text-secondary">Admin Email Address</label>
              <input
                type="email"
                required
                className="form-control rounded-pill px-3 py-2 shadow-none"
                placeholder="admin@rsholidays.com"
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
              />
            </div>

            <div className="mb-4">
              <label className="form-label small fw-semibold text-secondary">Password</label>
              <input
                type="password"
                required
                className="form-control rounded-pill px-3 py-2 shadow-none"
                placeholder="••••••••"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
              />
            </div>

            <button
              type="submit"
              disabled={loginSubmitting}
              className="btn btn-danger w-100 rounded-pill py-2 fw-semibold text-white shadow-sm d-flex align-items-center justify-content-center gap-2"
              style={{ background: "linear-gradient(135deg, #e30613 0%, #b30006 100%)" }}
            >
              {loginSubmitting ? (
                <>
                  <span className="spinner-border spinner-border-sm" role="status" />
                  <span>Verifying...</span>
                </>
              ) : (
                <span>Sign In as Admin</span>
              )}
            </button>
          </form>

          <div className="text-center mt-4 pt-3 border-top">
            <Link href="/" className="text-decoration-none text-muted small hover-red">
              ← Return to RS Holidays Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // 3. Authorized Admin/Agent View
  return (
    <div className="dashboard-page">
      <div className={`dashboard-shell ${collapsed ? "collapsed" : ""}`}>
        {/* Sidebar */}
        <aside className="sidebar">
          <div className="sidebar-top" style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 10, padding: "18px 12px 0", flexShrink: 0 }}>
            <button className="collapse-btn d-flex align-items-center justify-content-center" onClick={() => setCollapsed(!collapsed)} aria-label="Toggle sidebar">
              {collapsed ? <Menu size={18} /> : <X size={18} />}
            </button>
            <div className="brand-wrap">
              <div className="brand-avatar">RS</div>
              {!collapsed && (
                <div>
                  <h4 className="brand-title">RS Holidays</h4>
                  <p className="brand-subtitle">Admin & Agent Panel</p>
                </div>
              )}
            </div>
          </div>

          {/* Active Admin Profile Card */}
          {!collapsed && user && (
            <div className="mx-3 mt-3 p-2 rounded-3 bg-white border d-flex align-items-center justify-content-between">
              <div className="d-flex align-items-center gap-2 overflow-hidden">
                <div
                  className="rounded-circle text-white d-flex align-items-center justify-content-center fw-bold"
                  style={{
                    width: 30,
                    height: 30,
                    fontSize: "12px",
                    background: "linear-gradient(135deg, #e30613 0%, #7928ca 100%)",
                    flexShrink: 0,
                  }}
                >
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div className="overflow-hidden">
                  <div className="fw-bold small text-dark text-truncate" style={{ maxWidth: 100 }}>
                    {user.name}
                  </div>
                  <span className="badge bg-danger rounded-pill" style={{ fontSize: "10px", padding: "2px 6px" }}>
                    {user.role}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={logout}
                title="Sign Out"
                className="btn btn-sm btn-outline-danger border-0 p-1 rounded-circle"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                  <polyline points="16 17 21 12 16 7" />
                  <line x1="21" y1="12" x2="9" y2="12" />
                </svg>
              </button>
            </div>
          )}

          <div className="sidebar-scroll">
            {agentSections.map((section, sIdx) => (
              <div key={section.title || sIdx} className="sidebar-section">
                {sIdx > 0 && <div className="sidebar-divider" />}
                {section.title && <div className="sidebar-section-title">{section.title}</div>}
                <nav className="sidebar-nav">
                  {section.items.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                      <Link key={item.key} href={item.href} title={item.label} className={`nav-item ${isActive ? "active" : ""}`}>
                        <span className="nav-icon">{item.icon}</span>
                        {!collapsed && <span>{item.label}</span>}
                      </Link>
                    );
                  })}
                </nav>
              </div>
            ))}
          </div>

          {/* Sidebar Footer Logout */}
          <div className="p-3 border-top mt-auto">
            <button
              onClick={logout}
              className="btn btn-outline-danger w-100 rounded-pill btn-sm d-flex align-items-center justify-content-center gap-2 fw-semibold"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
              {!collapsed && <span>Sign Out</span>}
            </button>
          </div>
        </aside>

        {/* Main */}
        <main className="dashboard-main">{children}</main>
      </div>
    </div>
  );
}
