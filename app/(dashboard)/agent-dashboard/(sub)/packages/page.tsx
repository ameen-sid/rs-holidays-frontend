"use client";

import { useState, useEffect, useCallback } from "react";
import { Check, Star } from "lucide-react";
import "@/src/styles/agent-dashboard.css";
import "@/src/styles/agent-dashboard-subpages.css";
import { packagesApi, BackendPackage } from "@/src/services/api";
import { getPackageImage } from "@/src/utils/packageImage";
import { useAuth } from "@/src/context/AuthContext";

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
  isLuxury?: boolean;
  isLastMinute?: boolean;
  isDomestic?: boolean;
  isDevine?: boolean;
  isRomantic?: boolean;
  isHeritage?: boolean;
  raw?: BackendPackage;
}

const defaultMockPackages: DisplayPackage[] = [];

const catColors: Record<string, { bg: string; color: string }> = {
  Luxury: { bg: "#f8f4ff", color: "#7c3aed" },
  Domestic: { bg: "#f3fff8", color: "#16a34a" },
  International: { bg: "#eff6ff", color: "#2563eb" },
  Heritage: { bg: "#fff6f8", color: "#f31858" },
  Romantic: { bg: "#fff0f5", color: "#db2777" },
  Divine: { bg: "#fffaf1", color: "#d97706" },
  "Last Minute": { bg: "#fef2f2", color: "#dc2626" },
};

function backendToDisplay(pkg: BackendPackage): DisplayPackage {
  const finalPrice = pkg.price ?? pkg.prices ?? 0;
  const isAvailable = pkg.isActive && ((pkg.availableSeats ?? 10) > 0);

  let category = "Domestic";
  if (pkg.isLuxury) category = "Luxury";
  else if (pkg.isRomantic) category = "Romantic";
  else if (pkg.isDevine) category = "Divine";
  else if (pkg.isHeritage) category = "Heritage";
  else if (pkg.isLastMinute) category = "Last Minute";
  else if (pkg.country && pkg.country.toLowerCase() !== "india") category = "International";

  return {
    id: pkg.id,
    name: pkg.packageName,
    category,
    destination: `${pkg.fromPlace} to ${pkg.toPlace}`,
    duration: pkg.totalDuration || `${pkg.totalDays}D/${pkg.totalNights}N`,
    price: `₹ ${finalPrice.toLocaleString("en-IN")}`,
    sold: pkg.occupiedSeats || 0,
    available: isAvailable,
    rating: pkg.ratings || 0,
    img: getPackageImage(pkg),
    tags: [pkg.toPlace, `${pkg.totalDays} Days`],
    isLuxury: pkg.isLuxury,
    isLastMinute: pkg.isLastMinute,
    isDomestic: pkg.isDomestic,
    isDevine: pkg.isDevine,
    isRomantic: pkg.isRomantic,
    isHeritage: pkg.isHeritage,
    raw: pkg,
  };
}

const CATEGORY_TABS = [
  "All",
  "Luxury",
  "Domestic",
  "International",
  "Divine",
  "Romantic",
  "Heritage",
  "Last Minute",
];

