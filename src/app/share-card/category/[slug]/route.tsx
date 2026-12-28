import { getCategoryCopy, getCategoryLinks, getCategoryProducts } from "@/lib/catalogue";
import { CollectionCard, logoSrc, productPhoto, renderCard, type CardPhoto } from "@/lib/share-card";

// Picture shown when a category link (necklaces, bangles...) is shared on WhatsApp.
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return getCategoryLinks().map((link) => ({ slug: link.slug }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const link = getCategoryLinks().find((c) => c.slug === slug);
  if (!link) return new Response("Not found", { status: 404 });

  const photos = (
    await Promise.all(
      getCategoryProducts(link.jewelleryType)
        .slice(0, 3)
        .map((p) => productPhoto(p.image, 200, 400))
    )
  ).filter(Boolean) as CardPhoto[];

  return renderCard(
    <CollectionCard
      logo={await logoSrc()}
      eyebrow="Explore our"
      title={getCategoryCopy(link).heading.join(" ")}
      subtitle={link.count >= 6 ? `${link.count} DESIGNS  ·  BIS HALLMARKED` : "BIS HALLMARKED  ·  SINCE 1988"}
      photos={photos}
    />
  );
}
