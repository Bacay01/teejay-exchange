import { z } from "zod";

export const STORE_NAMES = ["Amazon", "Shein", "AliExpress", "Alibaba", "eBay", "Other"];

export const optionSchema = z.object({
  title: z.string().trim().min(2, "Name the gift").max(80, "Keep it under 80 characters"),
  price: z.preprocess(
    (v) => (v === "" || v == null ? undefined : v),
    z.coerce.number({ error: "Enter a price" }).int("Use whole naira").min(500, "Price looks too low").max(50_000_000, "Price looks too high")
  ),
  store: z.enum(STORE_NAMES, { error: "Choose the store" }),
  note: z.string().trim().max(200, "Keep the note under 200 characters").optional().default(""),
});

export const sendOptionsSchema = z.object({
  code: z.string().regex(/^TJ-[0-9A-Z]{4}-[0-9A-Z]{4}$/),
  options: z.array(optionSchema.extend({ id: z.string().max(40) })).min(1, "Add at least one option").max(6, "Send 6 options at most"),
});
