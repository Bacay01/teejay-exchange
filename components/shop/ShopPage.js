"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import GiftCard, { GiftCardSkeleton } from "./GiftCard";
import { CATEGORIES, PRICE_BANDS, SORTS, priceNow } from "@/lib/catalog";
import { OCCASIONS, RECIPIENTS, SECTIONS } from "@/lib/site";
import { useGifts } from "@/lib/gifts-store";
import { searchGifts } from "@/lib/search";
import { useSaved } from "@/lib/cart";
import { useHydrated } from "@/lib/session";

const GROUPS = [
  { key: "occasion", label: "Occasion", options: OCCASIONS },
  { key: "for", label: "Who it's for", options: RECIPIENTS },
  { key: "category", label: "Category", options: CATEGORIES },
  { key: "price", label: "Price", options: PRICE_BANDS },
];
const EMPTY = { section: "", occasion: "", for: "", category: "", price: "", q: "", sort: "new" };

function Filters({ f, set }) {
  return (
    <div className="space-y-7">
      {GROUPS.map((g) => (
        <fieldset key={g.key}>
          <legend className="text-sm font-semibold text-ink">{g.label}</legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {g.options.map((o) => {
              const on = f[g.key] === o.slug;
              return (
                <button key={o.slug} type="button" aria-pressed={on} onClick={() => set(g.key, on ? "" : o.slug)} className={`min-h-10 rounded-full border px-3.5 text-sm font-medium transition-colors ${on ? "border-brand bg-brand text-white" : "border-line text-body hover:border-brand/40"}`}>
                  {o.label}
                </button>
              );
            })}
          </div>
        </fieldset>
      ))}
    </div>
  );
}

