import { z } from "zod";
import { COUNTRIES } from "./find-options";

// One delivery address shape for Find me a gift AND checkout,
// checked the same way in the browser and again on the server.
export const ADDRESS_KEYS = ["country", "street", "address2", "city", "state", "postcode"];
// Each country's own rules (state list, postcode format) are added with addressRules from ./address-formats.

export const addressFields = {
  street: z.string().trim().min(4, "Enter the house number and street").max(120, "Keep the street under 120 characters"),
  address2: z.string().trim().max(120, "Keep this under 120 characters").optional().default(""),
  state: z.string().trim().max(80, "Keep this under 80 characters").optional().default(""),
  city: z.string().trim().min(2, "Enter the city or town").max(80, "Keep the city under 80 characters"),
  postcode: z.string().trim().max(12, "Keep the postcode under 12 characters").optional().default(""),
  country: z.enum(COUNTRIES, { error: "Choose the country" }),
};

export const EMPTY_ADDRESS = { country: "", street: "", address2: "", city: "", state: "", postcode: "" };

// "12 Baker Street, Flat 3, London, Greater London, NW1 6XE, United Kingdom"
export const formatAddress = (r) =>
  [r.street, r.address2, r.city, r.state, r.postcode, r.country].map((v) => v?.trim()).filter(Boolean).join(", ") || r.address || "";
