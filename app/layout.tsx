import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans, Playfair_Display } from "next/font/google";
import "bootstrap/dist/css/bootstrap.min.css";

import "./globals.css";
import { CurrencyProvider } from "@/src/context/CurrencyContext";
import { AuthProvider } from "@/src/context/AuthContext";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  display: "swap",
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "RS Holidays",
    template: "%s | RS Holidays",
  },
  icons: {
    icon: '/images/RS-logo.png',
  },
  description:
    "Plan your perfect vacation with RS Holidays. Explore curated holiday packages, trekking adventures, weekend getaways, and international trips across India and beyond.",
  keywords: [
    "RS Holidays",
    "Holiday packages India",
    "Trekking in Himachal",
    "Ladakh tour packages",
    "Weekend getaways from Delhi",
    "Kashmir tour packages",
    "Adventure trips",
    "Travel agency India",
    "Curated tour itineraries",
  ],
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://rsholidays.com"),
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "RS Holidays",
    description:
      "Plan your perfect vacation with RS Holidays. Explore curated holiday packages, trekking adventures, and memorable travel experiences.",
    url: "/",
    siteName: "RS Holidays",
    images: [
      {
        url: "/images/banner-bg.png",
        width: 1200,
        height: 630,
        alt: "RS Holidays - Curated Travel Packages",
      },
    ],
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "RS Holidays",
    description:
      "Plan your perfect vacation with RS Holidays. Explore curated holiday packages, trekking adventures, and memorable travel experiences.",
    images: ["/images/banner-bg.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "TravelAgency",
  name: "RS Holidays",
  url: "https://rsholidays.com",
  logo: "https://rsholidays.com/images/RS-logo.png",
  image: "https://rsholidays.com/images/banner-bg.png",
  description:
    "Curated holiday packages, mountain expeditions, weekend getaways, and domestic & international tour packages.",
  telephone: "+91-9876543210",
  priceRange: "₹₹",
  address: {
    "@type": "PostalAddress",
    addressCountry: "IN",
  },
  sameAs: [
    "https://facebook.com/rsholidays",
    "https://instagram.com/rsholidays",
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${plusJakarta.variable} ${playfair.variable} h-full antialiased`}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData),
          }}
        />
      </head>

      <body className="min-h-full flex flex-col">
        <AuthProvider>
          <CurrencyProvider>
            {children}
          </CurrencyProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
