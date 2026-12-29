"use server";

import { z } from "zod";
import { changePassword, listDevices, requireAdmin, signOutDevice, signOutOthers } from "@/lib/server/admin-auth";
import { reviewSchema } from "@/lib/reviews";
import { fieldErrors } from "@/lib/schemas";

// Reviews are re-checked on the server. With the backend: save the review in the database.
export async function checkReview(input) {
  await requireAdmin();
  const r = reviewSchema.safeParse(input ?? {});
  if (!r.success) return { ok: false, errors: fieldErrors(r) };
  return { ok: true, review: r.data };
}

// Devices signed in to the admin (phones, PC). The admin can sign any of them out.
export async function myDevices() {
  const admin = await requireAdmin();
  return listDevices(admin);
}

export async function signOutOneDevice(handle) {
  const admin = await requireAdmin();
  const h = z.string().regex(/^[0-9a-f]{16}$/).safeParse(handle);
  if (!h.success) return { ok: false };
  return { ok: await signOutDevice(admin, h.data) };
}

export async function signOutOtherDevices() {
  const admin = await requireAdmin();
  await signOutOthers(admin);
  return { ok: true };
}

const passwordChange = z
  .object({
    current: z.string().min(1, "Enter your current password").max(200),
    code: z.string().trim().regex(/^\d{6}$/, "Enter the 6-digit code from the app"),
    next: z.string().min(12, "Use at least 12 characters").max(200, "That's too long"),
    confirm: z.string().max(200),
  })
  .refine((v) => v.next === v.confirm, { path: ["confirm"], message: "The two new passwords don't match" })
  .refine((v) => v.next !== v.current, { path: ["next"], message: "Pick a password you haven't used here" });

export async function changeAdminPassword(input) {
  const admin = await requireAdmin();
  const r = passwordChange.safeParse(input ?? {});
  if (!r.success) return { ok: false, errors: fieldErrors(r) };
  return changePassword(admin, r.data.current, r.data.code, r.data.next);
}
