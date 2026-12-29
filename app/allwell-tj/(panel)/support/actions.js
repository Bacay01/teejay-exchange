"use server";

import { requireAdmin } from "@/lib/server/admin-auth";
import { messageSchema, updateSchema } from "@/lib/support-schema";
import { fieldErrors } from "@/lib/schemas";

// Admin replies and status changes are checked here. With the backend: save and notify the customer.
export async function checkAgentMessage(input) {
  await requireAdmin();
  const r = messageSchema.safeParse(input ?? {});
  return r.success ? { ok: true, body: r.data.body } : { ok: false, error: fieldErrors(r).body || "Couldn't send that." };
}
export async function checkUpdate(input) {
  await requireAdmin();
  return { ok: updateSchema.safeParse(input ?? {}).success };
}
