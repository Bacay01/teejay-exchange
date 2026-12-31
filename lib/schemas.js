import { z } from "zod";
import { AGES, BUDGETS, GENDERS, OCCASION_LABELS, RELATIONS } from "./find-options";
import { addressFields } from "./address";
import { addressRules } from "./address-formats";

const text = (max, msg) => z.string().trim().max(max, msg);
// Letters (any language), spaces and simple punctuation only
const NAME = /^[\p{L}][\p{L}\p{M} .'-]*$/u;
const PHONE = /^\+?[0-9][0-9 ()-]{6,19}$/;

// One set of rules, used by the form in the browser AND re-checked on the server.
// The server never trusts what the browser says.
export const STEP_FIELDS = [
  ["gender", "relation", "age", "occasion", "recipientName"],
  ["country", "street", "address2", "city", "state", "postcode", "neededBy"],
  ["budget", "likes"],
  ["name", "phone", "email", "consent"],
];

// requestBase can be split per step (.pick); requestSchema adds the per-country address checks.
export const requestBase = z.object({
  gender: z.enum(GENDERS, { error: "Choose male or female" }),
  relation: z.enum(RELATIONS, { error: "Choose who the gift is for" }),
  age: z.enum(AGES, { error: "Choose their age" }),
  occasion: z.enum(OCCASION_LABELS, { error: "Choose the occasion" }),
  recipientName: text(60, "Keep the name under 60 characters")
    .refine((v) => v === "" || NAME.test(v), "Use letters only")
    .optional()
    .default(""),

  ...addressFields,
  neededBy: z
    .string()
    .trim()
    .refine((v) => v === "" || /^\d{4}-\d{2}-\d{2}$/.test(v), "Pick a date")
    .refine((v) => {
      if (v === "") return true;
      const d = new Date(`${v}T00:00:00Z`);
      const today = new Date(new Date().toISOString().slice(0, 10) + "T00:00:00Z");
      const max = new Date(today);
      max.setUTCFullYear(max.getUTCFullYear() + 1);
      return d >= today && d <= max;
    }, "Pick a date from today to one year away")
    .optional()
    .default(""),

  budget: z.enum(BUDGETS, { error: "Choose a budget" }),
  likes: text(600, "Keep this under 600 characters").optional().default(""),

  name: text(60, "Keep your name under 60 characters").min(2, "Enter your name").regex(NAME, "Use letters only"),
  phone: z.string().trim().regex(PHONE, "Enter a WhatsApp number with country code, like +44 7700 900123"),
  email: z
    .string()
    .trim()
    .max(120)
    .refine((v) => v === "" || z.email().safeParse(v).success, "That email doesn't look right")
    .optional()
    .default(""),
  consent: z.literal(true, { error: "Tick this so we can message you about your gift" }),
  photos: z.number().int().min(0).max(3).optional().default(0),
});
export const requestSchema = requestBase.superRefine(addressRules);

export function fieldErrors(result) {
  if (result.success) return {};
  const out = {};
  for (const issue of result.error.issues) {
    const key = issue.path[0];
    if (key && !out[key]) out[key] = issue.message;
  }
  return out;
}
