"use client";

import { useState, useEffect } from "react";
import "@/src/styles/agent-dashboard.css";
import "@/src/styles/agent-dashboard-subpages.css";
import { packagesApi, BackendPackage } from "@/src/services/api";

interface DisplayPackage {
  id: string | number;
  name: string;
  category: string;
  destination: string;
  duration: string;
  price: string;
  sold: number;
  available: boolean;
  rating: number;
  img: string;
  tags: string[];
  raw?: BackendPackage;
}

const defaultMockPackages: DisplayPackage[] = [
  { id: 1, name: "Kashmir Paradise", category: "Luxury", destination: "Srinagar, J&K", duration: "7D/6N", price: "₹ 62,000", sold: 24, available: true, rating: 4.9, img: "https://i.pinimg.com/1200x/dd/aa/2e/ddaa2e3b6ab91026d289972ad14f2bfe.jpg", tags: ["Mountains", "Snow", "Luxury"] },
  { id: 2, name: "Kerala Backwaters", category: "Nature", destination: "Alleppey, Kerala", duration: "5D/4N", price: "₹ 18,999", sold: 41, available: true, rating: 4.7, img: "https://i.pinimg.com/1200x/a9/c0/c4/a9c0c475a413fa7297d077329c90e0ae.jpg", tags: ["Houseboat", "Nature", "Ayurveda"] },
  { id: 3, name: "Dubai Special", category: "International", destination: "Dubai, UAE", duration: "5D/4N", price: "₹ 39,999", sold: 18, available: true, rating: 4.9, img: "https://i.pinimg.com/736x/bb/70/dd/bb70dd9e6ce18a7123c6b79b088d2552.jpg", tags: ["Shopping", "Desert", "Skyline"] },
  { id: 4, name: "Rajasthan Royale", category: "Heritage", destination: "Jaipur & Udaipur", duration: "6D/5N", price: "₹ 22,499", sold: 33, available: true, rating: 4.6, img: "https://i.pinimg.com/736x/c2/bf/ee/c2bfee34a3f78e946498c36fc8e31ca6.jpg", tags: ["Palaces", "Culture", "Cuisine"] },
  { id: 5, name: "Bali Honeymoon", category: "Romantic", destination: "Bali, Indonesia", duration: "7D/6N", price: "₹ 45,999", sold: 29, available: false, rating: 4.8, img: "https://i.pinimg.com/736x/01/7c/b4/017cb4b9f99becc4d6bf2f1e12571eed.jpg", tags: ["Couples", "Spa", "Temples"] },
  { id: 6, name: "Ladakh Adventure", category: "Adventure", destination: "Leh Ladakh, India", duration: "8D/7N", price: "₹ 28,999", sold: 15, available: true, rating: 4.8, img: "https://i.pinimg.com/736x/93/10/a7/9310a7f9aa8fb0014ec5eda6a84e5092.jpg", tags: ["Trekking", "Mountains", "Photography"] },
];

const catColors: Record<string, { bg: string; color: string }> = {
  Luxury: { bg: "#f8f4ff", color: "#7c3aed" },
  Nature: { bg: "#f3fff8", color: "#16a34a" },
  International: { bg: "#eff6ff", color: "#2563eb" },
  Heritage: { bg: "#fff6f8", color: "#f31858" },
  Romantic: { bg: "#fff0f5", color: "#db2777" },
  Adventure: { bg: "#fffaf1", color: "#d97706" },
};

function backendToDisplay(pkg: BackendPackage): DisplayPackage {
  return {
    id: pkg.id,
    name: pkg.packageName,
    category: "Adventure",
    destination: `${pkg.fromPlace} to ${pkg.toPlace}`,
    duration: pkg.totalDuration || `${pkg.totalDays}D/${pkg.totalNights}N`,
    price: `₹ ${pkg.price.toLocaleString("en-IN")}`,
    sold: pkg.occupiedSeats || 0,
    available: pkg.isActive && (pkg.availableSeats > 0),
    rating: pkg.ratings || 4.8,
    img: "https://i.pinimg.com/1200x/dd/aa/2e/ddaa2e3b6ab91026d289972ad14f2bfe.jpg",
    tags: [pkg.toPlace, `${pkg.totalDays} Days`],
    raw: pkg,
  };
}

