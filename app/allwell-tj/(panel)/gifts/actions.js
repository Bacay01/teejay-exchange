"use server";

import { requireAdmin } from "@/lib/server/admin-auth";
import { giftSchema } from "@/lib/gift-schema";
import { fieldErrors } from "@/lib/schemas";

// The server re-checks every gift the admin saves. Later:
// check each photo's real file type and size, upload to Cloudinary, then save.
export async function checkGift(input) {
  await requireAdmin();
  const r = giftSchema.safeParse(input ?? {});
  if (!r.success) return { ok: false, errors: fieldErrors(r) };
  return { ok: true, gift: r.data };
}
