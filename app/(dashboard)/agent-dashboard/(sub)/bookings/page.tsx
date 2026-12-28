"use client";

import { useState, useEffect, useCallback } from "react";
import { Check, Bus, MapPin, Calendar, Truck } from "lucide-react";
import "@/src/styles/agent-dashboard.css";
import "@/src/styles/agent-dashboard-subpages.css";
import { bookingsApi, packagesApi, BackendBooking, BackendPackage } from "@/src/services/api";
import { useAuth } from "@/src/context/AuthContext";

const statusColors: Record<string, { bg: string; color: string }> = {
  OPEN: { bg: "#f3fff8", color: "#16a34a" },
  FAST_FILLING: { bg: "#fffaf1", color: "#d97706" },
  FULL: { bg: "#fef2f2", color: "#dc2626" },
  COMPLETED: { bg: "#f8f4ff", color: "#7c3aed" },
  CANCELLED: { bg: "#f1f5f9", color: "#64748b" },
  Confirmed: { bg: "#f3fff8", color: "#16a34a" },
  Pending: { bg: "#fffaf1", color: "#d97706" },
};

const STATUS_FILTERS = ["All", "OPEN", "FAST_FILLING", "FULL", "COMPLETED", "CANCELLED"];

export default function AgentBookingsPage() {
  const { user } = useAuth();
  const isAdmin = (user?.role || "").toUpperCase() === "ADMIN";
  const [bookings, setBookings] = useState<BackendBooking[]>([]);
  const [availablePackages, setAvailablePackages] = useState<BackendPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionMessage, setActionMessage] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBookingId, setEditingBookingId] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  // Form Fields
  const [formPackageId, setFormPackageId] = useState<number>(0);
  const [formDepartureTime, setFormDepartureTime] = useState("");
  const [formDeparturePlace, setFormDeparturePlace] = useState("");
  const [formArrivalTime, setFormArrivalTime] = useState("");
  const [formArrivalPlace, setFormArrivalPlace] = useState("");
  const [formCaptainName, setFormCaptainName] = useState("");
  const [formVehicleNumber, setFormVehicleNumber] = useState("");
  const [formVehicleName, setFormVehicleName] = useState("");
  const [formTotalSeats, setFormTotalSeats] = useState(0);
  const [formBookedSeats, setFormBookedSeats] = useState(0);
  const [formStatus, setFormStatus] = useState("OPEN");
  const [formIsWeekend, setFormIsWeekend] = useState(false);
  const [formIsLastMinute, setFormIsLastMinute] = useState(false);

  // Load Packages for Dropdown
  const loadPackagesForDropdown = async () => {
    try {
      const res = await packagesApi.getAll({ limit: 50 });
      if (res.success && Array.isArray(res.data) && res.data.length > 0) {
        setAvailablePackages(res.data);
        if (!formPackageId && res.data[0]?.id) {
          setFormPackageId(res.data[0].id);
        }
      }
    } catch {
      // Fallback
    }
  };

  const loadBookings = useCallback(async () => {
    setLoading(true);
    try {
      const params: any = {
        page: currentPage,
        limit: pageSize,
      };

      if (activeFilter !== "All") {
        params.status = activeFilter;
      }
      if (searchQuery.trim()) {
        params.search = searchQuery.trim();
      }

      const res = await bookingsApi.getAll(params);
      if (res.success && Array.isArray(res.data)) {
        setBookings(res.data);
        if (res.pagination) {
          setTotalCount(res.pagination.total);
          setTotalPages(res.pagination.totalPages);
        } else {
          setTotalCount(res.data.length);
          setTotalPages(1);
        }
      } else {
        setBookings([]);
        setTotalCount(0);
        setTotalPages(1);
      }
    } catch {
      setBookings([]);
      setTotalCount(0);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  }, [activeFilter, currentPage, pageSize, searchQuery]);

  useEffect(() => {
    loadPackagesForDropdown();
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const openNewBookingModal = () => {
    setEditingBookingId(null);
    setFormError("");

    const now = new Date();
    const nextFriday = new Date(now.getTime() + 4 * 24 * 60 * 60 * 1000);
    const nextSunday = new Date(now.getTime() + 6 * 24 * 60 * 60 * 1000);

    setFormDepartureTime("");
    setFormArrivalTime("");
    setFormDeparturePlace("");
    setFormArrivalPlace("");
    setFormCaptainName("");
    setFormVehicleNumber("");
    setFormVehicleName("");
    setFormTotalSeats(0);
    setFormBookedSeats(0);
    setFormStatus("OPEN");
    setFormIsWeekend(false);
    setFormIsLastMinute(false);
    if (availablePackages.length > 0) {
      setFormPackageId(availablePackages[0].id);
    }

    setIsModalOpen(true);
  };

  const openEditBookingModal = (b: BackendBooking) => {
    setEditingBookingId(b.id);
    setFormError("");
    setFormPackageId(b.packageId);
    setFormDepartureTime(b.departureTime ? b.departureTime.slice(0, 16) : "");
    setFormDeparturePlace(b.departurePlace || "");
    setFormArrivalTime(b.arrivalTime ? b.arrivalTime.slice(0, 16) : "");
    setFormArrivalPlace(b.arrivalPlace || "");
    setFormCaptainName(b.captianName || "");
    setFormVehicleNumber(b.vehicleNumber || "");
    setFormVehicleName(b.vehicleName || "");
    setFormTotalSeats(b.totalSeats || 16);
    setFormBookedSeats(b.bookedSeats || 0);
    setFormStatus(b.status || "OPEN");
    setFormIsWeekend(Boolean(b.isWeekendTrip));
    setFormIsLastMinute(Boolean(b.isLastMinute));
    setIsModalOpen(true);
  };

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setSubmitting(true);

    if (!formPackageId) {
      setFormError("Please select a tour package for this booking departure.");
      setSubmitting(false);
      return;
    }

    const payload = {
      packageId: Number(formPackageId),
      departureTime: formDepartureTime ? new Date(formDepartureTime).toISOString() : new Date().toISOString(),
      departurePlace: formDeparturePlace.trim(),
      arrivalTime: formArrivalTime ? new Date(formArrivalTime).toISOString() : new Date().toISOString(),
      arrivalPlace: formArrivalPlace.trim(),
      captianName: formCaptainName.trim(),
      vehicleNumber: formVehicleNumber.trim(),
      vehicleName: formVehicleName.trim(),
      totalSeats: Number(formTotalSeats),
      bookedSeats: Number(formBookedSeats),
      isWeekendTrip: formIsWeekend,
      isLastMinute: formIsLastMinute,
      status: formStatus,
    };

    try {
      if (editingBookingId) {
        const res = await bookingsApi.update(editingBookingId, payload);
        setActionMessage(res.message || "Trip booking departure updated successfully!");
      } else {
        const res = await bookingsApi.create(payload);
        setActionMessage(res.message || "Trip booking scheduled successfully!");
      }
      setIsModalOpen(false);
      await loadBookings();
    } catch (err: any) {
      setFormError(err.message || "Failed to save trip booking departure.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteBooking = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this trip departure?")) return;
    try {
      await bookingsApi.delete(id);
      setActionMessage("Trip departure deleted successfully from database.");
      await loadBookings();
    } catch (err: any) {
      alert(err.message || "Failed to delete booking departure.");
    }
  };

  const handleQuickStatusChange = async (b: BackendBooking, nextStatus: string) => {
    try {
      await bookingsApi.update(b.id, { status: nextStatus });
      setActionMessage(`Updated status to ${nextStatus}.`);
      await loadBookings();
    } catch (err: any) {
      alert(err.message || "Failed to update status.");
    }
  };

  return (
    <>
      {/* Page Header */}
      <div className="agent-page-header">
        <div>
          <h1 className="page-title">Trip Bookings & Departures</h1>
          <p className="page-subtitle">
            Manage scheduled package departures, assign vehicle details, monitor seat capacity, and create trips.
          </p>
        </div>
        <div className="header-actions">
          {isAdmin && (
            <button className="agent-btn-primary" onClick={openNewBookingModal}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
              Schedule New Trip
            </button>
          )}
        </div>
      </div>

      {actionMessage && (
        <div className="alert alert-success d-flex justify-content-between align-items-center py-2 px-3 mb-4 rounded-3 small">
          <span className="d-inline-flex align-items-center gap-1"><Check size={16} /> {actionMessage}</span>
          <button type="button" className="btn-close btn-sm" onClick={() => setActionMessage("")} />
        </div>
      )}

      {/* Stats row */}
      <div className="agent-sub-stats">
        <div className="agent-sub-stat" style={{ background: "#fff6f8", borderColor: "#fde8ee" }}>
          <div className="agent-sub-icon" style={{ background: "linear-gradient(135deg,#f31858,#ff5c7b)" }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>
          </div>
          <div><p className="agent-sub-label">Total Departures</p><h3 className="agent-sub-value">{totalCount}</h3><span className="agent-sub-note">Active trips</span></div>
        </div>
        <div className="agent-sub-stat" style={{ background: "#f3fff8", borderColor: "#c8f0d8" }}>
          <div className="agent-sub-icon" style={{ background: "linear-gradient(135deg,#16a34a,#22c55e)" }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
          </div>
          <div><p className="agent-sub-label">Open for Booking</p><h3 className="agent-sub-value">{bookings.filter(b => b.status === "OPEN").length}</h3><span className="agent-sub-note">Accepting travelers</span></div>
        </div>
        <div className="agent-sub-stat" style={{ background: "#fffaf1", borderColor: "#fde8b2" }}>
          <div className="agent-sub-icon" style={{ background: "linear-gradient(135deg,#f59e0b,#fbbf24)" }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>
          </div>
          <div><p className="agent-sub-label">Fast Filling</p><h3 className="agent-sub-value">{bookings.filter(b => b.status === "FAST_FILLING").length}</h3><span className="agent-sub-note">Limited seats</span></div>
        </div>
        <div className="agent-sub-stat" style={{ background: "#f8f4ff", borderColor: "#e0d4ff" }}>
          <div className="agent-sub-icon" style={{ background: "linear-gradient(135deg,#7c3aed,#8b5cf6)" }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="1" x2="12" y2="23" /><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>
          </div>
          <div><p className="agent-sub-label">Available Packages</p><h3 className="agent-sub-value">{availablePackages.length}</h3><span className="agent-sub-note">Linked catalogue</span></div>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="agent-filter-bar mb-4">
        <div className="agent-filter-tabs d-flex flex-wrap gap-1">
          {STATUS_FILTERS.map((f) => (
            <button
              key={f}
              className={`agent-filter-tab ${activeFilter === f ? "active" : ""}`}
              onClick={() => {
                setActiveFilter(f);
                setCurrentPage(1);
              }}
            >
              {f}
            </button>
          ))}
        </div>
        <div className="agent-filter-right d-flex align-items-center gap-2">
          <input
            className="agent-search"
            type="text"
            placeholder="Search by vehicle, place..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
          />
          <select
            className="agent-select"
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setCurrentPage(1);
            }}
          >
            <option value={6}>6 / page</option>
            <option value={12}>12 / page</option>
            <option value={24}>24 / page</option>
          </select>
        </div>
      </div>

      {/* Loading state */}
      {loading && (
        <div className="text-center py-5">
          <div className="spinner-border text-danger mb-2" role="status" />
          <p className="text-muted small">Loading bookings from backend API...</p>
        </div>
      )}

      {/* Bookings List */}
      {!loading && bookings.length === 0 ? (
        <div className="card text-center py-5 border-0 shadow-sm rounded-4">
          <p className="text-muted fs-5 mb-3">No trip bookings found matching your criteria.</p>
          <div>
            <button className="btn btn-danger rounded-pill px-4 btn-sm" onClick={openNewBookingModal}>
              Schedule First Trip
            </button>
          </div>
        </div>
      ) : (
        <div className="agent-bookings-list">
          {bookings.map((b) => {
            const sc = statusColors[b.status] || { bg: "#f1f5f9", color: "#475569" };
            const availableSeats = (b.totalSeats || 0) - (b.bookedSeats || 0);
            const departureFormatted = b.departureTime ? new Date(b.departureTime).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "TBA";

            return (
              <div key={b.id} className="agent-booking-card p-3 bg-white rounded-4 shadow-sm border mb-3 d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-3">
                <div className="d-flex align-items-center gap-3">
                  <div
                    className="rounded-3 d-flex align-items-center justify-content-center"
                    style={{
                      width: 50,
                      height: 50,
                      background: "rgba(227, 6, 19, 0.08)",
                      color: "#e30613",
                      border: "1px solid rgba(227, 6, 19, 0.14)",
                      flexShrink: 0,
                    }}
                  >
                    <Bus size={22} />
                  </div>
                  <div>
                    <div className="d-flex align-items-center gap-2 flex-wrap">
                      <h5 className="fw-bold text-dark mb-0">
                        {b.package?.packageName || `Package #${b.packageId}`}
                      </h5>
                      <span className="badge rounded-pill" style={{ background: sc.bg, color: sc.color, fontSize: "11px" }}>
                        {b.status}
                      </span>
                      {b.isWeekendTrip && (
                        <span className="badge bg-primary-subtle text-primary border rounded-pill" style={{ fontSize: "11px" }}>
                          Weekend Getaway
                        </span>
                      )}
                      {b.isLastMinute && (
                        <span className="badge bg-danger rounded-pill" style={{ fontSize: "11px" }}>
                          Last Minute Deal
                        </span>
                      )}
                    </div>
                    <div className="small text-muted mt-1">
                      <span className="d-inline-flex align-items-center gap-1"><MapPin size={13} className="text-danger" /> {b.departurePlace} → {b.arrivalPlace}</span>
                      <span className="mx-2">•</span>
                      <span className="d-inline-flex align-items-center gap-1"><Calendar size={13} className="text-muted" /> Departure: {departureFormatted}</span>
                    </div>
                    <div className="small text-secondary mt-1">
                      <span className="d-inline-flex align-items-center gap-1"><Truck size={13} className="text-muted" /> {b.vehicleName} ({b.vehicleNumber})</span>
                      <span className="mx-2">•</span>
                      <span>Captain: <strong>{b.captianName}</strong></span>
                    </div>
                  </div>
                </div>

                <div className="d-flex align-items-center gap-3 flex-wrap">
                  <div className="text-end">
                    <div className="fw-bold text-dark fs-6">
                      {b.bookedSeats} / {b.totalSeats} Seats Booked
                    </div>
                    <div className="small text-muted">
                      {availableSeats > 0 ? (
                        <span className="text-success fw-semibold">{availableSeats} seats left</span>
                      ) : (
                        <span className="text-danger fw-bold">Fully Booked</span>
                      )}
                    </div>
                  </div>

                  {isAdmin && (
                    <>
                      <div className="dropdown">
                        <button
                          className="btn btn-sm btn-outline-secondary dropdown-toggle rounded-pill"
                          type="button"
                          data-bs-toggle="dropdown"
                        >
                          Status
                        </button>
                        <ul className="dropdown-menu dropdown-menu-end shadow-sm border-0">
                          <li><button className="dropdown-item small" onClick={() => handleQuickStatusChange(b, "OPEN")}>Set OPEN</button></li>
                          <li><button className="dropdown-item small" onClick={() => handleQuickStatusChange(b, "FAST_FILLING")}>Set FAST FILLING</button></li>
                          <li><button className="dropdown-item small" onClick={() => handleQuickStatusChange(b, "FULL")}>Set FULL</button></li>
                          <li><button className="dropdown-item small" onClick={() => handleQuickStatusChange(b, "COMPLETED")}>Set COMPLETED</button></li>
                          <li><button className="dropdown-item small text-danger" onClick={() => handleQuickStatusChange(b, "CANCELLED")}>Set CANCELLED</button></li>
                        </ul>
                      </div>

                      <button className="btn btn-sm btn-outline-primary rounded-pill px-3" onClick={() => openEditBookingModal(b)}>
                        Edit
                      </button>
                      <button className="btn btn-sm btn-outline-danger rounded-pill px-3" onClick={() => handleDeleteBooking(b.id)}>
                        Delete
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination Controls */}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mt-4 pt-3 border-top bg-white p-3 rounded-4 shadow-sm">
        <div className="small text-muted">
          Showing <strong>{bookings.length === 0 ? 0 : (currentPage - 1) * pageSize + 1}</strong> to{" "}
          <strong>{Math.min(currentPage * pageSize, totalCount)}</strong> of <strong>{totalCount}</strong> departures
        </div>

        <div className="d-flex align-items-center gap-2">
          <button
            className="btn btn-sm btn-outline-secondary rounded-pill px-3"
            disabled={currentPage <= 1}
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
          >
            ← Previous
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
            <button
              key={num}
              onClick={() => setCurrentPage(num)}
              className={`btn btn-sm rounded-circle ${currentPage === num ? "btn-danger fw-bold text-white" : "btn-light text-dark"}`}
              style={{ width: 34, height: 34 }}
            >
              {num}
            </button>
          ))}

          <button
            className="btn btn-sm btn-outline-secondary rounded-pill px-3"
            disabled={currentPage >= totalPages}
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
          >
            Next →
          </button>
        </div>
      </div>

      {/* Modal for Schedule Trip Departure */}
      {isModalOpen && (
        <div
          className="modal fade show d-block"
          style={{ background: "rgba(0,0,0,0.55)", backdropFilter: "blur(4px)", zIndex: 10500 }}
          tabIndex={-1}
        >
          <div className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
            <div className="modal-content rounded-4 border-0 shadow-lg">
              <div className="modal-header border-bottom py-3 px-4">
                <h5 className="modal-title fw-bold text-dark">
                  {editingBookingId ? "Edit Trip Departure" : "Schedule New Trip Departure"}
                </h5>
                <button type="button" className="btn-close" onClick={() => setIsModalOpen(false)} />
              </div>

              <div className="modal-body p-4">
                {formError && (
                  <div className="alert alert-danger py-2 px-3 mb-3 rounded-3 small">
                    {formError}
                  </div>
                )}

                <form id="bookingForm" onSubmit={handleBookingSubmit}>
                  <div className="row g-3">
                    <div className="col-12">
                      <label className="form-label small fw-semibold">Select Holiday Package *</label>
                      <select
                        required
                        className="form-select"
                        value={formPackageId}
                        onChange={(e) => setFormPackageId(Number(e.target.value))}
                      >
                        <option value="">-- Choose Package --</option>
                        {availablePackages.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.packageName} ({p.fromPlace} to {p.toPlace}) - ₹{p.price}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="col-12 col-md-6">
                      <label className="form-label small fw-semibold">Departure Date & Time *</label>
                      <input
                        type="datetime-local"
                        required
                        className="form-control"
                        value={formDepartureTime}
                        onChange={(e) => setFormDepartureTime(e.target.value)}
                      />
                    </div>
                    <div className="col-12 col-md-6">
                      <label className="form-label small fw-semibold">Departure Pickup Point *</label>
                      <input
                        type="text"
                        required
                        className="form-control"
                        placeholder="e.g. Majnu Ka Tilla, Delhi"
                        value={formDeparturePlace}
                        onChange={(e) => setFormDeparturePlace(e.target.value)}
                      />
                    </div>

                    <div className="col-12 col-md-6">
                      <label className="form-label small fw-semibold">Expected Arrival Date & Time *</label>
                      <input
                        type="datetime-local"
                        required
                        className="form-control"
                        value={formArrivalTime}
                        onChange={(e) => setFormArrivalTime(e.target.value)}
                      />
                    </div>
                    <div className="col-12 col-md-6">
                      <label className="form-label small fw-semibold">Arrival Destination Point *</label>
                      <input
                        type="text"
                        required
                        className="form-control"
                        placeholder="e.g. Mall Road, Manali"
                        value={formArrivalPlace}
                        onChange={(e) => setFormArrivalPlace(e.target.value)}
                      />
                    </div>

                    <div className="col-12 col-md-4">
                      <label className="form-label small fw-semibold">Trip Captain Name *</label>
                      <input
                        type="text"
                        required
                        className="form-control"
                        placeholder="e.g. Rajesh Kumar"
                        value={formCaptainName}
                        onChange={(e) => setFormCaptainName(e.target.value)}
                      />
                    </div>
                    <div className="col-12 col-md-4">
                      <label className="form-label small fw-semibold">Vehicle Name / Model *</label>
                      <input
                        type="text"
                        required
                        className="form-control"
                        placeholder="e.g. Force Urbania Luxury"
                        value={formVehicleName}
                        onChange={(e) => setFormVehicleName(e.target.value)}
                      />
                    </div>
                    <div className="col-12 col-md-4">
                      <label className="form-label small fw-semibold">Vehicle Number *</label>
                      <input
                        type="text"
                        required
                        className="form-control"
                        placeholder="e.g. HR-26-BR-9944"
                        value={formVehicleNumber}
                        onChange={(e) => setFormVehicleNumber(e.target.value)}
                      />
                    </div>

                    <div className="col-6 col-md-4">
                      <label className="form-label small fw-semibold">Total Capacity (Seats) *</label>
                      <input
                        type="number"
                        required
                        min="1"
                        className="form-control"
                        value={formTotalSeats}
                        onChange={(e) => setFormTotalSeats(Number(e.target.value))}
                      />
                    </div>
                    <div className="col-6 col-md-4">
                      <label className="form-label small fw-semibold">Already Booked Seats</label>
                      <input
                        type="number"
                        min="0"
                        className="form-control"
                        value={formBookedSeats}
                        onChange={(e) => setFormBookedSeats(Number(e.target.value))}
                      />
                    </div>
                    <div className="col-12 col-md-4">
                      <label className="form-label small fw-semibold">Booking Status</label>
                      <select
                        className="form-select"
                        value={formStatus}
                        onChange={(e) => setFormStatus(e.target.value)}
                      >
                        <option value="OPEN">OPEN</option>
                        <option value="FAST_FILLING">FAST FILLING</option>
                        <option value="FULL">FULL</option>
                        <option value="COMPLETED">COMPLETED</option>
                        <option value="CANCELLED">CANCELLED</option>
                      </select>
                    </div>

                    <div className="col-12">
                      <div className="d-flex gap-4 p-3 bg-light rounded-3 mt-2">
                        <div className="form-check">
                          <input
                            type="checkbox"
                            id="checkWeekend"
                            className="form-check-input"
                            checked={formIsWeekend}
                            onChange={(e) => setFormIsWeekend(e.target.checked)}
                          />
                          <label htmlFor="checkWeekend" className="form-check-label small fw-semibold">
                            Mark as Weekend Trip
                          </label>
                        </div>
                        <div className="form-check">
                          <input
                            type="checkbox"
                            id="checkLastMinBooking"
                            className="form-check-input"
                            checked={formIsLastMinute}
                            onChange={(e) => setFormIsLastMinute(e.target.checked)}
                          />
                          <label htmlFor="checkLastMinBooking" className="form-check-label small fw-semibold text-danger">
                            Mark as Last Minute Departure
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>
                </form>
              </div>

              <div className="modal-footer border-top py-3 px-4">
                <button
                  type="button"
                  className="btn btn-outline-secondary rounded-pill px-4"
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  form="bookingForm"
                  disabled={submitting}
                  className="btn btn-danger rounded-pill px-4 fw-semibold text-white"
                >
                  {submitting ? "Saving..." : editingBookingId ? "Update Departure" : "Schedule Departure"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
