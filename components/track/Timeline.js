import { Check } from "lucide-react";
import { TRACK_STEPS } from "@/lib/track";

const when = (ts) =>
  new Date(ts).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

export default function Timeline({ status, times = {} }) {
  const at = Math.max(0, TRACK_STEPS.findIndex((s) => s.key === status));
  return (
    <ol className="relative">
      {TRACK_STEPS.map((s, i) => {
        const done = i < at;
        const current = i === at;
        const last = i === TRACK_STEPS.length - 1;
        return (
          <li key={s.key} className="tl-step relative flex gap-4 pb-7 last:pb-0" style={{ "--i": i }}>
            {!last && (
              <span className="absolute top-8 bottom-1 left-[15px] w-0.5 overflow-hidden rounded bg-line" aria-hidden>
                <span className={`tl-fill block h-full w-full origin-top bg-brand ${done ? "" : "scale-y-0"}`} />
              </span>
            )}
            <span
              className={`relative grid size-8 shrink-0 place-items-center rounded-full ${
                done
                  ? "bg-brand text-white"
                  : current
                    ? `${last ? "bg-gift" : "bg-brand"} text-white ring-[6px] ${last ? "ring-gift/15" : "ring-brand/15"}`
                    : "border-2 border-line bg-paper text-muted"
              }`}
            >
              {done || (current && last) ? (
                <Check className="size-4" strokeWidth={3} aria-hidden />
              ) : current ? (
                <span className="tl-pulse size-2.5 rounded-full bg-white" aria-hidden />
              ) : (
                <span className="text-xs font-semibold">{i + 1}</span>
              )}
            </span>
            <div className="min-w-0 pt-1">
              <p className={`font-semibold ${done || current ? "text-ink" : "text-muted"}`}>
                {s.label}
                {current && <span className="sr-only"> (current step)</span>}
              </p>
              {current && <p className="mt-1 text-sm leading-relaxed text-body">{s.text}</p>}
              {(done || current) && times[s.key] && <p className="mt-1 text-xs text-muted">{when(times[s.key])}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
