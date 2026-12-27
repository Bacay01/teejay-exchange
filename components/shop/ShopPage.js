"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import GiftCard, { GiftCardSkeleton } from "./GiftCard";
import { CategoryLinks } from "./CategoryBar";
import { naira } from "../admin/ui";
import { CATEGORIES, PRICE_MAX, PRICE_STEP, PERSONALISED_DAYS, SAME_DAY_PLACES, SORTS, hasExpress, hasSameDay, labelOf, priceNow } from "@/lib/catalog";
import { OCCASIONS, RECIPIENTS, SECTIONS } from "@/lib/site";
import { useGifts } from "@/lib/gifts-store";
import { useRequests } from "@/lib/local-requests";
import { searchGifts } from "@/lib/search";
import { useSaved } from "@/lib/cart";
import { useHydrated } from "@/lib/session";

// Everything a link can set: /gifts?category=flowers-plants&express=1&min=20000…
const EMPTY = { section: "", category: "", occasion: "", for: "", sameday: "", express: "", personal: "", sale: "", min: "", max: "", q: "", sort: "popular" };
const GRID = "grid grid-cols-1 gap-x-4 gap-y-8 min-[340px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 3xl:grid-cols-5";
const onSale = (g) => g.salePrice && g.salePrice < g.price;
const num = (v, d) => (v === "" || Number.isNaN(Number(v)) ? d : Math.min(PRICE_MAX, Math.max(0, Number(v))));

function Heading({ children }) {
  return <p className="text-[12px] font-bold tracking-[0.14em] text-ink uppercase">{children}</p>;
}

function Check({ checked, onChange, children, hint }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 py-1">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 size-5 shrink-0 accent-brand" />
      <span>
        <span className="block text-[15px] font-medium text-ink">{children}</span>
        {hint && <span className="block text-xs text-muted">{hint}</span>}
      </span>
    </label>
  );
}

// Two handles on one track, ₦0 to ₦1,000,000
function PriceRange({ min, max, onChange }) {
  const pct = (v) => `${(v / PRICE_MAX) * 100}%`;
  const thumb =
    "pointer-events-none absolute inset-0 h-6 w-full appearance-none bg-transparent [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:size-5 [&::-moz-range-thumb]:cursor-pointer [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-brand [&::-moz-range-thumb]:bg-paper [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:size-5 [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-brand [&::-webkit-slider-thumb]:bg-paper [&::-webkit-slider-thumb]:shadow";
  return (
    <div>
      <div className="relative h-6">
        <span className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-line" aria-hidden />
        <span className="absolute top-1/2 h-1 -translate-y-1/2 rounded-full bg-brand" style={{ left: pct(min), right: `calc(100% - ${pct(max)})` }} aria-hidden />
        <input type="range" min={0} max={PRICE_MAX} step={PRICE_STEP} value={min} onChange={(e) => onChange(Math.min(Number(e.target.value), max - PRICE_STEP), max)} aria-label="Lowest price" aria-valuetext={naira(min)} className={thumb} />
        <input type="range" min={0} max={PRICE_MAX} step={PRICE_STEP} value={max} onChange={(e) => onChange(min, Math.max(Number(e.target.value), min + PRICE_STEP))} aria-label="Highest price" aria-valuetext={naira(max)} className={thumb} />
      </div>
      <div className="mt-2 flex justify-between text-sm font-semibold text-ink tabular-nums">
        <span>{naira(min)}</span>
        <span>{max >= PRICE_MAX ? `${naira(PRICE_MAX)}+` : naira(max)}</span>
      </div>
    </div>
  );
}

