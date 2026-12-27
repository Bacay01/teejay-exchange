import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { OCCASIONS } from "@/lib/site";
import { BLUR } from "@/lib/sample-gifts";
import Reveal from "../Reveal";

// Round photo circles: a swipeable row on phones, one even row on bigger screens.
export default function Occasions() {
  return (
    <section aria-labelledby="occ-title" className="pt-20 pb-16 sm:pt-24 lg:pt-28">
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
      </div>

      <Reveal
        as="ul"
        data-no-ptr
        className="no-scrollbar mt-10 flex snap-x gap-4 overflow-x-auto px-[clamp(1rem,4vw,2.5rem)] scroll-px-[clamp(1rem,4vw,2.5rem)] pb-2 sm:gap-6 lg:mx-auto lg:grid lg:max-w-6xl lg:grid-cols-8 lg:overflow-visible lg:px-6"
      >
        {OCCASIONS.map((o, i) => {
          const src = `/occasions/${o.slug}.jpg`;
          return (
            <li key={o.slug} className="step shrink-0 snap-start" style={{ "--i": i }}>
              <Link href={`/gifts?occasion=${o.slug}`} className="group flex w-[5.5rem] flex-col items-center gap-3 text-center sm:w-28 lg:w-auto">
                <span className="relative block aspect-square w-full overflow-hidden rounded-full ring-2 ring-line ring-offset-4 ring-offset-paper transition-[box-shadow] duration-300 group-hover:ring-brand">
                  <Image src={src} alt="" fill sizes="(min-width: 1024px) 120px, 112px" placeholder="blur" blurDataURL={BLUR[src]} className="object-cover transition-transform duration-700 ease-out group-hover:scale-110" />
                </span>
                <span className="text-sm font-semibold text-ink group-hover:text-brand sm:text-[15px]">{o.label}</span>
              </Link>
            </li>
          );
        })}
      </Reveal>
    </section>
  );
}
