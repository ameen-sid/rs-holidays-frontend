'use client'

import React from "react";
import "@/src/styles/about-us.css";

const AboutUs = () => {
  React.useEffect(() => {
    document.title = "About Us | RS Holidays - Curated Travel Experiences";
  }, []);

  const highlights = [
    {
      title: "Expert Planning",
      description:
        "Carefully designed itineraries crafted by experienced travel professionals.",
      theme: "red",
      svg: (
        <svg
          width="26"
          height="26"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="10" />
          <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
        </svg>
      ),
    },
    {
      title: "Trusted Service",
      description:
        "Reliable support before, during and after your trip.",
      theme: "blue",
      svg: (
        <svg
          width="26"
          height="26"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      ),
    },
    {
      title: "Great Experiences",
      description:
        "Handpicked experiences that bring your journey to life.",
      theme: "red",
      svg: (
        <svg
          width="26"
          height="26"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="4" y="7" width="16" height="13" rx="2" />
          <path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" />
          <path d="M9 7v13" />
          <path d="M15 7v13" />
        </svg>
      ),
    },
    {
      title: "Memorable Journeys",
      description:
        "We help you create stories and memories you'll always cherish.",
      theme: "blue",
      svg: (
        <svg
          width="26"
          height="26"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
        </svg>
      ),
    },
  ];

  return (
    <main className="about-page">
      {/* =========================
          HERO SECTION
      ========================= */}
      <section className="about-hero">
        {/* Background Decorations */}
        <div className="about-bg-red-shape"></div>
        <div className="about-bg-blue-shape"></div>

        <div className="about-dots about-dots-right">
          {Array.from({ length: 24 }).map((_, index) => (
            <span key={index}></span>
          ))}
        </div>

        <div className="container position-relative about-container">
          <div className="row align-items-center g-5">
            {/* LEFT CONTENT */}
            <div className="col-lg-5">
              <div className="about-copy">
                <div className="about-eyebrow">
                  <span className="about-eyebrow-line"></span>
                  ABOUT RS HOLIDAYS
                </div>

                <h1 className="about-title">
                  Travel With
                  <span className="about-title-red"> Purpose.</span>
                  <br />
                  Explore With Us.
                </h1>

                <p className="about-description">
                  At RS Holidays, we believe travel is more than just visiting
                  new places — it&apos;s about creating experiences, discovering
                  cultures and building memories that last a lifetime.
                </p>
              </div>
            </div>

            {/* RIGHT COLLAGE */}
            <div className="col-lg-7">
              <div className="about-visual">
                {/* dotted flying path */}
                <div className="about-flight-decoration">
                  <div className="about-flight-line"></div>
                  <svg
                    width="32"
                    height="32"
                    viewBox="0 0 24 24"
                    fill="#ffffff"
                    aria-hidden="true"
                    style={{
                      position: "absolute",
                      right: 0,
                      top: "2px",
                      transform: "rotate(20deg)",
                    }}
                  >
                    <path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" />
                  </svg>
                </div>

                {/* MAIN IMAGE */}
                <div className="about-main-image">
                  <img
                    src="https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1400&q=90"
                    alt="Traveller enjoying scenic mountain summit view with RS Holidays"
                  />

                  <div className="about-main-image-overlay"></div>
                </div>

                {/* SMALL IMAGE 1 */}
                <div className="about-floating-image about-floating-one">
                  <img
                    src="https://images.unsplash.com/photo-1528181304800-259b08848526?auto=format&fit=crop&w=700&q=90"
                    alt="Hot air balloon expedition over majestic landscape"
                    loading="lazy"
                  />
                </div>

                {/* SMALL IMAGE 2 */}
                <div className="about-floating-image about-floating-two">
                  <img
                    src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=700&q=90"
                    alt="Luxury tropical beach and holiday resort destination"
                    loading="lazy"
                  />
                </div>

                {/* circle decoration */}
                <div className="about-circle-decoration"></div>
              </div>
            </div>
          </div>

          {/* =========================
              BOTTOM FEATURES
          ========================= */}
          <div className="about-features">
            <div className="row g-0">
              {highlights.map((item, index) => (
                <div
                  className="col-sm-6 col-lg-3"
                  key={item.title}
                >
                  <div
                    className={`about-feature-item ${index !== highlights.length - 1
                      ? "about-feature-bordered"
                      : ""
                      }`}
                  >
                    <div
                      className={`about-feature-icon ${item.theme}`}
                    >
                      {item.svg}
                    </div>

                    <div className="about-feature-content">
                      <h3>{item.title}</h3>

                      <p>{item.description}</p>

                      <span
                        className={`about-feature-line ${item.theme}`}
                      ></span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};

export default AboutUs;