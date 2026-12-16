"use client";

import React, { useState, useEffect, useMemo, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  MapPin,
  Users,
  ShieldCheck,
  CheckCircle2,
  CreditCard,
  Smartphone,
  Building2,
  Wallet,
  Armchair,
  UserCheck,
  Star,
  AlertCircle,
  Sparkles,
} from "lucide-react";
import { useAuth } from "@/src/context/AuthContext";
import { useCurrency } from "@/src/context/CurrencyContext";
import {
  packagesApi,
  bookingsApi,
  customerBookingsApi,
  couponsApi,
  BackendPackage,
  BackendBooking,
} from "@/src/services/api";
import "@/src/styles/booking-checkout.css";

interface PassengerForm {
  firstName: string;
  lastName: string;
  age: string;
  gender: string;
  email: string;
  phone: string;
  passportNumber: string;
  isPrimary: boolean;
}

const PAYMENT_OPTIONS = [
  {
    id: "GPAY",
    label: "Google Pay",
    sub: "Instant UPI",
    category: "UPI",
    bg: "#1a73e8",
    badge: "GPay",
  },
  {
    id: "PHONEPE",
    label: "PhonePe",
    sub: "Instant UPI",
    category: "UPI",
    bg: "#5f259f",
    badge: "Pe",
  },
  {
    id: "PAYTM",
    label: "Paytm UPI",
    sub: "Wallet & UPI",
    category: "UPI",
    bg: "#00baf2",
    badge: "Pay",
  },
  {
    id: "BHIM_UPI",
    label: "BHIM / Any UPI",
    sub: "Enter UPI ID",
    category: "UPI",
    bg: "#0f766e",
    badge: "UPI",
  },
  {
    id: "CARD",
    label: "Credit / Debit Card",
    sub: "Visa, Mastercard, RuPay",
    category: "CARD",
    bg: "#1e1b4b",
    badge: "Card",
  },
  {
    id: "NETBANKING",
    label: "Net Banking",
    sub: "All major banks",
    category: "BANK",
    bg: "#475569",
    badge: "Bank",
  },
  {
    id: "PAY_LATER",
    label: "Confirm & Pay Later",
    sub: "Pay at office / link",
    category: "LATER",
    bg: "#e11d48",
    badge: "RS",
  },
];

function splitFullName(fullName?: string): { firstName: string; lastName: string } {
  const cleaned = (fullName || "").trim();
  if (!cleaned) return { firstName: "", lastName: "" };
  const parts = cleaned.split(/\s+/);
  if (parts.length === 1) return { firstName: parts[0], lastName: "" };
  return {
    firstName: parts[0],
    lastName: parts.slice(1).join(" "),
  };
}

function parseNumericPrice(raw?: string | number | null): number {
  if (typeof raw === "number" && Number.isFinite(raw)) return raw;
  const digits = String(raw || "0").replace(/[^0-9.]/g, "");
  const num = Number(digits);
  return Number.isFinite(num) ? num : 0;
}

