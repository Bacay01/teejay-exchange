import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { OCCASIONS } from "@/lib/site";
import { BLUR } from "@/lib/sample-gifts";
import Reveal from "../Reveal";

export default function Occasions() {
  return (
    <section aria-labelledby="occ-title" className="py-20 sm:py-24 lg:py-28">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-[13px] font-semibold tracking-wider text-gift uppercase">Shop by occasion</p>
            <h2 id="occ-title" className="mt-3 font-display text-[clamp(1.75rem,1.2rem+2.4vw,2.75rem)] leading-tight font-bold tracking-[-0.02em] text-balance text-ink">
              What are you celebrating?
            </h2>
          </div>
          <Link href="/gifts" className="inline-flex items-center gap-1 text-[15px] font-semibold text-brand hover:underline">
            All gifts <ArrowUpRight className="size-4" aria-hidden />
          </Link>
        </div>

        <Reveal as="ul" className="mt-10 grid grid-cols-1 gap-3 min-[340px]:grid-cols-2 md:grid-cols-4 md:gap-4">
          {OCCASIONS.map((o, i) => {
            const src = `/occasions/${o.slug}.jpg`;
            return (
              <li key={o.slug} className="step" style={{ "--i": i }}>
                <Link href={`/gifts?occasion=${o.slug}`} className="group relative block overflow-hidden rounded-[1.25rem]">
                  <div className="relative aspect-[4/3]">
                    <Image src={src} alt="" fill sizes="(min-width: 768px) 25vw, 50vw" placeholder="blur" blurDataURL={BLUR[src]} className="object-cover transition-transform duration-700 ease-out group-hover:scale-105" />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/10 to-transparent" aria-hidden />
                  <p className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 font-display text-[15px] font-bold text-white sm:inset-x-4 sm:bottom-4 sm:text-lg">
                    {o.label}
                    <ArrowUpRight className="size-4 shrink-0 opacity-0 transition-opacity group-hover:opacity-100" aria-hidden />
                  </p>
                </Link>
              </li>
            );
          })}
        </Reveal>
      </div>
    </section>
  );
}
