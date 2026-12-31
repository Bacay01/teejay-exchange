"use client";

import ReviewsAdmin from "./ReviewsAdmin";
import AdminDevices from "./AdminDevices";
import ChangePassword from "./ChangePassword";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { PageHead, ago } from "./ui";
import { clearDemo, loadDemo, useRequests } from "@/lib/local-requests";
import { addSampleGifts, removeSampleGifts } from "@/app/allwell-tj/(panel)/gifts/actions";
import { useRouter } from "next/navigation";
import { SITE } from "@/lib/site";
import { WELCOME_GIFT } from "../WelcomeGift";

export function CustomersAdmin() {
  const all = useRequests();
  const byPhone = new Map();
  for (const r of all) {
    const k = r.phone.slice(-9);
    const c = byPhone.get(k) || { name: r.name || "Guest", phone: r.phone, count: 0, last: 0, countries: new Set() };
    c.count += 1;
    c.last = Math.max(c.last, r.createdAt);
    c.countries.add(r.country);
    byPhone.set(k, c);
  }
  const people = [...byPhone.values()].sort((a, b) => b.last - a.last);

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
      <PageHead eyebrow="Customers" title="Customers" />
      <div className="mt-8 overflow-hidden rounded-[1.5rem] border border-line bg-paper">
        {people.length === 0 ? (
          <p className="px-6 py-12 text-center text-body">No customers on this device yet.</p>
        ) : (
          <ul className="divide-y divide-line">
            {people.map((p) => (
              <li key={p.phone} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-50 font-display text-sm font-bold text-brand">{p.name[0]}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-ink">{p.name}</p>
                  <p className="truncate text-sm text-muted">+{p.phone} · sends to {[...p.countries].join(", ")}</p>
                </div>
                <p className="text-sm text-body">
                  {p.count} request{p.count > 1 ? "s" : ""} · {ago(p.last)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export function SettingsAdmin() {
  const router = useRouter();
  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
      <PageHead eyebrow="Settings" title="Settings" />
      <div className="mt-8 space-y-2 lg:hidden">
        {[["/allwell-tj/gifts", "Gift catalogue"], ["/allwell-tj/customers", "Customers"]].map(([href, label]) => (
          <Link key={href} href={href} className="flex items-center justify-between rounded-[1.5rem] border border-line bg-paper px-5 py-4 font-semibold text-ink hover:border-brand hover:text-brand">
            {label}
            <ChevronRight className="size-5" aria-hidden />
          </Link>
        ))}
      </div>
      <dl className="mt-4 lg:mt-8 divide-y divide-line rounded-[1.5rem] border border-line bg-paper px-5">
        {[
          ["Business name", SITE.name],
          ["WhatsApp", SITE.whatsappDisplay],
          ["Welcome gift", WELCOME_GIFT],
        ].map(([k, v]) => (
          <div key={k} className="flex flex-wrap justify-between gap-2 py-4 text-[15px]">
            <dt className="text-muted">{k}</dt>
            <dd className="font-semibold text-ink">{v}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-sm text-muted">To change any of these, message your developer.</p>

      <div className="mt-10 rounded-[1.5rem] border border-line bg-paper p-5">
        <p className="font-semibold text-ink">Demo data</p>
        <p className="mt-1 text-sm text-body">Demo requests are on this device only. Sample gifts go in the real shop for everyone, so remove them once your own gifts are in.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" onClick={loadDemo} className="h-10 rounded-full bg-brand px-4 text-sm font-semibold text-white hover:bg-brand-700">Load demo requests</button>
          <button type="button" onClick={clearDemo} className="h-10 rounded-full border border-line px-4 text-sm font-semibold text-body hover:border-gift hover:text-gift">Remove demo requests</button>
          <button type="button" onClick={async () => { await addSampleGifts(); router.refresh(); }} className="h-10 rounded-full bg-brand px-4 text-sm font-semibold text-white hover:bg-brand-700">Load sample gifts</button>
          <button type="button" onClick={async () => { await removeSampleGifts(); router.refresh(); }} className="h-10 rounded-full border border-line px-4 text-sm font-semibold text-body hover:border-gift hover:text-gift">Remove sample gifts</button>
        </div>
      </div>

      <ChangePassword />
      <AdminDevices />

      <ReviewsAdmin />
    </div>
  );
}
