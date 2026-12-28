import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import DecorativeOrbs from "@/components/layout/DecorativeOrbs";
import Footer from "@/components/layout/Footer";
import MobileBottomNav from "@/components/layout/MobileBottomNav";
import WhatsAppButton from "@/components/WhatsAppButton";
import WelcomeHero from "@/components/home/WelcomeHero";
import HeroCarousel from "@/components/home/HeroCarousel";
import StatsSection from "@/components/home/StatsSection";
import RateStrip from "@/components/rates/RateStrip";
import CollectionsSection from "@/components/home/CollectionsSection";
import CategorySection from "@/components/home/CategorySection";
import BestsellersSection from "@/components/home/BestsellersSection";
import TrendingSection from "@/components/home/TrendingSection";
import NewLaunchesSection from "@/components/home/NewLaunchesSection";
import GoldProductsSection from "@/components/home/GoldProductsSection";
import SilverProductsSection from "@/components/home/SilverProductsSection";
import RupmilanWorldSection from "@/components/home/RupmilanWorldSection";
import CustomerStories from "@/components/home/CustomerStories";

import heroSlides from "@/data/hero-slides.json";
import stats from "@/data/stats.json";
import collections from "@/data/collections.json";
import categories from "@/data/categories.json";
import { getAllProducts } from "@/lib/products";
import { getCategoryLinks } from "@/lib/catalogue";
import testimonials from "@/data/testimonials.json";
import { rates } from "@/lib/rates";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  title: "Rupmilan Jewellers Champa | Gold & Silver Since 1988",
  description:
    "Sharda Prasad Bitawan Sao Rupmilan Jewellers, Sarafa Bazar, Champa. BIS Hallmarked gold, silver & diamond jewellery since 1988.",
  openGraph: {
    title: "Rupmilan Jewellers | Premium Hallmarked Jewellery",
    description: "Trusted since 1988. Explore bridal, daily wear, festive & heritage jewellery collections.",
    type: "website",
    images: [
      {
        url: "/share-card/brand",
        width: 1200,
        height: 630,
        alt: "Rupmilan Jewellers - Exquisite Craftsmanship Since 1988",
      },
    ],
  },
};

// Tells Google which site name to show above our results (homepage only)
const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Rupmilan Jewellers",
  alternateName: ["Sharda Prasad Bitawan Sao Rupmilan Jewellers", "rupmilanjewellers.com"],
  url: "https://www.rupmilanjewellers.com/",
};

export default function Home() {
  const typedProducts = getAllProducts();
  const bestsellers = typedProducts.filter((p) => p.badge === "Bestseller");
  const trending = typedProducts.filter((p) => p.badge === "Trending");
  const newLaunches = typedProducts.filter((p) => p.badge === "New");
  const goldProducts = typedProducts.filter((p) => p.metalType === "gold");
  const silverProducts = typedProducts.filter((p) => p.metalType === "silver");

  // Only show categories that have products, so no card opens an empty page
  // The count under each name is the real number of products on the site
  const liveCounts = new Map(getCategoryLinks().map((c) => [c.slug, c.count]));
  const filledCategories = categories
    .filter((c) => liveCounts.has(c.slug))
    .map((c) => ({ ...c, productCount: liveCounts.get(c.slug)! }));
  const filledCollections = collections.filter((c) => typedProducts.some((p) => p.collection === c.slug));

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
      />
      <Navbar />
      <DecorativeOrbs />

      <main className="min-h-screen pb-20 md:pb-0">
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
          <RateStrip rates={rates} />
          <WelcomeHero />
          <HeroCarousel slides={heroSlides} />
          <StatsSection stats={stats} />
          <CollectionsSection collections={filledCollections} />
          <CategorySection categories={filledCategories} />
          {bestsellers.length > 0 && <BestsellersSection products={bestsellers} />}
          {trending.length > 0 && <TrendingSection products={trending} />}
          {newLaunches.length > 0 && <NewLaunchesSection products={newLaunches} />}
          {goldProducts.length > 0 && <GoldProductsSection products={goldProducts} />}
          {silverProducts.length > 0 && <SilverProductsSection products={silverProducts} />}
          <RupmilanWorldSection />
          <CustomerStories testimonials={testimonials} />
        </div>
      </main>

      <Footer />
      <WhatsAppButton />
      <MobileBottomNav />
    </>
  );
}
