"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Pause, Play } from "lucide-react";
import { HERO_BLUR, HERO_SLIDES } from "@/lib/hero-slides";

const DELAY = 6500;

// Full-width photo slideshow: crossfade with a slow zoom, swipe on phones,
// pause button, dots you can tap. No autoplay for people who turn motion off.
export default function Hero() {
  const [at, setAt] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hold, setHold] = useState(false); // hovering or focusing inside
  const [reduce, setReduce] = useState(false);
  const touch = useRef(null);
  // only load a photo when it's shown or next up (saves data)
  const [loaded, setLoaded] = useState(() => new Set([0]));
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

  useEffect(() => {
    const t = setTimeout(() => setLoaded((prev) => (prev.has(at) && prev.has((at + 1) % n) ? prev : new Set([...prev, at, (at + 1) % n]))), at === 0 ? 2500 : 0);
    return () => clearTimeout(t);
  }, [at, n]);

  const s = HERO_SLIDES[at];

  return (
    <section
      aria-roledescription="carousel"
      aria-label="TeeJay Exchange highlights"
      className="relative isolate overflow-hidden bg-ink"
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
      <div className="relative h-[min(86svh,46rem)] min-h-[34rem] sm:min-h-[36rem] lg:h-[min(88svh,52rem)] 3xl:h-[min(88svh,64rem)]">
        {HERO_SLIDES.map((sl, i) => {
          const on = i === at;
          return (
            <div key={sl.src} className={`absolute inset-0 transition-opacity duration-[1200ms] ease-out ${on ? "opacity-100" : "opacity-0"}`} aria-hidden={!on}>
              <div className={`absolute inset-0 ${on && !reduce ? "hero-zoom" : ""}`} style={{ "--hero-dur": `${DELAY + 1500}ms` }}>
                {(loaded.has(i) || on) && <Image
                  src={sl.src}
                  alt={sl.alt}
                  fill
                  priority={i === 0}
                  fetchPriority={i === 0 ? "high" : "low"}
                  sizes="100vw"
                  quality={72}
                  placeholder="blur"
                  blurDataURL={HERO_BLUR[sl.src]}
                  className="object-cover"
                  style={{ objectPosition: sl.focus }}
                />}
              </div>
              {/* shade so the words are always readable */}
              <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/35 to-ink/10 lg:hidden" aria-hidden />
              <div
                className={`absolute inset-0 hidden lg:block ${sl.side === "left" ? "bg-gradient-to-r" : "bg-gradient-to-l"} from-ink/80 via-ink/40 to-transparent`}
                aria-hidden
              />
            </div>
          );
        })}

        <div className="wrap relative flex h-full flex-col justify-end pb-24 lg:justify-center lg:pb-0 3xl:max-w-[96rem]">
          <div key={at} className={`max-w-[38rem] text-white ${s.side === "right" ? "lg:ml-auto" : ""}`} aria-live={running ? "off" : "polite"}>
            <p className="hero-in inline-flex items-center gap-2 text-[12px] font-bold tracking-[0.18em] text-white/85 uppercase" style={{ "--d": "0.05s" }}>
              <span className="size-1.5 rounded-full bg-gift" aria-hidden />
              {s.eyebrow}
            </p>
            <h1 className="hero-in mt-4 font-display text-[clamp(2rem,1.1rem+4.2vw,4.25rem)] leading-[1.04] font-bold tracking-[-0.03em] text-balance" style={{ "--d": "0.12s" }}>
              {s.title[0]} <span className="text-[#9fb0ff]">{s.title[1]}</span>
            </h1>
            <p className="hero-in mt-5 max-w-[32rem] text-[clamp(1rem,0.95rem+0.3vw,1.15rem)] leading-relaxed text-pretty text-white/85" style={{ "--d": "0.2s" }}>
              {s.body}
            </p>
            <div className="hero-in mt-8 flex flex-col gap-3 min-[400px]:flex-row" style={{ "--d": "0.28s" }}>
              <Link href={s.cta.href} className="group inline-flex h-13 items-center justify-center gap-2 rounded-full bg-gift px-7 font-semibold text-white shadow-lg shadow-black/20 transition-colors hover:bg-gift-700">
                {s.cta.label}
                <ArrowRight className="size-5 transition-transform group-hover:translate-x-0.5" aria-hidden />
              </Link>
              <Link href={s.more.href} className="hidden h-13 min-[360px]:inline-flex items-center justify-center rounded-full border border-white/40 px-7 font-semibold text-white backdrop-blur-sm transition-colors hover:border-white hover:bg-white hover:text-ink">
                {s.more.label}
              </Link>
            </div>
          </div>
        </div>

        {/* controls */}
        <div className="absolute inset-x-0 bottom-6 sm:bottom-8">
          <div className="wrap flex items-center gap-3 3xl:max-w-[96rem]">
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? "Play slideshow" : "Pause slideshow"}
              className="grid size-10 shrink-0 place-items-center rounded-full border border-white/35 text-white backdrop-blur-sm transition-colors hover:bg-white hover:text-ink"
            >
              {paused ? <Play className="size-4" aria-hidden /> : <Pause className="size-4" aria-hidden />}
            </button>
            <div className="flex flex-1 gap-2 pr-16 sm:pr-0" role="tablist" aria-label="Choose a slide">
              {HERO_SLIDES.map((sl, i) => (
                <button
                  key={sl.src}
                  type="button"
                  role="tab"
                  aria-selected={i === at}
                  aria-label={`Slide ${i + 1} of ${n}: ${sl.eyebrow}`}
                  onClick={() => go(i)}
                  className="group relative h-8 flex-1 sm:max-w-24"
                >
                  <span className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 overflow-hidden rounded-full bg-white/30">
                    <span
                      className={`block h-full rounded-full bg-white ${i === at ? (running ? "hero-progress" : "w-full") : i < at ? "w-full" : "w-0"}`}
                      style={{ "--hero-dur": `${DELAY}ms` }}
                    />
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
