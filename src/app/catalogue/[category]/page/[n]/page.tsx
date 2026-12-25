import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import CatalogueListing from "@/components/catalogue/CatalogueListing";
import { getCategoryCopy, getCategoryLinks, pageCount } from "@/lib/catalogue";

// Page 2, 3 ... of one category.
export const dynamicParams = false;

interface Props {
  params: Promise<{ category: string; n: string }>;
}

export function generateStaticParams() {
  return getCategoryLinks().flatMap((c) =>
    Array.from({ length: Math.max(0, pageCount(c.count) - 1) }, (_, i) => ({ category: c.slug, n: String(i + 2) }))
  );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category, n } = await params;
  const link = getCategoryLinks().find((c) => c.slug === category);
  if (!link) return {};
  const copy = getCategoryCopy(link);
  return {
    alternates: { canonical: `/catalogue/${link.slug}/page/${n}` },
    title: copy.title.replace(" | ", ` – Page ${n} | `),
    description: copy.description,
  };
}

export default async function CategoryPageN({ params }: Props) {
  const { category, n } = await params;
  const link = getCategoryLinks().find((c) => c.slug === category);
  if (!link) notFound();
  const page = Number(n);
  if (page === 1) redirect(`/catalogue/${link.slug}`);
  if (!Number.isInteger(page) || page < 1 || page > pageCount(link.count)) notFound();
  return <CatalogueListing category={link} page={page} />;
}
