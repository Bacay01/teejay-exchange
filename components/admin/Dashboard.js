"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowDownRight, ArrowRight, ArrowUpRight, CheckCircle2, Download, Inbox, Minus, PackageCheck, Wallet } from "lucide-react";
import TrendChart from "./charts/TrendChart";
import ShareBar from "./charts/ShareBar";
import { StatusPill, ago, naira } from "./ui";
import { loadDemo, useRequests } from "@/lib/local-requests";
import { RANGES, dashboardStats, ordersCsv } from "@/lib/admin-stats";

const ICONS = { requests: Inbox, orders: PackageCheck, delivered: CheckCircle2, value: Wallet };
const CHIP = {
  requests: "bg-gift-50 text-gift",
  orders: "bg-brand-50 text-brand",
  delivered: "bg-emerald-50 text-emerald-700",
  value: "bg-amber-50 text-amber-700",
};

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
};

function Delta({ now, before, money }) {
  const diff = now - before;
  if (!before && !now) return <span className="text-xs text-muted">No activity yet</span>;
  const Icon = diff > 0 ? ArrowUpRight : diff < 0 ? ArrowDownRight : Minus;
  const tone = diff > 0 ? "text-emerald-700 bg-emerald-50" : diff < 0 ? "text-gift-700 bg-gift-50" : "text-muted bg-line/60";
  const shown = money ? naira(Math.abs(diff)) : Math.abs(diff);
  return (
    <span className="inline-flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-muted">
      <span className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-semibold ${tone}`}>
        <Icon className="size-3" aria-hidden />
        {diff > 0 ? "+" : diff < 0 ? "−" : ""}
        {shown}
      </span>
      vs last period
    </span>
  );
}

export default function Dashboard() {
  const all = useRequests();
  const [range, setRange] = useState("month");
  const [by, setBy] = useState("countries");
  const [ready, setReady] = useState(false);
  const [hello, setHello] = useState("Hello");

  // a short shimmer, then the numbers fade in (and the greeting uses the admin's own clock)
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- time of day is only known in the browser
    setHello(greeting());
    const t = setTimeout(() => setReady(true), 350);
    return () => clearTimeout(t);
  }, []);

  const stats = useMemo(() => dashboardStats(all, range), [all, range]);
  const attention = all.filter((r) => r.status === "received" || r.status === "picked").slice(0, 5);

  const exportCsv = () => {
    const blob = new Blob(["\ufeff" + ordersCsv(all)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `teejay-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
      <p className="text-[13px] font-semibold tracking-wider text-gift uppercase">Dashboard</p>
      <h1 className="mt-1 font-display text-[clamp(1.5rem,1.2rem+1.2vw,2.1rem)] font-bold tracking-[-0.02em] text-ink">
        {hello}, TeeJay
      </h1>
      <p className="mt-1 text-[15px] text-body">Here&apos;s how gifts are moving.</p>

      {/* filters: one row, above everything they change */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div role="radiogroup" aria-label="Date range" className="grid w-full grid-cols-3 rounded-full bg-paper p-1 ring-1 ring-line min-[420px]:inline-grid min-[420px]:w-auto">
          {RANGES.map((r) => (
            <button
              key={r.key}
              role="radio"
              aria-checked={range === r.key}
              onClick={() => setRange(r.key)}
              className={`h-9 min-w-0 rounded-full px-2 text-[13px] font-semibold whitespace-nowrap transition-colors min-[420px]:px-4 ${range === r.key ? "bg-ink text-white" : "text-body hover:text-brand"}`}
            >
              <span className="min-[330px]:hidden">{r.label.replace("This ", "")}</span>
              <span className="hidden min-[330px]:inline">{r.label}</span>
            </button>
          ))}
        </div>
        <button type="button" onClick={exportCsv} disabled={!all.length} className="inline-flex h-10 items-center gap-2 rounded-full bg-paper px-4 text-sm font-semibold text-ink ring-1 ring-line hover:text-brand hover:ring-brand disabled:opacity-40">
          <Download className="size-4" aria-hidden /> Export CSV
        </button>
      </div>

      <ul className="mt-5 grid grid-cols-1 gap-3 xs:grid-cols-2 xl:grid-cols-4">
        {stats.tiles.map((t, i) => {
          const Icon = ICONS[t.key];
          return (
            <li key={t.key} className="min-w-0 rounded-[1.25rem] border border-line bg-paper p-4 sm:p-5">
              {!ready ? (
                <div aria-hidden>
                  <span className="skel block size-9 rounded-xl" />
                  <span className="skel mt-4 block h-8 w-24 rounded-lg" />
                  <span className="skel mt-3 block h-4 w-32 rounded-full" />
                </div>
              ) : (
                <div className="dash-in" style={{ "--i": i }}>
                  <div className="flex items-center gap-2.5">
                    <span className={`grid size-9 place-items-center rounded-xl ${CHIP[t.key]}`}>
                      <Icon className="size-[18px]" aria-hidden />
                    </span>
                    <p className="min-w-0 truncate text-sm text-muted">{t.label}</p>
                  </div>
                  <p className="mt-3 truncate font-display text-[clamp(1.3rem,0.9rem+1.6vw,1.9rem)] leading-none font-bold text-ink tabular-nums">{t.money ? naira(t.now) : t.now}</p>
                  <div className="mt-3">
                    <Delta now={t.now} before={t.before} money={t.money} />
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>

      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
        <section className="rounded-[1.5rem] border border-line bg-paper p-5 xs:p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-lg font-bold text-ink">Requests vs gifts picked</h2>
            <p className="text-sm text-muted">{stats.range.label}</p>
          </div>
          <div className={`mt-2 ${ready ? "dash-in" : "opacity-0"}`}>
            <TrendChart data={stats.trend} />
          </div>
        </section>

        <section className="rounded-[1.5rem] border border-line bg-paper p-5 xs:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg font-bold text-ink">Where gifts are going</h2>
            <div role="radiogroup" aria-label="Group by" className="inline-flex rounded-full bg-brand-50 p-0.5">
              {[["countries", "Countries"], ["occasions", "Occasions"]].map(([k, l]) => (
                <button key={k} role="radio" aria-checked={by === k} onClick={() => setBy(k)} className={`h-8 rounded-full px-3 text-xs font-semibold ${by === k ? "bg-paper text-brand shadow-sm" : "text-body"}`}>
                  {l}
                </button>
              ))}
            </div>
          </div>
          <p className="mt-4 font-display text-3xl font-bold text-ink tabular-nums">{stats.total}</p>
          <p className="text-sm text-muted">requests {stats.range.label.toLowerCase()}</p>
          <div className={`mt-5 ${ready ? "dash-in" : "opacity-0"}`}>
            <ShareBar key={by + range} parts={stats[by]} total={stats.total} />
          </div>
        </section>
      </div>

      <section className="mt-4 rounded-[1.5rem] border border-line bg-paper">
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
          <h2 className="font-display text-lg font-bold text-ink">Needs your attention</h2>
          <Link href="/allwell-tj/requests" className="inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline">
            All requests <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
        {attention.length === 0 ? (
          <div className="px-5 py-12 text-center">
            <p className="font-semibold text-ink">Nothing waiting. Nice.</p>
            {all.length === 0 && (
              <>
                <p className="mx-auto mt-2 max-w-sm text-sm text-body">No requests on this device yet. Load demo requests to try the dashboard.</p>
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
                <Link href={r.status === "received" ? `/allwell-tj/requests?code=${r.code}` : "/allwell-tj/orders"} className="flex items-center gap-4 px-5 py-4 hover:bg-brand-50/40">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-ink">
                      {r.occasion} gift for {r.recipientName || r.relation.toLowerCase()}
                    </p>
                    <p className="mt-0.5 truncate text-sm text-muted">
                      {r.name || "Guest"} · {r.city}, {r.country} · {ago(r.createdAt)}
                    </p>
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
