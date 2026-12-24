import Link from "next/link";
import { MessageCircle } from "lucide-react";
import ContactForm from "@/components/ContactForm";
import TJMark from "@/components/brand/TJMark";
import { SITE, waLink } from "@/lib/site";

export const metadata = { title: "Contact", description: "Talk to TeeJay Exchange on WhatsApp." };

export default function Page() {
  return (
    <section className="wrap grid gap-10 pt-10 pb-20 sm:pt-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16 lg:pt-20 lg:pb-28">
      <div>
        <p className="text-[13px] font-semibold tracking-wider text-gift uppercase">Contact</p>
        <h1 className="mt-3 font-display text-[clamp(2rem,1.2rem+3vw,3.25rem)] leading-[1.06] font-bold tracking-[-0.025em] text-ink">
          Talk to us
        </h1>
        <p className="mt-4 max-w-md text-[clamp(1rem,0.95rem+0.3vw,1.125rem)] leading-relaxed text-body">
          The fastest way to reach us is WhatsApp. Send a message and we&apos;ll get back to you.
        </p>

        <a href={waLink()} target="_blank" rel="noopener noreferrer" className="group relative mt-8 flex items-center gap-4 overflow-hidden rounded-[1.5rem] bg-brand p-6 text-white">
          <TJMark className="pointer-events-none absolute -right-6 -bottom-10 h-40 w-auto text-white/10" />
          <span className="grid size-12 shrink-0 place-items-center rounded-full bg-white text-brand">
            <MessageCircle className="size-6" aria-hidden />
          </span>
          <span className="relative">
            <span className="block text-sm text-white/80">WhatsApp</span>
            <span className="block font-display text-xl font-bold tracking-wide">{SITE.whatsappDisplay}</span>
          </span>
        </a>

        <p className="mt-6 text-[15px] text-body">
          Want a gift? <Link href="/find" className="font-semibold text-brand hover:underline">Send a gift request</Link> instead, it&apos;s quicker.
        </p>
      </div>

      <div className="rounded-[1.75rem] border border-line bg-paper p-5 shadow-[0_24px_60px_-36px_rgb(4_35_244/0.35)] xs:p-7 sm:p-9">
        <h2 className="font-display text-xl font-bold text-ink">Send a message</h2>
        <p className="mt-1 mb-6 text-sm text-body">We&apos;ll open WhatsApp with your message ready to send.</p>
        <ContactForm />
      </div>
    </section>
  );
}
