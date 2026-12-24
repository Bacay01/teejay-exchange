"use server";

import { messageSchema, updateSchema } from "@/lib/support-schema";
import { fieldErrors } from "@/lib/schemas";

// Admin replies and status changes are checked here. With the backend: check the
// admin's session cookie first, then save and notify the customer.
export async function checkAgentMessage(input) {
  const r = messageSchema.safeParse(input ?? {});
  return r.success ? { ok: true, body: r.data.body } : { ok: false, error: fieldErrors(r).body || "Couldn't send that." };
}
export async function checkUpdate(input) {
  return { ok: updateSchema.safeParse(input ?? {}).success };
}
