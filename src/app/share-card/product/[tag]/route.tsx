import { getAllProducts } from "@/lib/products";
import {
  Frame,
  GOLD_SOFT,
  NAVY_SOFT,
  PhotoTile,
  SILVER,
  ShopName,
  cardRoot,
  logoSrc,
  productPhoto,
  renderCard,
} from "@/lib/share-card";

// Picture shown when a single product link is shared on WhatsApp:
// the product photo with its name, carat, weight and tag number.
export const dynamic = "force-static";
export const dynamicParams = false;

const tagOf = (tagNumber: string) => tagNumber.replace("#", "");

export function generateStaticParams() {
  return getAllProducts().map((p) => ({ tag: tagOf(p.tagNumber) }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ tag: string }> }) {
  const { tag } = await params;
  const product = getAllProducts().find((p) => tagOf(p.tagNumber) === tag);
  if (!product) return new Response("Not found", { status: 404 });

  const [photo, logo] = await Promise.all([productPhoto(product.image, 470, 534), logoSrc()]);
  const metal = product.metalType ? product.metalType.toUpperCase() : "";
  const chips = [
    [product.carat, metal].filter(Boolean).join(" "),
    product.weight ? product.weight.replace(/g$/i, " g") : "",
    `TAG ${tagOf(product.tagNumber)}`,
  ].filter(Boolean);
  const kind = [product.subcategory, product.category]
    .filter((word, index, all) => word && all.indexOf(word) === index)
    .join(" · ");

  return renderCard(
    <div style={cardRoot}>
      <Frame />
      <div style={{ display: "flex", alignItems: "center", paddingLeft: 48 }}>
        {photo && <PhotoTile photo={photo} width={470} height={534} />}
      </div>
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "0 58px 0 44px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <ShopName size={44} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logo} width={120} height={120} alt="" style={{ marginRight: -14 }} />
        </div>
        <div style={{ height: 2, background: GOLD_SOFT, opacity: 0.6, margin: "10px 0 22px" }} />
        <div style={{ fontFamily: "Cormorant", fontSize: 32, color: SILVER }}>{kind}</div>
        <div style={{ fontFamily: "Playfair", fontSize: 54, color: "#fff", lineHeight: 1.14 }}>
          {product.name}
        </div>
        <div style={{ display: "flex", gap: 12, marginTop: 24 }}>
          {chips.map((chip) => (
            <div
              key={chip}
              style={{
                display: "flex",
                fontSize: 25,
                letterSpacing: 1.5,
                color: "#f3dfa2",
                background: NAVY_SOFT,
                border: `2px solid ${GOLD_SOFT}`,
                borderRadius: 999,
                padding: "5px 18px",
              }}
            >
              {chip}
            </div>
          ))}
        </div>
        <div style={{ fontSize: 20, letterSpacing: 2.5, color: SILVER, marginTop: 26 }}>
          BIS HALLMARKED  ·  SARAFA BAZAR, CHAMPA
        </div>
      </div>
    </div>
  );
}
