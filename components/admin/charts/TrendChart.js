"use client";

import { useEffect, useRef, useState } from "react";

// Requests vs orders over time. Plain SVG, two 2px lines, one y-axis,
// a crosshair + tooltip that reads both series, and a table view.
const SERIES = [
  { key: "requests", name: "Requests", color: "var(--color-brand)", area: true },
  { key: "orders", name: "Gifts picked", color: "var(--color-gift)" },
];
const H = 240;
const M = { top: 12, right: 12, bottom: 28, left: 34 };

// A clean top value so all five gridlines land on whole, round numbers
function niceMax(v) {
  const p = 10 ** Math.floor(Math.log10(Math.max(1, v / 4)));
  const step = [1, 2, 3, 4, 5, 6, 8, 10].map((k) => k * p).find((s) => s * 4 >= v);
  return step * 4;
}

// Monotone curve: smooth, but never overshoots below zero or above a peak
function monotonePath(pts) {
  if (pts.length < 2) return "";
  const n = pts.length;
  const dx = [], m = [], t = [];
  for (let i = 0; i < n - 1; i++) {
    dx[i] = pts[i + 1][0] - pts[i][0];
    m[i] = (pts[i + 1][1] - pts[i][1]) / dx[i];
  }
  t[0] = m[0];
  t[n - 1] = m[n - 2];
  for (let i = 1; i < n - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2;
  for (let i = 0; i < n - 1; i++) {
    if (m[i] === 0) { t[i] = 0; t[i + 1] = 0; continue; }
    const a = t[i] / m[i], b = t[i + 1] / m[i], s = a * a + b * b;
    if (s > 9) { const k = 3 / Math.sqrt(s); t[i] = k * a * m[i]; t[i + 1] = k * b * m[i]; }
  }
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < n - 1; i++) {
    const h = dx[i] / 3;
    d += `C${pts[i][0] + h},${pts[i][1] + h * t[i]} ${pts[i + 1][0] - h},${pts[i + 1][1] - h * t[i + 1]} ${pts[i + 1][0]},${pts[i + 1][1]}`;
  }
  return d;
}

