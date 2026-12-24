// Reads a product page's public details (name, description, photo, price) for the admin.
// Server-only. Locked down so it can't be used to reach anything except the 5 shops.
import "server-only";

const SHOPS = [
  { store: "Amazon", hosts: [/(^|\.)amazon\.(com|co\.uk|de|fr|it|es|ca|com\.au|ae|sa|nl|in|co\.jp|com\.mx|com\.br|sg|com\.tr|pl|se|com\.be|eg)$/, /^(www\.)?amzn\.(to|eu|asia)$/, /^a\.co$/] },
  { store: "Shein", hosts: [/(^|\.)shein\.(com|co\.uk|com\.mx|ca|com\.au|in)$/, /^api-shein\.shein\.com$/] },
  { store: "AliExpress", hosts: [/(^|\.)aliexpress\.(com|us|ru)$/, /^a\.aliexpress\.com$/, /^s\.click\.aliexpress\.com$/] },
  { store: "Alibaba", hosts: [/(^|\.)alibaba\.com$/] },
  { store: "eBay", hosts: [/(^|\.)ebay\.(com|co\.uk|de|ca|com\.au|fr|it|es|ie|nl)$/, /^(www\.)?ebay\.us$/] },
];

const MAX_BYTES = 1_500_000;
const TIMEOUT_MS = 7000;
const MAX_HOPS = 4;

export function shopFor(raw) {
  let u;
  try {
    u = new URL(String(raw).trim());
  } catch {
    return null;
  }
  if (u.protocol !== "https:" || u.username || u.password || (u.port && u.port !== "443")) return null;
  const host = u.hostname.toLowerCase();
  const shop = SHOPS.find((s) => s.hosts.some((re) => re.test(host)));
  return shop ? { url: u, store: shop.store } : null;
}

// Pull the first link out of shared text like "Check this out! https://amzn.eu/d/abc"
export function firstUrl(text) {
  return String(text || "").match(/https:\/\/[^\s"'<>]+/)?.[0] ?? "";
}

async function fetchLimited(start) {
  let current = start;
  for (let hop = 0; hop <= MAX_HOPS; hop++) {
    const res = await fetch(current.url, {
      redirect: "manual", // follow by hand so every hop is checked against the allowlist
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: {
        "user-agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",
        accept: "text/html,application/xhtml+xml",
        "accept-language": "en-GB,en;q=0.9",
      },
    });
    if (res.status >= 300 && res.status < 400) {
      const next = shopFor(new URL(res.headers.get("location") || "", current.url).toString());
      if (!next) return { error: "The link went somewhere outside the shop." };
      current = next;
      continue;
    }
    if (!res.ok) return { error: res.status === 503 || res.status === 403 ? "blocked" : `The shop answered ${res.status}.` };
    if (!(res.headers.get("content-type") || "").includes("text/html")) return { error: "That link isn't a product page." };

    const reader = res.body.getReader();
    const chunks = [];
    let size = 0;
    while (size < MAX_BYTES) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
      size += value.length;
    }
    reader.cancel().catch(() => {});
    return { html: new TextDecoder().decode(Buffer.concat(chunks.map((c) => Buffer.from(c)))), final: current };
  }
  return { error: "Too many redirects." };
}

const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
const decode = (s) =>
  String(s || "")
    .replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, e) => {
      if (e[0] === "#") {
        const n = e[1].toLowerCase() === "x" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
        return Number.isFinite(n) && n > 0 && n < 0x110000 ? String.fromCodePoint(n) : "";
      }
      return ENT[e.toLowerCase()] ?? m;
    })
    .replace(/<[^>]*>/g, "")
    .replace(/\s+/g, " ")
    .trim();

function meta(html, key) {
  const re = new RegExp(`<meta[^>]+(?:property|name)=["']${key}["'][^>]*>`, "i");
  const tag = html.match(re)?.[0];
  return tag ? decode(tag.match(/content=["']([^"']*)["']/i)?.[1]) : "";
}

function jsonLdProduct(html) {
  const blocks = [...html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
  for (const [, body] of blocks) {
    try {
      const data = JSON.parse(body.trim());
      const items = [data, ...(Array.isArray(data) ? data : []), ...(data["@graph"] || [])].flat();
      const p = items.find((x) => x && (x["@type"] === "Product" || (Array.isArray(x["@type"]) && x["@type"].includes("Product"))));
      if (p) return p;
    } catch {
      /* some shops ship broken JSON-LD */
    }
  }
  return null;
}

export function parseProduct(html, store) {
  const ld = jsonLdProduct(html);
  const offer = Array.isArray(ld?.offers) ? ld.offers[0] : ld?.offers;
  const image = Array.isArray(ld?.image) ? ld.image[0] : typeof ld?.image === "object" ? ld?.image?.url : ld?.image;
  const title = decode(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]);

  const name = decode(ld?.name) || meta(html, "og:title") || meta(html, "twitter:title") || title;
  const description = decode(ld?.description) || meta(html, "og:description") || meta(html, "description");
  const img = String(image || meta(html, "og:image") || meta(html, "twitter:image") || "");
  const price = Number(offer?.price ?? offer?.lowPrice ?? meta(html, "product:price:amount") ?? meta(html, "og:price:amount")) || null;
  const currency = String(offer?.priceCurrency || meta(html, "product:price:currency") || meta(html, "og:price:currency") || "").slice(0, 3).toUpperCase();

  const blocked = /robot check|captcha|access denied|are you a human|unusual traffic/i.test(title);
  return {
    blocked: blocked && !ld,
    name: name.replace(/\s*[:|-]\s*(Amazon\.[a-z.]+|SHEIN.*|AliExpress.*|eBay)$/i, "").slice(0, 80),
    description: description.slice(0, 600),
    image: /^https:\/\//.test(img) ? img.slice(0, 1000) : "",
    price: price && price > 0 && price < 1e7 ? price : null,
    currency: /^[A-Z]{3}$/.test(currency) ? currency : "",
    store,
  };
}

export async function readProduct(rawUrl) {
  const shop = shopFor(rawUrl);
  if (!shop) return { ok: false, reason: "Use a link from Amazon, Shein, AliExpress, Alibaba or eBay." };
  let got;
  try {
    got = await fetchLimited(shop);
  } catch (e) {
    return { ok: false, reason: e?.name === "TimeoutError" ? "The shop took too long to answer." : "Couldn't open that link.", url: shop.url.toString(), store: shop.store };
  }
  if (got.error) {
    const blocked = got.error === "blocked";
    return { ok: false, blocked, reason: blocked ? `${shop.store} blocked the reading. Fill the details in yourself.` : got.error, url: shop.url.toString(), store: shop.store };
  }
  const p = parseProduct(got.html, got.final.store);
  if (p.blocked || !p.name) {
    return { ok: false, blocked: true, reason: `${got.final.store} showed a robot check instead of the product. Fill the details in yourself.`, url: got.final.url.toString(), store: got.final.store };
  }
  return { ok: true, data: { ...p, url: got.final.url.toString() } };
}
