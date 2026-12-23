// Hourly rate check. Reads the reference bullion rate ONCE, applies the shop
// formula and the shop's update rules (src/data/rate-config.json) and saves
// the result in src/data/rates.json, which the website shows.
//
//   node scripts/update-rates.mjs            real run
//   node scripts/update-rates.mjs --dry-run  show the result, save nothing
//
// Update rules for the two gold anchors (24K coin rate; jewellery base rate):
//   - First check of the day: show the freshly calculated rate (opening rate).
//   - Calculated rate is at least `riseAtLeast` above the rate shown on the
//     website: show the new calculated rate.
//   - Calculated rate is at least `fallAtLeast` below the shown rate:
//     lower the shown rate by `fallPercent` of that fall (never the full
//     fall): 2000 down -> 1000 less, 3000 -> 1500, 4000 -> 2000.
//   - Otherwise: keep the shown rate as it is.
// The comparison is always with the rate shown on the website.
// Silver is recalculated at every check.
//
// If the source cannot be reached or shows no rate, the website says
// "not available"; the day's shown rates are remembered for the next check.

import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CONFIG_PATH = path.join(ROOT, "src/data/rate-config.json");
const OUT_PATH = path.join(ROOT, "src/data/rates.json");

const FEED = "https://starlinetechno.in:10001/socket.io/";
const ROOM = "kdbullion";
const SEP = "\x1e";
const DRY = process.argv.includes("--dry-run");

// A source rate outside these limits is treated as a mistake.
const SANE = {
  goldWithGst: [40_000, 600_000], // Rs per 10 gm
  goldLoose: [40_000, 600_000], // Rs per 10 gm
  silverPerKg: [40_000, 2_000_000], // Rs per kg
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function call(url, body) {
  const res = await fetch(url, {
    method: body === undefined ? "GET" : "POST",
    headers: body === undefined ? undefined : { "Content-Type": "text/plain;charset=UTF-8" },
    body,
    signal: AbortSignal.timeout(20000),
  });
  if (!res.ok) throw new Error(`Rate source answered ${res.status}`);
  return res.text();
}

async function readSourceRows() {
  const open = await call(`${FEED}?EIO=4&transport=polling&t=${Date.now()}`);
  const sid = JSON.parse(open.slice(1)).sid;
  const url = `${FEED}?EIO=4&transport=polling&sid=${sid}`;
  try {
    await call(url, "40");
    await call(url);
    await call(url, `42["Client","${ROOM}"]${SEP}42["room","${ROOM}"]`);
    for (let i = 0; i < 8; i++) {
      const text = await call(url);
      for (const packet of text.split(SEP)) {
        if (packet === "2") await call(url, "3"); // answer keep-alive
        if (!packet.startsWith('42["message"')) continue;
        const rows = JSON.parse(packet.slice(2))[1]?.Rate;
        if (Array.isArray(rows) && rows.length) return rows;
      }
      await sleep(500);
    }
    throw new Error("No rate list received from the source");
  } finally {
    await call(url, "1").catch(() => {}); // say goodbye politely
  }
}

async function readWithRetries() {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      return await readSourceRows();
    } catch (err) {
      console.log(`Attempt ${attempt} failed: ${err.message}`);
      if (attempt < 3) await sleep(15000);
    }
  }
  return [];
}

const roundTo = (value, step) => Math.round(value / step) * step;
const roundUpTo = (value, step) => Math.ceil(Math.round(value) / step) * step;

// The source rate for each base, from the first row that is showing.
export function sourceBases(rows, config) {
  const showing = rows.filter(
    (r) => String(r.IsDisplay).toLowerCase() === "true" && Number(r.Ask) > 0
  );
  const bases = {};
  for (const [name, [low, high]] of Object.entries(SANE)) {
    for (const option of config.sources[name] ?? []) {
      const row = showing.find((r) => new RegExp(option.match, "i").test(r.Symbol));
      if (!row) continue;
      const value = Number(row.Ask) * (option.multiply ?? 1);
      if (value >= low && value <= high) bases[name] = value;
      break;
    }
  }
  return bases;
}

