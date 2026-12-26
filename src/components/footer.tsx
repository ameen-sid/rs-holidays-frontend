'use client'

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { packagesApi, newsletterApi, BackendPackage } from "../services/api";
import "../styles/footer.css";

const specialTrips = [
  { label: "Community Trips", href: "/community-trips" },
  { label: "Luxury Packages", href: "/luxury-packages" },
  { label: "Romantic Escapes", href: "/romantic-escapes" },
  { label: "Weekend Getaways", href: "/weekend-getaways" },
  { label: "Last Minute Trips", href: "/last-minute-trips" },
  { label: "India Heritage", href: "/india-heritage" },
];

const quickLinks = [
  { label: "About Us", href: "/about-us" },
  { label: "All Packages", href: "/packages" },
  { label: "Blogs", href: "/blogs" },
  { label: "Contact Us", href: "/#contact-us" },
  { label: "My Dashboard", href: "/user-dashboard" },
  { label: "Support", href: "/user-dashboard/support" },
];

const makePkgSlug = (pkg: BackendPackage) =>
  `${pkg.packageName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")}-${pkg.id}`;

const Footer = () => {
  const [internationalTrips, setInternationalTrips] = useState<BackendPackage[]>([]);
  const [indiaTrips, setIndiaTrips] = useState<BackendPackage[]>([]);
  const [divineTrips, setDivineTrips] = useState<BackendPackage[]>([]);
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterStatus, setNewsletterStatus] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [newsletterBusy, setNewsletterBusy] = useState(false);

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setNewsletterBusy(true);
    setNewsletterStatus(null);
    try {
      const res = await newsletterApi.subscribe(newsletterEmail.trim());
      setNewsletterStatus({
        type: "success",
        text: res.message || "Subscribed to RS Holidays travel updates!",
      });
      setNewsletterEmail("");
    } catch (err: unknown) {
      setNewsletterStatus({
        type: "error",
        text: err instanceof Error ? err.message : "Subscription failed. Please try again.",
      });
    } finally {
      setNewsletterBusy(false);
    }
  };

  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "";
  const whatsappHref = whatsappNumber
    ? `https://wa.me/${whatsappNumber.replace(/[^0-9]/g, "")}?text=${encodeURIComponent("Hello RS Holidays! I would like help planning a trip.")}`
    : "/#contact-us";

  useEffect(() => {
    let active = true;
    packagesApi
      .getAll({ limit: 100 })
      .then((res) => {
        if (!active || !res.success || !Array.isArray(res.data)) return;
        const activePkgs = res.data.filter((p) => p.isActive !== false);
        setInternationalTrips(activePkgs.filter((p) => !p.isDomestic).slice(0, 12));
        setIndiaTrips(activePkgs.filter((p) => p.isDomestic).slice(0, 27));
        setDivineTrips(activePkgs.filter((p) => p.isDevine).slice(0, 6));
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  const colSize = Math.ceil(indiaTrips.length / 3) || 1;
  const indiaCol1 = indiaTrips.slice(0, colSize);
  const indiaCol2 = indiaTrips.slice(colSize, colSize * 2);
  const indiaCol3 = indiaTrips.slice(colSize * 2, colSize * 3);

  return (
    <footer className="footer-wrapper position-relative mt-auto text-white">
      <div className="container-lg pt-5 pb-4">
        {/* Top Navigation Links */}
        <div className="row text-start mb-4 g-4">
          {/* International Trips */}
          <div className="col-6 col-lg-2">
            <h5 className="fs-6 fw-bold mb-3 text-white text-uppercase tracking-wider">
              International Trips
            </h5>
            <ul className="list-unstyled mb-0 d-flex flex-column gap-2">
              {internationalTrips.map((pkg) => (
                <li key={pkg.id}>
                  <Link href={`/packages/${makePkgSlug(pkg)}`} className="footer-link text-decoration-none">
                    {pkg.packageName}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* India Trips (Divided into 3 non-scrollable columns) */}
          <div className="col-12 col-lg-6">
            <h5 className="fs-6 fw-bold mb-3 text-white text-uppercase tracking-wider">
              India Trips
            </h5>
            <div className="row g-2">
              <div className="col-6 col-md-4">
                <ul className="list-unstyled mb-0 d-flex flex-column gap-2">
                  {indiaCol1.map((pkg) => (
                    <li key={pkg.id}>
                      <Link href={`/packages/${makePkgSlug(pkg)}`} className="footer-link text-decoration-none">
                        {pkg.packageName}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="col-6 col-md-4">
                <ul className="list-unstyled mb-0 d-flex flex-column gap-2">
                  {indiaCol2.map((pkg) => (
                    <li key={pkg.id}>
                      <Link href={`/packages/${makePkgSlug(pkg)}`} className="footer-link text-decoration-none">
                        {pkg.packageName}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="col-6 col-md-4">
                <ul className="list-unstyled mb-0 d-flex flex-column gap-2">
                  {indiaCol3.map((pkg) => (
                    <li key={pkg.id}>
                      <Link href={`/packages/${makePkgSlug(pkg)}`} className="footer-link text-decoration-none">
                        {pkg.packageName}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* RS Holidays Special */}
          <div className="col-6 col-lg-2">
            <h5 className="fs-6 fw-bold mb-3 text-white text-uppercase tracking-wider">
              Special Escapes
            </h5>
            <ul className="list-unstyled mb-0 d-flex flex-column gap-2">
              {specialTrips.map((trip) => (
                <li key={trip.label}>
                  <Link href={trip.href} className="footer-link text-decoration-none">
                    {trip.label}
                  </Link>
                </li>
              ))}
            </ul>
            {divineTrips.length > 0 && (
              <>
                <h5 className="fs-6 fw-bold mt-3 mb-2 text-white text-uppercase tracking-wider">
                  Divine Pathways
                </h5>
                <ul className="list-unstyled mb-0 d-flex flex-column gap-2">
                  {divineTrips.map((pkg) => (
                    <li key={pkg.id}>
                      <Link href={`/packages/${makePkgSlug(pkg)}`} className="footer-link text-decoration-none">
                        {pkg.packageName}
                      </Link>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>

          {/* Quick Links */}
          <div className="col-6 col-lg-2">
            <h5 className="fs-6 fw-bold mb-3 text-white text-uppercase tracking-wider">
              Quick Links
            </h5>
            <ul className="list-unstyled mb-0 d-flex flex-column gap-2">
              {quickLinks.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="footer-link text-decoration-none">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <hr className="border-secondary opacity-25 my-4" />

        {/* Newsletter Signup */}
        <div className="row justify-content-center mb-4">
          <div className="col-12 col-md-8 col-lg-6 text-center">
            <h6 className="fw-bold text-white mb-1">Subscribe to Travel Deals &amp; Updates</h6>
            <p className="text-light-gray fs-7 mb-3">
              Get curated holiday packages, last-minute departures, and exclusive offers in your inbox.
            </p>
            <form onSubmit={handleNewsletterSubmit} className="d-flex gap-2 justify-content-center">
              <input
                type="email"
                className="form-control form-control-sm rounded-pill px-3"
                style={{ maxWidth: 320 }}
                placeholder="Enter your email address"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                required
              />
              <button
                type="submit"
                className="btn btn-danger btn-sm rounded-pill px-4 fw-semibold"
                disabled={newsletterBusy}
              >
                {newsletterBusy ? "Joining..." : "Subscribe"}
              </button>
            </form>
            {newsletterStatus && (
              <p
                className={`small mt-2 mb-0 ${
                  newsletterStatus.type === "success" ? "text-success" : "text-warning"
                }`}
              >
                {newsletterStatus.text}
              </p>
            )}
          </div>
        </div>

        <hr className="border-secondary opacity-25 my-4" />

        {/* Company Info Section */}
        <div className="text-center mb-4">
          <h5 className="fs-6 fw-semibold mb-2 text-white letter-spacing">
            RS HOLIDAYS EXPERIENCES PVT LTD
          </h5>
          <p className="text-light-gray fs-7 mb-1">CIN-U63040HR2019PTC118957</p>
          <p className="text-light-gray fs-7 mb-4 px-3">
            3rd Floor, Building No-436, Phase IV, Udyog Vihar, Sector-18, Gurugram, Haryana-122015
          </p>

          {/* Contact Details */}
          <div className="d-flex justify-content-center flex-wrap gap-3 gap-md-4 mb-4">
            <a
              href="mailto:hello@RSHOLIDAYS.in"
              className="footer-contact-link d-inline-flex align-items-center gap-2 text-decoration-none fs-7"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                <polyline points="22,6 12,13 2,6"></polyline>
              </svg>
              hello@RSHOLIDAYS.in
            </a>
            <a
              href="https://www.RSHOLIDAYS.in"
              target="_blank"
              rel="noopener noreferrer"
              className="footer-contact-link d-inline-flex align-items-center gap-2 text-decoration-none fs-7"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="2" y1="12" x2="22" y2="12"></line>
                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>
              </svg>
              www.RSHOLIDAYS.in
            </a>
          </div>

          {/* Social Media Links */}
          <div className="d-flex justify-content-center mb-3">
            <div className="d-inline-flex align-items-center gap-3 gap-md-4 py-2 px-4 rounded-pill footer-social-pill">
              <a href="https://www.facebook.com" target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="social-icon d-flex align-items-center justify-content-center text-decoration-none">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path>
                </svg>
              </a>
              <a href="https://www.instagram.com" target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="social-icon d-flex align-items-center justify-content-center text-decoration-none">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
                </svg>
              </a>
              <a href="https://www.linkedin.com" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="social-icon d-flex align-items-center justify-content-center text-decoration-none">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path>
                  <rect x="2" y="9" width="4" height="12"></rect>
                  <circle cx="4" cy="4" r="2"></circle>
                </svg>
              </a>
              <a href="https://www.youtube.com" target="_blank" rel="noopener noreferrer" aria-label="YouTube" className="social-icon d-flex align-items-center justify-content-center text-decoration-none">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33 2.78 2.78 0 0 0 1.94 2c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.33 29 29 0 0 0-.46-5.33z"></path>
                  <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"></polygon>
                </svg>
              </a>
            </div>
          </div>
        </div>

        <hr className="border-secondary opacity-25 my-4" />

        {/* Copyright */}
        <div className="text-center">
          <p className="text-light-gray fs-8 mb-0">
            &copy; {new Date().getFullYear()} RS HOLIDAYS EXPERIENCES PVT LTD, All rights reserved.
          </p>
        </div>
      </div>

      {/* Floating Action Buttons */}
      <div className="fab-container">
        <button
          className="fab-up border-0 text-white rounded-circle d-flex align-items-center justify-content-center shadow"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Scroll to top"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="18 15 12 9 6 15"></polyline>
          </svg>
        </button>
        <a
          href={whatsappHref}
          target={whatsappNumber ? "_blank" : undefined}
          rel={whatsappNumber ? "noopener noreferrer" : undefined}
          className="fab-whatsapp border-0 text-white rounded-circle d-flex align-items-center justify-content-center shadow text-decoration-none"
          aria-label="Contact RS Holidays"
        >
          <svg width="26" height="26" viewBox="0 0 16 16" fill="currentColor">
            <path d="M13.601 2.326A7.854 7.854 0 0 0 7.994 0C3.627 0 .068 3.558.064 7.926c0 1.399.366 2.76 1.057 3.965L0 16l4.204-1.102a7.933 7.933 0 0 0 3.79.965h.004c4.368 0 7.926-3.558 7.93-7.93A7.898 7.898 0 0 0 13.6 2.326zM7.994 14.521a6.573 6.573 0 0 1-3.356-.92l-.24-.144-2.494.654.666-2.433-.156-.251a6.56 6.56 0 0 1-1.007-3.505c0-3.626 2.957-6.584 6.591-6.584a6.56 6.56 0 0 1 4.66 1.931 6.557 6.557 0 0 1 1.928 4.66c-.004 3.639-2.961 6.592-6.592 6.592zm3.615-4.934c-.197-.099-1.17-.578-1.353-.646-.182-.065-.315-.099-.445.099-.133.197-.513.646-.627.775-.114.133-.232.148-.43.05-.197-.1-.836-.308-1.592-.985-.59-.525-.985-1.175-1.103-1.372-.114-.198-.011-.304.088-.403.087-.088.197-.232.296-.346.1-.114.133-.198.198-.33.065-.134.034-.248-.015-.347-.05-.099-.445-1.076-.612-1.47-.16-.389-.323-.335-.445-.34-.114-.007-.247-.007-.38-.007a.729.729 0 0 0-.529.247c-.182.198-.691.677-.691 1.654 0 .977.71 1.916.81 2.049.098.133 1.394 2.132 3.383 2.992.47.205.84.326 1.129.418.475.152.904.129 1.246.08.38-.058 1.171-.48 1.338-.943.164-.464.164-.86.114-.943-.049-.084-.182-.133-.38-.232z"></path>
          </svg>
        </a>
      </div>
    </footer>
  );
};

export default Footer;