function formatDateLabel(iso?: string): string {
  if (!iso) return "Flexible Date";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "Flexible Date";
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function BookingCheckoutContent() {
  const searchParams = useSearchParams();
  const { user, isAuthenticated } = useAuth();
  const { formatPrice, currency } = useCurrency();

  // Query params passed from any package button across the site
  const queryPackageId = searchParams.get("packageId");
  const querySlug = searchParams.get("slug") || "";
  const queryTitle = searchParams.get("title") || "";
  const queryPrice = searchParams.get("price") || "";
  const queryDuration = searchParams.get("duration") || "";
  const queryState = searchParams.get("state") || "";
  const queryImage = searchParams.get("image") || "";
  const queryBackHref = searchParams.get("from") || "/packages";

  // Package & Departure state
  const [backendPkg, setBackendPkg] = useState<BackendPackage | null>(null);
  const [departures, setDepartures] = useState<BackendBooking[]>([]);
  const [matchedByPackage, setMatchedByPackage] = useState<boolean>(false);
  const [selectedDepartureId, setSelectedDepartureId] = useState<number | null>(null);
  const [loadingData, setLoadingData] = useState<boolean>(true);

  // Booking form state
  const [totalTravelers, setTotalTravelers] = useState<number>(1);
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [passengers, setPassengers] = useState<PassengerForm[]>([
    {
      firstName: "",
      lastName: "",
      age: "",
      gender: "",
      email: "",
      phone: "",
      passportNumber: "",
      isPrimary: true,
    },
  ]);
  const [paymentMethod, setPaymentMethod] = useState<string>("GPAY");
  const [upiId, setUpiId] = useState<string>("");
  const [couponCode, setCouponCode] = useState<string>("");
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    title: string;
    discountAmount: number;
  } | null>(null);
  const [couponLoading, setCouponLoading] = useState<boolean>(false);
  const [couponError, setCouponError] = useState<string>("");
  const [specialRequest, setSpecialRequest] = useState<string>("");

  // Submission state
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [confirmedBooking, setConfirmedBooking] = useState<any | null>(null);

  // 1. Prefill primary passenger from logged-in User table whenever auth loads
  useEffect(() => {
    if (!user) return;
    const { firstName, lastName } = splitFullName(user.name);
    setPassengers((prev) => {
      if (prev.length === 0) return prev;
      const first = prev[0];
      return [
        {
          ...first,
          firstName: first.firstName || firstName,
          lastName: first.lastName || lastName,
          email: first.email || user.email || "",
          phone: first.phone || user.mobile || "",
          isPrimary: true,
        },
        ...prev.slice(1),
      ];
    });
  }, [user]);

  // 2. Load selected package and its scheduled departures from backend
  useEffect(() => {
    let active = true;

    async function loadPackageAndDepartures() {
      setLoadingData(true);
      try {
        let resolvedPkg: BackendPackage | null = null;
        const parsedId = queryPackageId ? Number(queryPackageId) : NaN;

        if (!isNaN(parsedId) && parsedId > 0) {
          const pkgRes = await packagesApi.getById(parsedId);
          if (pkgRes.success && pkgRes.data) {
            resolvedPkg = pkgRes.data;
          }
        } else if (queryTitle || querySlug) {
          // Try to find a matching live package in backend by title/slug
          const searchTerm = (queryTitle || querySlug.replace(/-/g, " ")).trim();
          const searchRes = await packagesApi.getAll({ search: searchTerm, limit: 5 });
          if (searchRes.success && Array.isArray(searchRes.data) && searchRes.data.length > 0) {
            resolvedPkg = searchRes.data[0];
          }
        }

        if (!active) return;
        setBackendPkg(resolvedPkg);

        let depList: BackendBooking[] = [];
        let isPackageMatch = false;

        try {
          const availRes = await customerBookingsApi.getAvailableDepartures(resolvedPkg?.id);
          if (availRes.success && Array.isArray(availRes.data)) {
            depList = availRes.data;
            isPackageMatch = Boolean(availRes.matchedByPackage);
          }
        } catch {
          // Fallback to existing /api/bookings endpoint if needed
          if (resolvedPkg?.id) {
            const depRes = await bookingsApi.getByPackage(resolvedPkg.id, { limit: 50 });
            if (depRes.success && Array.isArray(depRes.data)) {
              depList = depRes.data.filter(
                (d) =>
                  d.status !== "CANCELLED" &&
                  d.status !== "COMPLETED" &&
                  Math.max(0, d.totalSeats - d.bookedSeats) > 0
              );
              isPackageMatch = depList.length > 0;
            }
          }
          if (depList.length === 0) {
            const allRes = await bookingsApi.getAll({ limit: 50 });
            if (allRes.success && Array.isArray(allRes.data)) {
              depList = allRes.data.filter(
                (d) =>
                  d.status !== "CANCELLED" &&
                  d.status !== "COMPLETED" &&
                  Math.max(0, d.totalSeats - d.bookedSeats) > 0
              );
            }
          }
        }

        if (!active) return;
        setMatchedByPackage(isPackageMatch);
        setDepartures(depList);
        if (depList.length > 0) {
          setSelectedDepartureId(depList[0].id);
        }
      } catch (err) {
        console.warn("Could not fetch live package/departures:", err);
      } finally {
        if (active) setLoadingData(false);
      }
    }

    loadPackageAndDepartures();
    return () => {
      active = false;
    };
  }, [queryPackageId, querySlug, queryTitle]);

  // Resolved display metadata (live backend package + URL params)
  const displayPackage = useMemo(() => {
    const title = backendPkg?.packageName || queryTitle || "";

    const state =
      backendPkg?.toPlace ||
      backendPkg?.state ||
      queryState ||
      "";

    const duration =
      backendPkg?.totalDuration ||
      (backendPkg ? `${backendPkg.totalDays} Days / ${backendPkg.totalNights} Nights` : "") ||
      queryDuration ||
      "";

    const image = queryImage || "";

    const rating = backendPkg?.ratings ? String(backendPkg.ratings) : "";
    const basePrice = parseNumericPrice(
      backendPkg?.price ?? backendPkg?.prices ?? (queryPrice || 0)
    );

    return { title, state, duration, image, rating, basePrice };
  }, [backendPkg, queryTitle, queryState, queryDuration, queryImage, queryPrice]);

  const selectedDeparture = useMemo(
    () => departures.find((d) => d.id === selectedDepartureId) || null,
    [departures, selectedDepartureId]
  );

  // Seat configuration derived from selected departure
  const coachTotalSeats = selectedDeparture?.totalSeats || 0;
  const coachBookedSeats = selectedDeparture?.bookedSeats || 0;
  const maxSelectableTravelers =
    coachTotalSeats > 0
      ? Math.max(1, Math.min(12, coachTotalSeats - coachBookedSeats))
      : 12;

  const unitPrice = Number(selectedDeparture?.tripPrice ?? displayPackage.basePrice);
  const subtotal = unitPrice * totalTravelers;
  const discountAmount = appliedCoupon ? Math.min(subtotal, appliedCoupon.discountAmount) : 0;
  const totalAmount = Math.max(0, subtotal - discountAmount);

  // Clear applied coupon if fare changes so user re-validates accurately
  useEffect(() => {
    if (appliedCoupon) {
      setAppliedCoupon(null);
      setCouponError("");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subtotal, selectedDepartureId]);

  const handleApplyCoupon = async () => {
    const code = couponCode.trim().toUpperCase();
    if (!code) {
      setCouponError("Enter a coupon code.");
      return;
    }
    if (!isAuthenticated) {
      setCouponError("Please sign in to apply a coupon code.");
      return;
    }
    setCouponLoading(true);
    setCouponError("");
    try {
      const res = await couponsApi.validate({
        couponCode: code,
        bookingAmount: subtotal,
        packageId: selectedDeparture?.packageId || backendPkg?.id,
      });
      if (res.success && res.data) {
        setAppliedCoupon({
          code: res.data.coupon.couponCode,
          title: res.data.coupon.title,
          discountAmount: Number(res.data.discountAmount || 0),
        });
        setCouponCode(res.data.coupon.couponCode);
      } else {
        setAppliedCoupon(null);
        setCouponError(res.message || "Invalid coupon code.");
      }
    } catch (err: any) {
      setAppliedCoupon(null);
      setCouponError(err?.message || "Invalid or inapplicable coupon code.");
    } finally {
      setCouponLoading(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode("");
    setCouponError("");
  };

  // Keep passenger array & selected seats synced when traveler count changes
  const handleTravelerCountChange = (nextCount: number) => {
    const clamped = Math.max(1, Math.min(maxSelectableTravelers, nextCount));
    setTotalTravelers(clamped);

    setPassengers((prev) => {
      if (clamped > prev.length) {
        const additions: PassengerForm[] = Array.from(
          { length: clamped - prev.length },
          () => ({
            firstName: "",
            lastName: "",
            age: "",
            gender: "",
            email: "",
            phone: "",
            passportNumber: "",
            isPrimary: false,
          })
        );
        return [...prev, ...additions];
      }
      const trimmed = prev.slice(0, clamped);
      if (trimmed.length > 0 && !trimmed.some((p) => p.isPrimary)) {
        trimmed[0] = { ...trimmed[0], isPrimary: true };
      }
      return trimmed;
    });

    setSelectedSeats((prev) => prev.slice(0, clamped));
  };

  // Reset seats when switching departure
  const handleSelectDeparture = (depId: number) => {
    setSelectedDepartureId(depId);
    setSelectedSeats([]);
  };

  const toggleSeat = (seatLabel: string) => {
    setSelectedSeats((prev) => {
      if (prev.includes(seatLabel)) {
        return prev.filter((s) => s !== seatLabel);
      }
      if (prev.length >= totalTravelers) {
        // Replace oldest selected seat so clicking feels effortless
        return [...prev.slice(1), seatLabel];
      }
      return [...prev, seatLabel];
    });
  };

  const autoAssignSeats = () => {
    const next: string[] = [];
    for (let i = coachBookedSeats + 1; i <= coachTotalSeats && next.length < totalTravelers; i++) {
      next.push(`S${i}`);
    }
    setSelectedSeats(next);
  };

  const handlePassengerChange = (
    index: number,
    field: keyof PassengerForm,
    value: string | boolean
  ) => {
    setPassengers((prev) =>
      prev.map((p, i) => {
        if (field === "isPrimary" && value === true) {
          return { ...p, isPrimary: i === index };
        }
        if (i !== index) return p;
        return { ...p, [field]: value };
      })
    );
  };

  const handleSubmitBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    // Validate passengers
    for (let i = 0; i < passengers.length; i++) {
      const p = passengers[i];
      if (!p.firstName.trim() || !p.lastName.trim()) {
        setErrorMsg(`Please enter both first name and last name for Passenger #${i + 1}.`);
        return;
      }
    }
    if (!passengers.some((p) => p.isPrimary)) {
      setErrorMsg("At least one passenger must be marked as Primary Contact.");
      return;
    }

    const selectedPaymentObj = PAYMENT_OPTIONS.find((p) => p.id === paymentMethod);
    const notesParts: string[] = [];
    if (selectedSeats.length > 0) {
      notesParts.push(`Preferred Seats: ${selectedSeats.join(", ")}`);
    }
    if (selectedPaymentObj) {
      notesParts.push(
        `Payment App: ${selectedPaymentObj.label}${upiId.trim() ? ` (${upiId.trim()})` : ""}`
      );
    }
    if (specialRequest.trim()) {
      notesParts.push(`Notes: ${specialRequest.trim()}`);
    }
    const combinedSpecialRequest = notesParts.join(" | ") || null;

    if (!selectedDeparture) {
      setErrorMsg("Please select an available scheduled departure to continue.");
      return;
    }

    if (!isAuthenticated) {
      setErrorMsg(
        "Please sign in to your RS Holidays account to confirm and connect your booking to this departure."
      );
      return;
    }

    // Connect booking directly to the selected scheduled departure & its package in DB
    const targetPackageId = selectedDeparture.packageId || backendPkg?.id;
    if (!targetPackageId) {
      setErrorMsg("Selected departure is missing a linked package. Please choose another departure.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await customerBookingsApi.createMy({
        packageId: targetPackageId,
        departureId: selectedDeparture.id,
        totalTravelers,
        currency: currency || "INR",
        couponCode: appliedCoupon?.code || null,
        specialRequest: combinedSpecialRequest,
        passengers: passengers.map((p) => ({
          firstName: p.firstName.trim(),
          lastName: p.lastName.trim(),
          age: p.age === "" ? null : Number(p.age),
          gender: p.gender || null,
          email: p.email.trim() || null,
          phone: p.phone.trim() || null,
          passportNumber: p.passportNumber.trim() || null,
          isPrimary: Boolean(p.isPrimary),
        })),
      });

      setConfirmedBooking({
        savedToDb: true,
        bookingReference: res.data?.bookingReference || "RSH-CONFIRMED",
        status: res.data?.status || "PENDING",
        totalAmount: res.data?.totalAmount ?? totalAmount,
        currency: res.data?.currency || "INR",
        seats: selectedSeats,
        paymentLabel: selectedPaymentObj?.label || paymentMethod,
        departureDate: formatDateLabel(selectedDeparture.departureTime),
        packageTitle:
          selectedDeparture.package?.packageName || displayPackage.title,
        travelers: totalTravelers,
      });
    } catch (err: any) {
      setErrorMsg(err.message || "Unable to submit booking. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  // =========================================================
  // CONFIRMATION SUCCESS SCREEN
  // =========================================================
  if (confirmedBooking) {
    return (
      <div className="rs-book-page">
        <div className="rs-book-container">
          <div className="rs-success-card">
            <div className="rs-success-icon">
              <CheckCircle2 size={40} strokeWidth={2.2} />
            </div>
            <h1 className="fw-bold mb-2" style={{ color: "#1e1b4b" }}>
              Booking Request Confirmed!
            </h1>
            <p className="text-muted mb-2">
              {confirmedBooking.savedToDb
                ? "Your reservation has been saved and sent to our team for instant review."
                : "Your booking request has been received. Our travel specialist will confirm your departure shortly."}
            </p>
            <div className="rs-ref-pill">{confirmedBooking.bookingReference}</div>

            <div className="text-start bg-light rounded-4 p-4 mb-4 border">
              <div className="rs-summary-row">
                <span>Package</span>
                <strong>{confirmedBooking.packageTitle}</strong>
              </div>
              <div className="rs-summary-row">
                <span>Departure</span>
                <strong>{confirmedBooking.departureDate}</strong>
              </div>
              <div className="rs-summary-row">
                <span>Travelers</span>
                <strong>{confirmedBooking.travelers} Passenger(s)</strong>
              </div>
              {confirmedBooking.seats?.length > 0 && (
                <div className="rs-summary-row">
                  <span>Selected Seats</span>
                  <strong>{confirmedBooking.seats.join(", ")}</strong>
                </div>
              )}
              <div className="rs-summary-row">
                <span>Payment App / Method</span>
                <strong>{confirmedBooking.paymentLabel}</strong>
              </div>
              <div className="rs-summary-total">
                <span>Total Payable</span>
                <span className="amount">{formatPrice(confirmedBooking.totalAmount)}</span>
              </div>
            </div>

            <div className="d-flex justify-content-center gap-3 flex-wrap">
              {isAuthenticated && (
                <Link
                  href="/user-dashboard/bookings"
                  className="btn btn-danger rounded-pill px-4 py-2 fw-bold"
                >
                  View My Bookings
                </Link>
              )}
              <Link
                href="/packages"
                className="btn btn-outline-secondary rounded-pill px-4 py-2 fw-semibold"
              >
                Explore More Packages
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rs-book-page">
      <div className="rs-book-container">
        {/* TOP NAVIGATION BAR */}
        <div className="rs-book-topbar">
          <Link href={queryBackHref} className="rs-book-back-pill">
            <ArrowLeft size={16} />
            <span>Back to Package</span>
          </Link>

          {isAuthenticated && user ? (
            <div className="rs-book-user-chip">
              <UserCheck size={16} />
              <span>
                Signed in as {user.name} — Profile details prefilled
              </span>
            </div>
          ) : (
            <Link href="/login" className="rs-book-guest-chip">
              <AlertCircle size={15} />
              <span>Sign in to auto-fill your details & save booking →</span>
            </Link>
          )}
        </div>

        {/* SELECTED PACKAGE BANNER */}
        <section className="rs-book-pkg-banner">
          <img
            src={displayPackage.image}
            alt={displayPackage.title}
            className="rs-book-pkg-thumb"
          />
          <div className="rs-book-pkg-info">
            <div className="rs-book-pkg-eyebrow">
              <Sparkles size={13} />
              <span>Selected Holiday Package</span>
            </div>
            <h1 className="rs-book-pkg-title">{displayPackage.title}</h1>
            <div className="rs-book-pkg-meta">
              <span>
                <MapPin size={15} className="text-danger" />
                {displayPackage.state}
              </span>
              <span>
                <Calendar size={15} className="text-danger" />
                {displayPackage.duration}
              </span>
              <span>
                <Star size={15} className="text-warning" fill="currentColor" />
                {displayPackage.rating} Rated Experience
              </span>
            </div>
          </div>
          <div className="rs-book-pkg-price-box">
            <div className="rs-book-pkg-price">{formatPrice(unitPrice)}</div>
            <div className="rs-book-pkg-price-sub">Per person</div>
          </div>
        </section>

        {/* MAIN 2-COLUMN CHECKOUT FORM */}
        <form onSubmit={handleSubmitBooking}>
          <div className="rs-book-grid">
            {/* LEFT COLUMN: STEPS 1-4 */}
            <div>
              {errorMsg && (
                <div className="alert alert-danger rounded-4 d-flex align-items-center justify-content-between gap-2 mb-4">
                  <div className="d-flex align-items-center gap-2">
                    <AlertCircle size={18} />
                    <span>{errorMsg}</span>
                  </div>
                  {!isAuthenticated && (
                    <Link href="/login" className="btn btn-sm btn-danger rounded-pill px-3">
                      Sign In
                    </Link>
                  )}
                </div>
              )}

              {/* STEP 1: DEPARTURE & TRAVELERS */}
              <section className="rs-book-card">
                <div className="rs-book-card-header">
                  <div className="rs-book-step-title-wrap">
                    <span className="rs-book-step-num">1</span>
                    <div>
                      <h2 className="rs-book-card-title">
                        Select Departure &amp; Travelers
                      </h2>
                      <p className="rs-book-card-sub">
                        Choose an available departure batch and number of passengers
                      </p>
                    </div>
                  </div>
                </div>

                {loadingData ? (
                  <div className="text-muted small py-3">
                    Loading scheduled departures...
                  </div>
                ) : departures.length > 0 ? (
                  <>
                    <div className="mb-3">
                      <label
                        htmlFor="scheduledDepartureSelect"
                        className="form-label small fw-bold"
                        style={{ color: "#1e1b4b" }}
                      >
                        Scheduled Departure *
                      </label>
                      <select
                        id="scheduledDepartureSelect"
                        className="form-select"
                        value={selectedDepartureId ?? ""}
                        onChange={(e) => handleSelectDeparture(Number(e.target.value))}
                        required
                      >
                        {departures.map((dep) => {
                          const avail = Math.max(0, dep.totalSeats - dep.bookedSeats);
                          const pkgTitle = dep.package?.packageName
                            ? `${dep.package.packageName} — `
                            : "";
                          const depPrice = formatPrice(
                            dep.tripPrice ?? dep.package?.prices ?? displayPackage.basePrice
                          );
                          return (
                            <option key={dep.id} value={dep.id}>
                              {pkgTitle}
                              {formatDateLabel(dep.departureTime)} ({dep.departurePlace} →{" "}
                              {dep.arrivalPlace}) • {avail} seats left • {depPrice}
                            </option>
                          );
                        })}
                      </select>
                      {!matchedByPackage && (
                        <div className="form-text">
                          Showing all currently open scheduled departures so you can pick an available batch.
                        </div>
                      )}
                    </div>

                    <div className="rs-dep-grid">
                      {departures.map((dep) => {
                        const avail = Math.max(0, dep.totalSeats - dep.bookedSeats);
                        const isSel = selectedDepartureId === dep.id;
                        return (
                          <button
                            key={dep.id}
                            type="button"
                            onClick={() => handleSelectDeparture(dep.id)}
                            className={`rs-dep-card ${isSel ? "selected" : ""}`}
                          >
                            <div className="rs-dep-date">
                              {formatDateLabel(dep.departureTime)}
                            </div>
                            <div className="rs-dep-route">
                              {dep.package?.packageName ? `${dep.package.packageName} • ` : ""}
                              {dep.departurePlace} → {dep.arrivalPlace}
                            </div>
                            <div className="rs-dep-footer">
                              <span className="rs-dep-seats-pill">{avail} seats left</span>
                              <span className="rs-dep-price">
                                {formatPrice(
                                  dep.tripPrice ??
                                    dep.package?.prices ??
                                    displayPackage.basePrice
                                )}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </>
                ) : (
                  <div className="alert alert-warning rounded-3 small mb-3">
                    No open scheduled departures are currently available in the system. Please contact RS Holidays support or check back soon.
                  </div>
                )}

                {/* Traveler Stepper */}
                <div className="rs-traveler-bar">
                  <div className="d-flex align-items-center gap-2">
                    <Users size={20} className="text-danger" />
                    <div>
                      <div className="fw-bold" style={{ color: "#1e1b4b" }}>
                        Number of Travelers
                      </div>
                      <div className="small text-muted">
                        Up to {maxSelectableTravelers} seats available for this selection
                      </div>
                    </div>
                  </div>

                  <div className="rs-stepper">
                    <button
                      type="button"
                      className="rs-stepper-btn"
                      disabled={totalTravelers <= 1}
                      onClick={() => handleTravelerCountChange(totalTravelers - 1)}
                      aria-label="Decrease travelers"
                    >
                      −
                    </button>
                    <span className="rs-stepper-val">{totalTravelers}</span>
                    <button
                      type="button"
                      className="rs-stepper-btn"
                      disabled={totalTravelers >= maxSelectableTravelers}
                      onClick={() => handleTravelerCountChange(totalTravelers + 1)}
                      aria-label="Increase travelers"
                    >
                      +
                    </button>
                  </div>
                </div>
              </section>

              {/* STEP 2: VISUAL SEAT SELECTION */}
              <section className="rs-book-card">
                <div className="rs-book-card-header">
                  <div className="rs-book-step-title-wrap">
                    <span className="rs-book-step-num">2</span>
                    <div>
                      <h2 className="rs-book-card-title">Select Your Seats</h2>
                      <p className="rs-book-card-sub">
                        Choose up to {totalTravelers} preferred seat
                        {totalTravelers > 1 ? "s" : ""} ({selectedSeats.length}/{totalTravelers}{" "}
                        selected)
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="btn btn-outline-danger btn-sm rounded-pill fw-semibold"
                    onClick={autoAssignSeats}
                  >
                    Auto-Select Seats
                  </button>
                </div>

                <div className="rs-seat-legend">
                  <span className="rs-seat-legend-item">
                    <span className="rs-seat-dot avail" /> Available
                  </span>
                  <span className="rs-seat-legend-item">
                    <span className="rs-seat-dot selected" /> Selected
                  </span>
                  <span className="rs-seat-legend-item">
                    <span className="rs-seat-dot booked" /> Already Booked
                  </span>
                </div>

                <div className="rs-coach-shell">
                  <div className="rs-coach-front">
                    <span>
                      {selectedDeparture?.vehicleName || "Luxury AC Coach / Tempo Traveller"}
                    </span>
                    <span>Front / Driver</span>
                  </div>

                  <div className="rs-seat-grid">
                    {Array.from({ length: Math.min(coachTotalSeats, 40) }, (_, idx) => {
                      const seatNum = idx + 1;
                      const label = `S${seatNum}`;
                      const isBooked = seatNum <= coachBookedSeats;
                      const isSelected = selectedSeats.includes(label);
                      return (
                        <button
                          key={label}
                          type="button"
                          disabled={isBooked}
                          onClick={() => toggleSeat(label)}
                          className={`rs-seat-btn ${
                            isBooked ? "booked" : isSelected ? "selected" : ""
                          }`}
                          title={
                            isBooked
                              ? `Seat ${label} is already booked`
                              : isSelected
                                ? `Deselect seat ${label}`
                                : `Select seat ${label}`
                          }
                        >
                          <Armchair size={14} />
                          <span>{label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </section>

              {/* STEP 3: PASSENGER DETAILS (PREFILLED FROM USER TABLE) */}
              <section className="rs-book-card">
                <div className="rs-book-card-header">
                  <div className="rs-book-step-title-wrap">
                    <span className="rs-book-step-num">3</span>
                    <div>
                      <h2 className="rs-book-card-title">Passenger Details</h2>
                      <p className="rs-book-card-sub">
                        Primary traveler details are automatically prefilled from your account
                      </p>
                    </div>
                  </div>
                </div>

                {passengers.map((p, idx) => (
                  <div
                    key={idx}
                    className={`rs-passenger-box ${p.isPrimary ? "primary" : ""}`}
                  >
                    <div className="rs-passenger-head">
                      <div className="d-flex align-items-center gap-2 flex-wrap">
                        <span className="fw-bold" style={{ color: "#1e1b4b" }}>
                          Passenger #{idx + 1}
                        </span>
                        {idx === 0 && isAuthenticated && user && (
                          <span className="rs-prefill-pill">
                            Prefilled from User Profile
                          </span>
                        )}
                      </div>

                      <label className="form-check form-check-inline mb-0 small">
                        <input
                          type="radio"
                          name="primaryPassenger"
                          className="form-check-input"
                          checked={p.isPrimary}
                          onChange={() => handlePassengerChange(idx, "isPrimary", true)}
                        />
                        <span className="form-check-label fw-semibold text-danger">
                          Primary Contact
                        </span>
                      </label>
                    </div>

                    <div className="row g-3">
                      <div className="col-md-6">
                        <label className="form-label small fw-semibold">
                          First Name *
                        </label>
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          placeholder="Enter first name"
                          value={p.firstName}
                          onChange={(e) =>
                            handlePassengerChange(idx, "firstName", e.target.value)
                          }
                          required
                        />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label small fw-semibold">
                          Last Name *
                        </label>
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          placeholder="Enter last name"
                          value={p.lastName}
                          onChange={(e) =>
                            handlePassengerChange(idx, "lastName", e.target.value)
                          }
                          required
                        />
                      </div>
                      <div className="col-md-3">
                        <label className="form-label small fw-semibold">Age</label>
                        <input
                          type="number"
                          min={0}
                          max={150}
                          className="form-control form-control-sm"
                          placeholder="e.g. 28"
                          value={p.age}
                          onChange={(e) =>
                            handlePassengerChange(idx, "age", e.target.value)
                          }
                        />
                      </div>
                      <div className="col-md-3">
                        <label className="form-label small fw-semibold">Gender</label>
                        <select
                          className="form-select form-select-sm"
                          value={p.gender}
                          onChange={(e) =>
                            handlePassengerChange(idx, "gender", e.target.value)
                          }
                        >
                          <option value="">Select</option>
                          <option value="MALE">Male</option>
                          <option value="FEMALE">Female</option>
                          <option value="OTHER">Other</option>
                          <option value="PREFER_NOT_TO_SAY">Prefer not to say</option>
                        </select>
                      </div>
                      <div className="col-md-6">
                        <label className="form-label small fw-semibold">
                          Email {p.isPrimary ? "(Contact)" : "(Optional)"}
                        </label>
                        <input
                          type="email"
                          className="form-control form-control-sm"
                          placeholder="name@example.com"
                          value={p.email}
                          onChange={(e) =>
                            handlePassengerChange(idx, "email", e.target.value)
                          }
                        />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label small fw-semibold">
                          Mobile / Phone {p.isPrimary ? "(Contact)" : "(Optional)"}
                        </label>
                        <input
                          type="tel"
                          className="form-control form-control-sm"
                          placeholder="+91 98765 43210"
                          value={p.phone}
                          onChange={(e) =>
                            handlePassengerChange(idx, "phone", e.target.value)
                          }
                        />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label small fw-semibold">
                          Passport / ID Number (Optional)
                        </label>
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          placeholder="For international or permit trips"
                          value={p.passportNumber}
                          onChange={(e) =>
                            handlePassengerChange(idx, "passportNumber", e.target.value)
                          }
                        />
                      </div>
                    </div>
                  </div>
                ))}

                {/* Special Request & Coupon */}
                <div className="row g-3 mt-1">
                  <div className="col-md-8">
                    <label className="form-label small fw-semibold">
                      Special Requests (Optional)
                    </label>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      placeholder="Meal preference, pickup point, anniversary note..."
                      value={specialRequest}
                      onChange={(e) => setSpecialRequest(e.target.value)}
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label small fw-semibold">
                      Coupon Code (Optional)
                    </label>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      placeholder="e.g. RSHOLIDAY10"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    />
                  </div>
                </div>
              </section>

              {/* STEP 4: PAYMENT APP / METHOD PREFERENCE */}
              <section className="rs-book-card">
                <div className="rs-book-card-header">
                  <div className="rs-book-step-title-wrap">
                    <span className="rs-book-step-num">4</span>
                    <div>
                      <h2 className="rs-book-card-title">
                        Select Payment App &amp; Method
                      </h2>
                      <p className="rs-book-card-sub">
                        Choose your preferred UPI app, card, or pay-later option
                      </p>
                    </div>
                  </div>
                </div>

                <div className="rs-pay-grid">
                  {PAYMENT_OPTIONS.map((opt) => {
                    const isSel = paymentMethod === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setPaymentMethod(opt.id)}
                        className={`rs-pay-card ${isSel ? "selected" : ""}`}
                      >
                        <span
                          className="rs-pay-badge"
                          style={{ backgroundColor: opt.bg }}
                        >
                          {opt.category === "UPI" ? (
                            <Smartphone size={16} />
                          ) : opt.category === "CARD" ? (
                            <CreditCard size={16} />
                          ) : opt.category === "BANK" ? (
                            <Building2 size={16} />
                          ) : (
                            <Wallet size={16} />
                          )}
                        </span>
                        <span className="rs-pay-name">{opt.label}</span>
                        <span className="rs-pay-sub">{opt.sub}</span>
                      </button>
                    );
                  })}
                </div>

                {(paymentMethod === "GPAY" ||
                  paymentMethod === "PHONEPE" ||
                  paymentMethod === "PAYTM" ||
                  paymentMethod === "BHIM_UPI") && (
                  <div className="mt-2">
                    <label className="form-label small fw-semibold">
                      Your UPI ID (Optional — for faster payment link)
                    </label>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      placeholder="yourname@okaxis or 9876543210@ybl"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                    />
                  </div>
                )}

                <div className="small text-muted mt-3 d-flex align-items-center gap-2">
                  <ShieldCheck size={16} className="text-success flex-shrink-0" />
                  <span>
                    Zero instant deduction — your seats are reserved and verified by RS Holidays before payment collection.
                  </span>
                </div>
              </section>
            </div>

            {/* RIGHT COLUMN: STICKY BOOKING SUMMARY */}
            <aside>
              <div className="rs-summary-card">
                <h3 className="rs-summary-title">Booking Summary</h3>

                <div className="rs-summary-row">
                  <span>Package</span>
                  <strong className="text-end" style={{ maxWidth: "200px" }}>
                    {displayPackage.title}
                  </strong>
                </div>

                <div className="rs-summary-row">
                  <span>Departure</span>
                  <strong>
                    {selectedDeparture
                      ? formatDateLabel(selectedDeparture.departureTime)
                      : "Select a departure"}
                  </strong>
                </div>

                <div className="rs-summary-row">
                  <span>Travelers</span>
                  <strong>
                    {totalTravelers} {totalTravelers === 1 ? "Person" : "People"}
                  </strong>
                </div>

                <div className="rs-summary-row">
                  <span>Selected Seats</span>
                  <strong>
                    {selectedSeats.length > 0 ? selectedSeats.join(", ") : "Auto-assign"}
                  </strong>
                </div>

                <div className="rs-summary-row">
                  <span>Payment App</span>
                  <strong>
                    {PAYMENT_OPTIONS.find((p) => p.id === paymentMethod)?.label}
                  </strong>
                </div>

                <hr className="my-3" />

                <div className="rs-summary-row">
                  <span>
                    Base Fare ({formatPrice(unitPrice)} × {totalTravelers})
                  </span>
                  <strong>{formatPrice(subtotal)}</strong>
                </div>

                <div className="rs-summary-row">
                  <span>Booking Fee</span>
                  <strong className="text-success">FREE</strong>
                </div>

                {/* Promo / Discount Coupon */}
                <div className="my-3">
                  <label className="form-label small fw-semibold mb-1">
                    Have a Promo Coupon?
                  </label>
                  <div className="d-flex gap-2">
                    <input
                      type="text"
                      className="form-control form-control-sm text-uppercase"
                      placeholder="Enter coupon code"
                      value={couponCode}
                      onChange={(e) => {
                        setCouponCode(e.target.value.toUpperCase());
                        if (couponError) setCouponError("");
                      }}
                      disabled={Boolean(appliedCoupon) || couponLoading}
                    />
                    {appliedCoupon ? (
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        onClick={handleRemoveCoupon}
                      >
                        Remove
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-sm btn-dark"
                        onClick={handleApplyCoupon}
                        disabled={couponLoading || !couponCode.trim()}
                      >
                        {couponLoading ? "..." : "Apply"}
                      </button>
                    )}
                  </div>
                  {couponError && (
                    <div className="text-danger small mt-1">{couponError}</div>
                  )}
                  {appliedCoupon && (
                    <div className="text-success small fw-semibold mt-1">
                      Applied {appliedCoupon.code} ({appliedCoupon.title}) — saved{" "}
                      {formatPrice(discountAmount)}
                    </div>
                  )}
                </div>

                {discountAmount > 0 && (
                  <div className="rs-summary-row text-success">
                    <span>Coupon Discount ({appliedCoupon?.code})</span>
                    <strong>-{formatPrice(discountAmount)}</strong>
                  </div>
                )}

                <div className="rs-summary-total">
                  <span>Total Amount</span>
                  <span className="amount">{formatPrice(totalAmount)}</span>
                </div>

                <button
                  type="submit"
                  className="rs-confirm-btn"
                  disabled={submitting}
                >
                  <span>
                    {submitting ? "Confirming Booking..." : "Confirm Booking"}
                  </span>
                  <ArrowRight size={18} />
                </button>

                <div className="rs-trust-box">
                  <ShieldCheck size={18} className="flex-shrink-0 mt-1" />
                  <div>
                    <strong>Free Cancellation Available</strong>
                    <div>
                      Cancel up to 7 days prior to departure for a hassle-free refund.
                    </div>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function BookPackagePage() {
  return (
    <Suspense
      fallback={
        <div className="rs-book-page">
          <div className="rs-book-container text-center py-5">
            <div className="spinner-border text-danger mb-3" role="status" />
            <div className="text-muted">Preparing your package booking page...</div>
          </div>
        </div>
      }
    >
      <BookingCheckoutContent />
    </Suspense>
  );
}
