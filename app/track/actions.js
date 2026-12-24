"use server";

import { trackSchema, digits } from "@/lib/track";
import { fieldErrors } from "@/lib/schemas";

// The server checks the code and phone format itself.
// MVP: there is no database yet, so it returns found: null and the page checks this phone.
// Later: look up by code AND phone together, rate-limit by IP, and return only safe fields
// (status, gift, city and country). Never the full address or phone number.
export async function lookupRequest(input) {
  const result = trackSchema.safeParse(input ?? {});
  if (!result.success) return { ok: false, errors: fieldErrors(result) };
  return { ok: true, code: result.data.code, phone: digits(result.data.phone), found: null };
}
