"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, Pause, Play } from "lucide-react";
import PhotoWall from "./PhotoWall";
import HeroTitle from "./HeroTitle";
import { HERO_BLUR, HERO_SLIDES } from "@/lib/hero-slides";
import { OCCASIONS } from "@/lib/site";
import { BLUR } from "@/lib/sample-gifts";

const DELAY = 6000;

// First screen: drifting photo wall, a white card with the moving slideshow and both
// main buttons, and the occasion circles — all visible without scrolling.
export default function Hero() {
  const [at, setAt] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hold, setHold] = useState(false);
  const [reduce, setReduce] = useState(false);
  const [loaded, setLoaded] = useState(() => new Set([0]));
  const touch = useRef(null);
  const n = HERO_SLIDES.length;
  const go = useCallback((i) => setAt(((i % n) + n) % n), [n]);

  useEffect(() => {
    const m = window.matchMedia("(prefers-reduced-motion: reduce)");
    const set = () => setReduce(m.matches);
    set();
    m.addEventListener("change", set);
    return () => m.removeEventListener("change", set);
  }, []);

  const running = !paused && !hold && !reduce;
  useEffect(() => {
    if (!running) return;
    const t = setTimeout(() => go(at + 1), DELAY);
    return () => clearTimeout(t);
  }, [at, running, go]);

  // only fetch a photo when it's showing or next up (saves data)
  useEffect(() => {
    const t = setTimeout(() => setLoaded((p) => (p.has(at) && p.has((at + 1) % n) ? p : new Set([...p, at, (at + 1) % n]))), at === 0 ? 2500 : 0);
    return () => clearTimeout(t);
  }, [at, n]);

  return (
    <section aria-labelledby="hero-title" className="relative isolate -mt-[var(--hdr)] overflow-hidden">
      <PhotoWall />
      {/* light veil so the card and circles read clearly over the wall */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-paper/55 via-paper/35 to-paper/95" aria-hidden />

      <div className="wrap flex min-h-[100svh] flex-col justify-center gap-5 pt-[calc(var(--hdr)+1rem)] pb-4 sm:gap-8 sm:pt-[calc(var(--hdr)+1.5rem)] sm:pb-8 lg:pt-[calc(var(--hdr)+0.75rem)] lg:pb-5 lg:gap-6 3xl:max-w-[96rem]">
        <h1 id="hero-title" className="sr-only">TeeJay Exchange: gifts delivered to anyone, anywhere in the world</h1>

        {/* the card */}
        <div
          className="rise grid overflow-hidden rounded-[2rem] bg-paper shadow-2xl shadow-brand/15 ring-1 ring-black/5 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]"
          style={{ "--d": "0.1s" }}
          aria-roledescription="carousel"
          aria-label="Highlights"
          onMouseEnter={() => setHold(true)}
          onMouseLeave={() => setHold(false)}
          onFocus={() => setHold(true)}
          onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setHold(false)}
          onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touch.current == null) return;
            const dx = e.changedTouches[0].clientX - touch.current;
            if (Math.abs(dx) > 45) go(at + (dx < 0 ? 1 : -1));
            touch.current = null;
          }}
        >
          {/* moving photos */}
          <div className="relative aspect-[2/1] overflow-hidden bg-brand-100 sm:aspect-[16/9] md:aspect-auto md:min-h-[22rem] lg:min-h-[22rem] xl:min-h-[23rem] 3xl:min-h-[32rem]">
            {HERO_SLIDES.map((sl, i) => {
              const on = i === at;
              return (
                <div key={sl.src} className={`absolute inset-0 transition-opacity duration-[1100ms] ease-out ${on ? "opacity-100" : "opacity-0"}`} aria-hidden={!on}>
                  <div className={`absolute inset-0 ${on && !reduce ? "hero-zoom" : ""}`} style={{ "--hero-dur": `${DELAY + 1500}ms` }}>
                    {(loaded.has(i) || on) && (
                      <Image src={sl.src} alt={sl.alt} fill priority={i === 0} fetchPriority={i === 0 ? "high" : "low"} sizes="(min-width: 1024px) 55vw, 100vw" quality={72} placeholder="blur" blurDataURL={HERO_BLUR[sl.src]} className="object-cover" style={{ objectPosition: sl.focus }} />
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* words + buttons */}
          <div className="flex flex-col p-5 xs:px-6 sm:p-7 lg:p-10 3xl:p-14">
            <div className="grid">
              {HERO_SLIDES.map((sl, i) => {
                const on = i === at;
                return (
                  <div key={sl.src} className={`[grid-area:1/1] transition-all duration-500 ${on ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-2 opacity-0"}`} aria-hidden={!on}>
                    <p className="text-[12px] font-bold tracking-[0.16em] text-gift uppercase">{sl.eyebrow}</p>
                    <p className="mt-2 font-display text-[clamp(1.5rem,1.05rem+2.2vw,2.85rem)] leading-[1.1] font-bold tracking-[-0.025em] text-balance text-ink sm:mt-3">
                      <HeroTitle key={on ? `on-${at}` : "off"} slide={sl} active={on} still={reduce} />
                    </p>
                    <p className="mt-2 text-[15px] leading-relaxed text-pretty text-body sm:mt-3 sm:text-base">{sl.body}</p>
                  </div>
                );
              })}
            </div>

            <div className="mt-5 grid gap-2.5 min-[340px]:grid-cols-2 sm:gap-3 md:mt-auto md:pt-7">
              <Link href="/gifts" className="group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-brand px-4 text-[15px] font-semibold whitespace-nowrap text-white shadow-lg shadow-brand/25 transition-colors hover:bg-brand-700 sm:h-13 sm:px-5 sm:text-base">
                <span className="lg:hidden">Shop gifts</span>
                <span className="hidden lg:inline">Shop the catalogue</span>
                <ArrowRight className="hidden size-5 shrink-0 transition-transform group-hover:translate-x-0.5 lg:block" aria-hidden />
              </Link>
              <Link href="/find" className="group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-gift px-4 text-[15px] font-semibold whitespace-nowrap text-white shadow-lg shadow-gift/25 transition-colors hover:bg-gift-700 sm:h-13 sm:px-5 sm:text-base">
                Find me a gift
                <ArrowRight className="hidden size-5 shrink-0 transition-transform group-hover:translate-x-0.5 lg:block" aria-hidden />
              </Link>
            </div>

            <ul className="mt-4 hidden flex-wrap gap-x-4 gap-y-1.5 text-[13px] font-medium text-body md:flex">
              {["Real photos first", "Trusted stores", "Tracked to their door"].map((t) => (
                <li key={t} className="inline-flex items-center gap-1.5">
                  <span className="grid size-4 place-items-center rounded-full bg-brand text-white"><Check className="size-2.5" strokeWidth={3.5} aria-hidden /></span>
                  {t}
                </li>
              ))}
            </ul>

            <div className="mt-3.5 flex items-center gap-3 sm:mt-5">
              <button type="button" onClick={() => setPaused((p) => !p)} aria-label={paused ? "Play slideshow" : "Pause slideshow"} className="grid size-9 shrink-0 place-items-center rounded-full border border-line text-body transition-colors hover:border-brand hover:text-brand">
                {paused ? <Play className="size-3.5" aria-hidden /> : <Pause className="size-3.5" aria-hidden />}
              </button>
              <div className="flex flex-1 gap-1.5" role="tablist" aria-label="Choose a slide">
                {HERO_SLIDES.map((sl, i) => (
                  <button key={sl.src} type="button" role="tab" aria-selected={i === at} aria-label={`Slide ${i + 1} of ${n}: ${sl.eyebrow}`} onClick={() => go(i)} className="relative h-7 flex-1">
                    <span className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 overflow-hidden rounded-full bg-line">
                      <span className={`block h-full rounded-full bg-brand ${i === at ? (running ? "hero-progress" : "w-full") : i < at ? "w-full" : "w-0"}`} style={{ "--hero-dur": `${DELAY}ms` }} />
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* occasions, in the first screen */}
        <nav aria-label="Shop by occasion" className="rise" style={{ "--d": "0.25s" }}>
          <div className="mb-2.5 flex items-center justify-between gap-3">
            <p className="text-[13px] font-bold tracking-[0.14em] text-ink uppercase">Shop by occasion</p>
            <Link href="/gifts" className="text-sm font-semibold text-brand hover:underline">All gifts</Link>
          </div>
          <ul data-no-ptr className="no-scrollbar -mx-[clamp(1rem,4vw,2.5rem)] flex snap-x gap-3 overflow-x-auto px-[clamp(1rem,4vw,2.5rem)] pt-1 pb-1 sm:gap-5 lg:mx-0 lg:grid lg:grid-cols-8 lg:overflow-visible lg:px-0">
            {OCCASIONS.map((o) => {
              const src = `/occasions/${o.slug}.jpg`;
              return (
                <li key={o.slug} className="shrink-0 snap-start">
                  <Link href={`/gifts?occasion=${o.slug}`} className="group flex w-[4.25rem] flex-col items-center gap-1.5 text-center sm:w-24 sm:gap-2 lg:w-auto">
                    <span className="relative block aspect-square w-full overflow-hidden rounded-full bg-brand-100 shadow-md ring-[3px] ring-paper transition-[box-shadow] duration-300 group-hover:ring-brand lg:max-w-[6.5rem] 3xl:max-w-[8rem]">
                      <Image src={src} alt="" fill sizes="(min-width: 1024px) 104px, 96px" quality={60} placeholder="blur" blurDataURL={BLUR[src]} className="object-cover transition-transform duration-700 ease-out group-hover:scale-110" />
                    </span>
                    <span className="text-[13px] font-semibold text-ink group-hover:text-brand sm:text-sm">{o.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </section>
  );
}
