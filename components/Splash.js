"use client";

import { useEffect, useRef } from "react";
import { TJ_PATHS } from "./brand/TJMark";

// Plays once per app launch (set up by the inline script in layout.js).
// Works without this file too: CSS fades it out on its own.
const FLY_AT = 1250; // ms into the splash
const FLY_FOR = 450;

export default function Splash() {
  const markRef = useRef(null);

  useEffect(() => {
    const html = document.documentElement;
    if (!html.classList.contains("tj-splash")) return;
    const mark = markRef.current;
    const finish = () => html.classList.add("tj-done");

    // How far into the splash we are, read from the running CSS animation
    const word = mark?.parentElement?.querySelector(".splash-word");
    const elapsed = word?.getAnimations?.()[0]?.currentTime ?? 0;

    if (!mark || elapsed > FLY_AT - 50 || !mark.animate) {
      const t = setTimeout(finish, Math.max(0, 1850 - elapsed));
      return () => clearTimeout(t);
    }

    mark.removeAttribute("data-fallback"); // JS is here, so we fly instead of fading
    const timer = setTimeout(() => {
      const target = document.querySelector("header [data-hmark]");
      if (!target) return finish();
      const from = mark.getBoundingClientRect();
      const to = target.getBoundingClientRect();
      const s = to.height / from.height;
      const anim = mark.animate(
        [
          { transform: "translate(0,0) scale(1)" },
          { transform: `translate(${to.left - from.left}px, ${to.top - from.top}px) scale(${s})` },
        ],
        { duration: FLY_FOR, easing: "cubic-bezier(0.65, 0, 0.35, 1)", fill: "forwards" }
      );
      anim.onfinish = finish;
    }, FLY_AT - elapsed);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="splash" aria-hidden="true">
      <div className="flex flex-col items-center">
        <div ref={markRef} className="splash-mark" data-fallback="">
          <svg viewBox="0 0 355 468">
            <g className="solid" fill="currentColor">
              <path d={TJ_PATHS.bar} />
              <path d={TJ_PATHS.stem} />
              <path d={TJ_PATHS.hook} />
            </g>
            <g className="lines">
              <path d={TJ_PATHS.bar} pathLength="1" />
              <path d={TJ_PATHS.stem} pathLength="1" />
              <path d={TJ_PATHS.hook} pathLength="1" />
            </g>
          </svg>
        </div>
        <div className="splash-word">
          <p className="font-display text-xl font-bold tracking-[-0.01em] text-ink xs:text-2xl">
            TEEJAY EXCHANGE
          </p>
          <p className="mt-1 text-sm font-medium text-muted">Gifts delivered worldwide</p>
        </div>
      </div>
    </div>
  );
}
