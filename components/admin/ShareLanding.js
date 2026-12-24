"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

export default function ShareLanding() {
  const router = useRouter();
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const all = [p.get("url"), p.get("text"), p.get("title")].filter(Boolean).join(" ");
    const link = all.match(/https:\/\/[^\s"'<>]+/)?.[0] || "";
    router.replace(link ? `/admin/gifts?import=${encodeURIComponent(link)}` : "/admin/gifts");
  }, [router]);
  return (
    <div className="grid min-h-[60dvh] place-items-center text-muted">
      <Loader2 className="size-6 animate-spin" aria-label="Opening the gift" />
    </div>
  );
}
