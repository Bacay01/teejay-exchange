// Forgiving gift search: half-typed words ("gy sho"), small typos ("neckace"),
// and related words ("gym shoes" finds sneakers). Runs in the browser, no network.
import { CATEGORIES, labelOf } from "./catalog";
import { OCCASIONS, RECIPIENTS, SECTIONS } from "./site";

// Words people type → words that may be on the gift. Both directions are used.
const RELATED = [
  ["shoe", "shoes", "sneaker", "sneakers", "trainer", "trainers", "footwear", "kicks", "canvas", "running"],
  ["gym", "fitness", "workout", "sport", "sports", "running", "exercise", "training", "sneakers", "trainers"],
  ["watch", "watches", "smartwatch", "timepiece", "wristwatch"],
  ["perfume", "parfum", "fragrance", "scent", "cologne", "eau", "spray"],
  ["flower", "flowers", "rose", "roses", "bouquet", "floral", "bloom"],
  ["bag", "bags", "handbag", "purse", "tote", "clutch"],
  ["wallet", "wallets", "cardholder", "card", "purse", "bifold"],
  ["jewellery", "jewelry", "necklace", "pendant", "chain", "ring", "earrings", "bracelet", "gold"],
  ["chocolate", "chocolates", "pralines", "sweets", "candy", "treats", "cocoa"],
  ["headphones", "headphone", "earphones", "earbuds", "headset", "audio", "bluetooth", "music"],
  ["phone", "tech", "gadget", "gadgets", "electronics", "smart", "wireless"],
  ["skincare", "skin", "beauty", "cream", "serum", "moisturiser", "moisturizer", "cleanser", "makeup"],
  ["candle", "candles", "scented", "aroma"],
  ["mug", "cup", "coffee", "tea"],
  ["frame", "photo", "picture", "memory", "keepsake"],
  ["scarf", "headwrap", "silk", "shawl"],
  ["clothes", "clothing", "fashion", "outfit", "wear", "dress", "shirt", "scarf"],
  ["teddy", "bear", "plush", "stuffed", "cuddly"],
  ["toy", "toys", "kids", "child", "children", "baby", "newborn", "play"],
  ["wine", "glass", "glasses", "drinks", "toast"],
  ["hamper", "basket", "box", "set"],
  ["home", "decor", "house", "kitchen"],
  ["men", "man", "male", "him", "husband", "boyfriend", "dad", "father", "brother"],
  ["women", "woman", "female", "her", "wife", "girlfriend", "mum", "mom", "mother", "sister"],
  ["valentine", "valentines", "love", "romantic", "partner"],
  ["personalised", "personalized", "personalise", "personalize", "custom", "customised", "customized", "engraved", "name", "photo", "print"],
];

const norm = (s) =>
  String(s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ");
const words = (s) => norm(s).split(/\s+/).filter(Boolean);

// Filler words people type that shouldn't have to match ("a gift for my wife")
const STOP = new Set("a an the and or for to of in on with my our your his her their me i we you need want looking buy get send some something gift gifts present presents".split(" "));

const RELATED_INDEX = new Map(); // word → set of related words
for (const group of RELATED) for (const w of group) {
  const set = RELATED_INDEX.get(w) || new Set();
  group.forEach((x) => x !== w && set.add(x));
  RELATED_INDEX.set(w, set);
}
const RELATED_KEYS = [...RELATED_INDEX.keys()];

// Small, fast edit distance with an early stop
function close(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return false;
  // Levenshtein plus "swapped neighbours count as one" (candel → candle)
  let back = null;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let best = i;
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (back && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) cur[j] = Math.min(cur[j], back[j - 2] + 1);
      best = Math.min(best, cur[j]);
    }
    if (best > max) return false;
    back = prev;
    prev = cur;
  }
  return prev[b.length] <= max;
}
const typoAllowance = (t) => (t.length >= 7 ? 2 : t.length >= 4 ? 1 : 0);

// How well one typed word matches one gift word (0 = not at all)
function wordScore(t, w) {
  if (w === t) return 3;
  if (t.length >= 2 && w.startsWith(t)) return 2.6;
  const max = typoAllowance(t);
  if (max && (close(t, w, max) || (w.length > t.length && close(t, w.slice(0, t.length), max)))) return 1.6;
  if (t.length >= 4 && w.includes(t)) return 1.4;
  return 0;
}

// The typed word, plus related words for whatever it looks like ("sho" → shoes → sneakers…)
function expand(t) {
  const out = new Set();
  for (const k of RELATED_KEYS) {
    if (k === t || (t.length >= 2 && k.startsWith(t)) || (typoAllowance(t) && close(t, k, typoAllowance(t)))) {
      RELATED_INDEX.get(k).forEach((x) => out.add(x));
      out.add(k);
    }
  }
  out.delete(t);
  return [...out];
}

function giftFields(g) {
  return {
    name: words(g.name),
    tags: words([g.personalized ? "personalised custom" : "", labelOf(CATEGORIES, g.category), labelOf(SECTIONS, g.section), ...(g.occasions || []).map((o) => labelOf(OCCASIONS, o)), ...(g.recipients || []).map((r) => labelOf(RECIPIENTS, r))].join(" ")),
    body: words(g.description),
  };
}

// Best match for one typed word, plus a small bonus for each extra place it shows up
function tokenScore(t, related, f) {
  const weights = [["name", 2], ["tags", 1.3], ["body", 1]];
  let best = 0;
  let fields = 0;
  for (const [field, wt] of weights) {
    let here = 0;
    for (const w of f[field]) here = Math.max(here, wordScore(t, w) * wt);
    if (here < 2) for (const r of related) if (f[field].includes(r)) here = Math.max(here, 1.2 * wt);
    if (here > 0) fields++;
    best = Math.max(best, here);
  }
  return best ? best + 0.3 * (fields - 1) : 0;
}

/**
 * Search gifts. Returns { exact, close }:
 *  exact = gifts that match every typed word (best first)
 *  close = gifts that match some of the words, for "closest gifts" when exact is empty
 */
export function searchGifts(gifts, query) {
  const all = [...new Set(words(query))];
  const tokens = (all.filter((t) => !STOP.has(t)).length ? all.filter((t) => !STOP.has(t)) : all).slice(0, 8);
  if (!tokens.length) return { exact: gifts, close: [], tokens };
  const expanded = tokens.map((t) => [t, expand(t)]);
  const scored = gifts.map((g) => {
    const f = giftFields(g);
    const per = expanded.map(([t, rel]) => tokenScore(t, rel, f));
    // split words typed apart: "skin care" → skincare, "head phone" → headphones
    for (let i = 0; i + 1 < tokens.length; i++) {
      const joined = tokens[i] + tokens[i + 1];
      const hit = [...f.name, ...f.tags, ...f.body].some((w) => wordScore(joined, w) >= 2.6);
      if (hit) per[i] = per[i + 1] = Math.max(per[i], per[i + 1], 5);
    }
    return { g, score: per.reduce((s, x) => s + x, 0), hits: per.filter((x) => x > 0).length };
  });
  const byScore = (a, b) => b.score - a.score;
  const exact = scored.filter((x) => x.hits === tokens.length).sort(byScore).map((x) => x.g);
  const near = scored.filter((x) => x.hits > 0 && x.hits < tokens.length).sort((a, b) => b.hits - a.hits || byScore(a, b)).map((x) => x.g);
  return { exact, close: near, tokens };
}
