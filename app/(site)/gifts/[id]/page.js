import { Suspense } from "react";
import GiftPage, { GiftSkeleton } from "@/components/shop/GiftPage";
import { listPublicGifts } from "@/lib/server/gifts";

// Real title, description and preview photo when a gift link is shared on WhatsApp or found on Google.
export async function generateMetadata({ params }) {
  const { id } = await params;
  const g = (await listPublicGifts()).find((x) => x.id === id);
  if (!g) return { title: "Gift" };
  const description = (g.description || `${g.name}, delivered anywhere in the world by TeeJay Exchange.`).slice(0, 160);
  const image = g.photos?.[0];
  return {
    title: g.name,
    description,
    openGraph: { title: g.name, description, images: image ? [{ url: image.startsWith("https://res.cloudinary.com/") ? image.replace("/image/upload/", "/image/upload/f_jpg,q_auto,c_fill,w_1200,h_630/") : image }] : undefined },
  };
}

export default function Page() {
  return (
    <Suspense fallback={<GiftSkeleton />}>
      <GiftPage />
    </Suspense>
  );
}
