import Link from "next/link";
import type { CategoryLink } from "@/lib/catalogue";

interface CategoryStripProps {
  links: CategoryLink[];
  totalCount: number;
  activeType?: string;
}

// One-tap category row above the grid. Each button is a real link to that
// category's own page, and only categories that have products are listed.
export default function CategoryStrip({ links, totalCount, activeType }: CategoryStripProps) {
  if (links.length < 2) return null;

  const items = [
    { href: "/catalogue", text: "All", count: totalCount, selected: !activeType },
    ...links.map((c) => ({
      href: `/catalogue/${c.slug}`,
      text: c.name,
      count: c.count,
      selected: activeType === c.jewelleryType,
    })),
  ];

  return (
    <nav aria-label="Jewellery categories" className="-mx-4 px-4 sm:mx-0 sm:px-0 mb-5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <div className="flex gap-2 w-max">
        {items.map(({ href, text, count, selected }) => (
          <Link
            key={href}
            href={href}
            aria-current={selected ? "page" : undefined}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-sans whitespace-nowrap border transition-colors ${
              selected
                ? "bg-brand-gold text-white border-brand-gold"
                : "bg-white/60 text-brand-heading border-[rgba(160,115,42,0.30)] hover:bg-brand-gold/10"
            }`}
          >
            {text}
            <span className={`text-xs ${selected ? "text-white/80" : "text-brand-muted"}`}>{count}</span>
          </Link>
        ))}
      </div>
    </nav>
  );
}