export default function ShopPage() {
  const hydrated = useHydrated();
  const all = useGifts();
  const saved = useSaved();
  const [f, setF] = useState(EMPTY);
  const [sheet, setSheet] = useState(false);
  const params = useSearchParams();

  // menu links arrive as /gifts?section=her or ?occasion=birthday, also while already on this page
  useEffect(() => {
    const next = { ...EMPTY };
    for (const k of Object.keys(EMPTY)) if (params.get(k)) next[k] = params.get(k).slice(0, 60);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- follow the link's filters
    setF((cur) => (JSON.stringify(cur) === JSON.stringify(next) ? cur : next));
  }, [params]);

  const set = (k, v) => {
    const next = { ...f, [k]: v };
    setF(next);
    const p = new URLSearchParams();
    for (const [key, val] of Object.entries(next)) if (val && !(key === "sort" && val === "new")) p.set(key, val);
    window.history.replaceState(null, "", p.size ? `/gifts?${p}` : "/gifts");
  };
  const reset = () => {
    setF(EMPTY);
    window.history.replaceState(null, "", "/gifts");
  };

  const { list, near } = useMemo(() => {
    const band = PRICE_BANDS.find((b) => b.slug === f.price);
    const base = all
      .filter((g) => g.visible)
      .filter((g) => !f.section || g.section === f.section)
      .filter((g) => !f.occasion || g.occasions?.includes(f.occasion))
      .filter((g) => !f.for || g.recipients?.includes(f.for))
      .filter((g) => !f.category || g.category === f.category)
      .filter((g) => !band || (priceNow(g) >= band.min && priceNow(g) <= band.max));
    const order = (arr, relevance) => {
      const out = [...arr];
      if (f.sort === "price-asc") out.sort((a, b) => priceNow(a) - priceNow(b));
      else if (f.sort === "price-desc") out.sort((a, b) => priceNow(b) - priceNow(a));
      else if (!relevance) out.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      return out; // with a search, "Newest" keeps the best matches first
    };
    if (!f.q.trim()) return { list: order(base, false), near: [] };
    const r = searchGifts(base, f.q);
    return { list: order(r.exact, true), near: order(r.close, true).slice(0, 8) };
  }, [all, f]);
  const popular = useMemo(() => all.filter((g) => g.visible && g.inStock).sort((a, b) => Number(!!b.editorsPick) - Number(!!a.editorsPick) || (b.createdAt || 0) - (a.createdAt || 0)).slice(0, 4), [all]);

  const active = GROUPS.filter((g) => f[g.key]).length + (f.section ? 1 : 0);
  const occasionLabel = OCCASIONS.find((o) => o.slug === f.occasion)?.label;
  const sectionLabel = SECTIONS.find((o) => o.slug === f.section)?.label;

  return (
    <div className="wrap pt-8 pb-20 sm:pt-12 lg:pb-28">
      <p className="text-[13px] font-semibold tracking-wider text-gift uppercase">Shop</p>
      <h1 className="mt-2 font-display text-[clamp(1.9rem,1.2rem+3vw,3rem)] leading-[1.08] font-bold tracking-[-0.025em] text-ink">
        {occasionLabel ? `${occasionLabel} gifts` : sectionLabel ? `Gifts ${sectionLabel.toLowerCase()}` : "All gifts"}
      </h1>

      {/* the three sections: Him, Her, Everyone */}
      <div role="tablist" aria-label="Shop section" className="mt-6 grid max-w-xl grid-cols-4 gap-1 rounded-full bg-brand-50/70 p-1">
        {[{ slug: "", short: "All" }, ...SECTIONS].map((o) => {
          const on = f.section === o.slug;
          return (
            <button key={o.slug || "all"} type="button" role="tab" aria-selected={on} onClick={() => set("section", o.slug)} className={`h-10 min-w-0 rounded-full px-1 text-sm font-semibold transition-colors ${on ? "bg-brand text-white shadow-sm" : "text-body hover:text-brand"}`}>
              {o.short}
            </button>
          );
        })}
      </div>

      {/* search + sort + filters button, one row */}
      <div className="mt-6 flex flex-wrap items-center gap-2">
        <label className="relative min-w-0 flex-1 basis-56">
          <span className="sr-only">Search gifts</span>
          <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted" aria-hidden />
          <input type="search" value={f.q} onChange={(e) => set("q", e.target.value.slice(0, 60))} placeholder="Search: perfume, watch, gym shoes…" className="h-12 w-full rounded-full border border-line bg-paper pr-4 pl-11 text-[15px] focus:border-brand focus:ring-4 focus:ring-brand/10 focus:outline-none focus-visible:outline-none" />
        </label>
        <button type="button" onClick={() => setSheet(true)} className="inline-flex h-12 items-center gap-2 rounded-full border border-line px-4 text-sm font-semibold text-ink hover:border-brand lg:hidden">
          <SlidersHorizontal className="size-4" aria-hidden /> Filters
          {active > 0 && <span className="grid size-5 place-items-center rounded-full bg-brand text-[11px] text-white">{active}</span>}
        </button>
        <label className="relative">
          <span className="sr-only">Sort</span>
          <select value={f.sort} onChange={(e) => set("sort", e.target.value)} className="h-12 rounded-full border border-line bg-paper px-4 text-sm font-semibold text-ink focus:border-brand focus:outline-none">
            {SORTS.map((s) => <option key={s.slug} value={s.slug}>{s.label}</option>)}
          </select>
        </label>
      </div>

      {/* quick occasion chips on phones */}
      <div className="no-scrollbar -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:hidden" data-no-ptr>
        {OCCASIONS.map((o) => {
          const on = f.occasion === o.slug;
          return (
            <button key={o.slug} type="button" aria-pressed={on} onClick={() => set("occasion", on ? "" : o.slug)} className={`h-9 shrink-0 rounded-full border px-3.5 text-sm font-medium whitespace-nowrap ${on ? "border-brand bg-brand text-white" : "border-line text-body"}`}>
              {o.label}
            </button>
          );
        })}
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[15rem_minmax(0,1fr)]">
        <aside className="hidden lg:block" aria-label="Filters">
          <div className="sticky top-[calc(var(--hdr)+1rem)]">
            <Filters f={f} set={set} />
            {active > 0 && <button type="button" onClick={reset} className="mt-6 text-sm font-semibold text-brand hover:underline">Clear filters</button>}
          </div>
        </aside>

        <div className="min-w-0">
          {hydrated && (list.length > 0 || !f.q.trim()) && (
            <p className="mb-4 text-sm text-muted">
              {list.length} gift{list.length === 1 ? "" : "s"}
              {f.q.trim() && <> for &ldquo;{f.q.trim()}&rdquo;, best matches first</>}
            </p>
          )}
          {!hydrated ? (
            <ul className="grid grid-cols-1 gap-x-4 gap-y-8 min-[340px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 3xl:grid-cols-5"><GiftCardSkeleton /></ul>
          ) : list.length === 0 && f.q.trim() ? (
            <div>
              <div className="rounded-2xl bg-brand-50/70 px-4 py-3.5 text-[15px] leading-relaxed text-body">
                No exact match for <strong className="font-semibold text-ink">&ldquo;{f.q.trim()}&rdquo;</strong>.{" "}
                {near.length ? "Here are the closest gifts we have." : "Here are some gifts people love."}{" "}
                Or <Link href="/find" className="font-semibold text-gift hover:underline">tell us what you need</Link> and we&apos;ll find it for you.
              </div>
              <ul className="mt-6 grid grid-cols-1 gap-x-4 gap-y-8 min-[340px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 3xl:grid-cols-5">
                {(near.length ? near : popular).map((g, i) => <GiftCard key={g.id} g={g} i={i} saved={saved.includes(g.id)} />)}
              </ul>
            </div>
          ) : list.length === 0 ? (
            <div className="rounded-[1.5rem] border border-dashed border-line px-6 py-14 text-center">
              <p className="font-display text-lg font-bold text-ink">{all.some((g) => g.visible) ? "No gifts match that" : "Gifts are coming soon"}</p>
              <p className="mx-auto mt-2 max-w-sm text-[15px] leading-relaxed text-body">Tell us who it&apos;s for and we&apos;ll find the right gift for you.</p>
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                {active > 0 && <button type="button" onClick={reset} className="h-11 rounded-full border border-line px-5 text-sm font-semibold text-ink hover:border-brand">Clear filters</button>}
                <Link href="/find" className="inline-flex h-11 items-center rounded-full bg-gift px-5 text-sm font-semibold text-white hover:bg-gift-700">Find me a gift</Link>
              </div>
            </div>
          ) : (
            <ul key={JSON.stringify(f)} className="grid grid-cols-1 gap-x-4 gap-y-8 min-[340px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 3xl:grid-cols-5">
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
              className="absolute inset-x-0 bottom-0 max-h-[85dvh] overflow-y-auto overscroll-contain rounded-t-[1.75rem] bg-paper px-5 pt-3 pb-[calc(env(safe-area-inset-bottom)+1.25rem)]"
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
              <Filters f={f} set={set} />
              <div className="sticky bottom-0 mt-8 flex gap-2 bg-paper pt-3">
                <button type="button" onClick={reset} className="h-12 flex-1 rounded-full border border-line font-semibold text-ink">Clear</button>
                <button type="button" onClick={() => setSheet(false)} className="h-12 flex-[2] rounded-full bg-brand font-semibold text-white">Show {list.length} gift{list.length === 1 ? "" : "s"}</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
