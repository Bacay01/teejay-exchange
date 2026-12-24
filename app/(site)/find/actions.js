"use server";

import { randomInt } from "node:crypto";
import { requestSchema, fieldErrors } from "@/lib/schemas";

// No 0/O or 1/I, so codes are easy to read out on the phone
const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
const block = () => Array.from({ length: 4 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");

// The server checks the whole request again, whatever the browser sent.
// Unknown fields (like a "price" someone adds by hand) are dropped by the schema.
export async function createRequest(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return { ok: false, errors: { form: "Something went wrong. Please try again." } };
  }

  const result = requestSchema.safeParse(input);
  if (!result.success) return { ok: false, errors: fieldErrors(result) };

  const code = `TJ-${block()}-${block()}`;

  // MVP: nothing is saved yet. When the backend is ready this is where we
  // rate-limit, save to the database, upload photos to Cloudinary and notify the admin.
  return { ok: true, code, firstName: result.data.name.split(" ")[0] };
}
