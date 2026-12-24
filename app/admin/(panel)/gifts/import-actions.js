"use server";

import { z } from "zod";
import { readProduct } from "@/lib/link-import";

const input = z.object({ url: z.string().trim().min(8).max(1000) });

// Admin only. MVP: the admin session is checked in the browser. With the backend,
// check the admin's secure cookie HERE first and refuse if it's missing, and rate-limit.
export async function importFromLink(raw) {
  const r = input.safeParse(raw ?? {});
  if (!r.success) return { ok: false, reason: "Paste a full link that starts with https://" };
  return readProduct(r.data.url);
}