export default function AgentPackagesPage() {
  const { user } = useAuth();
  const isAdmin = (user?.role || "").toUpperCase() === "ADMIN";
  const [view, setView] = useState<"grid" | "list">("grid");
  const [packages, setPackages] = useState<DisplayPackage[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [actionMessage, setActionMessage] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedTab, setSelectedTab] = useState<string>("All");

  // Pagination State
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(6);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(1);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPackageId, setEditingPackageId] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  // Form Fields
  const [formName, setFormName] = useState("");
  const [formFrom, setFormFrom] = useState("");
  const [formTo, setFormTo] = useState("");
  const [formState, setFormState] = useState("");
  const [formCountry, setFormCountry] = useState("");
  const [formDays, setFormDays] = useState(0);
  const [formNights, setFormNights] = useState(0);
  const [formDuration, setFormDuration] = useState("");
  const [formPrice, setFormPrice] = useState(0);
  const [formTotalSeats, setFormTotalSeats] = useState(0);
  const [formDesc, setFormDesc] = useState("");
  const [formIncluded, setFormIncluded] = useState("");
  const [formHighlights, setFormHighlights] = useState("");
  const [formItinerary, setFormItinerary] = useState("");
  const [formInclusions, setFormInclusions] = useState("");
  const [formExclusions, setFormExclusions] = useState("");
  const [formImportant, setFormImportant] = useState("");
  const [formActivities, setFormActivities] = useState("");

  // Feature Toggles
  const [formIsLuxury, setFormIsLuxury] = useState(false);
  const [formIsDomestic, setFormIsDomestic] = useState(true);
  const [formIsDevine, setFormIsDevine] = useState(false);
  const [formIsRomantic, setFormIsRomantic] = useState(false);
  const [formIsHeritage, setFormIsHeritage] = useState(false);
  const [formIsLastMinute, setFormIsLastMinute] = useState(false);

  const loadPackages = useCallback(async () => {
    setLoading(true);
    try {
      const params: any = {
        page: currentPage,
        limit: pageSize,
      };

      if (searchQuery.trim()) {
        params.search = searchQuery.trim();
      }

      if (selectedTab === "Luxury") params.isLuxury = true;
      else if (selectedTab === "Domestic") params.isDomestic = true;
      else if (selectedTab === "Divine") params.isDevine = true;
      else if (selectedTab === "Romantic") params.isRomantic = true;
      else if (selectedTab === "Heritage") params.isHeritage = true;
      else if (selectedTab === "Last Minute") params.isLastMinute = true;

      const res = await packagesApi.getAll(params);

      if (res.success && Array.isArray(res.data) && res.data.length > 0) {
        setPackages(res.data.map(backendToDisplay));
        if (res.pagination) {
          setTotalCount(res.pagination.total);
          setTotalPages(res.pagination.totalPages);
        } else {
          setTotalCount(res.data.length);
          setTotalPages(1);
        }
      } else {
        setPackages([]);
        setTotalCount(0);
        setTotalPages(1);
      }
    } catch {
      setPackages([]);
      setTotalCount(0);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  }, [currentPage, pageSize, searchQuery, selectedTab]);

  useEffect(() => {
    loadPackages();
  }, [loadPackages]);

  const openAddModal = () => {
    setEditingPackageId(null);
    setFormError("");
    setFormName("");
    setFormFrom("");
    setFormTo("");
    setFormState("");
    setFormCountry("");
    setFormDays(0);
    setFormNights(0);
    setFormDuration("");
    setFormPrice(0);
    setFormTotalSeats(0);
    setFormDesc("");
    setFormIncluded("");
    setFormHighlights("");
    setFormItinerary("");
    setFormInclusions("");
    setFormExclusions("");
    setFormImportant("");
    setFormActivities("");
    setFormIsLuxury(false);
    setFormIsDomestic(true);
    setFormIsDevine(false);
    setFormIsRomantic(false);
    setFormIsHeritage(false);
    setFormIsLastMinute(false);
    setIsModalOpen(true);
  };

  const openEditModal = (pkg: DisplayPackage) => {
    if (typeof pkg.id !== "number") return;
    setEditingPackageId(pkg.id);
    setFormError("");

    if (pkg.raw) {
      const r = pkg.raw;
      setFormName(r.packageName || "");
      setFormFrom(r.fromPlace || "Delhi");
      setFormTo(r.toPlace || "");
      setFormState(r.state || "");
      setFormCountry(r.country || "India");
      setFormDays(r.totalDays || 5);
      setFormNights(r.totalNights || 4);
      setFormDuration(r.totalDuration || `${r.totalDays || 5} Days`);
      setFormPrice(r.price ?? r.prices ?? 15000);
      setFormTotalSeats(r.totalSeats || 30);
      setFormDesc(r.packageDescription || r.overview || "");
      setFormIncluded(r.includedInPackage || "");
      setFormHighlights(r.packageHighlights || "");
      setFormItinerary(r.itenary || r.itenaries || "");
      setFormInclusions(r.inclusions || "");
      setFormExclusions(r.exclusions || "");
      setFormImportant(r.importantDetails || "");
      setFormActivities(r.activities || "");
      setFormIsLuxury(Boolean(r.isLuxury));
      setFormIsDomestic(r.isDomestic ?? true);
      setFormIsDevine(Boolean(r.isDevine));
      setFormIsRomantic(Boolean(r.isRomantic));
      setFormIsHeritage(Boolean(r.isHeritage));
      setFormIsLastMinute(Boolean(r.isLastMinute));
    } else {
      setFormName(pkg.name);
      setFormFrom("Delhi");
      setFormTo(pkg.destination);
      setFormState("India");
      setFormCountry("India");
      setFormDays(5);
      setFormNights(4);
      setFormDuration(pkg.duration);
      setFormPrice(25000);
      setFormTotalSeats(30);
      setFormDesc(`Tour package to ${pkg.destination}`);
      setFormIncluded("Transfers and Accommodation");
      setFormHighlights("Sightseeing");
      setFormItinerary("Day 1: Arrival. Day 2: Sightseeing.");
      setFormInclusions("Stays and meals as specified");
      setFormExclusions("Personal expenses");
      setFormImportant("ID required");
      setFormActivities("Sightseeing");
      setFormIsLuxury(Boolean(pkg.isLuxury));
      setFormIsDomestic(Boolean(pkg.isDomestic));
      setFormIsDevine(Boolean(pkg.isDevine));
      setFormIsRomantic(Boolean(pkg.isRomantic));
      setFormIsHeritage(Boolean(pkg.isHeritage));
      setFormIsLastMinute(Boolean(pkg.isLastMinute));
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
      state: formState.trim(),
      country: formCountry.trim(),
      departureTime: departure,
      arrivalTime: arrival,
      totalDuration: formDuration.trim() || `${formDays} Days / ${formNights} Nights`,
      includedInPackage: formIncluded.trim(),
      packageDescription: formDesc.trim(),
      overview: formDesc.trim(),
      activities: formActivities.trim(),
      packageHighlights: formHighlights.trim(),
      itenary: formItinerary.trim(),
      itenaries: formItinerary.trim(),
      inclusions: formInclusions.trim(),
      exclusions: formExclusions.trim(),
      price: Number(formPrice),
      prices: Number(formPrice),
      ratings: 0,
      importantDetails: formImportant.trim(),
      totalSeats: Number(formTotalSeats),
      occupiedSeats: 0,
      availableSeats: Number(formTotalSeats),
      packageVideo: "",
      isActive: true,
      isLuxury: formIsLuxury,
      isDomestic: formIsDomestic,
      isDevine: formIsDevine,
      isRomantic: formIsRomantic,
      isHeritage: formIsHeritage,
      isLastMinute: formIsLastMinute,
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

  const handleToggleLastMinute = async (pkg: DisplayPackage) => {
    if (typeof pkg.id !== "number") return;
    try {
      const nextVal = !pkg.isLastMinute;
      await packagesApi.update(pkg.id, { isLastMinute: nextVal });
      setActionMessage(`Updated ${pkg.name}: Last minute deal ${nextVal ? "enabled" : "disabled"}.`);
      await loadPackages();
    } catch (err: any) {
      alert(err.message || "Failed to toggle status.");
    }
  };

  const handleToggleLuxury = async (pkg: DisplayPackage) => {
    if (typeof pkg.id !== "number") return;
    try {
      const nextVal = !pkg.isLuxury;
      await packagesApi.update(pkg.id, { isLuxury: nextVal });
      setActionMessage(`Updated ${pkg.name}: Luxury status ${nextVal ? "enabled" : "disabled"}.`);
      await loadPackages();
    } catch (err: any) {
      alert(err.message || "Failed to toggle luxury.");
    }
  };

  return (
    <>
      <div className="agent-page-header">
        <div>
          <h1 className="page-title">Packages Management</h1>
          <p className="page-subtitle">
            Create, browse, filter, and manage tour packages with live backend API integration & pagination.
          </p>
        </div>
        <div className="header-actions">
          <div className="view-toggle">
            <button
              className={`view-toggle-btn ${view === "grid" ? "active" : ""}`}
              onClick={() => setView("grid")}
              title="Grid View"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /></svg>
            </button>
            <button
              className={`view-toggle-btn ${view === "list" ? "active" : ""}`}
              onClick={() => setView("list")}
              title="List View"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" /><line x1="8" y1="18" x2="21" y2="18" /><line x1="3" y1="6" x2="3.01" y2="6" /><line x1="3" y1="12" x2="3.01" y2="12" /><line x1="3" y1="18" x2="3.01" y2="18" /></svg>
            </button>
          </div>
          {isAdmin && (
            <button className="agent-btn-primary" onClick={openAddModal}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
              Add Package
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

      {/* Filter Tabs & Search Bar */}
      <div className="agent-filter-bar mb-4">
        <div className="agent-filter-tabs d-flex flex-wrap gap-1">
          {CATEGORY_TABS.map((tab) => (
            <button
              key={tab}
              className={`agent-filter-tab ${selectedTab === tab ? "active" : ""}`}
              onClick={() => {
                setSelectedTab(tab);
                setCurrentPage(1);
              }}
            >
              {tab}
            </button>
          ))}
        </div>
        <div className="agent-filter-right d-flex align-items-center gap-2">
          <input
            className="agent-search"
            type="text"
            placeholder="Search packages..."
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
          <p className="text-muted small">Loading packages from API...</p>
        </div>
      )}

      {/* Packages Grid or List */}
      {!loading && packages.length === 0 ? (
        <div className="card text-center py-5 border-0 shadow-sm rounded-4">
          <p className="text-muted fs-5 mb-3">No packages found for your search or filter criteria.</p>
          <div>
            <button
              className="btn btn-danger rounded-pill px-4 btn-sm"
              onClick={() => {
                setSelectedTab("All");
                setSearchQuery("");
                setCurrentPage(1);
              }}
            >
              Reset Filters
            </button>
          </div>
        </div>
      ) : (
        <div className={`agent-packages-${view}`}>
          {packages.map((pkg) => {
            const cat = catColors[pkg.category] || { bg: "#f5f7fb", color: "#334155" };
            return view === "grid" ? (
              <div key={pkg.id} className="agent-pkg-card">
                <div className="agent-pkg-img position-relative">
                  {pkg.img ? <img src={pkg.img} alt={pkg.name} /> : null}
                  <span className="agent-pkg-cat" style={{ background: cat.bg, color: cat.color }}>
                    {pkg.category}
                  </span>
                  {pkg.isLastMinute && (
                    <span className="badge bg-danger position-absolute top-0 end-0 m-2 rounded-pill shadow-sm">
                      Last Min
                    </span>
                  )}
                  {!pkg.available && <span className="agent-pkg-soldout">Sold Out</span>}
                </div>
                <div className="agent-pkg-body">
                  <h4 className="agent-pkg-name">{pkg.name}</h4>
                  <p className="agent-pkg-dest">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: 4 }}><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg>
                    {pkg.destination}
                  </p>
                  <div className="agent-pkg-meta-row">
                    <span className="agent-pkg-dur">{pkg.duration}</span>
                    <span className="agent-pkg-price">{pkg.price}</span>
                  </div>
                  <div className="agent-pkg-tags">
                    {pkg.tags.map((t, idx) => (
                      <span key={idx} className="agent-pkg-tag">{t}</span>
                    ))}
                  </div>

                  <div className="d-flex align-items-center gap-1 mt-2 pt-2 border-top">
                    <button
                      type="button"
                      onClick={() => handleToggleLastMinute(pkg)}
                      className={`btn btn-sm ${pkg.isLastMinute ? "btn-danger" : "btn-outline-secondary"} rounded-pill flex-grow-1 py-1`}
                      style={{ fontSize: "11px" }}
                      title="Toggle Last Minute Offer"
                    >
                      {pkg.isLastMinute ? "Last Minute" : "+ Last Minute"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleLuxury(pkg)}
                      className={`btn btn-sm ${pkg.isLuxury ? "btn-warning text-dark" : "btn-outline-secondary"} rounded-pill flex-grow-1 py-1`}
                      style={{ fontSize: "11px" }}
                      title="Toggle Luxury Status"
                    >
                      {pkg.isLuxury ? "Luxury" : "+ Luxury"}
                    </button>
                  </div>

                  {isAdmin && (
                    <div className="agent-pkg-actions mt-2">
                      <button className="agent-pkg-btn-edit" onClick={() => openEditModal(pkg)}>Edit</button>
                      <button className="agent-pkg-btn-del" onClick={() => handleDelete(pkg.id)}>Delete</button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div key={pkg.id} className="agent-pkg-list-row">
                <div className="agent-pkg-list-img">{pkg.img ? <img src={pkg.img} alt={pkg.name} /> : null}</div>
                <div className="agent-pkg-list-info">
                  <div className="d-flex align-items-center gap-2">
                    <h4 className="agent-pkg-name mb-0">{pkg.name}</h4>
                    <span className="agent-pkg-cat" style={{ background: cat.bg, color: cat.color }}>{pkg.category}</span>
                    {pkg.isLastMinute && <span className="badge bg-danger rounded-pill">Last Minute</span>}
                  </div>
                  <p className="agent-pkg-dest">{pkg.destination} • {pkg.duration}</p>
                </div>
                <div className="agent-pkg-list-price">
                  <strong>{pkg.price}</strong>
                  <span className="d-inline-flex align-items-center gap-1">{pkg.rating} <Star size={12} fill="currentColor" className="text-warning" /> rating</span>
                </div>
                {isAdmin && (
                  <div className="agent-pkg-actions">
                    <button className="agent-pkg-btn-edit" onClick={() => openEditModal(pkg)}>Edit</button>
                    <button className="agent-pkg-btn-del" onClick={() => handleDelete(pkg.id)}>Delete</button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination Controls */}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mt-4 pt-3 border-top bg-white p-3 rounded-4 shadow-sm">
        <div className="small text-muted">
          Showing <strong>{packages.length === 0 ? 0 : (currentPage - 1) * pageSize + 1}</strong> to{" "}
          <strong>{Math.min(currentPage * pageSize, totalCount)}</strong> of <strong>{totalCount}</strong> packages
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

      {/* Modal for Add / Edit Package */}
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
                  {editingPackageId ? "Edit Tour Package" : "Add New Tour Package"}
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setIsModalOpen(false)}
                />
              </div>

              <div className="modal-body p-4">
                {formError && (
                  <div className="alert alert-danger py-2 px-3 mb-3 rounded-3 small">
                    {formError}
                  </div>
                )}

                <form id="pkgForm" onSubmit={handleFormSubmit}>
                  <div className="row g-3">
                    <div className="col-12 col-md-8">
                      <label className="form-label small fw-semibold">Package Name *</label>
                      <input
                        type="text"
                        required
                        className="form-control"
                        placeholder="e.g. Kashmir Paradise Luxury Getaway"
                        value={formName}
                        onChange={(e) => setFormName(e.target.value)}
                      />
                    </div>
                    <div className="col-12 col-md-4">
                      <label className="form-label small fw-semibold">Package Price (₹) *</label>
                      <input
                        type="number"
                        required
                        min="0"
                        className="form-control"
                        value={formPrice}
                        onChange={(e) => setFormPrice(Number(e.target.value))}
                      />
                    </div>

                    <div className="col-12 col-md-6">
                      <label className="form-label small fw-semibold">Departure City (From Place) *</label>
                      <input
                        type="text"
                        required
                        className="form-control"
                        placeholder="e.g. Delhi, Mumbai"
                        value={formFrom}
                        onChange={(e) => setFormFrom(e.target.value)}
                      />
                    </div>
                    <div className="col-12 col-md-6">
                      <label className="form-label small fw-semibold">Destination City (To Place) *</label>
                      <input
                        type="text"
                        required
                        className="form-control"
                        placeholder="e.g. Srinagar, Manali, Bali"
                        value={formTo}
                        onChange={(e) => setFormTo(e.target.value)}
                      />
                    </div>

                    <div className="col-12 col-md-6">
                      <label className="form-label small fw-semibold">State / Region</label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="e.g. Jammu & Kashmir"
                        value={formState}
                        onChange={(e) => setFormState(e.target.value)}
                      />
                    </div>
                    <div className="col-12 col-md-6">
                      <label className="form-label small fw-semibold">Country</label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="e.g. India"
                        value={formCountry}
                        onChange={(e) => setFormCountry(e.target.value)}
                      />
                    </div>

                    <div className="col-6 col-md-3">
                      <label className="form-label small fw-semibold">Total Days</label>
                      <input
                        type="number"
                        min="1"
                        className="form-control"
                        value={formDays}
                        onChange={(e) => {
                          const d = Number(e.target.value);
                          setFormDays(d);
                          setFormDuration(`${d} Days / ${formNights} Nights`);
                        }}
                      />
                    </div>
                    <div className="col-6 col-md-3">
                      <label className="form-label small fw-semibold">Total Nights</label>
                      <input
                        type="number"
                        min="0"
                        className="form-control"
                        value={formNights}
                        onChange={(e) => {
                          const n = Number(e.target.value);
                          setFormNights(n);
                          setFormDuration(`${formDays} Days / ${n} Nights`);
                        }}
                      />
                    </div>
                    <div className="col-6 col-md-3">
                      <label className="form-label small fw-semibold">Duration Text</label>
                      <input
                        type="text"
                        className="form-control"
                        value={formDuration}
                        onChange={(e) => setFormDuration(e.target.value)}
                      />
                    </div>
                    <div className="col-6 col-md-3">
                      <label className="form-label small fw-semibold">Total Seats</label>
                      <input
                        type="number"
                        min="1"
                        className="form-control"
                        value={formTotalSeats}
                        onChange={(e) => setFormTotalSeats(Number(e.target.value))}
                      />
                    </div>

                    {/* Category Flags */}
                    <div className="col-12">
                      <label className="form-label small fw-semibold d-block">Special Category Badges</label>
                      <div className="d-flex flex-wrap gap-3 p-3 bg-light rounded-3">
                        <div className="form-check">
                          <input
                            type="checkbox"
                            id="checkLuxury"
                            className="form-check-input"
                            checked={formIsLuxury}
                            onChange={(e) => setFormIsLuxury(e.target.checked)}
                          />
                          <label htmlFor="checkLuxury" className="form-check-label small fw-semibold">
                            Luxury Package
                          </label>
                        </div>
                        <div className="form-check">
                          <input
                            type="checkbox"
                            id="checkDomestic"
                            className="form-check-input"
                            checked={formIsDomestic}
                            onChange={(e) => setFormIsDomestic(e.target.checked)}
                          />
                          <label htmlFor="checkDomestic" className="form-check-label small fw-semibold">
                            Domestic Escape
                          </label>
                        </div>
                        <div className="form-check">
                          <input
                            type="checkbox"
                            id="checkDivine"
                            className="form-check-input"
                            checked={formIsDevine}
                            onChange={(e) => setFormIsDevine(e.target.checked)}
                          />
                          <label htmlFor="checkDivine" className="form-check-label small fw-semibold">
                            Divine Pathway
                          </label>
                        </div>
                        <div className="form-check">
                          <input
                            type="checkbox"
                            id="checkRomantic"
                            className="form-check-input"
                            checked={formIsRomantic}
                            onChange={(e) => setFormIsRomantic(e.target.checked)}
                          />
                          <label htmlFor="checkRomantic" className="form-check-label small fw-semibold">
                            Romantic Escape
                          </label>
                        </div>
                        <div className="form-check">
                          <input
                            type="checkbox"
                            id="checkHeritage"
                            className="form-check-input"
                            checked={formIsHeritage}
                            onChange={(e) => setFormIsHeritage(e.target.checked)}
                          />
                          <label htmlFor="checkHeritage" className="form-check-label small fw-semibold">
                            India Heritage
                          </label>
                        </div>
                        <div className="form-check">
                          <input
                            type="checkbox"
                            id="checkLastMinute"
                            className="form-check-input"
                            checked={formIsLastMinute}
                            onChange={(e) => setFormIsLastMinute(e.target.checked)}
                          />
                          <label htmlFor="checkLastMinute" className="form-check-label small fw-semibold text-danger">
                            Last Minute Offer
                          </label>
                        </div>
                      </div>
                    </div>

                    <div className="col-12">
                      <label className="form-label small fw-semibold">Overview / Description</label>
                      <textarea
                        rows={2}
                        className="form-control"
                        value={formDesc}
                        onChange={(e) => setFormDesc(e.target.value)}
                      />
                    </div>

                    <div className="col-12 col-md-6">
                      <label className="form-label small fw-semibold">Activities (comma-separated)</label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Sightseeing, Trekking, Photography"
                        value={formActivities}
                        onChange={(e) => setFormActivities(e.target.value)}
                      />
                    </div>
                    <div className="col-12 col-md-6">
                      <label className="form-label small fw-semibold">Package Highlights</label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Key landmarks and attractions"
                        value={formHighlights}
                        onChange={(e) => setFormHighlights(e.target.value)}
                      />
                    </div>

                    <div className="col-12">
                      <label className="form-label small fw-semibold">Day-wise Itinerary</label>
                      <textarea
                        rows={3}
                        className="form-control"
                        placeholder="Day 1: Arrival. Day 2: Guided tour..."
                        value={formItinerary}
                        onChange={(e) => setFormItinerary(e.target.value)}
                      />
                    </div>

                    <div className="col-12 col-md-6">
                      <label className="form-label small fw-semibold">Inclusions</label>
                      <textarea
                        rows={2}
                        className="form-control"
                        value={formInclusions}
                        onChange={(e) => setFormInclusions(e.target.value)}
                      />
                    </div>
                    <div className="col-12 col-md-6">
                      <label className="form-label small fw-semibold">Exclusions</label>
                      <textarea
                        rows={2}
                        className="form-control"
                        value={formExclusions}
                        onChange={(e) => setFormExclusions(e.target.value)}
                      />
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
                  form="pkgForm"
                  disabled={submitting}
                  className="btn btn-danger rounded-pill px-4 fw-semibold text-white"
                >
                  {submitting ? "Saving..." : editingPackageId ? "Update Package" : "Create Package"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
