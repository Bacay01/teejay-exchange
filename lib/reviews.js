import { z } from "zod";

const line = (max, msg) => z.string().trim().max(max, msg);

// Checked in the admin form AND again on the server.
export const reviewSchema = z.object({
  quote: line(280, "Keep it under 280 characters").min(10, "Paste what the customer said"),
  name: line(40, "Keep the name short").min(2, "Add their name, like Amaka O."),
  place: line(60, "Keep it short").min(2, "Add where they are, like London, UK"),
});