export default function TrendChart({ data }) {
  const wrap = useRef(null);
  const [w, setW] = useState(0);
  const [hover, setHover] = useState(null);
  const [table, setTable] = useState(false);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const max = niceMax(Math.max(1, ...data.flatMap((d) => [d.requests, d.orders])));
  const ticks = [0, max / 4, max / 2, (3 * max) / 4, max];
  const iw = Math.max(0, w - M.left - M.right);
  const ih = H - M.top - M.bottom;
  const x = (i) => M.left + (data.length === 1 ? iw / 2 : (i / (data.length - 1)) * iw);
  const y = (v) => M.top + ih - (v / max) * ih;
  const every = Math.max(1, Math.ceil(data.length / Math.max(2, Math.floor(iw / 64))));

  const move = (clientX) => {
    const r = wrap.current.getBoundingClientRect();
    const px = clientX - r.left - M.left;
    setHover(Math.max(0, Math.min(data.length - 1, Math.round((px / iw) * (data.length - 1)))));
  };
  const key = (e) => {
    if (e.key === "ArrowRight") setHover((h) => Math.min(data.length - 1, (h ?? -1) + 1));
    else if (e.key === "ArrowLeft") setHover((h) => Math.max(0, (h ?? data.length) - 1));
    else if (e.key === "Escape") setHover(null);
    else return;
    e.preventDefault();
  };

  const tipLeft = hover == null ? 0 : Math.min(Math.max(x(hover) - 84, 0), Math.max(0, w - 168));

  return (
    <div>
      <div className="flex flex-wrap items-center justify-end gap-x-5 gap-y-1 text-sm text-body">
        {SERIES.map((s) => (
          <span key={s.key} className="inline-flex items-center gap-2">
            <span className="h-0.5 w-4 rounded-full" style={{ background: s.color }} aria-hidden />
            {s.name}
          </span>
        ))}
      </div>

      <div ref={wrap} className="relative mt-3" style={{ height: H }}>
        {w > 0 && (
          <svg width={w} height={H} role="img" aria-label="Requests and gifts picked over time. Use the table view for exact numbers." className="overflow-visible">
            {ticks.map((t) => (
              <g key={t}>
                <line x1={M.left} x2={w - M.right} y1={y(t)} y2={y(t)} stroke="var(--color-line)" strokeWidth="1" shapeRendering="crispEdges" />
                <text x={M.left - 8} y={y(t)} dy="0.32em" textAnchor="end" className="fill-muted text-[11px]">
                  {Math.round(t)}
                </text>
              </g>
            ))}
            {data.map((d, i) =>
              (i % every === 0 && data.length - 1 - i >= every / 2) || i === data.length - 1 ? (
                <text key={d.label} x={x(i)} y={H - 8} textAnchor={i === 0 ? "start" : i === data.length - 1 ? "end" : "middle"} className="fill-muted text-[11px]">
                  {d.label}
                </text>
              ) : null
            )}
            {SERIES.map((s) => {
              const pts = data.map((d, i) => [x(i), y(d[s.key])]);
              const line = monotonePath(pts);
              return (
                <g key={s.key}>
                  {s.area && (
                    <path d={`${line}L${x(data.length - 1)},${y(0)}L${x(0)},${y(0)}Z`} fill={s.color} opacity="0.1" />
                  )}
                  <path d={line} fill="none" stroke={s.color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" pathLength="1" className="trend-line" />
                </g>
              );
            })}
            {hover != null && (
              <g>
                <line x1={x(hover)} x2={x(hover)} y1={M.top} y2={M.top + ih} stroke="var(--color-muted)" strokeWidth="1" shapeRendering="crispEdges" />
                {SERIES.map((s) => (
                  <circle key={s.key} cx={x(hover)} cy={y(data[hover][s.key])} r="4.5" fill={s.color} stroke="var(--color-paper)" strokeWidth="2" />
                ))}
              </g>
            )}
            <rect
              x={M.left - 8}
              y={0}
              width={iw + 16}
              height={H}
              fill="transparent"
              tabIndex={0}
              aria-label="Move with the arrow keys to read each point"
              onPointerMove={(e) => move(e.clientX)}
              onPointerDown={(e) => move(e.clientX)}
              onPointerLeave={() => setHover(null)}
              onFocus={() => setHover((h) => h ?? data.length - 1)}
              onBlur={() => setHover(null)}
              onKeyDown={key}
              className="cursor-crosshair outline-none"
            />
          </svg>
        )}
        {hover != null && (
          <div
            role="status"
            className="pointer-events-none absolute top-0 w-[168px] rounded-xl border border-line bg-paper px-3 py-2 text-sm shadow-lg"
            style={{ left: tipLeft }}
          >
            <p className="text-xs text-muted">{data[hover].label}</p>
            {SERIES.map((s) => (
              <p key={s.key} className="mt-1 flex items-center gap-2">
                <span className="h-0.5 w-3 rounded-full" style={{ background: s.color }} aria-hidden />
                <strong className="font-semibold text-ink">{data[hover][s.key]}</strong>
                <span className="truncate text-muted">{s.name}</span>
              </p>
            ))}
          </div>
        )}
      </div>

      <button type="button" onClick={() => setTable((t) => !t)} aria-expanded={table} className="mt-3 text-sm font-semibold text-brand hover:underline">
        {table ? "Hide table" : "Show as table"}
      </button>
      {table && (
        <div className="mt-3 max-h-64 overflow-auto rounded-xl border border-line">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-brand-50 text-left text-muted">
              <tr><th className="px-3 py-2 font-medium">Date</th><th className="px-3 py-2 text-right font-medium">Requests</th><th className="px-3 py-2 text-right font-medium">Gifts picked</th></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {data.map((d) => (
                <tr key={d.label}><td className="px-3 py-1.5 text-body">{d.label}</td><td className="px-3 py-1.5 text-right font-semibold text-ink tabular-nums">{d.requests}</td><td className="px-3 py-1.5 text-right font-semibold text-ink tabular-nums">{d.orders}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
