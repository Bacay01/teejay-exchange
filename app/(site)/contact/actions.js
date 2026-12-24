"use server";

import { z } from "zod";
import { fieldErrors } from "@/lib/schemas";

const schema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(60).regex(/^[\p{L}][\p{L}\p{M} .'-]*$/u, "Use letters only"),
  message: z.string().trim().min(5, "Write a short message").max(800, "Keep it under 800 characters"),
});

// Checked on the server, then the browser opens WhatsApp with the message ready.
// Nothing is stored. Later this can also email the team and rate-limit by IP.
export async function checkContact(input) {
  const r = schema.safeParse(input ?? {});
  if (!r.success) return { ok: false, errors: fieldErrors(r) };
  return { ok: true, name: r.data.name, message: r.data.message };
}
