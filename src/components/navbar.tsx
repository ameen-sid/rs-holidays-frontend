"use client";
import React, { useState, useRef, useEffect } from "react";
import "../styles/navbar.css";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Modal, Toast } from "bootstrap";
import { LayoutDashboard, User, Briefcase, LogOut, Package, Zap, Sparkles, BookOpen, Info } from "lucide-react";
import CurrencySelector from "./currency-selector";
import { useAuth } from "../context/AuthContext";
import { packagesApi, BackendPackage } from "../services/api";

const internationalTrips = [
  "Europe",
  "Bali",
  "Vietnam",
  "Thailand",
  "Kazakhstan",
  "Singapore",
  "Bhutan",
  "Maldives",
  "Dubai",
  "Malaysia",
];

const domesticCategories = [
  "Community Trips",
  "Honeymoon Trips",
  "Corporate Trips",
  "Weekend Getaways",
  "Backpacking Trips",
];

const indiaDestinations = [
  "Kheerganga Trek",
  "Jispa Getaway",
  "Manali-Leh-Srinagar",
  "Sissu-Kasol Trip",
  "Himachal Explorer",
  "Zanskar Expedition",
  "Triund Trek",
  "Triund-Bir Adventure",
  "Ladakh & Turtuk",
  "Winter Spiti",
  "Sainj Valley",
  "Jibhi Escape",
  "Bir Paragliding",
  "Yulla Kanda Trek",
  "Valley of Flowers",
  "Mukteshwar Retreat",
  "Chopta-Deoriatal Trek",
  "Chakrata Getaway",
  "Auli-Joshimath Trip",
  "Kashmir Paradise",
  "Rajasthan Backpacking",
  "Udaipur-Abu Trip",
  "Udaipur-Kumbhalgarh",
  "Jaisalmer-Longewala",
  "Kerala Backpacking",
  "Ooty-Coorg Escape",
  "Meghalaya Backpacking",
];

const indiaTrips = [...domesticCategories, ...indiaDestinations];

const divineTrips = [
  "Chardham Yatra",
  "Kailash Mansarovar",
  "Jyotirlinga Darshan",
];

