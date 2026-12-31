// Shop lists shared by the admin form, the shop filters and the server checks.
import { OCCASIONS, RECIPIENTS, SECTIONS } from "./site";

export const CATEGORIES = [
  { slug: "perfume-beauty", label: "Perfume & beauty", short: "Beauty" },
  { slug: "jewellery-watches", label: "Jewellery & watches", short: "Jewellery" },
  { slug: "flowers-plants", label: "Flowers & plants", short: "Flowers" },
  { slug: "fashion", label: "Fashion", short: "Fashion" },
  { slug: "bags-wallets", label: "Bags & wallets", short: "Bags" },
  { slug: "tech", label: "Tech & gadgets", short: "Tech" },
  { slug: "treats", label: "Sweets & treats", short: "Treats" },
  { slug: "home", label: "Home & decor", short: "Home" },
  { slug: "kids", label: "Toys & kids", short: "Kids" },
  { slug: "hampers", label: "Hampers", short: "Hampers" },
];

// Shop price slider, like Kash: ₦0 to ₦1,000,000 in ₦5,000 steps
export const PRICE_MAX = 1_000_000;
export const PRICE_STEP = 5_000;

export const SORTS = [
  { slug: "popular", label: "Most popular" },
  { slug: "new", label: "Newest" },
  { slug: "price-asc", label: "Price: low to high" },
  { slug: "price-desc", label: "Price: high to low" },
];

export const OCCASION_SLUGS = OCCASIONS.map((o) => o.slug);
export const RECIPIENT_SLUGS = RECIPIENTS.map((r) => r.slug);
export const CATEGORY_SLUGS = CATEGORIES.map((c) => c.slug);
export const SECTION_SLUGS = SECTIONS.map((s) => s.slug);
export const DELIVERY_KEYS = ["standard", "express", "same-day"];

// Edible and fresh gifts (flowers, cakes, treats) can arrive today in these countries,
// through local couriers.
export const SAME_DAY_COUNTRIES = ["United States", "Canada", "United Kingdom", "Australia"];
export const SAME_DAY_PLACES = "USA, Canada, UK and Australia";
// TeeJay's delivery times
export const DEFAULT_STANDARD_DAYS = "7–12 days"; // everything else, anywhere
export const PERSONALISED_DAYS = "7–15 days"; // made with their name, photo or message
export const FAST_DAYS = "2–5 days"; // fast delivery, USA only, not for personalised gifts
export const FAST_COUNTRIES = ["United States"];
export const FAST_FEE = 10_000; // TeeJay's fast-delivery fee to the USA, the same on every gift that isn't personalised
export const CARD_FEE = 10_000; // adding a greeting card with a message

// Older gifts saved before sections/delivery existed get sensible defaults.
export function withGiftDefaults(g) {
  if (!g || (g.section && g.standardDays)) return g;
  const r = g.recipients || [];
  const section = g.section || (r.includes("for-her") && !r.includes("for-him") ? "her" : r.includes("for-him") && !r.includes("for-her") ? "him" : "everyone");
  return { express: false, expressFee: undefined, expressDays: "", personalized: false, sameDay: false, sameDayFee: undefined, editorsPick: false, ...g, section, standardDays: g.standardDays || DEFAULT_STANDARD_DAYS };
}

// Standard is included in the price. Fast (USA) adds FAST_FEE on every gift that isn't personalised.
// Same-day is only on fresh and edible gifts (switched on per gift); its fee is optional, blank = free.
export function deliveryOptionsOf(g) {
  const out = [{ key: "standard", label: "Standard", days: g.personalized ? PERSONALISED_DAYS : DEFAULT_STANDARD_DAYS, fee: 0 }];
  if (!g.personalized) out.push({ key: "express", label: "Fast (USA)", days: FAST_DAYS, fee: FAST_FEE, where: "USA" });
  if (g.sameDay) out.push({ key: "same-day", label: "Same-day", days: "today", fee: g.sameDayFee > 0 ? g.sameDayFee : 0, where: SAME_DAY_PLACES });
  return out;
}
// "Same-day · today", "Fast (USA) · 2–5 days"
export const deliveryText = (d) => `${d.label} · ${d.days}`;
export const isPersonalised = (g) => !!g.personalized;
export const hasSameDay = (g) => deliveryOptionsOf(g).some((d) => d.key === "same-day");
export const hasExpress = (g) => deliveryOptionsOf(g).some((d) => d.key === "express");
export const deliveryOf = (g, key) => deliveryOptionsOf(g).find((d) => d.key === key) || deliveryOptionsOf(g)[0];
export const linePrice = (g, key) => priceNow(g) + deliveryOf(g, key).fee;

export const labelOf = (list, slug) => list.find((x) => x.slug === slug)?.label ?? slug;
export const priceNow = (g) => (g.salePrice && g.salePrice < g.price ? g.salePrice : g.price);
export const MAX_GIFT_PHOTOS = 10;
