import { GiftsProvider } from "@/lib/gifts-store";
import { listPublicGifts } from "@/lib/server/gifts";

// Loads the shop's gifts on the server (cached, refreshed when the admin saves) for every customer page.
export default async function GiftsData({ children }) {
  const gifts = await listPublicGifts();
  return <GiftsProvider gifts={gifts}>{children}</GiftsProvider>;
}
