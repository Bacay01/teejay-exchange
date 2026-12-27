import { z } from "zod";
import { COUNTRIES } from "./find-options";

// One delivery address shape for Find me a gift AND checkout,
// checked the same way in the browser and again on the server.
export const ADDRESS_KEYS = ["street", "address2", "state", "city", "country"];

export const addressFields = {
  street: z.string().trim().min(4, "Enter the house number and street").max(120, "Keep the street under 120 characters"),
  address2: z.string().trim().max(120, "Keep this under 120 characters").optional().default(""),
  state: z.string().trim().min(2, "Enter the state, county or region").max(80, "Keep this under 80 characters"),
  city: z.string().trim().min(2, "Enter the city or town").max(80, "Keep the city under 80 characters"),
  country: z.enum(COUNTRIES, { error: "Choose the country" }),
};

export const EMPTY_ADDRESS = { street: "", address2: "", state: "", city: "", country: "" };

// "12 Baker Street, Flat 3, London, Greater London, United Kingdom"
export const formatAddress = (r) =>
  [r.street, r.address2, r.city, r.state, r.country].map((v) => v?.trim()).filter(Boolean).join(", ") || r.address || "";
