import { ASK_RATE_URL, formatRupees, type Rates } from "@/lib/rates";

// Full rate table. Used on the Today's Rate page.
export default function RateBoard({ rates }: { rates: Rates }) {
  const hasRates = rates.available && rates.items.length > 0;

  return (
    <div className="bg-ivory-100 border border-[rgba(160,115,42,0.20)] rounded-2xl px-4 py-6 sm:px-8 sm:py-8">
      {!hasRates && (
        <div className="text-center flex flex-col items-center gap-4 py-4">
          <p className="text-brand-body text-sm sm:text-base font-sans max-w-md leading-relaxed">
            Live rates are currently not available. Message us on WhatsApp and we will share
            today&apos;s rate with you.
          </p>
          <a
            href={ASK_RATE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center rounded-full bg-[#25D366] px-5 py-2.5 text-sm font-sans font-medium text-white transition-opacity duration-200 hover:opacity-90"
          >
            Ask rate on WhatsApp
          </a>
        </div>
      )}

      {hasRates && (
        <>
          <p className="text-brand-body text-xs sm:text-sm font-sans text-center mb-5">
            Last updated {rates.date}, {rates.time} · {rates.unit}
          </p>

          <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
            {rates.items.map((item) => (
              <li
                key={item.id}
                className="bg-ivory border border-[rgba(160,115,42,0.20)] rounded-xl px-3 py-4 text-center flex flex-col items-center gap-1 first:col-span-2 sm:first:col-span-1"
              >
                <span className="text-brand-heading text-sm sm:text-base font-sans font-medium">
                  {item.label}
                </span>
                <span className="text-xl sm:text-2xl font-sans font-medium text-brand-gold tabular-nums">
                  {formatRupees(item.rate)}
                </span>
                <span className="text-brand-muted text-[11px] sm:text-xs font-sans leading-snug">
                  {item.tag}
                </span>
              </li>
            ))}
          </ul>

          <p className="text-brand-muted text-[11px] sm:text-xs font-sans text-center leading-relaxed mt-5 max-w-2xl mx-auto">
            The rates shown here are only a base for reference and change with the market. The
            rate quoted at our shop counter is final. Making charges are extra, and GST is extra
            where marked.
          </p>
        </>
      )}
    </div>
  );
}
