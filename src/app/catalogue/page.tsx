import type { Metadata } from "next";
import CatalogueListing from "@/components/catalogue/CatalogueListing";

export const metadata: Metadata = {
  alternates: { canonical: "/catalogue" },
  title: "Gold Necklaces & Bangles in Champa | Rupmilan Jewellers",
  description: "See gold necklace, gol haar and bangle designs with photos, weight and carat. Ask today's price on WhatsApp or visit us in Champa.",
};

export default function CataloguePage() {
  return <CatalogueListing page={1} />;
}
