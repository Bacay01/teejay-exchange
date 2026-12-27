import { Suspense } from "react";
import ShopPage from "@/components/shop/ShopPage";

export const metadata = { title: "Shop gifts", description: "Gifts for him, for her and for everyone. Browse by occasion and price. Delivered anywhere in the world." };

export default function Page() {
  return (
    <Suspense fallback={<div className="wrap py-16"><span className="skel block h-96 rounded-[1.5rem]" /></div>}>
      <ShopPage />
    </Suspense>
  );
}
