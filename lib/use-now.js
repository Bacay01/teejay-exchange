"use client";

import { useEffect, useState } from "react";

// Re-renders every `ms` so "typing…" and "waiting 3 min" stay current.
export function useNow(ms = 1000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(t);
  }, [ms]);
  return now;
}
