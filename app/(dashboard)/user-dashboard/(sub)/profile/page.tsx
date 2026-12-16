"use client";

import { useState, useEffect } from "react";
import {
  User,
  Mail,
  Phone,
  Calendar,
  Globe,
  Camera,
  Check,
  Star,
  Pencil,
  Save,
  BookOpen,
  MapPin,
} from "lucide-react";
import { useAuth } from "@/src/context/AuthContext";
import { setStoredUser, customerBookingsApi } from "@/src/services/api";
import "@/src/styles/user-dashboard.css";
import "@/src/styles/user-dashboard-subpages.css";

const ALL_PREFERENCES = [
  "Mountains",
  "Beach",
  "Adventure",
  "Luxury",
  "Heritage",
  "Backpacking",
];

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
  const [savedNotice, setSavedNotice] = useState(false);

  const [profile, setProfile] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    dob: "",
    nationality: "",
    passportNumber: "",
    passportExpiry: "",
  });
  const [selectedPrefs, setSelectedPrefs] = useState<string[]>([]);
  const [tripsCount, setTripsCount] = useState<number>(0);

  useEffect(() => {
    customerBookingsApi
      .getMy({ limit: 100 })
      .then((res) => {
        if (res.success && Array.isArray(res.data)) {
          setTripsCount(res.data.length);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!user) return;
    const { firstName, lastName } = splitFullName(user.name);
    let extra: {
      dob?: string;
      nationality?: string;
      passportNumber?: string;
      passportExpiry?: string;
      preferences?: string[];
    } = {};

    try {
      const raw = localStorage.getItem(`rs_holidays_profile_extra_${user.id}`);
      if (raw) extra = JSON.parse(raw);
    } catch {
      // ignore storage errors
    }

    setProfile({
      firstName,
      lastName,
      email: user.email || "",
      phone: user.mobile || "",
      dob: extra.dob || "",
      nationality: extra.nationality || "",
      passportNumber: extra.passportNumber || "",
      passportExpiry: extra.passportExpiry || "",
    });

    if (Array.isArray(extra.preferences)) {
      setSelectedPrefs(extra.preferences);
    }
  }, [user]);

  const initials = getInitials(profile.firstName, profile.lastName);
  const displayName =
    `${profile.firstName} ${profile.lastName}`.trim() || user?.name || "Traveler";

  const roleLabel =
    user?.role === "ADMIN"
      ? "Administrator"
      : user?.role === "AGENT"
        ? "Travel Agent"
        : "Traveler Account";

  const togglePref = (pref: string) => {
    if (!editMode) return;
    setSelectedPrefs((prev) =>
      prev.includes(pref) ? prev.filter((p) => p !== pref) : [...prev, pref]
    );
  };

  const handleToggleEdit = () => {
    if (editMode && user) {
      const updatedFullName = `${profile.firstName} ${profile.lastName}`.trim() || user.name;
      setStoredUser({
        ...user,
        name: updatedFullName,
        email: profile.email || user.email,
        mobile: profile.phone || user.mobile,
      });
      refreshUser();

      try {
        localStorage.setItem(
          `rs_holidays_profile_extra_${user.id}`,
          JSON.stringify({
            dob: profile.dob,
            nationality: profile.nationality,
            passportNumber: profile.passportNumber,
            passportExpiry: profile.passportExpiry,
            preferences: selectedPrefs,
          })
        );
      } catch {
        // ignore storage errors
      }

      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2500);
    }
    setEditMode((prev) => !prev);
  };

  return (
    <div className="prof-page">
      {/* Header */}
      <header className="prof-header">
        <h1 className="prof-title">My Profile</h1>
        <p className="prof-subtitle">
          Manage your personal information and preferences.
        </p>
        <div className="prof-header-bar" aria-hidden="true" />
      </header>

      {savedNotice && (
        <div className="alert alert-success py-2 px-3 rounded-3 small mb-3 d-inline-flex align-items-center gap-2">
          <Check size={15} />
          <span>Profile updated successfully.</span>
        </div>
      )}

      {/* Main 2-Column Grid */}
      <div className="prof-grid">
        {/* LEFT: Avatar & Quick Stats Card */}
        <aside className="prof-card prof-avatar-card">
          <div className="prof-avatar-wrap">
            <div className="prof-avatar-circle">{initials}</div>
            {user?.isEmailVerified !== false && (
              <span className="prof-verified-dot" aria-label="Verified account">
                <Check size={14} strokeWidth={3} />
              </span>
            )}
          </div>

          <h2 className="prof-name">{displayName}</h2>

          <span className="prof-member-pill">{roleLabel}</span>

          <p className="prof-since">{formatMemberSince(user?.createdAt)}</p>

          <div className="prof-stats-row">
            <div className="prof-stat">
              <span className="prof-stat-val">{tripsCount}</span>
              <span className="prof-stat-lbl">Trips</span>
            </div>
            <span className="prof-stat-sep" aria-hidden="true" />
            <div className="prof-stat">
              <span className="prof-stat-val prof-stat-rating">
                {user?.isEmailVerified === false ? "Unverified" : "Active"}
              </span>
              <span className="prof-stat-lbl">Status</span>
            </div>
          </div>

          <button type="button" className="prof-outline-pill prof-photo-btn">
            <Camera size={15} strokeWidth={2} />
            <span>Change Photo</span>
          </button>
        </aside>

        {/* RIGHT: Personal Info + Passport + Travel Preferences */}
        <div className="prof-right-col">
          {/* Personal Information Card */}
          <section className="prof-card prof-info-card">
            <div className="prof-card-head">
              <div className="prof-card-title-group">
                <span className="prof-head-bar" aria-hidden="true" />
                <User size={20} strokeWidth={2} className="prof-head-icon" />
                <h2 className="prof-card-title">Personal Information</h2>
              </div>

              <button
                type="button"
                className={`prof-outline-pill ${editMode ? "prof-outline-pill--active" : ""}`}
                onClick={handleToggleEdit}
              >
                {editMode ? (
                  <>
                    <Save size={14} strokeWidth={2.2} />
                    <span>Save Changes</span>
                  </>
                ) : (
                  <>
                    <Pencil size={14} strokeWidth={2.2} />
                    <span>Edit Profile</span>
                  </>
                )}
              </button>
            </div>

            <div className="prof-fields-grid">
              <div className={`prof-field-tile ${editMode ? "prof-field-tile--editing" : ""}`}>
                <User size={18} strokeWidth={1.8} className="prof-field-icon" />
                <div className="prof-field-content">
                  <label className="prof-field-label" htmlFor="prof-first-name">
                    First Name
                  </label>
                  <input
                    id="prof-first-name"
                    type="text"
                    className="prof-field-input"
                    value={profile.firstName}
                    placeholder="Not set"
                    readOnly={!editMode}
                    onChange={(e) =>
                      setProfile({ ...profile, firstName: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className={`prof-field-tile ${editMode ? "prof-field-tile--editing" : ""}`}>
                <User size={18} strokeWidth={1.8} className="prof-field-icon" />
                <div className="prof-field-content">
                  <label className="prof-field-label" htmlFor="prof-last-name">
                    Last Name
                  </label>
                  <input
                    id="prof-last-name"
                    type="text"
                    className="prof-field-input"
                    value={profile.lastName}
                    placeholder="Not set"
                    readOnly={!editMode}
                    onChange={(e) =>
                      setProfile({ ...profile, lastName: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className={`prof-field-tile ${editMode ? "prof-field-tile--editing" : ""}`}>
                <Mail size={18} strokeWidth={1.8} className="prof-field-icon" />
                <div className="prof-field-content">
                  <label className="prof-field-label" htmlFor="prof-email">
                    Email Address
                  </label>
                  <input
                    id="prof-email"
                    type="email"
                    className="prof-field-input"
                    value={profile.email}
                    placeholder="Not set"
                    readOnly={!editMode}
                    onChange={(e) =>
                      setProfile({ ...profile, email: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className={`prof-field-tile ${editMode ? "prof-field-tile--editing" : ""}`}>
                <Phone size={18} strokeWidth={1.8} className="prof-field-icon" />
                <div className="prof-field-content">
                  <label className="prof-field-label" htmlFor="prof-phone">
                    Phone Number
                  </label>
                  <input
                    id="prof-phone"
                    type="tel"
                    className="prof-field-input"
                    value={profile.phone}
                    placeholder="Not set"
                    readOnly={!editMode}
                    onChange={(e) =>
                      setProfile({ ...profile, phone: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className={`prof-field-tile ${editMode ? "prof-field-tile--editing" : ""}`}>
                <Calendar size={18} strokeWidth={1.8} className="prof-field-icon" />
                <div className="prof-field-content">
                  <label className="prof-field-label" htmlFor="prof-dob">
                    Date of Birth
                  </label>
                  <input
                    id="prof-dob"
                    type="text"
                    className="prof-field-input"
                    value={profile.dob}
                    placeholder="Add date of birth"
                    readOnly={!editMode}
                    onChange={(e) =>
                      setProfile({ ...profile, dob: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className={`prof-field-tile ${editMode ? "prof-field-tile--editing" : ""}`}>
                <Globe size={18} strokeWidth={1.8} className="prof-field-icon" />
                <div className="prof-field-content">
                  <label className="prof-field-label" htmlFor="prof-nationality">
                    Nationality
                  </label>
                  <input
                    id="prof-nationality"
                    type="text"
                    className="prof-field-input"
                    value={profile.nationality}
                    placeholder="Add nationality"
                    readOnly={!editMode}
                    onChange={(e) =>
                      setProfile({ ...profile, nationality: e.target.value })
                    }
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Bottom 2-Card Row: Passport + Travel Preferences */}
          <div className="prof-bottom-grid">
            {/* Passport & Travel Documents */}
            <section className="prof-card prof-sub-card">
              <div className="prof-card-head prof-card-head--compact">
                <div className="prof-card-title-group">
                  <BookOpen size={19} strokeWidth={2} className="prof-head-icon" />
                  <h2 className="prof-card-title prof-card-title--sm">
                    Passport &amp; Travel Documents
                  </h2>
                </div>
              </div>

              <div className="prof-passport-grid">
                <div className={`prof-field-tile ${editMode ? "prof-field-tile--editing" : ""}`}>
                  <BookOpen size={17} strokeWidth={1.8} className="prof-field-icon" />
                  <div className="prof-field-content">
                    <label className="prof-field-label" htmlFor="prof-passport-no">
                      Passport Number
                    </label>
                    <input
                      id="prof-passport-no"
                      type="text"
                      className="prof-field-input"
                      value={profile.passportNumber}
                      placeholder="Not added"
                      readOnly={!editMode}
                      onChange={(e) =>
                        setProfile({
                          ...profile,
                          passportNumber: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>

                <div className={`prof-field-tile ${editMode ? "prof-field-tile--editing" : ""}`}>
                  <Calendar size={17} strokeWidth={1.8} className="prof-field-icon" />
                  <div className="prof-field-content">
                    <label className="prof-field-label" htmlFor="prof-passport-exp">
                      Passport Expiry
                    </label>
                    <input
                      id="prof-passport-exp"
                      type="text"
                      className="prof-field-input"
                      value={profile.passportExpiry}
                      placeholder="Not added"
                      readOnly={!editMode}
                      onChange={(e) =>
                        setProfile({
                          ...profile,
                          passportExpiry: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* Travel Preferences */}
            <section className="prof-card prof-sub-card">
              <div className="prof-card-head prof-card-head--compact">
                <div className="prof-card-title-group">
                  <MapPin size={19} strokeWidth={2.2} className="prof-head-icon" />
                  <h2 className="prof-card-title prof-card-title--sm">
                    Travel Preferences
                  </h2>
                </div>
              </div>

              <div className="prof-pref-tags">
                {ALL_PREFERENCES.map((pref) => {
                  const isActive = selectedPrefs.includes(pref);
                  return (
                    <button
                      key={pref}
                      type="button"
                      onClick={() => togglePref(pref)}
                      className={`prof-pref-pill ${
                        isActive ? "prof-pref-pill--active" : ""
                      } ${editMode ? "prof-pref-pill--editable" : ""}`}
                    >
                      {pref}
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
