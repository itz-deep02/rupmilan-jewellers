// Shared pieces for the pictures WhatsApp / Facebook show when a link is shared.
// Every card is 1200 x 630, in the fixed Rupmilan look: dark navy, gold, silver.
import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import type { ReactElement } from "react";
import transparentImages from "@/data/image-transparent.json";

export const NAVY = "#050216";
export const NAVY_SOFT = "#17133a";
export const GOLD = "#e9c46a";
export const GOLD_SOFT = "#c9a24a";
export const SILVER = "#d9dce3";

export const CARD_WIDTH = 1200;
export const CARD_HEIGHT = 630;

const TRANSPARENT = new Set<string>(transparentImages as string[]);
const file = (...parts: string[]) => readFile(path.join(process.cwd(), ...parts));

/** The swan logo, ready to drop into an <img>. */
export async function logoSrc(): Promise<string> {
  const logo = await file("public/icon.png");
  return `data:image/png;base64,${logo.toString("base64")}`;
}

export interface CardPhoto {
  src: string;
  /** Cut-out photo (no background): it sits straight on the navy card. */
  cutout: boolean;
}

/** A product photo from /public, resized for the card. Null if the file is missing. */
export async function productPhoto(
  publicPath: string | undefined,
  width: number,
  height: number
): Promise<CardPhoto | null> {
  if (!publicPath) return null;
  try {
    const cutout = TRANSPARENT.has(publicPath);
    const clear = { r: 0, g: 0, b: 0, alpha: 0 };
    const original = await file("public", publicPath);
    let buffer: Buffer;
    if (cutout) {
      // Cut-outs often have a lot of empty space around the piece. Trim it away
      // (the photo file itself is not changed) so the jewellery fills the tile,
      // then leave a small even margin.
      const pad = Math.round(Math.min(width, height) * 0.07);
      const trimmed = await sharp(original).trim().toBuffer();
      buffer = await sharp(trimmed)
        .resize({ width: width - pad * 2, height: height - pad * 2, fit: "contain", background: clear })
        .extend({ top: pad, bottom: pad, left: pad, right: pad, background: clear })
        .png()
        .toBuffer();
    } else {
      buffer = await sharp(original).resize({ width, height, fit: "cover" }).png().toBuffer();
    }
    return { src: `data:image/png;base64,${buffer.toString("base64")}`, cutout };
  } catch {
    return null;
  }
}

/** Thin gold border that every card carries. */
export function Frame() {
  return (
    <div
      style={{
        position: "absolute",
        top: 18,
        left: 18,
        right: 18,
        bottom: 18,
        border: `2px solid ${GOLD_SOFT}`,
        borderRadius: 18,
        opacity: 0.55,
      }}
    />
  );
}

/** Shop name the way it goes on every image: small line on top, big line below. */
export function ShopName({ size = 46 }: { size?: number }) {
  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      <div style={{ fontSize: size * 0.4, letterSpacing: 3, color: SILVER, whiteSpace: "nowrap" }}>
        SHARDA PRASAD BITAWAN SAO
      </div>
      <div style={{ fontFamily: "Playfair", fontSize: size, color: GOLD, lineHeight: 1.15 }}>
        Rupmilan Jewellers
      </div>
    </div>
  );
}

/** One photo tile: cut-outs glow on navy, normal photos get a gold-edged frame. */
export function PhotoTile({
  photo,
  width,
  height,
}: {
  photo: CardPhoto;
  width: number;
  height: number;
}) {
  return (
    <div
      style={{
        width,
        height,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 20,
        overflow: "hidden",
        border: `2px solid ${GOLD_SOFT}`,
        background: photo.cutout
          ? `radial-gradient(circle at 50% 45%, #2a2560 0%, ${NAVY_SOFT} 55%, #0c0a26 100%)`
          : NAVY_SOFT,
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={photo.src} width={width} height={height} alt="" />
    </div>
  );
}

/** Draws the card and returns it as a small JPEG (WhatsApp wants light files). */
export async function renderCard(element: ReactElement): Promise<Response> {
  const [playfair, cormorant, jost] = await Promise.all([
    file("src/assets/fonts/PlayfairDisplay-SemiBold.ttf"),
    file("src/assets/fonts/CormorantGaramond-MediumItalic.ttf"),
    file("src/assets/fonts/Jost-Medium.ttf"),
  ]);
  const png = await new ImageResponse(element, {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    fonts: [
      { name: "Playfair", data: playfair, weight: 600, style: "normal" },
      { name: "Cormorant", data: cormorant, weight: 500, style: "italic" },
      { name: "Jost", data: jost, weight: 500, style: "normal" },
    ],
  }).arrayBuffer();
  const jpeg = await sharp(Buffer.from(png)).jpeg({ quality: 86, mozjpeg: true }).toBuffer();
  return new Response(new Uint8Array(jpeg), {
    headers: {
      "Content-Type": "image/jpeg",
      "Cache-Control": "public, max-age=0, s-maxage=31536000, must-revalidate",
    },
  });
}

/** Root box for a card. */
export const cardRoot = {
  width: "100%",
  height: "100%",
  display: "flex",
  background: NAVY,
  color: "#fff",
  fontFamily: "Jost",
} as const;

/** Logo on the left, three product photos on the right. Used for the home and category links. */
export function CollectionCard({
  logo,
  eyebrow,
  title,
  subtitle,
  photos,
}: {
  logo: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  photos: CardPhoto[];
}) {
  return (
    <div style={cardRoot}>
      <Frame />
      <div
        style={{
          width: 500,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          paddingLeft: 62,
        }}
      >
        <div style={{ fontSize: 17, letterSpacing: 3, color: SILVER, whiteSpace: "nowrap" }}>
          SHARDA PRASAD BITAWAN SAO
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logo} width={250} height={250} alt="" style={{ marginLeft: -22, marginTop: -6 }} />
        <div style={{ fontFamily: "Cormorant", fontSize: 32, color: SILVER, marginTop: -4 }}>
          {eyebrow}
        </div>
        <div style={{ fontFamily: "Playfair", fontSize: 54, color: GOLD, lineHeight: 1.12 }}>
          {title}
        </div>
        <div style={{ fontSize: 20, letterSpacing: 2.5, color: SILVER, marginTop: 14 }}>
          {subtitle}
        </div>
      </div>
      <div
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-end",
          gap: 16,
          paddingRight: 56,
        }}
      >
        {photos.map((photo, index) => (
          <div key={index} style={{ display: "flex", marginTop: index === 1 ? -44 : 44 }}>
            <PhotoTile photo={photo} width={200} height={400} />
          </div>
        ))}
      </div>
    </div>
  );
}
