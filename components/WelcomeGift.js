import Link from "next/link";
import TJMark from "./brand/TJMark";

// Placeholder offer until TeeJay confirms the real welcome gift
export const WELCOME_GIFT = "free gift wrap and a handwritten card";

export default function WelcomeGift({ compact = false }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-gift/20 bg-gift-50 p-4">
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-gift" aria-hidden>
        <TJMark className="h-[18px] w-auto text-white" />
      </span>
      <div className="min-w-0 text-sm leading-relaxed">
        <p className="font-semibold text-ink">Welcome gift</p>
        <p className="text-body">
          Sign up and get <strong className="font-semibold text-ink">{WELCOME_GIFT}</strong> on your first gift.
        </p>
        {!compact && (
          <Link href="/signup" className="mt-1 inline-block font-semibold text-gift hover:text-gift-700">
            Create an account
          </Link>
        )}
      </div>
    </div>
  );
}
