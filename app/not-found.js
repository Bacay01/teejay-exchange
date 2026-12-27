import Link from "next/link";
import TJMark from "@/components/brand/TJMark";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import HelpWidget from "@/components/support/HelpWidget";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="pt-[var(--hdr)]">
    <section className="wrap grid min-h-[70dvh] place-items-center py-16 text-center">
      <div className="max-w-md">
        <TJMark className="rise mx-auto h-16 w-auto text-brand" />
        <p className="rise mt-8 font-display text-6xl font-bold tracking-tight text-brand-100" style={{ "--d": "0.05s" }}>404</p>
        <h1 className="rise mt-2 font-display text-[clamp(1.6rem,1.2rem+1.6vw,2.25rem)] font-bold tracking-[-0.02em] text-ink" style={{ "--d": "0.1s" }}>
          We couldn&apos;t find that page
        </h1>
        <p className="rise mt-3 leading-relaxed text-body" style={{ "--d": "0.15s" }}>
          The link may be old or typed wrong. Let&apos;s get you back to the gifts.
        </p>
        <div className="rise mt-8 flex flex-col justify-center gap-3 min-[400px]:flex-row" style={{ "--d": "0.2s" }}>
          <Link href="/" className="inline-flex h-12 items-center justify-center rounded-full bg-brand px-6 font-semibold text-white hover:bg-brand-700">Go home</Link>
          <Link href="/find" className="inline-flex h-12 items-center justify-center rounded-full bg-gift px-6 font-semibold text-white hover:bg-gift-700">Find me a gift</Link>
        </div>
      </div>
    </section>
      </main>
      <Footer />
      <HelpWidget />
    </>
  );
}
