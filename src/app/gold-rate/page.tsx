import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import DecorativeOrbs from "@/components/layout/DecorativeOrbs";
import Footer from "@/components/layout/Footer";
import MobileBottomNav from "@/components/layout/MobileBottomNav";
import WhatsAppButton from "@/components/WhatsAppButton";
import RateBoard from "@/components/rates/RateBoard";
import { ASK_RATE_URL, RATE_PAGE_PATH, formatRupees, rates } from "@/lib/rates";


const rateOf = (id: string) => {
  const item = rates.items.find((entry) => entry.id === id);
  return item ? formatRupees(item.rate) : null;
};
const shareTitle =
  rates.available && rateOf("gold22k")
    ? `Aaj ka Bhav, ${rates.date}: Gold 22K ${rateOf("gold22k")}`
    : "Aaj ka Bhav: Gold & Silver Rate Today";
const shareDescription = rates.available
  ? `24K ${rateOf("gold24k")} · 20K ${rateOf("gold20k")} · 18K ${rateOf("gold18k")} · Silver ${rateOf("silver")} (per 10 gm). Tap for the latest rate from Rupmilan Jewellers, Champa.`
  : "Tap for the latest gold and silver rate from Rupmilan Jewellers, Sarafa Bazar, Champa.";
// The ?v= part changes with every rate update, so apps fetch the new picture.
const shareImage = `${RATE_PAGE_PATH}/share-card?v=${encodeURIComponent(
  `${rates.date}-${rates.time}`.replace(/[^0-9a-zA-Z]+/g, "")
)}`;

export const metadata: Metadata = {
  alternates: { canonical: RATE_PAGE_PATH },
  title: "Gold & Silver Rate Today in Champa | Rupmilan Jewellers",
  description:
    "Today's gold rate in Champa for 24K, 22K, 20K and 18K, and silver rate per 10 gm, from Rupmilan Jewellers, Sarafa Bazar.",
  // What WhatsApp / Facebook show when this link is shared: today's rate itself.
  openGraph: {
    siteName: "Rupmilan Jewellers",
    type: "website",
    locale: "en_IN",
    url: RATE_PAGE_PATH,
    title: shareTitle,
    description: shareDescription,
    images: [{ url: shareImage, width: 1200, height: 630, alt: shareTitle }],
  },
  twitter: {
    card: "summary_large_image",
    title: shareTitle,
    description: shareDescription,
    images: [shareImage],
  },
};

export default function GoldRatePage() {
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
