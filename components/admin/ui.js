import { TRACK_STEPS } from "@/lib/track";

export function PageHead({ eyebrow, title, children }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        {eyebrow && <p className="text-[13px] font-semibold tracking-wider text-gift uppercase">{eyebrow}</p>}
        <h1 className="mt-1 font-display text-[clamp(1.5rem,1.2rem+1.2vw,2.1rem)] font-bold tracking-[-0.02em] text-ink">{title}</h1>
      </div>
      {children}
    </div>
  );
}

const TONE = {
  received: "bg-gift-50 text-gift",
  options: "bg-amber-50 text-amber-700",
  picked: "bg-brand-50 text-brand",
  bought: "bg-brand-50 text-brand",
  shipped: "bg-brand text-white",
  delivered: "bg-emerald-50 text-emerald-700",
};

export const statusLabel = (s) => (s === "received" ? "New" : TRACK_STEPS.find((x) => x.key === s)?.label ?? s);

export function StatusPill({ status }) {
  return <span className={`inline-flex shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${TONE[status] || "bg-line text-body"}`}>{statusLabel(status)}</span>;
}

export const ago = (ts) => {
  const m = Math.round((Date.now() - ts) / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.round(h / 24);
  return `${d} day${d > 1 ? "s" : ""} ago`;
};

export const naira = (n) => `₦${Number(n || 0).toLocaleString("en-NG")}`;
