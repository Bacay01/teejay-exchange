import Link from "next/link";
import TJMark from "./brand/TJMark";
import { SECTIONS, SITE, waLink } from "@/lib/site";

const COLS = [
  {
    title: "Gifts",
    links: [
      ...SECTIONS.map((o) => ({ href: `/gifts?section=${o.slug}`, label: o.label })),
      { href: "/gifts", label: "All gifts" },
    ],
  },
  {
    title: "Explore",
    links: [
      { href: "/find", label: "Find me a gift" },
      { href: "/how-it-works", label: "How it works" },
      { href: "/track", label: "Track a gift" },
      { href: "/contact", label: "Contact" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="border-t border-line bg-brand-50/40 pb-[env(safe-area-inset-bottom)]">
      <div className="wrap grid grid-cols-2 gap-x-6 gap-y-12 py-14 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr] lg:py-16">
        <div className="col-span-2 lg:col-span-1">
          <Link href="/" className="inline-flex items-center gap-2.5" aria-label="TeeJay Exchange, home">
            <TJMark className="h-9 w-auto text-brand" />
            <span className="font-display text-base font-bold tracking-[-0.01em] text-ink">TEEJAY EXCHANGE</span>
          </Link>
          <p className="mt-4 max-w-xs text-[15px] leading-relaxed text-body">
            We find, buy and deliver gifts to the people you love, anywhere in the world.
          </p>
        </div>

        {COLS.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <p className="font-display text-sm font-bold text-ink">{col.title}</p>
            <ul className="mt-4 space-y-1">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="inline-flex min-h-9 items-center text-[15px] text-body hover:text-brand">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}

        <div className="col-span-2 lg:col-span-1">
          <p className="font-display text-sm font-bold text-ink">Talk to us</p>
          <p className="mt-4 text-[15px] leading-relaxed text-body">Questions or a gift idea? Send us a message.</p>
          <a
            href={waLink()}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex h-11 items-center rounded-full bg-brand px-5 text-[15px] font-semibold text-white transition-colors hover:bg-brand-700"
          >
            WhatsApp {SITE.whatsappDisplay}
          </a>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="wrap flex flex-col gap-2 py-6 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© TeeJay Exchange</p>
          <p>
            Gifts delivered worldwide · <Link href="/privacy" className="hover:text-brand">Privacy</Link> · <Link href="/credits" className="hover:text-brand">Photo credits</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
