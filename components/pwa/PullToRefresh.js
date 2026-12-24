"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowUp, Check } from "lucide-react";
import { TJ_PATHS } from "../brand/TJMark";

// Our own pull-to-refresh: the TJ draws itself as you pull, fills when it's ready,
// then "Refreshing…" → "Updated just now". If new gift options arrived, a red pill says so.
// (The browser's own pull-to-refresh is switched off in globals.css.)
const READY = 80; // px of pull needed
const MAX = 130;

function countNewOptions() {
  try {
    const user = JSON.parse(localStorage.getItem("tj.user.v1") || "null");
    if (!user) return 0;
    const tail = user.phone.replace(/\D/g, "").slice(-9);
    const list = JSON.parse(localStorage.getItem("tj.requests.v1") || "[]");
    const waiting = list.filter((r) => r.phone.slice(-9) === tail && r.status === "options").length;
    const seen = Number(localStorage.getItem("tj.seenOptions") || 0);
    localStorage.setItem("tj.seenOptions", String(waiting));
    return Math.max(0, waiting - seen);
  } catch {
    return 0;
  }
}

export default function PullToRefresh({ children }) {
  const router = useRouter();
  const [pull, setPull] = useState(0);
  const [phase, setPhase] = useState("idle"); // idle | pulling | refreshing | done
  const [fresh, setFresh] = useState(0);
  const start = useRef(null);
  const buzzed = useRef(false);
  const phaseRef = useRef(phase);
  const pullRef = useRef(0);
  const doneTimer = useRef(null);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    const blocked = (t) => t.closest?.('[role="dialog"], input, textarea, select, [data-no-ptr]');

    const onStart = (e) => {
      if (phaseRef.current === "refreshing" || window.scrollY > 0 || e.touches.length !== 1 || blocked(e.target)) return;
      start.current = e.touches[0].clientY;
      buzzed.current = false;
    };
    const onMove = (e) => {
      if (start.current == null) return;
      const dy = e.touches[0].clientY - start.current;
      if (dy <= 0 || window.scrollY > 0) {
        if (pullRef.current) {
          pullRef.current = 0;
          setPull(0);
          setPhase("idle");
        }
        return;
      }
      e.preventDefault(); // we're handling this pull, not the page
      const d = Math.min(MAX, dy * 0.5);
      pullRef.current = d;
      setPull(d);
      setPhase("pulling");
      if (d >= READY && !buzzed.current) {
        buzzed.current = true;
        navigator.vibrate?.(8); // Android only; iPhones ignore it
      }
    };
    const onEnd = async () => {
      if (start.current == null) return;
      start.current = null;
      const d = pullRef.current;
      pullRef.current = 0;
      if (d < READY) {
        setPull(0);
        setPhase("idle");
        return;
      }
      setPhase("refreshing");
      setPull(64);
      const minWait = new Promise((r) => setTimeout(r, 750));
      router.refresh();
      window.dispatchEvent(new Event("tj-requests"));
      window.dispatchEvent(new Event("tj-session"));
      await minWait;
      setFresh(countNewOptions());
      setPull(0);
      setPhase("done");
      clearTimeout(doneTimer.current);
      doneTimer.current = setTimeout(() => setPhase((p) => (p === "done" ? "idle" : p)), 1600);
    };

    window.addEventListener("touchstart", onStart, { passive: true });
    window.addEventListener("touchmove", onMove, { passive: false });
    window.addEventListener("touchend", onEnd);
    window.addEventListener("touchcancel", onEnd);
    return () => {
      window.removeEventListener("touchstart", onStart);
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("touchend", onEnd);
      window.removeEventListener("touchcancel", onEnd);
      clearTimeout(doneTimer.current);
    };
  }, [router]);

  const progress = Math.min(1, pull / READY);
  const ready = progress >= 1 || phase === "refreshing";

  return (
    <>
      {children}

      {/* the pulling TJ */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-x-0 top-[calc(env(safe-area-inset-top)+3.5rem)] z-50 flex flex-col items-center"
        style={{
          transform: `translateY(${pull - 56}px)`,
          opacity: phase === "idle" || phase === "done" ? 0 : Math.min(1, progress * 1.4),
          transition: phase === "pulling" ? "none" : "transform 0.35s cubic-bezier(0.22,1,0.36,1), opacity 0.25s",
        }}
      >
        <div className={`grid size-12 place-items-center rounded-full bg-paper shadow-lg ring-1 ring-line ${phase === "refreshing" ? "ptr-spin" : ""}`}>
          <svg viewBox="0 0 355 468" className="h-6 w-auto overflow-visible text-brand">
            <g fill="currentColor" style={{ opacity: ready ? 1 : 0, transition: "opacity 0.2s" }}>
              <path d={TJ_PATHS.bar} />
              <path d={TJ_PATHS.stem} />
              <path d={TJ_PATHS.hook} />
            </g>
            <g fill="none" stroke="currentColor" strokeWidth="22" strokeLinejoin="round">
              {[TJ_PATHS.bar, TJ_PATHS.stem, TJ_PATHS.hook].map((d) => (
                <path key={d} d={d} pathLength="1" strokeDasharray="1" strokeDashoffset={1 - progress} />
              ))}
            </g>
          </svg>
        </div>
        {phase === "refreshing" && <p className="mt-2 rounded-full bg-paper/90 px-3 py-1 text-xs font-semibold text-brand shadow-sm">Refreshing…</p>}
      </div>

      {/* status after a refresh */}
      <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 top-[calc(env(safe-area-inset-top)+4.5rem)] z-50 flex justify-center">
        {phase === "done" &&
          (fresh > 0 ? (
            <a
              href="/account"
              className="ptr-pop pointer-events-auto inline-flex items-center gap-1.5 rounded-full bg-gift px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-gift/30"
            >
              <ArrowUp className="size-4" aria-hidden />
              {fresh} new gift option{fresh > 1 ? "s" : ""}
            </a>
          ) : (
            <span className="ptr-pop inline-flex items-center gap-1.5 rounded-full bg-paper px-4 py-2 text-sm font-semibold text-ink shadow-lg ring-1 ring-line">
              <Check className="size-4 text-brand" aria-hidden />
              Updated just now
            </span>
          ))}
      </div>
    </>
  );
}
