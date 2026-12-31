"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/server/admin-auth";
import { giftSchema } from "@/lib/gift-schema";
import { fieldErrors } from "@/lib/schemas";
import { newId } from "@/lib/server/crypto";
import { GIFTS_TAG, clearSampleGifts, deleteGift, getGiftRow, loadSampleGifts, setGiftVisible, upsertGift } from "@/lib/server/gifts";
import { MAX_GIFT_PHOTOS } from "@/lib/catalog";

const photoIds = z
  .array(z.string().regex(/^([a-z0-9]{6,32}|site:\/gifts\/[a-z0-9-]+\.jpg)$/))
  .min(1, "Add at least one photo")
  .max(MAX_GIFT_PHOTOS, `${MAX_GIFT_PHOTOS} photos at most`);
const giftId = z.string().regex(/^g-[a-z0-9-]{4,40}$/);

// Checks and saves a gift. The server makes new ids, re-checks every field and every photo.
export async function saveGift(raw) {
  await requireAdmin();
  const input = raw && typeof raw === "object" ? raw : {};
  const ids = photoIds.safeParse(input.photoIds);
  if (!ids.success) return { ok: false, errors: { photos: ids.error.issues[0]?.message || "Check the photos" } };
  const r = giftSchema.safeParse({ ...input, photos: ids.data.length });
  if (!r.success) return { ok: false, errors: fieldErrors(r) };

  let id;
  if (input.id != null) {
    const ok = giftId.safeParse(input.id);
    if (!ok.success || !(await getGiftRow(ok.data))) return { ok: false, errors: { form: "This gift was deleted. Close and add it again." } };
    id = ok.data;
  } else {
    id = `g-${newId().replace(/[^a-zA-Z0-9]/g, "").slice(0, 12).toLowerCase()}`;
  }

  const res = await upsertGift(id, r.data, ids.data);
  if (!res.ok) return res;
  updateTag(GIFTS_TAG);
  return { ok: true, id };
}

export async function toggleGiftVisible(raw) {
  await requireAdmin();
  const r = z.object({ id: giftId, visible: z.boolean() }).safeParse(raw ?? {});
  if (!r.success) return { ok: false };
  await setGiftVisible(r.data.id, r.data.visible);
  updateTag(GIFTS_TAG);
  return { ok: true };
}

export async function removeGift(raw) {
  await requireAdmin();
  const r = z.object({ id: giftId }).safeParse(raw ?? {});
  if (!r.success) return { ok: false };
  await deleteGift(r.data.id);
  updateTag(GIFTS_TAG);
  return { ok: true };
}

export async function addSampleGifts() {
  await requireAdmin();
  await loadSampleGifts();
  updateTag(GIFTS_TAG);
  return { ok: true };
}

export async function removeSampleGifts() {
  await requireAdmin();
  await clearSampleGifts();
  updateTag(GIFTS_TAG);
  return { ok: true };
}
