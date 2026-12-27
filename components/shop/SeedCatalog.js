"use client";

import { useEffect } from "react";
import { ensureCatalog } from "@/lib/gifts-store";
import { ensureReviews } from "@/lib/reviews-store";

export default function SeedCatalog() {
  useEffect(() => {
    ensureCatalog();
    ensureReviews();
  }, []);
  return null;
}
