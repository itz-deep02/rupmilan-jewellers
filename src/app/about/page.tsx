import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import DecorativeOrbs from "@/components/layout/DecorativeOrbs";
import Footer from "@/components/layout/Footer";
import MobileBottomNav from "@/components/layout/MobileBottomNav";
import WhatsAppButton from "@/components/WhatsAppButton";
import AboutHero from "@/components/about/AboutHero";
import StorySection from "@/components/about/StorySection";
import JourneyTimeline from "@/components/about/JourneyTimeline";
import ShowroomGallery from "@/components/about/ShowroomGallery";
import OfferingsSection from "@/components/about/OfferingsSection";
import CraftsmanshipSection from "@/components/about/CraftsmanshipSection";
import WhyChooseUs from "@/components/about/WhyChooseUs";
import OurPromise from "@/components/about/OurPromise";

export const metadata: Metadata = {
  alternates: { canonical: "/about" },
  title: "About Rupmilan Jewellers | Champa Jewellers Since 1988",
  description: "Sharda Prasad Bitawan Sao Rupmilan Jewellers is a family jewellery shop in Sarafa Bazar, Champa, serving families since 1988.",
};

export default function AboutPage() {
  return (
    <>
      <Navbar />
      <DecorativeOrbs />
      <main className="min-h-screen pb-20 md:pb-0">
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-12 sm:pb-16">
          <AboutHero />
          <StorySection />
          <JourneyTimeline />
          <OfferingsSection />
          <CraftsmanshipSection />
          <ShowroomGallery />
          <WhyChooseUs />
          <OurPromise />
        </div>
      </main>
      <Footer />
      <WhatsAppButton />
      <MobileBottomNav />
    </>
  );
}
