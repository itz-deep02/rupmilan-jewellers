import type { Metadata } from "next";
import { redirect } from "next/navigation";
import categories from "@/data/categories.json";
import collections from "@/data/collections.json";
import CatalogueListing from "@/components/catalogue/CatalogueListing";
import { getCategoryCopy, getCategoryLinks } from "@/lib/catalogue";

// Allow routes not returned by generateStaticParams to be rendered on demand
export const dynamicParams = true;

interface CategoryPageProps {
  params: Promise<{ category: string }>;
}

export async function generateStaticParams() {
  const { getAllProducts } = await import("@/lib/products");
  const products = getAllProducts();
  const jewelleryTypes = [...new Set(products.map((p) => p.jewelleryType))];
  const categorySlugs = categories.map((c) => c.slug);
  const collectionSlugs = collections.map((c) => c.slug);
  const allSlugs = [...new Set([...categorySlugs, ...collectionSlugs, ...jewelleryTypes])];
  return allSlugs.map((slug) => ({ category: slug }));
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { category } = await params;
  const link = getCategoryLinks().find((c) => c.slug === category);
  if (!link) return {};
  const copy = getCategoryCopy(link);
  return {
    alternates: { canonical: `/catalogue/${link.slug}` },
    title: copy.title,
    description: copy.description,
    openGraph: {
      title: copy.title,
      description: copy.description,
      url: `/catalogue/${link.slug}`,
      // Photo shown when the link is shared on WhatsApp, Facebook etc.
      images: [{ url: `/share-card/category/${link.slug}`, width: 1200, height: 630, alt: `${copy.heading.join(" ")} at Rupmilan Jewellers` }],
    },
  };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { category } = await params;

  // A category that has products gets its own real page
  const links = getCategoryLinks();
  const link = links.find((c) => c.slug === category);
  if (link) return <CatalogueListing category={link} page={1} />;

  // "bangle" -> "/catalogue/bangles"
  const byType = links.find((c) => c.jewelleryType === category);
  if (byType) redirect(`/catalogue/${byType.slug}`);

  // Collection slug → ?collection=
  const col = collections.find((c) => c.slug === category);
  if (col) redirect(`/catalogue?collection=${category}`);

  // Category without products yet → ?type= (shows the empty state)
  const cat = categories.find((c) => c.slug === category);
  if (cat) redirect(`/catalogue?type=${cat.jewelleryType}`);

  // Fallback: treat as jewelleryType directly
  redirect(`/catalogue?type=${category}`);
}
