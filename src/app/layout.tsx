import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { LoanProvider } from "@/components/LoanModal";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const playfair = Playfair_Display({ variable: "--font-playfair", subsets: ["latin"], weight: "500" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Greha: Property and home loans, under one roof",
  description: "Buy, rent and finance your home. Curated properties and home loans from one trusted desk.",
  openGraph: { siteName: "Greha", type: "website", locale: "en_IN" },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <body>
        <LoanProvider>
          <Header />
          <main>{children}</main>
          <Footer />
        </LoanProvider>
        <Analytics />
      </body>
    </html>
  );
}
