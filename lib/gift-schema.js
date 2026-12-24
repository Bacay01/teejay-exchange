import { z } from "zod";
import { CATEGORY_SLUGS, OCCASION_SLUGS, RECIPIENT_SLUGS } from "./catalog";
import { STORE_NAMES } from "./admin-schemas";

const money = (msg) =>
  z.preprocess(
    (v) => (v === "" || v == null ? undefined : v),
    z.coerce.number({ error: msg }).int("Use whole naira").min(500, "Price looks too low").max(50_000_000, "Price looks too high")
  );

export const giftSchema = z
  .object({
    name: z.string().trim().min(2, "Name the gift").max(80, "Keep it under 80 characters"),
    price: money("Enter a price"),
    salePrice: z.preprocess((v) => (v === "" || v == null ? undefined : v), money("Enter a sale price").optional()),
    category: z.enum(CATEGORY_SLUGS, { error: "Choose a category" }),
    occasions: z.array(z.enum(OCCASION_SLUGS)).min(1, "Pick at least one occasion").max(OCCASION_SLUGS.length),
    recipients: z.array(z.enum(RECIPIENT_SLUGS)).min(1, "Pick who it's for").max(RECIPIENT_SLUGS.length),
    description: z.string().trim().max(600, "Keep it under 600 characters").optional().default(""),
    inStock: z.boolean().default(true),
    visible: z.boolean().default(true),
    store: z.enum(STORE_NAMES, { error: "Choose where you buy it" }), // admin only, never shown to customers
    sourceUrl: z
      .string()
      .trim()
      .max(1000)
      .refine((v) => v === "" || /^https:\/\/[^\s]+$/.test(v), "Use a full https:// link")
      .optional()
      .default(""), // admin only: where to buy it
    photos: z.number().int().min(1, "Add at least one photo").max(4, "4 photos at most"),
  })
  .refine((g) => g.salePrice == null || g.salePrice < g.price, { path: ["salePrice"], message: "Sale price must be lower than the price" });

export const orderSchema = z.object({
  items: z
    .array(z.object({ id: z.string().min(1).max(40), qty: z.number().int().min(1).max(10) }))
    .min(1, "Your cart is empty")
    .max(30),
  recipientName: z.string().trim().min(2, "Enter their name").max(60).regex(/^[\p{L}][\p{L}\p{M} .'-]*$/u, "Use letters only"),
  country: z.string().trim().min(2, "Choose the country").max(60),
  city: z.string().trim().min(2, "Enter the city or town").max(80),
  address: z.string().trim().min(6, "Enter the delivery address").max(200, "Keep the address under 200 characters"),
  recipientPhone: z
    .string()
    .trim()
    .refine((v) => v === "" || /^\+?[0-9][0-9 ()-]{6,19}$/.test(v), "Enter a phone number with country code")
    .optional()
    .default(""),
  cardMessage: z.string().trim().max(240, "Keep the card message under 240 characters").optional().default(""),
  name: z.string().trim().min(2, "Enter your name").max(60).regex(/^[\p{L}][\p{L}\p{M} .'-]*$/u, "Use letters only"),
  phone: z.string().trim().regex(/^\+?[0-9][0-9 ()-]{6,19}$/, "Enter your WhatsApp number with country code"),
  email: z
    .string()
    .trim()
    .max(120)
    .refine((v) => v === "" || z.email().safeParse(v).success, "That email doesn't look right")
    .optional()
    .default(""),
  consent: z.literal(true, { error: "Tick this so we can confirm your order" }),
});
