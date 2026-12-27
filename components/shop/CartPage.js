"use client";

import Link from "next/link";
import { ArrowRight, Minus, Plus, Trash2 } from "lucide-react";
import GiftImage from "./GiftImage";
import { naira } from "../admin/ui";
import { WELCOME_GIFT } from "../WelcomeGift";
import { deliveryOf, deliveryText, linePrice } from "@/lib/catalog";
import { lineKey, setQty, useCart } from "@/lib/cart";
import { useGifts } from "@/lib/gifts-store";
import { useHydrated, useUser } from "@/lib/session";

export function useCartLines() {
  const cart = useCart();
  const gifts = useGifts();
  const lines = cart
    .map((c) => ({ ...c, key: lineKey(c), gift: gifts.find((g) => g.id === c.id && g.visible) }))
    .filter((l) => l.gift)
    .map((l) => ({ ...l, ship: deliveryOf(l.gift, l.delivery), unit: linePrice(l.gift, l.delivery) }));
  const subtotal = lines.reduce((s, l) => s + l.unit * l.qty, 0);
  const count = lines.reduce((s, l) => s + l.qty, 0);
  return { lines, subtotal, count };
}

export default function CartPage() {
  const hydrated = useHydrated();
  const user = useUser();
  const { lines, subtotal } = useCartLines();
  const blocked = lines.some((l) => !l.gift.inStock);

  return (
    <div className="wrap max-w-5xl pt-8 pb-20 sm:pt-12 lg:pb-28">
      <h1 className="font-display text-[clamp(1.9rem,1.2rem+3vw,3rem)] leading-[1.08] font-bold tracking-[-0.025em] text-ink">Your cart</h1>

      {!hydrated ? (
        <span className="skel mt-8 block h-32 rounded-[1.5rem]" />
      ) : lines.length === 0 ? (
        <div className="mt-8 rounded-[1.5rem] border border-dashed border-line px-6 py-14 text-center">
          <p className="font-display text-lg font-bold text-ink">Your cart is empty</p>
          <p className="mx-auto mt-2 max-w-sm text-[15px] text-body">Find something they&apos;ll love.</p>
          <Link href="/gifts" className="mt-6 inline-flex h-12 items-center rounded-full bg-brand px-6 font-semibold text-white hover:bg-brand-700">Browse gifts</Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
          <ul className="divide-y divide-line rounded-[1.5rem] border border-line bg-paper">
            {lines.map(({ id, key, qty, gift, ship, unit, note }, i) => (
              <li key={key} className="acc-in flex gap-4 p-4 xs:p-5" style={{ "--i": i }}>
                <Link href={`/gifts/${id}`} className="w-20 shrink-0 xs:w-24">
                  <GiftImage src={gift.photos?.[0]} alt={gift.name} className="aspect-[4/5] rounded-xl" />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <Link href={`/gifts/${id}`} className="line-clamp-2 font-semibold text-ink hover:text-brand">{gift.name}</Link>
                    <button type="button" onClick={() => setQty(key, 0)} aria-label={`Remove ${gift.name}`} className="grid size-9 shrink-0 place-items-center rounded-full text-muted hover:bg-gift-50 hover:text-gift"><Trash2 className="size-4" aria-hidden /></button>
                  </div>
                  {note && <p className="text-sm text-ink">&ldquo;{note}&rdquo;</p>}
                    <p className="text-sm text-body">{naira(unit)} · <span className={ship.key !== "standard" ? "font-semibold text-gift" : ""}>{deliveryText(ship)}</span></p>
                  {!gift.inStock && <p className="mt-1 text-sm font-semibold text-gift">Out of stock. Remove it to check out.</p>}
                  <div className="mt-auto flex items-center justify-between gap-3 pt-3">
                    <div className="inline-flex h-10 items-center rounded-full border border-line" role="group" aria-label={`Quantity of ${gift.name}`}>
                      <button type="button" onClick={() => setQty(key, qty - 1)} aria-label="One less" className="grid size-10 place-items-center rounded-full hover:text-brand"><Minus className="size-3.5" aria-hidden /></button>
                      <span className="w-6 text-center text-sm font-semibold tabular-nums">{qty}</span>
                      <button type="button" onClick={() => setQty(key, qty + 1)} disabled={qty >= 10} aria-label="One more" className="grid size-10 place-items-center rounded-full hover:text-brand disabled:opacity-30"><Plus className="size-3.5" aria-hidden /></button>
                    </div>
                    <p className="font-semibold text-ink tabular-nums">{naira(unit * qty)}</p>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <aside className="space-y-4 lg:sticky lg:top-24">
            <div className="rounded-[1.5rem] border border-line bg-brand-50/50 p-6">
              <dl className="space-y-3 text-[15px]">
                <div className="flex justify-between"><dt className="text-body">Gifts &amp; delivery</dt><dd className="font-semibold text-ink tabular-nums">{naira(subtotal)}</dd></div>
                <div className="flex justify-between gap-4"><dt className="text-body">Delivery</dt><dd className="text-right text-muted">Included in the prices above</dd></div>
                {user?.welcomeGift !== "used" && user && (
                  <div className="flex justify-between gap-4"><dt className="text-body">Welcome gift</dt><dd className="text-right font-semibold text-gift">{WELCOME_GIFT}</dd></div>
                )}
              </dl>
              <div className="mt-4 flex justify-between border-t border-line pt-4">
                <span className="font-semibold text-ink">Total</span>
                <span className="font-display text-xl font-bold text-ink tabular-nums">{naira(subtotal)}</span>
              </div>
              <Link href={blocked ? "#" : "/checkout"} aria-disabled={blocked} onClick={(e) => blocked && e.preventDefault()} className={`mt-5 inline-flex h-13 w-full items-center justify-center gap-2 rounded-full font-semibold text-white ${blocked ? "cursor-not-allowed bg-line text-muted" : "bg-gift shadow-lg shadow-gift/25 hover:bg-gift-700"}`}>
                Checkout <ArrowRight className="size-5" aria-hidden />
              </Link>
            </div>
            {!user && <p className="text-sm text-body"><Link href="/signup" className="font-semibold text-gift hover:underline">Sign up</Link> first to get {WELCOME_GIFT} on this order.</p>}
          </aside>
        </div>
      )}
    </div>
  );
}
