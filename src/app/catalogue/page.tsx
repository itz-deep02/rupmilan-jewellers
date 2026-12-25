import type { Metadata } from "next";
import CatalogueListing from "@/components/catalogue/CatalogueListing";

export const metadata: Metadata = {
  alternates: { canonical: "/catalogue" },
  title: "Catalogue | Rupmilan Jewellers",
  description: "Explore our complete collection of BIS Hallmarked gold, silver & diamond jewellery. 500+ designs across necklaces, earrings, rings, bangles & more.",
};

export default function CataloguePage() {
  return <CatalogueListing page={1} />;
}
