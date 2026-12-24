// Shop lists shared by the admin form, the shop filters and the server checks.
import { OCCASIONS, RECIPIENTS } from "./site";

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

export const labelOf = (list, slug) => list.find((x) => x.slug === slug)?.label ?? slug;
export const priceNow = (g) => (g.salePrice && g.salePrice < g.price ? g.salePrice : g.price);
export const MAX_GIFT_PHOTOS = 4;
