"use client";

import { useEffect } from "react";
import { ensureCatalog } from "@/lib/gifts-store";

export default function SeedCatalog() {
  useEffect(() => {
    ensureCatalog();
  }, []);
  return null;
}
