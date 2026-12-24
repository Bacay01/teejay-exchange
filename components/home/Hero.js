import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import RequestCard from "./RequestCard";

const POINTS = ["See real photos before you choose", "Bought from stores you know", "Delivered to their door, worldwide"];

export default function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="wrap grid items-center gap-14 pt-8 pb-16 sm:pt-12 lg:grid-cols-[1.05fr_1fr] lg:gap-10 lg:pt-16 lg:pb-24 3xl:max-w-[96rem]">
        <div className="min-w-0">
          <p
            className="rise inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1.5 text-[13px] font-semibold text-brand"
            style={{ "--d": "0s" }}
          >
            <span className="size-1.5 rounded-full bg-gift" aria-hidden />
            Gifts delivered worldwide
          </p>

          <h1
            className="rise mt-5 font-display text-[clamp(2rem,1.1rem+4.6vw,4.25rem)] leading-[1.05] font-bold tracking-[-0.03em] text-balance text-ink"
            style={{ "--d": "0.06s" }}
          >
            Send a gift to anyone,{" "}
            <span className="relative whitespace-nowrap text-brand">
              anywhere
              <span className="absolute inset-x-0 -bottom-[0.12em] h-[0.12em] rounded-full bg-gift" aria-hidden />
            </span>{" "}
            in the world.
          </h1>

          <p
            className="rise mt-6 max-w-[34rem] text-[clamp(1rem,0.95rem+0.3vw,1.15rem)] leading-relaxed text-pretty text-body"
            style={{ "--d": "0.12s" }}
          >
            Tell us who it&apos;s for and your budget. We find the right gift, send you real photos, buy it from trusted
            stores and deliver it to their door.
          </p>

          <div className="rise mt-8 flex flex-col gap-3 min-[400px]:flex-row" style={{ "--d": "0.18s" }}>
            <Link
              href="/find"
              className="group inline-flex h-13 items-center justify-center gap-2 rounded-full bg-gift px-7 text-base font-semibold text-white shadow-lg shadow-gift/25 transition-colors hover:bg-gift-700"
            >
              Find me a gift
              <ArrowRight className="size-5 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </Link>
            <Link
              href="/gifts"
              className="inline-flex h-13 items-center justify-center rounded-full border border-line px-7 text-base font-semibold text-ink transition-colors hover:border-brand hover:text-brand"
            >
              Browse gifts
            </Link>
          </div>

          <ul className="rise mt-8 space-y-2.5" style={{ "--d": "0.24s" }}>
            {POINTS.map((p) => (
              <li key={p} className="flex items-start gap-2.5 text-[15px] text-body">
                <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-brand text-white">
                  <Check className="size-3" strokeWidth={3} aria-hidden />
                </span>
                {p}
              </li>
            ))}
          </ul>
        </div>

        <div className="rise min-w-0" style={{ "--d": "0.2s" }}>
          <RequestCard />
        </div>
      </div>
    </section>
  );
}
