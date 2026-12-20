import type { Metadata } from "next";
import { Inter, Montserrat } from "next/font/google";
import "./globals.css";
import Navbar from "./components/Navbar";
import GoogleAnalytics from '@/components/GoogleAnalytics';
import RouteChangeListener from '@/components/RouteChangeListener';

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: "700",
  variable: "--font-montserrat",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.aliguliyev.com"),
  title: {
    default: "Ali Guliyev | Data Analytics & Applied Data Science",
    template: "%s | Ali Guliyev",
  },
  description: "Munich-based data analytics portfolio: SQL, BigQuery and dashboard work at MediaMarktSaturn, a transport demand project, and an M.Sc. in Mathematics in Data Science at TUM.",
  alternates: {
    canonical: "/",
  },
  keywords: [
    "Ali Guliyev",
    "Data Science",
    "Risk Analytics",
    "Catastrophe Modelling",
    "NatCat",
    "Probabilistic Modelling",
    "Statistics",
    "Machine Learning",
    "Python Developer",
    "Hackathon Winner",
    "Munich",
    "Ingolstadt",
    "Germany",
    "Catholic University of Eichstätt-Ingolstadt",
    "Technical University of Munich",
    "Leibniz Supercomputing Centre",
    "Portfolio"
  ],
  authors: [{ name: "Ali Guliyev" }],
  creator: "Ali Guliyev",
  publisher: "Ali Guliyev",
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
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://www.aliguliyev.com",
    title: "Ali Guliyev | Data Analytics & Applied Data Science",
    description: "Munich-based data analytics portfolio: SQL, BigQuery and dashboard work at MediaMarktSaturn, a transport demand project, and an M.Sc. in Mathematics in Data Science at TUM.",
    siteName: "Ali Guliyev Portfolio",
    images: [
      {
        url: "/assets/og-banner.jpg",
        width: 1200,
        height: 630,
        alt: "Ali Guliyev - Data Science & Machine Learning",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Ali Guliyev | Data Analytics & Applied Data Science",
    description: "Munich-based data analytics portfolio: SQL, BigQuery and dashboard work at MediaMarktSaturn, a transport demand project, and an M.Sc. in Mathematics in Data Science at TUM.",
    images: ["/assets/og-banner.jpg"],
  },
  category: "Technology",
  // Set GOOGLE_SITE_VERIFICATION in the Vercel project env vars to verify
  // ownership in Google Search Console. No code change needed.
  verification: process.env.GOOGLE_SITE_VERIFICATION
    ? { google: process.env.GOOGLE_SITE_VERIFICATION }
    : undefined,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${montserrat.variable}`}>
      <body className="bg-gray-900 text-white min-h-screen">
        {/* Initialize GA4 analytics */}
        <GoogleAnalytics />
        {/* Track route changes automatically */}
        <RouteChangeListener />
        <Navbar />
        {children}
      </body>
    </html>
  );
}
