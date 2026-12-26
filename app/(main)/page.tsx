import React from "react";
import LiveCategoryCarousel from "../../src/components/live-category-carousel";
import Banner from "../../src/components/banner";
import WhyChooseUse from "../../src/components/why-choose-us";
import HomeContactCard from "../../src/components/home-contact-card";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Curated Holiday Packages & Adventure Trips in India | RS Holidays",
  description:
    "Discover curated travel experiences with RS Holidays. From high-altitude Himalayan treks in Himachal & Ladakh to relaxing getaways in Kerala, Rajasthan, and Meghalaya.",
  keywords: [
    "Holiday packages India",
    "Himachal trek packages",
    "Ladakh tour",
    "Kerala tour packages",
    "Rajasthan holiday packages",
    "Meghalaya backpacking",
    "RS Holidays",
  ],
};

const Home = () => {
  return (
    <div className="position-relative">
      <h1 className="visually-hidden">
        RS Holidays - Curated Holiday Packages & Adventure Trips in India
      </h1>
      <div className="">
        <LiveCategoryCarousel
          fallbackTrips={[]}
          category="domestic"
          bannerTitle="Domestic Escapes"
          bannerSubtitle="Explore breathtaking destinations within India"
          bannerVideo="/videos/waterfall.mp4"
          bannerClass="india-trips-banner"
          currencySymbol="₹"
        />

      </div>
      <Banner />
      <div>
        <LiveCategoryCarousel
          fallbackTrips={[]}
          category="international"
          bannerTitle="International Trips"
          bannerSubtitle="Discover the World Beyond Borders"
          bannerVideo="/videos/international-trips-bg.mp4"
          bannerClass="international-trips-banner"
          currencySymbol="₹"
          autoScrollSpeed={4000}
        />
      </div>
      <WhyChooseUse />
      <HomeContactCard />
    </div>
  );
};

export default Home;
