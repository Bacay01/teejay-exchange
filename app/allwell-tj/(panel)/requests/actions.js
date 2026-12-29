"use server";

import { requireAdmin } from "@/lib/server/admin-auth";
import { sendOptionsSchema } from "@/lib/admin-schemas";
import { fieldErrors } from "@/lib/schemas";

// The server re-checks every option the admin sends (name, price, store, note).
// Later it also uploads the photos to Cloudinary, saves to the database and messages the customer.
export async function sendOptions(input) {
  await requireAdmin();
  const r = sendOptionsSchema.safeParse(input ?? {});
  if (!r.success) return { ok: false, errors: fieldErrors(r) };
  return { ok: true, count: r.data.options.length };
}
