"use client";

import { SECTIONS } from "@/lib/site";
import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Link2, Pencil, Plus, Search, Trash2 } from "lucide-react";
import GiftEditor from "./GiftEditor";
import ImportFromLink from "./ImportFromLink";
import GiftImage from "../shop/GiftImage";
import { PageHead, naira } from "./ui";
import { CATEGORIES, labelOf, priceNow } from "@/lib/catalog";
import { useGifts } from "@/lib/gifts-store";
import { addSampleGifts, removeGift, toggleGiftVisible } from "@/app/allwell-tj/(panel)/gifts/actions";

const TABS = [
  { key: "all", label: "All", match: () => true },
  { key: "live", label: "In the shop", match: (g) => g.visible },
  { key: "hidden", label: "Hidden", match: (g) => !g.visible },
];

export default function GiftsAdmin() {
  const gifts = useGifts();
  const router = useRouter();
  const [busy, startBusy] = useTransition();
  const [actionError, setActionError] = useState("");
  // runs a server action, then reloads the list from the database
  const run = (fn) =>
    startBusy(async () => {
      setActionError("");
      try {
        const res = await fn();
        if (res && res.ok === false) setActionError("That didn't work. Refresh the page and try again.");
      } catch {
        setActionError("Couldn't reach the server. Check your connection and try again.");
      }
      router.refresh();
    });
  const [editing, setEditing] = useState(null); // null | "new" | gift | { prefill }
  const [importing, setImporting] = useState(null); // null | "" | shared link

  // Shared from another app (Android share sheet) lands here as ?import=<link>
  useEffect(() => {
    const shared = new URLSearchParams(window.location.search).get("import");
    if (shared) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- read the shared link once on arrival
      setImporting(shared.slice(0, 1000));
      window.history.replaceState(null, "", "/allwell-tj/gifts");
    }
  }, []);
  const [tab, setTab] = useState("all");
  const [q, setQ] = useState("");
  const [confirm, setConfirm] = useState(null);

  const list = useMemo(() => {
    const t = TABS.find((x) => x.key === tab);
    const n = q.trim().toLowerCase();
    return gifts.filter(t.match).filter((g) => !n || g.name.toLowerCase().includes(n));
  }, [gifts, tab, q]);

  if (importing !== null) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
        <ImportFromLink
          initial={importing}
          onBack={() => setImporting(null)}
          onReady={(prefill) => {
            setImporting(null);
            setEditing({ prefill });
          }}
        />
      </div>
    );
  }

  if (editing) {
    const isPrefill = editing !== "new" && editing.prefill;
    return (
      <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
        <GiftEditor
          key={isPrefill ? "prefill" : editing === "new" ? "new" : editing.id}
          gift={editing === "new" || isPrefill ? null : editing}
          prefill={isPrefill ? editing.prefill : undefined}
          onDone={() => { setEditing(null); router.refresh(); }}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
      <PageHead eyebrow="Gifts" title="Gift catalogue">
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setImporting("")} className="inline-flex h-11 items-center gap-2 rounded-full bg-gift px-5 text-sm font-semibold text-white hover:bg-gift-700">
            <Link2 className="size-4" aria-hidden /> Add from link
          </button>
          <button type="button" onClick={() => setEditing("new")} className="inline-flex h-11 items-center gap-2 rounded-full bg-brand px-5 text-sm font-semibold text-white hover:bg-brand-700">
            <Plus className="size-4" aria-hidden /> Add a gift
          </button>
        </div>
      </PageHead>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <div role="tablist" aria-label="Filter gifts" className="inline-flex rounded-full bg-paper p-1 ring-1 ring-line">
          {TABS.map((t) => (
            <button key={t.key} role="tab" aria-selected={tab === t.key} onClick={() => setTab(t.key)} className={`h-9 rounded-full px-3.5 text-[13px] font-semibold ${tab === t.key ? "bg-ink text-white" : "text-body hover:text-brand"}`}>
              {t.label} <span className={tab === t.key ? "text-white/60" : "text-muted"}>{gifts.filter(t.match).length}</span>
            </button>
          ))}
        </div>
        <label className="relative min-w-0 flex-1 sm:max-w-xs">
          <span className="sr-only">Search gifts</span>
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted" aria-hidden />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search gifts" className="h-11 w-full rounded-full border border-line bg-paper pr-4 pl-10 text-[15px] focus:border-brand focus:ring-4 focus:ring-brand/10 focus:outline-none focus-visible:outline-none" />
        </label>
      </div>

      {actionError && <p role="alert" className="mt-4 rounded-2xl bg-gift/10 px-4 py-3 text-sm font-medium text-gift">{actionError}</p>}

      {gifts.length === 0 ? (
        <div className="mt-8 rounded-[1.5rem] border border-dashed border-line bg-paper px-6 py-14 text-center">
          <p className="font-display text-lg font-bold text-ink">No gifts yet</p>
          <p className="mx-auto mt-2 max-w-md text-[15px] leading-relaxed text-body">Add your first gift with photos and a price. It shows in the shop straight away.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <button type="button" onClick={() => setEditing("new")} className="h-11 rounded-full bg-brand px-5 text-sm font-semibold text-white hover:bg-brand-700">Add a gift</button>
            <button type="button" onClick={() => run(addSampleGifts)} disabled={busy} className="h-11 rounded-full border border-line px-5 text-sm font-semibold text-body hover:border-brand hover:text-brand disabled:opacity-60">Load sample gifts</button>
          </div>
        </div>
      ) : (
        <ul className="mt-6 grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {list.map((g, i) => (
            <li key={g.id} className="acc-in overflow-hidden rounded-[1.25rem] border border-line bg-paper" style={{ "--i": Math.min(i, 8) }}>
              <div className="relative">
                <GiftImage src={g.photos?.[0]} alt={g.name} className="aspect-[4/3]" />
                <span className={`absolute top-2.5 left-2.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${g.visible ? "bg-paper/90 text-brand" : "bg-ink/75 text-white"}`}>{g.visible ? "In the shop" : "Hidden"}</span>
                {g.sample && <span className="absolute bottom-2.5 left-2.5 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-700">Sample: set the real price</span>}
                {g.editorsPick && g.inStock && <span className="absolute top-2.5 right-2.5 rounded-full bg-brand px-2.5 py-1 text-[11px] font-semibold text-white">Editor&apos;s pick</span>}
                {!g.inStock && <span className="absolute top-2.5 right-2.5 rounded-full bg-gift px-2.5 py-1 text-[11px] font-semibold text-white">Out of stock</span>}
              </div>
              <div className="p-4">
                <p className="truncate font-semibold text-ink">{g.name}</p>
                <p className="mt-0.5 text-sm text-body">
                  {naira(priceNow(g))}
                  {g.salePrice && <span className="ml-1.5 text-muted line-through">{naira(g.price)}</span>}
                </p>
                <p className="mt-0.5 truncate text-xs text-muted">{labelOf(SECTIONS, g.section)} · {labelOf(CATEGORIES, g.category)} · buys from {g.store}</p>
                <div className="mt-3 flex items-center gap-2">
                  <button type="button" onClick={() => setEditing(g)} className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full bg-brand-50 text-xs font-semibold text-brand hover:bg-brand hover:text-white">
                    <Pencil className="size-3.5" aria-hidden /> Edit
                  </button>
                  <button type="button" onClick={() => run(() => toggleGiftVisible({ id: g.id, visible: !g.visible }))} disabled={busy} aria-label={g.visible ? `Hide ${g.name}` : `Show ${g.name}`} className="grid size-9 place-items-center rounded-full border border-line text-muted hover:border-brand hover:text-brand">
                    {g.visible ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
                  </button>
                  {confirm === g.id ? (
                    <button type="button" onClick={() => { run(() => removeGift({ id: g.id })); setConfirm(null); }} onBlur={() => setConfirm(null)} autoFocus className="h-9 rounded-full bg-gift px-3 text-xs font-semibold text-white">Delete?</button>
                  ) : (
                    <button type="button" onClick={() => setConfirm(g.id)} aria-label={`Delete ${g.name}`} className="grid size-9 place-items-center rounded-full border border-line text-muted hover:border-gift hover:text-gift">
                      <Trash2 className="size-4" aria-hidden />
                    </button>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
