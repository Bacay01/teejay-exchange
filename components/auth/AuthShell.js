import TJMark from "../brand/TJMark";
import { WELCOME_GIFT } from "../WelcomeGift";

const PERKS = ["All your gift requests in one place", "See gift photos and pick in one tap", "Track every gift to their door"];

export default function AuthShell({ children }) {
  return (
    <div className="wrap grid items-start gap-10 pt-8 pb-20 sm:pt-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:gap-16 lg:pt-16 lg:pb-28">
      <div className="mx-auto w-full max-w-md lg:mx-0 lg:justify-self-end lg:order-2">{children}</div>

      <aside className="relative hidden overflow-hidden rounded-[2rem] bg-brand p-10 text-white lg:order-1 lg:block xl:p-12">
        <TJMark className="pointer-events-none absolute -right-16 -bottom-20 h-[26rem] w-auto text-white/[0.07]" />
        <div className="relative">
          <span className="inline-flex items-center gap-2 rounded-full bg-gift px-3 py-1.5 text-[13px] font-semibold">
            <span className="size-1.5 rounded-full bg-white" aria-hidden />
            Welcome gift
          </span>
          <p className="mt-6 font-display text-[clamp(1.75rem,1.2rem+1.4vw,2.5rem)] leading-tight font-bold tracking-[-0.02em]">
            Get {WELCOME_GIFT} on your first gift.
          </p>
          <ul className="mt-10 space-y-4">
            {PERKS.map((p) => (
              <li key={p} className="flex items-center gap-3 text-[15px] text-white/85">
                <span className="size-1.5 shrink-0 rounded-full bg-white" aria-hidden />
                {p}
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}
