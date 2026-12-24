"use client";

import { useState } from "react";

// One whole split into parts: a tall segmented bar, then a legend that names
// every part with its count, so identity never relies on colour alone.
// Slots validated together (light surface): blue, red, aqua, amber; "Other" is grey.
const SLOTS = ["var(--color-brand)", "var(--color-gift)", "#00b894", "#f2a600"];
const OTHER = "#9aa0ae";

export default function ShareBar({ parts, total, unit = "requests" }) {
  const [hover, setHover] = useState(null);
  if (!total) return <p className="rounded-xl border border-dashed border-line px-4 py-8 text-center text-sm text-muted">No requests in this range.</p>;

  const colored = parts.map((p, i) => ({ ...p, color: p.other ? OTHER : SLOTS[i], pct: Math.round((p.value / total) * 100) }));

  return (
    <div>
      <div
        className="flex h-7 gap-0.5"
        role="img"
        aria-label={colored.map((p) => `${p.name} ${p.value} ${unit}, ${p.pct}%`).join("; ")}
      >
        {colored.map((p, i) =>
          p.value ? (
            <div
              key={p.name}
              className="share-seg relative flex min-w-0 items-center overflow-visible rounded-[4px] transition-[filter]"
              style={{ flexGrow: p.value, flexBasis: 0, background: p.color, "--i": i, filter: hover === p.name ? "brightness(1.12)" : undefined }}
              onPointerEnter={() => setHover(p.name)}
              onPointerLeave={() => setHover(null)}
            >
              {p.pct >= 12 && <span className={`pl-2 text-xs font-semibold ${i < 2 ? "text-white" : "text-ink"}`}>{p.pct}%</span>}
            </div>
          ) : null
        )}
      </div>
      <ul className="mt-5 space-y-2.5">
        {colored.map((p) => (
          <li
            key={p.name}
            className={`flex items-center gap-3 rounded-lg text-sm transition-colors ${hover === p.name ? "bg-brand-50/70" : ""}`}
            onPointerEnter={() => setHover(p.name)}
            onPointerLeave={() => setHover(null)}
          >
            <span className="size-2.5 shrink-0 rounded-[3px]" style={{ background: p.color }} aria-hidden />
            <span className="min-w-0 flex-1 truncate text-body">{p.name}</span>
            <span className="font-semibold text-ink tabular-nums">{p.value}</span>
            <span className="w-10 text-right text-muted tabular-nums">{p.pct < 12 ? `${p.pct}%` : ""}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
