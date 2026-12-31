import { readLocalPhoto } from "@/lib/server/photo-store";

// Local development only: serves photos saved in .data/uploads. In production photos come from Cloudinary.
export async function GET(_request, { params }) {
  const { name } = await params;
  const file = await readLocalPhoto(name);
  if (!file) return new Response("Not found", { status: 404 });
  return new Response(file, {
    headers: { "Content-Type": "image/webp", "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" },
  });
}
