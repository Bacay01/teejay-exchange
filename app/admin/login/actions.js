"use server";

import { z } from "zod";
import { fieldErrors } from "@/lib/schemas";

const schema = z.object({
  email: z.email("Enter your admin email").max(120),
  password: z.string().min(8, "Password is at least 8 characters").max(200),
});

// MVP test mode: one demo admin. With the backend: look up the admin, compare a
// slow password hash (argon2/bcrypt), ask for a 2FA code, rate-limit by IP and email,
// and give the same error whether the email or the password was wrong.
const DEMO = { email: "admin@teejay.test", password: "teejay-demo" };

export async function adminLogin(input) {
  const r = schema.safeParse(input ?? {});
  if (!r.success) return { ok: false, errors: fieldErrors(r) };
  const ok = r.data.email.toLowerCase() === DEMO.email && r.data.password === DEMO.password;
  if (!ok) return { ok: false, errors: { form: "That email and password don't match." } };
  return { ok: true, email: DEMO.email };
}
