"use server";

import { z } from "zod";
import { fieldErrors } from "@/lib/schemas";
import { checkReset, requestReset, resetPassword } from "@/lib/server/admin-auth";

export async function askForReset(input) {
  const r = z.object({ email: z.email("Enter your admin email").max(120) }).safeParse(input ?? {});
  if (!r.success) return { ok: false, errors: fieldErrors(r) };
  await requestReset(r.data.email);
  return { ok: true }; // same answer whether or not the email is the admin's
}

const token = z.string().min(30).max(100);

export async function checkResetLink(t) {
  const r = token.safeParse(t);
  return r.success ? checkReset(r.data) : { ok: false };
}

const resetSchema = z
  .object({
    token,
    next: z.string().min(12, "Use at least 12 characters").max(200, "That's too long"),
    confirm: z.string().max(200),
    code: z.union([z.literal(""), z.string().trim().regex(/^\d{6}$/, "Enter the 6-digit code from the app")]),
  })
  .refine((v) => v.next === v.confirm, { path: ["confirm"], message: "The two passwords don't match" });

export async function saveNewPassword(input) {
  const r = resetSchema.safeParse(input ?? {});
  if (!r.success) return { ok: false, errors: fieldErrors(r) };
  return resetPassword(r.data.token, r.data.next, r.data.code);
}
