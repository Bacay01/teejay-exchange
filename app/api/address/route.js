import { NextResponse, connection } from "next/server";
import { COUNTRY_CODES, addressFormat } from "@/lib/address-formats";
import { hit } from "@/lib/server/rate-limit";
import { requestInfo } from "@/lib/server/request-info";

// Address suggestions while the customer types the street. Our server asks Geoapify,
// so the key stays secret and the customer's own IP is never sent to them.
// Nothing typed here is saved or logged.
const NO_STORE = { "Cache-Control": "private, no-store" };
const DAILY_CAP = 2700;
const none = (extra = {}) => NextResponse.json({ ok: true, results: [], ...extra }, { headers: NO_STORE });

// Geoapify writes "Lagos State", "Greater Accra Region", "County Dublin"; our lists say "Lagos", "Greater Accra", "Dublin".
// In the UK and Ireland the county is the useful part (their "state" is England / Leinster).
const COUNTY_FIRST = new Set(["United Kingdom", "Ireland"]);
function matchRegion(fmt, country, r) {
  if (!fmt.region) return "";
  const candidates = COUNTY_FIRST.has(country) ? [r.county] : [r.state, r.state_code, r.county];
  const found = candidates.filter(Boolean);
  if (!fmt.region.options) return found[0] || "";
  const clean = (s) => s.toLowerCase().replace(/\s+(state|region|province|county|emirate)$/, "").replace(/^county\s+/, "").trim();
  for (const raw of found) {
    const hit = fmt.region.options.find((o) => clean(o) === clean(raw));
    if (hit) return hit;
  }
  return "";
}

export async function GET(request) {
  await connection(); // always answered live, never saved at build time
  const key = (process.env.GEOAPIFY_KEY || "").trim().replace(/^GEOAPIFY_KEY=/, "");
  if (!key) return none({ available: false });

  const url = new URL(request.url);
  const q = (url.searchParams.get("q") || "").trim().slice(0, 120);
  const country = url.searchParams.get("country") || "";
  const code = COUNTRY_CODES[country];
  if (q.length < 3 || !code) return none();

  const { ip } = await requestInfo();
  if (!(await hit(`addr:${ip}`, 120, 10 * 60)).ok) return none({ limited: true });
  // whole-site daily cap, kept under Geoapify's free 3,000 a day so the plan is never used up;
  // past it, suggestions pause until tomorrow and customers type the address themselves
  const day = new Date().toISOString().slice(0, 10);
  if (!(await hit(`addr:day:${day}`, DAILY_CAP, 26 * 60 * 60)).ok) return none({ limited: true });

  const api = new URL("https://api.geoapify.com/v1/geocode/autocomplete");
  api.search = new URLSearchParams({ text: q, filter: `countrycode:${code.toLowerCase()}`, limit: "5", lang: "en", format: "json", apiKey: key }).toString();

  let data;
  try {
    const res = await fetch(api, { signal: AbortSignal.timeout(4000), cache: "no-store" });
    if (!res.ok) {
      console.error("[address] suggestions failed", res.status);
      return none();
    }
    data = await res.json();
  } catch {
    return none();
  }

  const fmt = addressFormat(country);
  const seen = new Set();
  const results = [];
  for (const r of data?.results || []) {
    // only real street addresses, not whole cities or countries
    if (!r.street && !r.housenumber) continue;
    const street = r.housenumber && r.street ? (r.address_line1 || `${r.housenumber} ${r.street}`) : r.street || r.address_line1 || "";
    const label = r.formatted || [street, r.city, r.postcode].filter(Boolean).join(", ");
    if (!street || seen.has(label)) continue;
    seen.add(label);
    results.push({
      label: label.slice(0, 160),
      street: street.slice(0, 120),
      city: (r.city || r.town || r.village || r.suburb || r.county || "").slice(0, 80),
      state: matchRegion(fmt, country, r).slice(0, 80),
      postcode: fmt.postcode ? String(r.postcode || "").slice(0, 12) : "",
    });
  }
  return NextResponse.json({ ok: true, results }, { headers: NO_STORE });
}
