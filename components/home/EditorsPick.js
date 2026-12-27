"use client";

import Link from "next/link";
import { ArrowRight, Truck } from "lucide-react";
import GiftImage from "../shop/GiftImage";
import TJMark from "../brand/TJMark";
import { naira } from "../admin/ui";
import { deliveryOptionsOf, priceNow } from "@/lib/catalog";
import { useGifts } from "@/lib/gifts-store";
import { useHydrated } from "@/lib/session";

// One gift TeeJay chooses in Admin → Gifts, shown big on the home page.
export default function EditorsPick() {
  const hydrated = useHydrated();
  const g = useGifts().find((x) => x.editorsPick && x.visible && x.inStock);
  if (!hydrated || !g) return null;
  const sale = g.salePrice && g.salePrice < g.price;
  const fastest = deliveryOptionsOf(g).at(-1);

  return (
    <section aria-labelledby="pick-title" className="pb-20 sm:pb-24 lg:pb-28">
      <div className="wrap">
        <div className="grid overflow-hidden rounded-[2rem] bg-ink text-white lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
          <Link href={`/gifts/${g.id}`} className="group relative block overflow-hidden" tabIndex={-1} aria-hidden>
            <GiftImage src={g.photos?.[0]} alt="" sizes="(min-width: 1024px) 55vw, 100vw" className="aspect-[4/3] transition-transform duration-700 ease-out group-hover:scale-105 lg:aspect-auto lg:h-full lg:min-h-[28rem]" />
          </Link>
          <div className="flex flex-col justify-center p-6 xs:p-8 lg:p-12">
            <p className="inline-flex items-center gap-2 text-[12px] font-bold tracking-[0.16em] text-white/70 uppercase">
              <span className="grid size-7 place-items-center rounded-full bg-white"><TJMark className="h-3.5 w-auto text-brand" /></span>
              Editor&apos;s pick
            </p>
            <h2 id="pick-title" className="mt-5 font-display text-[clamp(1.7rem,1.2rem+2.2vw,2.8rem)] leading-[1.08] font-bold tracking-[-0.02em] text-balance">{g.name}</h2>
            {g.description && <p className="mt-4 max-w-md leading-relaxed text-white/75">{g.description}</p>}
            <p className="mt-6 flex flex-wrap items-baseline gap-x-3">
              <span className="font-display text-3xl font-bold">{naira(priceNow(g))}</span>
              {sale && <span className="text-lg text-white/50 line-through">{naira(g.price)}</span>}
            </p>
            <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-white/70">
              <Truck className="size-4" aria-hidden /> {fastest.key === "same-day" ? "Can arrive today with same-day delivery" : `Delivered in ${fastest.days}${fastest.key === "express" ? " with fast delivery to the USA" : ""}`}
            </p>
            <Link href={`/gifts/${g.id}`} className="mt-8 inline-flex h-13 w-fit items-center gap-2 rounded-full bg-paper px-6 font-semibold text-ink transition-colors hover:bg-gift hover:text-white">
              View gift <ArrowRight className="size-5" aria-hidden />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
