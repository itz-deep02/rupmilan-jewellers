import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import CatalogueListing from "@/components/catalogue/CatalogueListing";
import { getAllProducts } from "@/lib/products";
import { pageCount } from "@/lib/catalogue";

// Page 2, 3 ... of the full catalogue. Each has its own address so search
// engines can follow the "Load more" link (they do not click buttons).
export const dynamicParams = false;

interface Props {
  params: Promise<{ n: string }>;
}

export function generateStaticParams() {
  const pages = pageCount(getAllProducts().length);
  return Array.from({ length: Math.max(0, pages - 1) }, (_, i) => ({ n: String(i + 2) }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { n } = await params;
  return {
    alternates: { canonical: `/catalogue/page/${n}` },
    title: `Catalogue – Page ${n} | Rupmilan Jewellers`,
    description: "Explore our complete collection of BIS Hallmarked gold jewellery at Rupmilan Jewellers, Champa.",
  };
}

export default async function CataloguePageN({ params }: Props) {
  const { n } = await params;
  const page = Number(n);
  if (page === 1) redirect("/catalogue");
  if (!Number.isInteger(page) || page < 1 || page > pageCount(getAllProducts().length)) notFound();
  return <CatalogueListing page={page} />;
}
