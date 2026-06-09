import type { Metadata, Viewport } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const outfit = Outfit({ subsets: ["latin"], variable: "--font-heading", display: "swap" });

export const viewport: Viewport = {
  themeColor: "#06b6d4",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL("https://aquaxa.in"),
  title: "Aquaxa | Premium Water Park & Family Resort in Deoghar",
  description: "Experience the ultimate summer tropical fun at Aquaxa Water Park & Resort. Book tickets for thrilling slides, relaxing wave pools, and a premium family resort in Deoghar/Jasidih.",
  keywords: "water park, resort, ticket booking, family water park, amusement park, Deoghar, Jasidih, events, resort booking, summer vacation, poolside sunset",
  openGraph: {
    title: "Aquaxa | Premium Water Park & Family Resort",
    description: "Dive Into Ultimate Fun! Slides, Waves, Music & Memories at Aquaxa Water Park.",
    url: "https://aquaxa.in",
    siteName: "Aquaxa Water Park",
    images: [
      {
        url: "/assets/images/hero.png",
        width: 1200,
        height: 630,
        alt: "Aquaxa Water Park Tropical Fun",
      },
    ],
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Aquaxa | Premium Water Park & Family Resort",
    description: "Experience the ultimate summer tropical fun at Aquaxa Water Park.",
    images: ["/assets/images/hero.png"],
  },
  alternates: {
    canonical: "https://aquaxa.in",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const schemaMarkup = {
    "@context": "https://schema.org",
    "@type": ["LocalBusiness", "AmusementPark", "Resort"],
    "name": "Aquaxa Entertainment Private Limited",
    "image": "https://aquaxa.in/assets/images/hero.png",
    "url": "https://aquaxa.in",
    "telephone": "+91 9204523453",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "Village/Town-Jasidih Industrial Area, Road/Street/Lane-62 Mile Manikpur",
      "addressLocality": "Deoghar",
      "addressRegion": "Jharkhand",
      "postalCode": "814142",
      "addressCountry": "IN"
    },
    "geo": {
      "@type": "GeoCoordinates",
      "latitude": 24.531242,
      "longitude": 86.608661
    },
    "priceRange": "₹₹",
    "description": "Premium water park and family resort in Deoghar/Jasidih offering thrilling water slides, wave pools, and luxurious resort stays."
  };

  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaMarkup) }}
        />
      </head>
      <body className={`${inter.variable} ${outfit.variable}`}>
        {children}
        <ToastContainer theme="colored" position="bottom-right" />
      </body>
    </html>
  );
}
