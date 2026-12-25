"use client";

import type { ExtendedProduct } from "@/types";

interface CategoryStripProps {
  products: ExtendedProduct[];
  active?: string;
  onSelect: (type: string | undefined) => void;
}

const label = (type: string) => {
  const t = type.charAt(0).toUpperCase() + type.slice(1);
  return t.endsWith("s") ? t : `${t}s`;
};

// One-tap category row above the grid. Lists only the jewellery types that
// actually have products, so it grows by itself as new categories are uploaded.
export default function CategoryStrip({ products, active, onSelect }: CategoryStripProps) {
  const counts = new Map<string, number>();
  for (const p of products) counts.set(p.jewelleryType, (counts.get(p.jewelleryType) || 0) + 1);
  if (counts.size < 2) return null;

  const items: { key: string | undefined; text: string; count: number }[] = [
    { key: undefined, text: "All", count: products.length },
    ...[...counts.entries()].map(([type, count]) => ({ key: type, text: label(type), count })),
  ];

  return (
    <div className="-mx-4 px-4 sm:mx-0 sm:px-0 mb-5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <div className="flex gap-2 w-max">
        {items.map(({ key, text, count }) => {
          const selected = active === key || (!active && !key);
          return (
            <button
              key={text}
              type="button"
              aria-pressed={selected}
              onClick={() => onSelect(key)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-sans whitespace-nowrap border transition-colors ${
                selected
                  ? "bg-brand-gold text-white border-brand-gold"
                  : "bg-white/60 text-brand-heading border-[rgba(160,115,42,0.30)] hover:bg-brand-gold/10"
              }`}
            >
              {text}
              <span className={`text-xs ${selected ? "text-white/80" : "text-brand-muted"}`}>{count}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
