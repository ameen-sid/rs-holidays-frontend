"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Users, Briefcase, Calendar, Globe, ArrowRight, User } from "lucide-react";
import AgentDashboardShell from "@/src/components/AgentDashboardShell";
import { useAuth } from "@/src/context/AuthContext";
import { packagesApi, bookingsApi, enquiriesApi, BackendBooking } from "@/src/services/api";

interface AssignedEnquiry {
  id: number;
  enquiryCode: string;
  customerName: string;
  destination?: string | null;
  subject?: string | null;
  status: string;
  createdAt: string;
  package?: { packageName?: string } | null;
}

export default function AgentDashboardClient() {
  const { user } = useAuth();
  const isAdmin = (user?.role || "").toUpperCase() === "ADMIN";
  const [totalPackagesCount, setTotalPackagesCount] = useState<number>(0);
  const [totalBookingsCount, setTotalBookingsCount] = useState<number>(0);
  const [recentBookings, setRecentBookings] = useState<any[]>([]);
  const [enquiries, setEnquiries] = useState<AssignedEnquiry[]>([]);
  const [resolvingId, setResolvingId] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    async function fetchStats() {
      try {
        const [pkgRes, bookRes, enqRes] = await Promise.allSettled([
          packagesApi.getAll({ limit: 1 }),
          bookingsApi.getAll({ limit: 5 }),
          enquiriesApi.getAssigned({ limit: 10 }),
        ]);

        if (enqRes.status === "fulfilled" && enqRes.value?.success && Array.isArray(enqRes.value.data)) {
          setEnquiries(enqRes.value.data);
        }

        if (pkgRes.status === "fulfilled" && pkgRes.value?.success) {
          if (pkgRes.value.pagination?.total !== undefined) {
            setTotalPackagesCount(pkgRes.value.pagination.total);
          } else if (Array.isArray(pkgRes.value.data)) {
            setTotalPackagesCount(pkgRes.value.data.length);
          }
        }

        if (bookRes.status === "fulfilled" && bookRes.value?.success) {
          if (bookRes.value.pagination?.total !== undefined) {
            setTotalBookingsCount(bookRes.value.pagination.total);
          }
          if (Array.isArray(bookRes.value.data) && bookRes.value.data.length > 0) {
            const mapped = bookRes.value.data.map((b: BackendBooking) => {
              const rawCapt = (b.captianName || "").trim();
              const clientLabel = rawCapt
                ? /^capt(ain)?\.?\s/i.test(rawCapt)
                  ? rawCapt
                  : `Capt. ${rawCapt}`
                : "Traveler Group";
              return {
                id: b.id,
                client: clientLabel,
                packageName: b.package?.packageName || `Package #${b.packageId}`,
                date: b.departureTime ? new Date(b.departureTime).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "Upcoming",
                status: b.status === "OPEN" ? "Confirmed" : b.status === "FULL" ? "Confirmed" : "Pending",
                amount: b.package?.price ? `₹${b.package.price.toLocaleString("en-IN")}` : "₹0",
              };
            });
            setRecentBookings(mapped);
          }
        }
      } catch {
        // Fallback gracefully
      } finally {
        setIsLoading(false);
      }
    }
    fetchStats();
  }, []);

  const handleQuickResolve = async (enquiryId: number) => {
    setResolvingId(enquiryId);
    try {
      await enquiriesApi.update(enquiryId, {
        status: "RESOLVED",
        resolutionNotes: "Followed up and resolved by assigned agent.",
      });
      setEnquiries((prev) =>
        prev.map((item) => (item.id === enquiryId ? { ...item, status: "RESOLVED" } : item))
      );
    } catch {
      // ignore error
    } finally {
      setResolvingId(null);
    }
  };

  const stats = [
    {
      title: "Total Bookings",
      value: String(totalBookingsCount),
      change: "",
      note: "Scheduled departures",
      cardClass: "stat-pink",
      iconClass: "icon-pink",
      icon: (<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>),
    },
    {
      title: "Pending Enquiries",
      value: String(enquiries.filter((e) => e.status !== "RESOLVED" && e.status !== "CLOSED").length),
      change: "",
      note: "Active inquiries",
      cardClass: "stat-cream",
      iconClass: "icon-orange",
      icon: (<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>),
    },
    {
      title: "Active Packages",
      value: String(totalPackagesCount),
      change: "",
      note: "In live catalog",
      cardClass: "stat-purple",
      iconClass: "icon-purple",
      icon: (<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2" /><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" /></svg>),
    },
    {
      title: "Resolved Enquiries",
      value: String(
        enquiries.filter((e) => e.status === "RESOLVED" || e.status === "CLOSED").length
      ),
      change: "",
      note: "Completed leads",
      cardClass: "stat-green",
      iconClass: "icon-green",
      icon: (<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>),
    },
  ];

  return (
    <AgentDashboardShell>
      <div className="dashboard-container">
      <div className="dashboard-header">
        <div>
          <h1 className="page-title">
            Welcome back, {user?.name ? user.name.split(" ")[0] : "Agent"}
          </h1>
          <p className="page-subtitle">Manage holiday packages, scheduled departures, bookings, and traveler enquiries.</p>
        </div>
        <div className="header-date">
          <Calendar size={15} />
          <span>{new Date().toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" })}</span>
        </div>
      </div>

      {/* Stats */}
      <section className="stats-grid">
        {stats.map((stat) => (
          <div key={stat.title} className={`stat-card ${stat.cardClass}`}>
            <div className={`stat-icon ${stat.iconClass}`}>{stat.icon}</div>
            <div className="stat-content">
              <p className="stat-title">{stat.title}</p>
              <h3 className="stat-value">{isLoading ? "..." : stat.value}</h3>
              <p className="stat-change">
                {stat.change && <span className="change-up">↑ {stat.change}</span>}{" "}
                <span className="change-note">{stat.note}</span>
              </p>
            </div>
          </div>
        ))}
      </section>

      <section className="content-grid">
        {/* Left: Recent Bookings & Departures Cards */}
        <div className="panel">
          <div className="panel-header">
            <h3>Recent Bookings &amp; Departures</h3>
            <Link href="/agent-dashboard/bookings" className="link-btn text-decoration-none">
              View All →
            </Link>
          </div>
          {recentBookings.length === 0 ? (
            <div className="agent-empty-inline">
              No recent bookings found.
            </div>
          ) : (
            <div className="agent-recent-bookings-list">
              {recentBookings.map((booking) => (
                <div key={booking.id} className="agent-recent-booking-card">
                  <div className="agent-rb-top">
                    <div className="agent-rb-title-group">
                      <span className="agent-rb-id">#{booking.id}</span>
                      <h4 className="agent-rb-pkg">{booking.packageName}</h4>
                    </div>
                    <span className={`status-badge ${booking.status === "Confirmed" ? "confirmed" : "pending"}`}>
                      {booking.status}
                    </span>
                  </div>

                  <div className="agent-rb-bottom">
                    <div className="agent-rb-meta">
                      <span className="agent-rb-meta-item">
                        <User size={13} />
                        <span>{booking.client}</span>
                      </span>
                      <span className="agent-rb-meta-item">
                        <Calendar size={13} />
                        <span>{booking.date}</span>
                      </span>
                    </div>
                    <div className="agent-rb-amount">{booking.amount}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column */}
        <div className="right-stack">
          <div className="panel">
            <div className="panel-header">
              <h3>Recent Enquiries</h3>
              <Link href="/agent-dashboard/clients" className="link-btn text-decoration-none">
                View All →
              </Link>
            </div>
            <div className="enquiry-list">
              {enquiries.length === 0 ? (
                <p style={{ textAlign: "center", color: "#64748b", padding: "1.5rem 0", margin: 0 }}>
                  No assigned enquiries yet.
                </p>
              ) : (
                enquiries.map((enquiry) => {
                  const initials = (enquiry.customerName || "U")
                    .split(/\s+/)
                    .map((w) => w[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase();
                  return (
                    <div className="enquiry-item" key={enquiry.id}>
                      <div className="enquiry-avatar blue">{initials}</div>
                      <div className="enquiry-info">
                        <div className="enquiry-name">
                          {enquiry.customerName} <small className="text-muted">({enquiry.enquiryCode})</small>
                        </div>
                        <div className="enquiry-trip">
                          {enquiry.package?.packageName || enquiry.destination || enquiry.subject || "Trip Enquiry"}
                        </div>
                      </div>
                      <div className="enquiry-time d-flex flex-column align-items-end gap-1">
                        <span className="badge bg-light text-dark border">{enquiry.status}</span>
                        {enquiry.status !== "RESOLVED" && enquiry.status !== "CLOSED" && (
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-success py-0 px-2"
                            style={{ fontSize: "0.72rem" }}
                            disabled={resolvingId === enquiry.id}
                            onClick={() => handleQuickResolve(enquiry.id)}
                          >
                            {resolvingId === enquiry.id ? "..." : "Resolve"}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="panel">
            <div className="panel-header">
              <h3>Quick Actions</h3>
            </div>
            <div className="actions-grid">
              {isAdmin ? (
                <>
                  <Link href="/agent-dashboard/packages" className="action-btn action-red">
                    <span className="action-btn-left">
                      <span className="action-icon-wrap"><Briefcase size={17} /></span>
                      <span>Manage Packages</span>
                    </span>
                    <ArrowRight size={16} className="action-arrow" />
                  </Link>
                  <Link href="/agent-dashboard/bookings" className="action-btn action-blue">
                    <span className="action-btn-left">
                      <span className="action-icon-wrap"><Calendar size={17} /></span>
                      <span>Schedule Trip</span>
                    </span>
                    <ArrowRight size={16} className="action-arrow" />
                  </Link>
                </>
              ) : (
                <>
                  <Link href="/agent-dashboard/clients" className="action-btn action-red">
                    <span className="action-btn-left">
                      <span className="action-icon-wrap"><Users size={17} /></span>
                      <span>Assigned Clients</span>
                    </span>
                    <ArrowRight size={16} className="action-arrow" />
                  </Link>
                  <Link href="/agent-dashboard/packages" className="action-btn action-blue">
                    <span className="action-btn-left">
                      <span className="action-icon-wrap"><Briefcase size={17} /></span>
                      <span>Browse Catalog</span>
                    </span>
                    <ArrowRight size={16} className="action-arrow" />
                  </Link>
                </>
              )}
              <Link href="/packages" className="action-btn action-purple">
                <span className="action-btn-left">
                  <span className="action-icon-wrap"><Globe size={17} /></span>
                  <span>View Public Site</span>
                </span>
                <ArrowRight size={16} className="action-arrow" />
              </Link>
            </div>
          </div>
        </div>
      </section>
      </div>
    </AgentDashboardShell>
  );
}
