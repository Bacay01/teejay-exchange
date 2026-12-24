"use server";

import { messageSchema, rateSchema, startSchema } from "@/lib/support-schema";
import { fieldErrors } from "@/lib/schemas";

// Every chat message is checked on the server. Later this also checks the chat belongs
// to this customer (session or the chat's private token), rate-limits, and saves it.
export async function checkStart(input) {
  const r = startSchema.safeParse(input ?? {});
  return r.success ? { ok: true, data: r.data } : { ok: false, errors: fieldErrors(r) };
}
export async function checkMessage(input) {
  const r = messageSchema.safeParse(input ?? {});
  return r.success ? { ok: true, body: r.data.body } : { ok: false, error: fieldErrors(r).body || "Couldn't send that." };
}
export async function checkRating(input) {
  return { ok: rateSchema.safeParse(input ?? {}).success };
}
