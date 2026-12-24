import { z } from "zod";

const NAME = /^[\p{L}][\p{L}\p{M} .'-]*$/u;
const PHONE = /^\+?[0-9][0-9 ()-]{6,19}$/;

export const phoneField = z
  .string()
  .trim()
  .regex(PHONE, "Enter a WhatsApp number with country code, like +234 801 234 5678");

export const signupSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(60, "Keep your name under 60 characters").regex(NAME, "Use letters only"),
  phone: phoneField,
  email: z
    .string()
    .trim()
    .max(120)
    .refine((v) => v === "" || z.email().safeParse(v).success, "That email doesn't look right")
    .optional()
    .default(""),
  terms: z.literal(true, { error: "Tick this to create your account" }),
});

export const loginSchema = z.object({ phone: phoneField });

export const codeSchema = z.object({
  phone: phoneField,
  code: z.string().trim().regex(/^\d{6}$/, "Enter the 6-digit code"),
});
