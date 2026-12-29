"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useRef, useState } from "react";
import { ArrowLeft, Check, Clock, Heart, Minus, Plus, ShoppingBag, Truck, Zap } from "lucide-react";
import TJMark from "../brand/TJMark";
import GiftImage from "./GiftImage";
import GiftCard from "./GiftCard";
import { naira } from "../admin/ui";
import { CATEGORIES, PERSONALISED_DAYS, SAME_DAY_PLACES, deliveryOptionsOf, labelOf, linePrice } from "@/lib/catalog";
import { OCCASIONS, RECIPIENTS, SECTIONS } from "@/lib/site";
import { useGifts } from "@/lib/gifts-store";
import { addToCart, toggleSaved, useSaved } from "@/lib/cart";
import { useHydrated } from "@/lib/session";

export default function GiftPage() {
  const { id } = useParams();
  const hydrated = useHydrated();
  const all = useGifts();
  const saved = useSaved();
  const g = all.find((x) => x.id === id && x.visible);
  const [qty, setQty] = useState(1);
  const [slide, setSlide] = useState(0);
  const [added, setAdded] = useState(false);
  const [ship, setShip] = useState("standard");
  const [note, setNote] = useState("");
  const [noteError, setNoteError] = useState("");
  const track = useRef(null);

  if (!hydrated) return <GiftSkeleton />;
  if (!g) {
    return (
      <div className="wrap py-24 text-center">
        <h1 className="font-display text-2xl font-bold text-ink">This gift isn&apos;t available</h1>
        <p className="mt-3 text-body">It may have sold out or been removed.</p>
        <Link href="/gifts" className="mt-8 inline-flex h-12 items-center rounded-full bg-brand px-6 font-semibold text-white">Browse gifts</Link>
      </div>
    );
  }

  const photos = g.photos?.length ? g.photos : [null];
  const sale = g.salePrice && g.salePrice < g.price;
  const isSaved = saved.includes(g.id);
  const related = all
    .filter((x) => x.visible && x.id !== g.id && (x.category === g.category || x.occasions?.some((o) => g.occasions?.includes(o))))
    .slice(0, 4);

  const goTo = (i) => {
    setSlide(i);
    const el = track.current;
    el?.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
  };

  const options = deliveryOptionsOf(g);
  const choice = options.find((o) => o.key === ship) || options[0];
  const price = linePrice(g, choice.key);

  const add = () => {
    if (g.personalized && note.trim().length < 2) {
      setNoteError("Tell us what to add, like a name or a short message");
      document.getElementById("note")?.focus();
      return;
    }
    addToCart(g.id, qty, choice.key, g.personalized ? note : "");
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  return (
    <div className="wrap pt-6 pb-20 sm:pt-10 lg:pb-28">
      <Link href="/gifts" className="inline-flex items-center gap-2 text-sm font-semibold text-body hover:text-brand">
        <ArrowLeft className="size-4" aria-hidden /> All gifts
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-14">
        {/* gallery: swipe on phones, thumbnails on bigger screens */}
        <div className="min-w-0">
          <div
            ref={track}
            onScroll={(e) => setSlide(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
            className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto rounded-[1.5rem]"
            data-no-ptr
            aria-label="Gift photos"
          >
            {photos.map((src, i) => (
              <div key={i} className="w-full shrink-0 snap-center">
                <GiftImage src={src} alt={`${g.name}, photo ${i + 1}`} className="aspect-[4/5]" sizes="(min-width: 1024px) 55vw, 100vw" priority={i === 0} />
              </div>
            ))}
          </div>
          {photos.length > 1 && (
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
              {photos.map((src, i) => (
                <button key={i} type="button" onClick={() => goTo(i)} aria-label={`Show photo ${i + 1}`} aria-current={slide === i} className={`overflow-hidden rounded-xl transition-all ${slide === i ? "ring-2 ring-brand" : "opacity-60 hover:opacity-100"}`}>
                  <GiftImage src={src} alt="" sizes="64px" className="hidden size-16 sm:block" />
                  <span className={`block h-2 rounded-full sm:hidden ${slide === i ? "w-6 bg-brand" : "w-2 bg-line"}`} />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="min-w-0 lg:pt-4">
          <p className="text-sm font-medium text-muted">
            {labelOf(SECTIONS, g.section)} · {labelOf(CATEGORIES, g.category)}
            {g.personalized && <span className="ml-2 rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-bold tracking-wider text-brand uppercase">Personalised</span>}
          </p>
          <h1 className="mt-1 font-display text-[clamp(1.7rem,1.2rem+2vw,2.6rem)] leading-tight font-bold tracking-[-0.02em] text-ink">{g.name}</h1>
          <p className="mt-4 flex flex-wrap items-baseline gap-x-3">
            <span className={`font-display text-3xl font-bold tabular-nums ${sale ? "text-gift" : "text-ink"}`} aria-live="polite">{naira(price)}</span>
            {sale && <span className="text-lg text-muted line-through">{naira(g.price + choice.fee)}</span>}
          </p>
          <p className="mt-2 flex flex-wrap items-center gap-x-2 text-sm font-semibold">
            <span className="inline-flex items-center gap-1.5 text-brand"><Truck className="size-4" aria-hidden /> {choice.key === "same-day" ? "Arrives today" : choice.days}</span>
            <span className="text-muted" aria-hidden>·</span>
            <span className={g.inStock ? "text-emerald-700" : "text-gift"}>{g.inStock ? "In stock" : "Out of stock"}</span>
          </p>

          {g.description && <p className="mt-6 max-w-prose leading-relaxed whitespace-pre-line text-body">{g.description}</p>}

          <div className="mt-6 flex flex-wrap gap-2">
            {[...(g.occasions || []).map((s) => labelOf(OCCASIONS, s)), ...(g.recipients || []).map((s) => labelOf(RECIPIENTS, s))].map((t) => (
              <span key={t} className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand">{t}</span>
            ))}
          </div>

          <fieldset className="mt-8">
            <legend className="text-[15px] font-semibold text-ink">Delivery</legend>
            <div className="mt-3 space-y-2.5">
              {options.map((o) => {
                const on = choice.key === o.key;
                return (
                  <label key={o.key} className={`flex cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3.5 transition-colors ${on ? "border-brand bg-brand-50/70 ring-1 ring-brand" : "border-line hover:border-brand/40"}`}>
                    <input type="radio" name="delivery" value={o.key} checked={on} onChange={() => setShip(o.key)} className="size-4 shrink-0 accent-brand" />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1.5 font-semibold text-ink">
                        {o.key === "express" && <Zap className="size-4 text-gift" aria-hidden />}
                        {o.key === "same-day" && <Clock className="size-4 text-gift" aria-hidden />}
                        {o.label}
                      </span>
                      <span className="block text-sm text-muted">{o.key === "same-day" ? `Delivered today · ${o.where} only` : o.key === "express" ? `Delivered in ${o.days} · USA only` : `Delivered in ${o.days}`}</span>
                    </span>
                    <span className="shrink-0 font-semibold text-ink tabular-nums">{naira(linePrice(g, o.key))}</span>
                  </label>
                );
              })}
            </div>
            <p className="mt-2.5 text-sm text-muted">
              {options.length > 1 ? "Standard delivery is included. Faster options cost a little more." : "Delivery is included in the price."}
              {options.some((o) => o.key === "express") && " Fast delivery is for the USA only."}
              {options.some((o) => o.key === "same-day") && ` Same-day is for fresh and edible gifts in the ${SAME_DAY_PLACES}, delivered by local couriers like DoorDash and Uber Eats.`}
              {g.personalized && ` Personalised gifts are made for you, so they take ${PERSONALISED_DAYS}.`}
            </p>
          </fieldset>

          {g.personalized && (
            <div className="mt-6">
              <label htmlFor="note" className="text-[15px] font-semibold text-ink">What should we add?</label>
              <p id="note-hint" className="mt-1 text-sm text-muted">A name, date or short message. If it needs a photo, we&apos;ll ask for it on WhatsApp.</p>
              <input
                id="note"
                value={note}
                maxLength={120}
                onChange={(e) => {
                  setNote(e.target.value);
                  if (noteError) setNoteError("");
                }}
                aria-invalid={noteError ? true : undefined}
                aria-describedby={noteError ? "note-error" : "note-hint"}
                placeholder="e.g. Happy 30th, Amaka"
                className={`mt-2.5 h-12 w-full rounded-2xl border bg-paper px-4 text-[15px] focus:ring-4 focus:outline-none ${noteError ? "border-error focus:ring-error/10" : "border-line focus:border-brand focus:ring-brand/10"}`}
              />
              {noteError && <p id="note-error" className="mt-2 text-sm font-medium text-error">{noteError}</p>}
            </div>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl border border-dashed border-brand/30 px-4 py-3.5">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-50"><TJMark className="h-4.5 w-auto text-brand" /></span>
            <span className="min-w-[8rem] flex-1">
              <span className="block font-semibold text-ink">Hand-tied ribbon</span>
              <span className="block text-sm text-muted">Finished in our signature TeeJay blue</span>
            </span>
            <span className="shrink-0 basis-full pl-13 text-[11px] font-bold tracking-[0.12em] text-gift uppercase xs:basis-auto xs:pl-0">Complimentary</span>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div className="inline-flex h-13 items-center rounded-full border border-line" role="group" aria-label="Quantity">
              <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="One less" className="grid size-13 place-items-center rounded-full text-ink hover:text-brand disabled:opacity-30" disabled={qty <= 1}><Minus className="size-4" aria-hidden /></button>
              <span className="w-8 text-center font-semibold text-ink tabular-nums" aria-live="polite">{qty}</span>
              <button type="button" onClick={() => setQty((q) => Math.min(10, q + 1))} aria-label="One more" className="grid size-13 place-items-center rounded-full text-ink hover:text-brand disabled:opacity-30" disabled={qty >= 10}><Plus className="size-4" aria-hidden /></button>
            </div>
            <button type="button" onClick={add} disabled={!g.inStock} className="order-last inline-flex h-13 min-w-[10rem] flex-1 basis-full items-center justify-center gap-2 rounded-full bg-gift px-5 font-semibold whitespace-nowrap min-[400px]:order-none min-[400px]:basis-0 text-white shadow-lg shadow-gift/25 transition-colors hover:bg-gift-700 disabled:bg-line disabled:text-muted disabled:shadow-none">
              {added ? <Check className="size-5" aria-hidden /> : <ShoppingBag className="size-5" aria-hidden />}
              {added ? "Added to cart" : g.inStock ? "Add to cart" : "Out of stock"}
            </button>
            <button type="button" onClick={() => toggleSaved(g.id)} aria-pressed={isSaved} aria-label={isSaved ? "Remove from saved" : "Save this gift"} className="grid size-13 shrink-0 place-items-center rounded-full border border-line hover:border-gift">
              <Heart className={`size-5 ${isSaved ? "fill-gift text-gift" : "text-ink"}`} aria-hidden />
            </button>
          </div>
          {added && (
            <Link href="/cart" className="mt-3 inline-block text-sm font-semibold text-brand hover:underline">View cart</Link>
          )}

          <div className="mt-8 rounded-2xl bg-brand-50/60 p-4 text-sm leading-relaxed text-body">
            Not quite right?{" "}
            <Link href="/find" className="font-semibold text-brand hover:underline">Tell us who it&apos;s for</Link> and we&apos;ll send you real photos of other ideas.
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-20" aria-labelledby="related">
          <h2 id="related" className="font-display text-2xl font-bold tracking-[-0.01em] text-ink">You may also like</h2>
          <ul className="mt-6 grid grid-cols-1 gap-x-4 gap-y-8 min-[340px]:grid-cols-2 md:grid-cols-4">
            {related.map((r, i) => <GiftCard key={r.id} g={r} i={i} saved={saved.includes(r.id)} />)}
          </ul>
        </section>
      )}
    </div>
  );
}

export function GiftSkeleton() {
  return (
    <div className="wrap grid gap-8 pt-16 pb-20 lg:grid-cols-2" aria-busy="true">
      <span className="skel block aspect-square rounded-[1.5rem]" />
      <div className="space-y-4 pt-4">
        <span className="skel block h-4 w-24 rounded-full" />
        <span className="skel block h-10 w-3/4 rounded-xl" />
        <span className="skel block h-8 w-32 rounded-xl" />
        <span className="skel block h-24 rounded-2xl" />
      </div>
    </div>
  );
}
