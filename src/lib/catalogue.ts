import categories from "@/data/categories.json";
import { getAllProducts } from "@/lib/products";
import type { ExtendedProduct } from "@/types";

export const PER_PAGE = 24;
export const BASE_URL = "https://www.rupmilanjewellers.com";

export interface CategoryLink {
  slug: string;
  name: string;
  jewelleryType: string;
  count: number;
}

interface CategoryCopy {
  heading: [string, string];
  title: string;
  description: string;
  intro: string;
}

// Words shown on (and sent to Google for) each category page.
const COPY: Record<string, CategoryCopy> = {
  necklace: {
    heading: ["Gold", "Necklaces"],
    title: "Gold Necklaces & Gol Haar in Champa | Rupmilan Jewellers",
    description:
      "BIS Hallmarked gold necklaces and gol haar at Rupmilan Jewellers, Champa. See every design with weight and carat, and ask today's price on WhatsApp.",
    intro:
      "BIS Hallmarked gold necklaces and gol haar, from light daily-wear pieces to bridal designs. See the weight and carat of every piece, then ask today's price on WhatsApp or visit our showroom in Champa.",
  },
  bangle: {
    heading: ["Gold", "Bangles"],
    title: "Gold Bangles, Kangan & Kada in Champa | Rupmilan Jewellers",
    description:
      "BIS Hallmarked gold bangles, kangan and kada at Rupmilan Jewellers, Champa. See every design with weight and carat, and ask today's price on WhatsApp.",
    intro:
      "BIS Hallmarked gold bangles, kangan and kada in plain, nakshi and meenakari work. See the weight and carat of every pair, then ask today's price on WhatsApp or visit our showroom in Champa.",
  },
};

export function getCategoryCopy(link: CategoryLink): CategoryCopy {
  return (
    COPY[link.jewelleryType] ?? {
      heading: ["Our", link.name],
      title: `${link.name} in Champa | Rupmilan Jewellers`,
      description: `${link.name} at Rupmilan Jewellers, Champa. See every design with weight and carat, and ask today's price on WhatsApp.`,
      intro: `Explore our ${link.name.toLowerCase()} collection. See the weight and carat of every piece, then ask today's price on WhatsApp or visit our showroom in Champa.`,
    }
  );
}

/** Categories that actually have products, in the order of categories.json. */
export function getCategoryLinks(): CategoryLink[] {
  const products = getAllProducts();
  return categories
    .map((c) => ({
      slug: c.slug,
      name: c.name,
      jewelleryType: c.jewelleryType,
      count: products.filter((p) => p.jewelleryType === c.jewelleryType).length,
    }))
    .filter((c) => c.count > 0);
}

export function getCategoryProducts(jewelleryType: string): ExtendedProduct[] {
  return getAllProducts().filter((p) => p.jewelleryType === jewelleryType);
}

export const pageCount = (total: number) => Math.max(1, Math.ceil(total / PER_PAGE));

export const productUrl = (p: ExtendedProduct) =>
  `${BASE_URL}/${p.jewelleryType}/${p.slug}/${p.tagNumber.replace("#", "")}`;
