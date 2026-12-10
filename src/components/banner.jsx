import React from "react";
import "../styles/banner.css";

const FEATURE_CARDS = [
  {
    number: "01",
    title: "Unforgettable Mountain Adventures",
    description:
      "Discover untouched valleys, pristine trails, and serene alpine landscapes. Our handcrafted trekking and backpacking tours are designed for thrill-seekers and peaceful nature lovers alike.",
    image: "/images/banner1.png",
    alt: "Scenic Himalayan mountain adventure with RS Holidays",
    reverse: false,
  },
  {
    number: "02",
    title: "Curated Group & Solo Expeditions",
    description:
      "Travel with confidence alongside experienced trip leaders. Enjoy seamless transportation, handpicked stays, and local culture with like-minded fellow explorers.",
    image: "/images/banner2.png",
    alt: "Group travellers on a guided trekking expedition",
    reverse: true,
  },
  {
    number: "03",
    title: "Transparent Pricing & Expert Support",
    description:
      "No hidden costs, flexible multi-currency payments, and 24/7 assistance. Your dream vacation in the mountains or by the beach begins with peace of mind.",
    image: "/images/banner3.png",
    alt: "Serene nature retreat and scenic valley stay",
    reverse: false,
  },
];

function Banner() {
  return (
    <div>
      {/* Upcoming trips banner */}
      <div className="rs-wide-container py-2">
        <div className="p-lg-4 p-2">
          <img
            className="w-100 rounded-4"
            src="/images/upcoming-trips.png"
            alt="Upcoming Trips and Curated Holiday Adventures - RS Holidays"
          />
        </div>
      </div>

      {/* Feature showcase cards */}
      <section className="rs-wide-container feature-cards-section">
        <div className="feature-cards-stack">
          {FEATURE_CARDS.map((card) => (
            <article
              key={card.number}
              className={`feature-showcase-card ${
                card.reverse ? "feature-showcase-card--reverse" : ""
              }`}
            >
              <div className="feature-card-media">
                <img src={card.image} alt={card.alt} loading="lazy" />
              </div>

              <div className="feature-card-body">
                {card.reverse ? (
                  <div className="feature-card-stacked">
                    <span className="feature-card-badge">{card.number}</span>
                    <div className="feature-card-accent-wrap">
                      <span
                        className="feature-card-accent-line"
                        aria-hidden="true"
                      />
                      <div className="feature-card-text">
                        <h2 className="feature-card-title">{card.title}</h2>
                        <p className="feature-card-desc">{card.description}</p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="feature-card-accent-wrap">
                    <span
                      className="feature-card-accent-line"
                      aria-hidden="true"
                    />
                    <div className="feature-card-text">
                      <span className="feature-card-badge">{card.number}</span>
                      <h2 className="feature-card-title">{card.title}</h2>
                      <p className="feature-card-desc">{card.description}</p>
                    </div>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

export default Banner;
