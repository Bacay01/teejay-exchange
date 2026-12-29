"use client";

import { formatAddress } from "@/lib/address";
import { useState } from "react";
import { MessageCircle } from "lucide-react";
import FindForm from "./FindForm";
import WelcomeGift from "../WelcomeGift";
import { waLink } from "@/lib/site";

const ROWS = [
  ["For", (d) => [[d.gender, d.relation].filter(Boolean).join(" · "), d.recipientName && `(${d.recipientName})`].filter(Boolean).join(" ")],
  ["Age", (d) => d.age],
  ["Occasion", (d) => d.occasion],
  ["Ship to", (d) => formatAddress(d)],
  ["Arrive by", (d) => (d.neededBy ? new Date(`${d.neededBy}T12:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "")],
  ["Budget", (d) => d.budget],
];

export default function FindPage() {
  const [data, setData] = useState({});
  const [sent, setSent] = useState(false);
  const filled = ROWS.filter(([, get]) => get(data)).length;

  return (
    <div className="wrap grid gap-10 pt-8 pb-20 sm:pt-12 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-12 lg:pt-14 lg:pb-28 xl:grid-cols-[minmax(0,1fr)_24rem]">
      <div className="min-w-0">
        <div className="max-w-2xl">
          <p className="text-[13px] font-semibold tracking-wider text-gift uppercase">Find me a gift</p>
          <h1 className="mt-3 font-display text-[clamp(1.9rem,1.2rem+3vw,3.25rem)] leading-[1.08] font-bold tracking-[-0.025em] text-balance text-ink">
            Tell us about them
          </h1>
          <p className="mt-4 text-[clamp(1rem,0.95rem+0.3vw,1.125rem)] leading-relaxed text-body">
            It takes about 2 minutes. We&apos;ll message you on WhatsApp with real photos of gift ideas.
          </p>
        </div>

        <div className="mt-10 rounded-[1.75rem] border border-line bg-paper p-5 shadow-[0_24px_60px_-36px_rgb(4_35_244/0.35)] xs:p-7 sm:p-9">
          <FindForm onChange={setData} onSent={() => setSent(true)} />
        </div>
      </div>

      <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start" aria-label="Your request so far">
        <div className="hidden rounded-[1.5rem] border border-line bg-brand-50/50 p-6 lg:block">
          <p className="font-display text-base font-bold text-ink">Your request</p>
          <dl className="mt-4 space-y-3">
            {ROWS.map(([label, get]) => {
              const v = get(data);
              return (
                <div key={label} className="flex items-baseline justify-between gap-4 text-sm">
                  <dt className="text-muted">{label}</dt>
                  <dd className={`text-right font-semibold ${v ? "text-ink" : "text-muted/50"}`}>{v || "—"}</dd>
                </div>
              );
            })}
          </dl>
          <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-brand-100" aria-hidden>
            <div
              className="h-full rounded-full bg-brand transition-[width] duration-500 ease-out"
              style={{ width: `${(filled / ROWS.length) * 100}%` }}
            />
          </div>
        </div>

        {!sent && <WelcomeGift />}

        <a
          href={waLink()}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 rounded-2xl border border-line p-4 text-sm transition-colors hover:border-brand"
        >
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand text-white">
            <MessageCircle className="size-[18px]" aria-hidden />
          </span>
          <span>
            <span className="block font-semibold text-ink">Prefer to chat?</span>
            <span className="text-body">Message us on WhatsApp instead.</span>
          </span>
        </a>
      </aside>
    </div>
  );
}
