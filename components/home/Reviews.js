"use client";

import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useReviews } from "@/lib/reviews-store";
import { useHydrated } from "@/lib/session";

// Customer reviews slider. Swipe on phones, arrows on bigger screens.
export default function Reviews() {
  const hydrated = useHydrated();
  const reviews = useReviews();
  const track = useRef(null);
  const [at, setAt] = useState({ start: true, end: false });
  if (!hydrated || reviews.length === 0) return null;

  const onScroll = (e) => {
    const el = e.currentTarget;
    setAt({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
  };
  const go = (dir) => {
    const el = track.current;
    const card = el?.querySelector("li");
    if (el && card) el.scrollBy({ left: dir * (card.offsetWidth + 16), behavior: "smooth" });
  };

  return (
    <section aria-labelledby="rev-title" className="py-20 sm:py-24 lg:py-28">
      <div className="wrap">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-[13px] font-semibold tracking-wider text-gift uppercase">Kind words</p>
            <h2 id="rev-title" className="mt-3 font-display text-[clamp(1.6rem,1.2rem+2vw,2.4rem)] leading-tight font-bold tracking-[-0.02em] text-ink">Loved around the world</h2>
          </div>
          <div className="hidden gap-2 sm:flex">
            <button type="button" onClick={() => go(-1)} disabled={at.start} aria-label="Previous reviews" className="grid size-11 place-items-center rounded-full border border-line text-ink transition-colors hover:border-brand hover:text-brand disabled:opacity-35"><ChevronLeft className="size-5" aria-hidden /></button>
            <button type="button" onClick={() => go(1)} disabled={at.end} aria-label="Next reviews" className="grid size-11 place-items-center rounded-full border border-line text-ink transition-colors hover:border-brand hover:text-brand disabled:opacity-35"><ChevronRight className="size-5" aria-hidden /></button>
          </div>
        </div>
        <ul ref={track} onScroll={onScroll} data-no-ptr className="no-scrollbar mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2">
          {reviews.map((r) => (
            <li key={r.id} className="flex w-[85%] shrink-0 snap-start flex-col rounded-[1.5rem] border border-line bg-paper p-6 xs:w-[20rem] sm:p-7 lg:w-[calc((100%-2rem)/3)]">
              <span className="font-display text-5xl leading-none text-brand" aria-hidden>“</span>
              <blockquote className="mt-2 flex-1 text-[17px] leading-relaxed text-ink">{r.quote}</blockquote>
              <p className="mt-6 flex flex-wrap items-center gap-2 text-sm">
                <span className="font-semibold text-ink">{r.name}</span>
                <span className="text-muted">· {r.place}</span>
                {r.sample && <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700">Sample</span>}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
