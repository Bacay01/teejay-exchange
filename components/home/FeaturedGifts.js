"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import GiftCard, { GiftCardSkeleton } from "../shop/GiftCard";
import { useGifts } from "@/lib/gifts-store";
import { useSaved } from "@/lib/cart";
import { useHydrated } from "@/lib/session";

// A short row of gifts on the home page: sale items first, then the newest.
export default function FeaturedGifts() {
  const hydrated = useHydrated();
  const saved = useSaved();
  const gifts = useGifts()
    .filter((g) => g.visible && g.inStock)
    .sort((a, b) => Number(!!b.salePrice) - Number(!!a.salePrice) || (b.createdAt || 0) - (a.createdAt || 0))
    .slice(0, 8);

  if (hydrated && gifts.length === 0) return null;

  return (
    <section aria-labelledby="feat-title" className="pb-20 sm:pb-24 lg:pb-28">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="feat-title" className="font-display text-[clamp(1.6rem,1.2rem+2vw,2.4rem)] leading-tight font-bold tracking-[-0.02em] text-ink">
            Gifts people love
          </h2>
          <Link href="/gifts" className="inline-flex items-center gap-1 text-[15px] font-semibold text-brand hover:underline">
            Shop all <ArrowUpRight className="size-4" aria-hidden />
          </Link>
        </div>
        <ul className="mt-8 grid grid-cols-1 gap-x-4 gap-y-8 min-[340px]:grid-cols-2 md:grid-cols-4">
          {!hydrated ? <GiftCardSkeleton n={4} /> : gifts.map((g, i) => <GiftCard key={g.id} g={g} i={i} saved={saved.includes(g.id)} />)}
        </ul>
      </div>
    </section>
  );
}
