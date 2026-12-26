// Hourly rate check. Reads the reference bullion rate ONCE, applies the shop
// formula (src/data/rate-config.json) and saves the result in
// src/data/rates.json, which the website shows.
//
//   node scripts/update-rates.mjs            real run
//   node scripts/update-rates.mjs --dry-run  show the result, save nothing
//
// Every check shows the freshly calculated rate, whether it went up or down.
//
// If the source cannot be reached or shows no rate, the website says
// "not available" until the next check that gets a rate.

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

// Works out what the website shows from the source rates.
export function decide(bases, config) {
  const anchors = {};
  const notes = [];
  for (const [name, anchor] of Object.entries(config.anchors)) {
    if (name.startsWith("_")) continue;
    if (bases[anchor.source] === undefined) {
      notes.push(`${name}: no rate from source`);
      continue;
    }
    anchors[name] = roundTo(bases[anchor.source] + anchor.addRupees, anchor.roundTo);
    notes.push(`${name}: ${anchors[name]}`);
  }

  const items = [];
  for (const rule of config.items) {
    let rate;
    if (rule.anchor) {
      if (anchors[rule.anchor] === undefined) continue;
      rate = roundTo((anchors[rule.anchor] * rule.percent) / 100, rule.roundTo);
    } else {
      if (bases[rule.source] === undefined) continue;
      let value = bases[rule.source] + (rule.addRupeesPerKg ?? 0);
      if (rule.perKgToPer10g) value /= 100;
      rate = roundUpTo(value, rule.roundUpTo); // always UP to the next step
    }
    items.push({ id: rule.id, label: rule.label, tag: rule.tag, rate });
  }
  return { items, note: notes.join(" | ") };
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
  const { items, note } = decide(bases, config);
  console.log(note);
  console.table(items.map((x) => ({ Rate: x.label, "Rs / 10 gm": x.rate.toLocaleString("en-IN") })));

  // No rate now and none before: nothing new to say.
  if (!items.length && previous && !previous.available) {
    return console.log("Still no rate from the source. Website stays as it is.");
  }

  const out = {
    available: items.length > 0,
    date: now.date,
    time: now.time,
    unit: "per 10 gm",
    items,
  };
  if (DRY) return console.log("Dry run: nothing saved.");
  writeFileSync(OUT_PATH, JSON.stringify(out, null, 2) + "\n");
  console.log(`Saved for ${now.date}, ${now.time}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
