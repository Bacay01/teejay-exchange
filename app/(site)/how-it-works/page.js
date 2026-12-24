import Link from "next/link";
import { Check } from "lucide-react";
import HowItWorks from "@/components/home/HowItWorks";
import CtaBanner from "@/components/home/CtaBanner";

export const metadata = {
  title: "How it works",
  description: "Tell us who the gift is for, see real photos, pick one, and we deliver it to their door.",
};

const NEED = ["Who the gift is for and the occasion", "The country and city it's going to", "Your budget", "Anything they love, or a picture of a gift you like"];
const GET = ["Real photos of gift ideas on WhatsApp", "A tracking code to follow every step", "Updates until it reaches their door"];

export default function Page() {
  return (
    <>
      <section className="wrap pt-10 pb-4 sm:pt-14 lg:pt-20">
        <p className="rise text-[13px] font-semibold tracking-wider text-gift uppercase">How it works</p>
        <h1 className="rise mt-3 max-w-3xl font-display text-[clamp(2rem,1.2rem+3.6vw,3.75rem)] leading-[1.05] font-bold tracking-[-0.03em] text-balance text-ink" style={{ "--d": "0.06s" }}>
          You tell us about them. We do the rest.
        </h1>
        <p className="rise mt-5 max-w-2xl text-[clamp(1rem,0.95rem+0.3vw,1.15rem)] leading-relaxed text-body" style={{ "--d": "0.12s" }}>
          No links to find, no stores to compare. Describe the person and we come back with real gift options you can choose from.
        </p>
      </section>

      <HowItWorks eyebrow={false} />

      <section className="wrap grid gap-4 py-16 sm:py-20 md:grid-cols-2">
        {[
          { title: "What we need from you", items: NEED, tone: "bg-brand" },
          { title: "What you get", items: GET, tone: "bg-gift" },
        ].map((col) => (
          <div key={col.title} className="rounded-[1.5rem] border border-line p-6 xs:p-8">
            <h2 className="font-display text-xl font-bold text-ink">{col.title}</h2>
            <ul className="mt-5 space-y-3">
              {col.items.map((t) => (
                <li key={t} className="flex items-start gap-3 text-[15px] leading-relaxed text-body">
                  <span className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full text-white ${col.tone}`}>
                    <Check className="size-3" strokeWidth={3} aria-hidden />
                  </span>
                  {t}
                </li>
              ))}
            </ul>
          </div>
        ))}
        <p className="text-[15px] text-body md:col-span-2">
          Already sent a request?{" "}
          <Link href="/track" className="font-semibold text-brand hover:underline">Track your gift</Link>.
        </p>
      </section>

      <CtaBanner />
    </>
  );
}
