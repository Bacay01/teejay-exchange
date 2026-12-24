"use client";

import Link from "next/link";
import GiftCard, { GiftCardSkeleton } from "./GiftCard";
import { useSaved } from "@/lib/cart";
import { useGifts } from "@/lib/gifts-store";
import { useHydrated } from "@/lib/session";

export default function SavedPage() {
  const hydrated = useHydrated();
  const saved = useSaved();
  const gifts = useGifts().filter((g) => g.visible && saved.includes(g.id));
  return (
    <div className="wrap pt-8 pb-20 sm:pt-12 lg:pb-28">
      <h1 className="font-display text-[clamp(1.9rem,1.2rem+3vw,3rem)] leading-[1.08] font-bold tracking-[-0.025em] text-ink">Saved gifts</h1>
      {!hydrated ? (
        <ul className="mt-8 grid grid-cols-1 gap-x-4 gap-y-8 min-[340px]:grid-cols-2 md:grid-cols-4"><GiftCardSkeleton n={4} /></ul>
      ) : gifts.length === 0 ? (
        <div className="mt-8 rounded-[1.5rem] border border-dashed border-line px-6 py-14 text-center">
          <p className="font-display text-lg font-bold text-ink">Nothing saved yet</p>
          <p className="mt-2 text-[15px] text-body">Tap the heart on any gift to keep it here.</p>
          <Link href="/gifts" className="mt-6 inline-flex h-12 items-center rounded-full bg-brand px-6 font-semibold text-white">Browse gifts</Link>
        </div>
      ) : (
        <ul className="mt-8 grid grid-cols-1 gap-x-4 gap-y-8 min-[340px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
          {gifts.map((g, i) => <GiftCard key={g.id} g={g} i={i} saved />)}
        </ul>
      )}
    </div>
  );
}
