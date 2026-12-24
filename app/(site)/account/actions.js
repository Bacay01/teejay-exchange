"use server";

import { z } from "zod";

const schema = z.object({
  code: z.string().regex(/^TJ-[0-9A-Z]{4}-[0-9A-Z]{4}$/),
  optionId: z.string().min(1).max(40),
});

// Later: the server checks the customer's session owns this request, that the request
// is still waiting for a pick, and that the option really belongs to it. The PRICE comes
// from the server's own copy of the option, never from the browser.
export async function pickOption(input) {
  const r = schema.safeParse(input ?? {});
  if (!r.success) return { ok: false };
  return { ok: true };
}
