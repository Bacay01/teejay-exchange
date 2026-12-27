"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import GiftImage from "./GiftImage";
import { naira } from "../admin/ui";
import { deliveryOptionsOf, priceNow } from "@/lib/catalog";
import { toggleSaved } from "@/lib/cart";

export default function GiftCard({ g, saved, i = 0 }) {
  const sale = g.salePrice && g.salePrice < g.price;
  const ship = deliveryOptionsOf(g);
  const keys = ship.map((d) => d.key);
  const express = keys.includes("express");
  const sameDay = keys.includes("same-day");
  const many = ship.length > 1;
  return (
    <li className="gift-in group relative" style={{ "--i": Math.min(i, 11) }}>
      <Link href={`/gifts/${g.id}`} className="block rounded-[1.25rem] outline-offset-4">
        <div className="relative overflow-hidden rounded-[1.25rem]">
          <GiftImage src={g.photos?.[0]} alt={g.name} className="aspect-[4/5] transition-transform duration-500 group-hover:scale-[1.03]" />
          <span className="absolute top-3 left-3 flex flex-col items-start gap-1.5">
            {sale && <span className="rounded-full bg-gift px-2.5 py-1 text-[11px] font-bold text-white">Sale</span>}
            {sameDay && <span className="rounded-full bg-gift px-2.5 py-1 text-[10px] font-bold tracking-[0.12em] text-white uppercase">Same-day</span>}
            {express && <span className="rounded-full bg-ink/85 px-2.5 py-1 text-[10px] font-bold tracking-[0.12em] text-white uppercase backdrop-blur">Fast · USA</span>}
            {g.personalized && <span className="rounded-full bg-brand px-2.5 py-1 text-[10px] font-bold tracking-[0.12em] text-white uppercase">Personalise</span>}
          </span>
          {!g.inStock && <span className="absolute inset-x-3 bottom-3 rounded-full bg-ink/75 py-1.5 text-center text-xs font-semibold text-white backdrop-blur">Out of stock</span>}
        </div>
        <div className="mt-3 px-0.5">
          <p className="line-clamp-2 text-[15px] leading-snug font-semibold text-ink">{g.name}</p>
          <p className="mt-1 text-[15px]">
            {many && <span className="text-sm text-muted">From </span>}
            <span className={`font-semibold ${sale ? "text-gift" : "text-ink"}`}>{naira(priceNow(g))}</span>
            {sale && <span className="ml-1.5 text-sm text-muted line-through">{naira(g.price)}</span>}
          </p>
          <p className="mt-0.5 text-xs text-muted">
            {sameDay ? (express ? "Same-day, fast (USA) or standard" : "Same-day or standard delivery") : express ? `Standard or fast to the USA` : `Delivery in ${ship[0].days}`}
          </p>
        </div>
      </Link>
      <button
        type="button"
        onClick={() => toggleSaved(g.id)}
        aria-pressed={saved}
        aria-label={saved ? `Remove ${g.name} from saved` : `Save ${g.name}`}
        className="absolute top-2.5 right-2.5 grid size-10 place-items-center rounded-full bg-paper/90 shadow-sm backdrop-blur transition-transform active:scale-90"
      >
        <Heart className={`size-[18px] transition-colors ${saved ? "fill-gift text-gift" : "text-ink"}`} aria-hidden />
      </button>
    </li>
  );
}

export function GiftCardSkeleton({ n = 8 }) {
  return Array.from({ length: n }, (_, k) => (
    <li key={k} aria-hidden>
      <span className="skel block aspect-[4/5] rounded-[1.25rem]" style={{ "--k": k % 4 }} />
      <span className="skel mt-3 block h-4 w-3/4 rounded-full" />
      <span className="skel mt-2 block h-4 w-1/3 rounded-full" />
    </li>
  ));
}
