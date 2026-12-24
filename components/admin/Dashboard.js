"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHead, StatusPill, ago } from "./ui";
import { loadDemo, useRequests } from "@/lib/local-requests";

export default function Dashboard() {
  const all = useRequests();
  const count = (keys) => all.filter((r) => keys.includes(r.status)).length;
  const stats = [
    { label: "New requests", value: count(["received"]), href: "/admin/requests", tone: "text-gift" },
    { label: "Waiting for customer", value: count(["options"]), href: "/admin/requests", tone: "text-amber-600" },
    { label: "Orders in progress", value: count(["picked", "bought", "shipped"]), href: "/admin/orders", tone: "text-brand" },
    { label: "Delivered", value: count(["delivered"]), href: "/admin/orders", tone: "text-emerald-600" },
  ];
  const attention = all.filter((r) => r.status === "received" || r.status === "picked").slice(0, 5);

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
      <PageHead eyebrow="Dashboard" title="Good to see you" />

      <ul className="mt-8 grid grid-cols-1 gap-3 min-[400px]:grid-cols-2 xl:grid-cols-4">
        {stats.map((s, i) => (
          <li key={s.label} className="acc-in" style={{ "--i": i }}>
            <Link href={s.href} className="block rounded-[1.25rem] border border-line bg-paper p-5 transition-shadow hover:shadow-lg">
              <p className="text-sm text-muted">{s.label}</p>
              <p className={`mt-2 font-display text-4xl font-bold ${s.tone}`}>{s.value}</p>
            </Link>
          </li>
        ))}
      </ul>

      <section className="mt-10 rounded-[1.5rem] border border-line bg-paper">
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
          <h2 className="font-display text-lg font-bold text-ink">Needs your attention</h2>
          <Link href="/admin/requests" className="inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline">
            All requests <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
        {attention.length === 0 ? (
          <div className="px-5 py-12 text-center">
            <p className="font-semibold text-ink">Nothing waiting. Nice.</p>
            {all.length === 0 && (
              <>
                <p className="mx-auto mt-2 max-w-sm text-sm text-body">No requests on this device yet. Load a few demo requests to try the admin.</p>
                <button type="button" onClick={loadDemo} className="mt-5 inline-flex h-11 items-center rounded-full bg-brand px-5 text-sm font-semibold text-white hover:bg-brand-700">
                  Load demo requests
                </button>
              </>
            )}
          </div>
        ) : (
          <ul className="divide-y divide-line">
            {attention.map((r) => (
              <li key={r.code}>
                <Link href={r.status === "received" ? `/admin/requests?code=${r.code}` : "/admin/orders"} className="flex items-center gap-4 px-5 py-4 hover:bg-brand-50/40">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-ink">{r.occasion} gift for {r.recipientName || r.relation.toLowerCase()}</p>
                    <p className="mt-0.5 truncate text-sm text-muted">{r.name || "Guest"} · {r.city}, {r.country} · {ago(r.createdAt)}</p>
                  </div>
                  <StatusPill status={r.status} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
