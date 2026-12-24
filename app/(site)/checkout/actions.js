"use server";

import { randomInt } from "node:crypto";
import { orderSchema } from "@/lib/gift-schema";
import { fieldErrors } from "@/lib/schemas";

const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
const block = () => Array.from({ length: 4 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");

// The browser sends ONLY gift IDs, quantities and delivery details. No prices.
// Later the server loads each gift from the database, refuses hidden or out-of-stock
// gifts, works out the total from its own prices, saves the order, then starts payment.
export async function placeOrder(input) {
  const r = orderSchema.safeParse(input ?? {});
  if (!r.success) return { ok: false, errors: fieldErrors(r) };
  return { ok: true, code: `TJ-${block()}-${block()}` };
}
