"use client";

import { useState, useEffect, useCallback } from "react";
import { Headphones, Send, CheckCircle2, Clock, MessageSquare } from "lucide-react";
import { useAuth } from "@/src/context/AuthContext";
import { enquiriesApi, BackendEnquiry } from "@/src/services/api";
import "@/src/styles/user-dashboard.css";
import "@/src/styles/user-dashboard-subpages.css";

const STATUS_STYLE: Record<string, { bg: string; color: string }> = {
  NEW: { bg: "#fff1f2", color: "#e30613" },
  ASSIGNED: { bg: "#eef2ff", color: "#3730a3" },
  IN_PROGRESS: { bg: "#fef3c7", color: "#b45309" },
  FOLLOW_UP: { bg: "#fef3c7", color: "#b45309" },
  RESOLVED: { bg: "#ecfdf5", color: "#059669" },
  CLOSED: { bg: "#f1f5f9", color: "#475569" },
};

export default function UserSupportPage() {
  const { user } = useAuth();
  const [tickets, setTickets] = useState<BackendEnquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const [subject, setSubject] = useState("");
  const [destination, setDestination] = useState("");
  const [priority, setPriority] = useState<"LOW" | "MEDIUM" | "HIGH">("MEDIUM");
  const [message, setMessage] = useState("");

  const loadTickets = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await enquiriesApi.getMy({ limit: 50 });
      setTickets(Array.isArray(res.data) ? res.data : []);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Unable to load your support requests.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadTickets();
  }, [loadTickets]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setError("");
    setSuccessMsg("");
    setSubmitting(true);
    try {
      const res = await enquiriesApi.create({
        enquiryType: "SUPPORT",
        customerName: user.name || "Customer",
        email: user.email,
        phone: user.mobile || "0000000000",
        subject: subject.trim() || "Customer Support Request",
        destination: destination.trim() || undefined,
        priority,
        message: message.trim(),
      });
      setSuccessMsg(
        `Support ticket ${res.data?.enquiryCode || ""} submitted! Our team will respond shortly.`
      );
      setSubject("");
      setDestination("");
      setMessage("");
      void loadTickets();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to submit support request.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="pro-dashboard-container">
      {/* Header Row */}
      <header className="pro-header-row">
        <div className="pro-header-text">
          <h1 className="pro-welcome-title d-inline-flex align-items-center gap-2">
            <Headphones size={26} style={{ color: "#e30613" }} />
            Support &amp; Queries
          </h1>
          <p className="pro-welcome-subtitle">
            Raise a travel support ticket or track live responses from our travel specialists.
          </p>
        </div>

      </header>

      <div className="rs-support-grid">
        {/* Submit New Support Request */}
        <section className="rs-dash-card">
          <div className="rs-dash-card-head">
            <span className="rs-dash-icon-box">
              <Send size={19} />
            </span>
            <div>
              <h3 className="rs-dash-card-title">New Support Request</h3>
              <p className="rs-dash-card-sub">Our team typically responds within a few hours.</p>
            </div>
          </div>

          {error && (
            <div className="alert alert-danger rounded-3 py-2 px-3 small" role="alert">
              {error}
            </div>
          )}
          {successMsg && (
            <div
              className="alert alert-success rounded-3 py-2 px-3 small d-flex align-items-center gap-2"
              role="alert"
            >
              <CheckCircle2 size={16} />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="rs-field-label">Subject *</label>
              <input
                type="text"
                className="rs-field-input is-editable"
                placeholder="e.g. Change travel date or baggage question"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                required
              />
            </div>

            <div className="row g-2 mb-3">
              <div className="col-7">
                <label className="rs-field-label">Destination / Trip</label>
                <input
                  type="text"
                  className="rs-field-input is-editable"
                  placeholder="Optional (e.g. Kashmir)"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                />
              </div>
              <div className="col-5">
                <label className="rs-field-label">Priority</label>
                <select
                  className="rs-field-input is-editable"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as "LOW" | "MEDIUM" | "HIGH")}
                >
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                </select>
              </div>
            </div>

            <div className="mb-4">
              <label className="rs-field-label">Details *</label>
              <textarea
                className="rs-field-input is-editable"
                rows={4}
                placeholder="Describe how we can help you..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="rs-brand-btn w-100"
              disabled={submitting}
            >
              <Send size={15} />
              {submitting ? "Submitting..." : "Submit Support Request"}
            </button>
          </form>
        </section>

        {/* Ticket History */}
        <section className="rs-dash-card">
          <div className="rs-dash-card-head">
            <span className="rs-dash-icon-box">
              <MessageSquare size={19} />
            </span>
            <div>
              <h3 className="rs-dash-card-title">My Enquiries &amp; Tickets ({tickets.length})</h3>
              <p className="rs-dash-card-sub">Live status updates and agent replies.</p>
            </div>
          </div>

          {loading ? (
            <div className="text-center py-5 text-muted">
              <div className="spinner-border spinner-border-sm text-danger me-2" role="status" />
              Loading your tickets...
            </div>
          ) : tickets.length === 0 ? (
            <div className="text-center py-5">
              <div className="rs-empty-icon mb-3">
                <MessageSquare size={28} />
              </div>
              <h6 className="fw-bold mb-1" style={{ color: "#14213d" }}>
                No support requests yet
              </h6>
              <p className="mb-0 small text-muted">
                Submit a query using the form on the left and track its progress here.
              </p>
            </div>
          ) : (
            <div className="d-flex flex-column gap-3">
              {tickets.map((t) => {
                const st = STATUS_STYLE[t.status] || STATUS_STYLE.CLOSED;
                return (
                  <div key={t.id} className="rs-ticket-item">
                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
                      <div className="d-flex align-items-center gap-2 flex-wrap">
                        <span className="pro-booking-ref-tag">{t.enquiryCode}</span>
                        <strong style={{ color: "#14213d", fontSize: "14.5px" }}>
                          {t.subject || t.enquiryType.replace("_", " ")}
                        </strong>
                      </div>
                      <span
                        className="rs-prof-pill"
                        style={{ background: st.bg, color: st.color }}
                      >
                        {t.status.replace("_", " ")}
                      </span>
                    </div>
                    <p className="small text-secondary mb-2">{t.message}</p>
                    {t.resolutionNotes && (
                      <div
                        className="p-2 px-3 rounded-3 small mb-2"
                        style={{ background: "#ecfdf5", color: "#065f46", border: "1px solid #a7f3d0" }}
                      >
                        <strong>Response:</strong> {t.resolutionNotes}
                      </div>
                    )}
                    <div
                      className="d-flex flex-wrap justify-content-between text-muted"
                      style={{ fontSize: "0.78rem" }}
                    >
                      <span className="d-inline-flex align-items-center gap-1">
                        <Clock size={12} />
                        {new Date(t.createdAt).toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                      {t.assignedAgent && <span>Assigned to: {t.assignedAgent.name}</span>}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
