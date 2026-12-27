"use server";

import { reviewSchema } from "@/lib/reviews";
import { fieldErrors } from "@/lib/schemas";

// Reviews are re-checked on the server. With the backend: check the admin session,
// then save the review in the database.
export async function checkReview(input) {
  const r = reviewSchema.safeParse(input ?? {});
  if (!r.success) return { ok: false, errors: fieldErrors(r) };
  return { ok: true, review: r.data };
}
