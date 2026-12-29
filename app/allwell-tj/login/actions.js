"use server";

import { z } from "zod";
import QRCode from "qrcode";
import { fieldErrors } from "@/lib/schemas";
import { checkCode, checkPassword, endSession } from "@/lib/server/admin-auth";

const passwordSchema = z.object({
  email: z.email("Enter your admin email").max(120),
  password: z.string().min(8, "Password is at least 8 characters").max(200),
});
const codeSchema = z.object({ code: z.string().trim().regex(/^\d{6}$/, "Enter the 6-digit code") });

export async function adminLogin(input) {
  const r = passwordSchema.safeParse(input ?? {});
  if (!r.success) return { ok: false, errors: fieldErrors(r) };
  const res = await checkPassword(r.data.email, r.data.password);
  if (!res.ok) return { ok: false, errors: { form: res.error } };
  if (res.step === "setup") {
    const qr = await QRCode.toString(res.uri, { type: "svg", margin: 1, errorCorrectionLevel: "M", color: { dark: "#0b1033", light: "#ffffff" } });
    return { ok: true, step: "setup", secret: res.secret, qr };
  }
  return { ok: true, step: "code" };
}

export async function adminCode(input) {
  const r = codeSchema.safeParse(input ?? {});
  if (!r.success) return { ok: false, errors: fieldErrors(r) };
  const res = await checkCode(r.data.code);
  return res.ok ? { ok: true } : { ok: false, expired: !!res.expired, errors: { code: res.error } };
}

export async function adminLogout() {
  await endSession();
  return { ok: true };
}
