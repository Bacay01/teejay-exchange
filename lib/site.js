export const SITE = {
  name: "TeeJay Exchange",
  tagline: "Hub For All Profitable Deals",
  whatsapp: "2349064290521",
  whatsappDisplay: "0906 429 0521",
};

// TeeJay's account for customers paying by bank transfer.
// Fill in accountNumber and accountName; until then checkout says payment details come on WhatsApp.
export const PAYMENT = {
  bank: "Moniepoint MFB",
  accountNumber: "",
  accountName: "",
};

export const waLink = (text = "Hi TeeJay Exchange, I'd like help finding a gift.") =>
  `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`;

export const OCCASIONS = [
  { slug: "birthday", label: "Birthday" },
  { slug: "anniversary", label: "Anniversary" },
  { slug: "valentines", label: "Valentine's" },
  { slug: "wedding", label: "Wedding" },
  { slug: "new-baby", label: "New baby" },
  { slug: "graduation", label: "Graduation" },
  { slug: "thank-you", label: "Thank you" },
  { slug: "just-because", label: "Just because" },
];

export const RECIPIENTS = [
  { slug: "for-her", label: "For her" },
  { slug: "for-him", label: "For him" },
  { slug: "for-kids", label: "For kids" },
  { slug: "for-parents", label: "For parents" },
];

// The three shop sections TeeJay asked for
export const SECTIONS = [
  { slug: "him", label: "For Him", short: "Him" },
  { slug: "her", label: "For Her", short: "Her" },
  { slug: "everyone", label: "For Everyone", short: "Everyone" },
];

export const NAV = [
  { href: "/gifts", label: "Gifts" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/track", label: "Track a gift" },
  { href: "/contact", label: "Contact" },
];
