"use client";

import { ArrowRight, Undo2 } from "lucide-react";
import { PageHead, ago, naira } from "./ui";
import { setStatus, useRequests } from "@/lib/local-requests";
import { TRACK_STEPS } from "@/lib/track";

const COLS = ["picked", "bought", "shipped", "delivered"];
const NEXT = { picked: "bought", bought: "shipped", shipped: "delivered" };
const PREV = { bought: "picked", shipped: "bought", delivered: "shipped" };
const label = (k) => TRACK_STEPS.find((s) => s.key === k).label;
const ACTION = { picked: "Mark as bought", bought: "Mark as shipped", shipped: "Mark as delivered" };

export default function OrdersPage() {
  const all = useRequests();

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
      <PageHead eyebrow="Orders" title="Orders in progress" />
      <p className="mt-2 text-sm text-body">Move each gift along as it happens. The customer sees every step on their tracking page.</p>

      <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {COLS.map((col) => {
          const items = all.filter((r) => r.status === col);
          return (
            <section key={col} aria-label={label(col)} className="min-w-0 rounded-[1.5rem] bg-paper p-3 ring-1 ring-line">
              <div className="flex items-center justify-between px-2 py-2">
                <h2 className="font-display text-[15px] font-bold text-ink">{label(col)}</h2>
                <span className="grid h-6 min-w-6 place-items-center rounded-full bg-brand-50 px-2 text-xs font-bold text-brand">{items.length}</span>
              </div>
              {items.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-line px-3 py-6 text-center text-sm text-muted">Nothing here</p>
              ) : (
                <ul className="space-y-2">
                  {items.map((r, i) => {
                    const pick = r.options?.find((o) => o.id === r.chosen);
                    return (
                      <li key={r.code} className="acc-in rounded-2xl border border-line p-3.5" style={{ "--i": i }}>
                        <div className="flex gap-3">
                          {pick?.photo && (
                            <div className="size-12 shrink-0 overflow-hidden rounded-xl bg-brand-50">
                              {/* eslint-disable-next-line @next/next/no-img-element -- admin's own upload */}
                              <img src={pick.photo} alt="" className="size-full object-cover" />
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-ink">{pick ? pick.title : `${r.occasion} gift`}</p>
                            <p className="truncate text-xs text-muted">
                              {r.code}{pick ? ` · ${naira(pick.price)}` : ""}
                            </p>
                          </div>
                        </div>
                        <p className="mt-2 truncate text-sm text-body">
                          {r.name || "Guest"} → {r.city}, {r.country}
                        </p>
                        <p className="text-xs text-muted">Updated {ago(r.times?.[col] || r.createdAt)}</p>
                        <div className="mt-3 flex items-center gap-2">
                          {NEXT[col] && (
                            <button type="button" onClick={() => setStatus(r.code, NEXT[col])} className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full bg-brand px-3 text-xs font-semibold text-white hover:bg-brand-700">
                              {ACTION[col]} <ArrowRight className="size-3.5" aria-hidden />
                            </button>
                          )}
                          {PREV[col] && (
                            <button type="button" onClick={() => setStatus(r.code, PREV[col])} aria-label={`Move ${r.code} back to ${label(PREV[col])}`} className="grid size-9 shrink-0 place-items-center rounded-full border border-line text-muted hover:border-brand hover:text-brand">
                              <Undo2 className="size-4" aria-hidden />
                            </button>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
