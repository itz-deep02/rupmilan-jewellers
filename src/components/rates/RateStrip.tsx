import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { RATE_PAGE_PATH, formatRupees, type Rates } from "@/lib/rates";

// Which rates to show in the short homepage strip, and their short names.
const STRIP_ITEMS: Record<string, string> = {
  gold24k: "24K",
  gold22k: "22K",
  silver: "Silver Ornaments",
};

// Slim one-line version for the homepage. The whole strip opens the rate page.
export default function RateStrip({ rates }: { rates: Rates }) {
  const hasRates = rates.available && rates.items.length > 0;
  const shown = rates.items.filter((item) => item.id in STRIP_ITEMS);

  return (
    <section aria-label="Today's gold and silver rate" className="-mt-2 sm:-mt-4">
      <Link
        href={RATE_PAGE_PATH}
        className="group flex flex-col sm:flex-row items-center justify-center gap-x-6 gap-y-2 rounded-2xl sm:rounded-full bg-ivory-100 border border-[rgba(160,115,42,0.20)] px-5 py-3 text-center transition-colors duration-200 hover:border-brand-gold/50"
      >
        <span className="text-brand-gold-light text-[11px] sm:text-xs font-sans font-medium tracking-[0.25em] uppercase whitespace-nowrap">
          Aaj Ka Bhav{hasRates && <span className="tracking-normal normal-case text-brand-muted"> · {rates.date}</span>}
        </span>

        {hasRates ? (
          <span className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1">
            {shown.map((item) => (
              <span key={item.id} className="whitespace-nowrap font-sans text-sm sm:text-base">
                <span className="text-brand-body">{STRIP_ITEMS[item.id]}</span>{" "}
                <span className="font-medium text-brand-heading tabular-nums">
                  {formatRupees(item.rate)}
                </span>
              </span>
            ))}
          </span>
        ) : (
          <span className="font-sans text-sm text-brand-body">
            Live rates are currently not available
          </span>
        )}

        <span className="inline-flex items-center gap-1 whitespace-nowrap text-brand-gold text-xs sm:text-sm font-sans font-medium">
          {hasRates ? "All rates" : "Ask on WhatsApp"}
          <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
        </span>
      </Link>
    </section>
  );
}