// Decides what the website shows. `state` is what was remembered from the
// last check ({ day, opening, shown }); returns the items and the new state.
export function decide(bases, config, state, today) {
  const rules = config.updateRules;
  const sameDay = state?.day === today;
  const next = { day: today, opening: sameDay ? { ...state.opening } : {}, shown: sameDay ? { ...state.shown } : {} };
  const notes = [];

  for (const [name, anchor] of Object.entries(config.anchors)) {
    if (name.startsWith("_")) continue;
    if (bases[anchor.source] === undefined) {
      notes.push(`${name}: no rate from source`);
      continue;
    }
    const calculated = roundTo(bases[anchor.source] + anchor.addRupees, anchor.roundTo);
    const shown = next.shown[name];
    if (shown === undefined) {
      next.opening[name] = calculated;
      next.shown[name] = calculated;
      notes.push(`${name}: opening rate ${calculated}`);
    } else if (calculated >= shown + rules.riseAtLeast) {
      next.shown[name] = calculated;
      notes.push(`${name}: up ${calculated - shown}, ${shown} -> ${calculated}`);
    } else if (calculated <= shown - rules.fallAtLeast) {
      const drop = roundTo(((shown - calculated) * rules.fallPercent) / 100, anchor.roundTo);
      next.shown[name] = shown - drop;
      notes.push(`${name}: down ${shown - calculated}, ${shown} -> ${shown - drop}`);
    } else {
      notes.push(`${name}: calculated ${calculated}, shown stays ${shown}`);
    }
  }

  const items = [];
  for (const rule of config.items) {
    let rate;
    if (rule.anchor) {
      // Only show a gold rate while its source is showing.
      const anchor = config.anchors[rule.anchor];
      if (bases[anchor.source] === undefined || next.shown[rule.anchor] === undefined) continue;
      rate = roundTo((next.shown[rule.anchor] * rule.percent) / 100, rule.roundTo);
    } else {
      if (bases[rule.source] === undefined) continue;
      let value = bases[rule.source] + (rule.addRupeesPerKg ?? 0);
      if (rule.perKgToPer10g) value /= 100;
      rate = roundUpTo(value, rule.roundUpTo); // always UP to the next step
    }
    items.push({ id: rule.id, label: rule.label, tag: rule.tag, rate });
  }
  return { items, state: next, note: notes.join(" | ") };
}

function istNow() {
  const parts = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric", month: "short", year: "numeric",
    hour: "numeric", minute: "2-digit", hour12: true,
  }).formatToParts(new Date());
  const p = Object.fromEntries(parts.map((x) => [x.type, x.value]));
  return {
    date: `${p.day} ${p.month} ${p.year}`,
    time: `${p.hour}:${p.minute} ${String(p.dayPeriod).toUpperCase()}`,
  };
}

async function main() {
  const config = JSON.parse(readFileSync(CONFIG_PATH, "utf8"));
  const previous = existsSync(OUT_PATH) ? JSON.parse(readFileSync(OUT_PATH, "utf8")) : null;
  const now = istNow();

  const bases = sourceBases(await readWithRetries(), config);
  const { items, state, note } = decide(bases, config, previous?.state, now.date);
  console.log(note);
  console.table(items.map((x) => ({ Rate: x.label, "Rs / 10 gm": x.rate.toLocaleString("en-IN") })));

  // Only touch the file (and so the website) when what visitors see changes.
  const sameAsBefore =
    previous &&
    previous.available === items.length > 0 &&
    JSON.stringify(previous.items) === JSON.stringify(items) &&
    JSON.stringify(previous.state) === JSON.stringify(state);
  if (sameAsBefore) return console.log("Nothing changed. Website stays as it is.");

  const shownChanged = !previous || JSON.stringify(previous.items) !== JSON.stringify(items);
  const out = {
    available: items.length > 0,
    date: shownChanged ? now.date : previous.date,
    time: shownChanged ? now.time : previous.time,
    unit: "per 10 gm",
    items,
    state,
  };
  if (DRY) return console.log("Dry run: nothing saved.");
  writeFileSync(OUT_PATH, JSON.stringify(out, null, 2) + "\n");
  console.log(`Saved for ${now.date}, ${now.time}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
