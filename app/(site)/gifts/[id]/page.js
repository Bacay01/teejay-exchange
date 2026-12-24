import { Suspense } from "react";
import GiftPage, { GiftSkeleton } from "@/components/shop/GiftPage";

export const metadata = { title: "Gift" };

export default function Page() {
  return (
    <Suspense fallback={<GiftSkeleton />}>
      <GiftPage />
    </Suspense>
  );
}
