import { Check, MapPin, Wallet, User, CalendarHeart } from "lucide-react";
import TJMark from "../brand/TJMark";

const DETAILS = [
  { icon: User, label: "For", value: "My sister" },
  { icon: CalendarHeart, label: "Occasion", value: "Birthday" },
  { icon: MapPin, label: "Ship to", value: "London, UK" },
  { icon: Wallet, label: "Budget", value: "₦80,000" },
];

const STEPS = [
  { label: "Gift options sent", done: true },
  { label: "You picked one", done: true },
  { label: "Bought & shipped", done: true, current: true },
  { label: "Delivered to her door", done: false },
];

// A picture of how a request works, built in code. It's labelled as an example.
export default function RequestCard() {
  return (
    <div className="relative mx-auto w-full max-w-[26rem]">
      <TJMark className="pointer-events-none absolute -top-6 -right-4 h-[112%] w-auto text-brand-50/80 xs:-right-10" />

      <div className="relative rounded-[1.75rem] border border-line bg-paper p-4 shadow-[0_24px_60px_-24px_rgb(4_35_244/0.35)] xs:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-50">
              <TJMark className="h-5 w-auto text-brand" />
            </span>
            <div className="min-w-0">
              <p className="font-display text-[15px] font-bold text-ink">Gift request</p>
              <p className="text-xs text-muted">Example</p>
            </div>
          </div>
          <span className="shrink-0 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand">On its way</span>
        </div>

        <dl className="mt-5 grid grid-cols-1 gap-2 min-[340px]:grid-cols-2">
          {DETAILS.map(({ icon: Icon, label, value }) => (
            <div key={label} className="rounded-2xl bg-brand-50/60 px-3 py-2.5">
              <dt className="flex items-center gap-1.5 text-[11px] font-medium text-muted">
                <Icon className="size-3.5" aria-hidden />
                {label}
              </dt>
              <dd className="mt-0.5 truncate text-sm font-semibold text-ink">{value}</dd>
            </div>
          ))}
        </dl>

        <ol className="mt-5 space-y-0">
          {STEPS.map((s, i) => (
            <li key={s.label} className="relative flex gap-3 pb-4 last:pb-0">
              {i < STEPS.length - 1 && (
                <span
                  className={`absolute top-6 left-[11px] h-[calc(100%-1.25rem)] w-0.5 rounded ${
                    STEPS[i + 1].done ? "bg-brand" : "bg-line"
                  }`}
                  aria-hidden
                />
              )}
              <span
                className={`relative grid size-6 shrink-0 place-items-center rounded-full ${
                  s.done ? "bg-brand text-white" : "border-2 border-line bg-paper"
                } ${s.current ? "ring-4 ring-brand-100" : ""}`}
              >
                {s.done && <Check className="size-3.5" strokeWidth={3} aria-hidden />}
              </span>
              <span className={`pt-0.5 text-sm ${s.done ? "font-semibold text-ink" : "text-muted"}`}>{s.label}</span>
            </li>
          ))}
        </ol>
      </div>

      {/* ribbon tag */}
      <div className="absolute -bottom-4 left-4 flex items-center gap-2 rounded-full bg-gift px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-gift/30 xs:left-8">
        <span className="size-1.5 rounded-full bg-white" aria-hidden />
        Real photos before you choose
      </div>
    </div>
  );
}
