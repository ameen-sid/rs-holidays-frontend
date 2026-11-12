"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Plus, Calendar, Globe } from "lucide-react";
import AgentDashboardShell from "@/src/components/AgentDashboardShell";
import { packagesApi, bookingsApi, BackendBooking } from "@/src/services/api";

const defaultBookings = [
  { id: 1, client: "Rahul Sharma", packageName: "Kashmir Paradise", date: "12 May 2026", status: "Confirmed", amount: "₹ 62,000" },
  { id: 2, client: "Priya Mehta", packageName: "Bali Escape", date: "20 May 2026", status: "Pending", amount: "₹ 78,000" },
  { id: 3, client: "Amit Verma", packageName: "Manali-Leh-Srinagar", date: "05 Jun 2026", status: "Confirmed", amount: "₹ 49,500" },
  { id: 4, client: "Sneha Kapoor", packageName: "Thailand Getaway", date: "18 Jun 2026", status: "Pending", amount: "₹ 81,000" },
];

const enquiries = [
  { initials: "A", initialsClass: "avatar-pink", name: "Ankit Rao", trip: "Europe Trip", time: "2 hours ago" },
  { initials: "S", initialsClass: "avatar-blue", name: "Simran Kaur", trip: "Bali Getaway", time: "5 hours ago" },
  { initials: "V", initialsClass: "avatar-purple", name: "Vikram Malhotra", trip: "Kerala Backwaters", time: "1 day ago" },
];

export default function AgentDashboardClient() {
  const [totalPackagesCount, setTotalPackagesCount] = useState<number>(28);
  const [totalBookingsCount, setTotalBookingsCount] = useState<number>(48);
  const [recentBookings, setRecentBookings] = useState<any[]>(defaultBookings);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    async function fetchStats() {
      try {
        const [pkgRes, bookRes] = await Promise.allSettled([
          packagesApi.getAll({ limit: 1 }),
          bookingsApi.getAll({ limit: 5 }),
        ]);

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
            const mapped = bookRes.value.data.map((b: BackendBooking) => ({
              id: b.id,
              client: b.captianName ? `Trip Capt. ${b.captianName}` : "Traveler Group",
              packageName: b.package?.packageName || `Package #${b.packageId}`,
              date: b.departureTime ? new Date(b.departureTime).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "Upcoming",
              status: b.status === "OPEN" ? "Confirmed" : b.status === "FULL" ? "Confirmed" : "Pending",
              amount: b.package?.price ? `₹ ${b.package.price.toLocaleString("en-IN")}` : "₹ 15,000",
            }));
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

  const stats = [
    {
      title: "Total Bookings",
      value: String(totalBookingsCount),
      change: "+12%",
      note: "vs last month",
      cardClass: "stat-pink",
      iconClass: "icon-pink",
      icon: (<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>),
    },
    {
      title: "Pending Enquiries",
      value: "12",
      change: "+4%",
      note: "vs last month",
      cardClass: "stat-cream",
      iconClass: "icon-orange",
      icon: (<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>),
    },
    {
      title: "Active Packages",
      value: String(totalPackagesCount),
      change: "+7%",
      note: "in live database",
      cardClass: "stat-purple",
      iconClass: "icon-purple",
      icon: (<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2" /><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" /></svg>),
    },
    {
      title: "Revenue",
      value: "₹ 8,42,000",
      change: "+18%",
      note: "vs last month",
      cardClass: "stat-green",
      iconClass: "icon-green",
      icon: (<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="1" x2="12" y2="23" /><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>),
    },
  ];

  return (
    <AgentDashboardShell>
      <div className="dashboard-header">
        <div>
          <h1 className="page-title">Welcome to Admin & Agent Portal</h1>
          <p className="page-subtitle">Manage holiday packages, scheduled departures, bookings, and traveler enquiries.</p>
        </div>
        <div className="header-date">
          {new Date().toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" })}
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
                <span className="change-up">↑ {stat.change}</span>{" "}
                <span className="change-note">{stat.note}</span>
              </p>
            </div>
          </div>
        ))}
      </section>

      <section className="content-grid">
        {/* Left: Bookings Table */}
        <div className="panel">
          <div className="panel-header">
            <h3>Recent Bookings & Departures</h3>
            <Link href="/agent-dashboard/bookings" className="link-btn text-decoration-none">
              View All →
            </Link>
          </div>
          <div className="table-wrap">
            <table className="booking-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Client / Captain</th>
                  <th>Package</th>
                  <th>Travel Date</th>
                  <th>Status</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                {recentBookings.map((booking) => (
                  <tr key={booking.id}>
                    <td>{booking.id}</td>
                    <td>{booking.client}</td>
                    <td>{booking.packageName}</td>
                    <td>{booking.date}</td>
                    <td>
                      <span className={`status-badge ${booking.status === "Confirmed" ? "confirmed" : "pending"}`}>
                        {booking.status}
                      </span>
                    </td>
                    <td>{booking.amount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Column */}
        <div className="right-stack">
          <div className="panel">
            <div className="panel-header">
              <h3>Recent Enquiries</h3>
              <button className="link-btn">View All</button>
            </div>
            <div className="enquiry-list">
              {enquiries.map((enquiry) => (
                <div className="enquiry-item" key={enquiry.name}>
                  <div className={`enquiry-avatar ${enquiry.initialsClass}`}>{enquiry.initials}</div>
                  <div className="enquiry-info">
                    <div className="enquiry-name">{enquiry.name}</div>
                    <div className="enquiry-trip">{enquiry.trip}</div>
                  </div>
                  <div className="enquiry-time">{enquiry.time}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="panel">
            <div className="panel-header">
              <h3>Quick Actions</h3>
            </div>
            <div className="actions-grid">
              <Link
                href="/agent-dashboard/packages"
                className="action-btn action-red text-decoration-none text-white d-flex align-items-center gap-2 justify-content-center"
              >
                <span className="d-inline-flex align-items-center gap-1"><Plus size={16} /> Add Package</span>
              </Link>
              <Link
                href="/agent-dashboard/bookings"
                className="action-btn action-blue text-decoration-none text-white d-flex align-items-center gap-2 justify-content-center"
              >
                <span className="d-inline-flex align-items-center gap-1"><Calendar size={16} /> Schedule Trip</span>
              </Link>
              <Link
                href="/packages"
                className="action-btn action-purple text-decoration-none text-white d-flex align-items-center gap-2 justify-content-center"
              >
                <span className="d-inline-flex align-items-center gap-1"><Globe size={16} /> View Public Site</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </AgentDashboardShell>
  );
}
