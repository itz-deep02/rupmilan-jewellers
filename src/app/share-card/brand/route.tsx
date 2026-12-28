import { getAllProducts } from "@/lib/products";
import { CollectionCard, logoSrc, productPhoto, renderCard, type CardPhoto } from "@/lib/share-card";

// Picture shown when the home page (or any general page) is shared on WhatsApp.
export const dynamic = "force-static";

export async function GET() {
  const products = getAllProducts();
  // One necklace, one bangle, one more necklace: the shop's two main lines.
  const necklaces = products.filter((p) => p.jewelleryType === "necklace");
  const bangles = products.filter((p) => p.jewelleryType === "bangle");
  const picks = [necklaces[0], bangles[0] ?? necklaces[2], necklaces[1]].filter(Boolean);

  const photos = (
    await Promise.all(picks.map((p) => productPhoto(p.image, 200, 400)))
  ).filter(Boolean) as CardPhoto[];

  return renderCard(
    <CollectionCard
      logo={await logoSrc()}
      eyebrow="Gold & silver jewellery"
      title="Trusted Since 1988"
      subtitle="BIS HALLMARKED  ·  CHAMPA, C.G."
      photos={photos}
    />
  );
}
