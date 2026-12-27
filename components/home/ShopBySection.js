import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SECTIONS } from "@/lib/site";
import { BLUR } from "@/lib/sample-gifts";
import Reveal from "../Reveal";

const PHOTO = { him: "/gifts/leather-wallet.jpg", her: "/gifts/handbag.jpg", everyone: "/gifts/chocolate-box.jpg" };
const LINE = { him: "Watches, wallets, gadgets and more", her: "Bags, jewellery, perfume and flowers", everyone: "Treats, hampers and gifts for any home" };

// TeeJay's three sections: For Him, For Her, For Everyone.
export default function ShopBySection() {
  return (
    <section aria-labelledby="sec-title" className="pb-20 sm:pb-24 lg:pb-28">
      <div className="wrap">
        <h2 id="sec-title" className="font-display text-[clamp(1.6rem,1.2rem+2vw,2.4rem)] leading-tight font-bold tracking-[-0.02em] text-ink">Who are you shopping for?</h2>
        <Reveal as="ul" className="mt-8 grid gap-3 sm:grid-cols-3 sm:gap-4">
          {SECTIONS.map((s, i) => (
            <li key={s.slug} className="step" style={{ "--i": i }}>
              <Link href={`/gifts?section=${s.slug}`} className="group relative block overflow-hidden rounded-[1.5rem]">
                <div className="relative aspect-[16/9] sm:aspect-[4/5]">
                  <Image src={PHOTO[s.slug]} alt="" fill sizes="(min-width: 640px) 33vw, 100vw" placeholder="blur" blurDataURL={BLUR[PHOTO[s.slug]]} className="object-cover transition-transform duration-700 ease-out group-hover:scale-105" />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/15 to-transparent" aria-hidden />
                <div className="absolute inset-x-4 bottom-4 text-white sm:inset-x-5 sm:bottom-5">
                  <p className="font-display text-xl font-bold sm:text-2xl">{s.label}</p>
                  <p className="mt-1 text-sm text-white/85">{LINE[s.slug]}</p>
                  <span className="mt-3 inline-flex h-10 items-center gap-1.5 rounded-full bg-paper px-4 text-sm font-semibold text-ink transition-colors group-hover:bg-gift group-hover:text-white">
                    Shop for {s.short.toLowerCase()} <ArrowRight className="size-4" aria-hidden />
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
