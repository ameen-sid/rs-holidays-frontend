"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  User,
  Mail,
  Phone,
  Check,
  Pencil,
  Save,
  BookOpen,
  ShieldCheck,
  Heart,
  MessageSquare,
  ArrowRight,
  X,
} from "lucide-react";
import { useAuth } from "@/src/context/AuthContext";
import { authApi, customerBookingsApi } from "@/src/services/api";
import "@/src/styles/user-dashboard.css";
import "@/src/styles/user-dashboard-subpages.css";

function splitFullName(fullName?: string): { firstName: string; lastName: string } {
  const trimmed = (fullName || "").trim();
  if (!trimmed) return { firstName: "", lastName: "" };
  const parts = trimmed.split(/\s+/);
  return {
    firstName: parts[0] || "",
    lastName: parts.slice(1).join(" "),
  };
}

function getInitials(firstName: string, lastName: string): string {
  const f = firstName.trim().charAt(0);
  const l = lastName.trim().charAt(0);
  if (f && l) return `${f}${l}`.toUpperCase();
  if (f) return f.toUpperCase();
  return "U";
}

function formatMemberSince(createdAt?: string): string {
  if (!createdAt) return "Active Member";
  const d = new Date(createdAt);
  if (Number.isNaN(d.getTime())) return "Active Member";
  return `Member since ${d.toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  })}`;
}

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const [editMode, setEditMode] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [tripsCount, setTripsCount] = useState<number>(0);

  useEffect(() => {
    let active = true;
    customerBookingsApi
      .getMy({ limit: 100 })
      .then((res) => {
        if (active && res.success && Array.isArray(res.data)) {
          const activeBookings = res.data.filter(
            (b) =>
              b.status?.toUpperCase() !== "CANCELLED" &&
              b.status?.toUpperCase() !== "REJECTED"
          );
          setTripsCount(activeBookings.length);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const currentFirst = editMode ? firstName : splitFullName(user?.name).firstName;
  const currentLast = editMode ? lastName : splitFullName(user?.name).lastName;
  const currentPhone = editMode ? phone : user?.mobile || "";

  const initials = getInitials(currentFirst, currentLast);
  const displayName = `${currentFirst} ${currentLast}`.trim() || user?.name || "Traveler";
  const roleLabel =
    user?.role === "ADMIN"
      ? "Administrator"
      : user?.role === "AGENT"
        ? "Travel Agent"
        : "Traveler Account";

  const handleToggleEdit = async () => {
    if (!editMode) {
      const split = splitFullName(user?.name);
      setFirstName(split.firstName);
      setLastName(split.lastName);
      setPhone(user?.mobile || "");
      setErrorMsg("");
      setEditMode(true);
      return;
    }

    if (!user) return;
    const updatedFullName = `${firstName} ${lastName}`.trim();
    if (updatedFullName.length < 2) {
      setErrorMsg("Please enter a valid full name (at least 2 characters).");
      return;
    }

    setSaving(true);
    setErrorMsg("");
    try {
      await authApi.updateMe({
        name: updatedFullName,
        mobile: phone.trim() || user.mobile,
      });
      refreshUser();
      setEditMode(false);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 3000);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to save profile changes.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="pro-dashboard-container">
      {/* Header Row */}
      <header className="pro-header-row">
        <div className="pro-header-text">
          <h1 className="pro-welcome-title">My Profile</h1>
          <p className="pro-welcome-subtitle">
            Manage your verified RS Holidays account details stored securely in our database.
          </p>
        </div>
      </header>

      {/* Hero Profile Card */}
      <section className="rs-prof-hero">
        <div className="rs-prof-hero-left">
          <div className="rs-prof-avatar">{initials}</div>
          <div>
            <h2 className="rs-prof-name">{displayName}</h2>
            <p className="rs-prof-meta">
              {roleLabel} &middot; {formatMemberSince(user?.createdAt)}
            </p>
            <div className="rs-prof-badges">
              <span className="rs-prof-pill rs-prof-pill-rose">
                <BookOpen size={13} />
                {tripsCount} Active {tripsCount === 1 ? "Trip" : "Trips"}
              </span>
              <span className="rs-prof-pill rs-prof-pill-green">
                <ShieldCheck size={13} />
                {user?.accountStatus || "ACTIVE"}
              </span>
            </div>
          </div>
        </div>

        <div className="d-flex align-items-center gap-2 flex-wrap">
          {savedNotice && (
            <span className="rs-prof-pill rs-prof-pill-green">
              <Check size={14} /> Saved successfully
            </span>
          )}
          {editMode && (
            <button
              type="button"
              className="rs-outline-btn"
              disabled={saving}
              onClick={() => {
                setEditMode(false);
                setErrorMsg("");
              }}
            >
              <X size={15} />
              Cancel
            </button>
          )}
          <button
            type="button"
            disabled={saving}
            onClick={() => void handleToggleEdit()}
            className="rs-brand-btn"
          >
            {editMode ? <Save size={15} /> : <Pencil size={15} />}
            <span>{saving ? "Saving..." : editMode ? "Save Changes" : "Edit Profile"}</span>
          </button>
        </div>
      </section>

      {errorMsg && (
        <div className="alert alert-danger rounded-4 py-2 px-3 small mb-4" role="alert">
          {errorMsg}
        </div>
      )}

      {/* Main Content Grid */}
      <div className="rs-prof-layout">
        {/* Personal Information Form Card */}
        <section className="rs-dash-card">
          <div className="rs-dash-card-head">
            <span className="rs-dash-icon-box">
              <User size={20} />
            </span>
            <div>
              <h3 className="rs-dash-card-title">Personal Information</h3>
              <p className="rs-dash-card-sub">
                Your name and mobile number are synced directly with your RS Holidays account.
              </p>
            </div>
          </div>

          <div className="rs-prof-fields-grid">
            <div>
              <label className="rs-field-label">First Name</label>
              <input
                type="text"
                className={`rs-field-input ${editMode ? "is-editable" : ""}`}
                value={currentFirst}
                disabled={!editMode}
                placeholder="Enter first name"
                onChange={(e) => setFirstName(e.target.value)}
              />
            </div>

            <div>
              <label className="rs-field-label">Last Name</label>
              <input
                type="text"
                className={`rs-field-input ${editMode ? "is-editable" : ""}`}
                value={currentLast}
                disabled={!editMode}
                placeholder="Enter last name"
                onChange={(e) => setLastName(e.target.value)}
              />
            </div>

            <div>
              <label className="rs-field-label">
                <Mail size={13} className="text-danger" /> Email Address (Verified)
              </label>
              <input
                type="email"
                className="rs-field-input"
                value={user?.email || ""}
                disabled
              />
            </div>

            <div>
              <label className="rs-field-label">
                <Phone size={13} className="text-danger" /> Phone Number
              </label>
              <input
                type="tel"
                className={`rs-field-input ${editMode ? "is-editable" : ""}`}
                value={currentPhone}
                disabled={!editMode}
                placeholder="+91 98765 43210"
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
          </div>
        </section>

        {/* Quick Links & Account Security Card */}
        <aside className="rs-dash-card">
          <div className="rs-dash-card-head">
            <span className="rs-dash-icon-box">
              <ShieldCheck size={20} />
            </span>
            <div>
              <h3 className="rs-dash-card-title">Quick Shortcuts</h3>
              <p className="rs-dash-card-sub">Jump directly to your travel tools.</p>
            </div>
          </div>

          <div className="d-flex flex-column gap-2">
            <Link
              href="/user-dashboard/bookings"
              className="d-flex align-items-center justify-content-between p-3 rounded-3 text-decoration-none border"
              style={{ color: "#14213d", background: "#fcfdff" }}
            >
              <span className="d-inline-flex align-items-center gap-2 fw-semibold small">
                <BookOpen size={16} style={{ color: "#e30613" }} /> My Bookings
              </span>
              <ArrowRight size={15} className="text-muted" />
            </Link>

            <Link
              href="/user-dashboard/wishlist"
              className="d-flex align-items-center justify-content-between p-3 rounded-3 text-decoration-none border"
              style={{ color: "#14213d", background: "#fcfdff" }}
            >
              <span className="d-inline-flex align-items-center gap-2 fw-semibold small">
                <Heart size={16} style={{ color: "#e30613" }} /> My Wishlist
              </span>
              <ArrowRight size={15} className="text-muted" />
            </Link>

            <Link
              href="/user-dashboard/support"
              className="d-flex align-items-center justify-content-between p-3 rounded-3 text-decoration-none border"
              style={{ color: "#14213d", background: "#fcfdff" }}
            >
              <span className="d-inline-flex align-items-center gap-2 fw-semibold small">
                <MessageSquare size={16} style={{ color: "#e30613" }} /> Support &amp; Queries
              </span>
              <ArrowRight size={15} className="text-muted" />
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
