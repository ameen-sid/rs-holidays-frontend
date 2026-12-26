"use client";

import { useState, useEffect, useMemo } from "react";
import { Mail, Phone, MapPin, ClipboardList, X } from "lucide-react";
import { enquiriesApi } from "@/src/services/api";
import "@/src/styles/agent-dashboard.css";
import "@/src/styles/agent-dashboard-subpages.css";

interface AssignedEnquiryRecord {
  id: number;
  enquiryCode: string;
  customerName: string;
  email: string;
  phone: string;
  destination?: string | null;
  subject?: string | null;
  status: string;
  createdAt: string;
  package?: { packageName?: string } | null;
}

interface DerivedClient {
  key: string;
  name: string;
  email: string;
  phone: string;
  enquiriesCount: number;
  resolvedCount: number;
  status: "Active" | "Resolved";
  lastDestination: string;
  lastContact: string;
  initials: string;
}

const statusFilters = ["All", "Active", "Resolved"] as const;

export default function AgentClientsPage() {
  const [enquiries, setEnquiries] = useState<AssignedEnquiryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeFilter, setActiveFilter] = useState<(typeof statusFilters)[number]>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedKey, setSelectedKey] = useState<string | null>(null);

  const loadAssignedClients = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await enquiriesApi.getAssigned({ limit: 100 });
      setEnquiries(Array.isArray(res.data) ? (res.data as AssignedEnquiryRecord[]) : []);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load assigned clients.");
      setEnquiries([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadAssignedClients();
  }, []);

  // Derive unique assigned clients from real backend enquiries assigned to this agent
  const clients = useMemo<DerivedClient[]>(() => {
    const map = new Map<string, DerivedClient>();
    for (const enq of enquiries) {
      const key = (enq.email || enq.phone || String(enq.id)).toLowerCase();
      const existing = map.get(key);
      const isResolved = enq.status === "RESOLVED" || enq.status === "CLOSED";
      const dest = enq.package?.packageName || enq.destination || enq.subject || "General Enquiry";

      if (!existing) {
        const initials = (enq.customerName || "C")
          .split(/\s+/)
          .map((w) => w[0])
          .join("")
          .slice(0, 2)
          .toUpperCase();
        map.set(key, {
          key,
          name: enq.customerName,
          email: enq.email,
          phone: enq.phone,
          enquiriesCount: 1,
          resolvedCount: isResolved ? 1 : 0,
          status: isResolved ? "Resolved" : "Active",
          lastDestination: dest,
          lastContact: enq.createdAt,
          initials,
        });
      } else {
        existing.enquiriesCount += 1;
        if (isResolved) existing.resolvedCount += 1;
        if (!isResolved) existing.status = "Active";
      }
    }
    return Array.from(map.values());
  }, [enquiries]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return clients.filter((c) => {
      if (activeFilter !== "All" && c.status !== activeFilter) return false;
      if (
        q &&
        !c.name.toLowerCase().includes(q) &&
        !c.email.toLowerCase().includes(q) &&
        !c.phone.toLowerCase().includes(q) &&
        !c.lastDestination.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [clients, activeFilter, searchQuery]);

  const selectedClient = clients.find((c) => c.key === selectedKey) || null;
  const activeCount = clients.filter((c) => c.status === "Active").length;
  const resolvedCount = clients.filter((c) => c.status === "Resolved").length;

  const handleExportCsv = () => {
    if (filtered.length === 0) return;
    const headers = ["Name", "Email", "Phone", "Status", "Assigned Enquiries", "Last Destination"];
    const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const rows = filtered.map((c) => [
      c.name,
      c.email,
      c.phone,
      c.status,
      c.enquiriesCount,
      c.lastDestination,
    ]);
    const csv = [headers, ...rows].map((r) => r.map(esc).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `rs-holidays-assigned-clients-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <div className="agent-page-header">
        <div>
          <h1 className="page-title">Assigned Clients</h1>
          <p className="page-subtitle">
            Customers from enquiries assigned to you by RS Holidays administrators.
          </p>
        </div>
        <div className="header-actions">
          <button
            type="button"
            className="agent-btn-primary"
            onClick={handleExportCsv}
            disabled={filtered.length === 0}
          >
            Export CSV
          </button>
        </div>
      </div>

      {/* Live Stats */}
      <div className="agent-sub-stats">
        <div className="agent-sub-stat" style={{ background: "#f8f4ff", borderColor: "#e0d4ff" }}>
          <div>
            <p className="agent-sub-label">Assigned Clients</p>
            <h3 className="agent-sub-value">{clients.length}</h3>
            <span className="agent-sub-note">From live enquiries</span>
          </div>
        </div>
        <div className="agent-sub-stat" style={{ background: "#fff6f8", borderColor: "#fde8ee" }}>
          <div>
            <p className="agent-sub-label">Active Follow-ups</p>
            <h3 className="agent-sub-value">{activeCount}</h3>
            <span className="agent-sub-note">Open enquiries</span>
          </div>
        </div>
        <div className="agent-sub-stat" style={{ background: "#f3fff8", borderColor: "#c8f0d8" }}>
          <div>
            <p className="agent-sub-label">Resolved Clients</p>
            <h3 className="agent-sub-value">{resolvedCount}</h3>
            <span className="agent-sub-note">Completed leads</span>
          </div>
        </div>
        <div className="agent-sub-stat" style={{ background: "#fffaf1", borderColor: "#fde8b2" }}>
          <div>
            <p className="agent-sub-label">Total Enquiries</p>
            <h3 className="agent-sub-value">{enquiries.length}</h3>
            <span className="agent-sub-note">Assigned to you</span>
          </div>
        </div>
      </div>

      {/* Filter + Search */}
      <div className="agent-filter-bar">
        <div className="agent-filter-tabs">
          {statusFilters.map((f) => (
            <button
              key={f}
              type="button"
              className={`agent-filter-tab ${activeFilter === f ? "active" : ""}`}
              onClick={() => setActiveFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>
        <input
          className="agent-search"
          type="text"
          placeholder="Search assigned clients by name, email, phone..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {error && <div className="alert alert-danger small mb-3">{error}</div>}

      {/* Client Cards + Detail Panel */}
      <div className="clients-layout">
        <div className="clients-list">
          {loading ? (
            <div style={{ textAlign: "center", padding: "3rem 1rem", color: "#64748b" }}>
              Loading assigned clients...
            </div>
          ) : filtered.length === 0 ? (
            <div style={{ textAlign: "center", padding: "3rem 1rem", color: "#64748b" }}>
              No assigned clients found. Enquiries assigned to you will appear here automatically.
            </div>
          ) : (
            filtered.map((client) => (
              <div
                key={client.key}
                className={`client-card ${selectedKey === client.key ? "client-card-active" : ""}`}
                onClick={() => setSelectedKey(selectedKey === client.key ? null : client.key)}
              >
                <div className="client-avatar" style={{ background: "#eff6ff", color: "#2563eb" }}>
                  {client.initials}
                </div>
                <div className="client-info">
                  <div className="client-name">{client.name}</div>
                  <div className="client-meta">
                    {client.email} · {client.phone}
                  </div>
                </div>
                <div className="client-right">
                  <span className={`status-badge ${client.status === "Resolved" ? "confirmed" : "pending"}`}>
                    {client.status}
                  </span>
                  <small className="text-muted">{client.enquiriesCount} enquiry(s)</small>
                </div>
              </div>
            ))
          )}
        </div>

        {selectedClient && (
          <div className="client-detail-panel">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-bold mb-0">{selectedClient.name}</h5>
              <button
                type="button"
                className="btn btn-sm btn-light"
                onClick={() => setSelectedKey(null)}
                aria-label="Close client details"
              >
                <X size={16} />
              </button>
            </div>
            <div className="d-flex flex-column gap-2 small text-muted">
              <div className="d-flex align-items-center gap-2">
                <Mail size={14} /> {selectedClient.email}
              </div>
              <div className="d-flex align-items-center gap-2">
                <Phone size={14} /> {selectedClient.phone}
              </div>
              <div className="d-flex align-items-center gap-2">
                <MapPin size={14} /> {selectedClient.lastDestination}
              </div>
              <div className="d-flex align-items-center gap-2">
                <ClipboardList size={14} /> {selectedClient.resolvedCount} / {selectedClient.enquiriesCount} resolved
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
