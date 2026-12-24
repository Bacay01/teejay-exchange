import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";
import TJMark from "../brand/TJMark";
import { waLink } from "@/lib/site";

export default function CtaBanner() {
  return (
    <section aria-labelledby="cta-title" className="py-20 sm:py-24 lg:py-28">
      <div className="wrap">
        <div className="relative overflow-hidden rounded-[2rem] bg-brand px-5 py-14 text-center xs:px-10 sm:py-16 lg:px-16 lg:py-20">
          <TJMark className="pointer-events-none absolute -right-10 -bottom-16 h-72 w-auto text-white/[0.07] sm:h-96" />
          <TJMark className="pointer-events-none absolute -top-20 -left-12 hidden h-64 w-auto text-white/[0.05] md:block" />

          <div className="relative mx-auto max-w-2xl">
            <h2
              id="cta-title"
              className="font-display text-[clamp(1.75rem,1.2rem+2.6vw,3rem)] leading-tight font-bold tracking-[-0.02em] text-balance text-white"
            >
              Not sure what to get?
            </h2>
            <p className="mx-auto mt-4 max-w-lg text-[clamp(1rem,0.95rem+0.3vw,1.125rem)] leading-relaxed text-white/80">
              Tell us a little about them. We&apos;ll come back with gift ideas and real photos you can choose from.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 min-[420px]:flex-row">
              <Link
                href="/find"
                className="group inline-flex h-13 items-center justify-center gap-2 rounded-full bg-gift px-5 whitespace-nowrap xs:px-7 font-semibold text-white shadow-lg shadow-black/15 transition-colors hover:bg-gift-700"
              >
                Find me a gift
                <ArrowRight className="size-5 transition-transform group-hover:translate-x-0.5" aria-hidden />
              </Link>
              <a
                href={waLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-13 items-center justify-center gap-2 rounded-full border border-white/30 px-5 whitespace-nowrap xs:px-7 font-semibold text-white transition-colors hover:bg-white hover:text-brand"
              >
                <MessageCircle className="size-5" aria-hidden />
                Chat on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
