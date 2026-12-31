"use client";

import { useEffect } from "react";
import { ensureReviews } from "@/lib/reviews-store";

// Sample reviews still live in the browser until reviews move to the database (stage 2, part 4).
export default function SeedCatalog() {
  useEffect(() => {
    ensureReviews();
  }, []);
  return null;
}
