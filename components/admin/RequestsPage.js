"use client";

import { formatAddress } from "@/lib/address";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, MessageCircle, Search } from "lucide-react";
import OptionBuilder from "./OptionBuilder";
import { PageHead, StatusPill, ago, naira } from "./ui";
import { loadDemo, useRequests } from "@/lib/local-requests";

const TABS = [
  { key: "new", label: "New", match: (r) => r.status === "received" },
  { key: "waiting", label: "Options sent", match: (r) => r.status === "options" },
  { key: "all", label: "All", match: () => true },
];

const wa = (phone, text) => `https://wa.me/${phone.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;

export default function RequestsPage() {
  const all = useRequests();
  const [tab, setTab] = useState("new");
  const [q, setQ] = useState("");
  const [selected, setSelected] = useState(null);

  // Dashboard links here with ?code=...
  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get("code");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read the link once on arrival
    if (code) setSelected(code);
  }, []);

  const list = useMemo(() => {
    const t = TABS.find((x) => x.key === tab);
    const needle = q.trim().toLowerCase();
    return all.filter(t.match).filter((r) => !needle || [r.code, r.name, r.city, r.country, r.occasion].some((v) => v?.toLowerCase().includes(needle)));
  }, [all, tab, q]);

  const current = all.find((r) => r.code === selected) || null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
      <div className={current ? "hidden lg:block" : ""}>
        <PageHead eyebrow="Requests" title="Gift requests" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[22rem_minmax(0,1fr)] lg:items-start">
        {/* list */}
        <section className={`min-w-0 rounded-[1.5rem] border border-line bg-paper ${current ? "hidden lg:block" : ""}`}>
          <div className="space-y-3 border-b border-line p-3">
            <div role="tablist" aria-label="Filter requests" className="grid grid-cols-3 gap-1 rounded-full bg-brand-50 p-1">
              {TABS.map((t) => {
                const n = all.filter(t.match).length;
                return (
                  <button key={t.key} role="tab" aria-selected={tab === t.key} onClick={() => setTab(t.key)} className={`h-9 rounded-full text-[13px] font-semibold transition-colors ${tab === t.key ? "bg-paper text-brand shadow-sm" : "text-body hover:text-brand"}`}>
                    {t.label} <span className="text-muted">{n}</span>
                  </button>
                );
              })}
            </div>
            <label className="relative block">
              <span className="sr-only">Search requests</span>
              <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted" aria-hidden />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search code, name, city" className="h-11 w-full rounded-full border border-line bg-paper pr-4 pl-10 text-[15px] focus:border-brand focus:ring-4 focus:ring-brand/10 focus:outline-none focus-visible:outline-none" />
            </label>
          </div>
          {list.length === 0 ? (
            <div className="px-5 py-12 text-center text-sm text-body">
              <p className="font-semibold text-ink">No requests here</p>
              {all.length === 0 && (
                <button type="button" onClick={loadDemo} className="mt-4 inline-flex h-10 items-center rounded-full bg-brand px-4 text-sm font-semibold text-white">
                  Load demo requests
                </button>
              )}
            </div>
          ) : (
            <ul className="max-h-[70dvh] divide-y divide-line overflow-y-auto">
              {list.map((r) => (
                <li key={r.code}>
                  <button type="button" onClick={() => setSelected(r.code)} aria-current={selected === r.code ? "true" : undefined} className={`flex w-full items-start gap-3 px-4 py-3.5 text-left transition-colors ${selected === r.code ? "bg-brand-50" : "hover:bg-brand-50/50"}`}>
                    <span className={`mt-1.5 size-2 shrink-0 rounded-full ${r.status === "received" ? "bg-gift" : "bg-transparent"}`} aria-hidden />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[15px] font-semibold text-ink">{r.name || "Guest"}</span>
                      <span className="block truncate text-sm text-body">{r.occasion} · for {r.recipientName || r.relation.toLowerCase()}</span>
                      <span className="mt-0.5 block truncate text-xs text-muted">{r.city}, {r.country} · {ago(r.createdAt)}</span>
                    </span>
                    <StatusPill status={r.status} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* detail */}
        <section className={`min-w-0 ${current ? "" : "hidden lg:block"}`}>
          {!current ? (
            <div className="grid min-h-80 place-items-center rounded-[1.5rem] border border-dashed border-line p-8 text-center text-body">
              Choose a request to see the details and send gift options.
            </div>
          ) : (
            <Detail key={current.code} r={current} onBack={() => setSelected(null)} />
          )}
        </section>
      </div>
    </div>
  );
}

function Row({ label, value }) {
  if (!value) return null;
  return (
    <div className="flex justify-between gap-4 py-2 text-sm">
      <dt className="text-muted">{label}</dt>
      <dd className="min-w-0 text-right font-semibold break-words text-ink">{value}</dd>
    </div>
  );
}

function Detail({ r, onBack }) {
  const chosen = r.options?.find((o) => o.id === r.chosen);
  return (
    <div className="acc-in rounded-[1.5rem] border border-line bg-paper">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line p-5">
        <div className="min-w-0">
          <button type="button" onClick={onBack} className="mb-3 inline-flex items-center gap-1.5 text-sm font-semibold text-body hover:text-brand lg:hidden">
            <ArrowLeft className="size-4" aria-hidden /> All requests
          </button>
          <p className="font-display text-xl font-bold tracking-wide text-ink">{r.code}</p>
          <p className="text-sm text-muted">Received {ago(r.createdAt)}</p>
        </div>
        <StatusPill status={r.status} />
      </div>

      <div className="grid gap-6 p-5 md:grid-cols-2 [&>*]:min-w-0">
        <div>
          <p className="text-sm font-semibold text-ink">Customer</p>
          <dl className="mt-2 divide-y divide-line">
            <Row label="Name" value={r.name || "Guest"} />
            <Row label="WhatsApp" value={`+${r.phone}`} />
            <Row label="Email" value={r.email} />
          </dl>
          <a href={wa(r.phone, `Hi ${r.name?.split(" ")[0] || "there"}, this is TeeJay Exchange about your gift request ${r.code}.`)} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex h-10 items-center gap-2 rounded-full bg-brand px-4 text-sm font-semibold text-white hover:bg-brand-700">
            <MessageCircle className="size-4" aria-hidden /> Message on WhatsApp
          </a>
        </div>
        <div>
          <p className="text-sm font-semibold text-ink">The gift</p>
          <dl className="mt-2 divide-y divide-line">
            <Row label="For" value={[[r.gender, r.relation].filter(Boolean).join(" · "), r.recipientName && `(${r.recipientName})`].filter(Boolean).join(" ")} />
            <Row label="Age" value={r.age} />
            <Row label="Occasion" value={r.occasion} />
            <Row label="Ship to" value={formatAddress(r)} />
            <Row label="Arrive by" value={r.neededBy} />
            <Row label="Budget" value={r.budget} />
            <Row label="Pictures" value={r.photos ? `${r.photos} (the customer will share them on WhatsApp)` : ""} />
          </dl>
        </div>
        {r.items && (
          <div className="md:col-span-2">
            <p className="text-sm font-semibold text-ink">Order from the shop</p>
            <ul className="mt-2 divide-y divide-line rounded-2xl border border-line">
              {r.items.map((it, i) => (
                <li key={`${it.id}-${i}`} className="flex justify-between gap-4 px-4 py-2.5 text-sm">
                  <span className="text-ink">{it.qty} × {it.name}{it.delivery && <span className="block text-xs text-muted">{it.delivery}</span>}{it.note && <span className="block text-xs font-semibold text-brand">Personalise: &ldquo;{it.note}&rdquo;</span>}</span>
                  <span className="font-semibold text-ink tabular-nums">{naira(it.price * it.qty)}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-3 divide-y divide-line">
              <Row label="Their phone" value={r.recipientPhone} />
              <Row label="Card message" value={r.cardMessage} />
              <Row label="Welcome gift" value={r.welcomeGift ? "Add gift wrap and card" : ""} />
            </dl>
          </div>
        )}
        {r.likes && (
          <div className="md:col-span-2">
            <p className="text-sm font-semibold text-ink">What they like</p>
            <p className="mt-2 rounded-2xl bg-brand-50/60 p-4 text-[15px] leading-relaxed text-body">{r.likes}</p>
          </div>
        )}
      </div>

      <div className="border-t border-line p-5">
        {r.status === "received" ? (
          <>
            <p className="font-display text-lg font-bold text-ink">Send gift options</p>
            <p className="mt-1 mb-5 text-sm text-body">Add 2–4 options with a photo, price and store. The customer picks one.</p>
            <OptionBuilder request={r} />
          </>
        ) : (
          <>
            <p className="font-display text-lg font-bold text-ink">{chosen ? "Customer's pick" : "Options sent"}</p>
            <p className="mt-1 mb-4 text-sm text-body">
              {chosen ? "They chose this one. Move it along in Orders." : "Waiting for the customer to pick one."}
            </p>
            <ul className="grid gap-3 sm:grid-cols-2 [&>*]:min-w-0">
              {(r.options || []).map((o) => (
                <li key={o.id} className={`flex gap-3 rounded-2xl border p-3 ${o.id === r.chosen ? "border-brand bg-brand-50" : "border-line"}`}>
                  <div className="size-14 shrink-0 overflow-hidden rounded-xl bg-brand-50">
                    {/* eslint-disable-next-line @next/next/no-img-element -- admin's own upload */}
                    {o.photo && <img src={o.photo} alt="" className="size-full object-cover" />}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">{o.title}</p>
                    <p className="text-sm text-body">{naira(o.price)} · {o.store}</p>
                  </div>
                </li>
              ))}
            </ul>
            {chosen && (
              <Link href="/allwell-tj/orders" className="mt-5 inline-flex h-11 items-center rounded-full bg-brand px-5 text-sm font-semibold text-white hover:bg-brand-700">
                Go to orders
              </Link>
            )}
          </>
        )}
      </div>
    </div>
  );
}
