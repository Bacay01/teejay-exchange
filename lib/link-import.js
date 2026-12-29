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

// The product's own photo gallery, which the stores keep in page data rather than in the main tags
function galleryImages(html, store) {
  const found = [];
  const add = (u) => {
    const clean = String(u || "").replace(/\\u002F/gi, "/").replace(/\\\//g, "/");
    found.push(clean.startsWith("//") ? `https:${clean}` : clean);
  };
  if (store === "Amazon") {
    // every big photo of this product's main colour
    for (const m of html.matchAll(/"hiRes":"(https:\/\/[^"]+?\.jpg)"/g)) add(m[1]);
    if (!found.length) for (const m of html.matchAll(/"large":"(https:\/\/m\.media-amazon\.com\/images\/I\/[^"]+?\.jpg)"/g)) add(m[1]);
  } else if (store === "Shein") {
    const block = html.match(/"detail_image"\s*:\s*\[([\s\S]{0,20000}?)\]/)?.[1] || html.match(/"goods_imgs"\s*:\s*\{([\s\S]{0,30000}?)\}\s*,\s*"/)?.[1] || "";
    for (const m of block.matchAll(/"origin_image"\s*:\s*"([^"]+)"/g)) add(m[1]);
  } else if (store === "AliExpress") {
    const block = html.match(/"imagePathList"\s*:\s*\[([^\]]{0,5000})\]/)?.[1] || "";
    for (const m of block.matchAll(/"([^"]+)"/g)) add(m[1]);
  } else if (store === "eBay") {
    for (const m of html.matchAll(/https:\/\/i\.ebayimg\.com\/images\/g\/[^"/]+\/s-l1600\.(?:jpg|webp)/g)) add(m[0]);
  }
  return found;
}

// The store's full gallery when we can read it (it already includes the main photo), else the main photos
const pickPhotos = (main, ld, gallery) => (gallery.length >= 2 ? gallery : [main, ...ld, ...gallery]);

export function parseProduct(html, store) {
  const ld = jsonLdProduct(html);
  const offer = Array.isArray(ld?.offers) ? ld.offers[0] : ld?.offers;
  const ldImages = (Array.isArray(ld?.image) ? ld.image : [ld?.image]).map((x) => (typeof x === "object" ? x?.url : x)).filter(Boolean);
  const image = ldImages[0];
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
    images: [...new Set(pickPhotos(img, ldImages, galleryImages(html, store)).map((u) => String(u || "")).filter((u) => /^https:\/\//.test(u) && u.length <= 1000))].slice(0, 10),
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

// ---------- Store photos ----------
// Where the stores keep their product photos. A photo is only fetched from these.
const PHOTO_HOSTS = [/(^|\.)ltwebstatic\.com$/, /(^|\.)shein\.com$/, /(^|\.)media-amazon\.com$/, /(^|\.)ssl-images-amazon\.com$/, /(^|\.)alicdn\.com$/, /(^|\.)aliexpress-media\.com$/, /(^|\.)ebayimg\.com$/];
const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];
const PHOTO_MAX = 8 * 1024 * 1024;

const photoHostOk = (raw) => {
  try {
    const u = new URL(raw);
    return u.protocol === "https:" && !u.username && !u.password && (!u.port || u.port === "443") && PHOTO_HOSTS.some((re) => re.test(u.hostname.toLowerCase()));
  } catch {
    return false;
  }
};

// Downloads one store photo on the server and hands it back as a data URL (the browser can't fetch it itself).
export async function readStorePhoto(raw) {
  if (!photoHostOk(raw)) return { ok: false, reason: "That photo isn't from a supported store." };
  let url = raw;
  for (let hop = 0; hop <= MAX_HOPS; hop++) {
    let res;
    try {
      res = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(TIMEOUT_MS), headers: { accept: PHOTO_TYPES.join(","), "user-agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36" } });
    } catch {
      return { ok: false, reason: "Couldn't reach the store. Try again." };
    }
    if (res.status >= 300 && res.status < 400) {
      const next = new URL(res.headers.get("location") || "", url).toString();
      if (!photoHostOk(next)) return { ok: false, reason: "The photo moved somewhere outside the store." };
      url = next;
      continue;
    }
    if (!res.ok) return { ok: false, reason: `The store answered ${res.status}.` };
    const type = (res.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
    if (!PHOTO_TYPES.includes(type)) return { ok: false, reason: "That isn't a photo." };
    if (Number(res.headers.get("content-length") || 0) > PHOTO_MAX) return { ok: false, reason: "That photo is too big." };
    const reader = res.body.getReader();
    const chunks = [];
    let size = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > PHOTO_MAX) {
        reader.cancel().catch(() => {});
        return { ok: false, reason: "That photo is too big." };
      }
      chunks.push(Buffer.from(value));
    }
    return { ok: true, dataUrl: `data:${type};base64,${Buffer.concat(chunks).toString("base64")}` };
  }
  return { ok: false, reason: "Too many redirects." };
}
