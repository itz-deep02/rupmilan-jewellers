import "server-only";
import { unstable_cache } from "next/cache";
import config from "@/data/rate-config.json";
import type { RateItem, Rates } from "@/lib/rates";

// Reads the reference bullion rate and applies the shop formula from
// src/data/rate-config.json. Runs on the server only.
//
// Kind to the source: one short visit, at most once per REFRESH_SECONDS, and
// only when somebody actually opens the website. Never a permanent connection.
//
// Safe for us: if the source cannot be reached, shows no rate, or shows a
// number that does not make sense, the website says "not available" instead
// of showing a wrong or old rate.

const FEED = "https://starlinetechno.in:10001/socket.io/";
const ROOM = "kdbullion";
const SEP = "\x1e";
const REFRESH_SECONDS = 55 * 60;

// A rate outside these limits (Rs per 10 gm, with GST) is treated as a mistake.
const SANE: Record<string, [number, number]> = {
  gold: [40_000, 600_000],
  silver: [400, 20_000],
};

interface SourceRow {
  Symbol: string;
  Ask: string;
  IsDisplay: string;
}

interface SourceOption {
  match: string;
  addGstPercent?: number;
}

interface ItemRule {
  id: string;
  label: string;
  tag: string;
  metal?: string;
  basedOn?: string;
  removeGstPercent?: number;
  sourceIsPerKg?: boolean;
  addRupeesPerKg?: number;
  percent: number;
  addRupees: number;
  roundUpTo?: number;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function call(url: string, body?: string): Promise<string> {
  const res = await fetch(url, {
    method: body === undefined ? "GET" : "POST",
    headers: body === undefined ? undefined : { "Content-Type": "text/plain;charset=UTF-8" },
    body,
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`Rate source answered ${res.status}`);
  return res.text();
}

async function readSourceRows(): Promise<SourceRow[]> {
  const open = await call(`${FEED}?EIO=4&transport=polling&t=${Date.now()}`);
  const sid = JSON.parse(open.slice(1)).sid as string;
  const url = `${FEED}?EIO=4&transport=polling&sid=${sid}`;
  try {
    await call(url, "40");
    await call(url);
    await call(url, `42["Client","${ROOM}"]${SEP}42["room","${ROOM}"]`);
    for (let i = 0; i < 6; i++) {
      const text = await call(url);
      for (const packet of text.split(SEP)) {
        if (packet === "2") await call(url, "3"); // answer keep-alive
        if (!packet.startsWith('42["message"')) continue;
        const rows = JSON.parse(packet.slice(2))[1]?.Rate;
        if (Array.isArray(rows) && rows.length) return rows as SourceRow[];
      }
      await sleep(400);
    }
    throw new Error("No rate list received from the source");
  } finally {
    await call(url, "1").catch(() => {}); // say goodbye politely
  }
}

// First source row that is showing, turned into a WITH-GST rate per 10 gm.
function withGstPer10g(rows: SourceRow[], options: SourceOption[], perKg: boolean): number | null {
  for (const option of options) {
    const row = rows.find((r) => new RegExp(option.match, "i").test(r.Symbol));
    if (!row) continue;
    return (Number(row.Ask) * (1 + (option.addGstPercent ?? 0) / 100)) / (perKg ? 100 : 1);
  }
  return null;
}

function istNow() {
  const parts = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).formatToParts(new Date());
  const p = Object.fromEntries(parts.map((x) => [x.type, x.value]));
  return {
    date: `${p.day} ${p.month} ${p.year}`,
    time: `${p.hour}:${p.minute} ${String(p.dayPeriod).toUpperCase()}`,
  };
}

function calculate(rows: SourceRow[]): RateItem[] {
  const showing = rows.filter(
    (r) => String(r.IsDisplay).toLowerCase() === "true" && Number(r.Ask) > 0
  );
  const rules = config.items as ItemRule[];
  const sources = config.sources as unknown as Record<string, SourceOption[]>;

  // With-GST starting rate for each metal, per 10 gm.
  const base: Record<string, number> = {};
  for (const metal of Object.keys(SANE)) {
    const perKg = rules.some((r) => r.metal === metal && r.sourceIsPerKg);
    const value = withGstPer10g(showing, sources[metal] ?? [], perKg);
    const [low, high] = SANE[metal];
    if (value !== null && value >= low && value <= high) base[metal] = value;
  }

  const exact: Record<string, number> = {};
  const items: RateItem[] = [];
  for (const rule of rules) {
    let value: number;
    if (rule.basedOn) {
      // Starts from another rate on this list, e.g. the 24K coin rate.
      if (!(rule.basedOn in exact)) continue;
      value = exact[rule.basedOn];
    } else {
      if (!rule.metal || !(rule.metal in base)) continue;
      value = base[rule.metal];
    }
    value /= 1 + (rule.removeGstPercent ?? 0) / 100; // take GST out
    if (rule.sourceIsPerKg) value += (rule.addRupeesPerKg ?? 0) / 100;
    exact[rule.id] = (value * rule.percent) / 100 + rule.addRupees;

    // roundUpTo: always go UP to the next step (1,470 -> 1,500), never down.
    const rounded = Math.round(exact[rule.id]);
    const rate = rule.roundUpTo
      ? Math.ceil(rounded / rule.roundUpTo) * rule.roundUpTo
      : rounded;
    items.push({ id: rule.id, label: rule.label, tag: rule.tag, rate });
  }
  return items;
}

async function loadRates(): Promise<Rates> {
  const now = istNow();
  let items: RateItem[] = [];
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      items = calculate(await readSourceRows());
      break;
    } catch (err) {
      console.error(`Rate source attempt ${attempt} failed:`, err);
      if (attempt < 2) await sleep(1500);
    }
  }
  return { available: items.length > 0, ...now, unit: "per 10 gm", items };
}

// Shared by every page, so the homepage strip and the rate page always agree.
export const getRates = unstable_cache(loadRates, ["shop-rates-v1"], {
  revalidate: REFRESH_SECONDS,
});
