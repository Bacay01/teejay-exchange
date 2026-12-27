// Shop lists shared by the admin form, the shop filters and the server checks.
import { OCCASIONS, RECIPIENTS, SECTIONS } from "./site";

export const CATEGORIES = [
  { slug: "perfume-beauty", label: "Perfume & beauty" },
  { slug: "jewellery-watches", label: "Jewellery & watches" },
  { slug: "flowers-plants", label: "Flowers & plants" },
  { slug: "fashion", label: "Fashion" },
  { slug: "bags-wallets", label: "Bags & wallets" },
  { slug: "tech", label: "Tech & gadgets" },
  { slug: "treats", label: "Sweets & treats" },
  { slug: "home", label: "Home & decor" },
  { slug: "kids", label: "Toys & kids" },
  { slug: "hampers", label: "Hampers" },
];

export const PRICE_BANDS = [
  { slug: "under-30", label: "Under ₦30,000", min: 0, max: 29_999 },
  { slug: "30-80", label: "₦30,000 – ₦80,000", min: 30_000, max: 80_000 },
  { slug: "80-150", label: "₦80,000 – ₦150,000", min: 80_001, max: 150_000 },
  { slug: "150-plus", label: "Above ₦150,000", min: 150_001, max: Infinity },
];

export const SORTS = [
  { slug: "new", label: "Newest" },
  { slug: "price-asc", label: "Price: low to high" },
  { slug: "price-desc", label: "Price: high to low" },
];

export const OCCASION_SLUGS = OCCASIONS.map((o) => o.slug);
export const RECIPIENT_SLUGS = RECIPIENTS.map((r) => r.slug);
export const CATEGORY_SLUGS = CATEGORIES.map((c) => c.slug);
export const SECTION_SLUGS = SECTIONS.map((s) => s.slug);
export const DELIVERY_KEYS = ["standard", "express"];
export const DEFAULT_STANDARD_DAYS = "5–7 days";

// Older gifts saved before sections/delivery existed get sensible defaults.
export function withGiftDefaults(g) {
  if (!g || (g.section && g.standardDays)) return g;
  const r = g.recipients || [];
  const section = g.section || (r.includes("for-her") && !r.includes("for-him") ? "her" : r.includes("for-him") && !r.includes("for-her") ? "him" : "everyone");
  return { express: false, expressFee: undefined, expressDays: "", editorsPick: false, ...g, section, standardDays: g.standardDays || DEFAULT_STANDARD_DAYS };
}

// Standard is included in the price. Express adds the gift's own express fee.
export function deliveryOptionsOf(g) {
  const out = [{ key: "standard", label: "Standard", days: g.standardDays || DEFAULT_STANDARD_DAYS, fee: 0 }];
  if (g.express && g.expressFee > 0) out.push({ key: "express", label: "Express", days: g.expressDays || "1–2 days", fee: g.expressFee });
  return out;
}
export const deliveryOf = (g, key) => deliveryOptionsOf(g).find((d) => d.key === key) || deliveryOptionsOf(g)[0];
export const linePrice = (g, key) => priceNow(g) + deliveryOf(g, key).fee;

export const labelOf = (list, slug) => list.find((x) => x.slug === slug)?.label ?? slug;
export const priceNow = (g) => (g.salePrice && g.salePrice < g.price ? g.salePrice : g.price);
export const MAX_GIFT_PHOTOS = 4;
