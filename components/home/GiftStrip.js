"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import GiftCard from "../shop/GiftCard";
import { useGifts } from "@/lib/gifts-store";
import { useSaved } from "@/lib/cart";
import { useHydrated } from "@/lib/session";

// A row of up to 4 gifts on the home page (same-day, personalised…). Hidden when empty.
export default function GiftStrip({ id, eyebrow, title, text, href, pick }) {
  const hydrated = useHydrated();
  const saved = useSaved();
  const gifts = useGifts().filter((g) => g.visible && g.inStock && pick(g)).slice(0, 4);
  if (!hydrated || gifts.length === 0) return null;
  return (
    <section aria-labelledby={id} className="pb-20 sm:pb-24 lg:pb-28">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-[13px] font-semibold tracking-wider text-gift uppercase">{eyebrow}</p>
            <h2 id={id} className="mt-3 font-display text-[clamp(1.6rem,1.2rem+2vw,2.4rem)] leading-tight font-bold tracking-[-0.02em] text-ink">{title}</h2>
            <p className="mt-2 text-[15px] leading-relaxed text-body">{text}</p>
          </div>
          <Link href={href} className="inline-flex items-center gap-1 text-[15px] font-semibold text-brand hover:underline">
            View all <ArrowUpRight className="size-4" aria-hidden />
          </Link>
        </div>
        <ul className="mt-8 grid grid-cols-1 gap-x-4 gap-y-8 min-[340px]:grid-cols-2 md:grid-cols-4">
          {gifts.map((g, i) => <GiftCard key={g.id} g={g} i={i} saved={saved.includes(g.id)} />)}
        </ul>
      </div>
    </section>
  );
}
