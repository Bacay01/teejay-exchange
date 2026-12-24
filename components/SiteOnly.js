"use client";

import { usePathname } from "next/navigation";

// The customer header and footer don't show inside the admin.
export default function SiteOnly({ children }) {
  const path = usePathname();
  return path?.startsWith("/admin") ? null : children;
}
