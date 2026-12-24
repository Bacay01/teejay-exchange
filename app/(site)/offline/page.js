import TJMark from "@/components/brand/TJMark";
import RetryButton from "@/components/pwa/RetryButton";

export const metadata = { title: "You're offline", robots: { index: false } };

export default function Page() {
  return (
    <section className="wrap grid min-h-[70dvh] place-items-center py-16 text-center">
      <div className="max-w-sm">
        <TJMark className="mx-auto h-14 w-auto text-brand-100" />
        <h1 className="mt-8 font-display text-2xl font-bold text-ink">You&apos;re offline</h1>
        <p className="mt-3 leading-relaxed text-body">Check your data or Wi-Fi. Your requests are safe, and this page will work again once you&apos;re back online.</p>
        <RetryButton />
      </div>
    </section>
  );
}
