import { z } from "zod";

// The journey of every request, in order. The admin moves a request along these.
export const TRACK_STEPS = [
  { key: "received", label: "Request received", text: "We've got your request and we're looking for gift ideas." },
  { key: "options", label: "Gift options sent", text: "We've sent you real photos on WhatsApp. Pick the one you love." },
  { key: "picked", label: "You picked a gift", text: "Great choice. We'll confirm the total with you." },
  { key: "bought", label: "Bought", text: "We've bought your gift from the store." },
  { key: "shipped", label: "On its way", text: "Your gift is travelling to them." },
  { key: "delivered", label: "Delivered", text: "Your gift has arrived. Thank you for using TeeJay Exchange." },
];

export const CODE_RE = /^TJ-[2-9A-HJ-NP-Z]{4}-[2-9A-HJ-NP-Z]{4}$/;

export const trackSchema = z.object({
  code: z.string().trim().toUpperCase().regex(CODE_RE, "Codes look like TJ-7KQ4-M9XD"),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9][0-9 ()-]{6,19}$/, "Enter the WhatsApp number you used"),
});

// Turns "tj7kq4m9xd" into "TJ-7KQ4-M9XD" as people type
export function formatCode(raw) {
  const chars = raw.toUpperCase().replace(/[^0-9A-Z]/g, "").replace(/^TJ/, "").slice(0, 8);
  const a = chars.slice(0, 4);
  const b = chars.slice(4);
  return chars.length ? `TJ-${a}${b ? `-${b}` : ""}` : "";
}

export const digits = (s) => s.replace(/\D/g, "");