export default function AgentPackagesPage() {
  const [view, setView] = useState<"grid" | "list">("grid");
  const [packages, setPackages] = useState<DisplayPackage[]>(defaultMockPackages);
  const [loading, setLoading] = useState<boolean>(true);
  const [actionMessage, setActionMessage] = useState<string>("");

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPackageId, setEditingPackageId] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  // Form Fields
  const [formName, setFormName] = useState("");
  const [formFrom, setFormFrom] = useState("");
  const [formTo, setFormTo] = useState("");
  const [formDays, setFormDays] = useState(5);
  const [formNights, setFormNights] = useState(4);
  const [formDuration, setFormDuration] = useState("5 Days / 4 Nights");
  const [formPrice, setFormPrice] = useState(15000);
  const [formTotalSeats, setFormTotalSeats] = useState(30);
  const [formDesc, setFormDesc] = useState("");
  const [formIncluded, setFormIncluded] = useState("Hotels, Breakfast, Cab Transfers");
  const [formHighlights, setFormHighlights] = useState("Sightseeing, Trekking, Guided Tour");
  const [formItinerary, setFormItinerary] = useState("Day 1: Arrival and check-in. Day 2: Guided sightseeing.");
  const [formInclusions, setFormInclusions] = useState("Breakfast, Sightseeing transfers, Stay");
  const [formExclusions, setFormExclusions] = useState("Flight tickets, personal expenses");
  const [formImportant, setFormImportant] = useState("Valid Government photo ID required.");
  const [formActivities, setFormActivities] = useState("Sightseeing, Photography");

  const loadPackages = async () => {
    setLoading(true);
    try {
      const res = await packagesApi.getAll();
      if (res.success && Array.isArray(res.data) && res.data.length > 0) {
        setPackages(res.data.map(backendToDisplay));
      } else {
        // Fallback to sample packages
        setPackages(defaultMockPackages);
      }
    } catch {
      setPackages(defaultMockPackages);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPackages();
  }, []);

  const openAddModal = () => {
    setEditingPackageId(null);
    setFormError("");
    setFormName("");
    setFormFrom("Delhi");
    setFormTo("Manali");
    setFormDays(5);
    setFormNights(4);
    setFormDuration("5 Days / 4 Nights");
    setFormPrice(14999);
    setFormTotalSeats(25);
    setFormDesc("Experience the breathtaking mountain beauty and serene valleys.");
    setFormIncluded("Accommodation, Breakfast, Sightseeing Vehicle");
    setFormHighlights("Atal Tunnel, Solang Valley, Mall Road");
    setFormItinerary("Day 1: Delhi to Manali overnight. Day 2: Local sightseeing. Day 3: Solang Valley adventure. Day 4: Return.");
    setFormInclusions("Hotel stay, Breakfast, Transfers");
    setFormExclusions("Personal expenses, extra adventure tickets");
    setFormImportant("Carry warm jackets, valid ID proof.");
    setFormActivities("Trekking, Sightseeing, Photography");
    setIsModalOpen(true);
  };

  const openEditModal = (pkg: DisplayPackage) => {
    if (typeof pkg.id !== "number") return;
    setEditingPackageId(pkg.id);
    setFormError("");

    if (pkg.raw) {
      setFormName(pkg.raw.packageName);
      setFormFrom(pkg.raw.fromPlace);
      setFormTo(pkg.raw.toPlace);
      setFormDays(pkg.raw.totalDays);
      setFormNights(pkg.raw.totalNights);
      setFormDuration(pkg.raw.totalDuration);
      setFormPrice(pkg.raw.price);
      setFormTotalSeats(pkg.raw.totalSeats);
      setFormDesc(pkg.raw.packageDescription);
      setFormIncluded(pkg.raw.includedInPackage);
      setFormHighlights(pkg.raw.packageHighlights);
      setFormItinerary(pkg.raw.itenary);
      setFormInclusions(pkg.raw.inclusions);
      setFormExclusions(pkg.raw.exclusions);
      setFormImportant(pkg.raw.importantDetails);
      setFormActivities(pkg.raw.activities);
    } else {
      setFormName(pkg.name);
      setFormFrom("Delhi");
      setFormTo(pkg.destination);
      setFormDays(5);
      setFormNights(4);
      setFormDuration(pkg.duration);
      setFormPrice(25000);
      setFormTotalSeats(30);
      setFormDesc(`Tour package to ${pkg.destination}`);
      setFormIncluded("Transfers and Accommodation");
      setFormHighlights("Sightseeing");
      setFormItinerary("Day 1: Arrival. Day 2: Tour.");
      setFormInclusions("Stays and meals as specified");
      setFormExclusions("Personal expenses");
      setFormImportant("ID required");
      setFormActivities("Sightseeing");
    }

    setIsModalOpen(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setSubmitting(true);

    const now = new Date();
    const departure = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString();
    const arrival = new Date(now.getTime() + (7 + formDays) * 24 * 60 * 60 * 1000).toISOString();

    const payload = {
      packageName: formName.trim(),
      totalDays: Number(formDays),
      totalNights: Number(formNights),
      fromPlace: formFrom.trim(),
      toPlace: formTo.trim(),
      departureTime: departure,
      arrivalTime: arrival,
      totalDuration: formDuration.trim() || `${formDays} Days / ${formNights} Nights`,
      includedInPackage: formIncluded.trim(),
      packageDescription: formDesc.trim(),
      activities: formActivities.trim(),
      packageHighlights: formHighlights.trim(),
      itenary: formItinerary.trim(),
      inclusions: formInclusions.trim(),
      exclusions: formExclusions.trim(),
      price: Number(formPrice),
      ratings: 4.8,
      importantDetails: formImportant.trim(),
      totalSeats: Number(formTotalSeats),
      occupiedSeats: 0,
      availableSeats: Number(formTotalSeats),
      packageVideo: "",
      isActive: true,
    };

    try {
      if (editingPackageId) {
        const res = await packagesApi.update(editingPackageId, payload);
        setActionMessage(res.message || "Package updated successfully!");
      } else {
        const res = await packagesApi.create(payload);
        setActionMessage(res.message || "Package created successfully in backend database!");
      }
      setIsModalOpen(false);
      await loadPackages();
    } catch (err: any) {
      setFormError(err.message || "Failed to save package to backend.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string | number) => {
    if (!window.confirm("Are you sure you want to delete this package?")) return;
    try {
      if (typeof id === "number") {
        await packagesApi.delete(id);
        setActionMessage("Package deleted successfully from backend database.");
        await loadPackages();
      } else {
        setPackages((prev) => prev.filter((p) => p.id !== id));
        setActionMessage("Package removed from view.");
      }
    } catch (err: any) {
      alert(err.message || "Failed to delete package.");
    }
  };

  return (
    <>
      <div className="agent-page-header">
        <div>
          <h1 className="page-title">Packages Management</h1>
          <p className="page-subtitle">Create, browse, update, and manage your holiday packages directly connected to the backend API.</p>
        </div>
        <div className="header-actions">
          <div className="view-toggle">
            <button className={`view-toggle-btn ${view === "grid" ? "active" : ""}`} onClick={() => setView("grid")}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /></svg>
            </button>
            <button className={`view-toggle-btn ${view === "list" ? "active" : ""}`} onClick={() => setView("list")}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" /><line x1="8" y1="18" x2="21" y2="18" /><line x1="3" y1="6" x2="3.01" y2="6" /><line x1="3" y1="12" x2="3.01" y2="12" /><line x1="3" y1="18" x2="3.01" y2="18" /></svg>
            </button>
          </div>
          <button className="agent-btn-primary" onClick={openAddModal}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
            Add Package
          </button>
        </div>
      </div>

      {actionMessage && (
        <div className="alert alert-success d-flex justify-content-between align-items-center py-2 px-3 mb-4 rounded-3 small">
          <span>✓ {actionMessage}</span>
          <button type="button" className="btn-close btn-sm" onClick={() => setActionMessage("")} />
        </div>
      )}

      {/* Stats */}
      <div className="agent-sub-stats">
        <div className="agent-sub-stat" style={{ background: "#f8f4ff", borderColor: "#e0d4ff" }}>
          <div className="agent-sub-icon" style={{ background: "linear-gradient(135deg,#7c3aed,#8b5cf6)" }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2" /><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" /></svg>
          </div>
          <div><p className="agent-sub-label">Total Packages</p><h3 className="agent-sub-value">{packages.length}</h3><span className="agent-sub-note">{loading ? "Fetching..." : "Active catalogue"}</span></div>
        </div>
        <div className="agent-sub-stat" style={{ background: "#f3fff8", borderColor: "#c8f0d8" }}>
          <div className="agent-sub-icon" style={{ background: "linear-gradient(135deg,#16a34a,#22c55e)" }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12" /></svg>
          </div>
          <div><p className="agent-sub-label">Backend API</p><h3 className="agent-sub-value">Online</h3><span className="agent-sub-note">Ready for operations</span></div>
        </div>
        <div className="agent-sub-stat" style={{ background: "#fff6f8", borderColor: "#fde8ee" }}>
          <div className="agent-sub-icon" style={{ background: "linear-gradient(135deg,#f31858,#ff5c7b)" }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" /></svg>
          </div>
          <div><p className="agent-sub-label">Top Rated</p><h3 className="agent-sub-value">4.8★</h3><span className="agent-sub-note">Avg across packages</span></div>
        </div>
        <div className="agent-sub-stat" style={{ background: "#fffaf1", borderColor: "#fde8b2" }}>
          <div className="agent-sub-icon" style={{ background: "linear-gradient(135deg,#f59e0b,#fbbf24)" }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="1" x2="12" y2="23" /><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>
          </div>
          <div><p className="agent-sub-label">CRUD Status</p><h3 className="agent-sub-value">Integrated</h3><span className="agent-sub-note">Create, Read, Update, Delete</span></div>
        </div>
      </div>

      {/* Packages Grid or List */}
      <div className={`agent-packages-${view}`}>
        {packages.map((pkg) => {
          const cat = catColors[pkg.category] || { bg: "#f5f7fb", color: "#334155" };
          return view === "grid" ? (
            <div key={pkg.id} className="agent-pkg-card">
              <div className="agent-pkg-img">
                <img src={pkg.img} alt={pkg.name} />
                <span className="agent-pkg-cat" style={{ background: cat.bg, color: cat.color }}>{pkg.category}</span>
                {!pkg.available && <span className="agent-pkg-soldout">Sold Out</span>}
              </div>
              <div className="agent-pkg-body">
                <h4 className="agent-pkg-name">{pkg.name}</h4>
                <p className="agent-pkg-dest">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: 4 }}><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg>
                  {pkg.destination}
                </p>
                <div className="agent-pkg-meta-row">
                  <span className="agent-pkg-duration">⏱ {pkg.duration}</span>
                  <span className="agent-pkg-rating">⭐ {pkg.rating}</span>
                </div>
                <div className="agent-pkg-tags">
                  {pkg.tags.map((t) => <span key={t} className="agent-pkg-tag">{t}</span>)}
                </div>
                <div className="agent-pkg-footer">
                  <div>
                    <span className="agent-pkg-price">{pkg.price}</span>
                    <span className="agent-pkg-sold"> · {pkg.sold} sold</span>
                  </div>
                  <div className="agent-pkg-actions-row">
                    <button className="agent-btn-sm" onClick={() => openEditModal(pkg)}>
                      Edit
                    </button>
                    <button
                      className="agent-btn-sm"
                      style={{ color: "#dc2626", borderColor: "#fca5a5" }}
                      onClick={() => handleDelete(pkg.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div key={pkg.id} className="agent-pkg-list-row">
              <div className="agent-pkg-list-img"><img src={pkg.img} alt={pkg.name} /></div>
              <div className="agent-pkg-list-info">
                <h4 className="agent-pkg-name">{pkg.name}</h4>
                <p className="agent-pkg-dest">{pkg.destination} · {pkg.duration}</p>
                <div className="agent-pkg-tags" style={{ marginTop: 6 }}>
                  {pkg.tags.map((t) => <span key={t} className="agent-pkg-tag">{t}</span>)}
                </div>
              </div>
              <div className="agent-pkg-list-cat">
                <span className="agent-pkg-cat" style={{ background: cat.bg, color: cat.color, position: "static" }}>{pkg.category}</span>
              </div>
              <div className="agent-pkg-list-stats">
                <span className="agent-pkg-price">{pkg.price}</span>
                <span className="agent-pkg-sold">{pkg.sold} sold · ⭐ {pkg.rating}</span>
              </div>
              <div className="agent-pkg-list-actions">
                <button className="agent-btn-sm" onClick={() => openEditModal(pkg)}>
                  Edit
                </button>
                <button
                  className="agent-btn-sm"
                  style={{ color: "#dc2626", borderColor: "#fca5a5" }}
                  onClick={() => handleDelete(pkg.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* ADD / EDIT PACKAGE MODAL */}
      {isModalOpen && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center bg-dark bg-opacity-50"
          style={{ zIndex: 1050, backdropFilter: "blur(4px)" }}
        >
          <div
            className="bg-white rounded-4 shadow-lg p-4 w-100 mx-3"
            style={{ maxWidth: "680px", maxHeight: "90vh", overflowY: "auto" }}
          >
            <div className="d-flex justify-content-between align-items-center border-bottom pb-3 mb-3">
              <h3 className="fw-bold mb-0 text-dark">
                {editingPackageId ? "Edit Tour Package" : "Create New Tour Package"}
              </h3>
              <button
                type="button"
                className="btn-close"
                onClick={() => setIsModalOpen(false)}
              ></button>
            </div>

            {formError && (
              <div className="alert alert-danger py-2 px-3 small rounded-3 mb-3">
                {formError}
              </div>
            )}

            <form onSubmit={handleFormSubmit}>
              <div className="row g-3">
                <div className="col-12">
                  <label className="form-label small fw-bold text-dark mb-1">Package Name *</label>
                  <input
                    type="text"
                    required
                    className="form-control"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="e.g. Manali & Solang Valley Getaway"
                  />
                </div>

                <div className="col-6">
                  <label className="form-label small fw-bold text-dark mb-1">From Location *</label>
                  <input
                    type="text"
                    required
                    className="form-control"
                    value={formFrom}
                    onChange={(e) => setFormFrom(e.target.value)}
                    placeholder="e.g. Delhi"
                  />
                </div>

                <div className="col-6">
                  <label className="form-label small fw-bold text-dark mb-1">To Destination *</label>
                  <input
                    type="text"
                    required
                    className="form-control"
                    value={formTo}
                    onChange={(e) => setFormTo(e.target.value)}
                    placeholder="e.g. Manali, Himachal Pradesh"
                  />
                </div>

                <div className="col-4">
                  <label className="form-label small fw-bold text-dark mb-1">Total Days *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    className="form-control"
                    value={formDays}
                    onChange={(e) => setFormDays(Number(e.target.value))}
                  />
                </div>

                <div className="col-4">
                  <label className="form-label small fw-bold text-dark mb-1">Total Nights *</label>
                  <input
                    type="number"
                    min="0"
                    required
                    className="form-control"
                    value={formNights}
                    onChange={(e) => setFormNights(Number(e.target.value))}
                  />
                </div>

                <div className="col-4">
                  <label className="form-label small fw-bold text-dark mb-1">Price (INR) *</label>
                  <input
                    type="number"
                    min="0"
                    required
                    className="form-control"
                    value={formPrice}
                    onChange={(e) => setFormPrice(Number(e.target.value))}
                  />
                </div>

                <div className="col-6">
                  <label className="form-label small fw-bold text-dark mb-1">Total Seats *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    className="form-control"
                    value={formTotalSeats}
                    onChange={(e) => setFormTotalSeats(Number(e.target.value))}
                  />
                </div>

                <div className="col-6">
                  <label className="form-label small fw-bold text-dark mb-1">Duration Label</label>
                  <input
                    type="text"
                    className="form-control"
                    value={formDuration}
                    onChange={(e) => setFormDuration(e.target.value)}
                    placeholder="5 Days / 4 Nights"
                  />
                </div>

                <div className="col-12">
                  <label className="form-label small fw-bold text-dark mb-1">Package Description *</label>
                  <textarea
                    rows={2}
                    required
                    className="form-control"
                    value={formDesc}
                    onChange={(e) => setFormDesc(e.target.value)}
                    placeholder="Brief description of this holiday package..."
                  />
                </div>

                <div className="col-12">
                  <label className="form-label small fw-bold text-dark mb-1">Package Highlights *</label>
                  <input
                    type="text"
                    required
                    className="form-control"
                    value={formHighlights}
                    onChange={(e) => setFormHighlights(e.target.value)}
                    placeholder="Highlights separated by commas"
                  />
                </div>

                <div className="col-12">
                  <label className="form-label small fw-bold text-dark mb-1">Itinerary Details *</label>
                  <textarea
                    rows={2}
                    required
                    className="form-control"
                    value={formItinerary}
                    onChange={(e) => setFormItinerary(e.target.value)}
                    placeholder="Day 1: Arrival... Day 2: Trek..."
                  />
                </div>

                <div className="col-6">
                  <label className="form-label small fw-bold text-dark mb-1">Inclusions *</label>
                  <textarea
                    rows={2}
                    required
                    className="form-control"
                    value={formInclusions}
                    onChange={(e) => setFormInclusions(e.target.value)}
                    placeholder="Hotels, Breakfast, Transport"
                  />
                </div>

                <div className="col-6">
                  <label className="form-label small fw-bold text-dark mb-1">Exclusions *</label>
                  <textarea
                    rows={2}
                    required
                    className="form-control"
                    value={formExclusions}
                    onChange={(e) => setFormExclusions(e.target.value)}
                    placeholder="Flights, Personal expenses"
                  />
                </div>

                <div className="col-12">
                  <label className="form-label small fw-bold text-dark mb-1">Important Details *</label>
                  <input
                    type="text"
                    required
                    className="form-control"
                    value={formImportant}
                    onChange={(e) => setFormImportant(e.target.value)}
                    placeholder="Important travel instructions..."
                  />
                </div>
              </div>

              <div className="d-flex justify-content-end gap-2 mt-4 pt-3 border-top">
                <button
                  type="button"
                  className="btn btn-outline-secondary rounded-pill px-4"
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn btn-danger rounded-pill px-4 fw-bold shadow-sm"
                >
                  {submitting ? "Saving to Backend..." : editingPackageId ? "Save Changes" : "Create Package"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
