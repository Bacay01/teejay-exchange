import { z } from "zod";

export const TOPICS = ["My order", "Finding a gift", "Payment", "Delivery", "Something else"];
export const STATUSES = ["open", "pending", "solved"];
export const PRIORITIES = ["low", "normal", "high", "urgent"];

// Messages are plain text only. Control characters are stripped and React escapes
// everything when it's shown, so a message can never run code in the admin's browser.
const clean = (v) => String(v ?? "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim();
export const body = z.preprocess(clean, z.string().min(1, "Write a message").max(1000, "Keep it under 1,000 characters"));

export const startSchema = z.object({
  topic: z.enum(TOPICS, { error: "Choose what it's about" }),
  ref: z.string().trim().regex(/^(TJ-[0-9A-Z]{4}-[0-9A-Z]{4})?$/, "Pick one of your requests").optional().default(""),
  name: z.string().trim().min(2, "Enter your name").max(60).regex(/^[\p{L}][\p{L}\p{M} .'-]*$/u, "Use letters only"),
  phone: z.string().trim().regex(/^\+?[0-9][0-9 ()-]{6,19}$/, "Enter your WhatsApp number with country code"),
  body,
});

export const messageSchema = z.object({ id: z.string().regex(/^c-[a-z0-9]{10}$/), body });
export const updateSchema = z.object({
  id: z.string().regex(/^c-[a-z0-9]{10}$/),
  status: z.enum(STATUSES).optional(),
  priority: z.enum(PRIORITIES).optional(),
});
export const rateSchema = z.object({ id: z.string().regex(/^c-[a-z0-9]{10}$/), rating: z.number().int().min(1).max(5) });
