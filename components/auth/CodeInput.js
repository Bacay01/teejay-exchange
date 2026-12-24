"use client";

import { useRef } from "react";

// Six boxes for the WhatsApp code. Paste works, and phones can fill it from the message.
export default function CodeInput({ value, onChange, error, autoFocus }) {
  const refs = useRef([]);
  const digits = Array.from({ length: 6 }, (_, i) => value[i] || "");

  const setAt = (i, d) => {
    const next = digits.slice();
    next[i] = d;
    onChange(next.join("").slice(0, 6));
  };

  const onInput = (i, e) => {
    const v = e.target.value.replace(/\D/g, "");
    if (v.length > 1) {
      onChange(v.slice(0, 6));
      refs.current[Math.min(v.length, 6) - 1]?.focus();
      return;
    }
    setAt(i, v);
    if (v && i < 5) refs.current[i + 1]?.focus();
  };

  const onKey = (i, e) => {
    if (e.key === "Backspace" && !digits[i] && i > 0) {
      setAt(i - 1, "");
      refs.current[i - 1]?.focus();
    }
    if (e.key === "ArrowLeft" && i > 0) refs.current[i - 1]?.focus();
    if (e.key === "ArrowRight" && i < 5) refs.current[i + 1]?.focus();
  };

  return (
    <div>
      <div className="grid grid-cols-6 gap-1.5 xs:gap-2" role="group" aria-label="6-digit code">
        {digits.map((d, i) => (
          <input
            key={i}
            ref={(el) => {
              refs.current[i] = el;
            }}
            name={i === 0 ? "code" : undefined}
            value={d}
            onChange={(e) => onInput(i, e)}
            onKeyDown={(e) => onKey(i, e)}
            onFocus={(e) => e.target.select()}
            inputMode="numeric"
            autoComplete={i === 0 ? "one-time-code" : "off"}
            autoFocus={autoFocus && i === 0}
            maxLength={6}
            aria-label={`Digit ${i + 1}`}
            aria-invalid={error ? true : undefined}
            className={`h-14 w-full min-w-0 rounded-2xl border bg-paper text-center font-display text-xl font-bold text-ink transition-colors focus:border-brand focus:ring-4 focus:ring-brand/10 focus:outline-none focus-visible:outline-none xs:h-16 xs:text-2xl ${
              error ? "border-error" : d ? "border-brand/40" : "border-line"
            }`}
          />
        ))}
      </div>
      {error && <p className="mt-2 text-sm font-medium text-error">{error}</p>}
    </div>
  );
}
