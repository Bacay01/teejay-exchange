"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { CATEGORIES } from "@/lib/catalog";

// Kash-style category row: All gifts, Same-day, Personalised, Fast (USA), every category, then Find me a gift.
export const CATEGORY_LINKS = [
  { href: "/gifts", label: "All gifts", match: (p, q) => p === "/gifts" && !q.get("category") && !q.get("express") && !q.get("sameday") && !q.get("personal") },
  { href: "/gifts?sameday=1", label: "Same-day delivery", short: "Same-day", match: (p, q) => p === "/gifts" && q.get("sameday") === "1" && !q.get("category") },
  { href: "/gifts?personal=1", label: "Personalised", short: "Personalised", match: (p, q) => p === "/gifts" && q.get("personal") === "1" && !q.get("category") },
  { href: "/gifts?express=1", label: "Fast delivery (USA)", short: "Fast (USA)", match: (p, q) => p === "/gifts" && q.get("express") === "1" && !q.get("category") },
  ...CATEGORIES.map((c) => ({ href: `/gifts?category=${c.slug}`, label: c.label, short: c.short, match: (p, q) => p === "/gifts" && q.get("category") === c.slug })),
];

function Links({ variant }) {
  const path = usePathname();
  const q = useSearchParams();
  const bar = variant === "bar";
  return (
    <>
      {CATEGORY_LINKS.map((l) => {
        const on = l.match(path, q);
        return (
          <Link
            key={l.href}
            href={l.href}
            aria-current={on ? "page" : undefined}
            className={
              bar
                ? `relative shrink-0 px-2.5 py-2 text-[13.5px] font-medium whitespace-nowrap transition-colors xl:px-3 ${on ? "text-brand after:absolute after:inset-x-2.5 after:-bottom-px after:h-0.5 after:rounded-full after:bg-brand" : "text-body hover:text-brand"}`
                : `h-9 shrink-0 snap-start rounded-full border px-3.5 text-sm leading-9 font-medium whitespace-nowrap transition-colors ${on ? "border-brand bg-brand text-white" : "border-line bg-paper text-body hover:border-brand/40"}`
            }
          >
            {bar ? l.short || l.label : l.label}
          </Link>
        );
      })}
      <Link
        href="/find"
        className={
          bar
            ? "shrink-0 px-2.5 py-2 text-[13.5px] font-semibold whitespace-nowrap text-gift hover:underline xl:px-3"
            : "h-9 shrink-0 snap-start rounded-full bg-gift-50 px-3.5 text-sm leading-9 font-semibold whitespace-nowrap text-gift"
        }
      >
        Find me a gift
      </Link>
    </>
  );
}

const Fallback = ({ variant }) => (
  <>
    {CATEGORY_LINKS.map((l) => (
      <Link key={l.href} href={l.href} className={variant === "bar" ? "shrink-0 px-2.5 py-2 text-[13.5px] font-medium whitespace-nowrap text-body" : "h-9 shrink-0 rounded-full border border-line px-3.5 text-sm leading-9 whitespace-nowrap text-body"}>
        {variant === "bar" ? l.short || l.label : l.label}
      </Link>
    ))}
  </>
);

export { Links as CategoryLinks, Fallback as CategoryLinksFallback };
