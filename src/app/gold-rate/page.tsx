import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import DecorativeOrbs from "@/components/layout/DecorativeOrbs";
import Footer from "@/components/layout/Footer";
import MobileBottomNav from "@/components/layout/MobileBottomNav";
import WhatsAppButton from "@/components/WhatsAppButton";
import RateBoard from "@/components/rates/RateBoard";
import { ASK_RATE_URL, RATE_PAGE_PATH } from "@/lib/rates";
import { getRates } from "@/lib/rate-source";

// Rebuild this page every 5 minutes; the rate itself is re-read about once an hour.
export const revalidate = 300;

export const metadata: Metadata = {
  alternates: { canonical: RATE_PAGE_PATH },
  title: "Today's Gold & Silver Rate in Champa | Rupmilan Jewellers",
  description:
    "Today's gold rate (24K, 22K, 20K, 18K) and silver rate per 10 gm at Rupmilan Jewellers, Sarafa Bazar, Champa, Chhattisgarh. Updated through the day.",
};

export default async function GoldRatePage() {
  const rates = await getRates();

  return (
    <>
      <Navbar />
      <DecorativeOrbs />
      <main className="min-h-screen pb-20 md:pb-0">
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 pb-12 sm:pb-16">
          <div className="text-center mb-8 sm:mb-10">
            <p className="text-brand-gold-light text-xs sm:text-sm font-sans font-medium tracking-[0.3em] uppercase mb-3">
              Aaj Ka Bhav
            </p>
            <h1 className="luxury-heading text-3xl sm:text-4xl lg:text-5xl font-normal text-brand-heading leading-tight">
              Today&apos;s Gold &amp; Silver <span className="text-brand-gold">Rate</span>
            </h1>
            <p className="text-brand-body text-sm sm:text-base font-sans max-w-lg mx-auto leading-relaxed mt-3">
              Rupmilan Jewellers, Sarafa Bazar, Champa
            </p>
          </div>

          <RateBoard rates={rates} />

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 mt-8 sm:mt-10">
            <Link
              href="/catalogue"
              className="inline-flex items-center justify-center px-7 py-3 bg-brand-gold hover:bg-gold-600 text-white font-sans font-medium text-sm sm:text-base rounded-full transition-colors duration-200"
            >
              View Catalogue
            </Link>
            <a
              href={ASK_RATE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center px-7 py-3 bg-ivory-100 border border-[rgba(160,115,42,0.30)] text-brand-heading font-sans font-medium text-sm sm:text-base rounded-full hover:border-brand-gold/60 transition-colors duration-200"
            >
              Ask on WhatsApp
            </a>
          </div>
        </div>
      </main>
      <Footer />
      <WhatsAppButton />
      <MobileBottomNav />
    </>
  );
}