const Navbar = () => {
  const pathname = usePathname() || "";
  const { user, isAuthenticated, login, signup, logout } = useAuth();
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isLoginForm, setIsLoginForm] = useState(true);
  const [isRegisterForm, setIsRegisterForm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [authError, setAuthError] = useState("");

  // Live API packages for International Trips & Divine Pathways dropdowns
  const [liveInternationalPkgs, setLiveInternationalPkgs] = useState<BackendPackage[]>([]);
  const [liveLuxuryCharDham, setLiveLuxuryCharDham] = useState<BackendPackage | null>(null);

  useEffect(() => {
    packagesApi
      .getAll({ isDomestic: false, limit: 100 })
      .then((res) => {
        if (res.success && Array.isArray(res.data)) {
          setLiveInternationalPkgs(res.data);
        }
      })
      .catch(() => { });

    packagesApi
      .getAll({ isDevine: true, limit: 100 })
      .then((res) => {
        if (res.success && Array.isArray(res.data)) {
          const heliCharDham = res.data.find(
            (p) =>
              p.isLuxury &&
              p.packageName.toLowerCase().includes("char dham")
          );
          if (heliCharDham) {
            setLiveLuxuryCharDham(heliCharDham);
          }
        }
      })
      .catch(() => { });
  }, []);

  const makePkgSlug = (pkg: BackendPackage) =>
    `${pkg.packageName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")}-${pkg.id}`;

  // Login form state
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // Register form state
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regMobile, setRegMobile] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regRole, setRegRole] = useState("USER");

  // Refs for controlling the Bootstrap modal imperatively
  const modalRef = useRef<HTMLDivElement | null>(null);
  const bsModalInstance = useRef<Modal | null>(null);

  const [toastMessage, setToastMessage] = useState("");
  const [toastBg, setToastBg] = useState("");
  const toastRef = useRef<HTMLDivElement | null>(null);
  const toastInstance = useRef<Toast | null>(null);

  useEffect(() => {
    let isMounted = true;

    import("bootstrap/dist/js/bootstrap.bundle.min.js").then((bootstrap) => {
      if (!isMounted) return;

      if (modalRef.current) {
        bsModalInstance.current = new bootstrap.Modal(modalRef.current);
      }

      if (toastRef.current) {
        toastInstance.current = new bootstrap.Toast(toastRef.current, {
          autohide: true,
          delay: 4000,
        });
      }
    });

    return () => {
      isMounted = false;
      bsModalInstance.current?.dispose();
      toastInstance.current?.dispose();
    };
  }, []);

  const openModal = () => {
    setAuthError("");
    bsModalInstance.current?.show();
  };

  const closeModal = () => {
    bsModalInstance.current?.hide();
  };

  const closeMobileMenu = () => setMobileMenuOpen(false);

  function setLoginOrRegister() {
    setAuthError("");
    if (isLoginForm) {
      setIsLoginForm(false);
      setIsRegisterForm(true);
    } else {
      setIsLoginForm(true);
      setIsRegisterForm(false);
    }
  }

  function showToast(message: string, color: string) {
    setToastMessage(message);
    setToastBg(color);

    setTimeout(() => {
      toastInstance.current?.show();
    }, 100);
  }

  async function handleLoginSubmit(e: React.FormEvent) {
    e.preventDefault();
    setAuthError("");

    if (!loginEmail.trim() || !loginPassword) {
      const err = "Please enter both email and password.";
      setAuthError(err);
      showToast(err, "bg-danger");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await login({
        email: loginEmail.trim(),
        password: loginPassword,
      });

      if (res.success && res.user) {
        showToast("Login successful!", "bg-success");
        closeModal();
        if (res.user.role === "AGENT" || res.user.role === "ADMIN") {
          window.location.href = "/agent-dashboard";
        } else {
          window.location.href = "/user-dashboard";
        }
      } else {
        setAuthError(res.message);
        showToast(res.message, "bg-danger");
      }
    } catch (err: any) {
      const msg = err.message || "An unexpected error occurred during login.";
      setAuthError(msg);
      showToast(msg, "bg-danger");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleRegisterSubmit(e: React.FormEvent) {
    e.preventDefault();
    setAuthError("");

    if (!regName.trim() || !regEmail.trim() || !regMobile.trim() || !regPassword) {
      const err = "Please fill in all registration fields.";
      setAuthError(err);
      showToast(err, "bg-danger");
      return;
    }

    if (regMobile.trim().length < 10) {
      const err = "Mobile number must be at least 10 digits.";
      setAuthError(err);
      showToast(err, "bg-danger");
      return;
    }

    if (regPassword.length < 6) {
      const err = "Password must be at least 6 characters.";
      setAuthError(err);
      showToast(err, "bg-danger");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await signup({
        name: regName.trim(),
        email: regEmail.trim(),
        mobile: regMobile.trim(),
        password: regPassword,
        role: regRole,
      });

      if (res.success) {
        showToast(res.message, "bg-success");
        // Switch to login tab so user can log in
        setIsLoginForm(true);
        setIsRegisterForm(false);
        setLoginEmail(regEmail.trim());
      } else {
        setAuthError(res.message);
        showToast(res.message, "bg-danger");
      }
    } catch (err: any) {
      const msg = err.message || "An unexpected error occurred during registration.";
      setAuthError(msg);
      showToast(msg, "bg-danger");
    } finally {
      setIsSubmitting(false);
    }
  }

  const isAgent = user?.role === "AGENT" || user?.role === "ADMIN";
  const dashboardHref = isAgent ? "/agent-dashboard" : "/user-dashboard";

  // Active path helpers
  const isTopActive = (path: string) => {
    if (!pathname) return false;
    if (path === "/") return pathname === "/";
    if (path === "/packages") {
      return (
        pathname === "/packages" ||
        (pathname.startsWith("/packages/") &&
          !pathname.includes("weekend") &&
          !pathname.includes("romantic") &&
          !pathname.includes("heritage"))
      );
    }
    return pathname === path || pathname.startsWith(`${path}/`);
  };

  const isBottomActive = (path: string) => {
    if (!pathname) return false;
    return pathname === path || pathname.startsWith(`${path}/`);
  };

  const isDomesticActive = () => {
    if (!pathname) return false;
    if (
      pathname === "/romantic-escapes" ||
      pathname.startsWith("/romantic-escapes/") ||
      pathname === "/weekend-getaways" ||
      pathname.startsWith("/weekend-getaways/")
    ) {
      return true;
    }
    return indiaTrips.some((trip) => {
      const slug = trip.toLowerCase().replace(/\s+/g, "-");
      return pathname.includes(slug);
    });
  };

  const isInternationalActive = () => {
    if (!pathname) return false;
    return internationalTrips.some(
      (trip) => pathname.toLowerCase().includes(trip.toLowerCase())
    );
  };

  const isDivineActive = () => {
    if (!pathname) return false;
    return divineTrips.some(
      (trip) => pathname.toLowerCase().includes(trip.toLowerCase().replace(/\s+/g, "-"))
    );
  };

  return (
    <div className="w-100 font-sans position-relative">
      {/* Bootstrap Toast */}
      <div
        ref={toastRef}
        className={`toast ${toastBg} position-fixed bottom-0 end-0 m-3 text-white`}
        role="alert"
        aria-live="assertive"
        aria-atomic="true"
        style={{ zIndex: 99999 }}
      >
        <div className="d-flex align-items-center justify-content-between p-3">
          <div className="toast-body p-0 fw-semibold fs-6">{toastMessage}</div>
          <button
            type="button"
            className="btn-close btn-close-white ms-2"
            data-bs-dismiss="toast"
            aria-label="Close"
          ></button>
        </div>
      </div>

      {/* Top Bar Wrapper */}
      <div className="navbar-top-wrapper py-2 py-lg-3 px-3 px-xl-4">
        {/* DESKTOP LAYOUT (Hidden on small screens < 992px) */}
        <div className="navbar-top-inner d-none d-lg-flex align-items-center justify-content-between">
          {/* Logo & Search Group */}
          <div className="d-flex align-items-center gap-3 gap-xl-4 flex-shrink-0">
            <Link href="/" className="text-decoration-none d-flex align-items-center">
              <img
                src="/images/RS-logo.png"
                alt="RS Holidays Logo"
                className="logo-icon"
              />
            </Link>

            <div
              className="position-relative"
              style={{ width: "240px", maxWidth: "280px" }}
            >
              <input
                type="text"
                className="form-control nav-search-input rounded-pill pe-5 ps-3 border shadow-none"
                placeholder="Where do you want to go?"
                style={{ fontSize: "13.5px" }}
              />
              <svg
                className="position-absolute text-muted"
                style={{
                  right: "14px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  width: "16px",
                  height: "16px",
                }}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
            </div>
          </div>

          {/* Centered Desktop Nav Links with Controlled, Balanced Spacing */}
          <nav className="navbar-top-links mx-3 mx-xl-4">
            <Link
              href="/"
              className={`nav-top-link ${isTopActive("/") ? "active" : ""}`}
            >
              Home
            </Link>
            <Link
              href="/packages"
              className={`nav-top-link ${isTopActive("/packages") ? "active" : ""}`}
            >
              Packages
            </Link>
            <Link
              href="/last-minute-trips"
              className={`nav-top-link ${isTopActive("/last-minute-trips") ? "active" : ""}`}
            >
              Last Minute Trips
            </Link>
            <Link
              href="/luxury-packages"
              className={`nav-top-link ${isTopActive("/luxury-packages") ? "active" : ""}`}
            >
              Luxury Packages
            </Link>
            <Link
              href="/blogs"
              className={`nav-top-link ${isTopActive("/blogs") ? "active" : ""}`}
            >
              Blogs
            </Link>
            <Link
              href="/about-us"
              className={`nav-top-link ${isTopActive("/about-us") ? "active" : ""}`}
            >
              About Us
            </Link>
          </nav>

          {/* User Auth / CTA Group */}
          <div className="d-flex align-items-center gap-3 flex-shrink-0">
            {isAuthenticated && user ? (
              <div className="dropdown">
                <button
                  className="user-nav-capsule"
                  type="button"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                >
                  <div className="user-nav-avatar">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="user-nav-name">{user.name}</span>
                  <svg
                    className="user-nav-chevron"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="6 9 12 15 18 9"></polyline>
                  </svg>
                </button>
                <ul className="dropdown-menu dropdown-menu-end user-dropdown-menu">
                  <li className="user-dropdown-header">
                    <div className="d-flex align-items-center gap-2 mb-1">
                      <div className="user-nav-avatar" style={{ width: 26, height: 26, fontSize: "11px" }}>
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="fw-bold text-dark text-truncate" style={{ maxWidth: 160 }}>
                        {user.name}
                      </div>
                    </div>
                  </li>
                  <div className="small text-muted text-truncate">{user.email}</div>
                  <div className="mt-1">
                    <span className={`badge ${isAgent ? "bg-danger text-white" : "bg-secondary-subtle text-dark border"} small`}>
                      {user.role === "ADMIN" ? "Administrator" : user.role === "AGENT" ? "Agent" : "Traveler"}
                    </span>
                  </div>

                  <li>
                    <Link href={dashboardHref} className="user-dropdown-item d-flex align-items-center gap-2">
                      <LayoutDashboard size={16} className="text-primary" />
                      <span>{isAgent ? "Admin / Agent Portal" : "My Dashboard"}</span>
                    </Link>
                  </li>
                  <li>
                    <Link href="/user-dashboard/profile" className="user-dropdown-item d-flex align-items-center gap-2">
                      <User size={16} className="text-secondary" />
                      <span>My Profile</span>
                    </Link>
                  </li>
                  <li>
                    <Link href="/user-dashboard/bookings" className="user-dropdown-item d-flex align-items-center gap-2">
                      <Briefcase size={16} className="text-success" />
                      <span>My Bookings</span>
                    </Link>
                  </li>
                  <li><hr className="dropdown-divider my-1" /></li>
                  <li>
                    <button
                      type="button"
                      onClick={logout}
                      className="user-dropdown-item danger w-100 border-0 bg-transparent text-danger fw-semibold d-flex align-items-center gap-2"
                    >
                      <LogOut size={16} />
                      <span>Sign Out</span>
                    </button>
                  </li>
                </ul>
              </div>
            ) : (
              <Link
                href="/login"
                className="btn nav-cta-btn rounded-pill d-flex align-items-center gap-2 fw-semibold btn-sm px-3 text-nowrap text-white text-decoration-none"
              >
                Get Started
              </Link>
            )}
          </div>
        </div>

        {/* MOBILE LAYOUT (Hidden on large screens >= 992px) */}
        <div className="d-flex d-lg-none flex-column gap-3">
          {/* Row 1: Logo & Contact */}
          <div className="d-flex align-items-center justify-content-between">
            <Link href="/" className="text-decoration-none">
              <div className="logo-icon text-info fw-bolder nav-logo-text">
                <img
                  src="/images/RS-logo.png"
                  alt="RS Holidays Logo"
                  className="logo-icon me-2"
                />
              </div>
            </Link>
            <div className="d-flex align-items-center gap-2">
              {isAuthenticated && user ? (
                <Link
                  href={dashboardHref}
                  className="user-nav-capsule text-decoration-none"
                >
                  <div className="user-nav-avatar" style={{ width: 24, height: 24, fontSize: "11px" }}>
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="user-nav-name">{user.name.split(" ")[0]}</span>
                </Link>
              ) : (
                <Link
                  href="/login"
                  className="btn nav-cta-btn rounded-pill d-flex align-items-center gap-2 fw-semibold btn-sm px-3 text-nowrap text-white text-decoration-none"
                >
                  Get Started
                </Link>
              )}
            </div>
          </div>

          {/* Row 2: Search & Toggle */}
          <div className="d-flex align-items-center gap-2">
            <div className="position-relative flex-grow-1">
              <input
                type="text"
                className="form-control nav-search-input rounded-pill pe-5 ps-3 border shadow-none"
                placeholder="Where to?"
              />
              <svg
                className="position-absolute text-muted"
                style={{
                  right: "15px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  width: "16px",
                  height: "16px",
                }}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
            </div>
            <button
              className="btn nav-hamburger text-white rounded d-flex align-items-center justify-content-center p-2"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              style={{ minWidth: "40px" }}
              aria-label="Toggle navigation menu"
            >
              <svg
                style={{ width: "20px", height: "20px" }}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="3" y1="12" x2="21" y2="12"></line>
                <line x1="3" y1="6" x2="21" y2="6"></line>
                <line x1="3" y1="18" x2="21" y2="18"></line>
              </svg>
            </button>
          </div>

          {/* Mobile Collapse Menu for Top Links */}
          {mobileMenuOpen && (
            <div className="d-flex flex-column gap-1 py-2 border-top">
              {isAuthenticated && (
                <div className="p-2 mb-2 bg-light rounded-3 d-flex justify-content-between align-items-center">
                  <div>
                    <div className="fw-bold">{user?.name}</div>
                    <div className="small text-muted">{user?.email}</div>
                  </div>
                  <button
                    onClick={logout}
                    className="btn btn-sm btn-outline-danger rounded-pill"
                  >
                    Logout
                  </button>
                </div>
              )}
              <Link
                href="/packages"
                onClick={closeMobileMenu}
                className={`nav-mobile-link d-flex align-items-center justify-content-between ${isTopActive("/packages") ? "active" : ""}`}
              >
                <span className="d-flex align-items-center gap-2">
                  <Package size={16} />
                  <span>Packages</span>
                </span>
                {isTopActive("/packages") && <span className="badge bg-danger rounded-pill">Active</span>}
              </Link>
              <Link
                href="/last-minute-trips"
                onClick={closeMobileMenu}
                className={`nav-mobile-link d-flex align-items-center justify-content-between ${isTopActive("/last-minute-trips") ? "active" : ""}`}
              >
                <span className="d-flex align-items-center gap-2">
                  <Zap size={16} />
                  <span>Last Minute Trips</span>
                </span>
                {isTopActive("/last-minute-trips") && <span className="badge bg-danger rounded-pill">Active</span>}
              </Link>
              <Link
                href="/luxury-packages"
                onClick={closeMobileMenu}
                className={`nav-mobile-link d-flex align-items-center justify-content-between ${isTopActive("/luxury-packages") ? "active" : ""}`}
              >
                <span className="d-flex align-items-center gap-2">
                  <Sparkles size={16} />
                  <span>Luxury Packages</span>
                </span>
                {isTopActive("/luxury-packages") && <span className="badge bg-danger rounded-pill">Active</span>}
              </Link>
              <Link
                href="/blogs"
                onClick={closeMobileMenu}
                className={`nav-mobile-link d-flex align-items-center justify-content-between ${isTopActive("/blogs") ? "active" : ""}`}
              >
                <span className="d-flex align-items-center gap-2">
                  <BookOpen size={16} />
                  <span>Blogs</span>
                </span>
                {isTopActive("/blogs") && <span className="badge bg-danger rounded-pill">Active</span>}
              </Link>
              <Link
                href="/about-us"
                onClick={closeMobileMenu}
                className={`nav-mobile-link d-flex align-items-center justify-content-between ${isTopActive("/about-us") ? "active" : ""}`}
              >
                <span className="d-flex align-items-center gap-2">
                  <Info size={16} />
                  <span>About Us</span>
                </span>
                {isTopActive("/about-us") && <span className="badge bg-danger rounded-pill">Active</span>}
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Navigation */}
      <div className="nav-bottom-bar py-2 px-3 px-xl-4 text-white position-relative h-auto custom-scrollbar">
        <div className="navbar-bottom-inner">
          <ul className="list-unstyled d-flex flex-wrap flex-lg-nowrap justify-content-center align-items-center gap-2 gap-md-3 gap-lg-4 mb-0 w-100">
            {/* India Trips / Domestic Escapes */}
            <li
              className="text-white fw-semibold z-2000"
              style={{ cursor: "pointer" }}
            >
              <div className="dropdown">
                <button
                  className={`nav-bottom-btn dropdown-toggle ${isDomesticActive() ? "active" : ""}`}
                  type="button"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                >
                  Domestic Escapes
                </button>
                <ul
                  className="dropdown-menu bg-white shadow nav-dropdown"
                  style={{ maxHeight: "360px", overflowY: "auto" }}
                >
                  <li className="dropdown-header text-uppercase text-danger fw-bold small px-3 pt-2 pb-1">
                    Special Categories
                  </li>
                  {domesticCategories.map((trip, index) => (
                    <li
                      key={`cat-${index}`}
                      className="px-3 py-2 text-dark small dropdown-item-hover rounded"
                    >
                      <Link
                        href={
                          trip === "Honeymoon Trips"
                            ? "/romantic-escapes"
                            : trip === "Weekend Getaways"
                              ? "/weekend-getaways"
                              : `/packages/${encodeURIComponent(trip.toLowerCase().replace(/\s+/g, "-"))}`
                        }
                        className="text-decoration-none text-dark d-block fw-semibold"
                      >
                        {trip}
                      </Link>
                    </li>
                  ))}

                </ul>
              </div>
            </li>
            {/* International Trips */}
            <li className="text-white fw-semibold z-2000" style={{ cursor: "pointer" }}>
              <div className="dropdown">
                <button
                  className={`nav-bottom-btn dropdown-toggle ${isInternationalActive() ? "active" : ""}`}
                  type="button"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                >
                  International Trips
                </button>
                <ul
                  className="dropdown-menu bg-white shadow nav-dropdown"
                  style={{ maxHeight: "380px", overflowY: "auto", minWidth: "260px" }}
                >
                  <li className="dropdown-header text-uppercase text-danger fw-bold small px-3 pt-2 pb-1">
                    International Packages ({liveInternationalPkgs.length || internationalTrips.length})
                  </li>
                  {liveInternationalPkgs.length > 0 ? (
                    liveInternationalPkgs.map((pkg) => (
                      <li
                        key={pkg.id}
                        className="px-3 py-2 text-dark small dropdown-item-hover rounded"
                      >
                        <Link
                          href={`/packages/${makePkgSlug(pkg)}`}
                          className="text-decoration-none text-dark d-flex justify-content-between align-items-center gap-2"
                        >
                          <span className="fw-semibold text-truncate" style={{ maxWidth: "185px" }}>
                            {pkg.packageName}
                          </span>
                          <span className="text-muted flex-shrink-0" style={{ fontSize: "11px" }}>
                            {pkg.country}
                          </span>
                        </Link>
                      </li>
                    ))
                  ) : (
                    internationalTrips.map((trip, index) => (
                      <li
                        key={index}
                        className="px-3 py-2 text-dark small dropdown-item-hover rounded"
                      >
                        <Link
                          href={`/places/${trip}`}
                          className="text-decoration-none text-dark d-block"
                        >
                          {trip}
                        </Link>
                      </li>
                    ))
                  )}
                </ul>
              </div>
            </li>
            {/* Divine Pathways */}
            <li
              className="text-white fw-semibold z-2000"
              style={{ cursor: "pointer" }}
            >
              <div className="dropdown">
                <button
                  className={`nav-bottom-btn dropdown-toggle ${isDivineActive() ? "active" : ""}`}
                  type="button"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                >
                  Divine Pathways
                </button>
                <ul
                  className="dropdown-menu bg-white shadow nav-dropdown"
                  style={{ minWidth: "250px" }}
                >

                  <li className="px-3 py-2 text-dark small dropdown-item-hover rounded">
                    <Link
                      href="/packages/chardham-yatra"
                      className="text-decoration-none text-dark d-block fw-semibold"
                    >
                      Chardham Yatra
                    </Link>
                  </li>

                  {divineTrips
                    .filter((trip) => trip !== "Chardham Yatra")
                    .map((trip, index) => (
                      <li
                        key={index}
                        className="px-3 py-2 text-dark small dropdown-item-hover rounded"
                      >
                        <Link
                          href={`/packages/${encodeURIComponent(trip.toLowerCase().replace(/\s+/g, "-"))}`}
                          className="text-decoration-none text-dark d-block fw-semibold"
                        >
                          {trip}
                        </Link>
                      </li>
                    ))}
                </ul>
              </div>
            </li>
            {/* INDIA HERITAGE */}
            <li>
              <Link
                href="/india-heritage"
                className={`nav-bottom-link-item ${isBottomActive("/india-heritage") ? "active" : ""}`}
              >
                India Heritage
              </Link>
            </li>
          </ul>
        </div>
      </div>

      {/* LOGIN / REGISTER MODAL */}
      <div
        className="modal fade"
        id="exampleModal"
        ref={modalRef}
        tabIndex={-1}
        aria-labelledby="exampleModalLabel"
        aria-hidden="true"
      >
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content p-4 rounded-5 border-0 shadow-lg">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h2 className="gradient-rs-text fw-bold mb-0">RS Holidays</h2>
              <button
                type="button"
                className="btn-close"
                data-bs-dismiss="modal"
                aria-label="Close"
              ></button>
            </div>

            <div className="d-flex justify-content-around mb-4 border-bottom pb-2">
              <h4
                className="user-select-none mb-0"
                onClick={() => setLoginOrRegister()}
                style={{
                  cursor: "pointer",
                  fontWeight: isLoginForm ? "700" : "500",
                  color: isLoginForm ? "#E30613" : "#6c757d",
                  borderBottom: isLoginForm ? "3px solid #E30613" : "none",
                  paddingBottom: "8px",
                }}
              >
                Login
              </h4>
              <h4
                className="user-select-none mb-0"
                onClick={() => setLoginOrRegister()}
                style={{
                  cursor: "pointer",
                  fontWeight: isRegisterForm ? "700" : "500",
                  color: isRegisterForm ? "#E30613" : "#6c757d",
                  borderBottom: isRegisterForm ? "3px solid #E30613" : "none",
                  paddingBottom: "8px",
                }}
              >
                Register
              </h4>
            </div>

            {authError && (
              <div className="alert alert-danger py-2 px-3 small rounded-3 mb-3">
                {authError}
              </div>
            )}

            {isRegisterForm && (
              <form onSubmit={handleRegisterSubmit} className="d-flex flex-column">
                <label className="form-label small fw-bold text-dark mb-1">
                  Full Name *
                </label>
                <input
                  className="mb-3 form-control rounded-3"
                  placeholder="e.g. John Doe"
                  type="text"
                  required
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                />

                <label className="form-label small fw-bold text-dark mb-1">
                  Email Address *
                </label>
                <input
                  className="mb-3 form-control rounded-3"
                  placeholder="e.g. john@example.com"
                  type="email"
                  required
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                />

                <label className="form-label small fw-bold text-dark mb-1">
                  Mobile Number (10–15 digits) *
                </label>
                <input
                  className="mb-3 form-control rounded-3"
                  placeholder="e.g. 9876543210"
                  type="tel"
                  required
                  value={regMobile}
                  onChange={(e) => setRegMobile(e.target.value)}
                />

                <label className="form-label small fw-bold text-dark mb-1">
                  Password (min 6 characters) *
                </label>
                <input
                  className="mb-3 form-control rounded-3"
                  placeholder="Choose a secure password"
                  type="password"
                  required
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                />

                <label className="form-label small fw-bold text-dark mb-1">
                  Select Role *
                </label>
                <select
                  className="mb-4 form-select rounded-3"
                  value={regRole}
                  onChange={(e) => setRegRole(e.target.value)}
                >
                  <option value="USER">Traveler / User</option>
                  <option value="AGENT">Travel Agent / Partner</option>
                </select>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn bg-rs-gradient text-white fw-bold py-2 rounded-pill w-100 shadow-sm"
                >
                  {isSubmitting ? "Creating Account..." : "Create Account"}
                </button>

                <div className="text-center mt-3 small text-muted">
                  Already have an account?{" "}
                  <button
                    type="button"
                    onClick={setLoginOrRegister}
                    className="btn btn-link p-0 text-decoration-none text-danger fw-bold small"
                  >
                    Login here
                  </button>
                </div>
              </form>
            )}

            {isLoginForm && (
              <form onSubmit={handleLoginSubmit} className="d-flex flex-column">
                <label className="form-label small fw-bold text-dark mb-1">
                  Email Address *
                </label>
                <input
                  className="mb-3 form-control rounded-3"
                  placeholder="e.g. john@example.com"
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                />

                <label className="form-label small fw-bold text-dark mb-1">
                  Password *
                </label>
                <input
                  className="mb-2 form-control rounded-3"
                  placeholder="Enter your password"
                  type="password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                />

                <div className="d-flex justify-content-end mb-3">
                  <Link
                    href="/login?tab=forgot"
                    onClick={() => {
                      if (bsModalInstance.current) {
                        bsModalInstance.current.hide();
                      }
                    }}
                    className="text-decoration-none text-danger fw-semibold small"
                    style={{ fontSize: "0.85rem" }}
                  >
                    Forgot Password?
                  </Link>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn bg-rs-gradient text-white fw-bold py-2 rounded-pill w-100 shadow-sm"
                >
                  {isSubmitting ? "Signing In..." : "Sign In"}
                </button>

                <div className="text-center mt-3 small text-muted">
                  Don&apos;t have an account?{" "}
                  <button
                    type="button"
                    onClick={setLoginOrRegister}
                    className="btn btn-link p-0 text-decoration-none text-danger fw-bold small"
                  >
                    Register now
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Navbar;
