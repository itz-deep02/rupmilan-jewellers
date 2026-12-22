import ratesFile from "@/data/rates.json";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export interface RateItem {
  id: string;
  label: string;
  tag: string;
  rate: number;
}

export interface Rates {
  available: boolean;
  date: string;
  time: string;
  unit: string;
  items: RateItem[];
}

// Saved by scripts/update-rates.mjs, which runs every hour (see .github/workflows).
export const rates = ratesFile as Rates;

export const RATE_PAGE_PATH = "/gold-rate";

export const formatRupees = (value: number) => `₹${value.toLocaleString("en-IN")}`;

export const ASK_RATE_URL = buildWhatsAppUrl(
  "Namaste Rupmilan Jewellers, please share today's gold and silver rate."
);
