"use client";

import { useEffect, useState } from "react";

// Headline magic: words rise in one by one, the key word gets a red
// hand-drawn underline that draws itself, and slide 1 flips who it's for.
function Rotator({ words, active, still }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (!active || still) return;
    const t = setInterval(() => setI((x) => (x + 1) % words.length), 1500);
    return () => clearInterval(t);
  }, [active, still, words.length]);
  if (still) return <span className="text-ink">anyone,</span>;
  // every word sits in the same spot, so the line keeps the width of the longest one and never jumps
  return (
    <span className="inline-grid whitespace-nowrap [perspective:600px]">
      {words.map((w, j) => (
        <span key={j === i ? `on${i}` : j} className={`[grid-area:1/1] text-ink ${j === i ? "word-flip" : "invisible"}`} aria-hidden={j !== i}>
          {w}
        </span>
      ))}
    </span>
  );
}

function Mark({ children, animate }) {
  return (
    <span className="relative inline-block whitespace-nowrap">
      {children}
      <svg viewBox="0 0 200 14" preserveAspectRatio="none" className="pointer-events-none absolute -bottom-[0.14em] left-0 h-[0.32em] w-full overflow-visible text-gift" aria-hidden>
        <path
          d="M3 9.5C42 4 98 2.8 197 6.2"
          fill="none"
          stroke="currentColor"
          strokeWidth="5"
          strokeLinecap="round"
          pathLength="1"
          className={animate ? "mark-draw" : ""}
          style={animate ? undefined : { strokeDasharray: "none" }}
        />
      </svg>
    </span>
  );
}

export default function HeroTitle({ slide, active, still }) {
  const [line1, line2] = slide.title;
  const animate = active && !still;
  // split the second line around the marked words
  const k = slide.mark ? line2.indexOf(slide.mark) : -1;
  const before = k > 0 ? line2.slice(0, k) : "";
  const after = k >= 0 ? line2.slice(k + slide.mark.length) : line2;
  const words1 = line1.split(" ");
  let n = 0;
  const rise = (content, key) => (
    <span key={key} className={`inline-block ${animate ? "word-rise" : ""}`} style={{ "--w": `${n++ * 55}ms` }}>
      {content}
    </span>
  );
  return (
    <>
      {words1.map((w, i) => (
        <span key={`a${i}`}>
          {rise(w, `w${i}`)}{" "}
        </span>
      ))}
      {slide.rotate && (
        <>
          {rise(<Rotator words={slide.rotate} active={active} still={still} />, "rot")}{" "}
        </>
      )}
      <span className="text-brand">
        {before && before.trim().split(" ").map((w, i) => <span key={`b${i}`}>{rise(w, `bw${i}`)} </span>)}
        {k >= 0 && rise(<Mark animate={animate}>{slide.mark}</Mark>, "mark")}
        {after.trim() && (
          <>
            {" "}
            {after.trim().split(" ").map((w, i, a) => (
              <span key={`c${i}`}>
                {rise(w, `cw${i}`)}
                {i < a.length - 1 ? " " : ""}
              </span>
            ))}
          </>
        )}
      </span>
    </>
  );
}
