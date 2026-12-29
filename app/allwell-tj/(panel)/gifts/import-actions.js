"use server";

import { z } from "zod";
import { readProduct, readStorePhoto } from "@/lib/link-import";
import { requireAdmin } from "@/lib/server/admin-auth";
import { hit } from "@/lib/server/rate-limit";

const input = z.object({ url: z.string().trim().min(8).max(1000) });

// Admin only, and limited so the server can't be used to hammer other sites.
export async function importFromLink(raw) {
  const admin = await requireAdmin();
  const r = input.safeParse(raw ?? {});
  if (!r.success) return { ok: false, reason: "Paste a full link that starts with https://" };
  if (!(await hit(`import:${admin.id}`, 30, 60 * 60)).ok) return { ok: false, reason: "That's a lot of links in an hour. Wait a bit, then try again." };
  return readProduct(r.data.url);
}

export async function fetchStorePhoto(raw) {
  const admin = await requireAdmin();
  const r = input.safeParse(raw ?? {});
  if (!r.success) return { ok: false, reason: "That photo link isn't right." };
  if (!(await hit(`storephoto:${admin.id}`, 60, 60 * 60)).ok) return { ok: false, reason: "That's a lot of photos in an hour. Wait a bit, then try again." };
  return readStorePhoto(r.data.url);
}
