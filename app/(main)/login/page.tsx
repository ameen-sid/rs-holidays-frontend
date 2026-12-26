"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/src/context/AuthContext";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  User,
  Phone,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Shield,
  MapPin,
} from "lucide-react";

function AuthPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab") || "login";
  const redirectParam = searchParams.get("redirect");

  const { user, isAuthenticated, login, signup, forgotPassword } = useAuth();

  // Active view: "login" | "register" | "forgot"
  const [activeTab, setActiveTab] = useState<"login" | "register" | "forgot">(
    initialTab === "register" ? "register" : initialTab === "forgot" ? "forgot" : "login"
  );

  // Form states
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regMobile, setRegMobile] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [regRole, setRegRole] = useState("USER");

  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotSent, setForgotSent] = useState(false);

  // Status & Feedback
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Sync tab with URL search parameter
  useEffect(() => {
    const tab = searchParams.get("tab");
    if (tab === "register") setActiveTab("register");
    else if (tab === "forgot") setActiveTab("forgot");
    else if (tab === "login") setActiveTab("login");
  }, [searchParams]);

  // Safe relative redirect validator to prevent open-redirect attacks
  const getSafeRedirect = (target: string | null): string | null => {
    if (!target) return null;
    const trimmed = target.trim();
    if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.includes("\\")) {
      return null;
    }
    if (/^\/https?:/i.test(trimmed)) return null;
    return trimmed;
  };

  // If already logged in, redirect to dashboard
  useEffect(() => {
    if (isAuthenticated && user) {
      const safeRedirect = getSafeRedirect(redirectParam);
      if (safeRedirect) {
        router.push(safeRedirect);
      } else if (user.role === "AGENT" || user.role === "ADMIN") {
        router.push("/agent-dashboard");
      } else {
        router.push("/user-dashboard");
      }
    }
  }, [isAuthenticated, user, redirectParam, router]);

  const switchTab = (tab: "login" | "register" | "forgot") => {
    setActiveTab(tab);
    setErrorMessage("");
    setSuccessMessage("");
    setForgotSent(false);
  };

  // ── Handle Login ─────────────────────────────────────────
  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    if (!loginEmail.trim() || !loginPassword) {
      setErrorMessage("Please enter both email and password.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await login({
        email: loginEmail.trim(),
        password: loginPassword,
      });

      if (res.success && res.user) {
        setSuccessMessage("Login successful! Redirecting...");
        setTimeout(() => {
          if (redirectParam) {
            router.push(redirectParam);
          } else if (res.user?.role === "AGENT" || res.user?.role === "ADMIN") {
            router.push("/agent-dashboard");
          } else {
            router.push("/user-dashboard");
          }
        }, 500);
      } else {
        setErrorMessage(res.message || "Failed to log in. Please check your credentials.");
      }
    } catch (err: any) {
      setErrorMessage(err.message || "An unexpected error occurred during login.");
    } finally {
      setIsSubmitting(false);
    }
  }

  // ── Handle Register ──────────────────────────────────────
  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    if (!regName.trim() || !regEmail.trim() || !regMobile.trim() || !regPassword) {
      setErrorMessage("Please fill in all required fields.");
      return;
    }

    if (regMobile.trim().length < 10) {
      setErrorMessage("Mobile number must be at least 10 digits.");
      return;
    }

    if (regPassword.length < 6) {
      setErrorMessage("Password must be at least 6 characters.");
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
        setSuccessMessage(
          res.message || "Account created! Please check your email to verify your account."
        );
        setLoginEmail(regEmail.trim());
        setTimeout(() => {
          switchTab("login");
        }, 2200);
      } else {
        setErrorMessage(res.message || "Registration failed. Please try again.");
      }
    } catch (err: any) {
      setErrorMessage(err.message || "An unexpected error occurred during registration.");
    } finally {
      setIsSubmitting(false);
    }
  }

  // ── Handle Forgot Password ───────────────────────────────
  async function handleForgotPassword(e: React.FormEvent) {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    if (!forgotEmail.trim()) {
      setErrorMessage("Please enter your registered email address.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await forgotPassword(forgotEmail.trim());
      if (res.success) {
        setForgotSent(true);
        setSuccessMessage(
          res.message || "A password reset link has been sent to your email address."
        );
      } else {
        setErrorMessage(res.message || "Unable to send reset email. Please try again.");
      }
    } catch (err: any) {
      setErrorMessage(err.message || "An unexpected error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div
      className="position-relative w-100 d-flex align-items-center justify-content-center"
      style={{
        minHeight: "calc(100vh - 120px)",
        backgroundColor: "#fbfbfe",
        padding: "40px 16px",
        overflow: "hidden",
      }}
    >
      {/* ── Background Dotted Flight Path & Map Decorations ── */}
      <svg
        className="position-absolute top-0 start-0 w-100 h-100 pointer-events-none"
        style={{ zIndex: 0, opacity: 0.7 }}
        viewBox="0 0 1440 900"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
      >
        {/* Soft atmospheric gradient circles */}
        <circle cx="100" cy="180" r="280" fill="url(#lavenderGlow)" />
        <circle cx="1380" cy="780" r="320" fill="url(#pinkGlow)" />

        {/* Dotted Flight Path Curve */}
        <path
          d="M -50 680 C 250 680, 220 780, 420 740 C 650 690, 800 480, 1050 340 C 1200 250, 1320 220, 1420 180"
          stroke="#d8b4fe"
          strokeWidth="2"
          strokeDasharray="6 6"
        />

        {/* Airplane flying top-right */}
        <g transform="translate(1310, 160) rotate(-22)">
          <path
            d="M 0 0 L 18 10 L 40 10 L 26 24 L 30 40 L 16 30 L 6 42 L 2 34 L 10 24 L 2 16 Z"
            fill="#a855f7"
            opacity="0.8"
          />
        </g>

        {/* Gradients */}
        <defs>
          <radialGradient id="lavenderGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ede9fe" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#ede9fe" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="pinkGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fce7f3" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#fce7f3" stopOpacity="0" />
          </radialGradient>
        </defs>
      </svg>

      {/* Map Pin on left side */}
      <div
        className="position-absolute d-none d-lg-block"
        style={{
          left: "9%",
          bottom: "22%",
          zIndex: 1,
          opacity: 0.75,
          color: "#a855f7",
        }}
      >
        <MapPin size={34} fill="#a855f7" strokeWidth={1.5} color="#ffffff" />
      </div>

      {/* ── Main Split Card ── */}
      <div
        className="card border-0 position-relative"
        style={{
          width: "100%",
          maxWidth: "960px",
          borderRadius: "28px",
          backgroundColor: "#ffffff",
          boxShadow: "0 25px 60px -15px rgba(30, 27, 75, 0.12), 0 0 1px 1px rgba(0, 0, 0, 0.03)",
          overflow: "hidden",
          zIndex: 2,
        }}
      >
        <div className="row g-0">
          {/* ══════════════════════════════════════════════════════
              LEFT COLUMN: HERO / AIRPLANE VISUAL PANEL
              ══════════════════════════════════════════════════════ */}
          <div
            className="col-lg-5 d-none d-lg-flex flex-column justify-content-between position-relative"
            style={{
              background: "linear-gradient(180deg, #f0f3ff 0%, #e8edff 40%, #e2e8f8 100%)",
              padding: "44px 40px 0 40px",
              minHeight: "560px",
            }}
          >
            {/* Top Section: Brand + Headline */}
            <div>
              {/* Brand Logo */}
              <div className="d-flex align-items-center mb-4">
                <Link href="/" className="text-decoration-none">
                  <h3 className="mb-0 fw-bold d-flex align-items-center" style={{ letterSpacing: "-0.5px" }}>
                    <span style={{ color: "#E30613", fontWeight: 900, fontSize: "1.6rem" }}>RS </span>
                    <span
                      style={{
                        color: "#1e1b4b",
                        fontWeight: 900,
                        fontSize: "1.6rem",
                        marginLeft: "6px",
                      }}
                    >
                      Holidays
                    </span>
                  </h3>
                </Link>
              </div>

              {/* Big Headline */}
              <h2
                className="fw-bold mb-2"
                style={{
                  fontSize: "2.35rem",
                  color: "#1e1b4b",
                  lineHeight: "1.2",
                  letterSpacing: "-0.5px",
                }}
              >
                Explore the
                <br />
                <span
                  style={{
                    color: "#E30613",
                    position: "relative",
                    display: "inline-block",
                  }}
                >
                  World
                  {/* Curved Red Accent Stroke */}
                  <svg
                    style={{
                      position: "absolute",
                      bottom: "-8px",
                      left: 0,
                      width: "100%",
                      height: "10px",
                    }}
                    viewBox="0 0 100 20"
                    preserveAspectRatio="none"
                  >
                    <path
                      d="M 2,12 Q 50,22 98,6"
                      stroke="#E30613"
                      strokeWidth="4"
                      fill="none"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>{" "}
                with Us
              </h2>

              {/* Tagline */}
              <p
                className="mt-3 mb-0"
                style={{
                  color: "#64748b",
                  fontSize: "0.95rem",
                  fontWeight: 500,
                  letterSpacing: "0.2px",
                }}
              >
                Dream. Plan. Travel.
              </p>
            </div>

            {/* Bottom Section: Airplane Image Masked to Panel */}
            <div
              className="position-relative mt-4"
              style={{
                marginLeft: "-40px",
                marginRight: "-40px",
                overflow: "hidden",
                height: "250px",
              }}
            >
              <img
                src="/images/auth-airplane.jpg"
                alt="Airplane flying above clouds"
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  objectPosition: "center 25%",
                  display: "block",
                  maskImage: "linear-gradient(to top, rgba(0,0,0,1) 75%, rgba(0,0,0,0) 100%)",
                  WebkitMaskImage: "linear-gradient(to top, rgba(0,0,0,1) 75%, rgba(0,0,0,0) 100%)",
                }}
              />
            </div>
          </div>

          {/* ══════════════════════════════════════════════════════
              RIGHT COLUMN: INTERACTIVE AUTH FORM PANEL
              ══════════════════════════════════════════════════════ */}
          <div
            className="col-lg-7 d-flex flex-column justify-content-center p-4 p-md-5"
            style={{ backgroundColor: "#ffffff" }}
          >
            {/* Mobile-only Brand Header */}
            <div className="d-lg-none d-flex justify-content-between align-items-center mb-4">
              <Link href="/" className="text-decoration-none">
                <h3 className="mb-0 fw-bold d-flex align-items-center">
                  <span style={{ color: "#E30613", fontWeight: 800 }}>RS </span>
                  <span style={{ color: "#1e1b4b", fontWeight: 800, marginLeft: "4px" }}>Holidays</span>
                </h3>
              </Link>
            </div>

            {/* ── Tabs: Login / Register (Hidden in Forgot Mode) ── */}
            {activeTab !== "forgot" ? (
              <div
                className="d-flex justify-content-center align-items-center gap-5 mb-4"
                style={{ borderBottom: "1px solid #f1f5f9", paddingBottom: "12px" }}
              >
                {/* Login Tab */}
                <button
                  type="button"
                  className="btn btn-link p-0 text-decoration-none d-flex flex-column align-items-center"
                  onClick={() => switchTab("login")}
                  style={{
                    color: activeTab === "login" ? "#E30613" : "#64748b",
                    fontWeight: activeTab === "login" ? 700 : 500,
                    fontSize: "1.05rem",
                    transition: "color 0.2s ease",
                  }}
                >
                  <span className="d-flex align-items-center gap-2">
                    <User size={18} />
                    <span>Login</span>
                  </span>
                  {activeTab === "login" && (
                    <div
                      style={{
                        width: "56px",
                        height: "3px",
                        backgroundColor: "#E30613",
                        borderRadius: "2px",
                        marginTop: "8px",
                      }}
                    />
                  )}
                </button>

                {/* Register Tab */}
                <button
                  type="button"
                  className="btn btn-link p-0 text-decoration-none d-flex flex-column align-items-center"
                  onClick={() => switchTab("register")}
                  style={{
                    color: activeTab === "register" ? "#E30613" : "#64748b",
                    fontWeight: activeTab === "register" ? 700 : 500,
                    fontSize: "1.05rem",
                    transition: "color 0.2s ease",
                  }}
                >
                  <span className="d-flex align-items-center gap-2">
                    <User size={18} />
                    <span>Register</span>
                  </span>
                  {activeTab === "register" && (
                    <div
                      style={{
                        width: "68px",
                        height: "3px",
                        backgroundColor: "#E30613",
                        borderRadius: "2px",
                        marginTop: "8px",
                      }}
                    />
                  )}
                </button>
              </div>
            ) : (
              <div className="mb-4 pb-2 border-bottom">
                <button
                  type="button"
                  onClick={() => switchTab("login")}
                  className="btn btn-link text-decoration-none p-0 d-inline-flex align-items-center gap-1 text-muted small mb-2"
                >
                  <ArrowLeft size={16} />
                  <span>Back to Login</span>
                </button>
                <h4 className="fw-bold text-dark mb-1">Forgot Password</h4>
                <p className="text-muted small mb-0">
                  Enter your email address and we will send you a link to reset your password.
                </p>
              </div>
            )}

            {/* Error & Success Feedback Banners */}
            {errorMessage && (
              <div className="alert alert-danger py-2 px-3 small rounded-3 mb-3 d-flex align-items-center gap-2">
                <AlertCircle size={16} className="flex-shrink-0 text-danger" />
                <span>{errorMessage}</span>
              </div>
            )}

            {successMessage && (
              <div className="alert alert-success py-2 px-3 small rounded-3 mb-3 d-flex align-items-center gap-2">
                <CheckCircle2 size={16} className="flex-shrink-0 text-success" />
                <span>{successMessage}</span>
              </div>
            )}

            {/* ══════════════════════════════════════════════════
                TAB 1: LOGIN FORM
                ══════════════════════════════════════════════════ */}
            {activeTab === "login" && (
              <form onSubmit={handleLogin} className="d-flex flex-column">
                {/* Email Address */}
                <div className="mb-3">
                  <label
                    className="form-label fw-bold mb-1"
                    style={{ fontSize: "0.85rem", color: "#1e293b" }}
                  >
                    Email Address <span style={{ color: "#E30613" }}>*</span>
                  </label>
                  <div className="position-relative">
                    <span
                      className="position-absolute top-50 translate-middle-y text-muted"
                      style={{ left: "14px", pointerEvents: "none" }}
                    >
                      <Mail size={18} color="#94a3b8" />
                    </span>
                    <input
                      type="email"
                      className="form-control"
                      placeholder="e.g. john@example.com"
                      required
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      style={{
                        paddingLeft: "42px",
                        paddingRight: "16px",
                        paddingTop: "12px",
                        paddingBottom: "12px",
                        borderRadius: "14px",
                        border: "1.5px solid #e2e8f0",
                        fontSize: "0.925rem",
                        backgroundColor: "#ffffff",
                        outline: "none",
                        boxShadow: "none",
                      }}
                    />
                  </div>
                </div>

                {/* Password Field */}
                <div className="mb-2">
                  <label
                    className="form-label fw-bold mb-1"
                    style={{ fontSize: "0.85rem", color: "#1e293b" }}
                  >
                    Password <span style={{ color: "#E30613" }}>*</span>
                  </label>
                  <div className="position-relative">
                    <span
                      className="position-absolute top-50 translate-middle-y text-muted"
                      style={{ left: "14px", pointerEvents: "none" }}
                    >
                      <Lock size={18} color="#94a3b8" />
                    </span>
                    <input
                      type={showLoginPassword ? "text" : "password"}
                      className="form-control"
                      placeholder="Enter your password"
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      style={{
                        paddingLeft: "42px",
                        paddingRight: "44px",
                        paddingTop: "12px",
                        paddingBottom: "12px",
                        borderRadius: "14px",
                        border: "1.5px solid #e2e8f0",
                        fontSize: "0.925rem",
                        backgroundColor: "#ffffff",
                        outline: "none",
                        boxShadow: "none",
                      }}
                    />
                    <button
                      type="button"
                      className="btn position-absolute top-50 end-0 translate-middle-y text-muted border-0 bg-transparent px-3 py-0"
                      onClick={() => setShowLoginPassword(!showLoginPassword)}
                      tabIndex={-1}
                      style={{ cursor: "pointer" }}
                    >
                      {showLoginPassword ? <Eye size={18} color="#94a3b8" /> : <EyeOff size={18} color="#94a3b8" />}
                    </button>
                  </div>
                </div>

                {/* Forgot Password Link - Exactly beneath password */}
                <div className="d-flex justify-content-end mb-4">
                  <button
                    type="button"
                    onClick={() => switchTab("forgot")}
                    className="btn btn-link p-0 text-decoration-none fw-semibold"
                    style={{
                      color: "#E30613",
                      fontSize: "0.825rem",
                      cursor: "pointer",
                    }}
                  >
                    Forgot Password?
                  </button>
                </div>

                {/* Sign In Button with Right Arrow */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn text-white fw-bold d-flex align-items-center justify-content-center gap-2"
                  style={{
                    background: "linear-gradient(90deg, #E30613 0%, #31135e 100%)",
                    border: "none",
                    borderRadius: "50px",
                    padding: "13px 24px",
                    fontSize: "0.975rem",
                    boxShadow: "0 4px 14px rgba(227, 6, 19, 0.25)",
                    transition: "transform 0.15s ease, box-shadow 0.15s ease",
                  }}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 size={18} className="animate-spin" style={{ animation: "spin 1s linear infinite" }} />
                      <span>Signing In...</span>
                    </>
                  ) : (
                    <>
                      <span>Sign In</span>
                      <ArrowRight size={17} />
                    </>
                  )}
                </button>

                {/* Bottom Switch to Register */}
                <div className="text-center small text-muted mt-5">
                  Don&apos;t have an account?{" "}
                  <button
                    type="button"
                    onClick={() => switchTab("register")}
                    className="btn btn-link p-0 text-decoration-none fw-bold small"
                    style={{ color: "#E30613" }}
                  >
                    Register now →
                  </button>
                </div>
              </form>
            )}

            {/* ══════════════════════════════════════════════════
                TAB 2: REGISTER FORM
                ══════════════════════════════════════════════════ */}
            {activeTab === "register" && (
              <form onSubmit={handleRegister} className="d-flex flex-column">
                {/* Full Name */}
                <div className="mb-3">
                  <label
                    className="form-label fw-bold mb-1"
                    style={{ fontSize: "0.85rem", color: "#1e293b" }}
                  >
                    Full Name <span style={{ color: "#E30613" }}>*</span>
                  </label>
                  <div className="position-relative">
                    <span
                      className="position-absolute top-50 translate-middle-y text-muted"
                      style={{ left: "14px", pointerEvents: "none" }}
                    >
                      <User size={18} color="#94a3b8" />
                    </span>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. John Doe"
                      required
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      style={{
                        paddingLeft: "42px",
                        paddingRight: "16px",
                        paddingTop: "11px",
                        paddingBottom: "11px",
                        borderRadius: "14px",
                        border: "1.5px solid #e2e8f0",
                        fontSize: "0.925rem",
                      }}
                    />
                  </div>
                </div>

                {/* Email Address */}
                <div className="mb-3">
                  <label
                    className="form-label fw-bold mb-1"
                    style={{ fontSize: "0.85rem", color: "#1e293b" }}
                  >
                    Email Address <span style={{ color: "#E30613" }}>*</span>
                  </label>
                  <div className="position-relative">
                    <span
                      className="position-absolute top-50 translate-middle-y text-muted"
                      style={{ left: "14px", pointerEvents: "none" }}
                    >
                      <Mail size={18} color="#94a3b8" />
                    </span>
                    <input
                      type="email"
                      className="form-control"
                      placeholder="e.g. john@example.com"
                      required
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      style={{
                        paddingLeft: "42px",
                        paddingRight: "16px",
                        paddingTop: "11px",
                        paddingBottom: "11px",
                        borderRadius: "14px",
                        border: "1.5px solid #e2e8f0",
                        fontSize: "0.925rem",
                      }}
                    />
                  </div>
                </div>

                {/* Mobile Number */}
                <div className="mb-3">
                  <label
                    className="form-label fw-bold mb-1"
                    style={{ fontSize: "0.85rem", color: "#1e293b" }}
                  >
                    Mobile Number (10–15 digits) <span style={{ color: "#E30613" }}>*</span>
                  </label>
                  <div className="position-relative">
                    <span
                      className="position-absolute top-50 translate-middle-y text-muted"
                      style={{ left: "14px", pointerEvents: "none" }}
                    >
                      <Phone size={18} color="#94a3b8" />
                    </span>
                    <input
                      type="tel"
                      className="form-control"
                      placeholder="e.g. 9876543210"
                      required
                      value={regMobile}
                      onChange={(e) => setRegMobile(e.target.value)}
                      style={{
                        paddingLeft: "42px",
                        paddingRight: "16px",
                        paddingTop: "11px",
                        paddingBottom: "11px",
                        borderRadius: "14px",
                        border: "1.5px solid #e2e8f0",
                        fontSize: "0.925rem",
                      }}
                    />
                  </div>
                </div>

                {/* Password */}
                <div className="mb-3">
                  <label
                    className="form-label fw-bold mb-1"
                    style={{ fontSize: "0.85rem", color: "#1e293b" }}
                  >
                    Password (min 6 characters) <span style={{ color: "#E30613" }}>*</span>
                  </label>
                  <div className="position-relative">
                    <span
                      className="position-absolute top-50 translate-middle-y text-muted"
                      style={{ left: "14px", pointerEvents: "none" }}
                    >
                      <Lock size={18} color="#94a3b8" />
                    </span>
                    <input
                      type={showRegPassword ? "text" : "password"}
                      className="form-control"
                      placeholder="Choose a secure password"
                      required
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      style={{
                        paddingLeft: "42px",
                        paddingRight: "44px",
                        paddingTop: "11px",
                        paddingBottom: "11px",
                        borderRadius: "14px",
                        border: "1.5px solid #e2e8f0",
                        fontSize: "0.925rem",
                      }}
                    />
                    <button
                      type="button"
                      className="btn position-absolute top-50 end-0 translate-middle-y text-muted border-0 bg-transparent px-3 py-0"
                      onClick={() => setShowRegPassword(!showRegPassword)}
                      tabIndex={-1}
                    >
                      {showRegPassword ? <Eye size={18} color="#94a3b8" /> : <EyeOff size={18} color="#94a3b8" />}
                    </button>
                  </div>
                </div>

                {/* Account Type */}
                <div className="mb-4">
                  <label
                    className="form-label fw-bold mb-1"
                    style={{ fontSize: "0.85rem", color: "#1e293b" }}
                  >
                    Account Type <span style={{ color: "#E30613" }}>*</span>
                  </label>
                  <div className="position-relative">
                    <span
                      className="position-absolute top-50 translate-middle-y text-muted"
                      style={{ left: "14px", pointerEvents: "none" }}
                    >
                      <Shield size={18} color="#94a3b8" />
                    </span>
                    <select
                      className="form-select"
                      value={regRole}
                      onChange={(e) => setRegRole(e.target.value)}
                      style={{
                        paddingLeft: "42px",
                        paddingRight: "16px",
                        paddingTop: "11px",
                        paddingBottom: "11px",
                        borderRadius: "14px",
                        border: "1.5px solid #e2e8f0",
                        fontSize: "0.925rem",
                      }}
                    >
                      <option value="USER">Traveler / Personal Account</option>
                      <option value="AGENT">Travel Agent / Partner</option>
                    </select>
                  </div>
                </div>

                {/* Submit Register Button */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn text-white fw-bold d-flex align-items-center justify-content-center gap-2 mb-3"
                  style={{
                    background: "linear-gradient(90deg, #E30613 0%, #31135e 100%)",
                    border: "none",
                    borderRadius: "50px",
                    padding: "13px 24px",
                    fontSize: "0.975rem",
                    boxShadow: "0 4px 14px rgba(227, 6, 19, 0.25)",
                  }}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 size={18} className="animate-spin" style={{ animation: "spin 1s linear infinite" }} />
                      <span>Creating Account...</span>
                    </>
                  ) : (
                    <>
                      <span>Create Account</span>
                      <ArrowRight size={17} />
                    </>
                  )}
                </button>

                {/* Bottom link to Login */}
                <div className="text-center small text-muted">
                  Already have an account?{" "}
                  <button
                    type="button"
                    onClick={() => switchTab("login")}
                    className="btn btn-link p-0 text-decoration-none fw-bold small"
                    style={{ color: "#E30613" }}
                  >
                    Sign in →
                  </button>
                </div>
              </form>
            )}

            {/* ══════════════════════════════════════════════════
                TAB 3: FORGOT PASSWORD
                ══════════════════════════════════════════════════ */}
            {activeTab === "forgot" && (
              <div>
                {!forgotSent ? (
                  <form onSubmit={handleForgotPassword} className="d-flex flex-column">
                    <div className="mb-4">
                      <label
                        className="form-label fw-bold mb-1"
                        style={{ fontSize: "0.85rem", color: "#1e293b" }}
                      >
                        Registered Email Address <span style={{ color: "#E30613" }}>*</span>
                      </label>
                      <div className="position-relative">
                        <span
                          className="position-absolute top-50 translate-middle-y text-muted"
                          style={{ left: "14px", pointerEvents: "none" }}
                        >
                          <Mail size={18} color="#94a3b8" />
                        </span>
                        <input
                          type="email"
                          className="form-control"
                          placeholder="e.g. john@example.com"
                          required
                          value={forgotEmail}
                          onChange={(e) => setForgotEmail(e.target.value)}
                          style={{
                            paddingLeft: "42px",
                            paddingRight: "16px",
                            paddingTop: "12px",
                            paddingBottom: "12px",
                            borderRadius: "14px",
                            border: "1.5px solid #e2e8f0",
                            fontSize: "0.925rem",
                          }}
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="btn text-white fw-bold d-flex align-items-center justify-content-center gap-2 mb-3"
                      style={{
                        background: "linear-gradient(90deg, #E30613 0%, #31135e 100%)",
                        border: "none",
                        borderRadius: "50px",
                        padding: "13px 24px",
                        fontSize: "0.975rem",
                      }}
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 size={18} className="animate-spin" style={{ animation: "spin 1s linear infinite" }} />
                          <span>Sending Link...</span>
                        </>
                      ) : (
                        <>
                          <span>Send Reset Link</span>
                          <ArrowRight size={17} />
                        </>
                      )}
                    </button>

                    <div className="text-center">
                      <button
                        type="button"
                        onClick={() => switchTab("login")}
                        className="btn btn-link p-0 text-decoration-none text-muted small"
                      >
                        Cancel and return to Login
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="text-center py-3">
                    <div
                      className="rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3"
                      style={{ width: "64px", height: "64px", backgroundColor: "#ecfdf5", color: "#10b981" }}
                    >
                      <Mail size={32} />
                    </div>
                    <h5 className="fw-bold text-dark mb-2">Check Your Email</h5>
                    <p className="text-muted small mb-4">
                      We have sent a password reset link to <strong>{forgotEmail}</strong>. Please check your inbox and click the link to choose a new password.
                    </p>
                    <button
                      type="button"
                      onClick={() => switchTab("login")}
                      className="btn btn-outline-secondary rounded-pill px-4 py-2 small fw-semibold"
                    >
                      Return to Login
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-vh-100 d-flex align-items-center justify-content-center">
          <div className="spinner-border text-danger" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      }
    >
      <AuthPageContent />
    </Suspense>
  );
}
