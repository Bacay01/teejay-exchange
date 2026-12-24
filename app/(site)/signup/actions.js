"use server";

import { signupSchema, loginSchema, codeSchema } from "@/lib/auth-schemas";
import { fieldErrors } from "@/lib/schemas";

// Sign-in is by WhatsApp code, so there are no passwords to leak.
//
// MVP (test mode): no message is really sent and the code is always 123456.
// With the backend this becomes: make a random 6-digit code, store only its hash
// with a 10-minute expiry, send it by WhatsApp/SMS, allow 5 tries, then set a
// secure httpOnly session cookie. The welcome gift is tied to the verified phone,
// so one phone number gets one welcome gift, however many accounts are tried.
const TEST_CODE = "123456";

export async function startSignup(input) {
  const r = signupSchema.safeParse(input ?? {});
  if (!r.success) return { ok: false, errors: fieldErrors(r) };
  return { ok: true, testMode: true };
}

export async function startLogin(input) {
  const r = loginSchema.safeParse(input ?? {});
  if (!r.success) return { ok: false, errors: fieldErrors(r) };
  // Same answer whether or not the number has an account, so nobody can check who's signed up
  return { ok: true, testMode: true };
}

export async function verifyCode(input) {
  const r = codeSchema.safeParse(input ?? {});
  if (!r.success) return { ok: false, errors: fieldErrors(r) };
  if (r.data.code !== TEST_CODE) return { ok: false, errors: { code: "That code isn't right. Check it and try again." } };
  return { ok: true };
}