function Chips({ options, value, onPick }) {
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {options.map((o) => {
        const on = value === o.slug;
        return (
          <button key={o.slug} type="button" aria-pressed={on} onClick={() => onPick(on ? "" : o.slug)} className={`min-h-9 rounded-full border px-3 text-sm font-medium transition-colors ${on ? "border-brand bg-brand text-white" : "border-line text-body hover:border-brand/40"}`}>
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

function Filters({ f, set, setMany, counts }) {
  const min = num(f.min, 0);
  const max = num(f.max, PRICE_MAX);
  return (
    <div className="space-y-8">
      <div>
        <Heading>Categories</Heading>
        <ul className="mt-3 space-y-0.5">
          {[{ slug: "", label: "All gifts" }, ...CATEGORIES].map((c) => {
            const on = f.category === c.slug;
            return (
              <li key={c.slug || "all"}>
                <button type="button" aria-pressed={on} onClick={() => set("category", c.slug)} className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-[15px] transition-colors ${on ? "bg-brand-50 font-semibold text-brand" : "text-body hover:bg-brand-50/50 hover:text-ink"}`}>
                  {c.label}
                  <span className={`text-xs tabular-nums ${on ? "text-brand" : "text-muted"}`}>{counts[c.slug || "all"] || 0}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div>
        <Heading>Sort by</Heading>
        <div className="mt-3 space-y-0.5" role="radiogroup" aria-label="Sort by">
          {SORTS.map((s) => (
            <label key={s.slug} className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-[15px] text-body hover:bg-brand-50/50">
              <input type="radio" name="sort" checked={f.sort === s.slug} onChange={() => set("sort", s.slug)} className="size-4 accent-brand" />
              <span className={f.sort === s.slug ? "font-semibold text-ink" : ""}>{s.label}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <Heading>Price range</Heading>
        <div className="mt-4">
          <PriceRange min={min} max={max} onChange={(a, b) => setMany({ min: a > 0 ? String(a) : "", max: b < PRICE_MAX ? String(b) : "" })} />
        </div>
      </div>

      <div className="space-y-1">
        <Check checked={f.sameday === "1"} onChange={(v) => set("sameday", v ? "1" : "")} hint={`Fresh & edible gifts · ${SAME_DAY_PLACES}`}>Same-day delivery</Check>
        <Check checked={f.express === "1"} onChange={(v) => set("express", v ? "1" : "")} hint="2–5 days, USA only, for a small fee">Fast delivery to the USA</Check>
        <Check checked={f.personal === "1"} onChange={(v) => set("personal", v ? "1" : "")} hint={`With their name, photo or message · ${PERSONALISED_DAYS}`}>Personalised gifts</Check>
        <Check checked={f.sale === "1"} onChange={(v) => set("sale", v ? "1" : "")}>On sale only</Check>
      </div>

      <div>
        <Heading>Occasion</Heading>
        <Chips options={OCCASIONS} value={f.occasion} onPick={(v) => set("occasion", v)} />
      </div>
      <div>
        <Heading>Who it&apos;s for</Heading>
        <Chips options={RECIPIENTS} value={f.for} onPick={(v) => set("for", v)} />
      </div>
    </div>
  );
}

export default function ShopPage() {
  const hydrated = useHydrated();
  const all = useGifts();
  const saved = useSaved();
  const requests = useRequests();
  const [f, setF] = useState(EMPTY);
  const [sheet, setSheet] = useState(false);
  const params = useSearchParams();

  // links arrive as /gifts?category=flowers-plants or ?section=her, also while already on this page
  useEffect(() => {
    const next = { ...EMPTY };
    for (const k of Object.keys(EMPTY)) if (params.get(k)) next[k] = params.get(k).slice(0, 60);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- follow the link's filters
    setF((cur) => (JSON.stringify(cur) === JSON.stringify(next) ? cur : next));
  }, [params]);

  const write = (next) => {
    setF(next);
    const p = new URLSearchParams();
    for (const [key, val] of Object.entries(next)) if (val && !(key === "sort" && val === EMPTY.sort)) p.set(key, val);
    window.history.replaceState(null, "", p.size ? `/gifts?${p}` : "/gifts");
  };
  const set = (k, v) => write({ ...f, [k]: v });
  const setMany = (obj) => write({ ...f, ...obj });
  const reset = () => write({ ...EMPTY, q: f.q });

  // how often each gift was ordered on this device: "Most popular"
  const popularity = useMemo(() => {
    const n = {};
    for (const r of requests) if (r.kind === "order") for (const it of r.items || []) n[it.id] = (n[it.id] || 0) + it.qty;
    return n;
  }, [requests]);

  const visible = useMemo(() => all.filter((g) => g.visible), [all]);

  const { list, near, counts } = useMemo(() => {
    const min = num(f.min, 0);
    const max = num(f.max, PRICE_MAX);
    // every filter except category, so the category counts stay useful
    const pre = visible
      .filter((g) => !f.section || g.section === f.section)
      .filter((g) => !f.occasion || g.occasions?.includes(f.occasion))
      .filter((g) => !f.for || g.recipients?.includes(f.for))
      .filter((g) => f.sameday !== "1" || hasSameDay(g))
      .filter((g) => f.express !== "1" || hasExpress(g))
      .filter((g) => f.personal !== "1" || g.personalized)
      .filter((g) => f.sale !== "1" || onSale(g))
      .filter((g) => priceNow(g) >= min && (max >= PRICE_MAX || priceNow(g) <= max));
    const counts = { all: pre.length };
    for (const g of pre) counts[g.category] = (counts[g.category] || 0) + 1;
    const base = pre.filter((g) => !f.category || g.category === f.category);
    const order = (arr, relevance) => {
      const out = [...arr];
      const newest = (a, b) => (b.createdAt || 0) - (a.createdAt || 0);
      if (f.sort === "price-asc") out.sort((a, b) => priceNow(a) - priceNow(b));
      else if (f.sort === "price-desc") out.sort((a, b) => priceNow(b) - priceNow(a));
      else if (f.sort === "new") !relevance && out.sort(newest);
      else if (!relevance) out.sort((a, b) => (popularity[b.id] || 0) - (popularity[a.id] || 0) || Number(!!b.editorsPick) - Number(!!a.editorsPick) || newest(a, b));
      return out; // with a search, best matches stay first
    };
    if (!f.q.trim()) return { list: order(base, false), near: [], counts };
    const r = searchGifts(base, f.q);
    return { list: order(r.exact, true), near: order(r.close, true).slice(0, 8), counts };
  }, [visible, f, popularity]);

  const popular = useMemo(() => visible.filter((g) => g.inStock).sort((a, b) => Number(!!b.editorsPick) - Number(!!a.editorsPick) || (b.createdAt || 0) - (a.createdAt || 0)).slice(0, 4), [visible]);

  // removable chips for every active filter
  const tags = [
    f.section && { k: "section", label: labelOf(SECTIONS, f.section) },
    f.category && { k: "category", label: labelOf(CATEGORIES, f.category) },
    f.occasion && { k: "occasion", label: labelOf(OCCASIONS, f.occasion) },
    f.for && { k: "for", label: labelOf(RECIPIENTS, f.for) },
    f.sameday === "1" && { k: "sameday", label: "Same-day" },
    f.express === "1" && { k: "express", label: "Fast (USA)" },
    f.personal === "1" && { k: "personal", label: "Personalised" },
    f.sale === "1" && { k: "sale", label: "On sale" },
    (f.min || f.max) && { k: "price", label: `${naira(num(f.min, 0))} – ${num(f.max, PRICE_MAX) >= PRICE_MAX ? "any" : naira(num(f.max, PRICE_MAX))}` },
  ].filter(Boolean);
  const drop = (k) => (k === "price" ? setMany({ min: "", max: "" }) : set(k, ""));

  const title = f.category
    ? labelOf(CATEGORIES, f.category)
    : f.occasion
      ? `${labelOf(OCCASIONS, f.occasion)} gifts`
      : f.sameday === "1"
        ? "Same-day gifts"
        : f.personal === "1"
        ? "Personalised gifts"
        : f.express === "1"
        ? "Fast delivery to the USA"
        : f.section
          ? `Gifts ${labelOf(SECTIONS, f.section).toLowerCase()}`
          : "All gifts";

  return (
    <div className="wrap pt-8 pb-20 sm:pt-10 lg:pb-28">
      <p className="text-[12px] font-bold tracking-[0.16em] text-gift uppercase">The TeeJay collection</p>
      <h1 className="mt-2 font-display text-[clamp(1.9rem,1.2rem+3vw,3rem)] leading-[1.08] font-bold tracking-[-0.025em] text-ink">{title}</h1>
      <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-body">
        {f.sameday === "1"
          ? `Fresh flowers, cakes and treats delivered today in the ${SAME_DAY_PLACES}, by local couriers like DoorDash and Uber Eats.`
          : f.personal === "1"
          ? `Made with their name, a date or a short message. Personalised gifts take ${PERSONALISED_DAYS}.`
          : f.express === "1"
          ? "Gifts that can reach the USA in 2–5 days."
          : "Flowers, keepsakes, fashion and treats, chosen with care and delivered anywhere in the world."}
      </p>

      {/* category chips on phones and tablets (laptops have the row under the nav bar) */}
      <div data-no-ptr className="no-scrollbar -mx-[clamp(1rem,4vw,2.5rem)] mt-5 flex snap-x gap-2 overflow-x-auto px-[clamp(1rem,4vw,2.5rem)] pb-1 lg:hidden">
        <CategoryLinks variant="chips" />
      </div>

      {/* Him / Her / Everyone */}
      <div role="tablist" aria-label="Shop section" className="mt-5 grid max-w-xl grid-cols-4 gap-1 rounded-full bg-brand-50/70 p-1">
        {[{ slug: "", short: "All" }, ...SECTIONS].map((o) => {
          const on = f.section === o.slug;
          return (
            <button key={o.slug || "all"} type="button" role="tab" aria-selected={on} onClick={() => set("section", o.slug)} className={`h-10 min-w-0 rounded-full px-1 text-sm font-semibold transition-colors ${on ? "bg-brand text-white shadow-sm" : "text-body hover:text-brand"}`}>
              {o.short}
            </button>
          );
        })}
      </div>

      {/* search + filters button + sort */}
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <label className="relative min-w-0 flex-1 basis-56">
          <span className="sr-only">Search gifts</span>
          <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted" aria-hidden />
          <input type="search" value={f.q} onChange={(e) => set("q", e.target.value.slice(0, 60))} placeholder="Search: perfume, watch, gym shoes…" className="h-12 w-full rounded-full border border-line bg-paper pr-4 pl-11 text-[15px] focus:border-brand focus:ring-4 focus:ring-brand/10 focus:outline-none focus-visible:outline-none" />
        </label>
        <button type="button" onClick={() => setSheet(true)} className="inline-flex h-12 items-center gap-2 rounded-full border border-line px-4 text-sm font-semibold text-ink hover:border-brand lg:hidden">
          <SlidersHorizontal className="size-4" aria-hidden /> Filters
          {tags.length > 0 && <span className="grid size-5 place-items-center rounded-full bg-brand text-[11px] text-white">{tags.length}</span>}
        </button>
        <label className="relative lg:hidden">
          <span className="sr-only">Sort by</span>
          <select value={f.sort} onChange={(e) => set("sort", e.target.value)} className="h-12 rounded-full border border-line bg-paper px-4 text-sm font-semibold text-ink focus:border-brand focus:outline-none">
            {SORTS.map((s) => <option key={s.slug} value={s.slug}>{s.label}</option>)}
          </select>
        </label>
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[16rem_minmax(0,1fr)]">
        <aside className="hidden lg:block" aria-label="Filters">
          <div className="no-scrollbar sticky top-[calc(var(--hdr)+1rem)] max-h-[calc(100dvh-var(--hdr)-2rem)] overflow-y-auto overscroll-contain pr-1 pb-4">
            <Filters f={f} set={set} setMany={setMany} counts={counts} />
          </div>
        </aside>

        <div className="min-w-0">
          {/* count + active filters, like Kash */}
          {hydrated && (
            <div className="mb-5 flex flex-wrap items-center gap-2">
              <p className="mr-1 text-sm font-semibold text-ink tabular-nums">
                {list.length} gift{list.length === 1 ? "" : "s"}
                {f.q.trim() && list.length > 0 && <span className="font-normal text-muted"> for &ldquo;{f.q.trim()}&rdquo;, best matches first</span>}
              </p>
              {tags.map((t) => (
                <button key={t.k} type="button" onClick={() => drop(t.k)} className="inline-flex h-8 items-center gap-1.5 rounded-full bg-brand-50 pr-2 pl-3 text-[13px] font-semibold text-brand hover:bg-brand-100" aria-label={`Remove filter: ${t.label}`}>
                  {t.label}
                  <X className="size-3.5" aria-hidden />
                </button>
              ))}
              {tags.length > 0 && <button type="button" onClick={reset} className="text-[13px] font-semibold text-gift hover:underline">Clear all</button>}
            </div>
          )}

          {!hydrated ? (
            <ul className={GRID}><GiftCardSkeleton /></ul>
          ) : list.length === 0 && f.q.trim() ? (
            <div>
              <div className="rounded-2xl bg-brand-50/70 px-4 py-3.5 text-[15px] leading-relaxed text-body">
                No exact match for <strong className="font-semibold text-ink">&ldquo;{f.q.trim()}&rdquo;</strong>.{" "}
                {near.length ? "Here are the closest gifts we have." : "Here are some gifts people love."}{" "}
                Or <Link href="/find" className="font-semibold text-gift hover:underline">tell us what you need</Link> and we&apos;ll find it for you.
              </div>
              <ul className={`mt-6 ${GRID}`}>
                {(near.length ? near : popular).map((g, i) => <GiftCard key={g.id} g={g} i={i} saved={saved.includes(g.id)} />)}
              </ul>
            </div>
          ) : list.length === 0 ? (
            <div className="rounded-[1.5rem] border border-dashed border-line px-6 py-14 text-center">
              <p className="font-display text-lg font-bold text-ink">{visible.length ? "No gifts match that" : "Gifts are coming soon"}</p>
              <p className="mx-auto mt-2 max-w-sm text-[15px] leading-relaxed text-body">Tell us who it&apos;s for and we&apos;ll find the right gift for you.</p>
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                {tags.length > 0 && <button type="button" onClick={reset} className="h-11 rounded-full border border-line px-5 text-sm font-semibold text-ink hover:border-brand">Clear all filters</button>}
                <Link href="/find" className="inline-flex h-11 items-center rounded-full bg-gift px-5 text-sm font-semibold text-white hover:bg-gift-700">Find me a gift</Link>
              </div>
            </div>
          ) : (
            <ul key={JSON.stringify(f)} className={GRID}>
              {list.map((g, i) => <GiftCard key={g.id} g={g} i={i} saved={saved.includes(g.id)} />)}
            </ul>
          )}
        </div>
      </div>

      {/* filter sheet on phones */}
      <AnimatePresence>
        {sheet && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div className="absolute inset-0 bg-ink/40" onClick={() => setSheet(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Filters"
              className="absolute inset-x-0 bottom-0 max-h-[88dvh] overflow-y-auto overscroll-contain rounded-t-[1.75rem] bg-paper px-5 pt-3 pb-[calc(env(safe-area-inset-bottom)+1.25rem)]"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "tween", duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className="mx-auto mb-4 block h-1.5 w-10 rounded-full bg-line" aria-hidden />
              <div className="mb-5 flex items-center justify-between">
                <p className="font-display text-lg font-bold text-ink">Filters</p>
                <button type="button" onClick={() => setSheet(false)} aria-label="Close filters" className="grid size-10 place-items-center rounded-full hover:bg-brand-50"><X className="size-5" aria-hidden /></button>
              </div>
              <Filters f={f} set={set} setMany={setMany} counts={counts} />
              <div className="sticky bottom-0 mt-8 flex gap-2 bg-paper pt-3">
                <button type="button" onClick={reset} className="h-12 flex-1 rounded-full border border-line font-semibold text-ink">Clear all</button>
                <button type="button" onClick={() => setSheet(false)} className="h-12 flex-[2] rounded-full bg-brand font-semibold text-white">Show {list.length} gift{list.length === 1 ? "" : "s"}</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
